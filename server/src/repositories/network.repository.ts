import { withSession } from "../database.js";
import type { GraphNeighborhood, GraphNeighborhoodEdge, GraphNeighborhoodNode, ReferralPath, ShortestProfessionalConnection } from "../types/domain.js";
import { mapProperties } from "../utils/neo4j-values.js";
import { toRepositoryError } from "./repository-errors.js";

export type ReferralPathLookupResult =
  | { status: "found"; referralPaths: ReferralPath[] }
  | { status: "invalid_person" }
  | { status: "invalid_company" };

export type ShortestProfessionalConnectionLookupResult =
  | { status: "found"; connection: ShortestProfessionalConnection | null }
  | { status: "invalid_source_person" }
  | { status: "invalid_target_person" };

export type GraphNeighborhoodLookupResult =
  | { status: "found"; neighborhood: GraphNeighborhood }
  | { status: "invalid_person" };

export async function findReferralPaths(
  personId: string,
  companyId: string
): Promise<ReferralPathLookupResult> {
  try {
    return await withSession(async (session) => {
      const existenceResult = await session.executeRead((tx) =>
        tx.run(
          `
          OPTIONAL MATCH (person:Person {id: $personId})
          OPTIONAL MATCH (company:Company {id: $companyId})
          RETURN person IS NOT NULL AS personExists,
                 company IS NOT NULL AS companyExists
          `,
          { personId, companyId }
        )
      );

      const existence = existenceResult.records[0];

      if (!existence.get("personExists")) {
        return { status: "invalid_person" };
      }

      if (!existence.get("companyExists")) {
        return { status: "invalid_company" };
      }

      const result = await session.executeRead((tx) =>
        tx.run(
          `
          MATCH (start:Person {id: $personId})
          MATCH (company:Company {id: $companyId})
          MATCH (employee:Person)-[worksAt:WORKS_AT]->(company)
          WHERE employee.id <> start.id
          MATCH knowsPath = shortestPath((start)-[:KNOWS*1..3]-(employee))
          WITH employee, company, worksAt, knowsPath
          ORDER BY length(knowsPath) ASC, employee.name ASC
          WITH employee, head(collect({
            company: company,
            worksAt: worksAt,
            knowsPath: knowsPath
          })) AS bestPath
          WITH employee, bestPath.company AS company, bestPath.worksAt AS worksAt, bestPath.knowsPath AS knowsPath,
               nodes(bestPath.knowsPath) AS people,
               relationships(bestPath.knowsPath) AS knowsRelationships
          RETURN {
            targetEmployee: employee {
              .id,
              .name,
              .title,
              .location,
              .experienceYears,
              role: worksAt.role,
              since: worksAt.since
            },
            company: company {
              .id,
              .name,
              .industry,
              .location
            },
            connectionDegree: length(knowsPath),
            path: [index IN range(0, size(knowsRelationships) - 1) | {
              from: people[index] {
                .id,
                .name,
                .title,
                .location,
                .experienceYears
              },
              relationship: {
                type: "KNOWS",
                since: knowsRelationships[index].since,
                strength: knowsRelationships[index].strength
              },
              to: people[index + 1] {
                .id,
                .name,
                .title,
                .location,
                .experienceYears
              }
            }] + [{
              from: employee {
                .id,
                .name,
                .title,
                .location,
                .experienceYears
              },
              relationship: {
                type: "WORKS_AT",
                role: worksAt.role,
                since: worksAt.since
              },
              to: company {
                .id,
                .name,
                .industry,
                .location
              }
            }]
          } AS referralPath
          ORDER BY length(knowsPath) ASC, employee.name ASC
          `,
          { personId, companyId }
        )
      );

      return {
        status: "found",
        referralPaths: result.records.map((record) => mapProperties<ReferralPath>(record.get("referralPath")))
      };
    });
  } catch (error) {
    throw toRepositoryError(error);
  }
}

export async function findShortestProfessionalConnection(
  sourcePersonId: string,
  targetPersonId: string
): Promise<ShortestProfessionalConnectionLookupResult> {
  try {
    return await withSession(async (session) => {
      const existenceResult = await session.executeRead((tx) =>
        tx.run(
          `
          OPTIONAL MATCH (source:Person {id: $sourcePersonId})
          OPTIONAL MATCH (target:Person {id: $targetPersonId})
          RETURN source IS NOT NULL AS sourceExists,
                 target IS NOT NULL AS targetExists
          `,
          { sourcePersonId, targetPersonId }
        )
      );

      const existence = existenceResult.records[0];

      if (!existence.get("sourceExists")) {
        return { status: "invalid_source_person" };
      }

      if (!existence.get("targetExists")) {
        return { status: "invalid_target_person" };
      }

      if (sourcePersonId === targetPersonId) {
        const samePersonResult = await session.executeRead((tx) =>
          tx.run(
            `
            MATCH (person:Person {id: $sourcePersonId})
            RETURN {
              people: [person {
                .id,
                .name,
                .title,
                .location,
                .experienceYears
              }],
              relationships: [],
              hopCount: 0
            } AS connection
            `,
            { sourcePersonId }
          )
        );

        return {
          status: "found",
          connection: mapProperties<ShortestProfessionalConnection>(samePersonResult.records[0].get("connection"))
        };
      }

      const result = await session.executeRead((tx) =>
        tx.run(
          `
          MATCH (source:Person {id: $sourcePersonId})
          MATCH (target:Person {id: $targetPersonId})
          MATCH path = shortestPath((source)-[:KNOWS*1..6]-(target))
          RETURN {
            people: [person IN nodes(path) | person {
              .id,
              .name,
              .title,
              .location,
              .experienceYears
            }],
            relationships: [relationship IN relationships(path) | {
              since: relationship.since,
              strength: relationship.strength
            }],
            hopCount: length(path)
          } AS connection
          LIMIT 1
          `,
          { sourcePersonId, targetPersonId }
        )
      );

      const record = result.records[0];

      return {
        status: "found",
        connection: record ? mapProperties<ShortestProfessionalConnection>(record.get("connection")) : null
      };
    });
  } catch (error) {
    throw toRepositoryError(error);
  }
}

const peopleNeighborhoodQueries = {
  1: `
    MATCH (root:Person {id: $personId})
    MATCH path = (root)-[:KNOWS*0..1]-(person:Person)
    RETURN collect(DISTINCT {
      id: person.id,
      type: "Person",
      label: person.name,
      properties: person {
        .id,
        .name,
        .title,
        .location,
        .experienceYears
      }
    }) AS nodes
  `,
  2: `
    MATCH (root:Person {id: $personId})
    MATCH path = (root)-[:KNOWS*0..2]-(person:Person)
    RETURN collect(DISTINCT {
      id: person.id,
      type: "Person",
      label: person.name,
      properties: person {
        .id,
        .name,
        .title,
        .location,
        .experienceYears
      }
    }) AS nodes
  `
} as const;

function uniqueById<T extends { id: string }>(items: T[]): T[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    if (seen.has(item.id)) {
      return false;
    }

    seen.add(item.id);
    return true;
  });
}

export async function findGraphNeighborhood(
  personId: string,
  depth: 1 | 2
): Promise<GraphNeighborhoodLookupResult> {
  try {
    return await withSession(async (session) => {
      const peopleResult = await session.executeRead((tx) =>
        tx.run(peopleNeighborhoodQueries[depth], { personId })
      );

      if (peopleResult.records.length === 0) {
        return { status: "invalid_person" };
      }

      const personNodes = mapProperties<GraphNeighborhoodNode[]>(peopleResult.records[0].get("nodes"));
      const personIds = personNodes.map((node) => node.id);

      const knowsResult = await session.executeRead((tx) =>
        tx.run(
          `
          MATCH (source:Person)-[relationship:KNOWS]->(target:Person)
          WHERE source.id IN $personIds
            AND target.id IN $personIds
          RETURN collect(DISTINCT {
            id: source.id + "-KNOWS-" + target.id,
            source: source.id,
            target: target.id,
            type: "KNOWS",
            properties: {
              since: relationship.since,
              strength: relationship.strength
            }
          }) AS edges
          `,
          { personIds }
        )
      );

      const employmentResult = await session.executeRead((tx) =>
        tx.run(
          `
          MATCH (person:Person)-[relationship:WORKS_AT]->(company:Company)
          WHERE person.id IN $personIds
          RETURN collect(DISTINCT {
            id: company.id,
            type: "Company",
            label: company.name,
            properties: company {
              .id,
              .name,
              .industry,
              .location
            }
          }) AS nodes,
          collect(DISTINCT {
            id: person.id + "-WORKS_AT-" + company.id,
            source: person.id,
            target: company.id,
            type: "WORKS_AT",
            properties: {
              role: relationship.role,
              since: relationship.since
            }
          }) AS edges
          `,
          { personIds }
        )
      );

      const companyNodes = mapProperties<GraphNeighborhoodNode[]>(employmentResult.records[0].get("nodes"));
      const worksAtEdges = mapProperties<GraphNeighborhoodEdge[]>(employmentResult.records[0].get("edges"));
      const companyIds = companyNodes.map((node) => node.id);

      const personSkillsResult = await session.executeRead((tx) =>
        tx.run(
          `
          MATCH (person:Person)-[relationship:HAS_SKILL]->(skill:Skill)
          WHERE person.id IN $personIds
          RETURN collect(DISTINCT {
            id: skill.id,
            type: "Skill",
            label: skill.name,
            properties: skill {
              .id,
              .name,
              .category
            }
          }) AS nodes,
          collect(DISTINCT {
            id: person.id + "-HAS_SKILL-" + skill.id,
            source: person.id,
            target: skill.id,
            type: "HAS_SKILL",
            properties: {
              proficiency: relationship.proficiency
            }
          }) AS edges
          `,
          { personIds }
        )
      );

      const personSkillNodes = mapProperties<GraphNeighborhoodNode[]>(personSkillsResult.records[0].get("nodes"));
      const hasSkillEdges = mapProperties<GraphNeighborhoodEdge[]>(personSkillsResult.records[0].get("edges"));

      const jobsResult = await session.executeRead((tx) =>
        tx.run(
          `
          MATCH (company:Company)-[relationship:POSTED]->(job:Job)
          WHERE company.id IN $companyIds
          RETURN collect(DISTINCT {
            id: job.id,
            type: "Job",
            label: job.title,
            properties: job {
              .id,
              .title,
              .location,
              .experienceLevel,
              .description
            }
          }) AS nodes,
          collect(DISTINCT {
            id: company.id + "-POSTED-" + job.id,
            source: company.id,
            target: job.id,
            type: "POSTED",
            properties: {}
          }) AS edges
          `,
          { companyIds }
        )
      );

      const jobNodes = mapProperties<GraphNeighborhoodNode[]>(jobsResult.records[0].get("nodes"));
      const postedEdges = mapProperties<GraphNeighborhoodEdge[]>(jobsResult.records[0].get("edges"));
      const jobIds = jobNodes.map((node) => node.id);

      const jobSkillsResult = await session.executeRead((tx) =>
        tx.run(
          `
          MATCH (job:Job)-[relationship:REQUIRES]->(skill:Skill)
          WHERE job.id IN $jobIds
          RETURN collect(DISTINCT {
            id: skill.id,
            type: "Skill",
            label: skill.name,
            properties: skill {
              .id,
              .name,
              .category
            }
          }) AS nodes,
          collect(DISTINCT {
            id: job.id + "-REQUIRES-" + skill.id,
            source: job.id,
            target: skill.id,
            type: "REQUIRES",
            properties: {
              importance: relationship.importance
            }
          }) AS edges
          `,
          { jobIds }
        )
      );

      const jobSkillNodes = mapProperties<GraphNeighborhoodNode[]>(jobSkillsResult.records[0].get("nodes"));
      const requiresEdges = mapProperties<GraphNeighborhoodEdge[]>(jobSkillsResult.records[0].get("edges"));

      return {
        status: "found",
        neighborhood: {
          selectedPersonId: personId,
          depth,
          nodes: uniqueById([...personNodes, ...companyNodes, ...personSkillNodes, ...jobNodes, ...jobSkillNodes]),
          edges: uniqueById([
            ...mapProperties<GraphNeighborhoodEdge[]>(knowsResult.records[0].get("edges")),
            ...worksAtEdges,
            ...hasSkillEdges,
            ...postedEdges,
            ...requiresEdges
          ])
        }
      };
    });
  } catch (error) {
    throw toRepositoryError(error);
  }
}

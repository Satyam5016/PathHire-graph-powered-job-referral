import { withSession } from "../database.js";
import type { JobMatch, Person, PersonDetail, PersonRecommendation } from "../types/domain.js";
import { mapProperties } from "../utils/neo4j-values.js";
import { toRepositoryError } from "./repository-errors.js";

export async function findPeople(limit: number): Promise<Person[]> {
  try {
    return await withSession(async (session) => {
      const result = await session.executeRead((tx) =>
        tx.run(
          `
          MATCH (p:Person)
          RETURN p {
            .id,
            .name,
            .title,
            .location,
            .experienceYears
          } AS person
          ORDER BY p.name
          LIMIT $limit
          `,
          { limit }
        )
      );

      return result.records.map((record) => mapProperties<Person>(record.get("person")));
    });
  } catch (error) {
    throw toRepositoryError(error);
  }
}

export async function findPersonById(id: string): Promise<PersonDetail | null> {
  try {
    return await withSession(async (session) => {
      const result = await session.executeRead((tx) =>
        tx.run(
          `
          MATCH (p:Person {id: $id})
          OPTIONAL MATCH (p)-[worksAt:WORKS_AT]->(company:Company)
          WITH p, collect({
            id: company.id,
            name: company.name,
            industry: company.industry,
            location: company.location,
            role: worksAt.role,
            since: worksAt.since
          }) AS companies
          OPTIONAL MATCH (p)-[hasSkill:HAS_SKILL]->(skill:Skill)
          RETURN
            p.id AS id,
            p.name AS name,
            p.title AS title,
            p.location AS location,
            p.experienceYears AS experienceYears,
            [company IN companies WHERE company.id IS NOT NULL] AS companies,
            [skill IN collect({
              id: skill.id,
              name: skill.name,
              category: skill.category,
              proficiency: hasSkill.proficiency
            }) WHERE skill.id IS NOT NULL] AS skills
          `,
          { id }
        )
      );

      const record = result.records[0];
      return record
        ? mapProperties<PersonDetail>({
            id: record.get("id"),
            name: record.get("name"),
            title: record.get("title"),
            location: record.get("location"),
            experienceYears: record.get("experienceYears"),
            companies: record.get("companies"),
            skills: record.get("skills")
          })
        : null;
    });
  } catch (error) {
    throw toRepositoryError(error);
  }
}

export async function findJobMatchesByPersonId(personId: string): Promise<JobMatch[] | null> {
  try {
    return await withSession(async (session) => {
      const personResult = await session.executeRead((tx) =>
        tx.run(
          `
          MATCH (p:Person {id: $personId})
          RETURN p.id AS id
          LIMIT 1
          `,
          { personId }
        )
      );

      if (personResult.records.length === 0) {
        return null;
      }

      const result = await session.executeRead((tx) =>
        tx.run(
          `
          MATCH (person:Person {id: $personId})
          MATCH (job:Job)-[:REQUIRES]->(requiredSkill:Skill)
          MATCH (company:Company)-[:POSTED]->(job)
          WITH person, job, company, collect(DISTINCT requiredSkill {
            .id,
            .name,
            .category
          }) AS requiredSkills
          MATCH (person)-[:HAS_SKILL]->(matchedSkill:Skill)<-[:REQUIRES]-(job)
          WITH job, company, requiredSkills, collect(DISTINCT matchedSkill {
            .id,
            .name,
            .category
          }) AS matchedSkills
          WITH job, company, requiredSkills, matchedSkills,
               [skill IN requiredSkills WHERE NOT skill.id IN [matchedSkill IN matchedSkills | matchedSkill.id]] AS missingSkills
          WITH job, company, matchedSkills, missingSkills,
               size(requiredSkills) AS requiredCount,
               size(matchedSkills) AS matchedCount
          RETURN {
            job: job {
              .id,
              .title,
              .location,
              .experienceLevel,
              .description
            },
            company: company {
              .id,
              .name,
              .industry,
              .location
            },
            matchedSkills: matchedSkills,
            missingSkills: missingSkills,
            matchPercentage: CASE
              WHEN requiredCount = 0 THEN 0
              ELSE toInteger(round((toFloat(matchedCount) / toFloat(requiredCount)) * 100))
            END
          } AS jobMatch
          ORDER BY matchedCount DESC, requiredCount ASC, job.title ASC
          `,
          { personId }
        )
      );

      return result.records.map((record) => mapProperties<JobMatch>(record.get("jobMatch")));
    });
  } catch (error) {
    throw toRepositoryError(error);
  }
}

export async function findRecommendationsByPersonId(id: string): Promise<PersonRecommendation[] | null> {
  try {
    return await withSession(async (session) => {
      const personResult = await session.executeRead((tx) =>
        tx.run(
          `
          MATCH (p:Person {id: $id})
          RETURN p.id AS id
          LIMIT 1
          `,
          { id }
        )
      );

      if (personResult.records.length === 0) {
        return null;
      }

      const result = await session.executeRead((tx) =>
        tx.run(
          `
          MATCH (person:Person {id: $id})-[:KNOWS]-(mutual:Person)-[:KNOWS]-(recommended:Person)
          WHERE recommended.id <> person.id
            AND NOT (person)-[:KNOWS]-(recommended)
          WITH person, recommended, collect(DISTINCT mutual {
            .id,
            .name,
            .title,
            .location,
            .experienceYears
          }) AS mutualConnections
          OPTIONAL MATCH (person)-[:HAS_SKILL]->(sharedSkill:Skill)<-[:HAS_SKILL]-(recommended)
          WITH person, recommended, mutualConnections, collect(DISTINCT sharedSkill {
            .id,
            .name,
            .category
          }) AS sharedSkills
          OPTIONAL MATCH (person)-[:WORKS_AT]->(sharedCompany:Company)<-[:WORKS_AT]-(recommended)
          WITH person, recommended, mutualConnections, sharedSkills, collect(DISTINCT sharedCompany {
            .id,
            .name,
            .industry,
            .location
          }) AS sharedCompanies
          OPTIONAL MATCH (person)-[:WORKS_AT]->(personCompany:Company)
          OPTIONAL MATCH (recommended)-[:WORKS_AT]->(recommendedCompany:Company)
          WITH recommended, mutualConnections, sharedSkills, sharedCompanies,
               [industry IN collect(DISTINCT recommendedCompany.industry)
                WHERE industry IS NOT NULL AND industry IN collect(DISTINCT personCompany.industry)] AS sharedIndustries
          WITH recommended, mutualConnections, sharedSkills, sharedCompanies, sharedIndustries,
               size(mutualConnections) AS mutualCount,
               size(sharedSkills) AS sharedSkillCount,
               size(sharedCompanies) AS sharedCompanyCount,
               size(sharedIndustries) AS sharedIndustryCount
          RETURN {
            person: recommended {
              .id,
              .name,
              .title,
              .location,
              .experienceYears
            },
            mutualConnections: mutualConnections,
            sharedSkills: sharedSkills,
            sharedCompanies: sharedCompanies,
            sharedIndustries: sharedIndustries,
            score: (mutualCount * 10) + (sharedSkillCount * 3) + (sharedCompanyCount * 4) + (sharedIndustryCount * 2),
            explanation: toString(mutualCount) + " mutual " +
              CASE WHEN mutualCount = 1 THEN "connection" ELSE "connections" END +
              " • " + toString(sharedSkillCount) + " shared " +
              CASE WHEN sharedSkillCount = 1 THEN "skill" ELSE "skills" END
          } AS recommendation
          ORDER BY mutualCount DESC,
                   sharedSkillCount DESC,
                   sharedCompanyCount DESC,
                   sharedIndustryCount DESC,
                   recommended.name ASC
          `,
          { id }
        )
      );

      return result.records.map((record) => mapProperties<PersonRecommendation>(record.get("recommendation")));
    });
  } catch (error) {
    throw toRepositoryError(error);
  }
}

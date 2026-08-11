import { withSession } from "../database.js";
import type { Company, CompanyDetail } from "../types/domain.js";
import { mapProperties } from "../utils/neo4j-values.js";
import { toRepositoryError } from "./repository-errors.js";

export async function findCompanies(limit: number): Promise<Company[]> {
  try {
    return await withSession(async (session) => {
      const result = await session.executeRead((tx) =>
        tx.run(
          `
          MATCH (c:Company)
          RETURN c {
            .id,
            .name,
            .industry,
            .location
          } AS company
          ORDER BY c.name
          LIMIT $limit
          `,
          { limit }
        )
      );

      return result.records.map((record) => mapProperties<Company>(record.get("company")));
    });
  } catch (error) {
    throw toRepositoryError(error);
  }
}

export async function findCompanyById(id: string): Promise<CompanyDetail | null> {
  try {
    return await withSession(async (session) => {
      const result = await session.executeRead((tx) =>
        tx.run(
          `
          MATCH (c:Company {id: $id})
          OPTIONAL MATCH (c)-[:POSTED]->(job:Job)
          WITH c, collect(job {
            .id,
            .title,
            .location,
            .experienceLevel,
            .description
          }) AS jobs
          OPTIONAL MATCH (person:Person)-[worksAt:WORKS_AT]->(c)
          RETURN c {
            .id,
            .name,
            .industry,
            .location,
            jobs: jobs,
            employees: collect(person {
              .id,
              .name,
              .title,
              .location,
              .experienceYears,
              role: worksAt.role,
              since: worksAt.since
            })
          } AS company
          `,
          { id }
        )
      );

      const record = result.records[0];
      return record ? mapProperties<CompanyDetail>(record.get("company")) : null;
    });
  } catch (error) {
    throw toRepositoryError(error);
  }
}

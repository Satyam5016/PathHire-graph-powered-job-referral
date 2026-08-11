import { withSession } from "../database.js";
import type { Job, JobDetail } from "../types/domain.js";
import { mapProperties } from "../utils/neo4j-values.js";
import { toRepositoryError } from "./repository-errors.js";

export async function findJobs(limit: number): Promise<Job[]> {
  try {
    return await withSession(async (session) => {
      const result = await session.executeRead((tx) =>
        tx.run(
          `
          MATCH (j:Job)
          RETURN j {
            .id,
            .title,
            .location,
            .experienceLevel,
            .description
          } AS job
          ORDER BY j.title
          LIMIT $limit
          `,
          { limit }
        )
      );

      return result.records.map((record) => mapProperties<Job>(record.get("job")));
    });
  } catch (error) {
    throw toRepositoryError(error);
  }
}

export async function findJobById(id: string): Promise<JobDetail | null> {
  try {
    return await withSession(async (session) => {
      const result = await session.executeRead((tx) =>
        tx.run(
          `
          MATCH (j:Job {id: $id})
          OPTIONAL MATCH (company:Company)-[:POSTED]->(j)
          WITH j, company
          OPTIONAL MATCH (j)-[requires:REQUIRES]->(skill:Skill)
          RETURN
            j.id AS id,
            j.title AS title,
            j.location AS location,
            j.experienceLevel AS experienceLevel,
            j.description AS description,
            {
              id: company.id,
              name: company.name,
              industry: company.industry,
              location: company.location
            } AS company,
            [skill IN collect({
              id: skill.id,
              name: skill.name,
              category: skill.category,
              importance: requires.importance
            }) WHERE skill.id IS NOT NULL] AS skills
          `,
          { id }
        )
      );

      const record = result.records[0];
      return record
        ? mapProperties<JobDetail>({
            id: record.get("id"),
            title: record.get("title"),
            location: record.get("location"),
            experienceLevel: record.get("experienceLevel"),
            description: record.get("description"),
            company: record.get("company"),
            skills: record.get("skills")
          })
        : null;
    });
  } catch (error) {
    throw toRepositoryError(error);
  }
}

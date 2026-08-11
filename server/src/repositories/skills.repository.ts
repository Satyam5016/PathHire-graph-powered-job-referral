import { withSession } from "../database.js";
import type { Skill } from "../types/domain.js";
import { mapProperties } from "../utils/neo4j-values.js";
import { toRepositoryError } from "./repository-errors.js";

export async function findSkills(limit: number): Promise<Skill[]> {
  try {
    return await withSession(async (session) => {
      const result = await session.executeRead((tx) =>
        tx.run(
          `
          MATCH (s:Skill)
          RETURN s {
            .id,
            .name,
            .category
          } AS skill
          ORDER BY s.category, s.name
          LIMIT $limit
          `,
          { limit }
        )
      );

      return result.records.map((record) => mapProperties<Skill>(record.get("skill")));
    });
  } catch (error) {
    throw toRepositoryError(error);
  }
}

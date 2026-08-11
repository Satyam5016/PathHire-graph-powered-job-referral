import { closeDriver, verifyDatabaseConnectivity, withSession } from "../server/src/database.js";

const schemaStatements = [
  "CREATE CONSTRAINT person_id_unique IF NOT EXISTS FOR (p:Person) REQUIRE p.id IS UNIQUE",
  "CREATE CONSTRAINT company_id_unique IF NOT EXISTS FOR (c:Company) REQUIRE c.id IS UNIQUE",
  "CREATE CONSTRAINT job_id_unique IF NOT EXISTS FOR (j:Job) REQUIRE j.id IS UNIQUE",
  "CREATE CONSTRAINT skill_id_unique IF NOT EXISTS FOR (s:Skill) REQUIRE s.id IS UNIQUE",
  "CREATE INDEX person_name_index IF NOT EXISTS FOR (p:Person) ON (p.name)",
  "CREATE INDEX person_location_index IF NOT EXISTS FOR (p:Person) ON (p.location)",
  "CREATE INDEX company_name_index IF NOT EXISTS FOR (c:Company) ON (c.name)",
  "CREATE INDEX company_industry_index IF NOT EXISTS FOR (c:Company) ON (c.industry)",
  "CREATE INDEX job_title_index IF NOT EXISTS FOR (j:Job) ON (j.title)",
  "CREATE INDEX job_location_index IF NOT EXISTS FOR (j:Job) ON (j.location)",
  "CREATE INDEX job_experience_level_index IF NOT EXISTS FOR (j:Job) ON (j.experienceLevel)",
  "CREATE INDEX skill_name_index IF NOT EXISTS FOR (s:Skill) ON (s.name)",
  "CREATE INDEX skill_category_index IF NOT EXISTS FOR (s:Skill) ON (s.category)"
] as const;

async function setupSchema(): Promise<void> {
  const isConnected = await verifyDatabaseConnectivity();

  if (!isConnected) {
    throw new Error("Unable to connect to CognoDB. Check COGNODB_URI, COGNODB_USERNAME, and COGNODB_PASSWORD.");
  }

  await withSession(async (session) => {
    for (const statement of schemaStatements) {
      await session.executeWrite((tx) => tx.run(statement));
    }
  });
}

async function main(): Promise<void> {
  try {
    await setupSchema();
    console.log(`PathHire graph schema is ready. Applied ${schemaStatements.length} idempotent statements.`);
  } catch (error) {
    console.error(error instanceof Error ? error.message : "Failed to set up PathHire graph schema.");
    process.exitCode = 1;
  } finally {
    await closeDriver();
  }
}

void main();

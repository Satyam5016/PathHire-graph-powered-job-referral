import neo4j, { type Driver, type Session, type SessionConfig } from "neo4j-driver";
import { config } from "./config.js";

let driver: Driver | undefined;

export function getDriver(): Driver {
  if (!driver) {
    driver = neo4j.driver(
      config.COGNODB_URI,
      neo4j.auth.basic(config.COGNODB_USERNAME, config.COGNODB_PASSWORD)
    );
  }

  return driver;
}

export async function verifyDatabaseConnectivity(): Promise<boolean> {
  try {
    await getDriver().verifyConnectivity();
    return true;
  } catch {
    return false;
  }
}

export function createSession(sessionConfig?: SessionConfig): Session {
  return getDriver().session(sessionConfig);
}

export async function closeSession(session: Session): Promise<void> {
  await session.close();
}

export async function withSession<T>(
  work: (session: Session) => Promise<T>,
  sessionConfig?: SessionConfig
): Promise<T> {
  const session = createSession(sessionConfig);

  try {
    return await work(session);
  } finally {
    await closeSession(session);
  }
}

export async function closeDriver(): Promise<void> {
  if (!driver) {
    return;
  }

  await driver.close();
  driver = undefined;
}

export function registerDatabaseShutdownHandlers(): void {
  const shutdown = async (signal: NodeJS.Signals) => {
    try {
      await closeDriver();
      console.log(`PathHire API shutdown complete after ${signal}`);
      process.exit(0);
    } catch {
      console.error("PathHire API shutdown failed");
      process.exit(1);
    }
  };

  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
}

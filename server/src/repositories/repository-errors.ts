import { Neo4jError } from "neo4j-driver";
import { AppError } from "../errors.js";

const databaseUnavailableMessage = "The graph database is temporarily unavailable.";

function isDatabaseConnectivityError(error: unknown): boolean {
  if (error instanceof Neo4jError) {
    return error.code === "ServiceUnavailable" || error.code === "SessionExpired" || error.code.includes("TransientError");
  }

  if (error instanceof Error) {
    return ["ECONNREFUSED", "ENOTFOUND", "ETIMEDOUT", "ECONNRESET"].some((code) => error.message.includes(code));
  }

  return false;
}

export function toRepositoryError(error: unknown): AppError {
  if (isDatabaseConnectivityError(error)) {
    return new AppError(databaseUnavailableMessage, 503, "DATABASE_UNAVAILABLE");
  }

  if (error instanceof AppError) {
    return error;
  }

  return new AppError("Unexpected server error", 500, "INTERNAL_SERVER_ERROR");
}

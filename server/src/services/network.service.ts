import { AppError } from "../errors.js";
import {
  findGraphNeighborhood,
  findReferralPaths,
  findShortestProfessionalConnection
} from "../repositories/network.repository.js";
import type { GraphNeighborhood, ReferralPath, ShortestProfessionalConnection } from "../types/domain.js";

export async function getReferralPaths(personId: string, companyId: string): Promise<ReferralPath[]> {
  const result = await findReferralPaths(personId, companyId);

  if (result.status === "invalid_person") {
    throw new AppError("Person not found", 404, "PERSON_NOT_FOUND");
  }

  if (result.status === "invalid_company") {
    throw new AppError("Company not found", 404, "COMPANY_NOT_FOUND");
  }

  return result.referralPaths;
}

export async function getShortestProfessionalConnection(
  sourcePersonId: string,
  targetPersonId: string
): Promise<ShortestProfessionalConnection | null> {
  const result = await findShortestProfessionalConnection(sourcePersonId, targetPersonId);

  if (result.status === "invalid_source_person") {
    throw new AppError("Source person not found", 404, "SOURCE_PERSON_NOT_FOUND");
  }

  if (result.status === "invalid_target_person") {
    throw new AppError("Target person not found", 404, "TARGET_PERSON_NOT_FOUND");
  }

  return result.connection;
}

export async function getGraphNeighborhood(personId: string, depth: 1 | 2): Promise<GraphNeighborhood> {
  const result = await findGraphNeighborhood(personId, depth);

  if (result.status === "invalid_person") {
    throw new AppError("Person not found", 404, "PERSON_NOT_FOUND");
  }

  return result.neighborhood;
}

import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppError } from "../errors.js";
import {
  findGraphNeighborhood,
  findReferralPaths,
  findShortestProfessionalConnection
} from "../repositories/network.repository.js";
import { getGraphNeighborhood, getReferralPaths, getShortestProfessionalConnection } from "./network.service.js";

vi.mock("../repositories/network.repository.js", () => ({
  findGraphNeighborhood: vi.fn(),
  findReferralPaths: vi.fn(),
  findShortestProfessionalConnection: vi.fn()
}));

describe("network service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns an empty list when there is no referral path", async () => {
    vi.mocked(findReferralPaths).mockResolvedValue({
      status: "found",
      referralPaths: []
    });

    await expect(getReferralPaths("person-current-user", "company-nebula-labs")).resolves.toEqual([]);
  });

  it("throws a not found error for an invalid person", async () => {
    vi.mocked(findReferralPaths).mockResolvedValue({ status: "invalid_person" });

    await expect(getReferralPaths("missing-person", "company-nebula-labs")).rejects.toMatchObject({
      statusCode: 404,
      code: "PERSON_NOT_FOUND"
    } satisfies Partial<AppError>);
  });

  it("throws a not found error for an invalid company", async () => {
    vi.mocked(findReferralPaths).mockResolvedValue({ status: "invalid_company" });

    await expect(getReferralPaths("person-current-user", "missing-company")).rejects.toMatchObject({
      statusCode: 404,
      code: "COMPANY_NOT_FOUND"
    } satisfies Partial<AppError>);
  });

  it("returns null when no shortest professional path exists", async () => {
    vi.mocked(findShortestProfessionalConnection).mockResolvedValue({
      status: "found",
      connection: null
    });

    await expect(
      getShortestProfessionalConnection("person-current-user", "person-target")
    ).resolves.toBeNull();
  });

  it("throws a not found error for an invalid source person", async () => {
    vi.mocked(findShortestProfessionalConnection).mockResolvedValue({ status: "invalid_source_person" });

    await expect(getShortestProfessionalConnection("missing-source", "person-target")).rejects.toMatchObject({
      statusCode: 404,
      code: "SOURCE_PERSON_NOT_FOUND"
    } satisfies Partial<AppError>);
  });

  it("throws a not found error for an invalid target person", async () => {
    vi.mocked(findShortestProfessionalConnection).mockResolvedValue({ status: "invalid_target_person" });

    await expect(getShortestProfessionalConnection("person-current-user", "missing-target")).rejects.toMatchObject({
      statusCode: 404,
      code: "TARGET_PERSON_NOT_FOUND"
    } satisfies Partial<AppError>);
  });

  it("returns graph neighborhood data for a valid person", async () => {
    const neighborhood = {
      selectedPersonId: "person-current-user",
      depth: 1,
      nodes: [],
      edges: []
    };

    vi.mocked(findGraphNeighborhood).mockResolvedValue({
      status: "found",
      neighborhood
    });

    await expect(getGraphNeighborhood("person-current-user", 1)).resolves.toEqual(neighborhood);
  });

  it("throws not found for a missing graph neighborhood person", async () => {
    vi.mocked(findGraphNeighborhood).mockResolvedValue({ status: "invalid_person" });

    await expect(getGraphNeighborhood("missing-person", 1)).rejects.toMatchObject({
      statusCode: 404,
      code: "PERSON_NOT_FOUND"
    } satisfies Partial<AppError>);
  });
});

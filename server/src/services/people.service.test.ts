import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppError } from "../errors.js";
import { findRecommendationsByPersonId } from "../repositories/people.repository.js";
import { getRecommendationsForPerson } from "./people.service.js";

vi.mock("../repositories/people.repository.js", () => ({
  findRecommendationsByPersonId: vi.fn()
}));

describe("people service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns an empty recommendation list for a valid person with no recommendations", async () => {
    vi.mocked(findRecommendationsByPersonId).mockResolvedValue([]);

    await expect(getRecommendationsForPerson("person-current-user")).resolves.toEqual([]);
  });

  it("throws not found when recommendations are requested for a missing person", async () => {
    vi.mocked(findRecommendationsByPersonId).mockResolvedValue(null);

    await expect(getRecommendationsForPerson("missing-person")).rejects.toMatchObject({
      statusCode: 404,
      code: "PERSON_NOT_FOUND"
    } satisfies Partial<AppError>);
  });
});

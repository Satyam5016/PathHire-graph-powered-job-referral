import type { NextFunction, Request, Response } from "express";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ZodError } from "zod";
import {
  getJobMatchesForPerson,
  getPerson,
  getRecommendationsForPerson,
  listPeople
} from "../services/people.service.js";
import {
  getPersonController,
  getPersonJobMatchesController,
  getPersonRecommendationsController,
  listPeopleController
} from "./people.controller.js";

vi.mock("../services/people.service.js", () => ({
  getJobMatchesForPerson: vi.fn(),
  getPerson: vi.fn(),
  getRecommendationsForPerson: vi.fn(),
  listPeople: vi.fn()
}));

function createResponse() {
  return {
    json: vi.fn()
  } as unknown as Response;
}

describe("people controller", () => {
  const next: NextFunction = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("validates list query parameters and returns people", async () => {
    const people = [
      {
        id: "person-current-user",
        name: "Maya Chen",
        title: "Frontend Engineer",
        location: "San Francisco, CA",
        experienceYears: 5
      }
    ];

    vi.mocked(listPeople).mockResolvedValue(people);

    const req = { query: { limit: "10" } } as unknown as Request;
    const res = createResponse();

    await listPeopleController(req, res, next);

    expect(listPeople).toHaveBeenCalledWith(10);
    expect(res.json).toHaveBeenCalledWith({ data: people });
    expect(next).not.toHaveBeenCalled();
  });

  it("passes invalid ids to centralized error handling", async () => {
    const req = { params: { id: "../secret" } } as unknown as Request;
    const res = createResponse();

    await getPersonController(req, res, next);

    expect(getPerson).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalledWith(expect.any(ZodError));
  });

  it("validates person ids and returns job matches", async () => {
    const jobMatches = [
      {
        job: {
          id: "job-nebula-frontend",
          title: "Frontend Engineer",
          location: "San Francisco, CA",
          experienceLevel: "Mid-level",
          description: "Build graph-powered recruiting experiences."
        },
        company: {
          id: "company-nebula-labs",
          name: "Nebula Labs",
          industry: "AI Infrastructure",
          location: "San Francisco, CA"
        },
        matchedSkills: [{ id: "skill-react", name: "React", category: "Frontend" }],
        missingSkills: [{ id: "skill-testing", name: "Test Automation", category: "Quality" }],
        matchPercentage: 50
      }
    ];

    vi.mocked(getJobMatchesForPerson).mockResolvedValue(jobMatches);

    const req = { params: { personId: "person-current-user" } } as unknown as Request;
    const res = createResponse();

    await getPersonJobMatchesController(req, res, next);

    expect(getJobMatchesForPerson).toHaveBeenCalledWith("person-current-user");
    expect(res.json).toHaveBeenCalledWith({ data: jobMatches });
    expect(next).not.toHaveBeenCalled();
  });

  it("rejects invalid job match person ids before calling the service", async () => {
    const req = { params: { personId: "person/current-user" } } as unknown as Request;
    const res = createResponse();

    await getPersonJobMatchesController(req, res, next);

    expect(getJobMatchesForPerson).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalledWith(expect.any(ZodError));
  });

  it("validates ids and returns people recommendations", async () => {
    const recommendations = [
      {
        person: {
          id: "person-priya-shah",
          name: "Priya Shah",
          title: "Engineering Manager",
          location: "New York, NY",
          experienceYears: 11
        },
        mutualConnections: [
          {
            id: "person-alex-rivera",
            name: "Alex Rivera",
            title: "Staff Frontend Engineer",
            location: "Austin, TX",
            experienceYears: 9
          }
        ],
        sharedSkills: [{ id: "skill-typescript", name: "TypeScript", category: "Programming" }],
        sharedCompanies: [],
        sharedIndustries: [],
        score: 13,
        explanation: "1 mutual connection • 1 shared skill"
      }
    ];

    vi.mocked(getRecommendationsForPerson).mockResolvedValue(recommendations);

    const req = { params: { id: "person-current-user" } } as unknown as Request;
    const res = createResponse();

    await getPersonRecommendationsController(req, res, next);

    expect(getRecommendationsForPerson).toHaveBeenCalledWith("person-current-user");
    expect(res.json).toHaveBeenCalledWith({ data: recommendations });
    expect(next).not.toHaveBeenCalled();
  });

  it("rejects invalid recommendation person ids before calling the service", async () => {
    const req = { params: { id: "person/current-user" } } as unknown as Request;
    const res = createResponse();

    await getPersonRecommendationsController(req, res, next);

    expect(getRecommendationsForPerson).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalledWith(expect.any(ZodError));
  });
});

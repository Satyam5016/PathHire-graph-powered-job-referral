import type { NextFunction, Request, Response } from "express";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ZodError } from "zod";
import { getGraphNeighborhood, getReferralPaths, getShortestProfessionalConnection } from "../services/network.service.js";
import {
  getNetworkNeighborhoodController,
  getReferralPathsController,
  getShortestPathController
} from "./network.controller.js";

vi.mock("../services/network.service.js", () => ({
  getGraphNeighborhood: vi.fn(),
  getReferralPaths: vi.fn(),
  getShortestProfessionalConnection: vi.fn()
}));

function createResponse() {
  return {
    json: vi.fn()
  } as unknown as Response;
}

describe("network controller", () => {
  const next: NextFunction = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("validates query parameters and returns referral paths", async () => {
    const referralPaths = [
      {
        targetEmployee: {
          id: "person-alex-rivera",
          name: "Alex Rivera",
          title: "Staff Frontend Engineer",
          location: "Austin, TX",
          experienceYears: 9,
          role: "Staff Frontend Engineer",
          since: "2019-01-01"
        },
        company: {
          id: "company-nebula-labs",
          name: "Nebula Labs",
          industry: "AI Infrastructure",
          location: "San Francisco, CA"
        },
        connectionDegree: 1,
        path: []
      }
    ];

    vi.mocked(getReferralPaths).mockResolvedValue(referralPaths);

    const req = {
      query: {
        personId: "person-current-user",
        companyId: "company-nebula-labs"
      }
    } as unknown as Request;
    const res = createResponse();

    await getReferralPathsController(req, res, next);

    expect(getReferralPaths).toHaveBeenCalledWith("person-current-user", "company-nebula-labs");
    expect(res.json).toHaveBeenCalledWith({ data: referralPaths });
    expect(next).not.toHaveBeenCalled();
  });

  it("rejects invalid query ids before calling the service", async () => {
    const req = {
      query: {
        personId: "person-current-user",
        companyId: "../company"
      }
    } as unknown as Request;
    const res = createResponse();

    await getReferralPathsController(req, res, next);

    expect(getReferralPaths).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalledWith(expect.any(ZodError));
  });

  it("validates query parameters and returns the shortest path", async () => {
    const connection = {
      people: [
        {
          id: "person-current-user",
          name: "Maya Chen",
          title: "Frontend Engineer",
          location: "San Francisco, CA",
          experienceYears: 5
        },
        {
          id: "person-alex-rivera",
          name: "Alex Rivera",
          title: "Staff Frontend Engineer",
          location: "Austin, TX",
          experienceYears: 9
        }
      ],
      relationships: [{ since: "2020-02-01", strength: "strong" }],
      hopCount: 1
    };

    vi.mocked(getShortestProfessionalConnection).mockResolvedValue(connection);

    const req = {
      query: {
        sourcePersonId: "person-current-user",
        targetPersonId: "person-alex-rivera"
      }
    } as unknown as Request;
    const res = createResponse();

    await getShortestPathController(req, res, next);

    expect(getShortestProfessionalConnection).toHaveBeenCalledWith("person-current-user", "person-alex-rivera");
    expect(res.json).toHaveBeenCalledWith({ data: connection });
    expect(next).not.toHaveBeenCalled();
  });

  it("returns a clear null result when no shortest path exists", async () => {
    vi.mocked(getShortestProfessionalConnection).mockResolvedValue(null);

    const req = {
      query: {
        sourcePersonId: "person-current-user",
        targetPersonId: "person-unknown-island"
      }
    } as unknown as Request;
    const res = createResponse();

    await getShortestPathController(req, res, next);

    expect(res.json).toHaveBeenCalledWith({ data: null });
  });

  it("rejects invalid shortest path query ids before calling the service", async () => {
    const req = {
      query: {
        sourcePersonId: "person-current-user",
        targetPersonId: "person/target"
      }
    } as unknown as Request;
    const res = createResponse();

    await getShortestPathController(req, res, next);

    expect(getShortestProfessionalConnection).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalledWith(expect.any(ZodError));
  });

  it("validates neighborhood query parameters and returns graph data", async () => {
    const neighborhood = {
      selectedPersonId: "person-current-user",
      depth: 2,
      nodes: [
        {
          id: "person-current-user",
          type: "Person" as const,
          label: "Maya Chen",
          properties: { id: "person-current-user", name: "Maya Chen" }
        }
      ],
      edges: []
    };

    vi.mocked(getGraphNeighborhood).mockResolvedValue(neighborhood);

    const req = {
      query: {
        personId: "person-current-user",
        depth: "2"
      }
    } as unknown as Request;
    const res = createResponse();

    await getNetworkNeighborhoodController(req, res, next);

    expect(getGraphNeighborhood).toHaveBeenCalledWith("person-current-user", 2);
    expect(res.json).toHaveBeenCalledWith({ data: neighborhood });
  });

  it("rejects neighborhood depth above two", async () => {
    const req = {
      query: {
        personId: "person-current-user",
        depth: "3"
      }
    } as unknown as Request;
    const res = createResponse();

    await getNetworkNeighborhoodController(req, res, next);

    expect(getGraphNeighborhood).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalledWith(expect.any(ZodError));
  });
});

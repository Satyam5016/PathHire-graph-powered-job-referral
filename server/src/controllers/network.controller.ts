import type { RequestHandler } from "express";
import {
  networkNeighborhoodQuerySchema,
  referralPathsQuerySchema,
  shortestPathQuerySchema
} from "../schemas/api.js";
import { getGraphNeighborhood, getReferralPaths, getShortestProfessionalConnection } from "../services/network.service.js";

export const getReferralPathsController: RequestHandler = async (req, res, next) => {
  try {
    const { personId, companyId } = referralPathsQuerySchema.parse(req.query);
    const referralPaths = await getReferralPaths(personId, companyId);

    res.json({ data: referralPaths });
  } catch (error) {
    next(error);
  }
};

export const getShortestPathController: RequestHandler = async (req, res, next) => {
  try {
    const { sourcePersonId, targetPersonId } = shortestPathQuerySchema.parse(req.query);
    const connection = await getShortestProfessionalConnection(sourcePersonId, targetPersonId);

    res.json({ data: connection });
  } catch (error) {
    next(error);
  }
};

export const getNetworkNeighborhoodController: RequestHandler = async (req, res, next) => {
  try {
    const { personId, depth } = networkNeighborhoodQuerySchema.parse(req.query);
    const neighborhoodDepth = depth === 2 ? 2 : 1;
    const neighborhood = await getGraphNeighborhood(personId, neighborhoodDepth);

    res.json({ data: neighborhood });
  } catch (error) {
    next(error);
  }
};

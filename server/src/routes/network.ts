import { Router } from "express";
import {
  getNetworkNeighborhoodController,
  getReferralPathsController,
  getShortestPathController
} from "../controllers/network.controller.js";

export const networkRouter = Router();

networkRouter.get("/neighborhood", getNetworkNeighborhoodController);
networkRouter.get("/referral-paths", getReferralPathsController);
networkRouter.get("/shortest-path", getShortestPathController);

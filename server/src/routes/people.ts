import { Router } from "express";
import {
  getPersonController,
  getPersonJobMatchesController,
  getPersonRecommendationsController,
  listPeopleController
} from "../controllers/people.controller.js";

export const peopleRouter = Router();

peopleRouter.get("/", listPeopleController);
peopleRouter.get("/:personId/job-matches", getPersonJobMatchesController);
peopleRouter.get("/:id/recommendations", getPersonRecommendationsController);
peopleRouter.get("/:id", getPersonController);

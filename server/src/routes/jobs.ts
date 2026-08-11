import { Router } from "express";
import { getJobController, listJobsController } from "../controllers/jobs.controller.js";

export const jobsRouter = Router();

jobsRouter.get("/", listJobsController);
jobsRouter.get("/:id", getJobController);

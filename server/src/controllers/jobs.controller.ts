import type { RequestHandler } from "express";
import { idParamSchema, listQuerySchema } from "../schemas/api.js";
import { getJob, listJobs } from "../services/jobs.service.js";

export const listJobsController: RequestHandler = async (req, res, next) => {
  try {
    const { limit } = listQuerySchema.parse(req.query);
    const jobs = await listJobs(limit);

    res.json({ data: jobs });
  } catch (error) {
    next(error);
  }
};

export const getJobController: RequestHandler = async (req, res, next) => {
  try {
    const { id } = idParamSchema.parse(req.params);
    const job = await getJob(id);

    res.json({ data: job });
  } catch (error) {
    next(error);
  }
};

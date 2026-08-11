import { AppError } from "../errors.js";
import { findJobById, findJobs } from "../repositories/jobs.repository.js";
import type { Job, JobDetail } from "../types/domain.js";

export async function listJobs(limit: number): Promise<Job[]> {
  return findJobs(limit);
}

export async function getJob(id: string): Promise<JobDetail> {
  const job = await findJobById(id);

  if (!job) {
    throw new AppError("Job not found", 404, "JOB_NOT_FOUND");
  }

  return job;
}

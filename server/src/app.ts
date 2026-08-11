import cors from "cors";
import express from "express";
import helmet from "helmet";
import { config } from "./config.js";
import { errorHandler } from "./middleware/error-handler.js";
import { notFoundHandler } from "./middleware/not-found-handler.js";
import { companiesRouter } from "./routes/companies.js";
import { healthRouter } from "./routes/health.js";
import { jobsRouter } from "./routes/jobs.js";
import { networkRouter } from "./routes/network.js";
import { peopleRouter } from "./routes/people.js";
import { skillsRouter } from "./routes/skills.js";

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: config.CLIENT_ORIGIN,
      credentials: false,
      methods: ["GET", "OPTIONS"]
    })
  );
  app.use(express.json());

  app.use("/api/health", healthRouter);
  app.use("/api/people", peopleRouter);
  app.use("/api/companies", companiesRouter);
  app.use("/api/jobs", jobsRouter);
  app.use("/api/skills", skillsRouter);
  app.use("/api/network", networkRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

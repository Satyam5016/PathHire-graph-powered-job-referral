import { Router } from "express";
import { verifyDatabaseConnectivity } from "../database.js";

export const healthRouter = Router();

healthRouter.get("/", async (_req, res) => {
  const isDatabaseConnected = await verifyDatabaseConnectivity();

  if (!isDatabaseConnected) {
    res.status(503).json({
      error: "DATABASE_UNAVAILABLE",
      message: "The graph database is temporarily unavailable."
    });
    return;
  }

  res.json({
    status: "ok",
    database: "connected"
  });
});

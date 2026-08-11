import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { AppError } from "../errors.js";

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof ZodError) {
    res.status(400).json({
      status: "error",
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid request data",
        issues: error.issues
      }
    });
    return;
  }

  if (error instanceof AppError) {
    if (error.code === "DATABASE_UNAVAILABLE") {
      res.status(503).json({
        error: "DATABASE_UNAVAILABLE",
        message: "The graph database is temporarily unavailable."
      });
      return;
    }

    res.status(error.statusCode).json({
      status: "error",
      error: {
        code: error.code,
        message: error.message
      }
    });
    return;
  }

  console.error("Unexpected server error", {
    name: error instanceof Error ? error.name : "UnknownError"
  });

  res.status(500).json({
    status: "error",
    error: {
      code: "INTERNAL_SERVER_ERROR",
      message: "Unexpected server error"
    }
  });
};

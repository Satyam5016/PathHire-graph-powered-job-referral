import { config as loadEnv } from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";

const rootEnvPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../.env");
loadEnv({ path: rootEnvPath });

const envSchema = z
  .object({
    NODE_ENV: z.string().default("development"),
    PORT: z.coerce.number().int().positive().default(4000),
    CLIENT_ORIGIN: z.string().url().optional(),
    COGNODB_URI: z
      .string()
      .min(1, "COGNODB_URI is required")
      .regex(/^bolt(\+s|\+ssc)?:\/\//, "COGNODB_URI must use a Bolt URI scheme"),
    COGNODB_USERNAME: z.string().min(1, "COGNODB_USERNAME is required"),
    COGNODB_PASSWORD: z.string().min(1, "COGNODB_PASSWORD is required")
  })
  .superRefine((env, ctx) => {
    if (env.NODE_ENV === "production" && !env.CLIENT_ORIGIN) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["CLIENT_ORIGIN"],
        message: "CLIENT_ORIGIN is required in production"
      });
    }

    if (env.NODE_ENV === "production" && env.CLIENT_ORIGIN?.includes("localhost")) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["CLIENT_ORIGIN"],
        message: "CLIENT_ORIGIN must not be localhost in production"
      });
    }
  })
  .transform((env) => ({
    ...env,
    CLIENT_ORIGIN: env.CLIENT_ORIGIN ?? "http://localhost:5173"
  }));

export const config = envSchema.parse(process.env);

import { z } from "zod";

export const idParamSchema = z.object({
  id: z
    .string()
    .min(1)
    .max(120)
    .regex(/^[a-zA-Z0-9-_]+$/, "ID may only contain letters, numbers, hyphens, and underscores")
});

export const personIdParamSchema = z.object({
  personId: idParamSchema.shape.id
});

export const referralPathsQuerySchema = z.object({
  personId: idParamSchema.shape.id,
  companyId: idParamSchema.shape.id
});

export const shortestPathQuerySchema = z.object({
  sourcePersonId: idParamSchema.shape.id,
  targetPersonId: idParamSchema.shape.id
});

export const networkNeighborhoodQuerySchema = z.object({
  personId: idParamSchema.shape.id,
  depth: z.coerce.number().int().min(1).max(2).default(1)
});

export const listQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(50)
});

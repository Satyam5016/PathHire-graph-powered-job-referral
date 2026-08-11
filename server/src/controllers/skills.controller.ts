import type { RequestHandler } from "express";
import { listQuerySchema } from "../schemas/api.js";
import { listSkills } from "../services/skills.service.js";

export const listSkillsController: RequestHandler = async (req, res, next) => {
  try {
    const { limit } = listQuerySchema.parse(req.query);
    const skills = await listSkills(limit);

    res.json({ data: skills });
  } catch (error) {
    next(error);
  }
};

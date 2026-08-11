import { Router } from "express";
import { listSkillsController } from "../controllers/skills.controller.js";

export const skillsRouter = Router();

skillsRouter.get("/", listSkillsController);

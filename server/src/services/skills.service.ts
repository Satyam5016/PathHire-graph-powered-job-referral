import { findSkills } from "../repositories/skills.repository.js";
import type { Skill } from "../types/domain.js";

export async function listSkills(limit: number): Promise<Skill[]> {
  return findSkills(limit);
}

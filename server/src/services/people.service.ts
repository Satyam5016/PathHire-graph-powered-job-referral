import { AppError } from "../errors.js";
import {
  findJobMatchesByPersonId,
  findPeople,
  findPersonById,
  findRecommendationsByPersonId
} from "../repositories/people.repository.js";
import type { JobMatch, Person, PersonDetail, PersonRecommendation } from "../types/domain.js";

export async function listPeople(limit: number): Promise<Person[]> {
  return findPeople(limit);
}

export async function getPerson(id: string): Promise<PersonDetail> {
  const person = await findPersonById(id);

  if (!person) {
    throw new AppError("Person not found", 404, "PERSON_NOT_FOUND");
  }

  return person;
}

export async function getJobMatchesForPerson(personId: string): Promise<JobMatch[]> {
  const matches = await findJobMatchesByPersonId(personId);

  if (!matches) {
    throw new AppError("Person not found", 404, "PERSON_NOT_FOUND");
  }

  return matches;
}

export async function getRecommendationsForPerson(id: string): Promise<PersonRecommendation[]> {
  const recommendations = await findRecommendationsByPersonId(id);

  if (!recommendations) {
    throw new AppError("Person not found", 404, "PERSON_NOT_FOUND");
  }

  return recommendations;
}

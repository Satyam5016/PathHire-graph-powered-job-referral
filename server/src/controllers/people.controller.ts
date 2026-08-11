import type { RequestHandler } from "express";
import { idParamSchema, listQuerySchema, personIdParamSchema } from "../schemas/api.js";
import {
  getJobMatchesForPerson,
  getPerson,
  getRecommendationsForPerson,
  listPeople
} from "../services/people.service.js";

export const listPeopleController: RequestHandler = async (req, res, next) => {
  try {
    const { limit } = listQuerySchema.parse(req.query);
    const people = await listPeople(limit);

    res.json({ data: people });
  } catch (error) {
    next(error);
  }
};

export const getPersonController: RequestHandler = async (req, res, next) => {
  try {
    const { id } = idParamSchema.parse(req.params);
    const person = await getPerson(id);

    res.json({ data: person });
  } catch (error) {
    next(error);
  }
};

export const getPersonJobMatchesController: RequestHandler = async (req, res, next) => {
  try {
    const { personId } = personIdParamSchema.parse(req.params);
    const jobMatches = await getJobMatchesForPerson(personId);

    res.json({ data: jobMatches });
  } catch (error) {
    next(error);
  }
};

export const getPersonRecommendationsController: RequestHandler = async (req, res, next) => {
  try {
    const { id } = idParamSchema.parse(req.params);
    const recommendations = await getRecommendationsForPerson(id);

    res.json({ data: recommendations });
  } catch (error) {
    next(error);
  }
};

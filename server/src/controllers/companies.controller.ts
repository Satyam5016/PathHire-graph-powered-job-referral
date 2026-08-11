import type { RequestHandler } from "express";
import { idParamSchema, listQuerySchema } from "../schemas/api.js";
import { getCompany, listCompanies } from "../services/companies.service.js";

export const listCompaniesController: RequestHandler = async (req, res, next) => {
  try {
    const { limit } = listQuerySchema.parse(req.query);
    const companies = await listCompanies(limit);

    res.json({ data: companies });
  } catch (error) {
    next(error);
  }
};

export const getCompanyController: RequestHandler = async (req, res, next) => {
  try {
    const { id } = idParamSchema.parse(req.params);
    const company = await getCompany(id);

    res.json({ data: company });
  } catch (error) {
    next(error);
  }
};

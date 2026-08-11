import { Router } from "express";
import { getCompanyController, listCompaniesController } from "../controllers/companies.controller.js";

export const companiesRouter = Router();

companiesRouter.get("/", listCompaniesController);
companiesRouter.get("/:id", getCompanyController);

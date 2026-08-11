import { AppError } from "../errors.js";
import { findCompanies, findCompanyById } from "../repositories/companies.repository.js";
import type { Company, CompanyDetail } from "../types/domain.js";

export async function listCompanies(limit: number): Promise<Company[]> {
  return findCompanies(limit);
}

export async function getCompany(id: string): Promise<CompanyDetail> {
  const company = await findCompanyById(id);

  if (!company) {
    throw new AppError("Company not found", 404, "COMPANY_NOT_FOUND");
  }

  return company;
}

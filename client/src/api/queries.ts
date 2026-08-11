import { getJson } from "./client";
import type {
  Company,
  GraphNeighborhood,
  Job,
  JobDetail,
  JobMatch,
  Person,
  PersonDetail,
  PersonRecommendation,
  ReferralPath,
  ShortestProfessionalConnection,
  Skill
} from "../types/domain";

export const currentUserId = "person-current-user";

export function getPeople() {
  return getJson<Person[]>("/api/people?limit=100");
}

export function getPerson(id: string) {
  return getJson<PersonDetail>(`/api/people/${id}`);
}

export function getCompanies() {
  return getJson<Company[]>("/api/companies?limit=100");
}

export function getJobs() {
  return getJson<Job[]>("/api/jobs?limit=100");
}

export function getJob(id: string) {
  return getJson<JobDetail>(`/api/jobs/${id}`);
}

export function getSkills() {
  return getJson<Skill[]>("/api/skills?limit=100");
}

export function getRecommendations(id: string) {
  return getJson<PersonRecommendation[]>(`/api/people/${id}/recommendations`);
}

export function getJobMatches(id: string) {
  return getJson<JobMatch[]>(`/api/people/${id}/job-matches`);
}

export function getShortestPath(sourcePersonId: string, targetPersonId: string) {
  const params = new URLSearchParams({ sourcePersonId, targetPersonId });
  return getJson<ShortestProfessionalConnection | null>(`/api/network/shortest-path?${params.toString()}`);
}

export function getReferralPaths(personId: string, companyId: string) {
  const params = new URLSearchParams({ personId, companyId });
  return getJson<ReferralPath[]>(`/api/network/referral-paths?${params.toString()}`);
}

export function getNetworkNeighborhood(personId: string, depth: number) {
  const params = new URLSearchParams({ personId, depth: String(depth) });
  return getJson<GraphNeighborhood>(`/api/network/neighborhood?${params.toString()}`);
}

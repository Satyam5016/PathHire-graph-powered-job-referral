export type Person = {
  id: string;
  name: string;
  title: string;
  location: string;
  experienceYears: number;
};

export type Company = {
  id: string;
  name: string;
  industry: string;
  location: string;
};

export type Job = {
  id: string;
  title: string;
  location: string;
  experienceLevel: string;
  description: string;
};

export type Skill = {
  id: string;
  name: string;
  category: string;
};

export type PersonDetail = Person & {
  companies: Array<Company & { role: string; since: string }>;
  skills: Array<Skill & { proficiency: string }>;
};

export type CompanyDetail = Company & {
  jobs: Job[];
  employees: Array<Person & { role: string; since: string }>;
};

export type JobDetail = Job & {
  company: Company | null;
  skills: Array<Skill & { importance: string }>;
};

export type JobMatch = {
  job: Job;
  company: Company;
  matchedSkills: Skill[];
  missingSkills: Skill[];
  matchPercentage: number;
};

export type ReferralPathPerson = Person;

export type ReferralPathRelationship = {
  type: "KNOWS" | "WORKS_AT";
  since?: string;
  strength?: string;
  role?: string;
};

export type ReferralPathStep = {
  from: ReferralPathPerson;
  relationship: ReferralPathRelationship;
  to: ReferralPathPerson | Company;
};

export type ReferralPath = {
  targetEmployee: Person & {
    role: string;
    since: string;
  };
  company: Company;
  connectionDegree: number;
  path: ReferralPathStep[];
};

export type ProfessionalConnectionRelationship = {
  since?: string;
  strength?: string;
};

export type ShortestProfessionalConnection = {
  people: Person[];
  relationships: ProfessionalConnectionRelationship[];
  hopCount: number;
};

export type GraphNodeType = "Person" | "Company" | "Job" | "Skill";

export type GraphRelationshipType = "KNOWS" | "WORKS_AT" | "HAS_SKILL" | "POSTED" | "REQUIRES";

export type GraphNeighborhoodNode = {
  id: string;
  type: GraphNodeType;
  label: string;
  properties: Record<string, unknown>;
};

export type GraphNeighborhoodEdge = {
  id: string;
  source: string;
  target: string;
  type: GraphRelationshipType;
  properties: Record<string, unknown>;
};

export type GraphNeighborhood = {
  selectedPersonId: string;
  depth: number;
  nodes: GraphNeighborhoodNode[];
  edges: GraphNeighborhoodEdge[];
};

export type PersonRecommendation = {
  person: Person;
  mutualConnections: Person[];
  sharedSkills: Skill[];
  sharedCompanies: Company[];
  sharedIndustries: string[];
  score: number;
  explanation: string;
};

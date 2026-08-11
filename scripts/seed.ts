import { closeDriver, verifyDatabaseConnectivity, withSession } from "../server/src/database.js";

type Person = {
  id: string;
  name: string;
  title: string;
  location: string;
  experienceYears: number;
};

type Company = {
  id: string;
  name: string;
  industry: string;
  location: string;
};

type Job = {
  id: string;
  companyId: string;
  title: string;
  location: string;
  experienceLevel: string;
  description: string;
};

type Skill = {
  id: string;
  name: string;
  category: string;
};

type KnowsRelationship = {
  fromPersonId: string;
  toPersonId: string;
  since: string;
  strength: "weak" | "medium" | "strong";
};

type WorksAtRelationship = {
  personId: string;
  companyId: string;
  role: string;
  since: string;
};

type HasSkillRelationship = {
  personId: string;
  skillId: string;
  proficiency: "beginner" | "intermediate" | "advanced" | "expert";
};

type RequiresRelationship = {
  jobId: string;
  skillId: string;
  importance: "required" | "preferred" | "bonus";
};

const people: Person[] = [
  { id: "person-current-user", name: "Maya Chen", title: "Frontend Engineer", location: "San Francisco, CA", experienceYears: 5 },
  { id: "person-alex-rivera", name: "Alex Rivera", title: "Staff Frontend Engineer", location: "Austin, TX", experienceYears: 9 },
  { id: "person-priya-shah", name: "Priya Shah", title: "Engineering Manager", location: "New York, NY", experienceYears: 11 },
  { id: "person-jordan-kim", name: "Jordan Kim", title: "Backend Engineer", location: "Seattle, WA", experienceYears: 6 },
  { id: "person-sam-patel", name: "Sam Patel", title: "Product Designer", location: "Remote", experienceYears: 7 },
  { id: "person-lena-morris", name: "Lena Morris", title: "Data Scientist", location: "Boston, MA", experienceYears: 8 },
  { id: "person-noah-bennett", name: "Noah Bennett", title: "Recruiting Lead", location: "Chicago, IL", experienceYears: 10 },
  { id: "person-zoe-martinez", name: "Zoe Martinez", title: "DevOps Engineer", location: "Denver, CO", experienceYears: 6 },
  { id: "person-ethan-wright", name: "Ethan Wright", title: "Full Stack Engineer", location: "Los Angeles, CA", experienceYears: 4 },
  { id: "person-amara-okafor", name: "Amara Okafor", title: "Machine Learning Engineer", location: "Atlanta, GA", experienceYears: 7 },
  { id: "person-liam-obrien", name: "Liam O'Brien", title: "Security Engineer", location: "Dublin, IE", experienceYears: 8 },
  { id: "person-nora-singh", name: "Nora Singh", title: "Product Manager", location: "San Jose, CA", experienceYears: 9 },
  { id: "person-caleb-stone", name: "Caleb Stone", title: "Platform Engineer", location: "Portland, OR", experienceYears: 10 },
  { id: "person-ivy-nguyen", name: "Ivy Nguyen", title: "UX Researcher", location: "San Diego, CA", experienceYears: 5 },
  { id: "person-owen-brooks", name: "Owen Brooks", title: "Frontend Engineer", location: "Raleigh, NC", experienceYears: 3 },
  { id: "person-rina-kapoor", name: "Rina Kapoor", title: "Analytics Engineer", location: "New York, NY", experienceYears: 6 },
  { id: "person-mateo-garcia", name: "Mateo Garcia", title: "Solutions Architect", location: "Miami, FL", experienceYears: 12 },
  { id: "person-hannah-lee", name: "Hannah Lee", title: "Technical Recruiter", location: "San Francisco, CA", experienceYears: 7 },
  { id: "person-ben-carter", name: "Ben Carter", title: "Backend Engineer", location: "Austin, TX", experienceYears: 5 },
  { id: "person-sophia-reed", name: "Sophia Reed", title: "Design Engineer", location: "Remote", experienceYears: 4 },
  { id: "person-diego-torres", name: "Diego Torres", title: "Data Engineer", location: "Phoenix, AZ", experienceYears: 7 },
  { id: "person-mila-hart", name: "Mila Hart", title: "Engineering Director", location: "Seattle, WA", experienceYears: 14 },
  { id: "person-kai-tanaka", name: "Kai Tanaka", title: "Mobile Engineer", location: "San Francisco, CA", experienceYears: 6 },
  { id: "person-elena-rossi", name: "Elena Rossi", title: "AI Product Lead", location: "Boston, MA", experienceYears: 10 },
  { id: "person-victor-hale", name: "Victor Hale", title: "Cloud Architect", location: "Denver, CO", experienceYears: 13 },
  { id: "person-tessa-morgan", name: "Tessa Morgan", title: "Customer Engineer", location: "Chicago, IL", experienceYears: 5 },
  { id: "person-arjun-mehta", name: "Arjun Mehta", title: "Graph Engineer", location: "New York, NY", experienceYears: 8 },
  { id: "person-claire-dubois", name: "Claire Dubois", title: "Data Visualization Engineer", location: "Montreal, CA", experienceYears: 6 },
  { id: "person-omar-hassan", name: "Omar Hassan", title: "Infrastructure Engineer", location: "Toronto, CA", experienceYears: 9 },
  { id: "person-mei-lin", name: "Mei Lin", title: "Frontend Architect", location: "Vancouver, CA", experienceYears: 12 },
  { id: "person-gabe-foster", name: "Gabe Foster", title: "Growth Engineer", location: "Nashville, TN", experienceYears: 4 },
  { id: "person-anya-volkov", name: "Anya Volkov", title: "Applied AI Engineer", location: "New York, NY", experienceYears: 7 },
  { id: "person-sienna-price", name: "Sienna Price", title: "People Partner", location: "San Francisco, CA", experienceYears: 8 },
  { id: "person-marcus-young", name: "Marcus Young", title: "QA Automation Engineer", location: "Dallas, TX", experienceYears: 5 },
  { id: "person-fatima-alvarez", name: "Fatima Alvarez", title: "Developer Advocate", location: "Austin, TX", experienceYears: 6 },
  { id: "person-eli-cohen", name: "Eli Cohen", title: "Search Engineer", location: "Tel Aviv, IL", experienceYears: 9 },
  { id: "person-june-parker", name: "June Parker", title: "Operations Manager", location: "Remote", experienceYears: 11 },
  { id: "person-tariq-banks", name: "Tariq Banks", title: "Site Reliability Engineer", location: "Atlanta, GA", experienceYears: 8 },
  { id: "person-olivia-snow", name: "Olivia Snow", title: "Content Strategist", location: "Portland, OR", experienceYears: 6 },
  { id: "person-ryan-miles", name: "Ryan Miles", title: "Database Engineer", location: "Seattle, WA", experienceYears: 10 }
];

const companies: Company[] = [
  { id: "company-nebula-labs", name: "Nebula Labs", industry: "AI Infrastructure", location: "San Francisco, CA" },
  { id: "company-orbitworks", name: "OrbitWorks", industry: "Developer Tools", location: "Austin, TX" },
  { id: "company-lattice-financial", name: "Lattice Financial", industry: "Fintech", location: "New York, NY" },
  { id: "company-brightpath-health", name: "BrightPath Health", industry: "Healthtech", location: "Boston, MA" },
  { id: "company-pulsegrid", name: "PulseGrid", industry: "Climate Tech", location: "Denver, CO" },
  { id: "company-quietcloud", name: "QuietCloud", industry: "Cloud Security", location: "Seattle, WA" },
  { id: "company-signalforge", name: "SignalForge", industry: "Analytics", location: "Chicago, IL" },
  { id: "company-northstar-robotics", name: "Northstar Robotics", industry: "Robotics", location: "Pittsburgh, PA" }
];

const skills: Skill[] = [
  { id: "skill-react", name: "React", category: "Frontend" },
  { id: "skill-typescript", name: "TypeScript", category: "Programming" },
  { id: "skill-node", name: "Node.js", category: "Backend" },
  { id: "skill-graphql", name: "GraphQL", category: "Backend" },
  { id: "skill-cypher", name: "Cypher", category: "Graph" },
  { id: "skill-graph-modeling", name: "Graph Data Modeling", category: "Graph" },
  { id: "skill-python", name: "Python", category: "Programming" },
  { id: "skill-machine-learning", name: "Machine Learning", category: "AI" },
  { id: "skill-data-visualization", name: "Data Visualization", category: "Data" },
  { id: "skill-sql", name: "SQL", category: "Data" },
  { id: "skill-aws", name: "AWS", category: "Cloud" },
  { id: "skill-kubernetes", name: "Kubernetes", category: "Infrastructure" },
  { id: "skill-security", name: "Security Engineering", category: "Security" },
  { id: "skill-product-strategy", name: "Product Strategy", category: "Product" },
  { id: "skill-ux-research", name: "UX Research", category: "Design" },
  { id: "skill-figma", name: "Figma", category: "Design" },
  { id: "skill-observability", name: "Observability", category: "Infrastructure" },
  { id: "skill-ci-cd", name: "CI/CD", category: "Infrastructure" },
  { id: "skill-recruiting", name: "Technical Recruiting", category: "People" },
  { id: "skill-testing", name: "Test Automation", category: "Quality" }
];

const jobs: Job[] = [
  { id: "job-nebula-frontend", companyId: "company-nebula-labs", title: "Frontend Engineer", location: "San Francisco, CA", experienceLevel: "Mid-level", description: "Build graph-powered recruiting experiences for technical teams." },
  { id: "job-nebula-graph", companyId: "company-nebula-labs", title: "Graph Engineer", location: "Remote", experienceLevel: "Senior", description: "Design and optimize graph models for career network traversal." },
  { id: "job-nebula-ai-product", companyId: "company-nebula-labs", title: "AI Product Manager", location: "San Francisco, CA", experienceLevel: "Senior", description: "Lead product discovery for AI-assisted hiring workflows." },
  { id: "job-orbit-fullstack", companyId: "company-orbitworks", title: "Full Stack Engineer", location: "Austin, TX", experienceLevel: "Mid-level", description: "Ship developer-facing collaboration features across React and Node.js." },
  { id: "job-orbit-platform", companyId: "company-orbitworks", title: "Platform Engineer", location: "Remote", experienceLevel: "Senior", description: "Improve deployment, CI, and observability for developer tools." },
  { id: "job-lattice-backend", companyId: "company-lattice-financial", title: "Backend Engineer", location: "New York, NY", experienceLevel: "Mid-level", description: "Build secure financial APIs and transaction workflows." },
  { id: "job-lattice-security", companyId: "company-lattice-financial", title: "Security Engineer", location: "New York, NY", experienceLevel: "Senior", description: "Protect fintech systems through secure design and automation." },
  { id: "job-brightpath-data", companyId: "company-brightpath-health", title: "Data Scientist", location: "Boston, MA", experienceLevel: "Senior", description: "Use clinical and product data to improve care journeys." },
  { id: "job-brightpath-ml", companyId: "company-brightpath-health", title: "Machine Learning Engineer", location: "Remote", experienceLevel: "Senior", description: "Deploy ML models for health operations and patient insights." },
  { id: "job-pulsegrid-devops", companyId: "company-pulsegrid", title: "DevOps Engineer", location: "Denver, CO", experienceLevel: "Mid-level", description: "Operate cloud infrastructure for climate data products." },
  { id: "job-pulsegrid-data-viz", companyId: "company-pulsegrid", title: "Data Visualization Engineer", location: "Remote", experienceLevel: "Mid-level", description: "Create interactive visualizations for energy and climate datasets." },
  { id: "job-quietcloud-cloud", companyId: "company-quietcloud", title: "Cloud Security Architect", location: "Seattle, WA", experienceLevel: "Staff", description: "Design secure cloud systems for enterprise customers." },
  { id: "job-quietcloud-sre", companyId: "company-quietcloud", title: "Site Reliability Engineer", location: "Seattle, WA", experienceLevel: "Senior", description: "Keep security infrastructure reliable, observable, and scalable." },
  { id: "job-signal-analytics", companyId: "company-signalforge", title: "Analytics Engineer", location: "Chicago, IL", experienceLevel: "Mid-level", description: "Model data and build trustworthy metrics for operations teams." },
  { id: "job-signal-recruiter", companyId: "company-signalforge", title: "Technical Recruiter", location: "Remote", experienceLevel: "Mid-level", description: "Recruit engineers and product talent for analytics teams." },
  { id: "job-northstar-robotics", companyId: "company-northstar-robotics", title: "Robotics Software Engineer", location: "Pittsburgh, PA", experienceLevel: "Senior", description: "Build software systems for autonomous warehouse robotics." },
  { id: "job-northstar-qa", companyId: "company-northstar-robotics", title: "QA Automation Engineer", location: "Pittsburgh, PA", experienceLevel: "Mid-level", description: "Automate testing for robotics software and hardware workflows." },
  { id: "job-orbit-devrel", companyId: "company-orbitworks", title: "Developer Advocate", location: "Austin, TX", experienceLevel: "Mid-level", description: "Create technical content and demos for developer communities." },
  { id: "job-lattice-product-design", companyId: "company-lattice-financial", title: "Product Designer", location: "New York, NY", experienceLevel: "Senior", description: "Design trusted financial workflows for business customers." },
  { id: "job-nebula-search", companyId: "company-nebula-labs", title: "Search Engineer", location: "Remote", experienceLevel: "Senior", description: "Improve skill, job, and referral discovery with ranking systems." }
];

const knows: KnowsRelationship[] = [
  { fromPersonId: "person-current-user", toPersonId: "person-alex-rivera", since: "2020-02-01", strength: "strong" },
  { fromPersonId: "person-current-user", toPersonId: "person-sam-patel", since: "2021-06-15", strength: "strong" },
  { fromPersonId: "person-current-user", toPersonId: "person-hannah-lee", since: "2022-09-10", strength: "medium" },
  { fromPersonId: "person-current-user", toPersonId: "person-ethan-wright", since: "2023-03-20", strength: "medium" },
  { fromPersonId: "person-alex-rivera", toPersonId: "person-priya-shah", since: "2018-04-12", strength: "strong" },
  { fromPersonId: "person-alex-rivera", toPersonId: "person-mei-lin", since: "2019-08-01", strength: "medium" },
  { fromPersonId: "person-priya-shah", toPersonId: "person-arjun-mehta", since: "2020-11-03", strength: "strong" },
  { fromPersonId: "person-arjun-mehta", toPersonId: "person-mila-hart", since: "2017-05-19", strength: "medium" },
  { fromPersonId: "person-mila-hart", toPersonId: "person-ryan-miles", since: "2016-01-08", strength: "strong" },
  { fromPersonId: "person-sam-patel", toPersonId: "person-nora-singh", since: "2019-02-14", strength: "strong" },
  { fromPersonId: "person-nora-singh", toPersonId: "person-elena-rossi", since: "2020-10-21", strength: "medium" },
  { fromPersonId: "person-elena-rossi", toPersonId: "person-lena-morris", since: "2018-12-05", strength: "strong" },
  { fromPersonId: "person-lena-morris", toPersonId: "person-amara-okafor", since: "2021-07-18", strength: "medium" },
  { fromPersonId: "person-hannah-lee", toPersonId: "person-noah-bennett", since: "2017-09-11", strength: "strong" },
  { fromPersonId: "person-noah-bennett", toPersonId: "person-sienna-price", since: "2018-03-02", strength: "medium" },
  { fromPersonId: "person-ethan-wright", toPersonId: "person-ben-carter", since: "2022-01-12", strength: "strong" },
  { fromPersonId: "person-ben-carter", toPersonId: "person-jordan-kim", since: "2019-06-30", strength: "medium" },
  { fromPersonId: "person-jordan-kim", toPersonId: "person-caleb-stone", since: "2021-04-16", strength: "strong" },
  { fromPersonId: "person-caleb-stone", toPersonId: "person-victor-hale", since: "2016-07-09", strength: "medium" },
  { fromPersonId: "person-victor-hale", toPersonId: "person-omar-hassan", since: "2018-10-23", strength: "strong" },
  { fromPersonId: "person-zoe-martinez", toPersonId: "person-tariq-banks", since: "2020-05-04", strength: "strong" },
  { fromPersonId: "person-tariq-banks", toPersonId: "person-omar-hassan", since: "2021-01-17", strength: "medium" },
  { fromPersonId: "person-ivy-nguyen", toPersonId: "person-sophia-reed", since: "2022-08-22", strength: "strong" },
  { fromPersonId: "person-sophia-reed", toPersonId: "person-sam-patel", since: "2023-02-03", strength: "medium" },
  { fromPersonId: "person-rina-kapoor", toPersonId: "person-diego-torres", since: "2019-09-09", strength: "strong" },
  { fromPersonId: "person-diego-torres", toPersonId: "person-claire-dubois", since: "2020-12-12", strength: "medium" },
  { fromPersonId: "person-claire-dubois", toPersonId: "person-arjun-mehta", since: "2021-11-11", strength: "weak" },
  { fromPersonId: "person-mateo-garcia", toPersonId: "person-fatima-alvarez", since: "2018-04-04", strength: "medium" },
  { fromPersonId: "person-fatima-alvarez", toPersonId: "person-gabe-foster", since: "2022-06-06", strength: "strong" },
  { fromPersonId: "person-gabe-foster", toPersonId: "person-olivia-snow", since: "2023-09-01", strength: "medium" },
  { fromPersonId: "person-anya-volkov", toPersonId: "person-elena-rossi", since: "2022-10-10", strength: "strong" },
  { fromPersonId: "person-liam-obrien", toPersonId: "person-victor-hale", since: "2019-01-28", strength: "medium" },
  { fromPersonId: "person-kai-tanaka", toPersonId: "person-mei-lin", since: "2020-03-18", strength: "strong" },
  { fromPersonId: "person-marcus-young", toPersonId: "person-ryan-miles", since: "2021-05-25", strength: "medium" },
  { fromPersonId: "person-june-parker", toPersonId: "person-sienna-price", since: "2017-07-07", strength: "weak" },
  { fromPersonId: "person-alex-rivera", toPersonId: "person-owen-brooks", since: "2022-04-15", strength: "medium" },
  { fromPersonId: "person-owen-brooks", toPersonId: "person-mei-lin", since: "2023-01-09", strength: "weak" },
  { fromPersonId: "person-priya-shah", toPersonId: "person-mila-hart", since: "2016-05-10", strength: "strong" },
  { fromPersonId: "person-nora-singh", toPersonId: "person-priya-shah", since: "2019-11-13", strength: "medium" },
  { fromPersonId: "person-jordan-kim", toPersonId: "person-ryan-miles", since: "2020-07-21", strength: "medium" }
];

const extraKnows = people.slice(0, 40).flatMap((person, index) => {
  const next = people[(index + 3) % people.length];
  const far = people[(index + 11) % people.length];
  return [
    {
      fromPersonId: person.id,
      toPersonId: next.id,
      since: `202${index % 4}-0${(index % 9) + 1}-15`,
      strength: index % 3 === 0 ? "strong" : index % 3 === 1 ? "medium" : "weak"
    },
    {
      fromPersonId: person.id,
      toPersonId: far.id,
      since: `201${index % 9}-0${(index % 9) + 1}-20`,
      strength: index % 2 === 0 ? "medium" : "weak"
    }
  ] satisfies KnowsRelationship[];
});

const allKnows = dedupeRelationships([...knows, ...extraKnows], (rel) => `${rel.fromPersonId}:${rel.toPersonId}`);

const worksAt: WorksAtRelationship[] = people.map((person, index) => ({
  personId: person.id,
  companyId: companies[index % companies.length].id,
  role: person.title,
  since: `${2014 + (index % 10)}-${String((index % 12) + 1).padStart(2, "0")}-01`
}));

const baseSkillIds = skills.map((skill) => skill.id);
const hasSkills: HasSkillRelationship[] = people.flatMap((person, index) => {
  const focusedSkillIds =
    person.id === "person-current-user"
      ? ["skill-react", "skill-typescript", "skill-node", "skill-cypher", "skill-data-visualization"]
      : [
          baseSkillIds[index % baseSkillIds.length],
          baseSkillIds[(index + 3) % baseSkillIds.length],
          baseSkillIds[(index + 7) % baseSkillIds.length]
        ];

  return focusedSkillIds.map((skillId, skillIndex) => ({
    personId: person.id,
    skillId,
    proficiency: skillIndex === 0 ? "expert" : skillIndex === 1 ? "advanced" : "intermediate"
  }));
});

const requires: RequiresRelationship[] = jobs.flatMap((job, index) => {
  const jobSkillMap: Record<string, string[]> = {
    "job-nebula-frontend": ["skill-react", "skill-typescript", "skill-data-visualization", "skill-testing"],
    "job-nebula-graph": ["skill-cypher", "skill-graph-modeling", "skill-node", "skill-sql"],
    "job-nebula-ai-product": ["skill-product-strategy", "skill-machine-learning", "skill-ux-research", "skill-sql"],
    "job-orbit-fullstack": ["skill-react", "skill-typescript", "skill-node", "skill-graphql"],
    "job-orbit-platform": ["skill-aws", "skill-kubernetes", "skill-observability", "skill-ci-cd"],
    "job-lattice-backend": ["skill-node", "skill-typescript", "skill-sql", "skill-security"],
    "job-lattice-security": ["skill-security", "skill-aws", "skill-ci-cd", "skill-observability"],
    "job-brightpath-data": ["skill-python", "skill-machine-learning", "skill-sql", "skill-data-visualization"],
    "job-brightpath-ml": ["skill-python", "skill-machine-learning", "skill-aws", "skill-testing"],
    "job-pulsegrid-devops": ["skill-aws", "skill-kubernetes", "skill-ci-cd", "skill-observability"],
    "job-pulsegrid-data-viz": ["skill-data-visualization", "skill-react", "skill-typescript", "skill-sql"],
    "job-quietcloud-cloud": ["skill-security", "skill-aws", "skill-kubernetes", "skill-observability"],
    "job-quietcloud-sre": ["skill-observability", "skill-kubernetes", "skill-ci-cd", "skill-aws"],
    "job-signal-analytics": ["skill-sql", "skill-data-visualization", "skill-python", "skill-product-strategy"],
    "job-signal-recruiter": ["skill-recruiting", "skill-product-strategy", "skill-ux-research", "skill-data-visualization"],
    "job-northstar-robotics": ["skill-python", "skill-machine-learning", "skill-testing", "skill-kubernetes"],
    "job-northstar-qa": ["skill-testing", "skill-python", "skill-ci-cd", "skill-observability"],
    "job-orbit-devrel": ["skill-typescript", "skill-node", "skill-product-strategy", "skill-recruiting"],
    "job-lattice-product-design": ["skill-figma", "skill-ux-research", "skill-product-strategy", "skill-data-visualization"],
    "job-nebula-search": ["skill-python", "skill-machine-learning", "skill-graph-modeling", "skill-sql"]
  };

  return jobSkillMap[job.id].map((skillId, skillIndex) => ({
    jobId: job.id,
    skillId,
    importance: skillIndex < 2 ? "required" : skillIndex === 2 ? "preferred" : "bonus"
  }));
});

function dedupeRelationships<T>(relationships: T[], keyFor: (relationship: T) => string): T[] {
  const seen = new Set<string>();
  return relationships.filter((relationship) => {
    const key = keyFor(relationship);
    if (seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });
}

async function seed(): Promise<void> {
  const isConnected = await verifyDatabaseConnectivity();

  if (!isConnected) {
    throw new Error("Unable to connect to CognoDB. Check COGNODB_URI, COGNODB_USERNAME, and COGNODB_PASSWORD.");
  }

  await withSession(async (session) => {
    await session.executeWrite((tx) =>
      tx.run(
        `
        UNWIND $rows AS row
        MERGE (p:Person {id: row.id})
        SET p.name = row.name,
            p.title = row.title,
            p.location = row.location,
            p.experienceYears = row.experienceYears
        `,
        { rows: people }
      )
    );

    await session.executeWrite((tx) =>
      tx.run(
        `
        UNWIND $rows AS row
        MERGE (c:Company {id: row.id})
        SET c.name = row.name,
            c.industry = row.industry,
            c.location = row.location
        `,
        { rows: companies }
      )
    );

    await session.executeWrite((tx) =>
      tx.run(
        `
        UNWIND $rows AS row
        MERGE (j:Job {id: row.id})
        SET j.title = row.title,
            j.location = row.location,
            j.experienceLevel = row.experienceLevel,
            j.description = row.description
        `,
        { rows: jobs }
      )
    );

    await session.executeWrite((tx) =>
      tx.run(
        `
        UNWIND $rows AS row
        MERGE (s:Skill {id: row.id})
        SET s.name = row.name,
            s.category = row.category
        `,
        { rows: skills }
      )
    );

    await session.executeWrite((tx) =>
      tx.run(
        `
        UNWIND $rows AS row
        MATCH (from:Person {id: row.fromPersonId})
        MATCH (to:Person {id: row.toPersonId})
        MERGE (from)-[r:KNOWS]->(to)
        SET r.since = row.since,
            r.strength = row.strength
        `,
        { rows: allKnows }
      )
    );

    await session.executeWrite((tx) =>
      tx.run(
        `
        UNWIND $rows AS row
        MATCH (p:Person {id: row.personId})
        MATCH (c:Company {id: row.companyId})
        MERGE (p)-[r:WORKS_AT]->(c)
        SET r.role = row.role,
            r.since = row.since
        `,
        { rows: worksAt }
      )
    );

    await session.executeWrite((tx) =>
      tx.run(
        `
        UNWIND $rows AS row
        MATCH (p:Person {id: row.personId})
        MATCH (s:Skill {id: row.skillId})
        MERGE (p)-[r:HAS_SKILL]->(s)
        SET r.proficiency = row.proficiency
        `,
        { rows: hasSkills }
      )
    );

    await session.executeWrite((tx) =>
      tx.run(
        `
        UNWIND $rows AS row
        MATCH (c:Company {id: row.companyId})
        MATCH (j:Job {id: row.id})
        MERGE (c)-[:POSTED]->(j)
        `,
        { rows: jobs }
      )
    );

    await session.executeWrite((tx) =>
      tx.run(
        `
        UNWIND $rows AS row
        MATCH (j:Job {id: row.jobId})
        MATCH (s:Skill {id: row.skillId})
        MERGE (j)-[r:REQUIRES]->(s)
        SET r.importance = row.importance
        `,
        { rows: requires }
      )
    );
  });
}

async function readCounts(): Promise<Record<string, number>> {
  return withSession(async (session) => {
    const result = await session.executeRead((tx) =>
      tx.run(`
        MATCH (p:Person)
        WITH count(p) AS people
        MATCH (c:Company)
        WITH people, count(c) AS companies
        MATCH (j:Job)
        WITH people, companies, count(j) AS jobs
        MATCH (s:Skill)
        WITH people, companies, jobs, count(s) AS skills
        MATCH ()-[knows:KNOWS]->()
        WITH people, companies, jobs, skills, count(knows) AS knows
        MATCH ()-[worksAt:WORKS_AT]->()
        WITH people, companies, jobs, skills, knows, count(worksAt) AS worksAt
        MATCH ()-[hasSkill:HAS_SKILL]->()
        WITH people, companies, jobs, skills, knows, worksAt, count(hasSkill) AS hasSkill
        MATCH ()-[posted:POSTED]->()
        WITH people, companies, jobs, skills, knows, worksAt, hasSkill, count(posted) AS posted
        MATCH ()-[requires:REQUIRES]->()
        RETURN people, companies, jobs, skills, knows, worksAt, hasSkill, posted, count(requires) AS requires
      `)
    );

    const record = result.records[0];
    const keys = ["people", "companies", "jobs", "skills", "knows", "worksAt", "hasSkill", "posted", "requires"];

    return Object.fromEntries(keys.map((key) => [key, record.get(key).toNumber()]));
  });
}

async function main(): Promise<void> {
  try {
    await seed();
    const counts = await readCounts();

    console.log("PathHire seed data is ready.");
    console.log(`People: ${counts.people}`);
    console.log(`Companies: ${counts.companies}`);
    console.log(`Jobs: ${counts.jobs}`);
    console.log(`Skills: ${counts.skills}`);
    console.log(`KNOWS relationships: ${counts.knows}`);
    console.log(`WORKS_AT relationships: ${counts.worksAt}`);
    console.log(`HAS_SKILL relationships: ${counts.hasSkill}`);
    console.log(`POSTED relationships: ${counts.posted}`);
    console.log(`REQUIRES relationships: ${counts.requires}`);
  } catch (error) {
    console.error(error instanceof Error ? error.message : "Failed to seed PathHire data.");
    process.exitCode = 1;
  } finally {
    await closeDriver();
  }
}

void main();

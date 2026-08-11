# PathHire

PathHire is a graph-powered job referral and career network built for the Wexa AI CognoDB take-home assignment. It helps users explore how people, companies, jobs, and skills are connected through professional relationships.

## Problem

Traditional job boards show jobs as isolated listings. They do not answer the questions candidates actually ask:

- Who do I know at this company?
- Which jobs match my skills?
- Can someone in my network refer me?
- How far away is a hiring team from my current professional graph?

Those questions are relationship-first, not table-first.

## Solution

PathHire models the hiring network as a graph. Users can browse people, companies, jobs, and skills; find skill-based job matches; discover referral paths to companies; inspect shortest professional connections; and view an interactive network visualization.

## Why a Graph Database?

The core PathHire query is not just "find jobs" or "find companies." It is:

```text
Person -> KNOWS -> Person -> WORKS_AT -> Company -> POSTED -> Job
```

Referral discovery also needs variable-depth paths:

```text
Current Person -[:KNOWS*1..3]- Employee -[:WORKS_AT]- Target Company
```

In a relational database, this requires repeated self-joins or recursive CTEs over a connections table, followed by joins to employees, companies, and jobs. Returning the actual path is especially awkward because the query has to reconstruct each intermediate person and relationship after the join.

In CognoDB with Cypher, relationships are first-class. The query can directly say "walk up to three KNOWS relationships, then find employees at this company" and return the path with relationship properties like `strength`, `since`, and `role`. This makes referral paths, shortest connections, second-degree recommendations, and skill overlap queries natural to express and easy to explain.

## Features

- Dashboard with network statistics, recommended jobs, reachable companies, and insights
- Jobs page with company, location, skill filters, and current-user match details
- People, companies, jobs, and skills APIs
- Referral Path Finder up to three `KNOWS` hops
- Shortest professional connection search
- People You Should Know recommendations
- Interactive React Flow graph visualization
- Loading, empty, error, and database-unavailable states
- Idempotent schema and seed scripts

## Technology Stack

Frontend:

- React
- Vite
- TypeScript
- Tailwind CSS
- React Router
- TanStack Query
- React Flow
- Lucide React

Backend:

- Node.js
- Express
- TypeScript
- official `neo4j-driver`
- Zod
- dotenv
- cors
- helmet

Database:

- CognoDB over Bolt using openCypher

## Architecture

Backend requests follow a simple layered architecture:

```text
routes -> controllers -> services -> repositories -> CognoDB
```

- Controllers validate route and query input with Zod.
- Services handle business rules and not-found behavior.
- Repositories contain all Cypher and database access.
- The database module owns the shared Neo4j driver instance, sessions, connectivity checks, and shutdown.

Frontend data access uses TanStack Query and typed API helpers. Database credentials are never available to frontend code.

## Graph Data Model

```mermaid
graph LR
  Person((Person))
  Company((Company))
  Job((Job))
  Skill((Skill))

  Person -- "KNOWS {since, strength}" --> Person
  Person -- "WORKS_AT {role, since}" --> Company
  Person -- "HAS_SKILL {proficiency}" --> Skill
  Company -- "POSTED" --> Job
  Job -- "REQUIRES {importance}" --> Skill
```

Node labels:

- `Person`: `id`, `name`, `title`, `location`, `experienceYears`
- `Company`: `id`, `name`, `industry`, `location`
- `Job`: `id`, `title`, `location`, `experienceLevel`, `description`
- `Skill`: `id`, `name`, `category`

## Interesting Graph Queries

### 1. Job matching

Find jobs whose required skills overlap with a person's skills.

```cypher
MATCH (person:Person {id: $personId})
MATCH (job:Job)-[:REQUIRES]->(requiredSkill:Skill)
MATCH (company:Company)-[:POSTED]->(job)
WITH person, job, company, collect(DISTINCT requiredSkill) AS requiredSkills
MATCH (person)-[:HAS_SKILL]->(matchedSkill:Skill)<-[:REQUIRES]-(job)
RETURN job, company, collect(DISTINCT matchedSkill) AS matchedSkills
ORDER BY size(matchedSkills) DESC
```

### 2. Referral paths

Find employees at a target company within three professional connections.

```cypher
MATCH (start:Person {id: $personId})
MATCH (company:Company {id: $companyId})
MATCH (employee:Person)-[worksAt:WORKS_AT]->(company)
MATCH path = shortestPath((start)-[:KNOWS*1..3]-(employee))
RETURN employee, company, worksAt, path
ORDER BY length(path) ASC
```

### 3. Shortest connection

Find the shortest `KNOWS` path between two people.

```cypher
MATCH (source:Person {id: $sourcePersonId})
MATCH (target:Person {id: $targetPersonId})
MATCH path = shortestPath((source)-[:KNOWS*1..6]-(target))
RETURN nodes(path) AS people,
       relationships(path) AS relationships,
       length(path) AS hopCount
```

### 4. Second-degree recommendations

Recommend people through mutual connections, excluding existing direct connections.

```cypher
MATCH (person:Person {id: $id})-[:KNOWS]-(mutual:Person)-[:KNOWS]-(recommended:Person)
WHERE recommended.id <> person.id
  AND NOT (person)-[:KNOWS]-(recommended)
OPTIONAL MATCH (person)-[:HAS_SKILL]->(sharedSkill:Skill)<-[:HAS_SKILL]-(recommended)
RETURN recommended,
       count(DISTINCT mutual) AS mutualConnections,
       count(DISTINCT sharedSkill) AS sharedSkills
ORDER BY mutualConnections DESC, sharedSkills DESC
```

## Project Structure

```text
client/              React frontend
server/              Express API
scripts/             Schema and seed scripts
docs/                Documentation and screenshot placeholders
docs/screenshots/    Screenshots for evaluator review
```

## CognoDB Setup

1. Create a CognoDB Cloud account.
2. Create a `c0` instance.
3. Copy the generated Bolt URI.
4. Save the generated database password immediately.
5. Configure the backend environment variables in `.env`.

Do not commit actual credentials.

## Environment Variables

Copy the example file:

```bash
cp .env.example .env
```

Required backend values:

```env
PORT=4000
CLIENT_ORIGIN=http://localhost:5173
COGNODB_URI=
COGNODB_USERNAME=
COGNODB_PASSWORD=
```

`COGNODB_*` values are used only by the backend.

## Installation

```bash
npm install
```

## Seed Database

Create constraints and indexes:

```bash
npm run setup:schema
```

Seed realistic demo data:

```bash
npm run seed
```

The seed script is idempotent and uses `MERGE` with parameterized Cypher.

## Running Locally

Start frontend and backend together:

```bash
npm run dev
```

Default URLs:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:4000`
- Health: `http://localhost:4000/api/health`

## Error Handling

When CognoDB is unavailable, the backend returns:

```json
{
  "error": "DATABASE_UNAVAILABLE",
  "message": "The graph database is temporarily unavailable."
}
```

with HTTP `503 Service Unavailable`.

The frontend detects this response and shows a database-unavailable state with a Retry button. API responses never expose driver internals, stack traces, passwords, or database URIs.

## Security

- Credentials come only from environment variables.
- Database credentials are never exposed to frontend code.
- `.env` files are ignored by Git.
- All user-controlled Cypher values use parameters.
- API route and query inputs are validated with Zod.
- CORS is restricted to `CLIENT_ORIGIN`.
- Production requires an explicit non-localhost `CLIENT_ORIGIN`.

## Screenshots

Screenshot placeholders:

- `docs/screenshots/dashboard.png`
- `docs/screenshots/jobs.png`
- `docs/screenshots/network-visualization.png`
- `docs/screenshots/referral-path-finder.png`

## Deployment

Build both workspaces:

```bash
npm run build
```

Production requirements:

- Set `NODE_ENV=production`
- Set a non-localhost `CLIENT_ORIGIN`
- Set CognoDB credentials as environment variables
- Serve `client/dist`
- Run the compiled server from `server/dist`

## Trade-offs

- The frontend uses the seeded current user ID for demo clarity.
- Dashboard graph metrics make several bounded API calls instead of adding a custom aggregate endpoint.
- The React Flow layout is deterministic and lightweight rather than using a force-directed layout library.
- The API is read-focused because this assignment emphasizes graph traversal and discovery.

## Future Improvements

- Authentication and user-specific sessions
- Saved job lists and referral requests
- Full-text search for people, jobs, companies, and skills
- Server-side aggregate dashboard endpoint
- Richer graph layout controls
- CI pipeline with integration tests against a disposable CognoDB instance

# AGENTS.md

Guidance for future coding agents working on PathHire, a graph-powered job referral and career network for the Wexa AI take-home assignment.

## Project Constraints

- Use TypeScript for all frontend and backend code.
- Keep frontend and backend code separated.
- Do not implement application functionality unless the current task explicitly asks for it.
- Prefer simple, interview-explainable code over clever abstractions.
- Avoid unnecessary technologies, frameworks, services, or architectural layers.

## Database Rules

- CognoDB is the only database for this project.
- Access CognoDB using the official `neo4j-driver` JavaScript driver.
- Use openCypher queries through Bolt.
- Use parameterized Cypher queries only.
- Never concatenate user input into Cypher strings.
- Keep Cypher queries inside repository modules, not controllers or route handlers.
- Credentials must come only from environment variables.
- Never expose database credentials to the frontend.
- Never commit secrets, local `.env` files, API keys, passwords, or database URLs.

## Backend Architecture

- Use Node.js, Express, TypeScript, Zod, and the official `neo4j-driver`.
- Validate API inputs with Zod at the API boundary.
- Keep controllers thin:
  - parse and validate request data
  - call services
  - return responses
  - handle expected errors cleanly
- Put business logic in services.
- Put database access and Cypher queries in repositories.
- Handle CognoDB being unavailable gracefully with clear API errors.
- Do not leak internal errors, stack traces, or credentials in API responses.

## Frontend Architecture

- Use React, Vite, TypeScript, Tailwind CSS, shadcn/ui, React Flow, TanStack Query, React Router, and Lucide React when frontend work is requested.
- Keep API calls out of presentation-only components.
- Never read database credentials or database connection settings from frontend code.
- Implement loading states for async UI.
- Implement empty states where data may be absent.
- Implement user-visible error states for failed API calls.
- Keep graph visualization focused on people, companies, jobs, skills, and their relationships.

## Graph Model

Use the required graph model unless a task explicitly changes it:

```cypher
(:Person)
(:Company)
(:Job)
(:Skill)

(:Person)-[:KNOWS]->(:Person)
(:Person)-[:WORKS_AT]->(:Company)
(:Person)-[:HAS_SKILL]->(:Skill)
(:Company)-[:POSTED]->(:Job)
(:Job)-[:REQUIRES]->(:Skill)
```

## Required Workflow

For every coding task:

1. Inspect the existing repository first.
2. Explain briefly what will change.
3. Modify only files required for the task.
4. Run TypeScript/type checks after changes when a project script exists.
5. Run relevant tests after changes when a test script exists.
6. Fix typecheck or test failures before stopping.
7. Summarize the files changed.

If no typecheck or test script exists yet, state that clearly in the final summary.

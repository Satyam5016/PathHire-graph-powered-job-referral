# PathHire Data Model

PathHire uses CognoDB as a graph database so the application can traverse professional relationships directly. The model represents people, companies, jobs, and skills as nodes, with professional context stored on relationships where the context belongs.

## Nodes

### Person

Represents a professional in the referral network.

Properties:

- `id`: stable unique identifier
- `name`: display name
- `title`: current professional title
- `location`: city, region, or remote location
- `experienceYears`: total years of professional experience

### Company

Represents an employer or hiring organization.

Properties:

- `id`: stable unique identifier
- `name`: company name
- `industry`: primary industry
- `location`: headquarters or primary hiring location

### Job

Represents an open role posted by a company.

Properties:

- `id`: stable unique identifier
- `title`: job title
- `location`: role location
- `experienceLevel`: expected seniority
- `description`: short role summary

### Skill

Represents a skill that people can have and jobs can require.

Properties:

- `id`: stable unique identifier
- `name`: skill name
- `category`: skill category, such as engineering, design, product, or data

## Relationships

### `(:Person)-[:KNOWS]->(:Person)`

Represents a professional connection between two people.

Properties:

- `since`: when the relationship began
- `strength`: relationship strength, such as weak, medium, or strong

### `(:Person)-[:WORKS_AT]->(:Company)`

Represents a person's current or past employment at a company.

Properties:

- `role`: role held at the company
- `since`: when the person started working there

### `(:Person)-[:HAS_SKILL]->(:Skill)`

Represents a skill associated with a person.

Properties:

- `proficiency`: skill level, such as beginner, intermediate, advanced, or expert

### `(:Company)-[:POSTED]->(:Job)`

Represents a job posted by a company.

Properties: none

### `(:Job)-[:REQUIRES]->(:Skill)`

Represents a skill required by a job.

Properties:

- `importance`: how important the skill is for the job, such as required, preferred, or bonus

## Schema

The setup script creates uniqueness constraints for stable node identifiers:

```cypher
CREATE CONSTRAINT person_id_unique IF NOT EXISTS
FOR (p:Person)
REQUIRE p.id IS UNIQUE;

CREATE CONSTRAINT company_id_unique IF NOT EXISTS
FOR (c:Company)
REQUIRE c.id IS UNIQUE;

CREATE CONSTRAINT job_id_unique IF NOT EXISTS
FOR (j:Job)
REQUIRE j.id IS UNIQUE;

CREATE CONSTRAINT skill_id_unique IF NOT EXISTS
FOR (s:Skill)
REQUIRE s.id IS UNIQUE;
```

It also creates lookup indexes for common search and filter fields:

```cypher
CREATE INDEX person_name_index IF NOT EXISTS FOR (p:Person) ON (p.name);
CREATE INDEX person_location_index IF NOT EXISTS FOR (p:Person) ON (p.location);
CREATE INDEX company_name_index IF NOT EXISTS FOR (c:Company) ON (c.name);
CREATE INDEX company_industry_index IF NOT EXISTS FOR (c:Company) ON (c.industry);
CREATE INDEX job_title_index IF NOT EXISTS FOR (j:Job) ON (j.title);
CREATE INDEX job_location_index IF NOT EXISTS FOR (j:Job) ON (j.location);
CREATE INDEX job_experience_level_index IF NOT EXISTS FOR (j:Job) ON (j.experienceLevel);
CREATE INDEX skill_name_index IF NOT EXISTS FOR (s:Skill) ON (s.name);
CREATE INDEX skill_category_index IF NOT EXISTS FOR (s:Skill) ON (s.category);
```

All schema statements use `IF NOT EXISTS`, so running `npm run setup:schema` repeatedly is safe.

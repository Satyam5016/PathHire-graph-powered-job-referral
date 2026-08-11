import { BriefcaseBusiness, Building2, CheckCircle2, MapPin, SlidersHorizontal, X } from "lucide-react";
import { useMemo, useState } from "react";
import { useQueries, useQuery } from "@tanstack/react-query";
import { currentUserId, getJob, getJobMatches, getJobs } from "../api/queries";
import { EmptyState } from "../components/EmptyState";
import { ErrorState } from "../components/ErrorState";
import { LoadingState } from "../components/LoadingState";
import { PageHeader } from "../components/PageHeader";
import type { JobDetail, JobMatch, Skill } from "../types/domain";

type JobCardData = {
  detail: JobDetail;
  match: JobMatch | undefined;
  matchedSkills: Skill[];
  missingSkills: Skill[];
  matchPercentage: number;
};

function uniqueSorted(values: string[]) {
  return [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b));
}

function FilterSelect({
  label,
  value,
  options,
  onChange
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</span>
      <select
        className="mt-2 h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition hover:border-slate-300 focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">All {label.toLowerCase()}</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

function SkillPills({ skills, tone }: { skills: Array<Skill & { importance?: string }>; tone: "slate" | "emerald" | "rose" }) {
  const styles = {
    slate: "bg-slate-100 text-slate-700",
    emerald: "bg-emerald-50 text-emerald-700",
    rose: "bg-rose-50 text-rose-700"
  };

  return (
    <div className="flex flex-wrap gap-2">
      {skills.map((skill) => (
        <span key={skill.id} className={`rounded-md px-2 py-1 text-xs font-medium ${styles[tone]}`}>
          {skill.name}
        </span>
      ))}
    </div>
  );
}

function JobCard({ detail, matchedSkills, missingSkills, matchPercentage }: JobCardData) {
  return (
    <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300 hover:shadow">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold text-slate-950">{detail.title}</h2>
          <div className="mt-2 flex flex-wrap gap-3 text-sm text-slate-600">
            <span className="inline-flex items-center gap-1">
              <Building2 className="h-4 w-4 text-slate-400" aria-hidden="true" />
              {detail.company?.name ?? "Company unavailable"}
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-4 w-4 text-slate-400" aria-hidden="true" />
              {detail.location}
            </span>
          </div>
          <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-600">{detail.description}</p>
        </div>
        <div className="flex shrink-0 flex-row gap-2 lg:flex-col lg:items-end">
          <span className="w-fit rounded-md bg-amber-50 px-2.5 py-1 text-sm font-semibold text-amber-700 ring-1 ring-amber-100">
            {detail.experienceLevel}
          </span>
          <span className="w-fit rounded-md bg-emerald-50 px-2.5 py-1 text-sm font-semibold text-emerald-700 ring-1 ring-emerald-100">
            {matchPercentage}% match
          </span>
        </div>
      </div>

      <div className="mt-5">
        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
          <div className="h-full rounded-full bg-emerald-500" style={{ width: `${matchPercentage}%` }} />
        </div>
      </div>

      <div className="mt-5 grid gap-4 xl:grid-cols-3">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Required skills</p>
          {detail.skills.length > 0 ? (
            <SkillPills skills={detail.skills} tone="slate" />
          ) : (
            <p className="text-sm text-slate-500">No required skills returned.</p>
          )}
        </div>
        <div>
          <p className="mb-2 inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
            Matched skills
          </p>
          {matchedSkills.length > 0 ? (
            <SkillPills skills={matchedSkills} tone="emerald" />
          ) : (
            <p className="text-sm text-slate-500">No overlap yet.</p>
          )}
        </div>
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Missing skills</p>
          {missingSkills.length > 0 ? (
            <SkillPills skills={missingSkills} tone="rose" />
          ) : (
            <p className="text-sm text-slate-500">All required skills matched.</p>
          )}
        </div>
      </div>
    </article>
  );
}

export function Jobs() {
  const [companyFilter, setCompanyFilter] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [skillFilter, setSkillFilter] = useState("");

  const jobsQuery = useQuery({ queryKey: ["jobs"], queryFn: getJobs });
  const jobMatchesQuery = useQuery({
    queryKey: ["jobMatches", currentUserId],
    queryFn: () => getJobMatches(currentUserId)
  });

  const jobDetailQueries = useQueries({
    queries: (jobsQuery.data ?? []).map((job) => ({
      queryKey: ["job", job.id],
      queryFn: () => getJob(job.id),
      enabled: jobsQuery.isSuccess
    }))
  });

  const isLoading =
    jobsQuery.isLoading || jobMatchesQuery.isLoading || jobDetailQueries.some((query) => query.isLoading);
  const isError = jobsQuery.isError || jobMatchesQuery.isError || jobDetailQueries.some((query) => query.isError);

  const jobCards = useMemo<JobCardData[]>(() => {
    const matchByJobId = new Map((jobMatchesQuery.data ?? []).map((match) => [match.job.id, match]));

    return jobDetailQueries
      .map((query) => query.data)
      .filter((detail): detail is JobDetail => Boolean(detail))
      .map((detail) => {
        const match = matchByJobId.get(detail.id);
        return {
          detail,
          match,
          matchedSkills: match?.matchedSkills ?? [],
          missingSkills: match?.missingSkills ?? detail.skills,
          matchPercentage: match?.matchPercentage ?? 0
        };
      })
      .sort((a, b) => b.matchPercentage - a.matchPercentage || a.detail.title.localeCompare(b.detail.title));
  }, [jobDetailQueries, jobMatchesQuery.data]);

  const filterOptions = useMemo(
    () => ({
      companies: uniqueSorted(jobCards.map((card) => card.detail.company?.name ?? "")),
      locations: uniqueSorted(jobCards.map((card) => card.detail.location)),
      skills: uniqueSorted(jobCards.flatMap((card) => card.detail.skills.map((skill) => skill.name)))
    }),
    [jobCards]
  );

  const filteredJobs = jobCards.filter((card) => {
    const companyMatches = !companyFilter || card.detail.company?.name === companyFilter;
    const locationMatches = !locationFilter || card.detail.location === locationFilter;
    const skillMatches = !skillFilter || card.detail.skills.some((skill) => skill.name === skillFilter);
    return companyMatches && locationMatches && skillMatches;
  });

  const hasActiveFilters = Boolean(companyFilter || locationFilter || skillFilter);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Jobs"
        description="Browse roles, required skills, and how strongly they match the current person."
        actions={
          hasActiveFilters ? (
            <button
              type="button"
              className="inline-flex h-10 items-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
              onClick={() => {
                setCompanyFilter("");
                setLocationFilter("");
                setSkillFilter("");
              }}
            >
              <X className="h-4 w-4" aria-hidden="true" />
              Clear
            </button>
          ) : null
        }
      />

      <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-200 pb-4">
          <SlidersHorizontal className="h-4 w-4 text-slate-500" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-slate-950">Filters</h2>
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <FilterSelect label="Company" value={companyFilter} options={filterOptions.companies} onChange={setCompanyFilter} />
          <FilterSelect label="Location" value={locationFilter} options={filterOptions.locations} onChange={setLocationFilter} />
          <FilterSelect label="Skill" value={skillFilter} options={filterOptions.skills} onChange={setSkillFilter} />
        </div>
      </section>

      {isLoading ? <LoadingState label="Loading jobs" /> : null}
      {isError ? (
        <ErrorState
          error={jobsQuery.error ?? jobMatchesQuery.error ?? jobDetailQueries.find((query) => query.error)?.error}
          message="PathHire could not load jobs, job details, or match data from the API."
          onRetry={() => {
            void jobsQuery.refetch();
            void jobMatchesQuery.refetch();
            jobDetailQueries.forEach((query) => void query.refetch());
          }}
        />
      ) : null}
      {!isLoading && !isError && jobCards.length === 0 ? (
        <EmptyState title="No jobs found" description="Seed the graph to populate open roles." icon={BriefcaseBusiness} />
      ) : null}
      {!isLoading && !isError && jobCards.length > 0 && filteredJobs.length === 0 ? (
        <EmptyState
          title="No jobs match these filters"
          description="Try clearing a company, location, or skill filter to broaden the results."
          icon={BriefcaseBusiness}
        />
      ) : null}
      {!isLoading && !isError && filteredJobs.length > 0 ? (
        <section className="grid gap-4">
          {filteredJobs.map((card) => (
            <JobCard key={card.detail.id} {...card} />
          ))}
        </section>
      ) : null}
    </div>
  );
}

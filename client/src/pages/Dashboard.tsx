import {
  ArrowUpRight,
  BriefcaseBusiness,
  Building2,
  Lightbulb,
  MapPin,
  Network,
  Route,
  Sparkles,
  Users
} from "lucide-react";
import type { ReactNode } from "react";
import { useQueries, useQuery } from "@tanstack/react-query";
import {
  currentUserId,
  getCompanies,
  getJobMatches,
  getPeople,
  getRecommendations,
  getReferralPaths,
  getShortestPath
} from "../api/queries";
import { EmptyState } from "../components/EmptyState";
import { ErrorState } from "../components/ErrorState";
import { LoadingState } from "../components/LoadingState";
import { PageHeader } from "../components/PageHeader";
import { StatCard } from "../components/StatCard";
import type { Company, JobMatch, PersonRecommendation, ReferralPath } from "../types/domain";

type SectionCardProps = {
  title: string;
  description: string;
  icon: ReactNode;
  isLoading: boolean;
  isError: boolean;
  isEmpty: boolean;
  error?: unknown;
  onRetry?: () => void;
  emptyTitle: string;
  emptyDescription: string;
  children: ReactNode;
};

function SectionCard({
  title,
  description,
  icon,
  isLoading,
  isError,
  isEmpty,
  error,
  onRetry,
  emptyTitle,
  emptyDescription,
  children
}: SectionCardProps) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-slate-100 text-slate-700 ring-1 ring-slate-200">
          {icon}
        </span>
        <div>
          <h2 className="text-base font-semibold text-slate-950">{title}</h2>
          <p className="mt-1 text-sm leading-6 text-slate-600">{description}</p>
        </div>
      </div>
      <div className="mt-5">
        {isLoading ? <LoadingState label={`Loading ${title.toLowerCase()}`} /> : null}
        {isError ? <ErrorState error={error} message={`${title} could not be loaded from the API.`} onRetry={onRetry} /> : null}
        {!isLoading && !isError && isEmpty ? (
          <EmptyState title={emptyTitle} description={emptyDescription} />
        ) : null}
        {!isLoading && !isError && !isEmpty ? children : null}
      </div>
    </section>
  );
}

function RecommendedJobsList({ matches }: { matches: JobMatch[] }) {
  return (
    <div className="space-y-3">
      {matches.slice(0, 6).map((match) => (
        <article key={match.job.id} className="rounded-lg border border-slate-200 p-4 transition hover:border-slate-300 hover:bg-slate-50/60">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <h3 className="font-semibold text-slate-950">{match.job.title}</h3>
              <p className="mt-1 text-sm text-slate-600">{match.company.name}</p>
              <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-500">{match.job.description}</p>
            </div>
            <span className="w-fit rounded-md bg-emerald-50 px-2.5 py-1 text-sm font-semibold text-emerald-700 ring-1 ring-emerald-100">
              {match.matchPercentage}% match
            </span>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {match.matchedSkills.slice(0, 4).map((skill) => (
              <span key={skill.id} className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
                {skill.name}
              </span>
            ))}
          </div>
        </article>
      ))}
    </div>
  );
}

function PeopleRecommendationsList({ recommendations }: { recommendations: PersonRecommendation[] }) {
  return (
    <div className="space-y-3">
      {recommendations.slice(0, 6).map((recommendation) => (
        <article key={recommendation.person.id} className="rounded-lg border border-slate-200 p-4 transition hover:border-slate-300 hover:bg-slate-50/60">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="font-semibold text-slate-950">{recommendation.person.name}</h3>
              <p className="mt-1 text-sm text-slate-600">{recommendation.person.title}</p>
            </div>
            <span className="rounded-md bg-sky-50 px-2 py-1 text-xs font-semibold text-sky-700 ring-1 ring-sky-100">
              score {recommendation.score}
            </span>
          </div>
          <p className="mt-3 text-sm font-medium text-slate-700">{recommendation.explanation}</p>
          <p className="mt-2 text-sm text-slate-500">
            {recommendation.mutualConnections
              .slice(0, 3)
              .map((person) => person.name)
              .join(", ") || "No mutual names returned"}
          </p>
        </article>
      ))}
    </div>
  );
}

function ReachableCompaniesList({ rows }: { rows: Array<{ company: Company; paths: ReferralPath[] }> }) {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {rows.slice(0, 8).map(({ company, paths }) => {
        const shortestDegree = Math.min(...paths.map((path) => path.connectionDegree));
        return (
          <article key={company.id} className="rounded-lg border border-slate-200 p-4 transition hover:border-slate-300 hover:bg-slate-50/60">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-semibold text-slate-950">{company.name}</h3>
                <p className="mt-1 text-sm text-slate-600">{company.industry}</p>
              </div>
              <span className="rounded-md bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-700 ring-1 ring-amber-100">
                {shortestDegree} hop{shortestDegree === 1 ? "" : "s"}
              </span>
            </div>
            <p className="mt-3 inline-flex items-center gap-1 text-sm text-slate-500">
              <MapPin className="h-4 w-4" aria-hidden="true" />
              {company.location}
            </p>
            <p className="mt-3 text-sm text-slate-600">
              {paths.length} reachable employee{paths.length === 1 ? "" : "s"}
            </p>
          </article>
        );
      })}
    </div>
  );
}

export function Dashboard() {
  const peopleQuery = useQuery({ queryKey: ["people"], queryFn: getPeople });
  const companiesQuery = useQuery({ queryKey: ["companies"], queryFn: getCompanies });
  const recommendationsQuery = useQuery({
    queryKey: ["recommendations", currentUserId],
    queryFn: () => getRecommendations(currentUserId)
  });
  const jobMatchesQuery = useQuery({
    queryKey: ["jobMatches", currentUserId],
    queryFn: () => getJobMatches(currentUserId)
  });

  const otherPeople = (peopleQuery.data ?? []).filter((person) => person.id !== currentUserId);
  const shortestPathQueries = useQueries({
    queries: otherPeople.map((person) => ({
      queryKey: ["shortestPath", currentUserId, person.id],
      queryFn: () => getShortestPath(currentUserId, person.id),
      enabled: peopleQuery.isSuccess
    }))
  });

  const referralPathQueries = useQueries({
    queries: (companiesQuery.data ?? []).map((company) => ({
      queryKey: ["referralPaths", currentUserId, company.id],
      queryFn: () => getReferralPaths(currentUserId, company.id),
      enabled: companiesQuery.isSuccess
    }))
  });

  const shortestPaths = shortestPathQueries.map((query) => query.data).filter(Boolean);
  const directConnections = shortestPaths.filter((path) => path?.hopCount === 1).length;
  const secondDegreeConnections = shortestPaths.filter((path) => path?.hopCount === 2).length;
  const reachableCompanies = (companiesQuery.data ?? [])
    .map((company, index) => ({
      company,
      paths: referralPathQueries[index]?.data ?? []
    }))
    .filter((row) => row.paths.length > 0)
    .sort((a, b) => {
      const aDegree = Math.min(...a.paths.map((path) => path.connectionDegree));
      const bDegree = Math.min(...b.paths.map((path) => path.connectionDegree));
      return aDegree - bDegree || a.company.name.localeCompare(b.company.name);
    });

  const isShortestPathsLoading = peopleQuery.isLoading || shortestPathQueries.some((query) => query.isLoading);
  const isShortestPathsError = peopleQuery.isError || shortestPathQueries.some((query) => query.isError);
  const isReferralPathsLoading = companiesQuery.isLoading || referralPathQueries.some((query) => query.isLoading);
  const isReferralPathsError = companiesQuery.isError || referralPathQueries.some((query) => query.isError);
  const recommendations = recommendationsQuery.data ?? [];
  const jobMatches = jobMatchesQuery.data ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="A graph-powered overview of referrals, professional distance, skill-fit jobs, and reachable companies."
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Network Connections"
          value={isShortestPathsLoading || isShortestPathsError ? "..." : directConnections}
          icon={Users}
          accent="emerald"
        />
        <StatCard
          label="Second-Degree Connections"
          value={isShortestPathsLoading || isShortestPathsError ? "..." : secondDegreeConnections}
          icon={Network}
          accent="sky"
        />
        <StatCard
          label="Matching Jobs"
          value={jobMatchesQuery.isLoading || jobMatchesQuery.isError ? "..." : jobMatches.length}
          icon={BriefcaseBusiness}
          accent="amber"
        />
        <StatCard
          label="Companies Within Network"
          value={isReferralPathsLoading || isReferralPathsError ? "..." : reachableCompanies.length}
          icon={Building2}
          accent="rose"
        />
      </section>

      <div className="grid gap-5 xl:grid-cols-2">
        <SectionCard
          title="Recommended Jobs"
          description="Roles ranked by skill overlap between the current person and job requirements."
          icon={<Sparkles className="h-5 w-5" aria-hidden="true" />}
          isLoading={jobMatchesQuery.isLoading}
          isError={jobMatchesQuery.isError}
          error={jobMatchesQuery.error}
          onRetry={() => void jobMatchesQuery.refetch()}
          isEmpty={jobMatches.length === 0}
          emptyTitle="No recommended jobs"
          emptyDescription="Skill-based matches will appear after the current person and jobs share required skills."
        >
          <RecommendedJobsList matches={jobMatches} />
        </SectionCard>

        <SectionCard
          title="People You Should Know"
          description="Second-degree recommendations ranked by mutual connections, shared skills, and company relevance."
          icon={<Users className="h-5 w-5" aria-hidden="true" />}
          isLoading={recommendationsQuery.isLoading}
          isError={recommendationsQuery.isError}
          error={recommendationsQuery.error}
          onRetry={() => void recommendationsQuery.refetch()}
          isEmpty={recommendations.length === 0}
          emptyTitle="No people recommendations"
          emptyDescription="Second-degree recommendations will appear when mutual paths exist."
        >
          <PeopleRecommendationsList recommendations={recommendations} />
        </SectionCard>

        <SectionCard
          title="Companies Reachable Through Network"
          description="Companies where someone within three KNOWS hops can potentially make a referral."
          icon={<Building2 className="h-5 w-5" aria-hidden="true" />}
          isLoading={isReferralPathsLoading}
          isError={isReferralPathsError}
          error={companiesQuery.error ?? referralPathQueries.find((query) => query.error)?.error}
          onRetry={() => {
            void companiesQuery.refetch();
            referralPathQueries.forEach((query) => void query.refetch());
          }}
          isEmpty={reachableCompanies.length === 0}
          emptyTitle="No reachable companies"
          emptyDescription="Referral-path results will appear when employees are reachable through the network."
        >
          <ReachableCompaniesList rows={reachableCompanies} />
        </SectionCard>

        <SectionCard
          title="Recent Network Insights"
          description="A quick read on professional distance, referral reach, and current graph activity."
          icon={<Lightbulb className="h-5 w-5" aria-hidden="true" />}
          isLoading={isShortestPathsLoading || recommendationsQuery.isLoading || jobMatchesQuery.isLoading}
          isError={isShortestPathsError || recommendationsQuery.isError || jobMatchesQuery.isError}
          error={
            peopleQuery.error ??
            shortestPathQueries.find((query) => query.error)?.error ??
            recommendationsQuery.error ??
            jobMatchesQuery.error
          }
          onRetry={() => {
            void peopleQuery.refetch();
            shortestPathQueries.forEach((query) => void query.refetch());
            void recommendationsQuery.refetch();
            void jobMatchesQuery.refetch();
          }}
          isEmpty={directConnections + secondDegreeConnections + recommendations.length + jobMatches.length === 0}
          emptyTitle="No insights yet"
          emptyDescription="Insights will populate when the current user's network, skills, and referral paths are available."
        >
          <div className="space-y-3">
            <div className="flex items-start gap-3 rounded-lg border border-slate-200 p-4">
              <Route className="mt-0.5 h-5 w-5 text-emerald-600" aria-hidden="true" />
              <div>
                <p className="font-semibold text-slate-950">Shortest-path scan complete</p>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  Found {directConnections} direct and {secondDegreeConnections} second-degree professional connections.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-lg border border-slate-200 p-4">
              <ArrowUpRight className="mt-0.5 h-5 w-5 text-sky-600" aria-hidden="true" />
              <div>
                <p className="font-semibold text-slate-950">Referral reach is active</p>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  {reachableCompanies.length} companies have at least one reachable employee in the current network.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-lg border border-slate-200 p-4">
              <Sparkles className="mt-0.5 h-5 w-5 text-amber-500" aria-hidden="true" />
              <div>
                <p className="font-semibold text-slate-950">Skill matching is ready</p>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  {jobMatches.length} jobs currently overlap with the current user's skill profile.
                </p>
              </div>
            </div>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}

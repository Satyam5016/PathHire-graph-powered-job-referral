import { Building2, MapPin } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { getCompanies } from "../api/queries";
import { EmptyState } from "../components/EmptyState";
import { ErrorState } from "../components/ErrorState";
import { LoadingState } from "../components/LoadingState";
import { PageHeader } from "../components/PageHeader";

export function Companies() {
  const companiesQuery = useQuery({ queryKey: ["companies"], queryFn: getCompanies });

  if (companiesQuery.isLoading) {
    return <LoadingState label="Loading companies" />;
  }

  if (companiesQuery.isError) {
    return (
      <ErrorState
        error={companiesQuery.error}
        message="PathHire could not load companies from the API."
        onRetry={() => void companiesQuery.refetch()}
      />
    );
  }

  const companies = companiesQuery.data ?? [];

  return (
    <div className="space-y-6">
      <PageHeader title="Companies" description="Hiring organizations represented in the professional graph." />
      {companies.length === 0 ? (
        <EmptyState title="No companies found" description="Seed the graph to populate company profiles." icon={Building2} />
      ) : (
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {companies.map((company) => (
            <article key={company.id} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300 hover:shadow">
              <span className="flex h-10 w-10 items-center justify-center rounded-md bg-sky-50 text-sky-700 ring-1 ring-sky-100">
                <Building2 className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-base font-semibold text-slate-950">{company.name}</h2>
              <p className="mt-1 text-sm text-slate-600">{company.industry}</p>
              <p className="mt-4 inline-flex items-center gap-1.5 text-sm text-slate-500">
                <MapPin className="h-4 w-4" aria-hidden="true" />
                {company.location}
              </p>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}

import { MapPin, Users } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { getPeople } from "../api/queries";
import { EmptyState } from "../components/EmptyState";
import { ErrorState } from "../components/ErrorState";
import { LoadingState } from "../components/LoadingState";
import { PageHeader } from "../components/PageHeader";

export function People() {
  const peopleQuery = useQuery({ queryKey: ["people"], queryFn: getPeople });

  if (peopleQuery.isLoading) {
    return <LoadingState label="Loading people" />;
  }

  if (peopleQuery.isError) {
    return (
      <ErrorState
        error={peopleQuery.error}
        message="PathHire could not load people from the API."
        onRetry={() => void peopleQuery.refetch()}
      />
    );
  }

  const people = peopleQuery.data ?? [];

  return (
    <div className="space-y-6">
      <PageHeader title="People" description="Professionals in the PathHire career graph." />
      {people.length === 0 ? (
        <EmptyState title="No people found" description="Seed the graph to populate professional profiles." icon={Users} />
      ) : (
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {people.map((person) => (
            <article key={person.id} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300 hover:shadow">
              <div className="flex items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-950 text-sm font-semibold text-white shadow-sm">
                  {person.name
                    .split(" ")
                    .map((part) => part[0])
                    .join("")
                    .slice(0, 2)}
                </span>
                <div className="min-w-0">
                  <h2 className="truncate text-base font-semibold text-slate-950">{person.name}</h2>
                  <p className="text-sm text-slate-600">{person.title}</p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2 text-sm text-slate-600">
                <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  {person.location}
                </span>
                <span className="rounded-md bg-emerald-50 px-2 py-1 font-medium text-emerald-700">
                  {person.experienceYears} yrs
                </span>
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}

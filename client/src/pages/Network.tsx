import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  GitBranch,
  Network as NetworkIcon,
  Search,
  Sparkles,
  UserRound,
  Users
} from "lucide-react";
import { useMemo, useState } from "react";
import { useMutation, useQueries, useQuery } from "@tanstack/react-query";
import ReactFlow, {
  Background,
  Controls,
  Handle,
  MiniMap,
  type Edge,
  type Node,
  type NodeProps,
  Position
} from "reactflow";
import {
  currentUserId,
  getCompanies,
  getJobMatches,
  getNetworkNeighborhood,
  getPeople,
  getRecommendations,
  getReferralPaths
} from "../api/queries";
import { EmptyState } from "../components/EmptyState";
import { ErrorState } from "../components/ErrorState";
import { LoadingState } from "../components/LoadingState";
import { PageHeader } from "../components/PageHeader";
import type { Company, GraphNeighborhood, GraphNeighborhoodNode, GraphNodeType, Person, ReferralPath } from "../types/domain";

function isCompany(node: Person | Company): node is Company {
  return "industry" in node;
}

function degreeLabel(degree: number) {
  if (degree === 1) {
    return "Direct";
  }

  if (degree === 2) {
    return "2nd degree";
  }

  return "3rd degree";
}

function degreeStyles(degree: number) {
  if (degree === 1) {
    return "bg-emerald-50 text-emerald-700 ring-emerald-100";
  }

  if (degree === 2) {
    return "bg-sky-50 text-sky-700 ring-sky-100";
  }

  return "bg-amber-50 text-amber-700 ring-amber-100";
}

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2);
}

const nodeTypeStyles: Record<GraphNodeType, { className: string; icon: typeof UserRound }> = {
  Person: { className: "border-emerald-200 bg-emerald-50 text-emerald-900", icon: UserRound },
  Company: { className: "border-sky-200 bg-sky-50 text-sky-900", icon: Building2 },
  Job: { className: "border-amber-200 bg-amber-50 text-amber-900", icon: BriefcaseBusiness },
  Skill: { className: "border-rose-200 bg-rose-50 text-rose-900", icon: Sparkles }
};

function GraphNodeCard({ data }: NodeProps<GraphNeighborhoodNode & { selected?: boolean }>) {
  const styles = nodeTypeStyles[data.type];
  const Icon = styles.icon;

  return (
    <div
      className={[
        "min-w-32 max-w-44 border px-3 py-2 text-center shadow-sm transition-shadow",
        styles.className,
        data.type === "Person" ? "rounded-full" : data.type === "Skill" ? "rounded-full" : "rounded-lg",
        data.selected ? "ring-2 ring-slate-950 ring-offset-2" : ""
      ].join(" ")}
    >
      <Handle className="opacity-0" type="target" position={Position.Left} />
      <Handle className="opacity-0" type="source" position={Position.Right} />
      <Handle className="opacity-0" type="target" position={Position.Top} />
      <Handle className="opacity-0" type="source" position={Position.Bottom} />
      <div className="flex items-center justify-center gap-1.5">
        <Icon className="h-4 w-4" aria-hidden="true" />
        <span className="text-xs font-semibold uppercase tracking-wide">{data.type}</span>
      </div>
      <p className="mt-1 truncate text-sm font-semibold">{data.label}</p>
    </div>
  );
}

const graphNodeTypes = {
  graphNode: GraphNodeCard
};

function graphNodePosition(index: number, total: number, type: GraphNodeType) {
  const typeRadius: Record<GraphNodeType, number> = {
    Person: 120,
    Company: 300,
    Job: 470,
    Skill: 650
  };
  const radius = typeRadius[type];
  const angle = (index / Math.max(total, 1)) * Math.PI * 2 - Math.PI / 2;

  return {
    x: Math.cos(angle) * radius + 700,
    y: Math.sin(angle) * radius + 430
  };
}

function toReactFlowElements(neighborhood: GraphNeighborhood): { nodes: Node[]; edges: Edge[] } {
  const grouped = neighborhood.nodes.reduce<Record<GraphNodeType, GraphNeighborhoodNode[]>>(
    (groups, node) => {
      groups[node.type].push(node);
      return groups;
    },
    { Person: [], Company: [], Job: [], Skill: [] }
  );

  const nodes = neighborhood.nodes.map((node) => {
    const group = grouped[node.type];
    const index = group.findIndex((item) => item.id === node.id);
    return {
      id: node.id,
      type: "graphNode",
      data: {
        ...node,
        selected: node.id === neighborhood.selectedPersonId
      },
      position: graphNodePosition(index, group.length, node.type),
      sourcePosition: Position.Right,
      targetPosition: Position.Left
    } satisfies Node;
  });

  const edgeColors = {
    KNOWS: "#059669",
    WORKS_AT: "#0284c7",
    HAS_SKILL: "#be123c",
    POSTED: "#b45309",
    REQUIRES: "#6d28d9"
  };

  const edges = neighborhood.edges.map((edge) => ({
    id: edge.id,
    source: edge.source,
    target: edge.target,
    label: edge.type,
    animated: false,
    style: { stroke: edgeColors[edge.type], strokeWidth: edge.type === "KNOWS" ? 2.4 : 1.8 },
    labelStyle: { fontSize: 11, fontWeight: 700, fill: "#475569" },
    labelBgStyle: { fill: "#ffffff", fillOpacity: 0.95 },
    type: "smoothstep"
  }));

  return { nodes, edges };
}

function NetworkVisualization({
  people,
  peopleLoading,
  peopleError
}: {
  people: Person[];
  peopleLoading: boolean;
  peopleError: boolean;
}) {
  const [selectedPersonId, setSelectedPersonId] = useState(currentUserId);
  const [depth, setDepth] = useState(1);
  const [selectedNode, setSelectedNode] = useState<GraphNeighborhoodNode | null>(null);
  const neighborhoodQuery = useQuery({
    queryKey: ["networkNeighborhood", selectedPersonId, depth],
    queryFn: () => getNetworkNeighborhood(selectedPersonId, depth),
    enabled: Boolean(selectedPersonId) && !peopleLoading && !peopleError
  });

  const graph = useMemo(
    () => (neighborhoodQuery.data ? toReactFlowElements(neighborhoodQuery.data) : { nodes: [], edges: [] }),
    [neighborhoodQuery.data]
  );

  return (
    <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 px-5 py-4">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <NetworkIcon className="h-5 w-5 text-emerald-600" aria-hidden="true" />
              <h2 className="text-lg font-semibold text-slate-950">Interactive Network Visualization</h2>
            </div>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
              Explore a bounded neighborhood around a person. Drag, zoom, fit the view, and select a node to inspect details.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-[minmax(220px,1fr)_160px]">
            <label className="block">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Selected person</span>
              <select
                className="mt-2 h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition hover:border-slate-300 focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
                value={selectedPersonId}
                onChange={(event) => {
                  setSelectedPersonId(event.target.value);
                  setSelectedNode(null);
                }}
              >
                {people.map((person) => (
                  <option key={person.id} value={person.id}>
                    {person.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Depth</span>
              <select
                className="mt-2 h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition hover:border-slate-300 focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
                value={depth}
                onChange={(event) => {
                  setDepth(Number(event.target.value));
                  setSelectedNode(null);
                }}
              >
                <option value={1}>1 hop</option>
                <option value={2}>2 hops</option>
              </select>
            </label>
          </div>
        </div>
      </div>

      <div className="grid min-h-[620px] lg:grid-cols-[1fr_320px]">
        <div className="relative min-h-[560px] border-b border-slate-200 lg:border-b-0 lg:border-r">
          {peopleLoading || neighborhoodQuery.isLoading ? <LoadingState label="Loading network graph" /> : null}
          {peopleError || neighborhoodQuery.isError ? (
            <div className="p-5">
              <ErrorState
                error={neighborhoodQuery.error}
                message="The network neighborhood could not be loaded. Check that the API and CognoDB are available."
                onRetry={() => void neighborhoodQuery.refetch()}
              />
            </div>
          ) : null}
          {!peopleLoading && !peopleError && !neighborhoodQuery.isLoading && !neighborhoodQuery.isError && graph.nodes.length === 0 ? (
            <div className="p-5">
              <EmptyState title="No graph nodes" description="No neighborhood data was returned for this person." />
            </div>
          ) : null}
          {graph.nodes.length > 0 ? (
            <ReactFlow
              nodes={graph.nodes}
              edges={graph.edges}
              nodeTypes={graphNodeTypes}
              fitView
              minZoom={0.2}
              maxZoom={1.8}
              onNodeClick={(_, node) => setSelectedNode(node.data as GraphNeighborhoodNode)}
              proOptions={{ hideAttribution: true }}
            >
              <Background color="#d8e0ea" gap={24} />
              <Controls showInteractive={false} />
              <MiniMap pannable zoomable nodeStrokeWidth={3} maskColor="rgb(248 250 252 / 0.72)" />
            </ReactFlow>
          ) : null}
        </div>

        <aside className="bg-slate-50 p-5">
          <h3 className="font-semibold text-slate-950">Node details</h3>
          {selectedNode ? (
            <div className="mt-4 space-y-4">
              <div className={`rounded-lg border p-4 ${nodeTypeStyles[selectedNode.type].className}`}>
                <p className="text-xs font-semibold uppercase tracking-wide">{selectedNode.type}</p>
                <p className="mt-1 text-lg font-semibold">{selectedNode.label}</p>
              </div>
              <dl className="space-y-3">
                {Object.entries(selectedNode.properties).map(([key, value]) => (
                  <div key={key} className="rounded-lg border border-slate-200 bg-white p-3">
                    <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">{key}</dt>
                    <dd className="mt-1 break-words text-sm text-slate-800">{String(value)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : (
            <div className="mt-4 rounded-lg border border-dashed border-slate-300 bg-white p-4 text-sm leading-6 text-slate-600">
              Select any person, company, job, or skill node in the graph to inspect its properties.
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}

function PathNode({ node, isStart, isTarget }: { node: Person | Company; isStart?: boolean; isTarget?: boolean }) {
  const label = isCompany(node) ? node.name : isStart ? "You" : node.name;
  const subtitle = isCompany(node) ? node.industry : node.title;

  return (
    <div className="flex min-w-40 flex-col items-center rounded-lg border border-slate-200 bg-white px-4 py-3 text-center shadow-sm">
      <span
        className={[
          "flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold",
          isTarget || isCompany(node) ? "bg-slate-950 text-white" : isStart ? "bg-emerald-100 text-emerald-800" : "bg-sky-100 text-sky-800"
        ].join(" ")}
      >
        {isCompany(node) ? <Building2 className="h-5 w-5" aria-hidden="true" /> : initials(node.name)}
      </span>
      <p className="mt-2 max-w-36 truncate text-sm font-semibold text-slate-950">{label}</p>
      <p className="mt-0.5 max-w-36 truncate text-xs text-slate-500">{subtitle}</p>
    </div>
  );
}

function ReferralPathCard({ result, sourcePersonId }: { result: ReferralPath; sourcePersonId: string }) {
  const firstStep = result.path[0];
  const pathNodes = [
    ...(firstStep ? [firstStep.from] : []),
    ...result.path.map((step) => step.to)
  ];
  const sharedSignals = [
    `${result.path.filter((step) => step.relationship.type === "KNOWS").length} KNOWS hop${
      result.connectionDegree === 1 ? "" : "s"
    }`,
    result.path
      .filter((step) => step.relationship.type === "KNOWS" && step.relationship.strength)
      .map((step) => step.relationship.strength)
      .slice(0, 2)
      .join(", "),
    `Works as ${result.targetEmployee.role}`
  ].filter(Boolean);

  return (
    <article className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 bg-slate-50 px-5 py-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className={`rounded-md px-2.5 py-1 text-xs font-semibold ring-1 ${degreeStyles(result.connectionDegree)}`}>
                {degreeLabel(result.connectionDegree)}
              </span>
              <span className="text-sm font-medium text-slate-600">{result.connectionDegree} connection hop{result.connectionDegree === 1 ? "" : "s"}</span>
            </div>
            <h2 className="mt-2 text-lg font-semibold text-slate-950">
              {result.targetEmployee.name} at {result.company.name}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {result.targetEmployee.role} • {result.targetEmployee.title}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {sharedSignals.map((signal) => (
              <span key={signal} className="rounded-md bg-white px-2.5 py-1 text-xs font-medium text-slate-600 ring-1 ring-slate-200">
                {signal}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="p-5">
        <div className="overflow-x-auto pb-2">
          <div className="flex min-w-max items-center gap-3">
            {pathNodes.map((node, index) => (
              <div key={`${isCompany(node) ? "company" : "person"}-${node.id}-${index}`} className="flex items-center gap-3">
                <PathNode
                  node={node}
                  isStart={!isCompany(node) && node.id === sourcePersonId}
                  isTarget={isCompany(node)}
                />
                {index < result.path.length ? (
                  <div className="flex min-w-28 flex-col items-center">
                    <ArrowRight className="h-5 w-5 text-slate-400" aria-hidden="true" />
                    <span className="mt-1 rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600">
                      {result.path[index].relationship.type === "KNOWS"
                        ? result.path[index].relationship.strength ?? "knows"
                        : result.path[index].relationship.role ?? "works at"}
                    </span>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-2">
          {result.path.map((step, index) => (
            <div key={`${index}-${step.relationship.type}`} className="rounded-lg border border-slate-200 p-3">
              <p className="text-sm font-semibold text-slate-950">
                {isCompany(step.from) ? step.from.name : step.from.name} → {isCompany(step.to) ? step.to.name : step.to.name}
              </p>
              <p className="mt-1 text-sm text-slate-600">
                {step.relationship.type === "KNOWS"
                  ? `${step.relationship.strength ?? "Professional connection"}${step.relationship.since ? ` since ${step.relationship.since}` : ""}`
                  : `${step.relationship.role ?? "Works at company"}${step.relationship.since ? ` since ${step.relationship.since}` : ""}`}
              </p>
            </div>
          ))}
        </div>
      </div>
    </article>
  );
}

export function Network() {
  const peopleQuery = useQuery({ queryKey: ["people"], queryFn: getPeople });
  const companiesQuery = useQuery({ queryKey: ["companies"], queryFn: getCompanies });
  const [recommendationsQuery, jobMatchesQuery] = useQueries({
    queries: [
      { queryKey: ["recommendations", currentUserId], queryFn: () => getRecommendations(currentUserId), retry: 1 },
      { queryKey: ["jobMatches", currentUserId], queryFn: () => getJobMatches(currentUserId), retry: 1 }
    ]
  });

  const [selectedPersonId, setSelectedPersonId] = useState(currentUserId);
  const [selectedCompanyId, setSelectedCompanyId] = useState("");
  const referralMutation = useMutation({
    mutationFn: ({ personId, companyId }: { personId: string; companyId: string }) =>
      getReferralPaths(personId, companyId)
  });

  const people = peopleQuery.data ?? [];
  const companies = companiesQuery.data ?? [];
  const selectedPerson = people.find((person) => person.id === selectedPersonId);
  const selectedCompany = companies.find((company) => company.id === selectedCompanyId);
  const sortedResults = useMemo(
    () =>
      [...(referralMutation.data ?? [])].sort(
        (a, b) => a.connectionDegree - b.connectionDegree || a.targetEmployee.name.localeCompare(b.targetEmployee.name)
      ),
    [referralMutation.data]
  );

  const canSearch = Boolean(selectedPersonId && selectedCompanyId);
  const pickerLoading = peopleQuery.isLoading || companiesQuery.isLoading;
  const pickerError = peopleQuery.isError || companiesQuery.isError;
  const recommendations = recommendationsQuery.data ?? [];
  const jobMatches = jobMatchesQuery.data ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Explore Network"
        description="Find referral paths through the career graph, then inspect recommendations and job opportunities."
      />

      <NetworkVisualization people={people} peopleLoading={peopleQuery.isLoading} peopleError={peopleQuery.isError} />

      <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 bg-slate-950 px-5 py-5 text-white">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <GitBranch className="h-5 w-5 text-emerald-300" aria-hidden="true" />
                <h2 className="text-lg font-semibold">Referral Path Finder</h2>
              </div>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-300">
                Select a person and target company to discover employees reachable within three professional connections.
              </p>
            </div>
            {selectedPerson && selectedCompany ? (
              <div className="rounded-md border border-white/10 bg-white/10 px-3 py-2 text-sm text-slate-200">
                {selectedPerson.name} → {selectedCompany.name}
              </div>
            ) : null}
          </div>
        </div>

        <div className="p-5">
          {pickerLoading ? <LoadingState label="Loading people and companies" /> : null}
          {pickerError ? (
            <ErrorState
              error={peopleQuery.error ?? companiesQuery.error}
              message="People or companies could not be loaded from the API."
              onRetry={() => {
                void peopleQuery.refetch();
                void companiesQuery.refetch();
              }}
            />
          ) : null}
          {!pickerLoading && !pickerError ? (
            <>
              <div className="grid gap-4 lg:grid-cols-[1fr_1fr_auto] lg:items-end">
                <label className="block">
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Current Person</span>
                  <select
                    className="mt-2 h-11 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition hover:border-slate-300 focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
                    value={selectedPersonId}
                    onChange={(event) => {
                      setSelectedPersonId(event.target.value);
                      referralMutation.reset();
                    }}
                  >
                    {people.map((person) => (
                      <option key={person.id} value={person.id}>
                        {person.name} — {person.title}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Target Company</span>
                  <select
                    className="mt-2 h-11 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition hover:border-slate-300 focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
                    value={selectedCompanyId}
                    onChange={(event) => {
                      setSelectedCompanyId(event.target.value);
                      referralMutation.reset();
                    }}
                  >
                    <option value="">Select a company</option>
                    {companies.map((company) => (
                      <option key={company.id} value={company.id}>
                        {company.name} — {company.industry}
                      </option>
                    ))}
                  </select>
                </label>

                <button
                  type="button"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-slate-950 px-4 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
                  disabled={!canSearch || referralMutation.isPending}
                  onClick={() => referralMutation.mutate({ personId: selectedPersonId, companyId: selectedCompanyId })}
                >
                  <Search className="h-4 w-4" aria-hidden="true" />
                  Find Referral Path
                </button>
              </div>

              <div className="mt-6">
                {!referralMutation.isPending && !referralMutation.isError && !referralMutation.data ? (
                  <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-5 py-8 text-center">
                    <NetworkIcon className="mx-auto h-9 w-9 text-slate-400" aria-hidden="true" />
                    <h3 className="mt-3 font-semibold text-slate-950">Choose a company to explore referral paths</h3>
                    <p className="mt-1 text-sm leading-6 text-slate-600">
                      PathHire will search direct, second-degree, and third-degree connections who work there.
                    </p>
                  </div>
                ) : null}

                {referralMutation.isPending ? <LoadingState label="Finding referral paths" /> : null}
                {referralMutation.isError ? (
                  <ErrorState
                    error={referralMutation.error}
                    message="Referral paths could not be loaded. Check that the API and CognoDB are available."
                    onRetry={() => {
                      if (canSearch) {
                        referralMutation.mutate({ personId: selectedPersonId, companyId: selectedCompanyId });
                      }
                    }}
                  />
                ) : null}
                {!referralMutation.isPending && !referralMutation.isError && referralMutation.data && sortedResults.length === 0 ? (
                  <EmptyState
                    title="No referral path found"
                    description="No employees at this company are reachable within three KNOWS connections from the selected person."
                    icon={UserRound}
                  />
                ) : null}
                {sortedResults.length > 0 ? (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2.5 py-1 text-sm font-semibold text-emerald-700 ring-1 ring-emerald-100">
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        {sortedResults.length} path{sortedResults.length === 1 ? "" : "s"} found
                      </span>
                      <span className="rounded-md bg-slate-100 px-2.5 py-1 text-sm font-medium text-slate-600">
                        Sorted shortest first
                      </span>
                    </div>
                    {sortedResults.map((result) => (
                      <ReferralPathCard key={`${result.targetEmployee.id}-${result.company.id}`} result={result} sourcePersonId={selectedPersonId} />
                    ))}
                  </div>
                ) : null}
              </div>
            </>
          ) : null}
        </div>
      </section>

      <section className="grid gap-5 xl:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-emerald-600" aria-hidden="true" />
            <h2 className="font-semibold text-slate-950">People you should know</h2>
          </div>
          <div className="mt-4 space-y-3">
            {recommendationsQuery.isLoading ? <LoadingState label="Loading recommendations" /> : null}
            {recommendationsQuery.isError ? (
              <ErrorState
                error={recommendationsQuery.error}
                message="Recommendations could not be loaded."
                onRetry={() => void recommendationsQuery.refetch()}
              />
            ) : null}
            {!recommendationsQuery.isLoading && !recommendationsQuery.isError && recommendations.length === 0 ? (
              <EmptyState title="No recommendations" description="No second-degree recommendations were returned." />
            ) : null}
            {recommendations.map((recommendation) => (
              <article key={recommendation.person.id} className="rounded-lg border border-slate-200 p-4 transition hover:border-slate-300 hover:bg-slate-50/60">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-slate-950">{recommendation.person.name}</h3>
                    <p className="text-sm text-slate-600">{recommendation.person.title}</p>
                  </div>
                  <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700">
                    {recommendation.score}
                  </span>
                </div>
                <p className="mt-3 text-sm text-slate-600">{recommendation.explanation}</p>
              </article>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-amber-500" aria-hidden="true" />
            <h2 className="font-semibold text-slate-950">Skill-based job matches</h2>
          </div>
          <div className="mt-4 space-y-3">
            {jobMatchesQuery.isLoading ? <LoadingState label="Loading job matches" /> : null}
            {jobMatchesQuery.isError ? (
              <ErrorState
                error={jobMatchesQuery.error}
                message="Job matches could not be loaded."
                onRetry={() => void jobMatchesQuery.refetch()}
              />
            ) : null}
            {!jobMatchesQuery.isLoading && !jobMatchesQuery.isError && jobMatches.length === 0 ? (
              <EmptyState title="No job matches" description="No skill-based matches were returned." icon={BriefcaseBusiness} />
            ) : null}
            {jobMatches.map((match) => (
              <article key={match.job.id} className="rounded-lg border border-slate-200 p-4 transition hover:border-slate-300 hover:bg-slate-50/60">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h3 className="font-semibold text-slate-950">{match.job.title}</h3>
                    <p className="text-sm text-slate-600">{match.company.name}</p>
                  </div>
                  <span className="w-fit rounded-md bg-emerald-50 px-2.5 py-1 text-sm font-semibold text-emerald-700 ring-1 ring-emerald-100">
                    {match.matchPercentage}%
                  </span>
                </div>
                <p className="mt-3 text-sm text-slate-600">
                  {match.matchedSkills.length} matched skills • {match.missingSkills.length} missing skills
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

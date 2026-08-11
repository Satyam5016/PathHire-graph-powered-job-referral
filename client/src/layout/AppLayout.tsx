import {
  BriefcaseBusiness,
  Building2,
  LayoutDashboard,
  Menu,
  Network,
  Search,
  Users,
  X
} from "lucide-react";
import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { currentUserId, getPerson } from "../api/queries";

const navItems = [
  { label: "Dashboard", to: "/", icon: LayoutDashboard },
  { label: "Explore Network", to: "/network", icon: Network },
  { label: "Jobs", to: "/jobs", icon: BriefcaseBusiness },
  { label: "Companies", to: "/companies", icon: Building2 },
  { label: "People", to: "/people", icon: Users }
];

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <aside className="flex h-full w-72 flex-col border-r border-slate-200 bg-white">
      <div className="flex h-16 items-center gap-3 border-b border-slate-200 px-5">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-950 text-white shadow-sm">
          <Network className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <p className="text-base font-semibold text-slate-950">PathHire</p>
          <p className="text-xs text-slate-500">Career graph</p>
        </div>
      </div>
      <nav className="flex-1 space-y-1 px-3 py-4">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/"}
            onClick={onNavigate}
            className={({ isActive }) =>
              [
                "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition focus-visible:outline-offset-2",
                isActive ? "bg-slate-950 text-white shadow-sm" : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
              ].join(" ")
            }
          >
            <item.icon className="h-4 w-4" aria-hidden="true" />
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

export function AppLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const currentUserQuery = useQuery({
    queryKey: ["person", currentUserId],
    queryFn: () => getPerson(currentUserId),
    retry: 1
  });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <div className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:block">
        <Sidebar />
      </div>

      {isSidebarOpen ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            className="absolute inset-0 bg-slate-950/40"
            type="button"
            aria-label="Close navigation"
            onClick={() => setIsSidebarOpen(false)}
          />
          <div className="relative h-full">
            <Sidebar onNavigate={() => setIsSidebarOpen(false)} />
            <button
            type="button"
            className="absolute left-72 top-4 ml-3 rounded-md bg-white p-2 text-slate-700 shadow-lg"
              aria-label="Close navigation"
              onClick={() => setIsSidebarOpen(false)}
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
      ) : null}

      <div className="lg:pl-72">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur md:px-6">
          <button
            type="button"
            className="rounded-md p-2 text-slate-600 transition hover:bg-slate-100 lg:hidden"
            aria-label="Open navigation"
            onClick={() => setIsSidebarOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              className="h-10 w-full rounded-md border border-slate-200 bg-slate-50 pl-10 pr-3 text-sm outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-slate-400 focus:bg-white focus:ring-2 focus:ring-slate-200"
              placeholder="Search people, jobs, companies"
              type="search"
              aria-label="Search people, jobs, and companies"
            />
          </div>
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-sm font-semibold text-emerald-800 ring-1 ring-emerald-200">
              {currentUserQuery.data?.name
                ?.split(" ")
                .map((part) => part[0])
                .join("")
                .slice(0, 2) ?? "PH"}
            </span>
            <div className="hidden min-w-0 sm:block">
              <p className="truncate text-sm font-semibold text-slate-950">
                {currentUserQuery.data?.name ?? "Current user"}
              </p>
              <p className="truncate text-xs text-slate-500">{currentUserQuery.data?.title ?? "Network explorer"}</p>
            </div>
          </div>
        </header>
        <main className="mx-auto w-full max-w-7xl px-4 py-6 md:px-6 md:py-8 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client.js";
import { LoadingState, ErrorState } from "../components/States.jsx";
import { StatusBadge } from "../components/StatusBadge.jsx";

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [recentProjects, setRecentProjects] = useState([]);
  const [status, setStatus] = useState("loading");

  const load = useCallback(async () => {
    setStatus("loading");
    try {
      const [summaryData, projects] = await Promise.all([
        api.getSummary(),
        api.getProjects(),
      ]);
      setSummary(summaryData);
      setRecentProjects(projects.slice(0, 5));
      setStatus("ready");
    } catch (err) {
      setStatus(err.message || "Failed to load dashboard.");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (status === "loading") return <LoadingState label="Loading dashboard…" />;
  if (status !== "ready") return <ErrorState message={status} onRetry={load} />;

  const cards = [
    { label: "Total Projects", value: summary.totalProjects, accent: "from-violet to-blue" },
    { label: "Active Projects", value: summary.activeProjects, accent: "from-status-active to-status-active" },
    { label: "Completed Tasks", value: summary.completedTasks, accent: "from-status-completed to-blue" },
    { label: "Pending Tasks", value: summary.pendingTasks, accent: "from-status-onhold to-status-onhold" },
  ];

  return (
    <div className="animate-fadeUp">
      <header className="mb-8">
        <p className="font-mono text-xs uppercase tracking-wider text-faint">Overview</p>
        <h1 className="font-display text-2xl font-semibold text-ink">Dashboard</h1>
        <p className="mt-1 text-sm text-muted">
          A snapshot of every project and task currently on the board.
        </p>
      </header>

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className="relative overflow-hidden rounded-2xl border border-line bg-surface p-5 shadow-card"
          >
            <div
              className={`hex absolute -right-3 -top-3 h-14 w-14 bg-gradient-to-br ${card.accent} opacity-20`}
            />
            <p className="text-xs font-medium text-faint">{card.label}</p>
            <p className="mt-2 font-display text-3xl font-semibold text-ink">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-line bg-surface p-5 shadow-card">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-sm font-semibold text-ink">Recent projects</h2>
          <Link to="/projects" className="text-xs font-medium text-violet hover:underline">
            View all →
          </Link>
        </div>

        {recentProjects.length === 0 ? (
          <p className="py-8 text-center text-sm text-faint">No projects yet.</p>
        ) : (
          <ul className="divide-y divide-line">
            {recentProjects.map((p) => (
              <li key={p.id}>
                <Link
                  to={`/projects/${p.id}`}
                  className="flex items-center justify-between gap-4 py-3 transition hover:bg-elevated/40 -mx-2 px-2 rounded-lg"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink">{p.title}</p>
                    <p className="text-xs text-faint">
                      {p.completedTasks}/{p.totalTasks} tasks complete
                    </p>
                  </div>
                  <StatusBadge status={p.status} kind="project" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

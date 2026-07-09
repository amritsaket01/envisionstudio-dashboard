import { NavLink } from "react-router-dom";
import HexMark from "./HexMark.jsx";

const NAV_ITEMS = [
  { to: "/", label: "Dashboard", icon: DashboardIcon },
  { to: "/projects", label: "Projects", icon: ProjectsIcon },
];

export default function Sidebar() {
  return (
    <aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col border-r border-line bg-surface/60 backdrop-blur">
      <div className="flex items-center gap-3 px-6 py-6">
        <HexMark size={32} />
        <div>
          <p className="font-display text-sm font-semibold tracking-wide text-ink">
            EnvisionStudio
          </p>
          <p className="text-xs text-faint">Project Dashboard</p>
        </div>
      </div>

      <nav className="flex-1 px-3 py-2">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              `mb-1 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                isActive
                  ? "bg-elevated text-ink shadow-card"
                  : "text-muted hover:bg-elevated/60 hover:text-ink"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className={`hex flex h-6 w-6 items-center justify-center ${
                    isActive ? "bg-brand-gradient" : "bg-elevated"
                  }`}
                >
                  <Icon active={isActive} />
                </span>
                {label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="mx-3 mb-4 rounded-xl border border-line bg-elevated/50 p-4">
        <p className="font-display text-xs font-semibold text-ink">
          Practical Assessment
        </p>
        <p className="mt-1 text-xs leading-relaxed text-faint">
          Built for the EnvisionStudio Web Developer round — React, Express, and SQLite.
        </p>
      </div>
    </aside>
  );
}

function DashboardIcon({ active }) {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="3" width="8" height="8" rx="1.5" stroke={active ? "#0B0E14" : "#8B93A7"} strokeWidth="2" />
      <rect x="13" y="3" width="8" height="5" rx="1.5" stroke={active ? "#0B0E14" : "#8B93A7"} strokeWidth="2" />
      <rect x="13" y="10" width="8" height="11" rx="1.5" stroke={active ? "#0B0E14" : "#8B93A7"} strokeWidth="2" />
      <rect x="3" y="13" width="8" height="8" rx="1.5" stroke={active ? "#0B0E14" : "#8B93A7"} strokeWidth="2" />
    </svg>
  );
}

function ProjectsIcon({ active }) {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
      <path
        d="M4 6a2 2 0 0 1 2-2h4l2 2h6a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6Z"
        stroke={active ? "#0B0E14" : "#8B93A7"}
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

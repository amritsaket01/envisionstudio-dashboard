import { useNavigate } from "react-router-dom";
import { StatusBadge } from "./StatusBadge.jsx";

function formatDeadline(deadline) {
  if (!deadline) return "No deadline";
  const date = new Date(`${deadline}T00:00:00`);
  if (Number.isNaN(date.getTime())) return deadline;
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

function isOverdue(deadline, status) {
  if (!deadline || status === "Completed") return false;
  return new Date(`${deadline}T00:00:00`) < new Date(new Date().toDateString());
}

export default function ProjectCard({ project, onEdit, onDelete }) {
  const navigate = useNavigate();
  const total = project.totalTasks || 0;
  const done = project.completedTasks || 0;
  const progress = total > 0 ? Math.round((done / total) * 100) : 0;
  const overdue = isOverdue(project.deadline, project.status);

  return (
    <div
      onClick={() => navigate(`/projects/${project.id}`)}
      className="group animate-fadeUp relative cursor-pointer rounded-2xl border border-line bg-surface p-5 shadow-card transition hover:-translate-y-0.5 hover:border-violet/40 hover:shadow-glow"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-display text-base font-semibold leading-snug text-ink line-clamp-2">
          {project.title}
        </h3>
        <div
          className="hex h-3 w-3 shrink-0 translate-y-1 bg-brand-gradient opacity-0 transition group-hover:opacity-100"
          aria-hidden="true"
        />
      </div>

      <p className="mt-2 line-clamp-2 text-sm text-muted">{project.description}</p>

      <div className="mt-4 flex items-center justify-between">
        <StatusBadge status={project.status} kind="project" />
        <span className={`font-mono text-xs ${overdue ? "text-danger" : "text-faint"}`}>
          {overdue ? "Overdue · " : ""}
          {formatDeadline(project.deadline)}
        </span>
      </div>

      {total > 0 && (
        <div className="mt-4">
          <div className="mb-1.5 flex justify-between text-xs text-faint">
            <span>
              {done}/{total} tasks
            </span>
            <span>{progress}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-elevated">
            <div
              className="h-full rounded-full bg-brand-gradient transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      <div className="mt-4 flex justify-end gap-2 border-t border-line pt-3">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onEdit(project);
          }}
          className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted transition hover:bg-elevated hover:text-ink"
        >
          Edit
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete(project);
          }}
          className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted transition hover:bg-danger/10 hover:text-danger"
        >
          Delete
        </button>
      </div>
    </div>
  );
}

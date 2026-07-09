const PROJECT_STATUS_STYLES = {
  Active: "bg-status-active/15 text-status-active border-status-active/30",
  Completed: "bg-status-completed/15 text-status-completed border-status-completed/30",
  "On Hold": "bg-status-onhold/15 text-status-onhold border-status-onhold/30",
};

const TASK_STATUS_STYLES = {
  Pending: "bg-status-pending/15 text-muted border-status-pending/30",
  "In Progress": "bg-status-inprogress/15 text-status-inprogress border-status-inprogress/30",
  Completed: "bg-status-active/15 text-status-active border-status-active/30",
};

export function StatusBadge({ status, kind = "project" }) {
  const styles = kind === "project" ? PROJECT_STATUS_STYLES : TASK_STATUS_STYLES;
  const classes = styles[status] || "bg-elevated text-muted border-line";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium whitespace-nowrap ${classes}`}
    >
      <span className="hex h-1.5 w-1.5 shrink-0 bg-current" />
      {status}
    </span>
  );
}

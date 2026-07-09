import { useState } from "react";

const STATUS_OPTIONS = ["Pending", "In Progress", "Completed"];

export default function TaskList({ tasks, onToggle, onEdit, onDelete, onAdd, adding }) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");

  async function handleAdd(e) {
    e.preventDefault();
    if (!newTitle.trim()) return;
    await onAdd({ title: newTitle.trim(), description: newDescription.trim() });
    setNewTitle("");
    setNewDescription("");
    setShowAddForm(false);
  }

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-display text-sm font-semibold text-ink">
          Tasks <span className="text-faint">({tasks.length})</span>
        </h3>
        {!showAddForm && (
          <button
            onClick={() => setShowAddForm(true)}
            className="rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-muted transition hover:border-violet/40 hover:text-ink"
          >
            + Add task
          </button>
        )}
      </div>

      {showAddForm && (
        <form
          onSubmit={handleAdd}
          className="mb-3 animate-fadeUp rounded-xl border border-violet/30 bg-elevated/60 p-3"
        >
          <input
            autoFocus
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Task title"
            className="mb-2 w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-faint focus:border-violet"
          />
          <textarea
            value={newDescription}
            onChange={(e) => setNewDescription(e.target.value)}
            placeholder="Description (optional)"
            rows={2}
            className="mb-2 w-full resize-none rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-faint focus:border-violet"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="rounded-lg px-3 py-1.5 text-xs font-medium text-muted hover:text-ink"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={adding || !newTitle.trim()}
              className="rounded-lg bg-brand-gradient px-3 py-1.5 text-xs font-semibold text-white hover:brightness-110 disabled:opacity-60"
            >
              Add task
            </button>
          </div>
        </form>
      )}

      {tasks.length === 0 && !showAddForm && (
        <p className="rounded-xl border border-dashed border-line py-8 text-center text-sm text-faint">
          No tasks yet. Add the first one.
        </p>
      )}

      <ul className="space-y-2">
        {tasks.map((task) => (
          <TaskRow
            key={task.id}
            task={task}
            onToggle={onToggle}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </ul>
    </div>
  );
}

function TaskRow({ task, onToggle, onEdit, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description || "");
  const [status, setStatus] = useState(task.status);
  const complete = task.status === "Completed";

  async function saveEdit(e) {
    e.preventDefault();
    if (!title.trim()) return;
    await onEdit(task.id, { title: title.trim(), description, status });
    setEditing(false);
  }

  if (editing) {
    return (
      <li className="animate-fadeUp rounded-xl border border-violet/30 bg-elevated/60 p-3">
        <form onSubmit={saveEdit}>
          <input
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mb-2 w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink focus:border-violet"
          />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            className="mb-2 w-full resize-none rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink focus:border-violet"
          />
          <div className="flex items-center justify-between gap-2">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="rounded-lg border border-line bg-surface px-2 py-1.5 text-xs text-ink focus:border-violet"
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="rounded-lg px-3 py-1.5 text-xs font-medium text-muted hover:text-ink"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-brand-gradient px-3 py-1.5 text-xs font-semibold text-white hover:brightness-110"
              >
                Save
              </button>
            </div>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li className="group flex items-start gap-3 rounded-xl border border-line bg-surface p-3 transition hover:border-faint">
      <button
        onClick={() => onToggle(task)}
        aria-label={complete ? "Mark incomplete" : "Mark complete"}
        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
          complete
            ? "border-status-active bg-status-active/20 text-status-active"
            : "border-line text-transparent hover:border-violet"
        }`}
      >
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
          <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      <div className="min-w-0 flex-1">
        <p className={`text-sm font-medium ${complete ? "text-faint line-through" : "text-ink"}`}>
          {task.title}
        </p>
        {task.description && (
          <p className={`mt-0.5 text-xs ${complete ? "text-faint/70" : "text-muted"}`}>
            {task.description}
          </p>
        )}
        <span
          className={`mt-1.5 inline-block text-[11px] font-mono ${
            task.status === "In Progress" ? "text-status-inprogress" : "text-faint"
          }`}
        >
          {task.status}
        </span>
      </div>

      <div className="flex shrink-0 gap-1 opacity-0 transition group-hover:opacity-100">
        <button
          onClick={() => setEditing(true)}
          className="rounded-md px-2 py-1 text-xs text-muted hover:bg-elevated hover:text-ink"
        >
          Edit
        </button>
        <button
          onClick={() => onDelete(task)}
          className="rounded-md px-2 py-1 text-xs text-muted hover:bg-danger/10 hover:text-danger"
        >
          Delete
        </button>
      </div>
    </li>
  );
}

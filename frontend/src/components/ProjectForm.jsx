import { useEffect, useState } from "react";

const STATUS_OPTIONS = ["Active", "Completed", "On Hold"];

const emptyForm = { title: "", description: "", status: "Active", deadline: "" };

export default function ProjectForm({ open, initialData, onSubmit, onClose, submitting }) {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState([]);
  const isEdit = Boolean(initialData);

  useEffect(() => {
    if (open) {
      setForm(
        initialData
          ? {
              title: initialData.title || "",
              description: initialData.description || "",
              status: initialData.status || "Active",
              deadline: initialData.deadline || "",
            }
          : emptyForm
      );
      setErrors([]);
    }
  }, [open, initialData]);

  if (!open) return null;

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const localErrors = [];
    if (!form.title.trim()) localErrors.push("Title is required.");
    if (localErrors.length) {
      setErrors(localErrors);
      return;
    }
    try {
      await onSubmit(form);
    } catch (err) {
      setErrors(err.errors || [err.message]);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="animate-fadeUp flex h-full w-full max-w-md flex-col border-l border-line bg-surface shadow-card"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-line px-6 py-5">
          <h2 className="font-display text-lg font-semibold text-ink">
            {isEdit ? "Edit project" : "New project"}
          </h2>
          <button
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1.5 text-muted transition hover:bg-elevated hover:text-ink"
          >
            <CloseIcon />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-y-auto px-6 py-5">
          {errors.length > 0 && (
            <div className="mb-4 rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">
              {errors.join(" ")}
            </div>
          )}

          <label className="mb-4 block">
            <span className="mb-1.5 block text-xs font-medium text-muted">Title</span>
            <input
              type="text"
              value={form.title}
              onChange={(e) => update("title", e.target.value)}
              placeholder="e.g. E-Commerce Website Redesign"
              className="w-full rounded-lg border border-line bg-elevated px-3 py-2.5 text-sm text-ink placeholder:text-faint focus:border-violet"
              autoFocus
            />
          </label>

          <label className="mb-4 block">
            <span className="mb-1.5 block text-xs font-medium text-muted">Description</span>
            <textarea
              value={form.description}
              onChange={(e) => update("description", e.target.value)}
              placeholder="What is this project about?"
              rows={4}
              className="w-full resize-none rounded-lg border border-line bg-elevated px-3 py-2.5 text-sm text-ink placeholder:text-faint focus:border-violet"
            />
          </label>

          <div className="mb-4 grid grid-cols-2 gap-4">
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-muted">Status</span>
              <select
                value={form.status}
                onChange={(e) => update("status", e.target.value)}
                className="w-full rounded-lg border border-line bg-elevated px-3 py-2.5 text-sm text-ink focus:border-violet"
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-muted">Deadline</span>
              <input
                type="date"
                value={form.deadline || ""}
                onChange={(e) => update("deadline", e.target.value)}
                className="w-full rounded-lg border border-line bg-elevated px-3 py-2.5 text-sm text-ink focus:border-violet [color-scheme:dark]"
              />
            </label>
          </div>

          <div className="mt-auto flex gap-3 border-t border-line pt-5">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border border-line px-4 py-2.5 text-sm font-medium text-muted transition hover:border-faint hover:text-ink"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 rounded-lg bg-brand-gradient px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
            >
              {submitting ? "Saving…" : isEdit ? "Save changes" : "Create project"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function CloseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

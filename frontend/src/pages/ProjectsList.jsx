import { useEffect, useState, useCallback } from "react";
import { api } from "../api/client.js";
import ProjectCard from "../components/ProjectCard.jsx";
import ProjectForm from "../components/ProjectForm.jsx";
import ConfirmModal from "../components/ConfirmModal.jsx";
import { LoadingState, ErrorState, EmptyState } from "../components/States.jsx";
import { useToast } from "../hooks/useToast.jsx";

const FILTERS = ["All", "Active", "Completed", "On Hold"];

export default function ProjectsList() {
  const [projects, setProjects] = useState([]);
  const [status, setStatus] = useState("loading");
  const [filter, setFilter] = useState("All");
  const [formOpen, setFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const { showToast } = useToast();

  const load = useCallback(async () => {
    setStatus("loading");
    try {
      const data = await api.getProjects();
      setProjects(data);
      setStatus("ready");
    } catch (err) {
      setStatus(err.message || "Failed to load projects.");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const visibleProjects =
    filter === "All" ? projects : projects.filter((p) => p.status === filter);

  function openCreate() {
    setEditingProject(null);
    setFormOpen(true);
  }

  function openEdit(project) {
    setEditingProject(project);
    setFormOpen(true);
  }

  async function handleSubmit(form) {
    setSubmitting(true);
    try {
      if (editingProject) {
        await api.updateProject(editingProject.id, form);
        showToast("Project updated.", "success");
      } else {
        await api.createProject(form);
        showToast("Project created.", "success");
      }
      setFormOpen(false);
      await load();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    try {
      await api.deleteProject(deleteTarget.id);
      showToast("Project deleted.", "success");
      setDeleteTarget(null);
      await load();
    } catch (err) {
      showToast(err.message, "error");
      setDeleteTarget(null);
    }
  }

  return (
    <div className="animate-fadeUp">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-faint">Workspace</p>
          <h1 className="font-display text-2xl font-semibold text-ink">Projects</h1>
        </div>
        <button
          onClick={openCreate}
          className="rounded-lg bg-brand-gradient px-4 py-2.5 text-sm font-semibold text-white shadow-glow transition hover:brightness-110"
        >
          + New project
        </button>
      </header>

      <div className="mb-6 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
              filter === f
                ? "border-violet/50 bg-violet/15 text-ink"
                : "border-line text-muted hover:border-faint hover:text-ink"
            }`}
          >
            {f}
            {f !== "All" && (
              <span className="ml-1.5 text-faint">
                {projects.filter((p) => p.status === f).length}
              </span>
            )}
          </button>
        ))}
      </div>

      {status === "loading" && <LoadingState label="Loading projects…" />}
      {status !== "loading" && status !== "ready" && (
        <ErrorState message={status} onRetry={load} />
      )}

      {status === "ready" && visibleProjects.length === 0 && (
        <EmptyState
          title={filter === "All" ? "No projects yet" : `No ${filter.toLowerCase()} projects`}
          message="Create a project to get the board moving."
          action={
            <button
              onClick={openCreate}
              className="mt-2 rounded-lg bg-brand-gradient px-4 py-2 text-sm font-semibold text-white hover:brightness-110"
            >
              + New project
            </button>
          }
        />
      )}

      {status === "ready" && visibleProjects.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visibleProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onEdit={openEdit}
              onDelete={setDeleteTarget}
            />
          ))}
        </div>
      )}

      <ProjectForm
        open={formOpen}
        initialData={editingProject}
        onSubmit={handleSubmit}
        onClose={() => setFormOpen(false)}
        submitting={submitting}
      />

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete project?"
        message={
          deleteTarget
            ? `"${deleteTarget.title}" and all of its tasks will be permanently removed.`
            : ""
        }
        confirmLabel="Delete project"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

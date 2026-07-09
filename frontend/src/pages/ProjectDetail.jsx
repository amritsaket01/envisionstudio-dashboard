import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { api } from "../api/client.js";
import { StatusBadge } from "../components/StatusBadge.jsx";
import ProjectForm from "../components/ProjectForm.jsx";
import ConfirmModal from "../components/ConfirmModal.jsx";
import TaskList from "../components/TaskList.jsx";
import { LoadingState, ErrorState } from "../components/States.jsx";
import { useToast } from "../hooks/useToast.jsx";

function formatDeadline(deadline) {
  if (!deadline) return "No deadline set";
  const date = new Date(`${deadline}T00:00:00`);
  if (Number.isNaN(date.getTime())) return deadline;
  return date.toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" });
}

export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [status, setStatus] = useState("loading");
  const [formOpen, setFormOpen] = useState(false);
  const [deleteProjectOpen, setDeleteProjectOpen] = useState(false);
  const [deleteTaskTarget, setDeleteTaskTarget] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setStatus("loading");
    try {
      const [projectData, taskData] = await Promise.all([
        api.getProject(id),
        api.getTasks(id),
      ]);
      setProject(projectData);
      setTasks(taskData);
      setStatus("ready");
    } catch (err) {
      setStatus(err.status === 404 ? "not-found" : err.message || "Failed to load project.");
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleUpdateProject(form) {
    setSubmitting(true);
    try {
      await api.updateProject(id, form);
      showToast("Project updated.", "success");
      setFormOpen(false);
      await load();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteProject() {
    try {
      await api.deleteProject(id);
      showToast("Project deleted.", "success");
      navigate("/projects");
    } catch (err) {
      showToast(err.message, "error");
      setDeleteProjectOpen(false);
    }
  }

  async function handleAddTask(data) {
    try {
      await api.createTask({ ...data, projectId: Number(id) });
      showToast("Task added.", "success");
      await load();
    } catch (err) {
      showToast(err.message, "error");
    }
  }

  async function handleToggleTask(task) {
    try {
      await api.updateTask(task.id, {
        status: task.status === "Completed" ? "Pending" : "Completed",
      });
      await load();
    } catch (err) {
      showToast(err.message, "error");
    }
  }

  async function handleEditTask(taskId, data) {
    try {
      await api.updateTask(taskId, data);
      showToast("Task updated.", "success");
      await load();
    } catch (err) {
      showToast(err.message, "error");
    }
  }

  async function handleDeleteTask() {
    try {
      await api.deleteTask(deleteTaskTarget.id);
      showToast("Task deleted.", "success");
      setDeleteTaskTarget(null);
      await load();
    } catch (err) {
      showToast(err.message, "error");
      setDeleteTaskTarget(null);
    }
  }

  if (status === "loading") return <LoadingState label="Loading project…" />;
  if (status === "not-found") {
    return (
      <ErrorState
        message="This project doesn't exist — it may have already been deleted."
      />
    );
  }
  if (status !== "ready") return <ErrorState message={status} onRetry={load} />;

  const total = tasks.length;
  const done = tasks.filter((t) => t.status === "Completed").length;
  const progress = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <div className="animate-fadeUp">
      <Link to="/projects" className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-ink">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
          <path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Back to projects
      </Link>

      <div className="rounded-2xl border border-line bg-surface p-6 shadow-card">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="mb-2 flex items-center gap-2">
              <StatusBadge status={project.status} kind="project" />
              <span className="font-mono text-xs text-faint">Project #{project.id}</span>
            </div>
            <h1 className="font-display text-2xl font-semibold text-ink">{project.title}</h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
              {project.description || "No description provided."}
            </p>
          </div>

          <div className="flex shrink-0 gap-2">
            <button
              onClick={() => setFormOpen(true)}
              className="rounded-lg border border-line px-3.5 py-2 text-sm font-medium text-muted transition hover:border-violet/40 hover:text-ink"
            >
              Edit
            </button>
            <button
              onClick={() => setDeleteProjectOpen(true)}
              className="rounded-lg border border-line px-3.5 py-2 text-sm font-medium text-muted transition hover:border-danger/40 hover:text-danger"
            >
              Delete
            </button>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 border-t border-line pt-5 sm:grid-cols-4">
          <Stat label="Deadline" value={formatDeadline(project.deadline)} mono />
          <Stat label="Total tasks" value={total} />
          <Stat label="Completed" value={done} />
          <Stat label="Progress" value={`${progress}%`} />
        </div>

        {total > 0 && (
          <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-elevated">
            <div
              className="h-full rounded-full bg-brand-gradient transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
      </div>

      <div className="mt-6 rounded-2xl border border-line bg-surface p-6 shadow-card">
        <TaskList
          tasks={tasks}
          onToggle={handleToggleTask}
          onEdit={handleEditTask}
          onDelete={setDeleteTaskTarget}
          onAdd={handleAddTask}
        />
      </div>

      <ProjectForm
        open={formOpen}
        initialData={project}
        onSubmit={handleUpdateProject}
        onClose={() => setFormOpen(false)}
        submitting={submitting}
      />

      <ConfirmModal
        open={deleteProjectOpen}
        title="Delete project?"
        message={`"${project.title}" and all ${total} of its tasks will be permanently removed.`}
        confirmLabel="Delete project"
        onConfirm={handleDeleteProject}
        onCancel={() => setDeleteProjectOpen(false)}
      />

      <ConfirmModal
        open={Boolean(deleteTaskTarget)}
        title="Delete task?"
        message={deleteTaskTarget ? `"${deleteTaskTarget.title}" will be permanently removed.` : ""}
        confirmLabel="Delete task"
        onConfirm={handleDeleteTask}
        onCancel={() => setDeleteTaskTarget(null)}
      />
    </div>
  );
}

function Stat({ label, value, mono }) {
  return (
    <div>
      <p className="text-xs text-faint">{label}</p>
      <p className={`mt-1 text-sm font-semibold text-ink ${mono ? "font-mono" : ""}`}>{value}</p>
    </div>
  );
}

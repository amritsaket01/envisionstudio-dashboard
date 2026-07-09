const DEFAULT_BASE_URL = "/api";
const API_BASE_URL = (import.meta.env.VITE_API_URL || DEFAULT_BASE_URL).replace(/\/$/, "");

function buildUrl(path) {
  return `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

class ApiError extends Error {
  constructor(message, status, errors) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(buildUrl(path), {
      headers: { "Content-Type": "application/json", ...(options.headers || {}) },
      ...options,
    });
  } catch (networkErr) {
    throw new ApiError(
      "Couldn't reach the server. Check that the backend is running and that VITE_API_URL is configured correctly for this environment.",
      0
    );
  }

  if (response.status === 204) return null;

  let body = null;
  try {
    body = await response.json();
  } catch {
    // no JSON body (e.g. plain 500 text) — leave body null
  }

  if (!response.ok) {
    const message =
      body?.errors?.join(" ") || body?.error || `Request failed (${response.status}).`;
    throw new ApiError(message, response.status, body?.errors);
  }

  return body;
}

export const api = {
  // Projects
  getProjects: (status) => request(`/projects${status ? `?status=${encodeURIComponent(status)}` : ""}`),
  getSummary: () => request("/projects/summary"),
  getProject: (id) => request(`/projects/${id}`),
  createProject: (data) => request("/projects", { method: "POST", body: JSON.stringify(data) }),
  updateProject: (id, data) => request(`/projects/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteProject: (id) => request(`/projects/${id}`, { method: "DELETE" }),

  // Tasks
  getTasks: (projectId) => request(`/tasks?projectId=${projectId}`),
  createTask: (data) => request("/tasks", { method: "POST", body: JSON.stringify(data) }),
  updateTask: (id, data) => request(`/tasks/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteTask: (id) => request(`/tasks/${id}`, { method: "DELETE" }),
};

export { ApiError };

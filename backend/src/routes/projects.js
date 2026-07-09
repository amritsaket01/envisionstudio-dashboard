const express = require("express");
const db = require("../db");

const router = express.Router();

const ALLOWED_STATUSES = ["Active", "Completed", "On Hold"];

function getProjectWithCounts(id) {
  const project = db.prepare("SELECT * FROM projects WHERE id = ?").get(id);
  if (!project) return null;

  const counts = db
    .prepare(
      `SELECT
         COUNT(*) AS totalTasks,
         SUM(CASE WHEN status = 'Completed' THEN 1 ELSE 0 END) AS completedTasks,
         SUM(CASE WHEN status != 'Completed' THEN 1 ELSE 0 END) AS pendingTasks
       FROM tasks WHERE projectId = ?`
    )
    .get(id);

  return {
    ...project,
    totalTasks: counts.totalTasks || 0,
    completedTasks: counts.completedTasks || 0,
    pendingTasks: counts.pendingTasks || 0,
  };
}

function validateProjectPayload(body, { partial = false } = {}) {
  const errors = [];
  const { title, description, status, deadline } = body;

  if (!partial || title !== undefined) {
    if (!title || typeof title !== "string" || !title.trim()) {
      errors.push("Title is required.");
    }
  }
  if (status !== undefined && !ALLOWED_STATUSES.includes(status)) {
    errors.push(`Status must be one of: ${ALLOWED_STATUSES.join(", ")}.`);
  }
  if (deadline !== undefined && deadline !== null && deadline !== "") {
    if (Number.isNaN(Date.parse(deadline))) {
      errors.push("Deadline must be a valid date (YYYY-MM-DD).");
    }
  }
  return errors;
}

// GET /api/projects?status=Active
router.get("/", (req, res) => {
  const { status } = req.query;

  let rows;
  if (status && ALLOWED_STATUSES.includes(status)) {
    rows = db.prepare("SELECT * FROM projects WHERE status = ? ORDER BY id").all(status);
  } else {
    rows = db.prepare("SELECT * FROM projects ORDER BY id").all();
  }

  const withCounts = rows.map((p) => getProjectWithCounts(p.id));
  res.json(withCounts);
});

// GET /api/projects/summary  (dashboard summary numbers)
router.get("/summary", (req, res) => {
  const totalProjects = db.prepare("SELECT COUNT(*) AS c FROM projects").get().c;
  const activeProjects = db
    .prepare("SELECT COUNT(*) AS c FROM projects WHERE status = 'Active'")
    .get().c;
  const completedTasks = db
    .prepare("SELECT COUNT(*) AS c FROM tasks WHERE status = 'Completed'")
    .get().c;
  const pendingTasks = db
    .prepare("SELECT COUNT(*) AS c FROM tasks WHERE status != 'Completed'")
    .get().c;

  res.json({ totalProjects, activeProjects, completedTasks, pendingTasks });
});

// GET /api/projects/:id
router.get("/:id", (req, res) => {
  const project = getProjectWithCounts(req.params.id);
  if (!project) return res.status(404).json({ error: "Project not found." });
  res.json(project);
});

// POST /api/projects
router.post("/", (req, res) => {
  const errors = validateProjectPayload(req.body);
  if (errors.length) return res.status(400).json({ errors });

  const { title, description = "", status = "Active", deadline = null } = req.body;

  const result = db
    .prepare(
      `INSERT INTO projects (title, description, status, deadline)
       VALUES (?, ?, ?, ?)`
    )
    .run(title.trim(), description, status, deadline);

  res.status(201).json(getProjectWithCounts(result.lastInsertRowid));
});

// PUT /api/projects/:id
router.put("/:id", (req, res) => {
  const existing = db.prepare("SELECT * FROM projects WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "Project not found." });

  const errors = validateProjectPayload(req.body, { partial: true });
  if (errors.length) return res.status(400).json({ errors });

  const title = req.body.title !== undefined ? req.body.title.trim() : existing.title;
  const description = req.body.description !== undefined ? req.body.description : existing.description;
  const status = req.body.status !== undefined ? req.body.status : existing.status;
  const deadline = req.body.deadline !== undefined ? req.body.deadline : existing.deadline;

  db.prepare(
    `UPDATE projects
     SET title = ?, description = ?, status = ?, deadline = ?, updatedAt = datetime('now')
     WHERE id = ?`
  ).run(title, description, status, deadline, req.params.id);

  res.json(getProjectWithCounts(req.params.id));
});

// DELETE /api/projects/:id
router.delete("/:id", (req, res) => {
  const existing = db.prepare("SELECT * FROM projects WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "Project not found." });

  db.prepare("DELETE FROM projects WHERE id = ?").run(req.params.id);
  res.status(204).send();
});

module.exports = router;

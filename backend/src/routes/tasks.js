const express = require("express");
const db = require("../db");

const router = express.Router();

const ALLOWED_STATUSES = ["Pending", "In Progress", "Completed"];

function validateTaskPayload(body, { partial = false } = {}) {
  const errors = [];
  const { title, status, projectId } = body;

  if (!partial || title !== undefined) {
    if (!title || typeof title !== "string" || !title.trim()) {
      errors.push("Title is required.");
    }
  }
  if (!partial) {
    if (!projectId) errors.push("projectId is required.");
  }
  if (status !== undefined && !ALLOWED_STATUSES.includes(status)) {
    errors.push(`Status must be one of: ${ALLOWED_STATUSES.join(", ")}.`);
  }
  return errors;
}

// GET /api/tasks?projectId=1
router.get("/", (req, res) => {
  const { projectId } = req.query;

  let rows;
  if (projectId) {
    rows = db.prepare("SELECT * FROM tasks WHERE projectId = ? ORDER BY id").all(projectId);
  } else {
    rows = db.prepare("SELECT * FROM tasks ORDER BY id").all();
  }
  res.json(rows);
});

// GET /api/tasks/:id
router.get("/:id", (req, res) => {
  const task = db.prepare("SELECT * FROM tasks WHERE id = ?").get(req.params.id);
  if (!task) return res.status(404).json({ error: "Task not found." });
  res.json(task);
});

// POST /api/tasks
router.post("/", (req, res) => {
  const errors = validateTaskPayload(req.body);
  if (errors.length) return res.status(400).json({ errors });

  const project = db.prepare("SELECT id FROM projects WHERE id = ?").get(req.body.projectId);
  if (!project) return res.status(400).json({ errors: ["projectId does not reference an existing project."] });

  const { title, description = "", status = "Pending", projectId } = req.body;

  const result = db
    .prepare(
      `INSERT INTO tasks (projectId, title, description, status)
       VALUES (?, ?, ?, ?)`
    )
    .run(projectId, title.trim(), description, status);

  const task = db.prepare("SELECT * FROM tasks WHERE id = ?").get(result.lastInsertRowid);
  res.status(201).json(task);
});

// PUT /api/tasks/:id  (also used to toggle complete/incomplete)
router.put("/:id", (req, res) => {
  const existing = db.prepare("SELECT * FROM tasks WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "Task not found." });

  const errors = validateTaskPayload(req.body, { partial: true });
  if (errors.length) return res.status(400).json({ errors });

  const title = req.body.title !== undefined ? req.body.title.trim() : existing.title;
  const description = req.body.description !== undefined ? req.body.description : existing.description;
  const status = req.body.status !== undefined ? req.body.status : existing.status;

  db.prepare(
    `UPDATE tasks
     SET title = ?, description = ?, status = ?, updatedAt = datetime('now')
     WHERE id = ?`
  ).run(title, description, status, req.params.id);

  const task = db.prepare("SELECT * FROM tasks WHERE id = ?").get(req.params.id);
  res.json(task);
});

// DELETE /api/tasks/:id
router.delete("/:id", (req, res) => {
  const existing = db.prepare("SELECT * FROM tasks WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "Task not found." });

  db.prepare("DELETE FROM tasks WHERE id = ?").run(req.params.id);
  res.status(204).send();
});

module.exports = router;

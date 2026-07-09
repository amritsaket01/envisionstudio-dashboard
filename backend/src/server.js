const express = require("express");
const cors = require("cors");

const db = require("./db");
const seed = require("./seed");
const projectsRouter = require("./routes/projects");
const tasksRouter = require("./routes/tasks");

// Auto-seed on first run so the app works immediately with the provided mock data.
seed({ force: false });

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.use("/api/projects", projectsRouter);
app.use("/api/tasks", tasksRouter);

// 404 handler for unknown API routes
app.use("/api", (req, res) => {
  res.status(404).json({ error: "Route not found." });
});

// Central error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error." });
});

app.listen(PORT, () => {
  console.log(`EnvisionStudio Dashboard API running at http://localhost:${PORT}`);
});

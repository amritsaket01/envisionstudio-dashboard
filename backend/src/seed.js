const db = require("./db");
const mockData = require("./mockData.json");

function seed({ force = false } = {}) {
  const existingCount = db.prepare("SELECT COUNT(*) AS count FROM projects").get().count;

  if (existingCount > 0 && !force) {
    console.log(`Database already has ${existingCount} project(s) — skipping seed.`);
    console.log("Run with FORCE=1 to wipe and reseed, e.g. `FORCE=1 npm run seed`.");
    return;
  }

  const insertMany = db.transaction(() => {
    db.exec("DELETE FROM tasks");
    db.exec("DELETE FROM projects");
    db.exec("DELETE FROM sqlite_sequence WHERE name IN ('projects', 'tasks')");

    const insertProject = db.prepare(`
      INSERT INTO projects (id, title, description, status, deadline)
      VALUES (@id, @title, @description, @status, @deadline)
    `);
    for (const project of mockData.projects) insertProject.run(project);

    const insertTask = db.prepare(`
      INSERT INTO tasks (id, projectId, title, description, status)
      VALUES (@id, @projectId, @title, @description, @status)
    `);
    for (const task of mockData.tasks) insertTask.run(task);
  });

  insertMany();
  console.log(
    `Seeded ${mockData.projects.length} projects and ${mockData.tasks.length} tasks.`
  );
}

if (require.main === module) {
  seed({ force: process.env.FORCE === "1" });
}

module.exports = seed;

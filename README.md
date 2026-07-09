# EnvisionStudio — Project Management Dashboard

A full-stack project management dashboard built for the EnvisionStudio Web
Developer practical assessment.

- **Frontend:** React 18 (Vite) + Tailwind CSS + React Router
- **Backend:** Node.js + Express
- **Database:** SQLite, via Node's built-in `node:sqlite` module (no native
  compilation / `node-gyp` step required — this avoids the most common
  "won't install on the reviewer's machine" failure mode)

---

## 1. Requirements

- **Node.js 22.5 or later** (needed for the built-in `node:sqlite` module).
  Check with `node -v`. If you're on an older version, install the latest
  LTS from [nodejs.org](https://nodejs.org) or via `nvm install 22`.

## 2. Running locally

Open two terminals.

# EnvisionStudio — Project Management Dashboard

A full-stack project management dashboard built for the EnvisionStudio Web
Developer practical assessment.

- **Frontend:** React 18 (Vite) + Tailwind CSS + React Router
- **Backend:** Node.js + Express
- **Database:** SQLite, via Node's built-in `node:sqlite` module (no native
  compilation / `node-gyp` step required — this avoids the most common
  "won't install on the reviewer's machine" failure mode)

---

## 1. Requirements

- **Node.js 22.5 or later** (needed for the built-in `node:sqlite` module).
  Check with `node -v`. If you're on an older version, install the latest
  LTS from [nodejs.org](https://nodejs.org) or via `nvm install 22`.

## 2. Running locally

Open two terminals.

**Terminal 1 — backend (http://localhost:4000)**
```bash
cd backend
npm install
npm start
```
On first run this automatically creates `backend/data/dashboard.sqlite` and
seeds it with the provided mock data (10 projects, 20 tasks). To force a
clean reseed at any point: `FORCE=1 npm run seed`.

**Terminal 2 — frontend (http://localhost:5173)**
```bash
cd frontend
npm install
npm run dev
```
Open **http://localhost:5173**. The Vite dev server proxies all `/api/*`
requests to the backend on port 4000, so no extra configuration is needed.

**Production build of the frontend:**
```bash
cd frontend
npm run build   # outputs static files to frontend/dist
npm run preview # serve the production build locally to sanity-check it
```

## 3. Technology choices

- **React + Vite** for the frontend: fast dev server, no config overhead,
  and a build target (static `dist/`) that deploys trivially to Vercel/Netlify.
- **Tailwind CSS** for styling, themed with a small token set (see
  `frontend/tailwind.config.js`) matched to EnvisionStudio's own hexagon
  mark — a violet-to-blue gradient on a near-black surface — rather than a
  generic dark theme.
- **Express** for the backend: minimal, unopinionated, easy to read in a review.
- **`node:sqlite`** instead of `better-sqlite3` or `sqlite3`: those packages
  ship native bindings that need to be compiled per-platform on install,
  which is a common source of "it doesn't run on my machine" failures in
  take-home assessments. Node's built-in module gives the same synchronous,
  prepared-statement API with zero native dependencies. (It's marked
  "experimental" in the Node docs but is stable enough for this scope; a
  drop-in swap to `better-sqlite3` would only require changing `backend/src/db.js`.)

## 4. API endpoints

Base URL: `http://localhost:4000/api`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/projects` | List all projects (with task counts). Optional `?status=Active\\|Completed\\|On Hold` filter. |
| GET | `/projects/summary` | Dashboard totals: total/active projects, completed/pending tasks. |
| GET | `/projects/:id` | Get one project (with task counts). |
| POST | `/projects` | Create a project. Body: `{ title, description, status, deadline }`. |
| PUT | `/projects/:id` | Update a project (partial updates supported). |
| DELETE | `/projects/:id` | Delete a project and its tasks (cascade). |
| GET | `/tasks?projectId=1` | List tasks for a project. |
| POST | `/tasks` | Create a task. Body: `{ projectId, title, description, status }`. |
| PUT | `/tasks/:id` | Update a task, including toggling `status` to `Completed`. |
| DELETE | `/tasks/:id` | Delete a task. |
| GET | `/health` | Health check. |

All write endpoints validate `status` against the allowed enum
(`Active`/`Completed`/`On Hold` for projects, `Pending`/`In Progress`/`Completed`
for tasks) and return `400` with an `errors` array on invalid input.

## 5. Data model

```
projects (id, title, description, status, deadline, createdAt, updatedAt)
tasks    (id, projectId → projects.id, title, description, status, createdAt, updatedAt)
```
One project has many tasks; deleting a project cascades to its tasks.

## 6. Deploying (to satisfy the "live, publicly accessible URL" requirement)

This repo is two independent apps, so they deploy separately:

**Backend → Render (or Railway/Fly.io):**
1. Push this repo to GitHub.
2. Create a new Web Service on Render, root directory `backend`.
3. Build command: `npm install`. Start command: `npm start`.
4. Set the Node version to 22+ in Render's environment settings.
5. Note the deployed URL, e.g. `https://envisionstudio-api.onrender.com`.

**Frontend → Vercel or Netlify:**
1. Import the repo, root directory `frontend`.
2. Build command: `npm run build`. Output directory: `dist`.
3. Add an environment-based API URL: currently the frontend calls relative
   `/api/...` paths (via the Vite dev proxy). For production, either:
   - put the frontend behind the same domain/reverse proxy as the API, or
   - update `frontend/src/api/client.js`'s `BASE_URL` to point at your
     deployed backend URL (e.g. `https://envisionstudio-api.onrender.com/api`).

## 7. Challenges encountered

- SQLite driver choice: `better-sqlite3` failed to install in a sandboxed
  environment without a prebuilt binary for the exact Node version (no
  internet access to compile headers). Switched to Node's built-in
  `node:sqlite`, which has an almost identical synchronous API and needs no
  compilation step at all — more portable for a take-home reviewer to run.
- Cascading deletes: SQLite requires `PRAGMA foreign_keys = ON` per
  connection (it's off by default), otherwise `ON DELETE CASCADE` silently
  does nothing.

## 8. Use of AI tools

This project was built with AI assistance (Claude). All backend routes,
validation logic, the database schema, and the React components were
reviewed and manually verified against the running application (seed data,
full CRUD cycle, and cascading deletes were tested via `curl` against the
live server before considering the feature complete) rather than accepted
as generated. I can walk through any part of the code and the reasoning
behind the technology choices during review.


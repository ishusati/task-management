# Task Manager

A fullstack Task Management application built with **React (Vite)**, **Express/Node.js**, and **Supabase (PostgreSQL)**.

Users can add, edit, delete, complete, search, and filter tasks — all persisted to a Postgres database via Supabase.

---

## Tech Stack

| Layer     | Technology |
|-----------|------------|
| Frontend  | React 19 + Vite, Axios |
| Backend   | Node.js + Express 5 |
| Database  | Supabase (PostgreSQL) via `@supabase/supabase-js` |

---

## Project Structure

```
task-manager/
├── backend/
│   ├── controllers/
│   │   └── tasksController.js   # Business logic for CRUD, search, filter
│   ├── routes/
│   │   └── tasks.js             # Express route definitions
│   ├── supabase/
│   │   └── schema.sql           # SQL to create the tasks table in Supabase
│   ├── supabaseClient.js        # Supabase client initialization
│   ├── server.js                # Express app entry point
│   ├── .env.example             # Template for backend environment variables
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── tasks.js         # Axios calls to the backend API
│   │   ├── components/
│   │   │   ├── TaskForm.jsx     # Add-task form
│   │   │   ├── SearchBar.jsx    # Search input
│   │   │   ├── FilterBar.jsx    # Filter buttons (All/Active/Inactive/Completed)
│   │   │   ├── TaskList.jsx     # Renders the list of tasks
│   │   │   └── TaskItem.jsx     # Single task row (toggle/edit/delete)
│   │   ├── App.jsx              # Root component, wires state + API together
│   │   ├── App.css              # App styling
│   │   └── main.jsx             # React entry point
│   ├── .env.example             # Template for frontend environment variables
│   └── package.json
│
└── README.md
```

---

## Features

1. **Add Task** — create a task with a title (required) and description (optional).
2. **Mark Complete / Incomplete** — toggle via checkbox.
3. **Edit Task** — inline editing of title and description.
4. **Delete Task** — with a confirmation prompt.
5. **Search** — case-insensitive partial match on title and description.
6. **Filter** — All / Active / Inactive / Completed, and filters combine with search (both are sent together as query params to the backend, so searching "groceries" while on the "Completed" filter only returns completed tasks matching "groceries").

> **Note on "Active" vs "Inactive":** the assignment brief lists four filter states (All, Active, Inactive, Completed) but the only required data field is a single `completed` boolean. Since a second status field wasn't part of the required feature set, this app treats **Active** and **Inactive** as synonyms for "not completed" so all four buttons in the spec are present in the UI without inventing an out-of-scope feature. This is implemented in `backend/controllers/tasksController.js` (`FILTER_MAP`) and documented there in comments.

---

## Prerequisites

- [Node.js](https://nodejs.org/) v18 or later (v22 recommended)
- npm (comes with Node)
- A free [Supabase](https://supabase.com/) account

---

## 1. Set Up Supabase

1. Go to [supabase.com](https://supabase.com/) and sign in / create an account.
2. Click **New Project**. Choose an organization, name (e.g. `task-manager`), a database password, and a region. Click **Create new project** and wait ~1-2 minutes for it to provision.
3. Once the project is ready, open the **SQL Editor** (left sidebar) and click **New query**.
4. Copy the contents of [`backend/supabase/schema.sql`](backend/supabase/schema.sql) into the editor and click **Run**. This creates the `tasks` table with the following columns:

   | Column      | Type        | Notes                          |
   |-------------|-------------|---------------------------------|
   | id          | uuid        | Primary key, auto-generated     |
   | title       | text        | Required                        |
   | description | text        | Optional, defaults to ''        |
   | completed   | boolean     | Defaults to `false`             |
   | created_at  | timestamptz | Auto-set on insert               |
   | updated_at  | timestamptz | Auto-updated on every row update |

5. Get your API credentials: go to **Project Settings → API**. You'll need:
   - **Project URL** (e.g. `https://xxxxxxxxxxxx.supabase.co`)
   - **`service_role` secret key** (⚠️ not the `anon` public key — the backend uses the service role key so it can bypass Row Level Security safely on the server side; never expose this key in frontend code)

---

## 2. Backend Setup

```bash
cd backend
npm install
```

Create your `.env` file from the template:

```bash
cp .env.example .env
```

Edit `backend/.env` and fill in your Supabase credentials:

```env
PORT=5000
SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
```

Start the backend:

```bash
npm run dev      # with auto-reload (nodemon)
# or
npm start        # plain node
```

The API will be running at **http://localhost:5000**. You can verify it's up by visiting `http://localhost:5000/` — you should see:

```json
{ "status": "ok", "message": "Task Manager API is running." }
```

### API Endpoints

| Method | Endpoint          | Description                                   | Body / Query                              |
|--------|-------------------|------------------------------------------------|---------------------------------------------|
| GET    | `/api/tasks`      | List tasks (supports search + filter)          | `?search=<text>&status=all\|active\|inactive\|completed` |
| POST   | `/api/tasks`      | Create a task                                   | `{ "title": "...", "description": "..." }` |
| PUT    | `/api/tasks/:id`  | Update a task (edit fields and/or toggle complete) | `{ "title"?, "description"?, "completed"? }` |
| DELETE | `/api/tasks/:id`  | Delete a task                                   | —                                          |

All error responses return `{ "error": "message" }` with an appropriate HTTP status code (400 for invalid input, 404 for not found, 500 for server errors).

---

## 3. Frontend Setup

Open a **new terminal** (keep the backend running):

```bash
cd frontend
npm install
```

Create your `.env` file from the template:

```bash
cp .env.example .env
```

By default it points at the local backend:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open the URL Vite prints (typically **http://localhost:5173**) in your browser.

---

## 4. Using the App

- Type a title in the top field and click **Add Task** (description is optional).
- Click the checkbox next to a task to mark it complete/incomplete.
- Click **Edit** to change a task's title/description inline, then **Save** or **Cancel**.
- Click **Delete** to remove a task (you'll be asked to confirm).
- Use the search box to filter by title/description text.
- Use the filter buttons (All / Active / Inactive / Completed) to narrow the list — search and filters combine.

---

## Error Handling & Validation

- **Frontend:** the Add/Edit forms block empty titles before submitting and surface backend error messages inline; a page-level banner shows if the task list fails to load.
- **Backend:** validates that `title` is a non-empty string (≤200 chars) on create/update, that `completed` is a boolean when provided, and that the `status` filter is one of the accepted values — returning `400` with a descriptive message otherwise. Unknown routes return `404`; unexpected failures return `500` without leaking internals to the client (logged server-side instead).

---

## Troubleshooting

- **"Missing Supabase credentials" in the backend console:** double check `backend/.env` exists and has `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` set, then restart the server.
- **Frontend shows a network/error banner:** confirm the backend is running on the port referenced by `VITE_API_BASE_URL` in `frontend/.env`.
- **CORS errors in the browser console:** the backend already enables CORS for all origins via the `cors` package; make sure you're hitting the correct backend port.
- **Table not found errors:** re-run `backend/supabase/schema.sql` in the Supabase SQL Editor to make sure the `tasks` table exists.

---

## Assumptions Made

- The `title` field is required; `description` is optional and defaults to an empty string.
- "Active" and "Inactive" filters both map to `completed = false` (see note above) since only one status field was specified in the requirements.
- Search matches against both `title` and `description` (case-insensitive, partial match) since the brief gave "search by name" as an example, not an exclusive rule.
- No authentication/login was implemented, as it wasn't part of the required feature set.

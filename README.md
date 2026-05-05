# Photo & Video Sharing App — Project Guide

This document explains **what this project does**, **how the pieces fit together**, and **how to run everything** step by step. You do **not** need to be a programmer to follow the run instructions—as long as you can install software and copy commands into a terminal.

---

## 1. What is this project? (Plain English)

This is a small **social-style app** where people can:

1. **Create an account** (email + password).
2. **Log in** securely.
3. **Upload photos or videos** (files are stored in the cloud via **ImageKit**, and links are saved in your database).
4. **See a feed** of everyone’s posts (newest first).
5. **Delete their own posts** (not other people’s).

You use it through a **website** built with **React** (the “frontend”). The **backend** (API server) manages accounts, passwords, uploads, and the feed. Everything talks over the network on your computer when you develop locally.

---

## 2. How it works — simple workflow

```mermaid
flowchart LR
  subgraph Browser["Your browser"]
    UI["React website\n(localhost:5173)"]
  end
  subgraph Server["Backend on your machine"]
    API["FastAPI server\n(localhost:8000)"]
  end
  subgraph External["Outside services"]
    DB[(PostgreSQL database)]
    IK[ImageKit cloud storage]
  end
  UI -->|"login, upload, feed"| API
  API --> DB
  API --> IK
```

**Typical journey for one user:**

1. Open the **website** → register or log in.
2. The browser sends the login to the **API** → API checks the **database**.
3. On **upload**, the API sends the file to **ImageKit** → saves the returned URL + caption + user in the **database**.
4. On **feed**, the API reads posts from the **database** and sends them back to the website to display.

During development, the React app runs on **port 5173** and forwards API calls to **port 8000** automatically (configure in `client/vite.config.js`).

---

## 3. Tech stack (what technologies are used)

| Layer | Technology | Role |
|--------|-------------|------|
| **Frontend** | React, Vite, Tailwind CSS | The website UI (pages, styling, routing). |
| **Backend** | Python 3.13+, FastAPI | REST API: auth, upload, feed, delete. |
| **Auth / users** | FastAPI Users + JWT | Register, login, protected routes (`Bearer` token). |
| **Database** | PostgreSQL (async via SQLAlchemy) | Stores users and posts (also supports SQLite for automated tests only). |
| **Media hosting** | ImageKit | Stores uploaded images/videos; API saves public URLs in the DB. |
| **Packaging** | `uv` (Python), `npm` (Node) | Install dependencies and run commands. |

---

## 4. Project folder structure (where things live)

```
fastapi_project-2/
├── README.md              ← This guide
├── main.py               ← Starts the API server (convenience entry)
├── pyproject.toml        ← Python dependencies (managed by uv)
├── .env                  ← Secrets and config (DO NOT commit or share publicly)
├── app/
│   ├── main.py           ← FastAPI app, CORS, routes wiring
│   ├── db.py             ← Database URL, tables (User, Post), sessions
│   ├── users.py          ← JWT auth, user manager
│   ├── schemas.py        ← API data shapes (e.g. user/post types)
│   ├── images.py         ← ImageKit client
│   ├── api/routes/posts.py ← Upload, feed, delete endpoints
│   └── core/config.py    ← JWT secret & CORS from environment
├── client/               ← React + Tailwind frontend
│   ├── package.json      ← Frontend scripts (`npm run dev`, `npm start`)
│   ├── vite.config.js    ← Dev server + proxy to port 8000
│   ├── index.html
│   └── src/              ← React pages, layout, API helper
└── tests/               ← Automated API smoke tests (optional for you)
```

---

## 5. What you must install first (prerequisites)

Install these **once** on your computer:

| Tool | Why | How to check it works |
|------|-----|------------------------|
| **Python 3.13+** | Runs the API | Terminal: `python3 --version` |
| **[uv](https://docs.astral.sh/uv/)** | Install Python deps & run the app easily | Terminal: `uv --version` |
| **Node.js 18 or newer** | Runs React / Vite | Terminal: `node --version` |
| **npm** (comes with Node) | Frontend packages | Terminal: `npm --version` |
| **PostgreSQL** | Main database | App must reach the URL you put in `.env` |

Optional for developers:

- **Git**, if you clone the repo from version control.

---

## 6. Configuration — `.env` file

The backend reads settings from **`.env`** in the **project root** (same folder as `main.py`).

**Important:** Never paste your `.env` in public chats or upload it to the internet.

Typical variables (names may vary slightly):

| Variable | Meaning |
|-----------|---------|
| `DATABASE_URL` | How the app connects to PostgreSQL. You may use sync-style URLs; the app converts them for async drivers when needed. |
| `JWT_SECRET` | Secret key used to sign login tokens — use a long random string in production. |
| `CORS_ORIGINS` | Allowed browser origins for the UI (comma-separated), e.g. `http://localhost:5173`. |
| `IMAGEKIT_PRIVATE_KEY` | ImageKit private API key |
| `IMAGEKIT_PUBLIC_KEY` | ImageKit public key |
| `IMAGEKIT_URL` | ImageKit URL endpoint (CDN base for your ImageKit setup) |

If something is missing, defaults in code may apply for local dev—but **PostgreSQL**, **JWT**, and **ImageKit** should be correct for uploads and login to work.

---

## 7. Running the project (step by step — copy & paste)

You need **two terminal windows**: one for the **backend**, one for the **frontend**.

### Step A — Open terminal #1 — Backend

1. Go to the project folder (`fastapi_project-2`).
2. Run:

```bash
uv sync
uv run main.py
```

Leave this terminal open.

- API base URL: **[http://127.0.0.1:8000](http://127.0.0.1:8000)**  
- Interactive docs: **[http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)**

Equivalent command (same effect):

```bash
uv run uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

### Step B — Open terminal #2 — Frontend

1. Go into the `client` folder (inside the project).
2. First time **or after dependency issues**, reinstall:

```bash
cd client
rm -rf node_modules package-lock.json
npm install
```

3. Start the website:

```bash
npm start
```

(or `npm run dev` — they are the same in this project.)

4. Open the URL shown in the terminal (usually **[http://localhost:5173](http://localhost:5173)**).

### Step C — First use

1. In the browser, choose **Register** and create an account.
2. **Log in** with the same email and password.
3. Go to **Upload**, pick a photo or video, add a caption, publish.
4. Open **Feed** to see posts (including yours).

---

## 8. Common problems & fixes

### “npm start” / Missing script / Use `npm run dev`

This project uses **Vite**. We added **`npm start`** so it behaves like older React apps—it runs Vite dev server.

### “Cannot find module @rollup/rollup-darwin-x64” (or arm64)

This is an **npm optional dependency** glitch. Fix:

```bash
cd client
rm -rf node_modules package-lock.json
npm install
```

If it still fails, install the Rollup binding for **your Mac** (pick **one**:

- Intel Mac → `darwin-x64`
- Apple Silicon (M1/M2/M3) → `darwin-arm64`):

```bash
cd client
npm install @rollup/rollup-darwin-x64@4.60.3 --save-dev
```

On Apple Silicon, use `@rollup/rollup-darwin-arm64@4.60.3` instead of `darwin-x64`.

```bash
npm config get omit
```

If you see **`optional`** listed globally, reset with:

```bash
npm config delete omit
```

### Backend errors about database connection

- Start **PostgreSQL** on your machine.
- Create the **database name** referenced in `DATABASE_URL`.
- Check username, password, host, and port match your setup.

### Upload fails / ImageKit errors

- Confirm all three **`IMAGEKIT_*`** values in `.env` match your ImageKit dashboard.
- Ensure the backend is running and you are logged in (upload requires authentication).

---

## 9. Automated tests (for developers)

From the **project root** (not `client`):

```bash
uv sync --group dev
uv run pytest tests/ -v
```

Tests use a **temporary SQLite database** defined in `tests/conftest.py` so you do **not** need PostgreSQL running for pytest.

---

## 10. Building the frontend for production (optional overview)

Inside `client`:

```bash
npm run build
```

Output goes to **`client/dist/`**. In production you would host those static files behind a web server or CDN and point the API base URL (`VITE_API_BASE`) plus `CORS_ORIGINS` to your real domain.

---

## 11. Security reminders (everyone should read)

- Keep **`.env` private** — it contains passwords and API keys.
- Use a **strong `JWT_SECRET`** in production (long random string).
- This README is safe to share; your **credentials are not**.
- Prefer **HTTPS** when deploying to the public internet.

---

## 12. Quick command cheat sheet

| Goal | Where | Command |
|------|--------|---------|
| Install Python deps | project root | `uv sync` |
| Run backend | project root | `uv run main.py` |
| Install frontend deps | `client/` | `npm install` |
| Run frontend | `client/` | `npm start` or `npm run dev` |
| Run automated tests | project root | `uv sync --group dev` then `uv run pytest tests/ -v` |
| Production build frontend | `client/` | `npm run build` |

---

If you share this repo with someone who only needs to **run** the app, send them **sections 5, 6, 7, and 8**. Developers will also use **sections 3, 4, 9, and 10**.


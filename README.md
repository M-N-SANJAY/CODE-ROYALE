# CODE ROYALE

**CODE ROYALE** is a full-stack competitive programming platform and proctored contest arena built with React, TypeScript, Monaco Editor, Express, and SQLite (`node:sqlite`).

## Features

- **LeetCode-Style Problem Workspace:** Resizable split-pane layout, Dark & Light themes, Markdown problem statements, Input/Output specs, constraints, Monaco Editor (`Ctrl+Enter` to Run, `Ctrl+Shift+Enter` to Submit), custom test case editor, and expected vs. actual output diff viewer.
- **Real Code Execution Engine:** Executes submitted code against real `stdin` / `stdout` with time & memory limit enforcement across JavaScript (Node.js), Python 3, Java, and C++. Supports local process isolation (`EXECUTION_MODE=local`), Docker sandboxing (`EXECUTION_MODE=docker`), or Judge0 CE (`EXECUTION_MODE=judge0`).
- **HackerRank-Style Admin Problem Creator:** Create & edit problems with time/memory limits, Markdown preview, starter code templates, separate Sample and Hidden test suites, and dual test-case input (manual editor or paired `.in`/`.out`/`.txt`/`.zip` upload).
- **Streamlined Contest Management:** Schedule contests (`Upcoming`, `Live`, `Ended`), configure Private PIN access & Sentinel anti-cheat strictness, attach existing or newly created problems with custom point values, and track live ICPC-style standings.
- **Sentinel Anti-Cheat & Owner Governance:** Real-time telemetry (tab switches, fullscreen exits, paste drops, DevTools attempts), code similarity analysis, participant disqualification/pardon, and system audit logs.

## Quick Start

```bash
npm install
npm run dev
```

This starts:
- **Frontend (Vite):** `http://localhost:5173`
- **Backend API (Express + SQLite):** `http://localhost:4000` (proxied via `/api`)

## Execution Modes

Copy `.env.example` to `.env` to customize:

| Variable | Default | Description |
|---|---|---|
| `PORT` | `4000` | Backend API port |
| `EXECUTION_MODE` | `local` | `local` (Node/Python/Java/C++ subprocesses), `docker` (ephemeral `--network=none` containers), or `judge0` |
| `JUDGE0_API_URL` | `https://ce.judge0.com` | Judge0 endpoint when `EXECUTION_MODE=judge0` |
| `JUDGE0_API_KEY` | — | Optional RapidAPI / auth key for Judge0 |

## Demo Accounts

- **Owner:** `owner@coderoyale.dev` / `royale@owner2026`
- **Admin:** `admin@coderoyale.dev` / `admin@royale2026`
- **Consumer:** `alex@gmail.com` / `alex@pass123`

# CODE ROYALE

**CODE ROYALE** is a full-stack tactical competitive coding platform, Warfare DSA campaign, and proctored contest arena built with React, TypeScript, Monaco Editor, Express, and SQLite (`node:sqlite`).

## Features

- **Tactical Coding Workspace:** Resizable split-pane workspace, Dark & Light themes, Markdown problem statements, function-only hidden I/O driver, toggleable code autocomplete (`AC: ON/OFF`), custom test case editor with Linked List & Binary Tree visualizers, and output diff viewer.
- **Hybrid Complexity & Real Code Execution Engine:** Executes code across JavaScript (Node.js), Python 3, Java, and C++ with language-scaled time limits and an intelligent Time & Space complexity analyzer (optional LLM + deterministic static analyzer). Supports local process isolation (`EXECUTION_MODE=local`), Docker sandboxing (`EXECUTION_MODE=docker`), or Judge0 CE (`EXECUTION_MODE=judge0`).
- **Custom Problem & Contest Authoring:** Create function, Linked List (`ListNode`), Binary Tree (`TreeNode`), or raw stdin/stdout problems with `Match-any-testcase` multi-answer support, complexity threshold constraints, automated Battle Royale problem ratings (`RECRUIT` to `MYTHIC`), and configurable contest penalties & partial marking.
- **Warfare Campaign Roadmap:** Story-driven progression map across 9 interconnected DSA sectors with skippable Basic Training Bootcamp, mandatory Number Theory initiation, side quests, and boss raids.
- **Notes, Problem Lists & Elo-MMR Rankings:** Per-problem Markdown revision notes, custom problem lists, live contest submission tracking, Sentinel proctoring, and global Elo-MMR player rankings.

## Quick Start

```bash
npm install
npm run dev
```

This starts:
- **Frontend (Vite):** `http://localhost:5173`
- **Backend API (Express + SQLite):** `http://localhost:4000` (proxied via `/api`)

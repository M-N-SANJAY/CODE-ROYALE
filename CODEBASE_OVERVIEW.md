# CODE ROYALE — Codebase & Architecture Overview

> **Security Note:** This document intentionally omits all passwords, session tokens, API keys, environment secrets, and seed credentials. Any references to authentication or external services describe mechanisms only.

---

## 1. What the Project Does

**CODE ROYALE** is a full-stack competitive coding, Data Structures & Algorithms (DSA) training, and proctored contest platform. It combines three core pillars:

1. **Operation IronHorizon (Tactical DSA Campaign):**
   A story-driven, spoiler-free progression map spanning **35 divisions** across Prologue, Act I (*Border Breach*), Act II (*Operation IronCore*), Act III (*Citadel Zero*), an optional *Black-Vault* archive, and the *Arsenal Live-Fire Range* (unmarked drills gated between acts to test pattern recognition without topic hints).
2. **Real Multi-Language Code Execution & Hybrid Complexity Judging:**
   Executes user code in **JavaScript (Node.js)**, **Python 3**, **Java**, and **C++** using hidden I/O drivers for `function`, `linked_list` (`ListNode`), `binary_tree` (`TreeNode`), and raw `stdio` problems. Every run and submission is analyzed for Time and Space complexity (via deterministic static analysis with optional LLM enhancement) and evaluated with language-scaled time limits.
3. **Proctored Custom Contests & Elo-MMR Rankings:**
   Organizers can author custom problems and host rated or unrated contests with configurable penalties, partial scoring, live per-testcase telemetry, and **Sentinel** anti-cheat monitoring (tab-switch, fullscreen exit, paste-drop, DevTools heuristics, and N-gram plagiarism detection).

---

## 2. High-Level Functionalities

| Domain | Capabilities |
|---|---|
| **Authentication & RBAC** | Token-based bearer sessions, `scrypt` salted password hashing, role-based access control (`consumer`, `admin`, `owner`), demo account switching, and user ban enforcement. |
| **Warfare Campaign** | Interactive Web2D/SVG battlefield map (`BattlefieldCanvas` + `WarfareNode` + animated energy conduits), division list view, `Ctrl+K` node locator, spoiler-safe radio transmissions, veteran bootcamp bypass, division dossiers, joint operations, and hidden boss decryption. |
| **Coding Workspace** | Split-pane Monaco Editor workspace, Dark/Light theme, Markdown problem statements, toggleable autocomplete, custom test cases, Linked List & Binary Tree visualizers, output diffing, per-problem Markdown revision notes, and personal problem lists. |
| **Execution Engine** | Pluggable execution backends (`local` child processes, `docker` containers, or `judge0` CE API) with output canonicalization, `Match-any-testcase` multi-answer support, and hybrid complexity overrides. |
| **Contests & Rankings** | Live/Upcoming/Past contest lifecycle, private access codes, real-time standings with penalty minutes and partial scoring, Elo-MMR rating finalization, and global player rankings with rating history. |
| **Admin & Owner Tools** | Problem & contest authoring (`AdminStudio`), ZIP bulk testcase parser, Sentinel proctoring & plagiarism review (`AdminProctorHub`), and Owner governance (`OwnerSuperPanel` for role management, bans, and audit logs). |

---

## 3. Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Monaco Editor (`@monaco-editor/react`), Motion (`motion/react`), Lucide Icons, `react-markdown` + `remark-gfm`, `canvas-confetti`, Web Audio API.
- **Backend:** Node.js, Express 5, SQLite (`node:sqlite` via `DatabaseSync`), `adm-zip`, `tsx`.
- **Tooling:** TypeScript (`tsc -b`), `oxlint`, Vite bundler.

---

## 4. File-by-File Functionality Breakdown

### Root Configuration & Documentation

| File | Functionality |
|---|---|
| `package.json` | Defines npm scripts (`dev`, `dev:client`, `dev:server`, `server`, `build`, `typecheck:server`, `lint`, `preview`) and project dependencies. |
| `index.html` | HTML entry point, font preconnects (`Inter`, `JetBrains Mono`), theme meta tag, and `#root` mount container. |
| `vite.config.ts` | Vite configuration including React plugin and `/api` dev proxy to the Express backend. |
| `tsconfig.json` / `tsconfig.app.json` / `tsconfig.node.json` / `tsconfig.server.json` | TypeScript project references and compiler configs for frontend, Vite/Node tooling, and backend server. |
| `.oxlintrc.json` | Oxlint configuration enabling React, TypeScript, and OXC rules. |
| `.env.example` | Template of supported environment variables (port, execution mode, DB path, optional external runner/LLM settings—no actual secrets). |
| `DESIGN.md` | UI/UX design system specification (color tokens, typography scale, spacing rhythm, interaction states, banned visual patterns). |
| `PRODUCT.md` | Product specification covering target users, Operation IronHorizon rules, brand voice, and constraints. |
| `README.md` | Project overview and local development quick-start instructions. |
| `ROADMAP_AUDIT_EXPORT.md` | Exported campaign roadmap and problem-mapping audit reference. |

---

### Frontend (`src/`)

#### Entry, Contexts, Services & Types

| File | Functionality |
|---|---|
| `src/main.tsx` | React DOM root mount and global stylesheet (`index.css`) import. |
| `src/App.tsx` | Root application shell (`MainApp`) managing top-level tab routing, role guards (`admin`/`owner`), `ThemeProvider`, `ErrorBoundary`, and `CodeRoyaleProvider`. |
| `src/index.css` | Global CSS design tokens (dark/light themes), layout primitives, component styles, responsive rules, and tactical map conduit animations. |
| `src/context/ThemeContext.tsx` | Manages `dark`/`light` theme state, `data-theme` attribute, `<meta name="theme-color">`, and `localStorage` persistence. |
| `src/context/CodeRoyaleContext.tsx` | Central client state provider for authenticated user, problems, contests, submissions, standings, problem lists, proctoring events, plagiarism reports, and audit logs. |
| `src/services/api.ts` | Typed HTTP client wrapping `/api/*` endpoints with automatic Bearer token injection and error handling (tokens stored in `localStorage`). |
| `src/services/codeRunner.ts` | Frontend facade over `api.runCode`, `api.submitCode`, and `api.getRuntimes` for running sample/custom tests and submitting solutions. |
| `src/services/antiCheatEngine.ts` | Client-side code normalization and N-gram Jaccard similarity engine for plagiarism detection. |
| `src/types/index.ts` | Shared TypeScript interfaces for Users, Problems, TestCases, Executions, Submissions, Contests, Standings, Anti-Cheat, Notes, Lists, and Warfare Campaign entities. |

#### Utilities (`src/utils/`)

| File | Functionality |
|---|---|
| `src/utils/battleTiers.ts` | Defines Battle Royale problem difficulty tiers (`RECRUIT` through `MYTHIC`) with rating thresholds and colors. |
| `src/utils/militaryComms.ts` | Provides randomized military-radio dispatch messages for `ACCEPTED`, `WRONG_ANSWER`, and other submission verdicts. |
| `src/utils/ratingTiers.ts` | Maps numeric Elo-MMR player ratings to named competitive tiers (`Newbie` to `Grandmaster`) and formatting helpers. |
| `src/utils/structurePreview.ts` | Parses serialized `ListNode` and `TreeNode` test inputs into structured previews for visual rendering. |
| `src/utils/tacticalAudio.ts` | Web Audio API synthesizer for subtle tactical UI sound effects (node select, mission unlock) with mute persistence. |
| `src/utils/transmissionParser.ts` | Parses sector/problem narrative text into structured radio transmission beats and clean task Markdown. |
| `src/utils/workspaceSemantics.ts` | Maps difficulty levels, Battle Tiers, and acceptance rates to consistent UI styles and labels. |

#### Core UI & Shared Components (`src/components/`)

| File | Functionality |
|---|---|
| `src/components/Navbar.tsx` | Sticky top navigation bar with tab switching, theme toggle, user rating badge, role-gated links, and mobile drawer. |
| `src/components/LoginPage.tsx` | Authentication view supporting sign-in, new user registration, and quick demo role switching. |
| `src/components/MarkdownRenderer.tsx` | Renders problem descriptions, hints, and revision notes using `react-markdown` and `remark-gfm`. |
| `src/components/VerdictBadge.tsx` | Displays submission verdicts (`ACCEPTED`, `WRONG_ANSWER`, `TLE`, `RE`, `CE`, etc.) with semantic styling. |
| `src/components/OutputDiff.tsx` | Side-by-side / inline comparison of actual vs. expected test case output and stdout/stderr. |
| `src/components/SubmissionModal.tsx` | Modal displaying detailed submission results, complexity analysis, and per-testcase breakdown. |
| `src/components/AddProblemModal.tsx` | Modal for adding existing platform problems into a contest or collection. |
| `src/components/ProblemListPopover.tsx` | Popover control to bookmark/toggle a problem across personal problem lists. |
| `src/components/AgentCaseFileModal.tsx` | Modal presenting a division's tactical Agent Case File dossier (powers, complexity profile, doctrine, next mission). |
| `src/components/ui/EmptyState.tsx` | Reusable empty-state placeholder with icon, explanation, and primary action. |
| `src/components/ui/ErrorBoundary.tsx` | React error boundary catching runtime UI crashes with a recovery action. |
| `src/components/ui/InlineNotice.tsx` | Dismissible inline status/validation banner (`info`, `success`, `error`, `warning`). |
| `src/components/ui/Skeleton.tsx` | Structural loading skeleton primitives (`Skeleton`, `SkeletonTableRows`, `AppShellSkeleton`). |

#### Coding Workspace, Problems & Lists

| File | Functionality |
|---|---|
| `src/components/ProblemList.tsx` | Filterable, searchable problem catalog with Battle Tier filters, solved/attempting status, and random problem picker. |
| `src/components/ProblemListsPage.tsx` | Personal problem lists manager and revision notes hub with Markdown preview and problem launch. |
| `src/components/ProblemWorkspace.tsx` | Full coding IDE workspace: resizable split panes, Monaco Editor, language selector, autocomplete toggle, custom test cases, Linked List/Tree visualizers, complexity telemetry, and campaign navigation. |

#### Warfare Campaign (`src/components/WarfareCampaign.tsx`, `BattlefieldCanvas.tsx`, `WarfareNode.tsx`, `src/components/warfare/`)

| File | Functionality |
|---|---|
| `src/components/WarfareCampaign.tsx` | Top-level Operation IronHorizon view: command telemetry bar, collapsible story brief, act/track filters, zoom controls, map/list view switcher, operations ledger, and admin slot binding. |
| `src/components/BattlefieldCanvas.tsx` | High-detail HTML5 `<canvas>` backdrop rendering procedural hillshaded terrain, coastline/caustics, surfacing submarine, stealth recon jet, embers, strobes, and cloud shadows locked to map pan/zoom. |
| `src/components/WarfareNode.tsx` | Backlit 3D-beveled SVG military installation nodes (`WarfareNode`, `WarfareNodeGlyph`) styled per theater (`ACT1`–`ACT3`, `VAULT`, `ARSENAL`) with status rings, boss/joint-op badges, and target lock-on brackets. |
| `src/components/warfare/TacticalMapCanvas.tsx` | Interactive pan/zoom map viewport layering `BattlefieldCanvas` behind an SVG DAG of `WarfareNode`s and `TacticalConduitsLayer` (luminous animated energy conduits for unlocked/cleared routes, recessed fiber channels for locked routes), plus bottom-boundary wheel handoff. |
| `src/components/warfare/NodeLocatorModal.tsx` | `Ctrl+K` / `Cmd+K` quick-search modal to jump to any division or open its dossier. |
| `src/components/warfare/TransmissionBriefing.tsx` | Spoiler-safe stepped radio briefing player for sector and mission transmissions. |
| `src/components/warfare/TacticalVictoryOverlay.tsx` | Post-solve celebration overlay showing XP gain, rank progression, and sector clear/conquest status. |
| `src/components/warfare/warfareUtils.ts` | Shared campaign helpers: arc grouping, sector status metadata, speaker color tones, reduced-motion scroll helpers, and accessible modal focus trap (`useDialogFocusTrap`). |

#### Contests, Rankings & Admin/Owner Panels

| File | Functionality |
|---|---|
| `src/components/ContestList.tsx` | Displays live, upcoming, and past contests with countdown timers and private access-code join flow. |
| `src/components/ContestArena.tsx` | Live contest environment embedding `ProblemWorkspace`, contest timer, problem switcher, and Sentinel anti-cheat listeners. |
| `src/components/ContestLeaderboard.tsx` | Live contest standings table with per-problem scores, penalty time, submission inspector, and rating delta display. |
| `src/components/GlobalRankings.tsx` | Global Elo-MMR leaderboard with tier filtering, search, and user rating-history modal. |
| `src/components/AdminStudio.tsx` | Admin dashboard to create/edit/delete problems and contests, verify solutions, and finalize contest ratings. |
| `src/components/admin/ProblemEditor.tsx` | Form for authoring `function`, `linked_list`, `binary_tree`, or `stdio` problems, boilerplate generation, ZIP testcase upload, and auto-rating. |
| `src/components/admin/ProblemStructureControls.tsx` | Interactive editors for function signatures and Linked List / Binary Tree test inputs. |
| `src/components/admin/ContestEditor.tsx` | Form for configuring contest schedule, problem set, allowed languages, penalty minutes, partial scoring, and proctoring strictness. |
| `src/components/AdminProctorHub.tsx` | Sentinel proctoring console: live violation telemetry stream, contestant risk matrix, disqualification/pardon actions, and plagiarism report review. |
| `src/components/OwnerSuperPanel.tsx` | Owner-only governance panel for promoting/demoting admins, banning/unbanning users, inspecting audit logs, and checking execution runtime status. |

---

### Backend (`server/`)

#### Core Server, Database & Seeding

| File | Functionality |
|---|---|
| `server/index.ts` | Express application factory (`createApp`), middleware setup (`cors`, JSON parser, user attachment), route mounting, and HTTP server startup. |
| `server/db.ts` | Initializes SQLite (`node:sqlite` `DatabaseSync`), creates schema tables, and runs idempotent, non-destructive column/table migrations. |
| `server/types.ts` | Backend TypeScript types for DB records, execution drivers, harness configs, and verdicts. |
| `server/seed.ts` | Seeds initial platform problems, sample contests, demo accounts (with hashed credentials), and triggers Warfare campaign syncs if empty. |
| `server/warfareAgents.ts` | Defines all 35 Operation IronHorizon divisions (coordinates, prerequisites, Arsenal gates, ranks, and Agent Case File dossiers). |
| `server/warfareMissions.ts` | Defines all 143+ campaign mission slots, codenames, story hooks, XP rewards, joint-op dependencies, and boss flags. |
| `server/warfareProblems.ts` | Playable problem definitions, test cases, and boilerplate for Prologue, Arsenal, and Act I. |
| `server/warfareProblemsAct2.ts` | Playable problem definitions, test cases, and boilerplate for Act II. |
| `server/warfareProblemsAct3.ts` | Playable problem definitions, test cases, and boilerplate for Act III and Black-Vault. |
| `server/campaignSeed.ts` | Versioned, non-destructive campaign catalog synchronizer (`schema_migrations`) that updates division layouts, missions, and narratives while preserving user progress. |
| `server/data/code-royale.db*` | Local SQLite database and WAL files (runtime data). |

#### Middleware & Utilities (`server/middleware/`, `server/utils/`)

| File | Functionality |
|---|---|
| `server/middleware/auth.ts` | Bearer token lookup against `sessions`, `requireAuth`, `requireAdmin`, `requireOwner` guards, and safe user serialization (strips password hashes). |
| `server/utils/auth.ts` | Cryptographic `scrypt` password hashing/verification (`timingSafeEqual`) and random session token generation. |
| `server/utils/complexityEngine.ts` | Language-scaled time limits, complexity constraint parser, deterministic static Time/Space complexity analyzer (with optional LLM fallback), and automated problem rating estimator. |
| `server/utils/ratingEngine.ts` | Elo-MMR hybrid rating calculation engine (`winProbability`, geometric mean seed damping, rating finalization, and history persistence). |
| `server/utils/contestStandings.ts` | Computes live contest rankings, partial/full problem scores, wrong-submission penalties, and Sentinel cheat-risk scores. |
| `server/utils/contestStatus.ts` | Derives `UPCOMING`, `LIVE`, or `ENDED` contest status from timestamps or admin overrides. |
| `server/utils/battleTiers.ts` | Server-side Battle Royale difficulty tier definitions and rating-to-difficulty mapping. |
| `server/utils/testcaseParser.ts` | Parses uploaded `.zip` archives into matched input/output test case pairs for `AdminStudio`. |

#### Code Execution Engine (`server/executor/`)

| File | Functionality |
|---|---|
| `server/executor/index.ts` | Selects the active execution driver (`local`, `docker`, or `judge0` via `EXECUTION_MODE`) and exposes `getRuntimeStatus` / `executeAgainstTestCases`. |
| `server/executor/codeHarness.ts` | Generates language-specific hidden I/O wrappers (`ListNode`, `TreeNode`, `Node`, primitive/array parsers) and boilerplate templates across JS, Python, Java, and C++. |
| `server/executor/localRunner.ts` | Probes local compilers/runtimes (`node`, `python`, `javac`/`java`, `g++`) and runs user code in isolated temp directories with time/output limits. |
| `server/executor/dockerRunner.ts` | Executes user code inside ephemeral, network-disabled Docker containers (`--network=none`, memory/PID limits) per language image. |
| `server/executor/judge0Runner.ts` | Submits base64-encoded code and test cases to a configured Judge0 CE API endpoint and maps verdicts. |
| `server/executor/outputCompare.ts` | Normalizes line endings/whitespace and performs sequence/float/multi-answer (`matchAnyLine`) output comparison. |

#### API Routes (`server/routes/`)

| File | Functionality |
|---|---|
| `server/routes/auth.ts` | `/api/auth/*`: Login, registration, demo account switch, logout (session deletion), and `/me` profile fetch. |
| `server/routes/problems.ts` | `/api/problems*` & `/api/admin/problems*`: Problem listing (hides hidden test cases from non-admins), boilerplate generation, auto-rating, ZIP testcase parsing, and CRUD. |
| `server/routes/execute.ts` | `/api/execute/*` & `/api/admin/execute/verify`: Runtime status, sample/custom code runs, graded submissions (with hybrid complexity override & plagiarism check), and admin solution verification. |
| `server/routes/campaign.ts` | `/api/campaign*`: Computes user sector unlock states, XP/rank summary, boss decryption, veteran bootcamp bypass, and admin mission slot binding. |
| `server/routes/contests.ts` | `/api/contests*` & `/api/admin/contests*`: Contest CRUD, private access-code joining, standings, submission history, disqualification/pardon, and rating finalization. |
| `server/routes/workspaceExtras.ts` | `/api/problems/:id/note`, `/api/notes`, `/api/lists*`: Per-problem Markdown revision notes and custom problem list management. |
| `server/routes/admin.ts` | `/api/submissions`, `/api/proctor/*`, `/api/rankings`, `/api/users/:id/rating-history`, `/api/owner/*`: Submission logs, Sentinel proctor events, plagiarism status updates, global rankings, and owner governance/audit logs. |

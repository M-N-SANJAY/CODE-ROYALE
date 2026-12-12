# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

CODE ROYALE serves two equal primary audiences:

1. **Public interview-prep learners (`consumer`):** Students, self-taught developers, and practicing engineers preparing for software-engineering coding rounds. They start from programming fundamentals and build progressively toward interview readiness through a structured, story-driven DSA campaign, personal revision notes, curated problem lists, and practice contests.
2. **Instructors, college clubs, and contest organizers (`admin`, `owner`):** Problem authors, educators, and competition proctors who create custom coding challenges (including Linked List and Binary Tree tasks), configure and host proctored contests, monitor integrity through Sentinel, and manage platform roles.

## Product Purpose

CODE ROYALE is a full-stack tactical coding training, DSA campaign, and proctored contest web platform.

It exists to replace disorganized problem dumping and frustrating black-box grading with an engaging, progressive story campaign from basics to interview mastery, while equipping clubs and educators with a fair, credible contest and assessment environment.

Success means:
- A learner can progress from scratch to coding-interview readiness along an interconnected roadmap without concept spoilers or skipped prerequisites.
- Organizers can author structure-aware problems and run fair, complexity-aware proctored contests with transparent standings and ratings.

## Positioning

Three core mechanisms define CODE ROYALE together:

1. **Operation IronHorizon (Story-Driven, Spoiler-Free DSA Campaign):** A 35-division, 145-problem interconnected campaign progression with elaborative plain-English `Field Scenario` narratives, crystal-clear `Your Task` rules, military division dossiers, cross-topic joint operations, hidden division bosses, and mandatory unmarked Live-Fire Arsenal range gates between acts so learners practice real problem recognition without topic hints.
2. **Hybrid Complexity-Aware Judging:** Real multi-language code execution (JavaScript, Python 3, Java, and C++) paired with Time & Space complexity analysis on every run and submission—allowing optimal-complexity solutions to pass even when strict runtime limits trigger TLE, while surfacing complexity analysis on both accepted and wrong submissions.
3. **Proctored Custom Contests & Structure-Aware Authoring:** Built-in Sentinel anti-cheat monitoring, automatic input parsing and visual previews for Linked List (`ListNode`) and Binary Tree (`TreeNode`) problems, `Match-any-testcase` multi-answer verification, configurable wrong-submission penalty minutes and partial scoring, live per-player testcase submission tracking, and Elo-MMR global rankings (starting unrated for non-participants).

## Operating Context

- **Core web workflows:** Warfare Campaign map and division operations ledger (`Operation IronHorizon`), resizable split-pane Problem Workspace (hidden-I/O function driver, autocomplete toggle, custom test cases, per-problem Markdown revision notes, personal problem lists), Contests & Contest Arena, Live Contest Leaderboard, Global Rankings, Sentinel Proctor Hub, Admin Studio, and Owner Super Panel.
- **Current local runtime:** Full-stack Vite + React + TypeScript frontend (`http://localhost:5173`) proxying `/api` to an Express + SQLite (`node:sqlite`) backend (`http://localhost:4000`), started via `npm run dev`.
- **Target launch context:** Public web application deploying later with dedicated persistent database storage and real public users.

## Capabilities and Constraints

- **Confirmed execution & authoring capabilities:**
  - Hidden-I/O function-only driver across JavaScript, Python 3, Java, and C++ (supporting `local`, `docker`, or `judge0` execution backends), plus raw `stdio` mode.
  - Four problem data structures: `function`, `linked_list`, `binary_tree`, and `stdio`.
  - Optional complexity threshold constraints per problem, automated Battle Royale problem difficulty ratings (`RECRUIT` through `MYTHIC`), custom problem status filtering (`Attempting` count), per-problem Markdown notes, and user-created problem lists.
  - Non-destructive versioned database migrations (`schema_migrations`, currently synced through V18) that preserve user accounts, solved progress, submissions, notes, and lists.
- **Durable constraints:**
  - Preserve all existing business logic, API contracts, evaluation rules, test suites, and non-destructive data migrations across UI work.
  - Maintain zero horizontal overflow across both desktop and mobile web viewports.
- **Explicitly undecided:**
  - Production hosting provider and infrastructure topology.
  - Dedicated production database engine and migration schedule.
  - Custom domain, public user registration growth/onboarding policy, and monetization model (if any).

## Brand Commitments

- **Product & Campaign Naming:** **CODE ROYALE**; flagship DSA campaign **Operation IronHorizon**.
- **Recurring Campaign Cast:** Captain Vance (`CPT. VANCE`), Lieutenant Aria (`LT. ARIA`), Sergeant Knox (`SGT. KNOX`), `Ghost-7` (the learner), and antagonist Viktor Kane / Obsidian Eclipse.
- **Voice & Copy Rules:** Simple, vivid, everyday English—elaborative story scenarios paired with unambiguous problem rules; military-tactical terminology for Battle Royale difficulty tiers (`RECRUIT` to `MYTHIC`), division ranks, and randomized accepted/wrong submission radio comms.
- **Binding Prohibitions:**
  - Never reference external coding-platform brand names anywhere in UI copy, problem text, or metadata.
  - Never spoil algorithm tricks or data-structure names inside post-Recruit problem descriptions or mission hooks (keep hints strictly inside Hints and optional user-revealed concept tags).
  - Never use `//` separators or timestamps in story transmissions, and avoid filler mottos or "solve your first problem" boilerplate.

## Evidence on Hand

- **Live full-stack application:** React/TypeScript frontend (`src/`) and Express/SQLite backend (`server/`) supporting sandboxed/local execution, contest proctoring, and Elo-MMR ratings.
- **Complete campaign dataset:** 35 divisions, 143 mission slots, and 145 playable problems across `server/warfareAgents.ts`, `server/warfareMissions.ts`, `server/campaignSeed.ts`, `server/warfareProblems.ts`, `server/warfareProblemsAct2.ts`, `server/warfareProblemsAct3.ts`, and `server/seed.ts`.
- **Existing visual system & minimal icon assets:** Root design specification (`DESIGN.md`) and base vector icons (`public/favicon.svg`, `public/icons.svg`).
- **Confirmed absences (do not fabricate):** No external user testimonials, press coverage, published user metrics, third-party benchmark studies, customer case studies, or bespoke brand wordmark/logo illustrations exist yet.

## Product Principles

1. **Clarity over cleverness:** Story scenarios must immerse and motivate without obscuring exact rules, indexing, edge cases, or return expectations.
2. **True mastery over topic guessing:** Progress learners step-by-step from fundamentals to interview readiness while interleaving unmarked Live-Fire Arsenal challenges and hiding concept tags by default.
3. **Fair, transparent evaluation:** Judge code on real test execution plus algorithmic complexity, report Time/Space complexity on every submission, and base rankings strictly on earned contest results.
4. **Author-ready, contest-grade reliability:** Creating structure-aware problems and proctoring live contests must remain fast, accurate, and non-destructive to learner data.

## Accessibility & Inclusion

- Target **WCAG 2.1 AA** color contrast and legibility across both Dark and Light themes.
- Maintain keyboard-accessible navigation, controls, focus indicators, and coding workflows (including `Ctrl+K` tactical node locator and toggleable code autocomplete for learners practicing manual typing).
- Ensure responsive web usability across desktop and mobile screen sizes without horizontal scrolling or clipped controls.

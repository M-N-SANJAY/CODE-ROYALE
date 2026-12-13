# CODE ROYALE — Operation IronHorizon Roadmap & Curriculum Audit

> Generated from `server/warfareAgents.ts`, `server/warfareMissions.ts`, `server/routes/campaign.ts`, `src/components/ProblemListsPage.tsx`, and `server/data/code-royale.db`.

## 1. Roadmap Nodes & Track Structure

| ID | Code | Title (Division) | Tier / Chapter | Track / Stop-Point Label | Missions | Arsenal Gate |
|---|---|---|---|---|---|---|
| `N00` | `N00` | Recruit Bootcamp (Input, Output & Basic Loops) | Prologue / Range (Tier 0) | BOOTCAMP (Skippable / Veteran Bypass) | 7 | — |
| `N01` | `N01` | Vanguard Math & Primes (Speed, GCD & Prime Numbers) | Act I (Tier 1) | INTERVIEW_CORE | 11 | — |
| `N02` | `N02` | Vanguard Arrays & Cadence (Single-Pass Arrays & Grids) | Act I (Tier 1) | INTERVIEW_CORE | 5 | — |
| `N03` | `N03` | Scout Hashing & Prefix (Hash Maps & Running Sums) | Act I (Tier 1) | INTERVIEW_CORE | 5 | — |
| `N04` | `N04` | Striker Two Pointers (Inward & 3-Way Pointers) | Act I (Tier 1) | INTERVIEW_CORE | 5 | — |
| `N05` | `N05` | Tracker Sliding Window (Growing & Fixed Windows) | Act I (Tier 1) | INTERVIEW_CORE | 4 | — |
| `N06` | `N06` | Sentinel Stacks & Monotonic (Stacks, Brackets & Next Greater) | Act I (Tier 1) | INTERVIEW_CORE | 5 | 1 ARS |
| `N07` | `N07` | Courier Linked Lists (Reversing, Loops & Merging Lists) | Act I (Tier 1) | INTERVIEW_CORE | 5 | — |
| `N08` | `N08` | Marshal Sorting & Intervals (Sorting, Intervals & Custom Rules) | Act I (Tier 1) | INTERVIEW_CORE | 4 | — |
| `N09` | `N09` | Tactician Recursion & D&C (Splitting Problems & Fast Powers) | Act I (Tier 1) | INTERVIEW_CORE — STOP-POINT: ACT I COMPLETE (N01–N09): You now have a strong foundation in core coding patterns. Time to push into Act II: IronCore Assault! | 4 | — |
| `N10` | `N10` | Sniper Binary Search I (Searching Sorted & Rotated Lists) | Act II (Tier 2) | INTERVIEW_CORE | 4 | — |
| `N11` | `N11` | Ballistic Binary Search II (Binary Search on the Answer) | Act II (Tier 2) | INTERVIEW_CORE | 4 | 2 ARS |
| `N12` | `N12` | Cipher Bitwise Ops I (XOR Pairs, Flags & Bit Counting) | Act II (Tier 2) | INTERVIEW_CORE | 4 | — |
| `N13` | `N13` | Enigma Bitmasks & Ranges II (Bitwise Ranges & Subset Masks) | Act II (Tier 2) | INTERVIEW_CORE | 3 | — |
| `N14` | `N14` | Raider Backtracking (Subsets, Arrangements & Pruning) | Act II (Tier 2) | INTERVIEW_CORE | 4 | — |
| `N15` | `N15` | Recon Binary Trees (Tree Traversals, Depth & Paths) | Act II (Tier 2) | INTERVIEW_CORE | 4 | — |
| `N16` | `N16` | Arbiter Search Trees (Ordered Trees, Bounds & Kth Item) | Act II (Tier 2) | INTERVIEW_CORE | 3 | — |
| `N17` | `N17` | Gunner Heaps & Top-K (Priority Queues & Top-K Picks) | Act II (Tier 2) | INTERVIEW_CORE | 4 | — |
| `N18` | `N18` | Quartermaster Greedy (Best Local Moves & Fuel Planning) | Act II (Tier 2) | INTERVIEW_CORE | 4 | 3 ARS |
| `N19` | `N19` | Cartographer Graphs I (Grids, Islands & Shortest Hops) | Act II (Tier 2) | INTERVIEW_CORE | 4 | — |
| `N20` | `N20` | Pathfinder Graphs II (Task Order & Shortest Weighted Paths) | Act II (Tier 2) | INTERVIEW_CORE | 4 | — |
| `N21` | `N21` | Strategist 1D DP & LIS (Step-by-Step 1D Dynamic Programming) | Act II (Tier 2) | INTERVIEW_CORE | 4 | 4 ARS |
| `N22` | `N22` | Logistician Knapsack DP II (Coins, Budgets & 0/1 Packing) | Act II (Tier 2) | INTERVIEW_CORE — STOP-POINT: ACT II COMPLETE (N10–N22): You now have the tools for the vast majority of technical coding interviews! Push into Act III for endgame mastery. | 3 | — |
| `N23` | `N23` | Siege 2D Grid & String DP (2D Grids, Text Matching & Edits) | Act III / Vault (Tier 3) | BLACK_OPS | 4 | — |
| `N24` | `N24` | Overlord Tree & Mask DP (Tree DP, Range DP & Bitmask DP) | Act III / Vault (Tier 3) | BLACK_OPS | 3 | — |
| `N25` | `N25` | Architect Cache & Design (LRU Cache & Instant Data Stores) | Act III / Vault (Tier 3) | BLACK_OPS | 3 | — |
| `N26` | `N26` | Cryptographer Tries (Word Prefix Trees & XOR Trees) | Act III / Vault (Tier 3) | BLACK_OPS | 3 | 5 ARS |
| `N27` | `N27` | Warden Union-Find & MST (Fast Group Merging & Min Cables) | Act III / Vault (Tier 3) | BLACK_OPS | 3 | — |
| `N28` | `N28` | Interceptor String Match (Fast Pattern Search & Rolling Hash) | Act III / Vault (Tier 3) | BLACK_OPS | 3 | — |
| `N29` | `N29` | Radar Sweep & Spec Ops (Prime Sieve, Sweep Line & Finale) | Act III / Vault (Tier 3) | BLACK_OPS — STOP-POINT: OPERATION IRONHORIZON MAIN CAMPAIGN COMPLETE (N00–N29)! Optional Black-Vault Archive (V01–V04) is now open for competitive coding champions. | 4 | 6 ARS |
| `V01` | `V01` | Phantom Lifting & Bridges (Instant Range Min, Tree Jumps & Bridges) | Act III / Vault (Tier 3) | BLACK_VAULT | 3 | — |
| `V02` | `V02` | Spectre Range Trees (Live Range Updates & Tree Flattening) | Act III / Vault (Tier 3) | BLACK_VAULT | 2 | — |
| `V03` | `V03` | Paladin Network Flows (Strongly Linked Groups & Max Flow) | Act III / Vault (Tier 3) | BLACK_VAULT | 2 | — |
| `V04` | `V04` | Oracle Meta-Algorithms (Matrix Powers, Substrings & DP Speedups) | Act III / Vault (Tier 3) | BLACK_VAULT — STOP-POINT: BLACK-VAULT ARCHIVE SEALED: You have mastered every division in Operation IronHorizon! | 3 | — |
| `ARSENAL` | `ARS` | Armorer Live-Fire Range (Unmarked Practice Drills) | Prologue / Range (Tier 0) | ARSENAL (Standalone Range) | 6 | — |

## 2. Prerequisite Graph (Edges & Gates)

### 2A. Node-to-Node Prerequisite Edges (`Node A -> Node B`)

- `ROOT -> N00` (Recruit Bootcamp)
- `N00 -> N01` (Vanguard Math & Primes)
- `N01 -> N02` (Vanguard Arrays & Cadence)
- `N01 -> N03` (Scout Hashing & Prefix)
- `N02 -> N04` (Striker Two Pointers)
- `N03 -> N05` (Tracker Sliding Window)
- `N02 -> N06` (Sentinel Stacks & Monotonic)
- `N03 -> N06` (Sentinel Stacks & Monotonic)
- `N04 -> N07` (Courier Linked Lists)
- `N04 -> N08` (Marshal Sorting & Intervals)
- `N06 -> N08` (Marshal Sorting & Intervals)
- `N01 -> N09` (Tactician Recursion & D&C)
- `N08 -> N09` (Tactician Recursion & D&C)
- `N08 -> N10` (Sniper Binary Search I)
- `N10 -> N11` (Ballistic Binary Search II)
- `N01 -> N12` (Cipher Bitwise Ops I)
- `N12 -> N13` (Enigma Bitmasks & Ranges II)
- `N09 -> N14` (Raider Backtracking)
- `N06 -> N15` (Recon Binary Trees)
- `N09 -> N15` (Recon Binary Trees)
- `N15 -> N16` (Arbiter Search Trees)
- `N08 -> N17` (Gunner Heaps & Top-K)
- `N15 -> N17` (Gunner Heaps & Top-K)
- `N08 -> N18` (Quartermaster Greedy)
- `N17 -> N18` (Quartermaster Greedy)
- `N06 -> N19` (Cartographer Graphs I)
- `N15 -> N19` (Cartographer Graphs I)
- `N17 -> N20` (Pathfinder Graphs II)
- `N19 -> N20` (Pathfinder Graphs II)
- `N09 -> N21` (Strategist 1D DP & LIS)
- `N14 -> N21` (Strategist 1D DP & LIS)
- `N21 -> N22` (Logistician Knapsack DP II)
- `N21 -> N23` (Siege 2D Grid & String DP)
- `N22 -> N23` (Siege 2D Grid & String DP)
- `N13 -> N24` (Overlord Tree & Mask DP)
- `N15 -> N24` (Overlord Tree & Mask DP)
- `N23 -> N24` (Overlord Tree & Mask DP)
- `N03 -> N25` (Architect Cache & Design)
- `N07 -> N25` (Architect Cache & Design)
- `N17 -> N25` (Architect Cache & Design)
- `N13 -> N26` (Cryptographer Tries)
- `N25 -> N26` (Cryptographer Tries)
- `N19 -> N27` (Warden Union-Find & MST)
- `N20 -> N27` (Warden Union-Find & MST)
- `N05 -> N28` (Interceptor String Match)
- `N26 -> N28` (Interceptor String Match)
- `N11 -> N29` (Radar Sweep & Spec Ops)
- `N24 -> N29` (Radar Sweep & Spec Ops)
- `N27 -> N29` (Radar Sweep & Spec Ops)
- `N15 -> V01` (Phantom Lifting & Bridges)
- `N19 -> V01` (Phantom Lifting & Bridges)
- `N29 -> V01` (Phantom Lifting & Bridges)
- `N15 -> V02` (Spectre Range Trees)
- `N29 -> V02` (Spectre Range Trees)
- `N20 -> V03` (Paladin Network Flows)
- `N27 -> V03` (Paladin Network Flows)
- `V01 -> V04` (Oracle Meta-Algorithms)
- `V02 -> V04` (Oracle Meta-Algorithms)
- `V03 -> V04` (Oracle Meta-Algorithms)
- `ROOT -> ARSENAL` (Armorer Live-Fire Range)

### 2B. Arsenal Live-Fire Gate Checkpoints

- `ARSENAL (1 solved) -> N06` (Sentinel Stacks & Monotonic)
- `ARSENAL (2 solved) -> N11` (Ballistic Binary Search II)
- `ARSENAL (3 solved) -> N18` (Quartermaster Greedy)
- `ARSENAL (4 solved) -> N21` (Strategist 1D DP & LIS)
- `ARSENAL (5 solved) -> N26` (Cryptographer Tries)
- `ARSENAL (6 solved) -> N29` (Radar Sweep & Spec Ops)

### 2C. Cross-Topic / Problem-Level Prerequisite Gates

- `N00 (all playable core main ops solved) -> N00 BOSS: Flipped Radio Code` (Boss Decryption Gate)
- `N01 (all playable core main ops solved) -> N01 BOSS: Obsidian Border Seal` (Boss Decryption Gate)
- `N02 (all playable core main ops solved) -> N02 BOSS: Bunker Vault Spiral` (Boss Decryption Gate)
- `N03 (all playable core main ops solved) -> N03 BOSS: Balanced Binary Lock` (Boss Decryption Gate)
- `N04 (all playable core main ops solved) -> N04 BOSS: Flooded Trench Basin` (Boss Decryption Gate)
- `N06 (conquered) -> N05 / JOINT: RIDGE SWEEP` (Moving Ridge Peak)
- `N05 (all playable core main ops solved) -> N05 BOSS: Tightest Code Catch` (Boss Decryption Gate)
- `N06 (all playable core main ops solved) -> N06 BOSS: Citadel Wall Breach` (Boss Decryption Gate)
- `N17 (conquered) -> N07 / JOINT: MULTI-LINE MERGE` (Multi-Line Relay Merge)
- `N07 (all playable core main ops solved) -> N07 BOSS: Squad Group Reversal` (Boss Decryption Gate)
- `N17 (conquered) -> N08 / JOINT: HEAVY THREAT` (Top Missile Weight)
- `N08 (all playable core main ops solved) -> N08 BOSS: Crowded Sky Cutoff` (Boss Decryption Gate)
- `N09 (all playable core main ops solved) -> N09 BOSS: Scrambled Radar Check` (Boss Decryption Gate)
- `N10 (all playable core main ops solved) -> N10 BOSS: Iron Ridge High Point` (Boss Decryption Gate)
- `N11 (all playable core main ops solved) -> N11 BOSS: Heaviest Squad Cap` (Boss Decryption Gate)
- `N12 (all playable core main ops solved) -> N12 BOSS: Triple Signal Intruder` (Boss Decryption Gate)
- `N13 (all playable core main ops solved) -> N13 BOSS: Twin Rogue Beacons` (Boss Decryption Gate)
- `N14 (all playable core main ops solved) -> N14 BOSS: Crossfire Turret Board` (Boss Decryption Gate)
- `N15 (all playable core main ops solved) -> N15 BOSS: Hottest Relay Power Path` (Boss Decryption Gate)
- `N16 (all playable core main ops solved) -> N16 BOSS: Shared Vault Commander` (Boss Decryption Gate)
- `N17 (all playable core main ops solved) -> N17 BOSS: Turret Cooldown Schedule` (Boss Decryption Gate)
- `N18 (all playable core main ops solved) -> N18 BOSS: Desert Fuel Run` (Boss Decryption Gate)
- `N19 (all playable core main ops solved) -> N19 BOSS: Flooded Minefield Escape` (Boss Decryption Gate)
- `N11 (conquered) -> N20 / JOINT: MOUNTAIN PASS` (Steep Mountain Crossing)
- `N20 (all playable core main ops solved) -> N20 BOSS: Blockade Flight Path` (Boss Decryption Gate)
- `N11 (conquered) -> N21 / JOINT: RISING SIGNAL` (Rising Frequency Trail)
- `N21 (all playable core main ops solved) -> N21 BOSS: Secret Launch Digits` (Boss Decryption Gate)
- `N22 (all playable core main ops solved) -> N22 BOSS: Vault Plus-Minus Lock` (Boss Decryption Gate)
- `N23 (all playable core main ops solved) -> N23 BOSS: Hijacked Missile Patch` (Boss Decryption Gate)
- `N15 (conquered) -> N24 / JOINT: VAULT TREE` (Linked Relay Raid)
- `N24 (all playable core main ops solved) -> N24 BOSS: Full-Nexus Server Sweep` (Boss Decryption Gate)
- `N25 (all playable core main ops solved) -> N25 BOSS: Busy-Key Memory Vault` (Boss Decryption Gate)
- `N13 (conquered) -> N26 / JOINT: KEY CLASH` (Strongest Key Clash)
- `N26 (all playable core main ops solved) -> N26 BOSS: Step-by-Step Codeword` (Boss Decryption Gate)
- `N27 (all playable core main ops solved) -> N27 BOSS: Citadel Cable Network` (Boss Decryption Gate)
- `N28 (all playable core main ops solved) -> N28 BOSS: Broken Mirror Code` (Boss Decryption Gate)
- `N29 (all playable core main ops solved) -> N29 BOSS: Operation IronHorizon: Core Shutdown` (Boss Decryption Gate)
- `V01 (all playable core main ops solved) -> V01 BOSS: Weak-Link Tunnel Check` (Boss Decryption Gate)
- `V02 (all playable core main ops solved) -> V02 BOSS: Right-Side Drop Counter` (Boss Decryption Gate)
- `V03 (all playable core main ops solved) -> V03 BOSS: Pilot-to-Jet Matchup` (Boss Decryption Gate)
- `V04 (all playable core main ops solved) -> V04 BOSS: Final Power Split` (Boss Decryption Gate)

## 3. Unlock & Mastery Rules (Exact Code Logic)

Source: `server/routes/campaign.ts` (`GET /api/campaign`, `POST /api/campaign/sectors/:id/skip`) and `src/components/WarfareCampaign.tsx`.

- **Node Unlock Rules (`prereqsMet && !arsenalLocked`):**
  - Standalone `ARSENAL` is always unlocked (`prereqsMet = true`, `arsenalLocked = false`).
  - For all other sectors, `prereqsMet` is `true` iff **every** sector ID in `prerequisites` has status `conquered`, `skipped`, or `recon`.
  - `arsenalLocked` is `true` iff `arsenal_required_count > 0` and `userArsenalSolved < arsenal_required_count` (`userArsenalSolved` = distinct `ARSENAL` problems with an `ACCEPTED` submission).
  - `lockReason` evaluates to `"both"`, `"arsenal"`, `"prerequisites"`, or `null`.
- **Node Completion / Status Rules:**
  - **`conquered`:** `playableMainAndBoss.length > 0 && playableMainSolved === playableMainAndBoss.length` (100% of playable `main` and `boss` missions in the sector have an `ACCEPTED` submission; `side_quest` missions are optional for conquest).
  - **`skipped`:** `is_skippable === 1` (only `N00`) and user toggled Veteran Bypass in `user_campaign_skips`, unlocking downstream `N01` immediately.
  - **`recon`:** Sector unlocked and all mission slots have `problem_id === null`.
  - **`unlocked`:** Prerequisites and Arsenal gate satisfied, not yet 100% conquered.
  - **`locked`:** Missing prerequisites and/or Arsenal drill count.
- **Problem-Level Gate Rules:**
  - **Cross-Sector Joint Ops:** A mission with non-empty `required_sectors_json` sets `missionLocked = true` for non-privileged users until every sector in `required_sectors_json` has status `=== "conquered"` (`skipped` does NOT satisfy cross-sector joint ops).
  - **Hidden Boss Decryption:** A mission with `mission_type === "boss"` or `is_boss_hidden === 1` is redacted (`isRedacted = true`, `problemId = null`, `missionLocked = true`) for non-privileged users until `sectorLocked === false` AND `allCoreMainsSolved === true` (all playable `main` missions with `is_boss_hidden === 0` and `required_sectors_json === []` are `ACCEPTED`) or the boss itself is already solved.
- **Progress Percentage Formulas:**
  - **Sector Core Progress (`WarfareCampaign.tsx`):** `Math.round((playableMainSolved / playableMainTotal) * 100)` (counts `main` + `boss` missions).
  - **Campaign Summary (`campaign.ts`):** `conqueredSectors / totalCampaignSectors` (excludes `is_standalone` and `BLACK_VAULT` sectors from denominator) and `solvedMissions / totalPlayableMissions`.
  - **Act / Rail Group Progress:** `Math.round((cleared / group.total) * 100)` where `cleared` counts `status === "conquered" || status === "skipped"`.
- **XP & Tactical Rank Rules (`campaign.ts`):**
  - XP is awarded once per distinct solved `problem_id` (`awardedXpProblems` deduplication across missions).
  - `ARSENAL` mission XP is clamped to `[20, 55]` on the server (`Math.min(55, Math.max(20, m.xp_reward))`); all other sectors award `m.xp_reward` verbatim.
  - **Rank Brackets:** `RECRUIT` (0), `PRIVATE FIRST CLASS` (250), `CORPORAL` (600), `SERGEANT` (1100), `STAFF SERGEANT` (1750), `LIEUTENANT` (2600), `CAPTAIN` (3700), `MAJOR` (5100), `COLONEL` (6800), `COMMANDER` (8800), `FIELD MARSHAL` (11500).
  - `xpProgressPct`: `nextRankXp ? Math.min(100, Math.round((totalXp / nextRankXp) * 100)) : 100`.

## 4. Curated Problem Lists per Node & Official Lists

### 4A. Campaign Nodes (Exact Order)

#### N00 — Recruit Bootcamp (Input, Output & Basic Loops)

| Order | Problem Title | Difficulty | Core/Optional | Key Pattern/Tags |
|---|---|---|---|---|
| 1 | Field Radio Handshake | Easy | Core | Basics, I/O, Bootcamp |
| 2 | Supply Drop Total | Easy | Core | Basics, Arithmetic, Variables |
| 3 | Fastest Radar Contact | Easy | Core | Basics, Conditionals |
| 4 | Outpost Roll Call | Easy | Core | Basics, Loops, Math |
| 5 | Highest Signal Spike | Easy | Optional (Recon) | Array, Loops |
| 6 | Distress Letter Count | Easy | Optional (Recon) | String, Loops |
| 7 | Flipped Radio Code | Easy | Core (Boss) | Basics, Strings, Two Pointers |

#### N01 — Vanguard Math & Primes (Speed, GCD & Prime Numbers)

| Order | Problem Title | Difficulty | Core/Optional | Key Pattern/Tags |
|---|---|---|---|---|
| 1 | Border Signal Split | Easy | Core | Number Theory, Math |
| 2 | Last Digit Lock | Easy | Core | Number Theory, Digits |
| 3 | Bomb Code Digit Check | Easy | Core | Number Theory, Digits, Loops |
| 4 | Mirror Vault Passcode | Easy | Core | Math |
| 5 | Border Frequency Sync | Easy | Core | Array, Math, Number Theory |
| 6 | Satellite Clock Sync | Medium | Optional (Recon) | Number Theory, GCD |
| 7 | Vault Key Factor Hunt | Medium | Optional (Recon) | Math, Number Theory |
| 8 | Giant Product Zeros | Medium | Optional (Recon) | Math, Number Theory |
| 9 | Fake Key Check | Easy | Optional (Recon) | Math, Number Theory |
| 10 | Hidden Prime Decoy | Easy | Optional (Recon) | Number Theory, Primes, Constructive |
| 11 | Obsidian Border Seal | Medium | Core (Boss) | Number Theory, Primes |

#### N02 — Vanguard Arrays & Cadence (Single-Pass Arrays & Grids)

| Order | Problem Title | Difficulty | Core/Optional | Key Pattern/Tags |
|---|---|---|---|---|
| 1 | Peak Radiation Surge | Medium | Core | Array, Prefix Sum |
| 2 | Silent Turret Line | Medium | Core | Array, Prefix Product |
| 3 | Main Control Channel | Easy | Core | Array, Counting |
| 4 | Rogue Channel Sweep | Medium | Optional (Recon) | Array, Voting |
| 5 | Bunker Vault Spiral | Medium | Core (Boss) | Matrix, Simulation |

#### N03 — Scout Hashing & Prefix (Hash Maps & Running Sums)

| Order | Problem Title | Difficulty | Core/Optional | Key Pattern/Tags |
|---|---|---|---|---|
| 1 | Scrambled Callsign Check | Easy | Core | Hash Table, String |
| 2 | Landing Zone Pair | Easy | Core | Array, Hash Table |
| 3 | Target Energy Count | Medium | Core | Array, Hash Table, Prefix Sum |
| 4 | First Real Letter | Easy | Optional (Recon) | Hash Table, String |
| 5 | Balanced Binary Lock | Medium | Core (Boss) | Prefix Sum, Hash Table |

#### N04 — Striker Two Pointers (Inward & 3-Way Pointers)

| Order | Problem Title | Difficulty | Core/Optional | Key Pattern/Tags |
|---|---|---|---|---|
| 1 | Static-Free Mirror Check | Easy | Core | String, Two Pointers |
| 2 | Floodgate Wall Hold | Medium | Core | Array, Two Pointers |
| 3 | Three-Level Alert Sort | Medium | Core | Array, Sorting |
| 4 | Anti-Jammer Trio | Medium | Optional (Recon) | Two Pointers, Sorting |
| 5 | Flooded Trench Basin | Hard | Core (Boss) | Array, Two Pointers, Dynamic Programming, Stack |

#### N05 — Tracker Sliding Window (Growing & Fixed Windows)

| Order | Problem Title | Difficulty | Core/Optional | Key Pattern/Tags |
|---|---|---|---|---|
| 1 | Repeat-Free Signal Burst | Medium | Core | Hash Table, String, Sliding Window |
| 2 | Channel Override Stretch | Medium | Core | Sliding Window, String |
| 3 | Moving Ridge Peak | Hard | Optional (Joint Op: requires N06) | Queue, Sliding Window, Monotonic |
| 4 | Tightest Code Catch | Hard | Core (Boss) | Sliding Window, Hash Table |

#### N06 — Sentinel Stacks & Monotonic (Stacks, Brackets & Next Greater)

| Order | Problem Title | Difficulty | Core/Optional | Key Pattern/Tags |
|---|---|---|---|---|
| 1 | Blast-Door Lock Check | Easy | Core | String, Stack |
| 2 | Reverse Math Fire Control | Medium | Core | Stack, Math |
| 3 | Reactor Heat Forecast | Medium | Core | Stack, Array |
| 4 | Midair Drone Collision | Medium | Optional (Recon) | Stack, Simulation |
| 5 | Citadel Wall Breach | Hard | Core (Boss) | Stack, Monotonic Stack |

#### N07 — Courier Linked Lists (Reversing, Loops & Merging Lists)

| Order | Problem Title | Difficulty | Core/Optional | Key Pattern/Tags |
|---|---|---|---|---|
| 1 | Broken Relay Reversal | Easy | Core | Linked List, Recursion |
| 2 | Twin Convoy Merge | Easy | Core | Linked List |
| 3 | Wiretapped Relay Cut | Medium | Core | Linked List, Two Pointers |
| 4 | Multi-Line Relay Merge | Hard | Optional (Joint Op: requires N17) | Linked List, Heap, Divide & Conquer |
| 5 | Squad Group Reversal | Hard | Core (Boss) | Linked List, Recursion |

#### N08 — Marshal Sorting & Intervals (Sorting, Intervals & Custom Rules)

| Order | Problem Title | Difficulty | Core/Optional | Key Pattern/Tags |
|---|---|---|---|---|
| 1 | Airspace Lane Cleanup | Medium | Core | Sorting, Intervals |
| 2 | Rescue Chopper Slot | Medium | Core | Intervals, Sorting |
| 3 | Top Missile Weight | Medium | Optional (Joint Op: requires N17) | Array, Sorting, Heap |
| 4 | Crowded Sky Cutoff | Medium | Core (Boss) | Intervals, Greedy, Sorting |

#### N09 — Tactician Recursion & D&C (Splitting Problems & Fast Powers)

| Order | Problem Title | Difficulty | Core/Optional | Key Pattern/Tags |
|---|---|---|---|---|
| 1 | Outer-Gate Pulse Sync | Easy | Core | Math, Recursion |
| 2 | Firewall Power Boost | Medium | Core | Math, Divide & Conquer |
| 3 | Relay Lock Remainder | Medium | Core | Number Theory, Math |
| 4 | Scrambled Radar Check | Hard | Core (Boss) | Divide & Conquer, Sorting |

#### N10 — Sniper Binary Search I (Searching Sorted & Rotated Lists)

| Order | Problem Title | Difficulty | Core/Optional | Key Pattern/Tags |
|---|---|---|---|---|
| 1 | Missile Rack Target Lock | Easy | Core | Binary Search, Array |
| 2 | Repeated Signal Span | Medium | Core | Binary Search, Array |
| 3 | Shifted Missile Dial | Medium | Core | Binary Search, Array |
| 4 | Iron Ridge High Point | Medium | Core (Boss) | Binary Search, Array |

#### N11 — Ballistic Binary Search II (Binary Search on the Answer)

| Order | Problem Title | Difficulty | Core/Optional | Key Pattern/Tags |
|---|---|---|---|---|
| 1 | Backup Battery Drain | Medium | Core | Binary Search, Greedy |
| 2 | Armored Truck Capacity | Medium | Core | Binary Search, Array |
| 3 | Giant Firing Table | Hard | Optional (Recon) | Binary Search, Math |
| 4 | Heaviest Squad Cap | Hard | Core (Boss) | Binary Search, Greedy |

#### N12 — Cipher Bitwise Ops I (XOR Pairs, Flags & Bit Counting)

| Order | Problem Title | Difficulty | Core/Optional | Key Pattern/Tags |
|---|---|---|---|---|
| 1 | Active Switch Counter | Easy | Core | Bit Manipulation |
| 2 | Hidden Lone Beacon | Easy | Core | Bit Manipulation, Array |
| 3 | Switch Count Table | Easy | Optional (Recon) | Bit Manipulation, Dynamic Programming |
| 4 | Triple Signal Intruder | Medium | Core (Boss) | Bit Manipulation |

#### N13 — Enigma Bitmasks & Ranges II (Bitwise Ranges & Subset Masks)

| Order | Problem Title | Difficulty | Core/Optional | Key Pattern/Tags |
|---|---|---|---|---|
| 1 | Wide Range Bit Lock | Medium | Core | Bit Manipulation |
| 2 | Last Relay Standing | Medium | Core | Recursion, Math |
| 3 | Twin Rogue Beacons | Medium | Core (Boss) | Bit Manipulation, XOR |

#### N14 — Raider Backtracking (Subsets, Arrangements & Pruning)

| Order | Problem Title | Difficulty | Core/Optional | Key Pattern/Tags |
|---|---|---|---|---|
| 1 | Breach Charge Mix | Medium | Core | Backtracking, Recursion |
| 2 | Reusable Pack Combos | Medium | Core | Backtracking |
| 3 | Bunker Floor Password | Medium | Optional (Recon) | Backtracking, Matrix |
| 4 | Crossfire Turret Board | Hard | Core (Boss) | Backtracking, Bitmasks |

#### N15 — Recon Binary Trees (Tree Traversals, Depth & Paths)

| Order | Problem Title | Difficulty | Core/Optional | Key Pattern/Tags |
|---|---|---|---|---|
| 1 | Command Tree Drone Sweep | Easy | Core | Tree, Depth-First Search, Binary Tree |
| 2 | Deepest Command Branch | Easy | Core | Tree, DFS, BFS |
| 3 | Widest Relay Span | Easy | Core | Tree, DFS |
| 4 | Hottest Relay Power Path | Hard | Core (Boss) | Tree, DFS |

#### N16 — Arbiter Search Trees (Ordered Trees, Bounds & Kth Item)

| Order | Problem Title | Difficulty | Core/Optional | Key Pattern/Tags |
|---|---|---|---|---|
| 1 | Ordered Vault Check | Medium | Core | BST, DFS |
| 2 | Ranked Launch Key | Medium | Core | BST, Inorder |
| 3 | Shared Vault Commander | Medium | Core (Boss) | BST, LCA |

#### N17 — Gunner Heaps & Top-K (Priority Queues & Top-K Picks)

| Order | Problem Title | Difficulty | Core/Optional | Key Pattern/Tags |
|---|---|---|---|---|
| 1 | Heavy Shell Clash | Easy | Core | Heap, Priority Queue |
| 2 | Most Common Threat IDs | Medium | Core | Heap, Hash Table |
| 3 | Closest Enemy Radar | Medium | Optional (Recon) | Heap, Geometry |
| 4 | Turret Cooldown Schedule | Medium | Core (Boss) | Heap, Greedy |

#### N18 — Quartermaster Greedy (Best Local Moves & Fuel Planning)

| Order | Problem Title | Difficulty | Core/Optional | Key Pattern/Tags |
|---|---|---|---|---|
| 1 | Desert Bridge Crossing | Medium | Core | Greedy, Array |
| 2 | Ring Highway Fuel Loop | Medium | Core | Greedy, Array |
| 3 | Fair Squad Rations | Hard | Optional (Recon) | Greedy, Array |
| 4 | Desert Fuel Run | Hard | Core (Boss) | Greedy, Heap |

#### N19 — Cartographer Graphs I (Grids, Islands & Shortest Hops)

| Order | Problem Title | Difficulty | Core/Optional | Key Pattern/Tags |
|---|---|---|---|---|
| 1 | Flooded Bunker Pockets | Medium | Core | Graph, DFS, BFS |
| 2 | Relay Virus Spread | Medium | Core | Graph, Multi-Source BFS |
| 3 | Two-Channel Radio Split | Medium | Optional (Recon) | Graph, BFS, Bipartite |
| 4 | Flooded Minefield Escape | Medium | Core (Boss) | Graph, BFS |

#### N20 — Pathfinder Graphs II (Task Order & Shortest Weighted Paths)

| Order | Problem Title | Difficulty | Core/Optional | Key Pattern/Tags |
|---|---|---|---|---|
| 1 | Hangar Checklist Lock | Medium | Core | Topological Sort, Graph |
| 2 | Outpost Alert Travel | Medium | Core | Dijkstra, Shortest Path |
| 3 | Steep Mountain Crossing | Medium | Optional (Joint Op: requires N11) | Dijkstra, Parametric Search |
| 4 | Blockade Flight Path | Medium | Core (Boss) | Bellman-Ford, BFS |

#### N21 — Strategist 1D DP & LIS (Step-by-Step 1D Dynamic Programming)

| Order | Problem Title | Difficulty | Core/Optional | Key Pattern/Tags |
|---|---|---|---|---|
| 1 | Watchtower Shaft Climb | Easy | Core | Dynamic Programming |
| 2 | Alarmed Depot Raid | Medium | Core | Dynamic Programming |
| 3 | Rising Frequency Trail | Medium | Optional (Joint Op: requires N11) | Dynamic Programming, Binary Search |
| 4 | Secret Launch Digits | Medium | Core (Boss) | Dynamic Programming, String |

#### N22 — Logistician Knapsack DP II (Coins, Budgets & 0/1 Packing)

| Order | Problem Title | Difficulty | Core/Optional | Key Pattern/Tags |
|---|---|---|---|---|
| 1 | Fewest Breach Packs | Medium | Core | Dynamic Programming |
| 2 | Unique Charge Loadouts | Medium | Core | Dynamic Programming, Knapsack |
| 3 | Vault Plus-Minus Lock | Medium | Core (Boss) | Dynamic Programming, 0/1 Knapsack |

#### N23 — Siege 2D Grid & String DP (2D Grids, Text Matching & Edits)

| Order | Problem Title | Difficulty | Core/Optional | Key Pattern/Tags |
|---|---|---|---|---|
| 1 | Citadel Crater Routes | Medium | Core | Dynamic Programming, Combinatorics |
| 2 | Lowest-Burn Path | Medium | Core | Dynamic Programming, Matrix |
| 3 | Burned Transcript Match | Medium | Optional (Recon) | Dynamic Programming, String |
| 4 | Hijacked Missile Patch | Hard | Core (Boss) | Dynamic Programming, String |

#### N24 — Overlord Tree & Mask DP (Tree DP, Range DP & Bitmask DP)

| Order | Problem Title | Difficulty | Core/Optional | Key Pattern/Tags |
|---|---|---|---|---|
| 1 | Sea Mine Chain Blast | Hard | Core | Interval DP, Dynamic Programming |
| 2 | Linked Relay Raid | Medium | Optional (Joint Op: requires N15) | Tree DP, Binary Tree |
| 3 | Full-Nexus Server Sweep | Hard | Core (Boss) | Bitmask DP, BFS, Graph |

#### N25 — Architect Cache & Design (LRU Cache & Instant Data Stores)

| Order | Problem Title | Difficulty | Core/Optional | Key Pattern/Tags |
|---|---|---|---|---|
| 1 | Instant Low-Point Tracker | Medium | Core | System Design, Stack |
| 2 | Freshness Memory Vault | Medium | Core | System Design, Hash Map, Doubly Linked List |
| 3 | Busy-Key Memory Vault | Hard | Core (Boss) | System Design, Hash Map, Linked List |

#### N26 — Cryptographer Tries (Word Prefix Trees & XOR Trees)

| Order | Problem Title | Difficulty | Core/Optional | Key Pattern/Tags |
|---|---|---|---|---|
| 1 | Live Callsign Lookup | Medium | Core | Trie, String |
| 2 | Strongest Key Clash | Medium | Optional (Joint Op: requires N13) | Trie, Bit Manipulation |
| 3 | Step-by-Step Codeword | Medium | Core (Boss) | Trie, String |

#### N27 — Warden Union-Find & MST (Fast Group Merging & Min Cables)

| Order | Problem Title | Difficulty | Core/Optional | Key Pattern/Tags |
|---|---|---|---|---|
| 1 | Citadel Relay Groups | Medium | Core | Union-Find, Graph |
| 2 | Extra Sabotage Wire | Medium | Core | Union-Find, Graph |
| 3 | Citadel Cable Network | Medium | Core (Boss) | MST, Union-Find, Prim/Kruskal |

#### N28 — Interceptor String Match (Fast Pattern Search & Rolling Hash)

| Order | Problem Title | Difficulty | Core/Optional | Key Pattern/Tags |
|---|---|---|---|---|
| 1 | Hidden Worm Finder | Easy | Core | KMP, String |
| 2 | Matching Header Edges | Hard | Core | KMP, Rolling Hash |
| 3 | Broken Mirror Code | Hard | Core (Boss) | KMP, String |

#### N29 — Radar Sweep & Spec Ops (Prime Sieve, Sweep Line & Finale)

| Order | Problem Title | Difficulty | Core/Optional | Key Pattern/Tags |
|---|---|---|---|---|
| 1 | Citadel Prime Shield | Medium | Core | Number Theory, Math, Sieve |
| 2 | Peak Radar Channels | Medium | Core | Sweep Line, Heap, Intervals |
| 3 | EMP Core Balance | Hard | Core | Meet in the Middle, Binary Search |
| 4 | Operation IronHorizon: Core Shutdown | Hard | Core (Boss) | Sweep Line, Heap, Greedy |

#### V01 — Phantom Lifting & Bridges (Instant Range Min, Tree Jumps & Bridges)

| Order | Problem Title | Difficulty | Core/Optional | Key Pattern/Tags |
|---|---|---|---|---|
| 1 | Fast Sector Low-Point | Hard | Core | Sparse Table, Range Query |
| 2 | Deep Chain-of-Command Jump | Hard | Core | Binary Lifting, Tree |
| 3 | Weak-Link Tunnel Check | Hard | Core (Boss) | Tarjan Bridges, Graph, DFS |

#### V02 — Spectre Range Trees (Live Range Updates & Tree Flattening)

| Order | Problem Title | Difficulty | Core/Optional | Key Pattern/Tags |
|---|---|---|---|---|
| 1 | Live Sector Power Totals | Hard | Core | Fenwick BIT, Segment Tree |
| 2 | Right-Side Drop Counter | Hard | Core (Boss) | Fenwick BIT, Divide & Conquer |

#### V03 — Paladin Network Flows (Strongly Linked Groups & Max Flow)

| Order | Problem Title | Difficulty | Core/Optional | Key Pattern/Tags |
|---|---|---|---|---|
| 1 | Connected Bunker Groups | Hard | Core | Tarjan SCC, Graph |
| 2 | Pilot-to-Jet Matchup | Hard | Core (Boss) | Max-Flow, Bipartite Matching |

#### V04 — Oracle Meta-Algorithms (Matrix Powers, Substrings & DP Speedups)

| Order | Problem Title | Difficulty | Core/Optional | Key Pattern/Tags |
|---|---|---|---|---|
| 1 | Billion-Step Signal Pulse | Hard | Core | Matrix Exponentiation, Math |
| 2 | Unique Code Fragments | Hard | Core | Suffix Automaton, Strings |
| 3 | Final Power Split | Hard | Core (Boss) | Divide & Conquer DP, CHT |

#### ARS — Armorer Live-Fire Range (Unmarked Practice Drills)

| Order | Problem Title | Difficulty | Core/Optional | Key Pattern/Tags |
|---|---|---|---|---|
| 1 | First Pairing Drill | Easy | Optional (Live-Fire Gate) | Live-Fire |
| 2 | Peak Surge Window | Medium | Optional (Live-Fire Gate) | Live-Fire |
| 3 | Unbroken Beacon Streak | Medium | Optional (Live-Fire Gate) | Live-Fire |
| 4 | Cratered Road Crossing | Hard | Optional (Live-Fire Gate) | Live-Fire |
| 5 | Equal Cargo Split | Hard | Optional (Live-Fire Gate) | Live-Fire |
| 6 | Looping Radar Spike | Medium | Optional (Live-Fire Gate) | Live-Fire |

### 4B. Standalone Official Curated Lists (`Lists` Tab — `src/components/ProblemListsPage.tsx`)

Note: `problem_lists` in SQLite currently contains 0 pre-seeded user lists; the 5 Official Lists below are dynamically curated in `buildCuratedLists(problems)` from the platform problem bank (ordered by `created_at DESC` as returned by `GET /api/problems`).

#### Arena Foundations (`curated-foundations` · 34 problems · Rule: difficulty === Easy)

| Order | Problem Title | Difficulty | Core/Optional | Key Pattern/Tags |
|---|---|---|---|---|
| 1 | Highest Signal Spike | Easy | Curated | Array, Loops |
| 2 | Distress Letter Count | Easy | Curated | String, Loops |
| 3 | Scrambled Callsign Check | Easy | Curated | Hash Table, String |
| 4 | First Real Letter | Easy | Curated | Hash Table, String |
| 5 | Active Switch Counter | Easy | Curated | Bit Manipulation |
| 6 | Switch Count Table | Easy | Curated | Bit Manipulation, Dynamic Programming |
| 7 | Widest Relay Span | Easy | Curated | Tree, DFS |
| 8 | Heavy Shell Clash | Easy | Curated | Heap, Priority Queue |
| 9 | Watchtower Shaft Climb | Easy | Curated | Dynamic Programming |
| 10 | Hidden Worm Finder | Easy | Curated | KMP, String |
| 11 | Fake Key Check | Easy | Curated | Math, Number Theory |
| 12 | Mirror Vault Passcode | Easy | Curated | Math |
| 13 | Outer-Gate Pulse Sync | Easy | Curated | Math, Recursion |
| 14 | Border Frequency Sync | Easy | Curated | Array, Math, Number Theory |
| 15 | Main Control Channel | Easy | Curated | Array, Counting |
| 16 | Static-Free Mirror Check | Easy | Curated | String, Two Pointers |
| 17 | Twin Convoy Merge | Easy | Curated | Linked List |
| 18 | Hidden Lone Beacon | Easy | Curated | Bit Manipulation, Array |
| 19 | Deepest Command Branch | Easy | Curated | Tree, DFS, BFS |
| 20 | First Pairing Drill | Easy | Curated | Live-Fire |
| 21 | Field Radio Handshake | Easy | Curated | Basics, I/O, Bootcamp |
| 22 | Supply Drop Total | Easy | Curated | Basics, Arithmetic, Variables |
| 23 | Fastest Radar Contact | Easy | Curated | Basics, Conditionals |
| 24 | Outpost Roll Call | Easy | Curated | Basics, Loops, Math |
| 25 | Flipped Radio Code | Easy | Curated | Basics, Strings, Two Pointers |
| 26 | Border Signal Split | Easy | Curated | Number Theory, Math |
| 27 | Last Digit Lock | Easy | Curated | Number Theory, Digits |
| 28 | Bomb Code Digit Check | Easy | Curated | Number Theory, Digits, Loops |
| 29 | Hidden Prime Decoy | Easy | Curated | Number Theory, Primes, Constructive |
| 30 | Missile Rack Target Lock | Easy | Curated | Binary Search, Array |
| 31 | 94. Binary Tree Inorder Traversal | Easy | Curated | Tree, Depth-First Search, Binary Tree |
| 32 | 206. Reverse Linked List | Easy | Curated | Linked List, Recursion |
| 33 | 20. Valid Parentheses | Easy | Curated | String, Stack |
| 34 | 1. Two Sum | Easy | Curated | Array, Hash Table |

#### Core Interview Track (`curated-interview` · 78 problems · Rule: difficulty === Medium)

| Order | Problem Title | Difficulty | Core/Optional | Key Pattern/Tags |
|---|---|---|---|---|
| 1 | Bunker Vault Spiral | Medium | Curated | Matrix, Simulation |
| 2 | Balanced Binary Lock | Medium | Curated | Prefix Sum, Hash Table |
| 3 | Anti-Jammer Trio | Medium | Curated | Two Pointers, Sorting |
| 4 | Channel Override Stretch | Medium | Curated | Sliding Window, String |
| 5 | Wiretapped Relay Cut | Medium | Curated | Linked List, Two Pointers |
| 6 | Rescue Chopper Slot | Medium | Curated | Intervals, Sorting |
| 7 | Crowded Sky Cutoff | Medium | Curated | Intervals, Greedy, Sorting |
| 8 | Repeated Signal Span | Medium | Curated | Binary Search, Array |
| 9 | Iron Ridge High Point | Medium | Curated | Binary Search, Array |
| 10 | Backup Battery Drain | Medium | Curated | Binary Search, Greedy |
| 11 | Armored Truck Capacity | Medium | Curated | Binary Search, Array |
| 12 | Triple Signal Intruder | Medium | Curated | Bit Manipulation |
| 13 | Twin Rogue Beacons | Medium | Curated | Bit Manipulation, XOR |
| 14 | Breach Charge Mix | Medium | Curated | Backtracking, Recursion |
| 15 | Reusable Pack Combos | Medium | Curated | Backtracking |
| 16 | Bunker Floor Password | Medium | Curated | Backtracking, Matrix |
| 17 | Ordered Vault Check | Medium | Curated | BST, DFS |
| 18 | Ranked Launch Key | Medium | Curated | BST, Inorder |
| 19 | Shared Vault Commander | Medium | Curated | BST, LCA |
| 20 | Most Common Threat IDs | Medium | Curated | Heap, Hash Table |
| 21 | Closest Enemy Radar | Medium | Curated | Heap, Geometry |
| 22 | Turret Cooldown Schedule | Medium | Curated | Heap, Greedy |
| 23 | Flooded Bunker Pockets | Medium | Curated | Graph, DFS, BFS |
| 24 | Relay Virus Spread | Medium | Curated | Graph, Multi-Source BFS |
| 25 | Two-Channel Radio Split | Medium | Curated | Graph, BFS, Bipartite |
| 26 | Flooded Minefield Escape | Medium | Curated | Graph, BFS |
| 27 | Hangar Checklist Lock | Medium | Curated | Topological Sort, Graph |
| 28 | Outpost Alert Travel | Medium | Curated | Dijkstra, Shortest Path |
| 29 | Steep Mountain Crossing | Medium | Curated | Dijkstra, Parametric Search |
| 30 | Blockade Flight Path | Medium | Curated | Bellman-Ford, BFS |
| 31 | Rising Frequency Trail | Medium | Curated | Dynamic Programming, Binary Search |
| 32 | Secret Launch Digits | Medium | Curated | Dynamic Programming, String |
| 33 | Unique Charge Loadouts | Medium | Curated | Dynamic Programming, Knapsack |
| 34 | Vault Plus-Minus Lock | Medium | Curated | Dynamic Programming, 0/1 Knapsack |
| 35 | Lowest-Burn Path | Medium | Curated | Dynamic Programming, Matrix |
| 36 | Burned Transcript Match | Medium | Curated | Dynamic Programming, String |
| 37 | Linked Relay Raid | Medium | Curated | Tree DP, Binary Tree |
| 38 | Freshness Memory Vault | Medium | Curated | System Design, Hash Map, Doubly Linked List |
| 39 | Instant Low-Point Tracker | Medium | Curated | System Design, Stack |
| 40 | Live Callsign Lookup | Medium | Curated | Trie, String |
| 41 | Strongest Key Clash | Medium | Curated | Trie, Bit Manipulation |
| 42 | Step-by-Step Codeword | Medium | Curated | Trie, String |
| 43 | Citadel Relay Groups | Medium | Curated | Union-Find, Graph |
| 44 | Extra Sabotage Wire | Medium | Curated | Union-Find, Graph |
| 45 | Citadel Cable Network | Medium | Curated | MST, Union-Find, Prim/Kruskal |
| 46 | Peak Radar Channels | Medium | Curated | Sweep Line, Heap, Intervals |
| 47 | Airspace Lane Cleanup | Medium | Curated | Sorting, Intervals |
| 48 | Alarmed Depot Raid | Medium | Curated | Dynamic Programming |
| 49 | Giant Product Zeros | Medium | Curated | Math, Number Theory |
| 50 | Rogue Channel Sweep | Medium | Curated | Array, Voting |
| 51 | Midair Drone Collision | Medium | Curated | Stack, Simulation |
| 52 | Last Relay Standing | Medium | Curated | Recursion, Math |
| 53 | Wide Range Bit Lock | Medium | Curated | Bit Manipulation |
| 54 | Ring Highway Fuel Loop | Medium | Curated | Greedy, Array |
| 55 | Relay Lock Remainder | Medium | Curated | Number Theory, Math |
| 56 | Looping Radar Spike | Medium | Curated | Live-Fire |
| 57 | Vault Key Factor Hunt | Medium | Curated | Math, Number Theory |
| 58 | Citadel Prime Shield | Medium | Curated | Number Theory, Math, Sieve |
| 59 | Peak Radiation Surge | Medium | Curated | Array, Prefix Sum |
| 60 | Silent Turret Line | Medium | Curated | Array, Prefix Product |
| 61 | Target Energy Count | Medium | Curated | Array, Hash Table, Prefix Sum |
| 62 | Floodgate Wall Hold | Medium | Curated | Array, Two Pointers |
| 63 | Three-Level Alert Sort | Medium | Curated | Array, Sorting |
| 64 | Reactor Heat Forecast | Medium | Curated | Stack, Array |
| 65 | Reverse Math Fire Control | Medium | Curated | Stack, Math |
| 66 | Top Missile Weight | Medium | Curated | Array, Sorting, Heap |
| 67 | Firewall Power Boost | Medium | Curated | Math, Divide & Conquer |
| 68 | Shifted Missile Dial | Medium | Curated | Binary Search, Array |
| 69 | Desert Bridge Crossing | Medium | Curated | Greedy, Array |
| 70 | Fewest Breach Packs | Medium | Curated | Dynamic Programming |
| 71 | Citadel Crater Routes | Medium | Curated | Dynamic Programming, Combinatorics |
| 72 | Peak Surge Window | Medium | Curated | Live-Fire |
| 73 | Unbroken Beacon Streak | Medium | Curated | Live-Fire |
| 74 | Obsidian Border Seal | Medium | Curated | Number Theory, Primes |
| 75 | Satellite Clock Sync | Medium | Curated | Number Theory, GCD |
| 76 | 322. Coin Change | Medium | Curated | Array, Dynamic Programming, Breadth-First Search |
| 77 | 11. Container With Most Water | Medium | Curated | Array, Two Pointers, Greedy |
| 78 | 3. Longest Substring Without Repeating Characters | Medium | Curated | Hash Table, String, Sliding Window |

#### Apex Mastery (`curated-apex` · 33 problems · Rule: difficulty === Hard)

| Order | Problem Title | Difficulty | Core/Optional | Key Pattern/Tags |
|---|---|---|---|---|
| 1 | Fast Sector Low-Point | Hard | Curated | Sparse Table, Range Query |
| 2 | Deep Chain-of-Command Jump | Hard | Curated | Binary Lifting, Tree |
| 3 | Weak-Link Tunnel Check | Hard | Curated | Tarjan Bridges, Graph, DFS |
| 4 | Tightest Code Catch | Hard | Curated | Sliding Window, Hash Table |
| 5 | Citadel Wall Breach | Hard | Curated | Stack, Monotonic Stack |
| 6 | Squad Group Reversal | Hard | Curated | Linked List, Recursion |
| 7 | Scrambled Radar Check | Hard | Curated | Divide & Conquer, Sorting |
| 8 | Heaviest Squad Cap | Hard | Curated | Binary Search, Greedy |
| 9 | Crossfire Turret Board | Hard | Curated | Backtracking, Bitmasks |
| 10 | Hottest Relay Power Path | Hard | Curated | Tree, DFS |
| 11 | Fair Squad Rations | Hard | Curated | Greedy, Array |
| 12 | Desert Fuel Run | Hard | Curated | Greedy, Heap |
| 13 | Hijacked Missile Patch | Hard | Curated | Dynamic Programming, String |
| 14 | Sea Mine Chain Blast | Hard | Curated | Interval DP, Dynamic Programming |
| 15 | Full-Nexus Server Sweep | Hard | Curated | Bitmask DP, BFS, Graph |
| 16 | Busy-Key Memory Vault | Hard | Curated | System Design, Hash Map, Linked List |
| 17 | Matching Header Edges | Hard | Curated | KMP, Rolling Hash |
| 18 | Broken Mirror Code | Hard | Curated | KMP, String |
| 19 | EMP Core Balance | Hard | Curated | Meet in the Middle, Binary Search |
| 20 | Operation IronHorizon: Core Shutdown | Hard | Curated | Sweep Line, Heap, Greedy |
| 21 | Billion-Step Signal Pulse | Hard | Curated | Matrix Exponentiation, Math |
| 22 | Live Sector Power Totals | Hard | Curated | Fenwick BIT, Segment Tree |
| 23 | Right-Side Drop Counter | Hard | Curated | Fenwick BIT, Divide & Conquer |
| 24 | Connected Bunker Groups | Hard | Curated | Tarjan SCC, Graph |
| 25 | Pilot-to-Jet Matchup | Hard | Curated | Max-Flow, Bipartite Matching |
| 26 | Unique Code Fragments | Hard | Curated | Suffix Automaton, Strings |
| 27 | Final Power Split | Hard | Curated | Divide & Conquer DP, CHT |
| 28 | Giant Firing Table | Hard | Curated | Binary Search, Math |
| 29 | Moving Ridge Peak | Hard | Curated | Queue, Sliding Window, Monotonic |
| 30 | Multi-Line Relay Merge | Hard | Curated | Linked List, Heap, Divide & Conquer |
| 31 | Cratered Road Crossing | Hard | Curated | Live-Fire |
| 32 | Equal Cargo Split | Hard | Curated | Live-Fire |
| 33 | 42. Trapping Rain Water | Hard | Curated | Array, Two Pointers, Dynamic Programming, Stack |

#### Linked Lists & Trees (`curated-structures` · 27 problems · Rule: problemType in [linked_list, binary_tree] OR tags match /tree|linked list|bst|graph/i)

| Order | Problem Title | Difficulty | Core/Optional | Key Pattern/Tags |
|---|---|---|---|---|
| 1 | Deep Chain-of-Command Jump | Hard | Curated | Binary Lifting, Tree |
| 2 | Weak-Link Tunnel Check | Hard | Curated | Tarjan Bridges, Graph, DFS |
| 3 | Wiretapped Relay Cut | Medium | Curated | Linked List, Two Pointers |
| 4 | Squad Group Reversal | Hard | Curated | Linked List, Recursion |
| 5 | Widest Relay Span | Easy | Curated | Tree, DFS |
| 6 | Hottest Relay Power Path | Hard | Curated | Tree, DFS |
| 7 | Ordered Vault Check | Medium | Curated | BST, DFS |
| 8 | Ranked Launch Key | Medium | Curated | BST, Inorder |
| 9 | Shared Vault Commander | Medium | Curated | BST, LCA |
| 10 | Flooded Bunker Pockets | Medium | Curated | Graph, DFS, BFS |
| 11 | Relay Virus Spread | Medium | Curated | Graph, Multi-Source BFS |
| 12 | Two-Channel Radio Split | Medium | Curated | Graph, BFS, Bipartite |
| 13 | Flooded Minefield Escape | Medium | Curated | Graph, BFS |
| 14 | Hangar Checklist Lock | Medium | Curated | Topological Sort, Graph |
| 15 | Linked Relay Raid | Medium | Curated | Tree DP, Binary Tree |
| 16 | Full-Nexus Server Sweep | Hard | Curated | Bitmask DP, BFS, Graph |
| 17 | Freshness Memory Vault | Medium | Curated | System Design, Hash Map, Doubly Linked List |
| 18 | Busy-Key Memory Vault | Hard | Curated | System Design, Hash Map, Linked List |
| 19 | Citadel Relay Groups | Medium | Curated | Union-Find, Graph |
| 20 | Extra Sabotage Wire | Medium | Curated | Union-Find, Graph |
| 21 | Live Sector Power Totals | Hard | Curated | Fenwick BIT, Segment Tree |
| 22 | Connected Bunker Groups | Hard | Curated | Tarjan SCC, Graph |
| 23 | Twin Convoy Merge | Easy | Curated | Linked List |
| 24 | Multi-Line Relay Merge | Hard | Curated | Linked List, Heap, Divide & Conquer |
| 25 | Deepest Command Branch | Easy | Curated | Tree, DFS, BFS |
| 26 | 94. Binary Tree Inorder Traversal | Easy | Curated | Tree, Depth-First Search, Binary Tree |
| 27 | 206. Reverse Linked List | Easy | Curated | Linked List, Recursion |

#### DP, Greedy & Graphs (`curated-dp-algo` · 43 problems · Rule: tags match /dynamic programming|dp|graph|greedy|bfs|dfs|shortest path|topological/i)

| Order | Problem Title | Difficulty | Core/Optional | Key Pattern/Tags |
|---|---|---|---|---|
| 1 | Weak-Link Tunnel Check | Hard | Curated | Tarjan Bridges, Graph, DFS |
| 2 | Crowded Sky Cutoff | Medium | Curated | Intervals, Greedy, Sorting |
| 3 | Backup Battery Drain | Medium | Curated | Binary Search, Greedy |
| 4 | Heaviest Squad Cap | Hard | Curated | Binary Search, Greedy |
| 5 | Switch Count Table | Easy | Curated | Bit Manipulation, Dynamic Programming |
| 6 | Widest Relay Span | Easy | Curated | Tree, DFS |
| 7 | Hottest Relay Power Path | Hard | Curated | Tree, DFS |
| 8 | Ordered Vault Check | Medium | Curated | BST, DFS |
| 9 | Turret Cooldown Schedule | Medium | Curated | Heap, Greedy |
| 10 | Fair Squad Rations | Hard | Curated | Greedy, Array |
| 11 | Desert Fuel Run | Hard | Curated | Greedy, Heap |
| 12 | Flooded Bunker Pockets | Medium | Curated | Graph, DFS, BFS |
| 13 | Relay Virus Spread | Medium | Curated | Graph, Multi-Source BFS |
| 14 | Two-Channel Radio Split | Medium | Curated | Graph, BFS, Bipartite |
| 15 | Flooded Minefield Escape | Medium | Curated | Graph, BFS |
| 16 | Hangar Checklist Lock | Medium | Curated | Topological Sort, Graph |
| 17 | Outpost Alert Travel | Medium | Curated | Dijkstra, Shortest Path |
| 18 | Blockade Flight Path | Medium | Curated | Bellman-Ford, BFS |
| 19 | Watchtower Shaft Climb | Easy | Curated | Dynamic Programming |
| 20 | Rising Frequency Trail | Medium | Curated | Dynamic Programming, Binary Search |
| 21 | Secret Launch Digits | Medium | Curated | Dynamic Programming, String |
| 22 | Unique Charge Loadouts | Medium | Curated | Dynamic Programming, Knapsack |
| 23 | Vault Plus-Minus Lock | Medium | Curated | Dynamic Programming, 0/1 Knapsack |
| 24 | Lowest-Burn Path | Medium | Curated | Dynamic Programming, Matrix |
| 25 | Burned Transcript Match | Medium | Curated | Dynamic Programming, String |
| 26 | Hijacked Missile Patch | Hard | Curated | Dynamic Programming, String |
| 27 | Sea Mine Chain Blast | Hard | Curated | Interval DP, Dynamic Programming |
| 28 | Linked Relay Raid | Medium | Curated | Tree DP, Binary Tree |
| 29 | Full-Nexus Server Sweep | Hard | Curated | Bitmask DP, BFS, Graph |
| 30 | Citadel Relay Groups | Medium | Curated | Union-Find, Graph |
| 31 | Extra Sabotage Wire | Medium | Curated | Union-Find, Graph |
| 32 | Operation IronHorizon: Core Shutdown | Hard | Curated | Sweep Line, Heap, Greedy |
| 33 | Connected Bunker Groups | Hard | Curated | Tarjan SCC, Graph |
| 34 | Final Power Split | Hard | Curated | Divide & Conquer DP, CHT |
| 35 | Alarmed Depot Raid | Medium | Curated | Dynamic Programming |
| 36 | Ring Highway Fuel Loop | Medium | Curated | Greedy, Array |
| 37 | Deepest Command Branch | Easy | Curated | Tree, DFS, BFS |
| 38 | Desert Bridge Crossing | Medium | Curated | Greedy, Array |
| 39 | Fewest Breach Packs | Medium | Curated | Dynamic Programming |
| 40 | Citadel Crater Routes | Medium | Curated | Dynamic Programming, Combinatorics |
| 41 | 42. Trapping Rain Water | Hard | Curated | Array, Two Pointers, Dynamic Programming, Stack |
| 42 | 322. Coin Change | Medium | Curated | Array, Dynamic Programming, Breadth-First Search |
| 43 | 11. Container With Most Water | Medium | Curated | Array, Two Pointers, Greedy |

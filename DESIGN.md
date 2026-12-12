# CODE ROYALE — Design System Specification (`DESIGN.md`)

> Principal Design Standard for **CODE ROYALE** — restrained, high-contrast, Linear / Vercel–caliber engineering interface built on subtle `1px` borders, neutral surface contrast, disciplined typography, and fast `150ms` interactions.

---

## 1. Color System (CSS Variables)

All colors are defined as CSS custom properties in `src/index.css` under `:root` / `[data-theme="dark"]` and `[data-theme="light"]`. Components must reference tokens rather than hardcoded hex values.

### Neutral Surface Hierarchy
| Token | Dark Mode | Light Mode | Usage |
|---|---|---|---|
| `--bg-app` (`--bg-canvas`) | `#09090b` | `#fafafa` | Viewport canvas background |
| `--bg-primary` | `#0f1014` | `#ffffff` | Primary panels, tables, code containers |
| `--bg-secondary` | `#14151a` | `#ffffff` | Cards, navigation surfaces, modals |
| `--bg-tertiary` | `#1b1d24` | `#f4f4f5` | Interactive controls, secondary buttons, hover rows |
| `--bg-elevated` | `#242731` | `#e4e4e7` | Active controls, scrollbar thumbs, elevated borders |
| `--bg-code` | `#0b0c10` | `#f8f9fa` | Code blocks, diffs, stdin/stdout panes |

### Hairline `1px` Border Hierarchy
| Token | Dark Mode | Light Mode | Usage |
|---|---|---|---|
| `--border-subtle` / `--border-color` | `rgba(255, 255, 255, 0.08)` | `rgba(9, 9, 11, 0.08)` | Default structural dividers, card & table borders |
| `--border-medium` | `rgba(255, 255, 255, 0.14)` | `rgba(9, 9, 11, 0.14)` | Inputs, interactive buttons, hover border elevation |
| `--border-strong` | `rgba(255, 255, 255, 0.22)` | `rgba(9, 9, 11, 0.22)` | Focused containers, active dividers |
| `--border-focus` | `#f59e0b` | `#d97706` | Keyboard `:focus-visible` ring |

### Typography Contrast Hierarchy
| Token | Dark Mode | Light Mode | Usage |
|---|---|---|---|
| `--text-primary` | `#f4f4f5` | `#09090b` | Headings, active labels, primary table data |
| `--text-secondary` | `#a1a1aa` | `#52525b` | Supporting body text, metadata, inactive nav items |
| `--text-muted` | `#71717a` | `#71717a` | Captions, table headers, placeholders |
| `--text-dim` | `#52525b` | `#a1a1aa` | Disabled controls, subtle dividers |

### Brand Accent & Semantic States
- **Single Brand Accent:** Amber Gold (`--accent-amber`: `#f59e0b` dark / `#d97706` light; hover `#fbbf24` / `#b45309`; tinted bg `rgba(245, 158, 11, 0.12)`). Used intentionally for primary CTAs, active indicators, and focus rings—never paired with purple/neon gradients.
- **Semantic Status Only:**
  - **Success / Accepted (`--verdict-ac` / `--accent-emerald`):** `#22c55e` (dark) / `#16a34a` (light)
  - **Warning / TLE (`--verdict-tle`):** `#eab308` (dark) / `#ca8a04` (light)
  - **Danger / Wrong Answer (`--verdict-wa` / `--accent-rose`):** `#ef4444` (dark) / `#dc2626` (light)
  - **Info (`--accent-blue`):** `#3b82f6` (dark) / `#2563eb` (light)

---

## 2. Typography

- **UI Sans-Serif (`--font-sans`):** `'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif` (preconnected in `index.html`).
- **Code & Data Monospace (`--font-mono`):** `'JetBrains Mono', ui-monospace, SFMono-Regular, Consolas, monospace`.

### Type Scale & Rules
| Role | Size | Weight | Tracking | Line Height |
|---|---|---|---|---|
| Page Title (`h1`) | `22px–24px` | `700` | `-0.025em` | `1.2` |
| Section Heading (`h2`) | `16px–18px` | `600–700` | `-0.015em` | `1.3` |
| Card / Row Title | `14px` | `600` | `-0.01em` | `1.4` |
| Body / Controls | `13px–13.5px` | `400–500` | `0` | `1.5` |
| Table Header / Micro-Label | `11px` | `600` | `0.05em` (uppercase) | `1.3` |
| Code / Ratings / Timers | `12px–13px` (`--font-mono`) | `500–600` | `0` | `1.45` |

- **Tabular Figures:** Always apply `.cr-tabular` (`font-variant-numeric: tabular-nums`) to ratings, XP, ranks, counters, percentages, durations, timestamps, and table columns.

---

## 3. Spacing, Layout & Density

- **Rhythm:** Strict `4px` base unit (`4, 8, 12, 16, 20, 24, 32px`).
- **Container Max-Widths:**
  - Standard pages (Problems, Contests, Rankings, Lists, Sentinel, Admin): `1320px` (`.cr-container`, `padding: 24px 24px 48px`, mobile `16px 14px 36px`).
  - Tactical Warfare Campaign: `1480px` (`.cr-container-wide`).
  - Full-bleed Workspace & Contest Arena: `100%` viewport height (`calc(100vh - 56px)` on desktop; responsive stacked switcher below `900px`).
- **Radius Scale:** `6px` small pills/tabs, `8px` buttons & inputs, `10px` surfaces/cards, `12px` modals & drawers.
- **Zero Horizontal Overflow:** Every view must satisfy `document.documentElement.scrollWidth <= window.innerWidth` at both **`1440px`** desktop and **`390px`** mobile. Wide tables wrap inside `.cr-table-wrap` (`overflow-x: auto`) with sticky `thead`.

---

## 4. Interactive & Resilience States

- **Transitions:** Fast and tactile — `150ms cubic-bezier(0.2, 0, 0, 1)` on color, background, border-color, and opacity.
- **All Clickables Must Define:**
  - `hover`: subtle surface step (`--bg-tertiary` or crisp hover color), `border-color: var(--border-medium)`.
  - `focus-visible`: `2px solid var(--border-focus)` with `2px` offset.
  - `active`: slight tactile depression (`scale(0.985)` or darker fill).
  - `disabled`: `opacity: 0.45`, `cursor: not-allowed`, no hover lift.
- **Loading States:** Use structural `<Skeleton />` / `<SkeletonTableRows />` / `<AppShellSkeleton />` components—never generic pulsing logo icons or raw `"Loading..."` strings.
- **Empty States:** Use `<EmptyState />` with clear icon, concise explanation, and a single direct next action (e.g. "Reset filters", "Create list").
- **Feedback:** Use `<InlineNotice />` for inline validation and non-intrusive feedback banners.

---

## 5. Banned Visual Patterns

- **NO** purple/amber/neon gradients (`linear-gradient(135deg, #f59e0b, #8b5cf6)`) or ambient spotlight glow blobs.
- **NO** glare-swipe button animations, heavy blur glassmorphism (`blur(20px)`), or thick drop shadows (`0 24px 64px ...`).
- **NO** walls of identical bordered cards where a crisp list or scannable table communicates hierarchy better.
- **NO** cluttered double borders or competing rainbow accent colors on adjacent buttons.

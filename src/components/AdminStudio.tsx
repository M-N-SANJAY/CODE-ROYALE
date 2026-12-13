import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Code,
  Edit3,
  Lock,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Shield,
  Square,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import { useCodeRoyale } from '../context/CodeRoyaleContext';
import { Contest, Problem, ProblemType } from '../types';
import { getWorkspaceTierStyle } from '../utils/workspaceSemantics';
import { ContestEditor } from './admin/ContestEditor';
import { ProblemEditor } from './admin/ProblemEditor';
import { EmptyState } from './ui/EmptyState';
import { InlineNotice } from './ui/InlineNotice';
import { SkeletonTableRows } from './ui/Skeleton';
import { useDialogFocusTrap } from './warfare/warfareUtils';

interface AdminStudioProps {
  initialAction?: 'create-contest' | 'create-problem' | null;
  onActionHandled?: () => void;
}

type ConfirmAction =
  | { kind: 'delete-problem'; problem: Problem }
  | { kind: 'delete-contest'; contest: Contest }
  | { kind: 'end-contest'; contest: Contest }
  | { kind: 'finalize-ratings'; contest: Contest };

type ProblemSort = 'newest' | 'rating_desc' | 'rating_asc' | 'title_asc';

function formatShortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString([], { month: 'short', day: 'numeric', year: '2-digit' });
}

function formatShortSchedule(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return `${d.toLocaleDateString([], { month: 'short', day: 'numeric' })} ${d.toLocaleTimeString(
    [],
    { hour: '2-digit', minute: '2-digit', hour12: false }
  )}`;
}

function formatStructureBadge(type?: ProblemType): string {
  if (type === 'linked_list') return 'ListNode';
  if (type === 'binary_tree') return 'TreeNode';
  if (type === 'stdio') return 'Stdio';
  return 'Function';
}

function truncateId(id: string): string {
  if (id.length <= 14) return id;
  return `${id.slice(0, 8)}…${id.slice(-4)}`;
}

export const AdminStudio: React.FC<AdminStudioProps> = ({ initialAction, onActionHandled }) => {
  const {
    currentUser,
    problems,
    contests,
    deleteProblem,
    deleteContest,
    updateContest,
    finalizeContestRatings,
    refreshProblems,
    refreshContests,
  } = useCodeRoyale();

  const [activeTab, setActiveTab] = useState<'problems' | 'contests'>('problems');
  const [editingProblemId, setEditingProblemId] = useState<string | null | undefined>(undefined);
  const [editingContest, setEditingContest] = useState<Contest | null | undefined>(undefined);

  // Problems filters
  const [searchTerm, setSearchTerm] = useState('');
  const [diffFilter, setDiffFilter] = useState<string>('All');
  const [structureFilter, setStructureFilter] = useState<'All' | ProblemType>('All');
  const [problemSort, setProblemSort] = useState<ProblemSort>('newest');

  // Contests filters
  const [contestSearch, setContestSearch] = useState('');
  const [contestStatusFilter, setContestStatusFilter] = useState<
    'ALL' | 'LIVE' | 'UPCOMING' | 'ENDED'
  >('ALL');
  const [contestRatingFilter, setContestRatingFilter] = useState<'ALL' | 'RATED' | 'UNRATED'>(
    'ALL'
  );

  // Operational state
  const [refreshing, setRefreshing] = useState(false);
  const [busyContestId, setBusyContestId] = useState<string | null>(null);
  const [banner, setBanner] = useState<{ variant: 'success' | 'error'; message: string } | null>(
    null
  );

  // Accessible Confirmation Modal
  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);
  const [confirmError, setConfirmError] = useState('');
  const confirmModalRef = useRef<HTMLDivElement | null>(null);
  const confirmCancelRef = useRef<HTMLButtonElement | null>(null);
  const confirmBackdropDown = useRef(false);

  const closeConfirmModal = useCallback(() => {
    if (confirmBusy) return;
    setConfirmAction(null);
    setConfirmError('');
  }, [confirmBusy]);

  useDialogFocusTrap(
    Boolean(confirmAction),
    confirmModalRef,
    closeConfirmModal,
    confirmCancelRef
  );

  useEffect(() => {
    if (initialAction === 'create-contest') {
      setActiveTab('contests');
      setEditingContest(null);
      if (onActionHandled) onActionHandled();
    } else if (initialAction === 'create-problem') {
      setActiveTab('problems');
      setEditingProblemId(null);
      if (onActionHandled) onActionHandled();
    }
  }, [initialAction, onActionHandled]);

  const showNotice = useCallback((variant: 'success' | 'error', message: string) => {
    setBanner({ variant, message });
  }, []);

  const handleRefreshAll = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([refreshProblems(), refreshContests()]);
    } catch (err) {
      showNotice('error', (err as Error).message || 'Failed to refresh Admin Studio data.');
    } finally {
      setRefreshing(false);
    }
  }, [refreshProblems, refreshContests, showNotice]);

  // Telemetry derivations
  const structureCounts = useMemo(() => {
    let fn = 0;
    let ll = 0;
    let bt = 0;
    let stdio = 0;
    let sampleTotal = 0;
    let hiddenTotal = 0;
    for (const p of problems) {
      if (p.problemType === 'linked_list') ll++;
      else if (p.problemType === 'binary_tree') bt++;
      else if (p.problemType === 'stdio') stdio++;
      else fn++;
      sampleTotal += p.sampleTestCases.length;
      hiddenTotal += p.hiddenTestCasesCount ?? p.hiddenTestCases.length;
    }
    return { fn, ll, bt, stdio, sampleTotal, hiddenTotal };
  }, [problems]);

  const contestTelemetry = useMemo(() => {
    let live = 0;
    let upcoming = 0;
    let unfinalized = 0;
    for (const c of contests) {
      if (c.status === 'LIVE') live++;
      if (c.status === 'UPCOMING') upcoming++;
      if (c.isRated && !c.ratingsFinalized && c.status === 'ENDED') unfinalized++;
    }
    return { live, upcoming, unfinalized };
  }, [contests]);

  const filteredProblems = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const list = problems.filter((p) => {
      const matchesSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q));
      const matchesDiff = diffFilter === 'All' || p.difficulty === diffFilter;
      const matchesStruct =
        structureFilter === 'All' || (p.problemType || 'function') === structureFilter;
      return matchesSearch && matchesDiff && matchesStruct;
    });

    if (problemSort === 'rating_desc') {
      return [...list].sort((a, b) => (b.problemRating ?? 1000) - (a.problemRating ?? 1000));
    }
    if (problemSort === 'rating_asc') {
      return [...list].sort((a, b) => (a.problemRating ?? 1000) - (b.problemRating ?? 1000));
    }
    if (problemSort === 'title_asc') {
      return [...list].sort((a, b) => a.title.localeCompare(b.title));
    }
    return list;
  }, [problems, searchTerm, diffFilter, structureFilter, problemSort]);

  const filteredContests = useMemo(() => {
    const q = contestSearch.trim().toLowerCase();
    return contests.filter((c) => {
      const matchesSearch =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q) ||
        (c.accessCode || '').toLowerCase().includes(q);
      const matchesStatus =
        contestStatusFilter === 'ALL' || c.status === contestStatusFilter;
      const matchesRating =
        contestRatingFilter === 'ALL' ||
        (contestRatingFilter === 'RATED' && c.isRated) ||
        (contestRatingFilter === 'UNRATED' && !c.isRated);
      return matchesSearch && matchesStatus && matchesRating;
    });
  }, [contests, contestSearch, contestStatusFilter, contestRatingFilter]);

  const hasProblemFilters =
    searchTerm.trim() !== '' ||
    diffFilter !== 'All' ||
    structureFilter !== 'All' ||
    problemSort !== 'newest';

  const hasContestFilters =
    contestSearch.trim() !== '' ||
    contestStatusFilter !== 'ALL' ||
    contestRatingFilter !== 'ALL';

  const resetProblemFilters = () => {
    setSearchTerm('');
    setDiffFilter('All');
    setStructureFilter('All');
    setProblemSort('newest');
  };

  const resetContestFilters = () => {
    setContestSearch('');
    setContestStatusFilter('ALL');
    setContestRatingFilter('ALL');
  };

  const executeConfirmAction = async () => {
    if (!confirmAction) return;
    setConfirmBusy(true);
    setConfirmError('');
    try {
      if (confirmAction.kind === 'delete-problem') {
        await deleteProblem(confirmAction.problem.id);
        showNotice('success', `Deleted problem "${confirmAction.problem.title}".`);
      } else if (confirmAction.kind === 'delete-contest') {
        await deleteContest(confirmAction.contest.id);
        showNotice('success', `Deleted contest "${confirmAction.contest.title}".`);
      } else if (confirmAction.kind === 'end-contest') {
        await updateContest(confirmAction.contest.id, {
          statusOverride: 'ENDED',
          endTime: new Date().toISOString(),
        });
        showNotice('success', `Contest "${confirmAction.contest.title}" ended.`);
      } else if (confirmAction.kind === 'finalize-ratings') {
        const res = await finalizeContestRatings(confirmAction.contest.id);
        showNotice(
          'success',
          `Finalized ratings for "${confirmAction.contest.title}" (${res.changes.length} participants updated).`
        );
      }
      setConfirmAction(null);
    } catch (err) {
      setConfirmError((err as Error).message || 'Action failed.');
    } finally {
      setConfirmBusy(false);
    }
  };

  const handleGoLive = async (c: Contest) => {
    setBusyContestId(c.id);
    try {
      const nowMs = new Date().getTime();
      const nowIso = new Date(nowMs).toISOString();
      const endIso = new Date(nowMs + c.durationMinutes * 60 * 1000).toISOString();
      await updateContest(c.id, { statusOverride: 'LIVE', startTime: nowIso, endTime: endIso });
      showNotice('success', `Contest "${c.title}" is now LIVE.`);
    } catch (err) {
      showNotice('error', (err as Error).message || 'Failed to launch contest.');
    } finally {
      setBusyContestId(null);
    }
  };

  // Role-based access guard (after all hooks)
  if (currentUser.role !== 'admin' && currentUser.role !== 'owner') {
    return (
      <div className="cr-container">
        <EmptyState
          icon={<Shield size={20} strokeWidth={1.5} color="var(--verdict-wa-text)" />}
          title="Admin Access Required"
          description="Problem authoring and contest management are restricted to Admin and Owner roles."
        />
      </div>
    );
  }

  if (editingProblemId !== undefined) {
    return (
      <div className="cr-container cr-adm-page">
        <div className="cr-adm-header">
          <div>
            <h1 className="cr-page-title">
              {editingProblemId ? 'Edit Problem' : 'Create Custom Problem'}
            </h1>
            <p className="cr-page-subtitle">
              Author function, Linked List, Binary Tree, or stdin/stdout challenges with custom drivers and paired test cases.
            </p>
          </div>
        </div>

        <ProblemEditor
          initialProblemId={editingProblemId}
          onCancel={() => setEditingProblemId(undefined)}
          onSaved={async (saved) => {
            await refreshProblems();
            setEditingProblemId(undefined);
            showNotice('success', `Problem "${saved.title}" saved successfully.`);
          }}
        />
      </div>
    );
  }

  if (editingContest !== undefined) {
    return (
      <div className="cr-container cr-adm-page">
        <div className="cr-adm-header">
          <div>
            <h1 className="cr-page-title">
              {editingContest ? 'Edit Contest' : 'Create New Contest'}
            </h1>
            <p className="cr-page-subtitle">
              Configure round timings, penalty and partial-marking rules, Sentinel validation, and attached problems.
            </p>
          </div>
        </div>

        <ContestEditor
          initialContest={editingContest}
          onCancel={() => setEditingContest(undefined)}
          onSaved={async (saved) => {
            await refreshContests();
            setEditingContest(undefined);
            showNotice('success', `Contest "${saved.title}" saved successfully.`);
          }}
        />
      </div>
    );
  }

  return (
    <div className="cr-container cr-adm-page">
      {/* Header */}
      <header className="cr-adm-header">
        <div>
          <h1 className="cr-page-title">Admin Studio</h1>
          <p className="cr-page-subtitle">
            Author structure-aware problems, manage test suites, and operate rated or unrated contests.
          </p>
        </div>

        <div className="cr-adm-header-actions">
          <button
            type="button"
            onClick={handleRefreshAll}
            disabled={refreshing}
            className="btn-secondary"
            style={{ height: '36px' }}
          >
            <RefreshCw
              size={14}
              strokeWidth={1.5}
              className={refreshing ? 'cr-spin' : undefined}
              aria-hidden="true"
            />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => setEditingProblemId(null)}
            className="btn-secondary"
            style={{ height: '36px' }}
          >
            <Plus size={14} strokeWidth={1.5} color="var(--accent-amber-text)" aria-hidden="true" />
            New Problem
          </button>
          <button
            type="button"
            onClick={() => setEditingContest(null)}
            className="btn-primary"
            style={{ height: '36px' }}
          >
            <Plus size={14} strokeWidth={1.5} aria-hidden="true" />
            New Contest
          </button>
        </div>
      </header>

      {/* Unified Hairline Telemetry Strip */}
      <section className="cr-adm-telemetry" aria-label="Authoring and contest summary">
        <div className="cr-adm-telemetry-rail">
          <div className="cr-adm-rail-meta">
            <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
              Authoring &amp; Contest Operations
            </span>
            <span className="cr-adm-rail-sep" aria-hidden="true">
              /
            </span>
            <span className="cr-mono cr-tabular">
              {structureCounts.fn} fn · {structureCounts.ll} list · {structureCounts.bt} tree ·{' '}
              {structureCounts.stdio} stdio
            </span>
          </div>
          <span className="cr-mono cr-tabular" style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>
            Signed in as @{currentUser.username}
          </span>
        </div>

        <div className="cr-adm-metrics">
          <div className="cr-adm-metric">
            <span className="cr-adm-metric-label">Problems Bank</span>
            <span className="cr-adm-metric-val cr-tabular">{problems.length}</span>
            <span className="cr-adm-metric-sub">Hosted challenges</span>
          </div>

          <div className="cr-adm-metric">
            <span className="cr-adm-metric-label">Test Cases</span>
            <span className="cr-adm-metric-val cr-tabular">
              {structureCounts.sampleTotal + structureCounts.hiddenTotal}
            </span>
            <span className="cr-adm-metric-sub cr-tabular">
              {structureCounts.sampleTotal} sample / {structureCounts.hiddenTotal} hidden
            </span>
          </div>

          <div className="cr-adm-metric">
            <span className="cr-adm-metric-label">Total Contests</span>
            <span className="cr-adm-metric-val cr-tabular">{contests.length}</span>
            <span className="cr-adm-metric-sub cr-tabular">{contestTelemetry.upcoming} upcoming</span>
          </div>

          <div className="cr-adm-metric">
            <span className="cr-adm-metric-label">Live Rounds</span>
            <span
              className={`cr-adm-metric-val cr-tabular ${
                contestTelemetry.live > 0 ? 'is-ok' : ''
              }`}
            >
              {contestTelemetry.live}
            </span>
            <span className="cr-adm-metric-sub">
              {contestTelemetry.live > 0 ? 'Active now' : 'Standby'}
            </span>
          </div>

          <div className="cr-adm-metric">
            <span className="cr-adm-metric-label">Pending Ratings</span>
            <span
              className={`cr-adm-metric-val cr-tabular ${
                contestTelemetry.unfinalized > 0 ? 'is-amber' : ''
              }`}
            >
              {contestTelemetry.unfinalized}
            </span>
            <span className="cr-adm-metric-sub">Ended rated rounds</span>
          </div>
        </div>
      </section>

      {banner && (
        <InlineNotice variant={banner.variant} onDismiss={() => setBanner(null)}>
          {banner.message}
        </InlineNotice>
      )}

      {/* Segmented View Tabs */}
      <div className="cr-adm-tabs-row">
        <div className="cr-adm-tabs" role="tablist" aria-label="Admin Studio views">
          <button
            type="button"
            role="tab"
            id="adm-tab-problems"
            aria-selected={activeTab === 'problems'}
            aria-controls="adm-panel-problems"
            onClick={() => setActiveTab('problems')}
            className="cr-adm-tab"
          >
            <Code size={14} strokeWidth={1.5} aria-hidden="true" />
            <span>Problems Bank</span>
            <span className="cr-adm-tab-count cr-tabular">{problems.length}</span>
          </button>

          <button
            type="button"
            role="tab"
            id="adm-tab-contests"
            aria-selected={activeTab === 'contests'}
            aria-controls="adm-panel-contests"
            onClick={() => setActiveTab('contests')}
            className="cr-adm-tab"
          >
            <Trophy size={14} strokeWidth={1.5} aria-hidden="true" />
            <span>Contests Manager</span>
            <span className="cr-adm-tab-count cr-tabular">{contests.length}</span>
          </button>
        </div>
      </div>

      {/* TAB 1: PROBLEMS BANK */}
      {activeTab === 'problems' && (
        <section
          id="adm-panel-problems"
          role="tabpanel"
          aria-labelledby="adm-tab-problems"
          style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
        >
          <div className="cr-adm-toolbar" role="search" aria-label="Filter problems bank">
            <div className="cr-adm-toolbar-left">
              <div className="cr-adm-search-wrap">
                <Search
                  size={14}
                  strokeWidth={1.5}
                  color="var(--text-secondary)"
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    left: '11px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    pointerEvents: 'none',
                  }}
                />
                <input
                  id="admin-problem-search"
                  name="adminProblemSearch"
                  aria-label="Search problems by ID, title, or tag"
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search ID, title, or tag..."
                  className="cr-adm-search-input"
                />
                {searchTerm && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setSearchTerm('')}
                    className="cr-adm-search-clear"
                  >
                    <X size={13} strokeWidth={1.5} aria-hidden="true" />
                  </button>
                )}
              </div>

              <select
                aria-label="Filter by difficulty"
                value={diffFilter}
                onChange={(e) => setDiffFilter(e.target.value)}
                className="cr-adm-select"
              >
                <option value="All">Difficulty: All</option>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>

              <select
                aria-label="Filter by structure"
                value={structureFilter}
                onChange={(e) => setStructureFilter(e.target.value as 'All' | ProblemType)}
                className="cr-adm-select"
              >
                <option value="All">Structure: All</option>
                <option value="function">Function</option>
                <option value="linked_list">Linked List</option>
                <option value="binary_tree">Binary Tree</option>
                <option value="stdio">Stdin/Stdout</option>
              </select>

              <select
                aria-label="Sort problems"
                value={problemSort}
                onChange={(e) => setProblemSort(e.target.value as ProblemSort)}
                className="cr-adm-select"
              >
                <option value="newest">Sort: Default</option>
                <option value="rating_desc">Rating: High to Low</option>
                <option value="rating_asc">Rating: Low to High</option>
                <option value="title_asc">Title: A–Z</option>
              </select>
            </div>

            <div className="cr-adm-toolbar-right">
              <span className="cr-adm-count">
                {filteredProblems.length} / {problems.length}
              </span>
              {hasProblemFilters && (
                <button
                  type="button"
                  onClick={resetProblemFilters}
                  className="btn-secondary"
                  style={{ fontSize: '12px', padding: '5px 10px' }}
                >
                  <RotateCcw size={13} strokeWidth={1.5} aria-hidden="true" />
                  Reset
                </button>
              )}
            </div>
          </div>

          {refreshing && problems.length === 0 ? (
            <SkeletonTableRows rows={6} cols={6} />
          ) : problems.length === 0 ? (
            <EmptyState
              icon={<Code size={20} strokeWidth={1.5} />}
              title="No problems authored yet"
              description="Create your first function, Linked List, Binary Tree, or stdio challenge."
              action={
                <button
                  type="button"
                  onClick={() => setEditingProblemId(null)}
                  className="btn-primary"
                >
                  <Plus size={14} strokeWidth={1.5} aria-hidden="true" />
                  New Problem
                </button>
              }
            />
          ) : filteredProblems.length === 0 ? (
            <EmptyState
              icon={<Search size={20} strokeWidth={1.5} />}
              title="No problems match your filters"
              description="Adjust your search query, difficulty, or structure filter to inspect the problem bank."
              action={
                <button
                  type="button"
                  onClick={resetProblemFilters}
                  className="btn-secondary"
                >
                  <RotateCcw size={14} strokeWidth={1.5} aria-hidden="true" />
                  Reset Filters
                </button>
              }
            />
          ) : (
            <div className="cr-table-wrap">
              <table
                className="cr-table cr-adm-table cr-adm-problems-table"
                aria-label="Problems bank management table"
              >
                <thead>
                  <tr>
                    <th scope="col" className="cr-adm-col-hide-sm" style={{ width: '116px' }}>
                      ID
                    </th>
                    <th scope="col">Problem</th>
                    <th scope="col" className="cr-adm-col-hide-sm" style={{ width: '164px' }}>
                      Battle Tier
                    </th>
                    <th scope="col" className="cr-adm-col-hide-md" style={{ width: '146px' }}>
                      Limits
                    </th>
                    <th scope="col" className="cr-adm-col-hide-sm" style={{ width: '110px', textAlign: 'right' }}>
                      Cases
                    </th>
                    <th scope="col" className="cr-adm-col-hide-md" style={{ width: '96px', textAlign: 'right' }}>
                      Created
                    </th>
                    <th scope="col" style={{ width: '132px', textAlign: 'right' }}>
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProblems.map((p) => {
                    const hiddenCnt = p.hiddenTestCasesCount ?? p.hiddenTestCases.length;
                    const tierStyle = getWorkspaceTierStyle(p.problemRating);
                    return (
                      <tr key={p.id}>
                        <td className="cr-adm-col-hide-sm cr-adm-cell-id" title={p.id}>
                          {truncateId(p.id)}
                        </td>

                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                            <button
                              type="button"
                              onClick={() => setEditingProblemId(p.id)}
                              className="cr-adm-title-link"
                            >
                              {p.title}
                            </button>
                            <span className="cr-pl-struct-tag">
                              {formatStructureBadge(p.problemType)}
                            </span>
                            {p.complexityConstraint && (
                              <span
                                className="cr-pl-struct-tag"
                                title="Hybrid judge complexity threshold"
                              >
                                {p.complexityConstraint}
                              </span>
                            )}
                          </div>
                          {p.tags.length > 0 && (
                            <div
                              style={{
                                fontSize: '11.5px',
                                color: 'var(--text-secondary)',
                                marginTop: '2px',
                              }}
                            >
                              {p.tags.join(', ')}
                            </div>
                          )}
                          <div className="cr-adm-mobile-meta cr-mono cr-tabular">
                            <span style={{ color: tierStyle.dotColor, fontWeight: 700 }}>
                              {tierStyle.label} {tierStyle.rating}
                            </span>
                            <span>·</span>
                            <span>{p.timeLimitMs}ms</span>
                            <span>·</span>
                            <span>
                              {p.sampleTestCases.length}S / {hiddenCnt}H
                            </span>
                          </div>
                        </td>

                        <td className="cr-adm-col-hide-sm">
                          <span className={`cr-pl-tier ${tierStyle.toneClass}`}>
                            <span
                              className="cr-pl-tier-dot"
                              style={{ background: tierStyle.dotColor }}
                              aria-hidden="true"
                            />
                            <span>{tierStyle.label}</span>
                            <span className="cr-pl-tier-rating cr-tabular">
                              {tierStyle.rating}
                            </span>
                          </span>
                        </td>

                        <td className="cr-adm-col-hide-md cr-adm-cell-mono">
                          {p.timeLimitMs}ms · {p.memoryLimitMb}MB
                        </td>

                        <td
                          className="cr-adm-col-hide-sm cr-adm-cell-mono"
                          style={{ textAlign: 'right' }}
                          title={`${p.sampleTestCases.length} sample, ${hiddenCnt} hidden test cases`}
                        >
                          <strong style={{ color: 'var(--text-primary)' }}>
                            {p.sampleTestCases.length}
                          </strong>{' '}
                          / {hiddenCnt}
                        </td>

                        <td
                          className="cr-adm-col-hide-md cr-adm-cell-mono"
                          style={{ textAlign: 'right' }}
                        >
                          {formatShortDate(p.createdAt)}
                        </td>

                        <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                          <div style={{ display: 'inline-flex', gap: '6px' }}>
                            <button
                              type="button"
                              aria-label={`Edit ${p.title}`}
                              onClick={() => setEditingProblemId(p.id)}
                              className="btn-secondary"
                              style={{ padding: '4px 10px', fontSize: '12px' }}
                            >
                              <Edit3 size={13} strokeWidth={1.5} aria-hidden="true" />
                              Edit
                            </button>
                            <button
                              type="button"
                              aria-label={`Delete ${p.title}`}
                              onClick={() => {
                                setConfirmError('');
                                setConfirmAction({ kind: 'delete-problem', problem: p });
                              }}
                              className="btn-danger"
                              style={{ padding: '4px 9px', fontSize: '12px' }}
                            >
                              <Trash2 size={13} strokeWidth={1.5} aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* TAB 2: CONTESTS MANAGER */}
      {activeTab === 'contests' && (
        <section
          id="adm-panel-contests"
          role="tabpanel"
          aria-labelledby="adm-tab-contests"
          style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
        >
          <div className="cr-adm-toolbar" role="search" aria-label="Filter contests">
            <div className="cr-adm-toolbar-left">
              <div className="cr-adm-search-wrap">
                <Search
                  size={14}
                  strokeWidth={1.5}
                  color="var(--text-secondary)"
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    left: '11px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    pointerEvents: 'none',
                  }}
                />
                <input
                  id="admin-contest-search"
                  name="adminContestSearch"
                  aria-label="Search contests by title, ID, or PIN"
                  type="text"
                  value={contestSearch}
                  onChange={(e) => setContestSearch(e.target.value)}
                  placeholder="Search title, ID, or access PIN..."
                  className="cr-adm-search-input"
                />
                {contestSearch && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setContestSearch('')}
                    className="cr-adm-search-clear"
                  >
                    <X size={13} strokeWidth={1.5} aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="cr-adm-seg" role="group" aria-label="Filter by contest status">
                {(['ALL', 'LIVE', 'UPCOMING', 'ENDED'] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    aria-pressed={contestStatusFilter === status}
                    onClick={() => setContestStatusFilter(status)}
                    className="cr-adm-seg-btn"
                  >
                    {status === 'ALL'
                      ? 'All'
                      : status === 'LIVE'
                      ? 'Live'
                      : status === 'UPCOMING'
                      ? 'Upcoming'
                      : 'Ended'}
                  </button>
                ))}
              </div>

              <select
                aria-label="Filter by rating mode"
                value={contestRatingFilter}
                onChange={(e) =>
                  setContestRatingFilter(e.target.value as 'ALL' | 'RATED' | 'UNRATED')
                }
                className="cr-adm-select"
              >
                <option value="ALL">Rating: All</option>
                <option value="RATED">Rated Only</option>
                <option value="UNRATED">Unrated Only</option>
              </select>
            </div>

            <div className="cr-adm-toolbar-right">
              <span className="cr-adm-count">
                {filteredContests.length} / {contests.length}
              </span>
              {hasContestFilters && (
                <button
                  type="button"
                  onClick={resetContestFilters}
                  className="btn-secondary"
                  style={{ fontSize: '12px', padding: '5px 10px' }}
                >
                  <RotateCcw size={13} strokeWidth={1.5} aria-hidden="true" />
                  Reset
                </button>
              )}
            </div>
          </div>

          {refreshing && contests.length === 0 ? (
            <SkeletonTableRows rows={6} cols={6} />
          ) : contests.length === 0 ? (
            <EmptyState
              icon={<Trophy size={20} strokeWidth={1.5} />}
              title="No contests created yet"
              description="Configure round timings, penalties, partial marking, Sentinel validation, and attach problems."
              action={
                <button
                  type="button"
                  onClick={() => setEditingContest(null)}
                  className="btn-primary"
                >
                  <Plus size={14} strokeWidth={1.5} aria-hidden="true" />
                  New Contest
                </button>
              }
            />
          ) : filteredContests.length === 0 ? (
            <EmptyState
              icon={<Search size={20} strokeWidth={1.5} />}
              title="No contests match your filters"
              description="Adjust your search query, status filter, or rating filter to inspect all rounds."
              action={
                <button
                  type="button"
                  onClick={resetContestFilters}
                  className="btn-secondary"
                >
                  <RotateCcw size={14} strokeWidth={1.5} aria-hidden="true" />
                  Reset Filters
                </button>
              }
            />
          ) : (
            <div className="cr-table-wrap">
              <table
                className="cr-table cr-adm-table cr-adm-contests-table"
                aria-label="Contests management table"
              >
                <thead>
                  <tr>
                    <th scope="col" className="cr-adm-col-hide-sm" style={{ width: '104px' }}>
                      Status
                    </th>
                    <th scope="col">Contest</th>
                    <th scope="col" className="cr-adm-col-hide-md" style={{ width: '210px' }}>
                      Schedule
                    </th>
                    <th scope="col" className="cr-adm-col-hide-sm" style={{ width: '190px' }}>
                      Rules &amp; Sentinel
                    </th>
                    <th scope="col" className="cr-adm-col-hide-sm" style={{ width: '120px', textAlign: 'right' }}>
                      Roster
                    </th>
                    <th scope="col" style={{ width: '240px', textAlign: 'right' }}>
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredContests.map((c) => {
                    const statusClass =
                      c.status === 'LIVE'
                        ? 'is-live'
                        : c.status === 'UPCOMING'
                        ? 'is-upcoming'
                        : 'is-ended';
                    const joinedCount = c.participantCount ?? c.registeredUserIds.length;
                    return (
                      <tr key={c.id}>
                        <td className="cr-adm-col-hide-sm">
                          <span className={`cr-adm-badge ${statusClass}`}>
                            <span className="cr-adm-dot" aria-hidden="true" />
                            {c.status}
                          </span>
                        </td>

                        <td>
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px',
                              flexWrap: 'wrap',
                            }}
                          >
                            <button
                              type="button"
                              onClick={() => setEditingContest(c)}
                              className="cr-adm-title-link"
                            >
                              {c.title}
                            </button>
                            <span
                              className={`cr-adm-badge ${
                                c.isRated ? 'is-amber' : 'is-neutral'
                              }`}
                            >
                              {c.isRated
                                ? c.ratingsFinalized
                                  ? 'Rated · Finalized'
                                  : 'Rated'
                                : 'Unrated'}
                            </span>
                            {c.isPrivate && (
                              <span className="cr-adm-badge is-info cr-mono cr-tabular">
                                <Lock size={10} strokeWidth={1.5} aria-hidden="true" />
                                {c.accessCode}
                              </span>
                            )}
                          </div>
                          <div
                            className="cr-mono"
                            style={{
                              fontSize: '11px',
                              color: 'var(--text-muted)',
                              marginTop: '2px',
                            }}
                          >
                            {c.id}
                          </div>
                          <div className="cr-adm-mobile-meta cr-mono cr-tabular">
                            <span className={`cr-adm-badge ${statusClass}`}>
                              <span className="cr-adm-dot" aria-hidden="true" />
                              {c.status}
                            </span>
                            <span>{c.durationMinutes}m</span>
                            <span>·</span>
                            <span>{c.problems.length} prob</span>
                            <span>·</span>
                            <span>{joinedCount} joined</span>
                          </div>
                        </td>

                        <td className="cr-adm-col-hide-md">
                          <div className="cr-adm-cell-mono" style={{ color: 'var(--text-primary)' }}>
                            {formatShortSchedule(c.startTime)}
                          </div>
                          <div className="cr-adm-cell-mono" style={{ fontSize: '11px', marginTop: '2px' }}>
                            to {formatShortSchedule(c.endTime)} · {c.durationMinutes}m
                          </div>
                        </td>

                        <td className="cr-adm-col-hide-sm">
                          <div className="cr-adm-cell-mono" style={{ color: 'var(--text-primary)' }}>
                            {c.penaltyMinutes}m pen ·{' '}
                            {c.allowPartialScoring ? 'Partial' : 'Binary'}
                          </div>
                          <div className="cr-adm-cell-mono" style={{ fontSize: '11px', marginTop: '2px' }}>
                            {c.antiCheatStrictness.toUpperCase()} ·{' '}
                            {c.allowPaste ? 'Paste OK' : 'No Paste'} · {c.maxTabSwitchesAllowed}T
                          </div>
                        </td>

                        <td
                          className="cr-adm-col-hide-sm cr-adm-cell-mono"
                          style={{ textAlign: 'right' }}
                        >
                          <div style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                            {joinedCount} joined
                          </div>
                          <div style={{ fontSize: '11px', marginTop: '2px' }}>
                            {c.problems.length} problems
                          </div>
                        </td>

                        <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                          <div style={{ display: 'inline-flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                            {c.status !== 'LIVE' && (
                              <button
                                type="button"
                                aria-label={`Launch ${c.title} live`}
                                disabled={busyContestId === c.id}
                                onClick={() => handleGoLive(c)}
                                className={c.status === 'ENDED' ? 'btn-secondary' : 'btn-success'}
                                style={{ padding: '4px 10px', fontSize: '12px' }}
                              >
                                <Play size={12} strokeWidth={1.5} aria-hidden="true" />
                                Go Live
                              </button>
                            )}

                            {c.status === 'LIVE' && (
                              <button
                                type="button"
                                aria-label={`End ${c.title}`}
                                onClick={() => {
                                  setConfirmError('');
                                  setConfirmAction({ kind: 'end-contest', contest: c });
                                }}
                                className="btn-secondary"
                                style={{ padding: '4px 10px', fontSize: '12px' }}
                              >
                                <Square size={12} strokeWidth={1.5} aria-hidden="true" />
                                End
                              </button>
                            )}

                            {c.isRated && !c.ratingsFinalized && c.status === 'ENDED' && (
                              <button
                                type="button"
                                aria-label={`Finalize ratings for ${c.title}`}
                                onClick={() => {
                                  setConfirmError('');
                                  setConfirmAction({ kind: 'finalize-ratings', contest: c });
                                }}
                                className="btn-primary"
                                style={{ padding: '4px 10px', fontSize: '12px' }}
                              >
                                <Award size={12} strokeWidth={1.5} aria-hidden="true" />
                                Finalize
                              </button>
                            )}

                            <button
                              type="button"
                              aria-label={`Edit ${c.title}`}
                              onClick={() => setEditingContest(c)}
                              className="btn-secondary"
                              style={{ padding: '4px 10px', fontSize: '12px' }}
                            >
                              <Edit3 size={12} strokeWidth={1.5} aria-hidden="true" />
                              Edit
                            </button>

                            <button
                              type="button"
                              aria-label={`Delete ${c.title}`}
                              onClick={() => {
                                setConfirmError('');
                                setConfirmAction({ kind: 'delete-contest', contest: c });
                              }}
                              className="btn-danger"
                              style={{ padding: '4px 9px', fontSize: '12px' }}
                            >
                              <Trash2 size={12} strokeWidth={1.5} aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Accessible Confirmation Modal */}
      {confirmAction && (
        <div
          className="cr-modal-overlay"
          onMouseDown={(e) => {
            confirmBackdropDown.current = e.target === e.currentTarget;
          }}
          onClick={(e) => {
            if (confirmBackdropDown.current && e.target === e.currentTarget) {
              closeConfirmModal();
            }
            confirmBackdropDown.current = false;
          }}
        >
          <div
            ref={confirmModalRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="adm-confirm-title"
            aria-describedby="adm-confirm-desc"
            className="cr-modal-dialog"
            style={{ maxWidth: '470px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="cr-rk-modal-head">
              <div>
                <h2
                  id="adm-confirm-title"
                  style={{
                    margin: 0,
                    fontSize: '16px',
                    fontWeight: 700,
                    color: 'var(--text-primary)',
                  }}
                >
                  {confirmAction.kind === 'delete-problem'
                    ? 'Delete Problem'
                    : confirmAction.kind === 'delete-contest'
                    ? 'Delete Contest'
                    : confirmAction.kind === 'end-contest'
                    ? 'End Live Contest'
                    : 'Finalize Contest Ratings'}
                </h2>
                <p id="adm-confirm-desc" style={{ margin: '3px 0 0', fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                  {confirmAction.kind === 'delete-problem'
                    ? 'This permanently removes the problem and its sample/hidden test cases.'
                    : confirmAction.kind === 'delete-contest'
                    ? 'This permanently deletes the contest room and its problem assignments.'
                    : confirmAction.kind === 'end-contest'
                    ? 'Stops active submissions immediately and transitions the contest to ENDED.'
                    : 'Runs Elo-MMR rating updates for all rated participants and locks ratings.'}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close confirmation dialog"
                onClick={closeConfirmModal}
                disabled={confirmBusy}
                className="cr-modal-close"
              >
                <X size={16} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>

            <div className="cr-rk-modal-body" style={{ gap: '12px' }}>
              {confirmError && <InlineNotice variant="error">{confirmError}</InlineNotice>}

              <div className="cr-own-confirm-summary">
                <div className="cr-own-confirm-row">
                  <span className="cr-own-confirm-key">Target</span>
                  <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                    {confirmAction.kind === 'delete-problem'
                      ? confirmAction.problem.title
                      : confirmAction.contest.title}
                  </span>
                </div>
                <div className="cr-own-confirm-row">
                  <span className="cr-own-confirm-key">Identifier</span>
                  <span className="cr-mono" style={{ color: 'var(--text-secondary)' }}>
                    {confirmAction.kind === 'delete-problem'
                      ? confirmAction.problem.id
                      : confirmAction.contest.id}
                  </span>
                </div>
                <div className="cr-own-confirm-row">
                  <span className="cr-own-confirm-key">Scope</span>
                  <span className="cr-mono cr-tabular" style={{ color: 'var(--text-secondary)' }}>
                    {confirmAction.kind === 'delete-problem'
                      ? `${confirmAction.problem.sampleTestCases.length} sample · ${
                          confirmAction.problem.hiddenTestCasesCount ??
                          confirmAction.problem.hiddenTestCases.length
                        } hidden cases`
                      : `${confirmAction.contest.problems.length} problems · ${
                          confirmAction.contest.participantCount ??
                          confirmAction.contest.registeredUserIds.length
                        } participants`}
                  </span>
                </div>
              </div>

              {(confirmAction.kind === 'delete-problem' ||
                confirmAction.kind === 'delete-contest') && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontSize: '12px',
                    color: 'var(--verdict-wa)',
                  }}
                >
                  <AlertTriangle size={14} strokeWidth={1.5} aria-hidden="true" />
                  <span>This action cannot be undone and will be recorded in the audit log.</span>
                </div>
              )}
            </div>

            <div className="cr-sn-modal-foot">
              <button
                ref={confirmCancelRef}
                type="button"
                onClick={closeConfirmModal}
                disabled={confirmBusy}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={executeConfirmAction}
                disabled={confirmBusy}
                className={
                  confirmAction.kind === 'finalize-ratings' ? 'btn-primary' : 'btn-danger'
                }
              >
                {confirmBusy
                  ? 'Working...'
                  : confirmAction.kind === 'delete-problem'
                  ? 'Confirm Delete Problem'
                  : confirmAction.kind === 'delete-contest'
                  ? 'Confirm Delete Contest'
                  : confirmAction.kind === 'end-contest'
                  ? 'Confirm End Contest'
                  : 'Confirm Finalize Ratings'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

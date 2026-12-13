import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  Check,
  CheckCircle2,
  Circle,
  CircleDot,
  Copy,
  FolderPlus,
  Layers,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Search,
  StickyNote,
  Trash2,
  X,
} from 'lucide-react';
import { useCodeRoyale } from '../context/CodeRoyaleContext';
import { api } from '../services/api';
import { Difficulty, Problem, ProblemNoteSummary } from '../types';
import {
  getWorkspaceDifficultyStyle,
  getWorkspaceTierStyle,
} from '../utils/workspaceSemantics';
import { MarkdownRenderer } from './MarkdownRenderer';
import { EmptyState } from './ui/EmptyState';
import { InlineNotice } from './ui/InlineNotice';
import { Skeleton } from './ui/Skeleton';
import { useDialogFocusTrap } from './warfare/warfareUtils';

interface ProblemListsPageProps {
  onSelectProblem: (problem: Problem) => void;
}

interface DisplayList {
  id: string;
  name: string;
  description: string;
  problemIds: string[];
  isOfficial: boolean;
  updatedAt?: string;
}

interface ListStats {
  total: number;
  solved: number;
  pct: number;
  easyTotal: number;
  easySolved: number;
  medTotal: number;
  medSolved: number;
  hardTotal: number;
  hardSolved: number;
}

const LEGACY_DUPLICATE_IDS = new Set([
  'prob-1',
  'prob-2',
  'prob-3',
  'prob-4',
  'prob-5',
  'prob-6',
  'prob-7',
  'prob-8',
]);

const LEGACY_DUPLICATE_TITLES = new Set([
  '1. Two Sum',
  '20. Valid Parentheses',
  '42. Trapping Rain Water',
  '94. Binary Tree Inorder Traversal',
  '206. Reverse Linked List',
  '322. Coin Change',
  '11. Container With Most Water',
  '3. Longest Substring Without Repeating Characters',
]);

function isLegacyDuplicateProblem(p: Problem): boolean {
  return LEGACY_DUPLICATE_IDS.has(p.id) || LEGACY_DUPLICATE_TITLES.has(p.title.trim());
}

function compareCampaignOrder(a: Problem, b: Problem): number {
  const rankA = a.campaignOrderRank ?? 999999;
  const rankB = b.campaignOrderRank ?? 999999;
  if (rankA !== rankB) return rankA - rankB;
  const ratingA = a.problemRating ?? 1000;
  const ratingB = b.problemRating ?? 1000;
  if (ratingA !== ratingB) return ratingA - ratingB;
  return a.title.localeCompare(b.title);
}

const DP_GREEDY_GRAPH_CORE_RE =
  /dynamic programming|\bdp\b|tree dp|graph|greedy|shortest path|topological|bellman-ford|dijkstra/i;
const TRAVERSAL_ONLY_RE = /\b(?:dfs|bfs)\b/i;
const TRAVERSAL_ALLOWED_CONTEXT_RE =
  /graph|dynamic programming|\bdp\b|tree dp|greedy|bellman-ford|dijkstra/i;

function matchesDpGreedyGraphs(p: Problem): boolean {
  if (p.tags.some((t) => DP_GREEDY_GRAPH_CORE_RE.test(t))) return true;
  const hasTraversal = p.tags.some((t) => TRAVERSAL_ONLY_RE.test(t));
  return hasTraversal && p.tags.some((t) => TRAVERSAL_ALLOWED_CONTEXT_RE.test(t));
}

function buildCuratedLists(problems: Problem[]): DisplayList[] {
  const curatedPool = problems
    .filter((p) => !isLegacyDuplicateProblem(p))
    .sort(compareCampaignOrder);

  const defs: Array<{
    id: string;
    name: string;
    description: string;
    match: (p: Problem) => boolean;
  }> = [
    {
      id: 'curated-foundations',
      name: 'Arena Foundations',
      description: 'Core warm-up problems to lock in speed, input parsing, and clean edge-case checks.',
      match: (p) => p.difficulty === 'Easy',
    },
    {
      id: 'curated-interview',
      name: 'Core Interview Track',
      description: 'High-frequency medium problems covering arrays, hashing, sliding windows, and recursion.',
      match: (p) => p.difficulty === 'Medium',
    },
    {
      id: 'curated-apex',
      name: 'Apex Mastery',
      description: 'High-rating hard challenges built for algorithmic optimization under tight time limits.',
      match: (p) => p.difficulty === 'Hard',
    },
    {
      id: 'curated-structures',
      name: 'Linked Lists & Trees',
      description: 'Pointer manipulation, structural invariants, and recursive tree traversals.',
      match: (p) =>
        p.problemType === 'linked_list' ||
        p.problemType === 'binary_tree' ||
        p.tags.some((t) => /tree|linked list|bst|graph/i.test(t)),
    },
    {
      id: 'curated-dp-algo',
      name: 'DP, Greedy & Graphs',
      description: 'State transitions, greedy proofs, shortest paths, and topological ordering.',
      match: matchesDpGreedyGraphs,
    },
  ];

  return defs
    .map((d) => ({
      id: d.id,
      name: d.name,
      description: d.description,
      problemIds: curatedPool.filter(d.match).map((p) => p.id),
      isOfficial: true,
    }))
    .filter((d) => d.problemIds.length > 0);
}

function computeListStats(
  problemIds: string[],
  problemMap: Map<string, Problem>,
  solvedSet: Set<string>
): ListStats {
  let total = 0;
  let solved = 0;
  let easyTotal = 0;
  let easySolved = 0;
  let medTotal = 0;
  let medSolved = 0;
  let hardTotal = 0;
  let hardSolved = 0;

  for (const pid of problemIds) {
    const p = problemMap.get(pid);
    if (!p) continue;
    total++;
    const isSolved = solvedSet.has(pid);
    if (isSolved) solved++;
    if (p.difficulty === 'Easy') {
      easyTotal++;
      if (isSolved) easySolved++;
    } else if (p.difficulty === 'Medium') {
      medTotal++;
      if (isSolved) medSolved++;
    } else {
      hardTotal++;
      if (isSolved) hardSolved++;
    }
  }

  return {
    total,
    solved,
    pct: total > 0 ? Math.round((solved / total) * 100) : 0,
    easyTotal,
    easySolved,
    medTotal,
    medSolved,
    hardTotal,
    hardSolved,
  };
}

export const ProblemListsPage: React.FC<ProblemListsPageProps> = ({ onSelectProblem }) => {
  const {
    problems,
    submissions,
    currentUser,
    problemLists,
    refreshProblemLists,
    createProblemList,
    deleteProblemList,
    toggleProblemInList,
  } = useCodeRoyale();

  const [tab, setTab] = useState<'lists' | 'notes'>('lists');
  const [selectedListId, setSelectedListId] = useState<string | null>(null);

  // Create List Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newListName, setNewListName] = useState('');
  const [newListDesc, setNewListDesc] = useState('');
  const [creatingList, setCreatingList] = useState(false);

  // Inline Edit Custom List
  const [editingListId, setEditingListId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  // Inline 2-step Delete & Clone busy state
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [cloningId, setCloningId] = useState<string | null>(null);
  const [actionFeedback, setActionFeedback] = useState<{
    variant: 'info' | 'success' | 'error';
    message: string;
  } | null>(null);
  const [createError, setCreateError] = useState<string | null>(null);

  // Checklist Quick Filters
  const [detailSearch, setDetailSearch] = useState('');
  const [detailStatus, setDetailStatus] = useState<'All' | 'Solved' | 'Unsolved'>('All');
  const [detailDifficulty, setDetailDifficulty] = useState<'All' | Difficulty>('All');

  // Add Problems Modal
  const [showAddProblemsModal, setShowAddProblemsModal] = useState(false);
  const [pickerSearch, setPickerSearch] = useState('');
  const [pickerDifficulty, setPickerDifficulty] = useState<'All' | Difficulty>('All');

  // Revision Notes State
  const [notes, setNotes] = useState<ProblemNoteSummary[]>([]);
  const [notesLoaded, setNotesLoaded] = useState(false);
  const [notesError, setNotesError] = useState<string | null>(null);
  const [notesSearch, setNotesSearch] = useState('');
  const [expandedNoteId, setExpandedNoteId] = useState<string | null>(null);

  const createModalRef = useRef<HTMLDivElement | null>(null);
  const addModalRef = useRef<HTMLDivElement | null>(null);
  const createNameInputRef = useRef<HTMLInputElement | null>(null);
  const pickerSearchInputRef = useRef<HTMLInputElement | null>(null);
  const createBackdropMouseDown = useRef(false);
  const addBackdropMouseDown = useRef(false);

  const closeCreateModal = useCallback(() => {
    setShowCreateModal(false);
    setNewListName('');
    setNewListDesc('');
    setCreateError(null);
  }, []);

  const closeAddModal = useCallback(() => {
    setShowAddProblemsModal(false);
    setPickerSearch('');
    setPickerDifficulty('All');
  }, []);

  useDialogFocusTrap(showCreateModal, createModalRef, closeCreateModal, createNameInputRef);
  useDialogFocusTrap(showAddProblemsModal, addModalRef, closeAddModal, pickerSearchInputRef);

  useEffect(() => {
    if (tab !== 'notes' || notesLoaded) return;
    let cancelled = false;
    api
      .getAllNotes()
      .then((res) => {
        if (!cancelled) {
          setNotes(res.notes);
          setNotesError(null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setNotes([]);
          setNotesError('Could not load revision notes. Check your connection and try again.');
        }
      })
      .finally(() => {
        if (!cancelled) setNotesLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, [tab, notesLoaded]);

  const problemMap = useMemo(() => {
    const map = new Map<string, Problem>();
    for (const p of problems) map.set(p.id, p);
    return map;
  }, [problems]);

  const solvedSet = useMemo(() => {
    const set = new Set<string>();
    for (const s of submissions) {
      if (s.userId === currentUser.id && s.verdict === 'ACCEPTED') {
        set.add(s.problemId);
      }
    }
    return set;
  }, [submissions, currentUser.id]);

  const attemptedSet = useMemo(() => {
    const set = new Set<string>();
    for (const s of submissions) {
      if (s.userId === currentUser.id && !solvedSet.has(s.problemId)) {
        set.add(s.problemId);
      }
    }
    return set;
  }, [submissions, currentUser.id, solvedSet]);

  const curatedLists = useMemo(() => buildCuratedLists(problems), [problems]);

  const customLists: DisplayList[] = useMemo(
    () =>
      problemLists.map((l) => ({
        id: l.id,
        name: l.name,
        description: l.description,
        problemIds: l.problemIds,
        isOfficial: false,
        updatedAt: l.updatedAt,
      })),
    [problemLists]
  );

  const allLists = useMemo(
    () => [...curatedLists, ...customLists],
    [curatedLists, customLists]
  );

  const activeList = useMemo(() => {
    if (selectedListId) {
      const match = allLists.find((l) => l.id === selectedListId);
      if (match) return match;
    }
    return curatedLists[0] ?? customLists[0] ?? null;
  }, [selectedListId, allLists, curatedLists, customLists]);

  const activeProblems = useMemo(() => {
    if (!activeList) return [];
    return activeList.problemIds
      .map((pid) => problemMap.get(pid))
      .filter((p): p is Problem => Boolean(p));
  }, [activeList, problemMap]);

  const activeStats = useMemo(
    () => computeListStats(activeList?.problemIds ?? [], problemMap, solvedSet),
    [activeList, problemMap, solvedSet]
  );

  const filteredActiveProblems = useMemo(() => {
    const q = detailSearch.trim().toLowerCase();
    return activeProblems.filter((p) => {
      if (q) {
        const matchesQuery =
          p.title.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q));
        if (!matchesQuery) return false;
      }
      if (detailDifficulty !== 'All' && p.difficulty !== detailDifficulty) return false;
      if (detailStatus === 'Solved' && !solvedSet.has(p.id)) return false;
      if (detailStatus === 'Unsolved' && solvedSet.has(p.id)) return false;
      return true;
    });
  }, [activeProblems, detailSearch, detailDifficulty, detailStatus, solvedSet]);

  const hasDetailFilters =
    detailSearch.trim() !== '' || detailStatus !== 'All' || detailDifficulty !== 'All';

  const resetDetailFilters = () => {
    setDetailSearch('');
    setDetailStatus('All');
    setDetailDifficulty('All');
  };

  const selectList = (id: string) => {
    setSelectedListId(id);
    setEditingListId(null);
    setConfirmDeleteId(null);
    setActionFeedback(null);
    resetDetailFilters();
  };

  const handleCreateList = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newListName.trim() || creatingList) return;
    setCreatingList(true);
    setCreateError(null);
    try {
      const created = await createProblemList(newListName.trim(), newListDesc.trim());
      closeCreateModal();
      setTab('lists');
      selectList(created.id);
    } catch {
      setCreateError('Could not create custom list. Please try again.');
    } finally {
      setCreatingList(false);
    }
  };

  const startEditing = (list: DisplayList) => {
    setEditingListId(list.id);
    setEditName(list.name);
    setEditDesc(list.description);
    setConfirmDeleteId(null);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingListId || !editName.trim() || savingEdit) return;
    setSavingEdit(true);
    try {
      await api.updateProblemList(editingListId, {
        name: editName.trim(),
        description: editDesc.trim(),
      });
      await refreshProblemLists();
      setEditingListId(null);
      setActionFeedback({ variant: 'success', message: 'List updated.' });
    } catch {
      setActionFeedback({ variant: 'error', message: 'Could not save list changes.' });
    } finally {
      setSavingEdit(false);
    }
  };

  const handleCloneList = async (list: DisplayList) => {
    if (cloningId) return;
    setCloningId(list.id);
    setActionFeedback(null);
    try {
      const existingNames = new Set(problemLists.map((l) => l.name));
      let candidateName = `${list.name} (Copy)`;
      let suffix = 2;
      while (existingNames.has(candidateName)) {
        candidateName = `${list.name} (Copy ${suffix})`;
        suffix++;
      }
      const created = await createProblemList(candidateName, list.description);
      for (const pid of list.problemIds) {
        await api.addProblemToList(created.id, pid);
      }
      await refreshProblemLists();
      selectList(created.id);
      setActionFeedback({ variant: 'success', message: `Cloned into "${candidateName}".` });
    } catch {
      setActionFeedback({ variant: 'error', message: 'Could not clone list.' });
    } finally {
      setCloningId(null);
    }
  };

  const handleConfirmDelete = async (listId: string) => {
    if (deletingId) return;
    setDeletingId(listId);
    setActionFeedback(null);
    try {
      await deleteProblemList(listId);
      setConfirmDeleteId(null);
      if (selectedListId === listId) {
        setSelectedListId(null);
      }
      setActionFeedback({ variant: 'info', message: 'List deleted.' });
    } catch {
      setActionFeedback({ variant: 'error', message: 'Could not delete list.' });
    } finally {
      setDeletingId(null);
    }
  };

  const pickerFiltered = useMemo(() => {
    const q = pickerSearch.trim().toLowerCase();
    return problems
      .filter((p) => {
        if (isLegacyDuplicateProblem(p)) return false;
        if (pickerDifficulty !== 'All' && p.difficulty !== pickerDifficulty) return false;
        if (!q) return true;
        return (
          p.title.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q)) ||
          (p.campaignSectorCode && p.campaignSectorCode.toLowerCase().includes(q))
        );
      })
      .sort(compareCampaignOrder);
  }, [problems, pickerSearch, pickerDifficulty]);

  const filteredNotes = useMemo(() => {
    const q = notesSearch.trim().toLowerCase();
    if (!q) return notes;
    return notes.filter(
      (n) =>
        n.problemTitle.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q)
    );
  }, [notes, notesSearch]);

  const nextUnsolvedProblem = useMemo(() => {
    if (activeProblems.length === 0) return null;
    return activeProblems.find((p) => !solvedSet.has(p.id)) ?? activeProblems[0];
  }, [activeProblems, solvedSet]);

  const renderSidebarItem = (list: DisplayList) => {
    const isActive = activeList?.id === list.id;
    const stats = computeListStats(list.problemIds, problemMap, solvedSet);
    const isComplete = stats.total > 0 && stats.solved === stats.total;

    return (
      <button
        type="button"
        key={list.id}
        onClick={() => selectList(list.id)}
        aria-current={isActive ? 'true' : undefined}
        className={`cr-ls-item${isActive ? ' is-active' : ''}`}
      >
        <div className="cr-ls-item-top">
          <span className="cr-ls-item-name">
            {isActive && <span className="cr-ls-active-dot" aria-hidden="true" />}
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{list.name}</span>
          </span>
          <span className="cr-ls-item-ratio cr-tabular">
            {stats.solved}/{stats.total}
          </span>
        </div>

        <div
          role="progressbar"
          aria-label={`${list.name} progress`}
          aria-valuenow={stats.solved}
          aria-valuemin={0}
          aria-valuemax={Math.max(1, stats.total)}
          className="cr-ls-progress-track"
        >
          <div
            className={`cr-ls-progress-fill${isComplete ? ' is-complete' : ''}`}
            style={{ width: `${stats.pct}%` }}
          />
        </div>

        <div className="cr-ls-diff-strip">
          {stats.easyTotal > 0 && (
            <span className="cr-ls-diff-easy">
              E {stats.easySolved}/{stats.easyTotal}
            </span>
          )}
          {stats.medTotal > 0 && (
            <span className="cr-ls-diff-med">
              M {stats.medSolved}/{stats.medTotal}
            </span>
          )}
          {stats.hardTotal > 0 && (
            <span className="cr-ls-diff-hard">
              H {stats.hardSolved}/{stats.hardTotal}
            </span>
          )}
          {stats.total === 0 && (
            <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Empty list</span>
          )}
        </div>
      </button>
    );
  };

  return (
    <div className="cr-container cr-ls-page">
      {/* Header */}
      <div className="cr-ls-header">
        <div>
          <h1 className="cr-page-title" style={{ textWrap: 'balance' }}>
            Practice Lists &amp; Notes
          </h1>
          <p className="cr-page-subtitle">
            Curated tracks and custom training checklists paired with per-problem revision notes.
          </p>
        </div>

        <div className="cr-ls-header-actions">
          <div className="cr-ls-tabs" role="tablist" aria-label="Lists and notes views">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'lists'}
              onClick={() => setTab('lists')}
              className="cr-ls-tab"
            >
              <Bookmark size={14} strokeWidth={1.5} aria-hidden="true" />
              Lists (<span className="cr-tabular">{allLists.length}</span>)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'notes'}
              onClick={() => setTab('notes')}
              className="cr-ls-tab"
            >
              <StickyNote size={14} strokeWidth={1.5} aria-hidden="true" />
              Revision Notes
              {notesLoaded && (
                <>
                  {' '}
                  (<span className="cr-tabular">{notes.length}</span>)
                </>
              )}
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="btn-primary"
          >
            <Plus size={15} strokeWidth={1.5} aria-hidden="true" />
            New List
          </button>
        </div>
      </div>

      {tab === 'lists' ? (
        allLists.length === 0 ? (
          <EmptyState
            icon={<FolderPlus size={20} strokeWidth={1.5} />}
            title="No Practice Lists Available"
            description="Create a custom problem list to organize problems by topic or interview prep target."
            action={
              <button
                type="button"
                onClick={() => setShowCreateModal(true)}
                className="btn-primary"
              >
                <Plus size={15} strokeWidth={1.5} aria-hidden="true" />
                Create Your First List
              </button>
            }
          />
        ) : (
          <div className="cr-ls-layout">
            {/* Sidebar Rail: Official / Curated separated from Custom */}
            <aside className="cr-ls-rail" aria-label="Problem lists directory">
              <div className="cr-ls-section-head">
                <span>Official Tracks</span>
                <span className="cr-mono cr-tabular">{curatedLists.length}</span>
              </div>
              {curatedLists.length > 0 ? (
                curatedLists.map(renderSidebarItem)
              ) : (
                <div className="cr-ls-rail-empty">No curated tracks available yet.</div>
              )}

              <div className="cr-ls-section-head is-divided">
                <span>
                  My Custom Lists (<span className="cr-tabular">{customLists.length}</span>)
                </span>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(true)}
                  className="cr-ls-section-action"
                >
                  <Plus size={12} strokeWidth={1.5} aria-hidden="true" />
                  New
                </button>
              </div>
              {customLists.length > 0 ? (
                customLists.map(renderSidebarItem)
              ) : (
                <div className="cr-ls-rail-empty">
                  No custom lists yet. Create one or clone any Official Track to customize it.
                </div>
              )}
            </aside>

            {/* List Detail Panel */}
            {activeList && (
              <section className="cr-ls-detail" aria-label={`${activeList.name} checklist`}>
                <div className="cr-ls-detail-head">
                  {editingListId === activeList.id ? (
                    <form onSubmit={handleSaveEdit} className="cr-ls-edit-form">
                      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                        <input
                          id="edit-list-name"
                          name="editListName"
                          type="text"
                          aria-label="Edit list name"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          placeholder="List name"
                          required
                          style={{ flex: '1 1 200px', minWidth: 0, height: '36px' }}
                        />
                        <input
                          id="edit-list-desc"
                          name="editListDescription"
                          type="text"
                          aria-label="Edit list description"
                          value={editDesc}
                          onChange={(e) => setEditDesc(e.target.value)}
                          placeholder="Description (optional)"
                          style={{ flex: '1.6 1 240px', minWidth: 0, height: '36px' }}
                        />
                      </div>
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        <button type="submit" disabled={savingEdit} className="btn-primary" style={{ padding: '6px 12px', fontSize: '12px' }}>
                          {savingEdit ? 'Saving...' : 'Save Changes'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingListId(null)}
                          className="btn-secondary"
                          style={{ padding: '6px 12px', fontSize: '12px' }}
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <div style={{ minWidth: 0, flex: '1 1 280px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '4px' }}>
                          <span className={`cr-ls-badge${activeList.isOfficial ? ' is-official' : ''}`}>
                            <Layers size={11} strokeWidth={1.5} aria-hidden="true" />
                            {activeList.isOfficial ? 'Official Track' : 'Custom List'}
                          </span>
                        </div>
                        <h2
                          style={{
                            margin: 0,
                            fontSize: '18px',
                            fontWeight: 700,
                            letterSpacing: '-0.015em',
                            color: 'var(--text-primary)',
                            textWrap: 'balance',
                          }}
                        >
                          {activeList.name}
                        </h2>
                        <p className="cr-tabular" style={{ margin: '4px 0 0', fontSize: '12.5px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                          {activeList.description || `${activeProblems.length} problem(s) in this list.`}
                        </p>
                      </div>

                      <div className="cr-ls-actions">
                        {nextUnsolvedProblem && (
                          <button
                            type="button"
                            onClick={() => onSelectProblem(nextUnsolvedProblem)}
                            className="btn-primary"
                            style={{ fontSize: '12.5px', padding: '7px 12px' }}
                          >
                            <Play size={13} strokeWidth={1.5} aria-hidden="true" />
                            {activeStats.solved < activeStats.total ? 'Solve Next' : 'Open First'}
                          </button>
                        )}

                        {!activeList.isOfficial && (
                          <button
                            type="button"
                            onClick={() => setShowAddProblemsModal(true)}
                            className="btn-secondary"
                            style={{ fontSize: '12.5px', padding: '7px 12px' }}
                          >
                            <Plus size={14} strokeWidth={1.5} color="var(--accent-amber)" aria-hidden="true" />
                            Add Problems
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleCloneList(activeList)}
                          disabled={cloningId === activeList.id}
                          className="btn-secondary"
                          style={{ fontSize: '12.5px', padding: '7px 11px' }}
                        >
                          <Copy size={13} strokeWidth={1.5} aria-hidden="true" />
                          {cloningId === activeList.id
                            ? 'Cloning...'
                            : activeList.isOfficial
                              ? 'Clone to My Lists'
                              : 'Clone'}
                        </button>

                        {!activeList.isOfficial && (
                          <>
                            <button
                              type="button"
                              onClick={() => startEditing(activeList)}
                              className="btn-secondary"
                              style={{ fontSize: '12.5px', padding: '7px 11px' }}
                            >
                              <Pencil size={13} strokeWidth={1.5} aria-hidden="true" />
                              Edit
                            </button>

                            {confirmDeleteId === activeList.id ? (
                              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                <button
                                  type="button"
                                  disabled={deletingId === activeList.id}
                                  onClick={() => handleConfirmDelete(activeList.id)}
                                  className="btn-danger"
                                  style={{ fontSize: '12px', padding: '7px 11px' }}
                                >
                                  {deletingId === activeList.id ? 'Deleting...' : 'Confirm Delete'}
                                </button>
                                <button
                                  type="button"
                                  disabled={deletingId === activeList.id}
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="btn-secondary"
                                  style={{ fontSize: '12px', padding: '7px 10px' }}
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(activeList.id)}
                                className="btn-secondary"
                                style={{ fontSize: '12.5px', padding: '7px 10px' }}
                                aria-label={`Delete list ${activeList.name}`}
                              >
                                <Trash2 size={13} strokeWidth={1.5} aria-hidden="true" />
                                Delete
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </>
                  )}
                </div>

                {actionFeedback && (
                  <div style={{ padding: '10px 20px 0' }}>
                    <InlineNotice
                      variant={actionFeedback.variant}
                      onDismiss={() => setActionFeedback(null)}
                    >
                      {actionFeedback.message}
                    </InlineNotice>
                  </div>
                )}

                {/* Progress & Difficulty Breakdown Strip */}
                <div className="cr-ls-telemetry">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: '1 1 240px', minWidth: 0 }}>
                    <span className="cr-mono cr-tabular" style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>
                      {activeStats.solved}/{activeStats.total} solved ({activeStats.pct}%)
                    </span>
                    <div
                      role="progressbar"
                      aria-label="Active list completion"
                      aria-valuenow={activeStats.solved}
                      aria-valuemin={0}
                      aria-valuemax={Math.max(1, activeStats.total)}
                      className="cr-ls-progress-track"
                      style={{ maxWidth: '200px' }}
                    >
                      <div
                        className={`cr-ls-progress-fill${
                          activeStats.total > 0 && activeStats.solved === activeStats.total ? ' is-complete' : ''
                        }`}
                        style={{ width: `${activeStats.pct}%` }}
                      />
                    </div>
                  </div>

                  <div className="cr-ls-diff-strip cr-tabular">
                    <span className="cr-ls-diff-easy">
                      Easy {activeStats.easySolved}/{activeStats.easyTotal}
                    </span>
                    <span className="cr-ls-diff-med">
                      Medium {activeStats.medSolved}/{activeStats.medTotal}
                    </span>
                    <span className="cr-ls-diff-hard">
                      Hard {activeStats.hardSolved}/{activeStats.hardTotal}
                    </span>
                  </div>
                </div>

                {/* Quick Search + Status + Difficulty Filter Bar */}
                {activeProblems.length > 0 && (
                  <div className="cr-ls-filterbar">
                    <div className="cr-ls-search-wrap cr-rk-search-wrap">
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
                        id="list-detail-search"
                        name="listDetailSearch"
                        type="text"
                        aria-label="Filter problems in this list"
                        placeholder="Filter by title or topic..."
                        value={detailSearch}
                        onChange={(e) => setDetailSearch(e.target.value)}
                        className="cr-rk-search-input"
                      />
                      {detailSearch && (
                        <button
                          type="button"
                          aria-label="Clear list search"
                          onClick={() => setDetailSearch('')}
                          className="cr-rk-search-clear"
                        >
                          <X size={13} strokeWidth={1.5} aria-hidden="true" />
                        </button>
                      )}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <div className="cr-rk-seg" role="group" aria-label="Filter by solve status">
                        {(['All', 'Solved', 'Unsolved'] as const).map((s) => (
                          <button
                            type="button"
                            key={s}
                            aria-pressed={detailStatus === s}
                            onClick={() => setDetailStatus(s)}
                            className="cr-rk-seg-btn"
                          >
                            {s}
                          </button>
                        ))}
                      </div>

                      <div className="cr-rk-seg" role="group" aria-label="Filter by difficulty">
                        {(['All', 'Easy', 'Medium', 'Hard'] as const).map((d) => (
                          <button
                            type="button"
                            key={d}
                            aria-pressed={detailDifficulty === d}
                            onClick={() => setDetailDifficulty(d)}
                            className="cr-rk-seg-btn"
                          >
                            {d}
                          </button>
                        ))}
                      </div>

                      {hasDetailFilters && (
                        <button
                          type="button"
                          onClick={resetDetailFilters}
                          className="btn-secondary"
                          style={{ fontSize: '12px', padding: '5px 10px' }}
                        >
                          <RotateCcw size={12} strokeWidth={1.5} aria-hidden="true" />
                          Reset
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* High-Density Problem Checklist Table */}
                {activeProblems.length === 0 ? (
                  <EmptyState
                    flush
                    icon={<Bookmark size={18} strokeWidth={1.5} />}
                    title="This list has no problems yet"
                    description="Add problems from the Arsenal catalog or bookmark problems directly from the problemset."
                    action={
                      !activeList.isOfficial ? (
                        <button
                          type="button"
                          onClick={() => setShowAddProblemsModal(true)}
                          className="btn-primary"
                        >
                          <Plus size={14} strokeWidth={1.5} aria-hidden="true" />
                          Add Problems
                        </button>
                      ) : undefined
                    }
                  />
                ) : filteredActiveProblems.length === 0 ? (
                  <EmptyState
                    flush
                    icon={<Search size={18} strokeWidth={1.5} />}
                    title="No matching problems in this list"
                    description="Clear your search text or reset the status/difficulty filters."
                    action={
                      <button type="button" onClick={resetDetailFilters} className="btn-secondary">
                        <RotateCcw size={13} strokeWidth={1.5} aria-hidden="true" />
                        Reset Filters
                      </button>
                    }
                  />
                ) : (
                  <div className="cr-table-wrap-flush">
                    <table className="cr-table cr-pl-table cr-ls-table" aria-label={`${activeList.name} problems`}>
                      <thead>
                        <tr>
                          <th scope="col" style={{ width: '38px', textAlign: 'center' }}>
                            <span className="cr-sr-only">Status</span>
                          </th>
                          <th scope="col" className="cr-ls-col-num" style={{ width: '48px', textAlign: 'right' }}>
                            #
                          </th>
                          <th scope="col">Problem</th>
                          <th scope="col" className="cr-ls-col-diff" style={{ width: '88px' }}>
                            Difficulty
                          </th>
                          <th scope="col" className="cr-ls-col-tier" style={{ width: '160px' }}>
                            Tier
                          </th>
                          <th scope="col" style={{ width: activeList.isOfficial ? '86px' : '120px', textAlign: 'right' }}>
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredActiveProblems.map((prob, idx) => {
                          const isSolved = solvedSet.has(prob.id);
                          const isAttempted = attemptedSet.has(prob.id);
                          const diffStyle = getWorkspaceDifficultyStyle(prob.difficulty);
                          const tierStyle = getWorkspaceTierStyle(prob.problemRating);

                          return (
                            <tr
                              key={prob.id}
                              className="cr-row-hover"
                              onClick={() => onSelectProblem(prob)}
                            >
                              <td style={{ textAlign: 'center' }}>
                                {isSolved ? (
                                  <span title="Solved" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <CheckCircle2 size={15} strokeWidth={1.5} color="var(--verdict-ac)" aria-hidden="true" />
                                    <span className="cr-sr-only">Solved</span>
                                  </span>
                                ) : isAttempted ? (
                                  <span title="Attempted" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <CircleDot size={15} strokeWidth={1.5} color="var(--accent-amber)" aria-hidden="true" />
                                    <span className="cr-sr-only">Attempted</span>
                                  </span>
                                ) : (
                                  <span title="Unsolved" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Circle size={14} strokeWidth={1.5} color="var(--icon-unsolved)" aria-hidden="true" />
                                    <span className="cr-sr-only">Unsolved</span>
                                  </span>
                                )}
                              </td>

                              <td
                                className="cr-ls-col-num cr-mono cr-tabular"
                                style={{ textAlign: 'right', fontSize: '12px', color: 'var(--text-secondary)' }}
                              >
                                {String(idx + 1).padStart(2, '0')}
                              </td>

                              <td style={{ maxWidth: 0 }}>
                                <div className="cr-pl-title-cell">
                                  {activeList.isOfficial && prob.campaignSectorCode && (
                                    <span className="cr-pl-struct-tag cr-mono cr-tabular">
                                      {prob.campaignSectorCode}
                                    </span>
                                  )}
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onSelectProblem(prob);
                                    }}
                                    className="cr-pl-title-btn"
                                  >
                                    {prob.title}
                                  </button>
                                  {prob.problemType === 'linked_list' && (
                                    <span className="cr-pl-struct-tag">ListNode</span>
                                  )}
                                  {prob.problemType === 'binary_tree' && (
                                    <span className="cr-pl-struct-tag">TreeNode</span>
                                  )}
                                </div>
                                <div className="cr-ls-mobile-meta">
                                  <span className={`cr-pl-diff-text ${diffStyle.toneClass}`} style={{ fontSize: '11px' }}>
                                    {diffStyle.label}
                                  </span>
                                  <span className="cr-mono cr-tabular" style={{ color: 'var(--text-secondary)' }}>
                                    {tierStyle.label} {tierStyle.rating}
                                  </span>
                                  {prob.problemType === 'linked_list' && (
                                    <span className="cr-pl-struct-tag">ListNode</span>
                                  )}
                                  {prob.problemType === 'binary_tree' && (
                                    <span className="cr-pl-struct-tag">TreeNode</span>
                                  )}
                                </div>
                              </td>

                              <td className="cr-ls-col-diff">
                                <span className={`cr-pl-diff-text ${diffStyle.toneClass}`}>
                                  {diffStyle.label}
                                </span>
                              </td>

                              <td className="cr-ls-col-tier">
                                <span className={`cr-pl-tier ${tierStyle.toneClass}`}>
                                  <span
                                    className="cr-pl-tier-dot"
                                    style={{ background: tierStyle.dotColor }}
                                    aria-hidden="true"
                                  />
                                  <span>{tierStyle.label}</span>
                                  <span className="cr-pl-tier-rating cr-tabular">{tierStyle.rating}</span>
                                </span>
                              </td>

                              <td style={{ textAlign: 'right' }}>
                                <div
                                  style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <button
                                    type="button"
                                    onClick={() => onSelectProblem(prob)}
                                    className="btn-secondary"
                                    style={{ padding: '4px 10px', fontSize: '12px' }}
                                  >
                                    Solve
                                    <ArrowRight size={12} strokeWidth={1.5} aria-hidden="true" />
                                  </button>

                                  {!activeList.isOfficial && (
                                    <button
                                      type="button"
                                      aria-label={`Remove ${prob.title} from ${activeList.name}`}
                                      title="Remove from list"
                                      onClick={() => toggleProblemInList(activeList.id, prob.id)}
                                      className="cr-ls-row-remove"
                                    >
                                      <Trash2 size={13} strokeWidth={1.5} aria-hidden="true" />
                                    </button>
                                  )}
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
          </div>
        )
      ) : (
        /* Revision Notes Tab */
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {notesLoaded && notes.length > 0 && (
            <div className="cr-rk-toolbar">
              <div className="cr-ls-search-wrap cr-rk-search-wrap">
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
                  id="revision-notes-search"
                  name="revisionNotesSearch"
                  type="text"
                  aria-label="Search revision notes"
                  placeholder="Search notes by problem or keyword..."
                  value={notesSearch}
                  onChange={(e) => setNotesSearch(e.target.value)}
                  className="cr-rk-search-input"
                />
                {notesSearch && (
                  <button
                    type="button"
                    aria-label="Clear notes search"
                    onClick={() => setNotesSearch('')}
                    className="cr-rk-search-clear"
                  >
                    <X size={13} strokeWidth={1.5} aria-hidden="true" />
                  </button>
                )}
              </div>

              <span className="cr-rk-count cr-tabular">
                {filteredNotes.length} / {notes.length} notes
              </span>
            </div>
          )}

          {notesError && (
            <InlineNotice variant="error">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <span>{notesError}</span>
                <button
                  type="button"
                  onClick={() => {
                    setNotesError(null);
                    setNotesLoaded(false);
                  }}
                  className="btn-secondary cr-btn-compact"
                >
                  Retry
                </button>
              </span>
            </InlineNotice>
          )}

          {!notesLoaded ? (
            <div className="cr-ls-notes-wrap">
              {[0, 1, 2].map((i) => (
                <div key={i} className="cr-ls-note-row">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                    <Skeleton width={220} height={18} />
                    <Skeleton width={120} height={26} />
                  </div>
                  <Skeleton width="100%" height={72} borderRadius={8} />
                </div>
              ))}
            </div>
          ) : notesError ? null : notes.length === 0 ? (
            <EmptyState
              icon={<StickyNote size={20} strokeWidth={1.5} />}
              title="No Revision Notes Yet"
              description="Open any problem and switch to the Notes tab to record key invariants, edge cases, and complexity proofs."
            />
          ) : filteredNotes.length === 0 ? (
            <EmptyState
              icon={<Search size={18} strokeWidth={1.5} />}
              title="No matching revision notes"
              description="Try a different keyword or clear the notes search filter."
              action={
                <button type="button" onClick={() => setNotesSearch('')} className="btn-secondary">
                  Clear Search
                </button>
              }
            />
          ) : (
            <div className="cr-ls-notes-wrap">
              {filteredNotes.map((n) => {
                const prob = problemMap.get(n.problemId);
                const diffStyle = getWorkspaceDifficultyStyle(n.difficulty);
                const tierStyle = getWorkspaceTierStyle(n.problemRating);
                const isExpanded = expandedNoteId === n.problemId;

                return (
                  <article key={n.problemId} className="cr-ls-note-row">
                    <div className="cr-ls-note-head">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', minWidth: 0 }}>
                        {prob ? (
                          <button
                            type="button"
                            onClick={() => onSelectProblem(prob)}
                            className="cr-rk-player-btn"
                            style={{ fontSize: '14.5px', fontWeight: 700 }}
                          >
                            {n.problemTitle}
                          </button>
                        ) : (
                          <span style={{ fontWeight: 700, fontSize: '14.5px', color: 'var(--text-primary)' }}>
                            {n.problemTitle}
                          </span>
                        )}

                        <span className={`cr-pl-diff-text ${diffStyle.toneClass}`}>
                          {diffStyle.label}
                        </span>

                        <span className={`cr-pl-tier ${tierStyle.toneClass}`}>
                          <span
                            className="cr-pl-tier-dot"
                            style={{ background: tierStyle.dotColor }}
                            aria-hidden="true"
                          />
                          <span>{tierStyle.label}</span>
                          <span className="cr-pl-tier-rating cr-tabular">{n.problemRating}</span>
                        </span>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <span className="cr-mono cr-tabular" style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>
                          Updated {new Date(n.updatedAt).toLocaleDateString()}
                        </span>
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          onClick={() => setExpandedNoteId(isExpanded ? null : n.problemId)}
                          className="btn-secondary"
                          style={{ padding: '4px 10px', fontSize: '12px' }}
                        >
                          {isExpanded ? 'Collapse' : 'Expand'}
                        </button>
                        {prob && (
                          <button
                            type="button"
                            onClick={() => onSelectProblem(prob)}
                            className="btn-primary"
                            style={{ padding: '4px 11px', fontSize: '12px' }}
                          >
                            Open Problem
                          </button>
                        )}
                      </div>
                    </div>

                    <div className={`cr-ls-note-body${isExpanded ? '' : ' is-clamped'}`}>
                      <MarkdownRenderer content={n.content} />
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Create New Custom List Modal */}
      {showCreateModal && (
        <div
          className="cr-rk-modal-overlay"
          onMouseDown={(e) => {
            createBackdropMouseDown.current = e.target === e.currentTarget;
          }}
          onClick={(e) => {
            if (createBackdropMouseDown.current && e.target === e.currentTarget) {
              closeCreateModal();
            }
            createBackdropMouseDown.current = false;
          }}
        >
          <div
            ref={createModalRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="ls-create-title"
            className="cr-rk-modal"
            style={{ maxWidth: '480px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="cr-rk-modal-head">
              <div>
                <h2
                  id="ls-create-title"
                  style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)', textWrap: 'balance' }}
                >
                  Create Custom List
                </h2>
                <p style={{ margin: '3px 0 0', fontSize: '12px', color: 'var(--text-secondary)' }}>
                  Group problems by topic, difficulty, or revision schedule.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close create list modal"
                onClick={closeCreateModal}
                className="cr-modal-close"
              >
                <X size={16} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>

            <form
              onSubmit={handleCreateList}
              style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: '12px' }}
            >
              {createError && (
                <InlineNotice variant="error" onDismiss={() => setCreateError(null)}>
                  {createError}
                </InlineNotice>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                <label htmlFor="new-list-name" style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>
                  List Name
                </label>
                <input
                  ref={createNameInputRef}
                  id="new-list-name"
                  name="newListName"
                  type="text"
                  placeholder="e.g. Graph Mastery / DP Sprint"
                  value={newListName}
                  onChange={(e) => setNewListName(e.target.value)}
                  required
                  style={{ width: '100%', height: '38px' }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                <label htmlFor="new-list-desc" style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>
                  Description (optional)
                </label>
                <input
                  id="new-list-desc"
                  name="newListDescription"
                  type="text"
                  placeholder="Target topics or sprint notes..."
                  value={newListDesc}
                  onChange={(e) => setNewListDesc(e.target.value)}
                  style={{ width: '100%', height: '38px' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '4px' }}>
                <button type="button" onClick={closeCreateModal} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={creatingList || !newListName.trim()} className="btn-primary">
                  {creatingList ? 'Creating...' : 'Create List'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Problems to Custom List Modal */}
      {showAddProblemsModal && activeList && !activeList.isOfficial && (
        <div
          className="cr-rk-modal-overlay"
          onMouseDown={(e) => {
            addBackdropMouseDown.current = e.target === e.currentTarget;
          }}
          onClick={(e) => {
            if (addBackdropMouseDown.current && e.target === e.currentTarget) {
              closeAddModal();
            }
            addBackdropMouseDown.current = false;
          }}
        >
          <div
            ref={addModalRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="ls-add-title"
            className="cr-rk-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="cr-rk-modal-head">
              <div>
                <h2
                  id="ls-add-title"
                  style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)', textWrap: 'balance' }}
                >
                  Add Problems to {activeList.name}
                </h2>
                <p className="cr-mono cr-tabular" style={{ margin: '3px 0 0', fontSize: '12px', color: 'var(--text-secondary)' }}>
                  {activeList.problemIds.length} selected
                </p>
              </div>
              <button
                type="button"
                aria-label="Close add problems modal"
                onClick={closeAddModal}
                className="cr-modal-close"
              >
                <X size={16} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>

            <div className="cr-ls-filterbar">
              <div className="cr-ls-picker-search-wrap cr-rk-search-wrap">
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
                  ref={pickerSearchInputRef}
                  id="list-picker-search"
                  name="listPickerSearch"
                  aria-label="Search catalog problems to add"
                  type="text"
                  placeholder="Search problems or tags..."
                  value={pickerSearch}
                  onChange={(e) => setPickerSearch(e.target.value)}
                  className="cr-rk-search-input"
                />
                {pickerSearch && (
                  <button
                    type="button"
                    aria-label="Clear catalog search"
                    onClick={() => setPickerSearch('')}
                    className="cr-rk-search-clear"
                  >
                    <X size={13} strokeWidth={1.5} aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="cr-rk-seg" role="group" aria-label="Filter catalog by difficulty">
                {(['All', 'Easy', 'Medium', 'Hard'] as const).map((d) => (
                  <button
                    type="button"
                    key={d}
                    aria-pressed={pickerDifficulty === d}
                    onClick={() => setPickerDifficulty(d)}
                    className="cr-rk-seg-btn"
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <div className="cr-ls-picker-list">
              {pickerFiltered.length === 0 ? (
                <EmptyState
                  flush
                  icon={<Search size={18} strokeWidth={1.5} />}
                  title="No catalog problems match"
                  description="Adjust the search text or difficulty filter."
                />
              ) : (
                pickerFiltered.map((p) => {
                  const inList = activeList.problemIds.includes(p.id);
                  const diffStyle = getWorkspaceDifficultyStyle(p.difficulty);

                  return (
                    <button
                      type="button"
                      key={p.id}
                      aria-pressed={inList}
                      onClick={() => toggleProblemInList(activeList.id, p.id)}
                      className={`cr-ls-picker-row${inList ? ' is-added' : ''}`}
                    >
                      <div style={{ minWidth: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontWeight: 600, fontSize: '13px', color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {p.title}
                        </span>
                        <span className={`cr-pl-diff-text ${diffStyle.toneClass}`} style={{ flexShrink: 0 }}>
                          {diffStyle.label}
                        </span>
                      </div>

                      <span
                        className="cr-mono"
                        style={{
                          fontSize: '12px',
                          fontWeight: 700,
                          color: inList ? 'var(--accent-amber-text)' : 'var(--text-secondary)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          flexShrink: 0,
                        }}
                      >
                        {inList ? (
                          <>
                            <Check size={13} strokeWidth={1.5} aria-hidden="true" />
                            Added
                          </>
                        ) : (
                          <>
                            <Plus size={13} strokeWidth={1.5} aria-hidden="true" />
                            Add
                          </>
                        )}
                      </span>
                    </button>
                  );
                })
              )}
            </div>

            <div
              style={{
                padding: '12px 18px',
                borderTop: '1px solid var(--border-subtle)',
                display: 'flex',
                justifyContent: 'flex-end',
              }}
            >
              <button type="button" onClick={closeAddModal} className="btn-primary">
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  Circle,
  CircleDot,
  Plus,
  RotateCcw,
  Search,
  Shuffle,
  Tag,
  X,
} from 'lucide-react';
import { useCodeRoyale } from '../context/CodeRoyaleContext';
import { Problem } from '../types';
import { BATTLE_TIERS, getBattleTier } from '../utils/battleTiers';
import { formatRating, getRatingTier } from '../utils/ratingTiers';
import {
  formatAcceptanceRate,
  getWorkspaceDifficultyStyle,
  getWorkspaceTierStyle,
} from '../utils/workspaceSemantics';
import { AddProblemModal } from './AddProblemModal';
import { ProblemListPopover } from './ProblemListPopover';
import { EmptyState } from './ui/EmptyState';

interface ProblemListProps {
  onSelectProblem: (problem: Problem) => void;
}

function formatCatalogNumber(index: number): string {
  return String(index + 1).padStart(3, '0');
}

export const ProblemList: React.FC<ProblemListProps> = ({ onSelectProblem }) => {
  const {
    problems,
    submissions,
    currentUser,
    contests,
    problemLists,
    toggleProblemInList,
    createProblemList,
  } = useCodeRoyale();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('All');
  const [selectedTier, setSelectedTier] = useState<string>('All');
  const [selectedTag, setSelectedTag] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<'All' | 'Solved' | 'Attempted' | 'Unsolved'>('All');
  const [sortBy, setSortBy] = useState<'default' | 'rating_asc' | 'rating_desc'>('default');
  const [showTopicTags, setShowTopicTags] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [bookmarkProblemId, setBookmarkProblemId] = useState<string | null>(null);
  const bookmarkAnchorRef = useRef<HTMLButtonElement | null>(null);

  const catalogIndexById = useMemo(() => {
    const map = new Map<string, number>();
    problems.forEach((p, idx) => map.set(p.id, idx));
    return map;
  }, [problems]);

  const allTags = useMemo(() => {
    const set = new Set<string>();
    problems.forEach((p) => p.tags.forEach((t) => set.add(t)));
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [problems]);

  const solvedProblemIds = useMemo(() => {
    const set = new Set<string>();
    submissions
      .filter((s) => s.userId === currentUser.id && s.verdict === 'ACCEPTED')
      .forEach((s) => set.add(s.problemId));
    return set;
  }, [submissions, currentUser.id]);

  const attemptedProblemIds = useMemo(() => {
    const set = new Set<string>();
    submissions
      .filter((s) => s.userId === currentUser.id && !solvedProblemIds.has(s.problemId))
      .forEach((s) => set.add(s.problemId));
    return set;
  }, [submissions, currentUser.id, solvedProblemIds]);

  const difficultyStats = useMemo(() => {
    let easyTotal = 0;
    let mediumTotal = 0;
    let hardTotal = 0;
    let easySolved = 0;
    let mediumSolved = 0;
    let hardSolved = 0;

    for (const p of problems) {
      const solved = solvedProblemIds.has(p.id);
      if (p.difficulty === 'Easy') {
        easyTotal++;
        if (solved) easySolved++;
      } else if (p.difficulty === 'Medium') {
        mediumTotal++;
        if (solved) mediumSolved++;
      } else {
        hardTotal++;
        if (solved) hardSolved++;
      }
    }

    return { easyTotal, mediumTotal, hardTotal, easySolved, mediumSolved, hardSolved };
  }, [problems, solvedProblemIds]);

  const savedCountByProblemId = useMemo(() => {
    const map = new Map<string, number>();
    for (const list of problemLists) {
      for (const pid of list.problemIds) {
        map.set(pid, (map.get(pid) ?? 0) + 1);
      }
    }
    return map;
  }, [problemLists]);

  const filteredProblems = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const list = problems.filter((p) => {
      const idx = catalogIndexById.get(p.id) ?? 0;
      const numStr = formatCatalogNumber(idx);
      const matchesSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        numStr.includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q));
      const matchesDiff = selectedDifficulty === 'All' || p.difficulty === selectedDifficulty;
      const tierName = getBattleTier(p.problemRating).name;
      const matchesTier = selectedTier === 'All' || tierName === selectedTier;
      const matchesTag = selectedTag === 'All' || p.tags.includes(selectedTag);
      const isSolved = solvedProblemIds.has(p.id);
      const isAttempted = attemptedProblemIds.has(p.id);
      const matchesStatus =
        selectedStatus === 'All' ||
        (selectedStatus === 'Solved' && isSolved) ||
        (selectedStatus === 'Attempted' && isAttempted) ||
        (selectedStatus === 'Unsolved' && !isSolved && !isAttempted);
      return matchesSearch && matchesDiff && matchesTier && matchesTag && matchesStatus;
    });

    if (sortBy === 'rating_asc') {
      return [...list].sort((a, b) => (a.problemRating ?? 1000) - (b.problemRating ?? 1000));
    }
    if (sortBy === 'rating_desc') {
      return [...list].sort((a, b) => (b.problemRating ?? 1000) - (a.problemRating ?? 1000));
    }
    return list;
  }, [
    problems,
    catalogIndexById,
    searchTerm,
    selectedDifficulty,
    selectedTier,
    selectedTag,
    selectedStatus,
    sortBy,
    solvedProblemIds,
    attemptedProblemIds,
  ]);

  const handlePickRandom = () => {
    const pool = filteredProblems.length > 0 ? filteredProblems : problems;
    if (pool.length === 0) return;
    const random = pool[Math.floor(Math.random() * pool.length)];
    onSelectProblem(random);
  };

  const hasActiveFilters =
    searchTerm.trim() !== '' ||
    selectedDifficulty !== 'All' ||
    selectedTier !== 'All' ||
    selectedTag !== 'All' ||
    selectedStatus !== 'All' ||
    sortBy !== 'default';

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedDifficulty('All');
    setSelectedTier('All');
    setSelectedTag('All');
    setSelectedStatus('All');
    setSortBy('default');
  };

  const tagsVisible = showTopicTags || selectedTag !== 'All';
  const liveContest = contests.find((c) => c.status === 'LIVE');
  const solvedPct = problems.length > 0 ? Math.round((solvedProblemIds.size / problems.length) * 100) : 0;
  const userRatingTier = getRatingTier(currentUser.rating);

  return (
    <div className="cr-container">
      {/* Compact Header */}
      <div className="cr-pl-header">
        <div>
          <h1 className="cr-page-title">Arsenal Problemset</h1>
          <p className="cr-page-subtitle">
            Select a problem to open the workspace, test edge cases, and verify algorithmic complexity.
          </p>
        </div>

        <div className="cr-pl-header-actions">
          <button
            type="button"
            onClick={handlePickRandom}
            disabled={problems.length === 0}
            className="btn-secondary"
            title={filteredProblems.length > 0 && hasActiveFilters ? 'Pick random from filtered results' : 'Pick random problem'}
          >
            <Shuffle size={14} strokeWidth={1.5} color="var(--accent-amber-text)" aria-hidden="true" />
            Pick Random
          </button>

          {(currentUser.role === 'admin' || currentUser.role === 'owner') && (
            <button type="button" onClick={() => setShowAddModal(true)} className="btn-primary">
              <Plus size={15} strokeWidth={1.5} aria-hidden="true" />
              Add Problem
            </button>
          )}
        </div>
      </div>

      {/* Compact Single-Row Progress & Telemetry Strip */}
      <div className="cr-pl-stats">
        <div className="cr-pl-stats-group">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>Solved</span>
            <span
              className="cr-tabular"
              style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}
            >
              {solvedProblemIds.size}
              <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>/{problems.length}</span>
            </span>
            <div
              role="progressbar"
              aria-label="Total solved problems"
              aria-valuenow={solvedProblemIds.size}
              aria-valuemin={0}
              aria-valuemax={Math.max(1, problems.length)}
              className="cr-pl-progress-track"
            >
              <div className="cr-pl-progress-fill" style={{ width: `${solvedPct}%` }} />
            </div>
          </div>

          <span className="cr-pl-stat-sep" aria-hidden="true" />

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '12px' }}>
            <span>
              <span className="cr-pl-diff-text is-easy">Easy</span>{' '}
              <span className="cr-tabular" style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>
                {difficultyStats.easySolved}/{difficultyStats.easyTotal}
              </span>
            </span>
            <span>
              <span className="cr-pl-diff-text is-medium">Medium</span>{' '}
              <span className="cr-tabular" style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>
                {difficultyStats.mediumSolved}/{difficultyStats.mediumTotal}
              </span>
            </span>
            <span>
              <span className="cr-pl-diff-text is-hard">Hard</span>{' '}
              <span className="cr-tabular" style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>
                {difficultyStats.hardSolved}/{difficultyStats.hardTotal}
              </span>
            </span>
          </div>

          <span className="cr-pl-stat-sep" aria-hidden="true" />

          <button
            type="button"
            aria-pressed={selectedStatus === 'Attempted'}
            onClick={() => setSelectedStatus((prev) => (prev === 'Attempted' ? 'All' : 'Attempted'))}
            className="cr-pl-attempt-btn"
            title="Filter attempted problems"
          >
            <CircleDot size={12} strokeWidth={1.5} color="var(--accent-amber-text)" aria-hidden="true" />
            <span>Attempting</span>
            <span className="cr-tabular" style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
              {attemptedProblemIds.size}
            </span>
          </button>
        </div>

        <div className="cr-pl-stats-group" style={{ gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Rating</span>
            <span
              className="cr-tabular"
              style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--text-primary)' }}
            >
              {currentUser.rating !== null ? formatRating(currentUser.rating) : 'Unrated'}
            </span>
            <span style={{ color: 'var(--text-secondary)' }}>· {userRatingTier.name}</span>
          </div>

          {liveContest && (
            <>
              <span className="cr-pl-stat-sep" aria-hidden="true" />
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '12px',
                  color: 'var(--text-secondary)',
                  maxWidth: '240px',
                }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    width: '6px',
                    height: '6px',
                    borderRadius: '50%',
                    background: 'var(--verdict-ac)',
                    flexShrink: 0,
                  }}
                />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  Live: {liveContest.title}
                </span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Compact Single-Row Filter Bar */}
      <div className="cr-pl-filterbar" role="search" aria-label="Filter problems">
        <div className="cr-pl-search-wrap">
          <Search
            size={14}
            strokeWidth={1.5}
            color="var(--text-secondary)"
            aria-hidden="true"
            style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
          />
          <input
            id="problem-search"
            name="problemSearch"
            aria-label="Search by ID, title, or tag"
            type="text"
            placeholder="Search ID, title, or tag..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="cr-pl-search-input"
          />
          {searchTerm && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setSearchTerm('')}
              className="cr-ws-icon-btn"
              style={{
                position: 'absolute',
                right: '3px',
                top: '50%',
                transform: 'translateY(-50%)',
                padding: '2px',
              }}
            >
              <X size={13} strokeWidth={1.5} aria-hidden="true" />
            </button>
          )}
        </div>

        <select
          aria-label="Filter by status"
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value as 'All' | 'Solved' | 'Attempted' | 'Unsolved')}
          className="cr-pl-filter-select"
        >
          <option value="All">Status: All</option>
          <option value="Solved">Solved</option>
          <option value="Attempted">Attempted ({attemptedProblemIds.size})</option>
          <option value="Unsolved">Unsolved</option>
        </select>

        <select
          aria-label="Filter by difficulty"
          value={selectedDifficulty}
          onChange={(e) => setSelectedDifficulty(e.target.value)}
          className="cr-pl-filter-select"
        >
          <option value="All">Difficulty: All</option>
          <option value="Easy">Easy</option>
          <option value="Medium">Medium</option>
          <option value="Hard">Hard</option>
        </select>

        <select
          aria-label="Filter by battle tier"
          value={selectedTier}
          onChange={(e) => setSelectedTier(e.target.value)}
          className="cr-pl-filter-select"
        >
          <option value="All">Tier: All</option>
          {BATTLE_TIERS.slice()
            .reverse()
            .map((t) => (
              <option key={t.name} value={t.name}>
                {t.label} ({t.minRating}+)
              </option>
            ))}
        </select>

        <select
          aria-label="Filter by topic tag"
          value={selectedTag}
          onChange={(e) => setSelectedTag(e.target.value)}
          className="cr-pl-filter-select"
        >
          <option value="All">Topic: All</option>
          {allTags.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>

        <select
          aria-label="Sort problems"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as 'default' | 'rating_asc' | 'rating_desc')}
          className="cr-pl-filter-select"
        >
          <option value="default">Sort: Default</option>
          <option value="rating_asc">Rating: Low to High</option>
          <option value="rating_desc">Rating: High to Low</option>
        </select>

        <button
          type="button"
          aria-pressed={tagsVisible}
          onClick={() => setShowTopicTags((prev) => !prev)}
          className="cr-pl-filter-toggle"
          title="Reveal or hide topic tags in the table (anti-spoiler)"
        >
          <Tag size={13} strokeWidth={1.5} aria-hidden="true" />
          Tags
        </button>

        <span className="cr-pl-count cr-tabular">
          {filteredProblems.length}/{problems.length}
        </span>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="btn-ghost cr-btn-compact"
          >
            <RotateCcw size={13} strokeWidth={1.5} aria-hidden="true" />
            Reset
          </button>
        )}
      </div>

      {/* High-Density Hairline Data Table */}
      {problems.length === 0 ? (
        <EmptyState
          icon={<Search size={20} strokeWidth={1.5} aria-hidden="true" />}
          title="No problems available yet"
          description="Problems will appear here once authored or seeded in the workspace."
          action={
            currentUser.role === 'admin' || currentUser.role === 'owner' ? (
              <button type="button" onClick={() => setShowAddModal(true)} className="btn-primary">
                <Plus size={14} strokeWidth={1.5} aria-hidden="true" /> Add Problem
              </button>
            ) : undefined
          }
        />
      ) : filteredProblems.length === 0 ? (
        <EmptyState
          icon={<Search size={20} strokeWidth={1.5} aria-hidden="true" />}
          title="No problems match your filters"
          description="Broaden your search query or reset active status, difficulty, tier, or topic filters."
          action={
            hasActiveFilters ? (
              <button type="button" onClick={resetFilters} className="btn-secondary">
                <RotateCcw size={14} strokeWidth={1.5} aria-hidden="true" /> Reset Filters
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="cr-table-wrap">
          <table className="cr-table cr-pl-table" aria-label="Arsenal problems">
            <thead>
              <tr>
                <th scope="col" className="cr-pl-col-status" style={{ width: '44px', textAlign: 'center' }}>
                  <span className="cr-sr-only">Status</span>
                </th>
                <th scope="col" className="cr-pl-col-id" style={{ width: '58px', textAlign: 'right' }}>
                  ID
                </th>
                <th scope="col" className="cr-pl-col-title">Title</th>
                <th scope="col" style={{ width: '164px' }}>
                  Tier
                </th>
                <th scope="col" className="cr-pl-col-accept" style={{ width: '92px', textAlign: 'right' }}>
                  Accept
                </th>
                <th scope="col" className="cr-pl-col-limit" style={{ width: '84px', textAlign: 'right' }}>
                  Limit
                </th>
                {tagsVisible && (
                  <th scope="col" className="cr-pl-col-topics" style={{ width: '210px' }}>
                    Topics
                  </th>
                )}
                <th scope="col" className="cr-pl-col-list" style={{ width: '60px', textAlign: 'center' }}>
                  List
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredProblems.map((prob) => {
                const isSolved = solvedProblemIds.has(prob.id);
                const isAttempted = attemptedProblemIds.has(prob.id);
                const catalogIdx = catalogIndexById.get(prob.id) ?? 0;
                const tierStyle = getWorkspaceTierStyle(prob.problemRating);
                const diffStyle = getWorkspaceDifficultyStyle(prob.difficulty);
                const savedCount = savedCountByProblemId.get(prob.id) ?? 0;
                const isPopoverOpen = bookmarkProblemId === prob.id;

                return (
                  <tr
                    key={prob.id}
                    className="cr-row-hover"
                    onClick={() => onSelectProblem(prob)}
                  >
                    <td style={{ textAlign: 'center' }}>
                      {isSolved ? (
                        <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }} title="Solved">
                          <CheckCircle2 size={15} strokeWidth={1.5} color="var(--verdict-ac-text)" aria-hidden="true" />
                          <span className="cr-sr-only">Solved</span>
                        </span>
                      ) : isAttempted ? (
                        <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }} title="Attempted">
                          <CircleDot size={15} strokeWidth={1.5} color="var(--accent-amber-text)" aria-hidden="true" />
                          <span className="cr-sr-only">Attempted</span>
                        </span>
                      ) : (
                        <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }} title="Unsolved">
                          <Circle size={14} strokeWidth={1.5} color="var(--icon-unsolved)" aria-hidden="true" />
                          <span className="cr-sr-only">Unsolved</span>
                        </span>
                      )}
                    </td>

                    <td
                      className="cr-pl-col-id cr-tabular"
                      title={prob.id}
                      style={{
                        textAlign: 'right',
                        fontFamily: 'var(--font-mono)',
                        fontSize: '12px',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {formatCatalogNumber(catalogIdx)}
                    </td>

                    <td className="cr-pl-col-title" style={{ maxWidth: 0 }}>
                      <div className="cr-pl-title-cell">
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
                      <div className="cr-pl-mobile-meta cr-mono cr-tabular">
                        <span>{formatAcceptanceRate(prob.acceptanceRate)} accept</span>
                        {prob.problemType === 'linked_list' && (
                          <span className="cr-pl-struct-tag">ListNode</span>
                        )}
                        {prob.problemType === 'binary_tree' && (
                          <span className="cr-pl-struct-tag">TreeNode</span>
                        )}
                      </div>
                    </td>

                    <td>
                      <span
                        className={`cr-pl-tier ${tierStyle.toneClass}`}
                        title={`${diffStyle.label} · ${tierStyle.label} (${tierStyle.rating})`}
                      >
                        <span
                          className="cr-pl-tier-dot"
                          style={{ background: tierStyle.dotColor }}
                          aria-hidden="true"
                        />
                        <span>{tierStyle.label}</span>
                        <span className="cr-pl-tier-rating cr-tabular">{tierStyle.rating}</span>
                      </span>
                    </td>

                    <td
                      className="cr-pl-col-accept cr-tabular"
                      style={{
                        textAlign: 'right',
                        fontFamily: 'var(--font-mono)',
                        fontSize: '12.5px',
                        fontWeight: 500,
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {formatAcceptanceRate(prob.acceptanceRate)}
                    </td>

                    <td
                      className="cr-pl-col-limit cr-tabular"
                      style={{
                        textAlign: 'right',
                        fontFamily: 'var(--font-mono)',
                        fontSize: '12px',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {prob.timeLimitMs}ms
                    </td>

                    {tagsVisible && (
                      <td className="cr-pl-col-topics">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'nowrap', overflow: 'hidden' }}>
                          {prob.tags.slice(0, 2).map((tag) => (
                            <span key={tag} className="cr-pl-topic-tag">
                              {tag}
                            </span>
                          ))}
                          {prob.tags.length > 2 && (
                            <span
                              className="cr-tabular"
                              style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-secondary)' }}
                            >
                              +{prob.tags.length - 2}
                            </span>
                          )}
                        </div>
                      </td>
                    )}

                    <td className="cr-pl-col-list" style={{ textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        aria-label={savedCount > 0 ? `Saved in ${savedCount} list(s)` : 'Save to list'}
                        aria-expanded={isPopoverOpen}
                        aria-haspopup="dialog"
                        onClick={(e) => {
                          const btn = e.currentTarget;
                          if (isPopoverOpen) {
                            setBookmarkProblemId(null);
                            bookmarkAnchorRef.current = null;
                          } else {
                            bookmarkAnchorRef.current = btn;
                            setBookmarkProblemId(prob.id);
                          }
                        }}
                        title={savedCount > 0 ? `In ${savedCount} list(s)` : 'Save to list'}
                        className={`cr-pl-bookmark-btn ${savedCount > 0 ? 'is-saved' : ''}`}
                      >
                        <Bookmark size={13} strokeWidth={1.5} fill={savedCount > 0 ? 'currentColor' : 'none'} aria-hidden="true" />
                        {savedCount > 0 && (
                          <span className="cr-tabular" style={{ fontFamily: 'var(--font-mono)' }}>
                            {savedCount}
                          </span>
                        )}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <ProblemListPopover
        problemId={bookmarkProblemId ?? ''}
        anchorRef={bookmarkAnchorRef}
        isOpen={bookmarkProblemId !== null}
        onClose={() => {
          setBookmarkProblemId(null);
          bookmarkAnchorRef.current = null;
        }}
        problemLists={problemLists}
        onToggleProblemInList={toggleProblemInList}
        onCreateProblemList={(name) => createProblemList(name)}
      />

      <AddProblemModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onProblemCreated={(newProb) => onSelectProblem(newProb)}
      />
    </div>
  );
};

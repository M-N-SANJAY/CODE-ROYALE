import React, { useState, useMemo } from 'react';
import {
  Search,
  CheckCircle2,
  Circle,
  Shuffle,
  Plus,
  Award,
  Zap,
  BarChart3,
  Clock,
  Target,
  Bookmark,
  RotateCcw,
} from 'lucide-react';
import { useCodeRoyale } from '../context/CodeRoyaleContext';
import { Problem } from '../types';
import { AddProblemModal } from './AddProblemModal';
import { EmptyState } from './ui/EmptyState';
import { BATTLE_TIERS, getBattleTier } from '../utils/battleTiers';
import { formatRating, getRatingTier } from '../utils/ratingTiers';

interface ProblemListProps {
  onSelectProblem: (problem: Problem) => void;
}

export const ProblemList: React.FC<ProblemListProps> = ({ onSelectProblem }) => {
  const { problems, submissions, currentUser, contests, problemLists, toggleProblemInList, createProblemList } = useCodeRoyale();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('All');
  const [selectedTier, setSelectedTier] = useState<string>('All');
  const [selectedTag, setSelectedTag] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<'All' | 'Solved' | 'Attempted' | 'Unsolved'>('All');
  const [sortBy, setSortBy] = useState<'default' | 'rating_asc' | 'rating_desc'>('default');
  const [showAddModal, setShowAddModal] = useState(false);
  const [bookmarkProbId, setBookmarkProbId] = useState<string | null>(null);
  const [quickListName, setQuickListName] = useState('');

  const allTags = useMemo(() => {
    const set = new Set<string>();
    problems.forEach((p) => p.tags.forEach((t) => set.add(t)));
    return Array.from(set);
  }, [problems]);

  const solvedProblemIds = useMemo(() => {
    const set = new Set<string>();
    submissions
      .filter((s) => s.userId === currentUser.id && s.verdict === 'ACCEPTED')
      .forEach((s) => set.add(s.problemId));
    return set;
  }, [submissions, currentUser]);

  const attemptedProblemIds = useMemo(() => {
    const set = new Set<string>();
    submissions
      .filter((s) => s.userId === currentUser.id && !solvedProblemIds.has(s.problemId))
      .forEach((s) => set.add(s.problemId));
    return set;
  }, [submissions, currentUser, solvedProblemIds]);

  const filteredProblems = useMemo(() => {
    const list = problems.filter((p) => {
      const matchesSearch =
        p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.tags.some((t) => t.toLowerCase().includes(searchTerm.toLowerCase()));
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
  }, [problems, searchTerm, selectedDifficulty, selectedTier, selectedTag, selectedStatus, sortBy, solvedProblemIds, attemptedProblemIds]);

  const handlePickRandom = () => {
    if (problems.length === 0) return;
    const random = problems[Math.floor(Math.random() * problems.length)];
    onSelectProblem(random);
  };

  const getBattleBadge = (prob: Problem) => {
    const tier = getBattleTier(prob.problemRating);
    const tierClass =
      tier.label === 'MYTHIC'
        ? 'cr-tier-mythic'
        : tier.label === 'APEX'
        ? 'cr-tier-apex'
        : undefined;
    return (
      <span
        className={`cr-tabular ${tierClass || ''}`}
        style={{
          color: tier.color,
          background: tier.bg,
          border: `1px solid ${tier.border}`,
          padding: '2px 9px',
          borderRadius: '999px',
          fontSize: '11px',
          fontWeight: 700,
          display: 'inline-flex',
          alignItems: 'center',
          gap: '5px',
          whiteSpace: 'nowrap',
        }}
      >
        {tier.label} · {prob.problemRating ?? 1000}
      </span>
    );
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

  const easyCount = problems.filter((p) => p.difficulty === 'Easy').length;
  const mediumCount = problems.filter((p) => p.difficulty === 'Medium').length;
  const hardCount = problems.filter((p) => p.difficulty === 'Hard').length;

  const solvedEasy = problems.filter((p) => p.difficulty === 'Easy' && solvedProblemIds.has(p.id)).length;
  const solvedMedium = problems.filter((p) => p.difficulty === 'Medium' && solvedProblemIds.has(p.id)).length;
  const solvedHard = problems.filter((p) => p.difficulty === 'Hard' && solvedProblemIds.has(p.id)).length;

  const liveContest = contests.find((c) => c.status === 'LIVE');

  return (
    <div className="cr-container">
      {/* Bento Grid Header */}
      <div className="cr-grid-bento cr-stagger" style={{ marginBottom: '20px' }}>
        <div
          className="cr-surface"
          style={{
            padding: '20px 22px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '16px',
          }}
        >
          <div>
            <h1 className="cr-page-title" style={{ marginBottom: '6px' }}>
              Arsenal Problemset
            </h1>
            <p className="cr-page-subtitle" style={{ maxWidth: '560px', lineHeight: 1.55 }}>
              Select a target problem, write your solution, and verify complexity &amp; correctness.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
            {(currentUser.role === 'admin' || currentUser.role === 'owner') && (
              <button
                type="button"
                onClick={() => setShowAddModal(true)}
                className="btn-primary"
              >
                <Plus size={15} /> Add Problem
              </button>
            )}

            <button type="button" onClick={handlePickRandom} className="btn-secondary">
              <Shuffle size={14} color="var(--accent-amber)" /> Pick Random
            </button>
          </div>
        </div>

        {/* User Progress Card */}
        <div
          className="cr-surface"
          style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
        >
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <span style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--text-secondary)' }}>Solved Progress</span>
              <BarChart3 size={15} color="var(--accent-amber)" />
            </div>

            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: '8px', marginBottom: '12px', flexWrap: 'wrap' }}>
              <div className="cr-tabular">
                <span style={{ fontSize: '26px', fontWeight: 700, letterSpacing: '-0.02em', color: 'var(--text-primary)' }}>
                  {solvedProblemIds.size}
                </span>
                <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: 500 }}>
                  {' '}/ {problems.length} solved
                </span>
              </div>
              <span
                className="cr-tabular"
                style={{
                  fontSize: '11px',
                  fontWeight: 600,
                  padding: '2px 8px',
                  borderRadius: '999px',
                  background: 'var(--accent-amber-bg)',
                  color: 'var(--accent-amber)',
                  border: '1px solid var(--accent-amber-border)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <Target size={11} /> Attempting: {attemptedProblemIds.size}
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
              {[
                { label: 'Easy', val: solvedEasy, max: easyCount, color: 'var(--status-easy)' },
                { label: 'Medium', val: solvedMedium, max: mediumCount, color: 'var(--status-medium)' },
                { label: 'Hard', val: solvedHard, max: hardCount, color: 'var(--status-hard)' },
              ].map((bar) => (
                <div key={bar.label}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px', marginBottom: '3px' }}>
                    <span style={{ color: bar.color, fontWeight: 600 }}>{bar.label}</span>
                    <span className="cr-tabular" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: '11px' }}>
                      {bar.val}/{bar.max}
                    </span>
                  </div>
                  <div style={{ height: '5px', background: 'var(--bg-tertiary)', borderRadius: '999px', overflow: 'hidden' }}>
                    <div
                      className="cr-xp-bar-fill"
                      style={{
                        height: '100%',
                        width: `${bar.max ? (bar.val / bar.max) * 100 : 0}%`,
                        background: bar.color,
                        borderRadius: '999px',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Rating & Contest Card */}
        <div
          className="cr-surface"
          style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '12px' }}
        >
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <span style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--text-secondary)' }}>Contest Rating</span>
              <Award size={15} color="var(--accent-amber)" />
            </div>

            <div className="cr-tabular" style={{ fontSize: '26px', fontWeight: 700, letterSpacing: '-0.02em', color: getRatingTier(currentUser.rating).color, marginBottom: '3px' }}>
              {currentUser.rating !== null ? formatRating(currentUser.rating) : 'Unrated'}
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              {getRatingTier(currentUser.rating).name} · <strong style={{ color: 'var(--text-secondary)' }}>@{currentUser.username}</strong>
            </div>
          </div>

          <div
            style={{
              background: liveContest ? 'var(--accent-amber-bg)' : 'var(--bg-tertiary)',
              border: `1px solid ${liveContest ? 'var(--accent-amber-border)' : 'var(--border-subtle)'}`,
              padding: '8px 10px',
              borderRadius: '8px',
              fontSize: '12px',
              color: liveContest ? 'var(--accent-amber)' : 'var(--text-secondary)',
              display: 'flex',
              alignItems: 'center',
              gap: '7px',
              fontWeight: 500,
              minWidth: 0,
            }}
          >
            <Zap size={13} style={{ flexShrink: 0 }} />
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {liveContest ? liveContest.title : 'No live contest right now'}
            </span>
          </div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div
        className="cr-surface"
        style={{
          padding: '12px 14px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '14px',
          flexWrap: 'wrap',
          gap: '10px',
        }}
      >
        <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: '340px', minWidth: 0 }}>
          <Search size={14} color="var(--text-muted)" style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
          <input
            id="problem-search"
            name="problemSearch"
            aria-label="Search problems or tags"
            type="text"
            placeholder="Search problems or tags..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ width: '100%', paddingLeft: '34px', height: '36px' }}
          />
        </div>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
          <select aria-label="Filter by status" value={selectedStatus} onChange={(e) => setSelectedStatus(e.target.value as 'All' | 'Solved' | 'Attempted' | 'Unsolved')} style={{ height: '36px', fontWeight: 500 }}>
            <option value="All">All Status</option>
            <option value="Solved">Solved</option>
            <option value="Attempted">Attempted ({attemptedProblemIds.size})</option>
            <option value="Unsolved">Unsolved</option>
          </select>

          <select aria-label="Filter by battle tier" value={selectedTier} onChange={(e) => setSelectedTier(e.target.value)} style={{ height: '36px', fontWeight: 500 }}>
            <option value="All">All Battle Tiers</option>
            {BATTLE_TIERS.slice().reverse().map((t) => (
              <option key={t.name} value={t.name}>{t.label} ({t.minRating}+)</option>
            ))}
          </select>

          <select aria-label="Filter by difficulty" value={selectedDifficulty} onChange={(e) => setSelectedDifficulty(e.target.value)} style={{ height: '36px', fontWeight: 500 }}>
            <option value="All">All Levels</option>
            <option value="Easy">Recruit / Easy</option>
            <option value="Medium">Elite / Medium</option>
            <option value="Hard">Apex / Hard</option>
          </select>

          <select aria-label="Filter by topic tag" value={selectedTag} onChange={(e) => setSelectedTag(e.target.value)} style={{ height: '36px', fontWeight: 500, minWidth: '135px' }}>
            <option value="All">All Topics</option>
            {allTags.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>

          <select aria-label="Sort problems" value={sortBy} onChange={(e) => setSortBy(e.target.value as 'default' | 'rating_asc' | 'rating_desc')} style={{ height: '36px', fontWeight: 500 }}>
            <option value="default">Default Order</option>
            <option value="rating_asc">Rating: Low → High</option>
            <option value="rating_desc">Rating: High → Low</option>
          </select>

          {hasActiveFilters && (
            <button type="button" onClick={resetFilters} className="btn-ghost" style={{ height: '36px', fontSize: '12px', padding: '0 10px' }}>
              <RotateCcw size={13} /> Reset
            </button>
          )}
        </div>
      </div>

      {/* Problems Table */}
      {filteredProblems.length === 0 ? (
        <EmptyState
          icon={<Search size={20} />}
          title="No problems match your filters"
          description="Try broadening your search query or clearing one of the active tier, status, or topic filters."
          action={
            hasActiveFilters ? (
              <button type="button" onClick={resetFilters} className="btn-secondary">
                <RotateCcw size={14} /> Reset Filters
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="cr-table-wrap">
          <table className="cr-table">
            <thead>
              <tr>
                <th style={{ width: '64px', textAlign: 'center' }}>Status</th>
                <th>Title</th>
                <th style={{ width: '115px' }}>Limits</th>
                <th style={{ width: '115px' }}>Acceptance</th>
                <th style={{ width: '165px' }}>Battle Tier</th>
                <th style={{ width: '230px' }}>Tags</th>
                <th style={{ width: '76px', textAlign: 'center' }}>Lists</th>
              </tr>
            </thead>
            <tbody>
              {filteredProblems.map((prob) => {
                const isSolved = solvedProblemIds.has(prob.id);
                const isAttempted = attemptedProblemIds.has(prob.id);
                return (
                  <tr
                    key={prob.id}
                    className="cr-row-hover"
                    onClick={() => onSelectProblem(prob)}
                    style={{ cursor: 'pointer' }}
                  >
                    <td style={{ textAlign: 'center' }}>
                      {isSolved ? (
                        <CheckCircle2 size={17} color="var(--verdict-ac)" style={{ margin: '0 auto' }} />
                      ) : isAttempted ? (
                        <span title="Attempted (not yet accepted)">
                          <Target size={16} color="var(--accent-amber)" style={{ margin: '0 auto' }} />
                        </span>
                      ) : (
                        <Circle size={16} color="var(--text-dim)" style={{ margin: '0 auto' }} />
                      )}
                    </td>
                    <td style={{ fontWeight: 600, fontSize: '13.5px', color: 'var(--text-primary)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <span>{prob.title}</span>
                        {prob.problemType === 'linked_list' && (
                          <span style={{ fontSize: '10px', fontWeight: 700, padding: '1px 7px', borderRadius: '999px', background: 'var(--accent-amber-bg)', color: 'var(--accent-amber)', border: '1px solid var(--accent-amber-border)' }}>
                            Linked List
                          </span>
                        )}
                        {prob.problemType === 'binary_tree' && (
                          <span style={{ fontSize: '10px', fontWeight: 700, padding: '1px 7px', borderRadius: '999px', background: 'var(--accent-purple-bg)', color: 'var(--accent-purple)', border: '1px solid var(--accent-purple-border)' }}>
                            Binary Tree
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="cr-tabular" style={{ fontSize: '12px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', whiteSpace: 'nowrap' }}>
                        <Clock size={12} /> {prob.timeLimitMs}ms
                      </span>
                    </td>
                    <td className="cr-tabular" style={{ fontSize: '12.5px', fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)', fontWeight: 600 }}>
                      {prob.acceptanceRate}%
                    </td>
                    <td>{getBattleBadge(prob)}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                        {prob.tags.slice(0, 2).map((tag) => (
                          <span
                            key={tag}
                            style={{
                              fontSize: '11px',
                              background: 'var(--bg-tertiary)',
                              color: 'var(--text-secondary)',
                              padding: '2px 7px',
                              borderRadius: '5px',
                              border: '1px solid var(--border-subtle)',
                              fontWeight: 500,
                            }}
                          >
                            {tag}
                          </span>
                        ))}
                        {prob.tags.length > 2 && (
                          <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>+{prob.tags.length - 2}</span>
                        )}
                      </div>
                    </td>
                    <td
                      style={{ textAlign: 'center', position: 'relative' }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      {(() => {
                        const savedCount = problemLists.filter((l) => l.problemIds.includes(prob.id)).length;
                        const isOpen = bookmarkProbId === prob.id;
                        return (
                          <div style={{ position: 'relative', display: 'inline-block' }}>
                            <button
                              type="button"
                              aria-label={savedCount > 0 ? `Saved in ${savedCount} list(s)` : 'Save to custom list'}
                              onClick={() => {
                                setBookmarkProbId(isOpen ? null : prob.id);
                                setQuickListName('');
                              }}
                              title={savedCount > 0 ? `In ${savedCount} list(s)` : 'Save to custom list'}
                              style={{
                                background: savedCount > 0 ? 'var(--accent-amber-bg)' : 'transparent',
                                border: '1px solid',
                                borderColor: savedCount > 0 ? 'var(--accent-amber-border)' : 'var(--border-subtle)',
                                borderRadius: '7px',
                                padding: '5px 8px',
                                cursor: 'pointer',
                                color: savedCount > 0 ? 'var(--accent-amber)' : 'var(--text-muted)',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px',
                                fontSize: '11px',
                                fontWeight: 700,
                              }}
                            >
                              <Bookmark size={13} fill={savedCount > 0 ? 'currentColor' : 'none'} />
                              {savedCount > 0 && <span className="cr-tabular">{savedCount}</span>}
                            </button>
                            {isOpen && (
                              <div
                                className="cr-dropdown-enter"
                                style={{
                                  position: 'absolute',
                                  right: 0,
                                  top: 'calc(100% + 6px)',
                                  width: '235px',
                                  background: 'var(--bg-secondary)',
                                  border: '1px solid var(--border-medium)',
                                  borderRadius: '10px',
                                  padding: '10px',
                                  zIndex: 80,
                                  boxShadow: 'var(--shadow-lg)',
                                  textAlign: 'left',
                                }}
                              >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                                  <span style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.04em', color: 'var(--text-primary)' }}>
                                    SAVE TO LIST
                                  </span>
                                  <button
                                    type="button"
                                    aria-label="Close list menu"
                                    onClick={() => setBookmarkProbId(null)}
                                    style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '12px' }}
                                  >
                                    ✕
                                  </button>
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', maxHeight: '150px', overflowY: 'auto', marginBottom: '8px' }}>
                                  {problemLists.length === 0 ? (
                                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', padding: '4px 0' }}>
                                      No lists yet. Create one below.
                                    </div>
                                  ) : (
                                    problemLists.map((list) => {
                                      const checked = list.problemIds.includes(prob.id);
                                      return (
                                        <button
                                          key={list.id}
                                          type="button"
                                          onClick={() => toggleProblemInList(list.id, prob.id)}
                                          style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            padding: '5px 8px',
                                            borderRadius: '6px',
                                            border: '1px solid',
                                            borderColor: checked ? 'var(--accent-amber-border)' : 'transparent',
                                            background: checked ? 'var(--accent-amber-bg)' : 'var(--bg-tertiary)',
                                            color: 'var(--text-primary)',
                                            fontSize: '12px',
                                            cursor: 'pointer',
                                          }}
                                        >
                                          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{list.name}</span>
                                          <span style={{ fontWeight: 700, color: checked ? 'var(--accent-amber)' : 'var(--text-muted)' }}>
                                            {checked ? '✓' : '+'}
                                          </span>
                                        </button>
                                      );
                                    })
                                  )}
                                </div>
                                <form
                                  onSubmit={async (e) => {
                                    e.preventDefault();
                                    const title = quickListName.trim();
                                    if (!title) return;
                                    const created = await createProblemList(title);
                                    await toggleProblemInList(created.id, prob.id);
                                    setQuickListName('');
                                  }}
                                  style={{ display: 'flex', gap: '5px' }}
                                >
                                  <input
                                    type="text"
                                    aria-label="New list name"
                                    value={quickListName}
                                    onChange={(e) => setQuickListName(e.target.value)}
                                    placeholder="New list..."
                                    style={{
                                      flex: 1,
                                      fontSize: '11.5px',
                                      padding: '4px 7px',
                                      borderRadius: '6px',
                                      border: '1px solid var(--border-subtle)',
                                      background: 'var(--bg-primary)',
                                      color: 'var(--text-primary)',
                                    }}
                                  />
                                  <button type="submit" className="btn-primary" style={{ padding: '4px 8px', fontSize: '11px' }}>
                                    Add
                                  </button>
                                </form>
                              </div>
                            )}
                          </div>
                        );
                      })()}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <AddProblemModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onProblemCreated={(newProb) => onSelectProblem(newProb)}
      />
    </div>
  );
};

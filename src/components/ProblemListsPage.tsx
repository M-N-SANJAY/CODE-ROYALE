import React, { useEffect, useState } from 'react';
import {
  Bookmark,
  Plus,
  Trash2,
  CheckCircle2,
  Target,
  Circle,
  StickyNote,
  Search,
  X,
  ArrowRight,
  FolderPlus,
} from 'lucide-react';
import { useCodeRoyale } from '../context/CodeRoyaleContext';
import { api } from '../services/api';
import { Problem, ProblemNoteSummary } from '../types';
import { getBattleTier } from '../utils/battleTiers';
import { MarkdownRenderer } from './MarkdownRenderer';
import { EmptyState } from './ui/EmptyState';
import { Skeleton } from './ui/Skeleton';

interface ProblemListsPageProps {
  onSelectProblem: (problem: Problem) => void;
}

export const ProblemListsPage: React.FC<ProblemListsPageProps> = ({ onSelectProblem }) => {
  const {
    problems,
    submissions,
    currentUser,
    problemLists,
    createProblemList,
    deleteProblemList,
    toggleProblemInList,
  } = useCodeRoyale();

  const [tab, setTab] = useState<'lists' | 'notes'>('lists');
  const [selectedListId, setSelectedListId] = useState<string>(problemLists[0]?.id || '');
  const [newListName, setNewListName] = useState('');
  const [newListDesc, setNewListDesc] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showAddProblemsModal, setShowAddProblemsModal] = useState(false);
  const [pickerSearch, setPickerSearch] = useState('');

  const [notes, setNotes] = useState<ProblemNoteSummary[]>([]);
  const [loadingNotes, setLoadingNotes] = useState(false);
  const [expandedNoteId, setExpandedNoteId] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedListId && problemLists.length > 0) {
      setSelectedListId(problemLists[0].id);
    } else if (selectedListId && !problemLists.some((l) => l.id === selectedListId)) {
      setSelectedListId(problemLists[0]?.id || '');
    }
  }, [problemLists, selectedListId]);

  const loadAllNotes = async () => {
    setLoadingNotes(true);
    try {
      const res = await api.getAllNotes();
      setNotes(res.notes);
    } catch {
      setNotes([]);
    } finally {
      setLoadingNotes(false);
    }
  };

  useEffect(() => {
    if (tab === 'notes') {
      loadAllNotes();
    }
  }, [tab]);

  const solvedSet = new Set(
    submissions.filter((s) => s.userId === currentUser.id && s.verdict === 'ACCEPTED').map((s) => s.problemId)
  );
  const attemptedSet = new Set(
    submissions.filter((s) => s.userId === currentUser.id && !solvedSet.has(s.problemId)).map((s) => s.problemId)
  );

  const selectedList = problemLists.find((l) => l.id === selectedListId) || null;
  const selectedProblems = (selectedList?.problemIds || [])
    .map((pid) => problems.find((p) => p.id === pid))
    .filter(Boolean) as Problem[];

  const handleCreateList = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newListName.trim()) return;
    const created = await createProblemList(newListName.trim(), newListDesc.trim());
    setNewListName('');
    setNewListDesc('');
    setShowCreateForm(false);
    setSelectedListId(created.id);
  };

  useEffect(() => {
    if (!showAddProblemsModal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowAddProblemsModal(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showAddProblemsModal]);

  return (
    <div className="cr-container">
      <div className="cr-page-header">
        <div>
          <h1 className="cr-page-title" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Bookmark size={22} color="var(--accent-amber)" />
            Problem Lists &amp; Revision Notes
          </h1>
          <p className="cr-page-subtitle">
            Organize custom problem collections for targeted training and review your saved problem notes anytime.
          </p>
        </div>

        <button type="button" onClick={() => { setTab('lists'); setShowCreateForm(true); }} className="btn-primary">
          <Plus size={15} /> Create Problem List
        </button>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '4px', borderBottom: '1px solid var(--border-subtle)', marginBottom: '20px', overflowX: 'auto' }}>
        <button
          type="button"
          onClick={() => setTab('lists')}
          style={{
            background: tab === 'lists' ? 'var(--bg-secondary)' : 'transparent',
            color: tab === 'lists' ? 'var(--accent-amber)' : 'var(--text-secondary)',
            border: 'none',
            borderBottom: tab === 'lists' ? '2px solid var(--accent-amber)' : '2px solid transparent',
            padding: '10px 16px',
            cursor: 'pointer',
            fontWeight: 600,
            fontSize: '13.5px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '7px',
            whiteSpace: 'nowrap',
          }}
        >
          <Bookmark size={14} /> My Lists ({problemLists.length})
        </button>

        <button
          type="button"
          onClick={() => setTab('notes')}
          style={{
            background: tab === 'notes' ? 'var(--bg-secondary)' : 'transparent',
            color: tab === 'notes' ? 'var(--accent-amber)' : 'var(--text-secondary)',
            border: 'none',
            borderBottom: tab === 'notes' ? '2px solid var(--accent-amber)' : '2px solid transparent',
            padding: '10px 16px',
            cursor: 'pointer',
            fontWeight: 600,
            fontSize: '13.5px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '7px',
            whiteSpace: 'nowrap',
          }}
        >
          <StickyNote size={14} /> Revision Notes
        </button>
      </div>

      {showCreateForm && (
        <form onSubmit={handleCreateList} className="cr-surface cr-dropdown-enter" style={{ padding: '16px 18px', marginBottom: '18px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '14.5px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>New Custom Problem List</h3>
            <button type="button" aria-label="Close create list form" onClick={() => setShowCreateForm(false)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', padding: '4px' }}>
              <X size={16} />
            </button>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
            <input
              id="new-list-name"
              name="newListName"
              aria-label="List name"
              type="text"
              placeholder="List Name (e.g. Core 75 / DP Mastery)"
              value={newListName}
              onChange={(e) => setNewListName(e.target.value)}
              style={{ flex: '1 1 200px', minWidth: 0 }}
              required
            />
            <input
              id="new-list-desc"
              name="newListDescription"
              aria-label="List description"
              type="text"
              placeholder="Description (optional)"
              value={newListDesc}
              onChange={(e) => setNewListDesc(e.target.value)}
              style={{ flex: '1.4 1 220px', minWidth: 0 }}
            />
            <button type="submit" className="btn-primary">Create</button>
          </div>
        </form>
      )}

      {tab === 'lists' ? (
        problemLists.length === 0 ? (
          <EmptyState
            icon={<FolderPlus size={22} />}
            title="No Problem Lists Created Yet"
            description="Create custom lists to group problems by topic, contest preparation, or revision priority."
            action={
              <button type="button" onClick={() => setShowCreateForm(true)} className="btn-primary">
                <Plus size={15} /> Create Your First List
              </button>
            }
          />
        ) : (
          <div className="cr-split-sidebar">
            {/* Sidebar Lists */}
            <div className="cr-stagger" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {problemLists.map((list) => {
                const active = list.id === selectedListId;
                const solvedInList = list.problemIds.filter((pid) => solvedSet.has(pid)).length;
                const total = list.problemIds.length;
                const pct = total > 0 ? Math.round((solvedInList / total) * 100) : 0;

                return (
                  <div
                    key={list.id}
                    onClick={() => setSelectedListId(list.id)}
                    className="cr-surface cr-card-interactive"
                    style={{
                      padding: '14px 16px',
                      cursor: 'pointer',
                      borderColor: active ? 'var(--accent-amber-border)' : undefined,
                      background: active ? 'var(--accent-amber-bg)' : undefined,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <div style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text-primary)', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{list.name}</div>
                      <button
                        type="button"
                        aria-label={`Delete list ${list.name}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (window.confirm(`Delete list "${list.name}"?`)) {
                            deleteProblemList(list.id);
                          }
                        }}
                        style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '2px', flexShrink: 0 }}
                        title="Delete list"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    {list.description && (
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>{list.description}</div>
                    )}
                    <div style={{ height: '5px', background: 'var(--bg-tertiary)', borderRadius: '999px', overflow: 'hidden', marginBottom: '6px' }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: 'var(--verdict-ac)' }} />
                    </div>
                    <div className="cr-tabular" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px', color: 'var(--text-secondary)', fontWeight: 600 }}>
                      <span>{solvedInList}/{total} solved</span>
                      <span style={{ fontFamily: 'var(--font-mono)' }}>{pct}%</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Selected List Contents */}
            {selectedList && (
              <div className="cr-surface" style={{ padding: '18px 20px', minWidth: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
                  <div style={{ minWidth: 0 }}>
                    <h2 style={{ fontSize: '18px', fontWeight: 700, letterSpacing: '-0.015em', color: 'var(--text-primary)', margin: 0 }}>{selectedList.name}</h2>
                    <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', margin: '3px 0 0' }}>
                      {selectedList.description || `${selectedProblems.length} problem(s) in this collection`}
                    </p>
                  </div>
                  <button type="button" onClick={() => setShowAddProblemsModal(true)} className="btn-secondary" style={{ fontSize: '12.5px' }}>
                    <Plus size={14} color="var(--accent-amber)" /> Add Problems
                  </button>
                </div>

                {selectedProblems.length === 0 ? (
                  <EmptyState
                    icon={<Bookmark size={18} />}
                    title="This list is empty"
                    description="Click Add Problems above or bookmark any problem directly from the Arsenal Problemset."
                    action={
                      <button type="button" onClick={() => setShowAddProblemsModal(true)} className="btn-secondary">
                        <Plus size={14} /> Add Problems
                      </button>
                    }
                  />
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {selectedProblems.map((prob) => {
                      const isSolved = solvedSet.has(prob.id);
                      const isAttempted = attemptedSet.has(prob.id);
                      const tier = getBattleTier(prob.problemRating);
                      return (
                        <div
                          key={prob.id}
                          style={{
                            background: 'var(--bg-primary)',
                            border: '1px solid var(--border-subtle)',
                            borderRadius: '9px',
                            padding: '12px 14px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '12px',
                            flexWrap: 'wrap',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0, flex: '1 1 200px' }}>
                            {isSolved ? (
                              <CheckCircle2 size={17} color="var(--verdict-ac)" style={{ flexShrink: 0 }} />
                            ) : isAttempted ? (
                              <Target size={16} color="var(--accent-amber)" style={{ flexShrink: 0 }} />
                            ) : (
                              <Circle size={16} color="var(--text-dim)" style={{ flexShrink: 0 }} />
                            )}
                            <div style={{ minWidth: 0 }}>
                              <div
                                onClick={() => onSelectProblem(prob)}
                                style={{ fontWeight: 600, fontSize: '13.5px', color: 'var(--text-primary)', cursor: 'pointer' }}
                              >
                                {prob.title}
                              </div>
                              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '3px', flexWrap: 'wrap' }}>
                                <span className="cr-tabular" style={{ fontSize: '10.5px', fontWeight: 700, color: tier.color }}>
                                  {tier.label} · {prob.problemRating ?? 1000}
                                </span>
                                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                                  {prob.tags.slice(0, 3).join(', ')}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                            <button type="button" onClick={() => onSelectProblem(prob)} className="btn-secondary" style={{ padding: '5px 11px', fontSize: '12px' }}>
                              Solve <ArrowRight size={13} />
                            </button>
                            <button
                              type="button"
                              aria-label={`Remove ${prob.title} from list`}
                              onClick={() => toggleProblemInList(selectedList.id, prob.id)}
                              className="btn-danger"
                              style={{ padding: '5px 8px', fontSize: '12px' }}
                              title="Remove from list"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )
      ) : (
        /* Revision Notes Tab */
        <div>
          {loadingNotes ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {[0, 1, 2].map((i) => (
                <div key={i} className="cr-surface" style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                    <Skeleton width={220} height={18} />
                    <Skeleton width={120} height={26} />
                  </div>
                  <Skeleton width="100%" height={72} borderRadius={8} />
                </div>
              ))}
            </div>
          ) : notes.length === 0 ? (
            <EmptyState
              icon={<StickyNote size={22} />}
              title="No Revision Notes Yet"
              description="Open any problem and switch to the Notes tab to record key insights, edge cases, and complexity observations."
            />
          ) : (
            <div className="cr-stagger" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {notes.map((n) => {
                const prob = problems.find((p) => p.id === n.problemId);
                const tier = getBattleTier(n.problemRating);
                const isExpanded = expandedNoteId === n.problemId;
                return (
                  <div key={n.problemId} className="cr-surface" style={{ padding: '16px 18px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '10px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                        <span style={{ fontWeight: 700, fontSize: '14.5px', color: 'var(--text-primary)' }}>{n.problemTitle}</span>
                        <span className="cr-tabular" style={{ fontSize: '11px', fontWeight: 700, color: tier.color, background: tier.bg, border: `1px solid ${tier.border}`, padding: '1px 8px', borderRadius: '999px' }}>
                          {tier.label} · {n.problemRating}
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                          Updated {new Date(n.updatedAt).toLocaleString()}
                        </span>
                        <button
                          type="button"
                          onClick={() => setExpandedNoteId(isExpanded ? null : n.problemId)}
                          className="btn-secondary"
                          style={{ padding: '4px 10px', fontSize: '11.5px' }}
                        >
                          {isExpanded ? 'Collapse' : 'Expand'}
                        </button>
                        {prob && (
                          <button type="button" onClick={() => onSelectProblem(prob)} className="btn-primary" style={{ padding: '4px 11px', fontSize: '11.5px' }}>
                            Open Problem
                          </button>
                        )}
                      </div>
                    </div>
                    <div
                      style={{
                        background: 'var(--bg-primary)',
                        border: '1px solid var(--border-subtle)',
                        padding: '12px 14px',
                        borderRadius: '8px',
                        maxHeight: isExpanded ? 'none' : '130px',
                        overflow: 'hidden',
                      }}
                    >
                      <MarkdownRenderer content={n.content} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Add Problems to List Modal */}
      {showAddProblemsModal && selectedList && (
        <div
          className="cr-modal-backdrop"
          onClick={() => setShowAddProblemsModal(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.72)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2500,
            padding: '16px',
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Add problems to ${selectedList.name}`}
            className="cr-modal-panel"
            onClick={(e) => e.stopPropagation()}
            style={{
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-medium)',
              borderRadius: '12px',
              width: '100%',
              maxWidth: '640px',
              maxHeight: '82vh',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: 'var(--shadow-lg)',
              overflow: 'hidden',
            }}
          >
            <div style={{ padding: '14px 18px', background: 'var(--bg-tertiary)', borderBottom: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
              <h3 style={{ fontWeight: 700, fontSize: '15px', margin: 0, color: 'var(--text-primary)' }}>Add Problems to &ldquo;{selectedList.name}&rdquo;</h3>
              <button type="button" aria-label="Close modal" onClick={() => setShowAddProblemsModal(false)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', padding: '4px' }}>
                <X size={18} />
              </button>
            </div>
            <div style={{ padding: '12px 18px', borderBottom: '1px solid var(--border-subtle)' }}>
              <div style={{ position: 'relative' }}>
                <Search size={14} color="var(--text-muted)" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                <input
                  id="list-picker-search"
                  name="listPickerSearch"
                  aria-label="Search problems to add"
                  type="text"
                  placeholder="Search problems..."
                  value={pickerSearch}
                  onChange={(e) => setPickerSearch(e.target.value)}
                  style={{ width: '100%', paddingLeft: '32px', height: '36px' }}
                />
              </div>
            </div>
            <div style={{ flex: 1, overflowY: 'auto', padding: '12px 18px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {problems
                .filter((p) => p.title.toLowerCase().includes(pickerSearch.toLowerCase()))
                .map((p) => {
                  const inList = selectedList.problemIds.includes(p.id);
                  return (
                    <button
                      type="button"
                      key={p.id}
                      onClick={() => toggleProblemInList(selectedList.id, p.id)}
                      style={{
                        padding: '10px 12px',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        background: inList ? 'var(--accent-amber-bg)' : 'var(--bg-primary)',
                        border: inList ? '1px solid var(--accent-amber-border)' : '1px solid var(--border-subtle)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '10px',
                        textAlign: 'left',
                      }}
                    >
                      <span style={{ fontWeight: 600, fontSize: '13px', color: 'var(--text-primary)' }}>{p.title}</span>
                      <span style={{ fontSize: '11.5px', fontWeight: 700, color: inList ? 'var(--accent-amber)' : 'var(--text-secondary)', flexShrink: 0 }}>
                        {inList ? 'Added ✓' : '+ Add'}
                      </span>
                    </button>
                  );
                })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

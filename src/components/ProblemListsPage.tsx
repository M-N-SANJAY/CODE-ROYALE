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

  return (
    <div style={{ maxWidth: '1320px', margin: '0 auto', padding: '28px 24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '22px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: 900, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Bookmark size={25} color="var(--accent-amber)" />
            Problem Lists &amp; Revision Notes
          </h1>
          <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', marginTop: '3px' }}>
            Organize custom problem collections for targeted training and review your saved problem notes anytime.
          </p>
        </div>

        <button onClick={() => { setTab('lists'); setShowCreateForm(true); }} className="btn-primary">
          <Plus size={15} /> Create Problem List
        </button>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '6px', borderBottom: '1px solid var(--border-subtle)', marginBottom: '22px' }}>
        <button
          onClick={() => setTab('lists')}
          style={{
            background: tab === 'lists' ? 'var(--bg-secondary)' : 'transparent',
            color: tab === 'lists' ? 'var(--accent-amber)' : 'var(--text-secondary)',
            border: 'none',
            borderBottom: tab === 'lists' ? '2px solid var(--accent-amber)' : '2px solid transparent',
            padding: '10px 18px',
            cursor: 'pointer',
            fontWeight: 700,
            fontSize: '13.5px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '7px',
          }}
        >
          <Bookmark size={15} /> My Lists ({problemLists.length})
        </button>

        <button
          onClick={() => setTab('notes')}
          style={{
            background: tab === 'notes' ? 'var(--bg-secondary)' : 'transparent',
            color: tab === 'notes' ? 'var(--accent-amber)' : 'var(--text-secondary)',
            border: 'none',
            borderBottom: tab === 'notes' ? '2px solid var(--accent-amber)' : '2px solid transparent',
            padding: '10px 18px',
            cursor: 'pointer',
            fontWeight: 700,
            fontSize: '13.5px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '7px',
          }}
        >
          <StickyNote size={15} /> Revision Notes
        </button>
      </div>

      {showCreateForm && (
        <form onSubmit={handleCreateList} className="royale-card cr-dropdown-enter" style={{ padding: '18px', marginBottom: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)' }}>New Custom Problem List</h3>
            <button type="button" onClick={() => setShowCreateForm(false)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
              <X size={17} />
            </button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr auto', gap: '10px', alignItems: 'center' }}>
            <input
              type="text"
              placeholder="List Name (e.g. Blind 75 / DP Mastery)"
              value={newListName}
              onChange={(e) => setNewListName(e.target.value)}
              required
            />
            <input
              type="text"
              placeholder="Description (optional)"
              value={newListDesc}
              onChange={(e) => setNewListDesc(e.target.value)}
            />
            <button type="submit" className="btn-primary">Create</button>
          </div>
        </form>
      )}

      {tab === 'lists' ? (
        problemLists.length === 0 ? (
          <div className="royale-card" style={{ padding: '48px 24px', textAlign: 'center' }}>
            <FolderPlus size={42} color="var(--accent-amber)" style={{ margin: '0 auto 12px' }} />
            <h3 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text-primary)' }}>No Problem Lists Created Yet</h3>
            <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', marginTop: '6px', marginBottom: '16px' }}>
              Create lists to group problems by topic, contest prep, or revision priority.
            </p>
            <button onClick={() => setShowCreateForm(true)} className="btn-primary">
              <Plus size={15} /> Create Your First List
            </button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '310px 1fr', gap: '20px', alignItems: 'start' }}>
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
                    className="royale-card cr-card-interactive"
                    style={{
                      padding: '14px 16px',
                      cursor: 'pointer',
                      borderColor: active ? 'var(--accent-amber-border)' : undefined,
                      background: active ? 'var(--accent-amber-bg)' : undefined,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                      <div style={{ fontWeight: 800, fontSize: '14.5px', color: 'var(--text-primary)' }}>{list.name}</div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (window.confirm(`Delete list "${list.name}"?`)) {
                            deleteProblemList(list.id);
                          }
                        }}
                        style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '2px' }}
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
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px', color: 'var(--text-secondary)', fontWeight: 600 }}>
                      <span>{solvedInList}/{total} solved</span>
                      <span>{pct}%</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Selected List Contents */}
            {selectedList && (
              <div className="royale-card" style={{ padding: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
                  <div>
                    <h2 style={{ fontSize: '19px', fontWeight: 800, color: 'var(--text-primary)' }}>{selectedList.name}</h2>
                    <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                      {selectedList.description || `${selectedProblems.length} problem(s) in this collection`}
                    </p>
                  </div>
                  <button onClick={() => setShowAddProblemsModal(true)} className="btn-secondary" style={{ fontSize: '12.5px' }}>
                    <Plus size={14} color="var(--accent-amber)" /> Add Problems
                  </button>
                </div>

                {selectedProblems.length === 0 ? (
                  <div style={{ padding: '36px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13.5px', background: 'var(--bg-tertiary)', borderRadius: '10px' }}>
                    This list is empty. Click <strong>Add Problems</strong> or bookmark problems directly from the Arsenal.
                  </div>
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
                            background: 'var(--bg-tertiary)',
                            border: '1px solid var(--border-subtle)',
                            borderRadius: '10px',
                            padding: '12px 14px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '12px',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                            {isSolved ? (
                              <CheckCircle2 size={18} color="var(--verdict-ac)" />
                            ) : isAttempted ? (
                              <Target size={17} color="var(--accent-amber)" />
                            ) : (
                              <Circle size={17} color="var(--text-dim)" />
                            )}
                            <div style={{ minWidth: 0 }}>
                              <div
                                onClick={() => onSelectProblem(prob)}
                                style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text-primary)', cursor: 'pointer' }}
                              >
                                {prob.title}
                              </div>
                              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '3px', flexWrap: 'wrap' }}>
                                <span style={{ fontSize: '10.5px', fontWeight: 800, color: tier.color }}>
                                  {tier.label} • {prob.problemRating ?? 1000}
                                </span>
                                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                                  {prob.tags.slice(0, 3).join(', ')}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <button onClick={() => onSelectProblem(prob)} className="btn-secondary" style={{ padding: '5px 11px', fontSize: '12px' }}>
                              Solve <ArrowRight size={13} />
                            </button>
                            <button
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
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>Loading your revision notes...</div>
          ) : notes.length === 0 ? (
            <div className="royale-card" style={{ padding: '44px 24px', textAlign: 'center', color: 'var(--text-muted)' }}>
              <StickyNote size={40} color="var(--accent-amber)" style={{ margin: '0 auto 12px' }} />
              <h3 style={{ fontSize: '17px', fontWeight: 800, color: 'var(--text-primary)' }}>No Revision Notes Yet</h3>
              <p style={{ fontSize: '13px', marginTop: '4px' }}>
                Open any problem and switch to the <strong>Notes</strong> tab to record key insights, edge cases, and complexity tricks.
              </p>
            </div>
          ) : (
            <div className="cr-stagger" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {notes.map((n) => {
                const prob = problems.find((p) => p.id === n.problemId);
                const tier = getBattleTier(n.problemRating);
                const isExpanded = expandedNoteId === n.problemId;
                return (
                  <div key={n.problemId} className="royale-card cr-card-interactive" style={{ padding: '16px 18px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '10px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontWeight: 800, fontSize: '15px', color: 'var(--text-primary)' }}>{n.problemTitle}</span>
                        <span style={{ fontSize: '11px', fontWeight: 800, color: tier.color, background: tier.bg, border: `1px solid ${tier.border}`, padding: '1px 8px', borderRadius: '999px' }}>
                          {tier.label} • {n.problemRating}
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                          Updated {new Date(n.updatedAt).toLocaleString()}
                        </span>
                        <button
                          onClick={() => setExpandedNoteId(isExpanded ? null : n.problemId)}
                          className="btn-secondary"
                          style={{ padding: '4px 10px', fontSize: '11.5px' }}
                        >
                          {isExpanded ? 'Collapse' : 'Expand'}
                        </button>
                        {prob && (
                          <button onClick={() => onSelectProblem(prob)} className="btn-primary" style={{ padding: '4px 11px', fontSize: '11.5px' }}>
                            Open Problem
                          </button>
                        )}
                      </div>
                    </div>
                    <div
                      style={{
                        background: 'var(--bg-tertiary)',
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
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.75)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2500,
            padding: '20px',
          }}
        >
          <div
            style={{
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-medium)',
              borderRadius: '14px',
              width: '100%',
              maxWidth: '640px',
              maxHeight: '82vh',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
            }}
          >
            <div style={{ padding: '14px 18px', background: 'var(--bg-tertiary)', borderBottom: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontWeight: 800, fontSize: '15.5px' }}>Add Problems to "{selectedList.name}"</h3>
              <button onClick={() => setShowAddProblemsModal(false)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>
            <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border-subtle)' }}>
              <div style={{ position: 'relative' }}>
                <Search size={14} color="var(--text-muted)" style={{ position: 'absolute', left: '10px', top: '10px' }} />
                <input
                  type="text"
                  placeholder="Search problems..."
                  value={pickerSearch}
                  onChange={(e) => setPickerSearch(e.target.value)}
                  style={{ width: '100%', paddingLeft: '32px', height: '34px' }}
                />
              </div>
            </div>
            <div style={{ flex: 1, overflowY: 'auto', padding: '12px 18px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {problems
                .filter((p) => p.title.toLowerCase().includes(pickerSearch.toLowerCase()))
                .map((p) => {
                  const inList = selectedList.problemIds.includes(p.id);
                  return (
                    <div
                      key={p.id}
                      onClick={() => toggleProblemInList(selectedList.id, p.id)}
                      style={{
                        padding: '10px 12px',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        background: inList ? 'var(--accent-amber-bg)' : 'var(--bg-tertiary)',
                        border: inList ? '1px solid var(--accent-amber-border)' : '1px solid var(--border-subtle)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <span style={{ fontWeight: 700, fontSize: '13px', color: 'var(--text-primary)' }}>{p.title}</span>
                      <span style={{ fontSize: '11.5px', fontWeight: 700, color: inList ? 'var(--accent-amber)' : 'var(--text-secondary)' }}>
                        {inList ? 'Added ✓' : '+ Add'}
                      </span>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import {
  Sliders,
  Code,
  Trophy,
  Plus,
  Edit3,
  Trash2,
  Search,
  Clock,
  Cpu,
  Shield,
  Users,
  Play,
  Square,
  Lock,
  Award,
} from 'lucide-react';
import { useCodeRoyale } from '../context/CodeRoyaleContext';
import { Contest } from '../types';
import { getBattleTier } from '../utils/battleTiers';
import { ProblemEditor } from './admin/ProblemEditor';
import { ContestEditor } from './admin/ContestEditor';
import { EmptyState } from './ui/EmptyState';
import { InlineNotice } from './ui/InlineNotice';

interface AdminStudioProps {
  initialAction?: 'create-contest' | 'create-problem' | null;
  onActionHandled?: () => void;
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
  const [searchTerm, setSearchTerm] = useState('');
  const [diffFilter, setDiffFilter] = useState<string>('All');
  const [bannerMsg, setBannerMsg] = useState('');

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

  if (currentUser.role !== 'admin' && currentUser.role !== 'owner') {
    return (
      <div
        style={{
          maxWidth: '640px',
          margin: '60px auto',
          padding: '40px',
          textAlign: 'center',
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border-subtle)',
          borderRadius: '16px',
        }}
      >
        <Shield size={44} color="var(--verdict-wa)" style={{ margin: '0 auto 14px' }} />
        <h2 style={{ fontSize: '22px', fontWeight: 800, color: 'var(--text-primary)' }}>
          Admin Access Required
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '6px' }}>
          Problem authoring and contest management are restricted to <strong>Admin</strong> and{' '}
          <strong>Owner</strong> roles.
        </p>
      </div>
    );
  }

  const showNotice = (msg: string) => {
    setBannerMsg(msg);
    setTimeout(() => setBannerMsg(''), 5000);
  };

  const getBattleBadge = (rating?: number) => {
    const tier = getBattleTier(rating);
    return (
      <span
        className="cr-tabular"
        style={{
          color: tier.color,
          background: tier.bg,
          border: `1px solid ${tier.border}`,
          padding: '2px 9px',
          borderRadius: '999px',
          fontSize: '11px',
          fontWeight: 700,
          whiteSpace: 'nowrap',
          display: 'inline-flex',
          alignItems: 'center',
        }}
      >
        {tier.label} · {rating ?? 1000}
      </span>
    );
  };

  const getContestStatusBadge = (status: Contest['status']) => {
    if (status === 'LIVE') {
      return (
        <span
          style={{
            background: 'var(--verdict-ac-bg)',
            color: 'var(--verdict-ac)',
            border: '1px solid var(--verdict-ac-border)',
            padding: '2px 9px',
            borderRadius: '999px',
            fontSize: '11px',
            fontWeight: 800,
          }}
        >
          LIVE
        </span>
      );
    }
    if (status === 'UPCOMING') {
      return (
        <span
          style={{
            background: 'var(--accent-purple-bg)',
            color: 'var(--accent-purple)',
            border: '1px solid var(--accent-purple-border)',
            padding: '2px 9px',
            borderRadius: '999px',
            fontSize: '11px',
            fontWeight: 800,
          }}
        >
          UPCOMING
        </span>
      );
    }
    return (
      <span
        style={{
          background: 'var(--bg-tertiary)',
          color: 'var(--text-muted)',
          border: '1px solid var(--border-subtle)',
          padding: '2px 9px',
          borderRadius: '999px',
          fontSize: '11px',
          fontWeight: 700,
        }}
      >
        ENDED
      </span>
    );
  };

  const filteredProblems = problems.filter((p) => {
    const matchesSearch =
      p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.tags.some((t) => t.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesDiff = diffFilter === 'All' || p.difficulty === diffFilter;
    return matchesSearch && matchesDiff;
  });

  if (editingProblemId !== undefined) {
    return (
      <div className="cr-container">
        <div className="cr-page-header">
          <div>
            <h1 className="cr-page-title">
              {editingProblemId ? 'Edit Problem' : 'Create Custom Problem'}
            </h1>
            <p className="cr-page-subtitle">
              Configure problem structure (Function, Linked List, Binary Tree, or Stdin/Stdout), starter templates, and sample/hidden test cases with Match-Any-Testcase support.
            </p>
          </div>
        </div>

        <ProblemEditor
          initialProblemId={editingProblemId}
          onCancel={() => setEditingProblemId(undefined)}
          onSaved={async (saved) => {
            await refreshProblems();
            setEditingProblemId(undefined);
            showNotice(`Problem "${saved.title}" saved successfully.`);
          }}
        />
      </div>
    );
  }

  if (editingContest !== undefined) {
    return (
      <div className="cr-container">
        <div className="cr-page-header">
          <div>
            <h1 className="cr-page-title">
              {editingContest ? 'Edit Contest' : 'Create New Contest'}
            </h1>
            <p className="cr-page-subtitle">
              Schedule timings, set penalty time and partial marking rules, attach platform or custom problems, and configure Sentinel anti-cheat.
            </p>
          </div>
        </div>

        <ContestEditor
          initialContest={editingContest}
          onCancel={() => setEditingContest(undefined)}
          onSaved={async (saved) => {
            await refreshContests();
            setEditingContest(undefined);
            showNotice(`Contest "${saved.title}" saved successfully.`);
          }}
        />
      </div>
    );
  }

  return (
    <div className="cr-container">
      {/* Header */}
      <div className="cr-page-header">
        <div>
          <h1 className="cr-page-title" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Sliders size={22} color="var(--accent-amber)" />
            CODE ROYALE Admin Studio
          </h1>
          <p className="cr-page-subtitle">
            Author function, Linked List, and Binary Tree challenges and manage rated or unrated contests.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button type="button" onClick={() => setEditingProblemId(null)} className="btn-secondary">
            <Plus size={15} color="var(--accent-amber)" /> Create Problem
          </button>
          <button type="button" onClick={() => setEditingContest(null)} className="btn-primary">
            <Plus size={15} /> Create Contest
          </button>
        </div>
      </div>

      {bannerMsg && (
        <div style={{ marginBottom: '16px' }}>
          <InlineNotice variant="success" onDismiss={() => setBannerMsg('')}>
            {bannerMsg}
          </InlineNotice>
        </div>
      )}

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '4px', borderBottom: '1px solid var(--border-subtle)', marginBottom: '18px', overflowX: 'auto' }}>
        <button
          type="button"
          onClick={() => setActiveTab('problems')}
          style={{
            background: activeTab === 'problems' ? 'var(--bg-secondary)' : 'transparent',
            color: activeTab === 'problems' ? 'var(--accent-amber)' : 'var(--text-secondary)',
            border: 'none',
            borderBottom: activeTab === 'problems' ? '2px solid var(--accent-amber)' : '2px solid transparent',
            padding: '10px 16px',
            cursor: 'pointer',
            fontWeight: 600,
            fontSize: '13.5px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            whiteSpace: 'nowrap',
          }}
        >
          <Code size={14} /> Problems Bank ({problems.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('contests')}
          style={{
            background: activeTab === 'contests' ? 'var(--bg-secondary)' : 'transparent',
            color: activeTab === 'contests' ? 'var(--accent-amber)' : 'var(--text-secondary)',
            border: 'none',
            borderBottom: activeTab === 'contests' ? '2px solid var(--accent-amber)' : '2px solid transparent',
            padding: '10px 16px',
            cursor: 'pointer',
            fontWeight: 600,
            fontSize: '13.5px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            whiteSpace: 'nowrap',
          }}
        >
          <Trophy size={14} /> Contests Manager ({contests.length})
        </button>
      </div>

      {/* TAB 1: PROBLEMS BANK */}
      {activeTab === 'problems' && (
        <div>
          <div className="cr-surface" style={{ padding: '12px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', gap: '10px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap', flex: '1 1 240px', minWidth: 0 }}>
              <div style={{ position: 'relative', flex: '1 1 220px', maxWidth: '320px', minWidth: 0 }}>
                <Search size={14} color="var(--text-muted)" style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                <input
                  id="admin-problem-search"
                  name="adminProblemSearch"
                  aria-label="Search problems or tags"
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search problems or tags..."
                  style={{ width: '100%', paddingLeft: '34px', height: '36px' }}
                />
              </div>

              <select
                aria-label="Filter by difficulty"
                value={diffFilter}
                onChange={(e) => setDiffFilter(e.target.value)}
                style={{ height: '36px', fontWeight: 500 }}
              >
                <option value="All">All Difficulties</option>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>

            <button type="button" onClick={() => setEditingProblemId(null)} className="btn-primary">
              <Plus size={15} /> New Problem
            </button>
          </div>

          <div className="cr-table-wrap">
            <table className="cr-table">
              <thead>
                <tr>
                  <th>Problem</th>
                  <th>Structure</th>
                  <th>Battle Tier</th>
                  <th>Limits</th>
                  <th>Test Cases</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProblems.map((p) => {
                  const hiddenCnt = p.hiddenTestCasesCount ?? p.hiddenTestCases.length;
                  return (
                    <tr key={p.id}>
                      <td>
                        <div style={{ fontWeight: 600, fontSize: '13.5px', color: 'var(--text-primary)' }}>
                          {p.title}
                        </div>
                        <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '2px' }}>
                          {p.tags.join(', ')}
                        </div>
                      </td>
                      <td style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600, whiteSpace: 'nowrap' }}>
                        {p.problemType === 'linked_list'
                          ? 'Linked List'
                          : p.problemType === 'binary_tree'
                          ? 'Binary Tree'
                          : p.problemType === 'stdio'
                          ? 'Stdin/Stdout'
                          : 'Function'}
                      </td>
                      <td>{getBattleBadge(p.problemRating)}</td>
                      <td className="cr-tabular" style={{ fontSize: '12px', fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <Clock size={12} /> {p.timeLimitMs}ms
                          </span>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <Cpu size={12} /> {p.memoryLimitMb}MB
                          </span>
                        </div>
                      </td>
                      <td className="cr-tabular" style={{ fontSize: '12.5px', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                        <strong>{p.sampleTestCases.length}</strong> sample · <strong>{hiddenCnt}</strong> hidden
                      </td>
                      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'inline-flex', gap: '8px' }}>
                          <button
                            type="button"
                            onClick={() => setEditingProblemId(p.id)}
                            className="btn-secondary"
                            style={{ padding: '5px 10px', fontSize: '12px' }}
                          >
                            <Edit3 size={13} /> Edit
                          </button>
                          <button
                            type="button"
                            aria-label={`Delete ${p.title}`}
                            onClick={async () => {
                              if (window.confirm(`Delete problem "${p.title}"?`)) {
                                await deleteProblem(p.id);
                                showNotice(`Deleted problem "${p.title}".`);
                              }
                            }}
                            className="btn-danger"
                            style={{ padding: '5px 10px', fontSize: '12px' }}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: CONTESTS MANAGER */}
      {activeTab === 'contests' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="button" onClick={() => setEditingContest(null)} className="btn-primary">
              <Plus size={15} /> Create Contest
            </button>
          </div>

          {contests.length === 0 ? (
            <EmptyState
              icon={<Trophy size={20} />}
              title="No contests created yet"
              description="Click Create Contest to configure timings, penalties, partial marking, and attach problems."
              action={
                <button type="button" onClick={() => setEditingContest(null)} className="btn-primary">
                  <Plus size={15} /> Create Contest
                </button>
              }
            />
          ) : (
            contests.map((c) => (
              <div
                key={c.id}
                className="cr-surface"
                style={{
                  padding: '16px 18px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '14px',
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ flex: '1 1 240px', minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px', flexWrap: 'wrap' }}>
                    {getContestStatusBadge(c.status)}
                    <span style={{ fontSize: '11px', fontWeight: 700, padding: '2px 8px', borderRadius: '999px', background: c.isRated ? 'var(--accent-amber-bg)' : 'var(--bg-tertiary)', color: c.isRated ? 'var(--accent-amber)' : 'var(--text-muted)' }}>
                      {c.isRated ? (c.ratingsFinalized ? 'Rated • Finalized' : 'Rated') : 'Unrated'}
                    </span>
                    <span style={{ fontSize: '11px', fontWeight: 600, padding: '2px 8px', borderRadius: '999px', background: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}>
                      Penalty: {c.penaltyMinutes}m
                    </span>
                    <span style={{ fontSize: '11px', fontWeight: 600, padding: '2px 8px', borderRadius: '999px', background: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}>
                      {c.allowPartialScoring ? 'Partial Marking' : 'All-or-Nothing'}
                    </span>
                    {c.isPrivate && (
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          fontSize: '11px',
                          fontWeight: 700,
                          color: 'var(--accent-purple)',
                          background: 'var(--accent-purple-bg)',
                          border: '1px solid var(--accent-purple-border)',
                          padding: '2px 8px',
                          borderRadius: '999px',
                        }}
                      >
                        <Lock size={11} /> PIN: {c.accessCode}
                      </span>
                    )}
                    <span style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                      {c.problems.length} problems • {c.durationMinutes} mins
                    </span>
                  </div>

                  <h3 style={{ fontSize: '17px', fontWeight: 800, color: 'var(--text-primary)' }}>{c.title}</h3>
                  <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginTop: '3px' }}>
                    {new Date(c.startTime).toLocaleString()} → {new Date(c.endTime).toLocaleString()}
                  </p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '12.5px', color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '4px', marginRight: '8px' }}>
                    <Users size={14} /> {c.participantCount ?? c.registeredUserIds.length} joined
                  </span>

                  {c.status !== 'LIVE' && (
                    <button
                      onClick={async () => {
                        const nowIso = new Date().toISOString();
                        const endIso = new Date(Date.now() + c.durationMinutes * 60 * 1000).toISOString();
                        await updateContest(c.id, { statusOverride: 'LIVE', startTime: nowIso, endTime: endIso });
                        showNotice(`Contest "${c.title}" is now LIVE.`);
                      }}
                      className="btn-success"
                      style={{ padding: '6px 12px', fontSize: '12px' }}
                    >
                      <Play size={13} /> Go Live
                    </button>
                  )}

                  {c.status === 'LIVE' && (
                    <button
                      onClick={async () => {
                        await updateContest(c.id, { statusOverride: 'ENDED', endTime: new Date().toISOString() });
                        showNotice(`Contest "${c.title}" ended.`);
                      }}
                      className="btn-secondary"
                      style={{ padding: '6px 12px', fontSize: '12px' }}
                    >
                      <Square size={12} /> End Contest
                    </button>
                  )}

                  {c.isRated && !c.ratingsFinalized && c.status === 'ENDED' && (
                    <button
                      onClick={async () => {
                        const res = await finalizeContestRatings(c.id);
                        showNotice(`Finalized ratings for "${c.title}" (${res.changes.length} participants updated).`);
                      }}
                      className="btn-primary"
                      style={{ padding: '6px 12px', fontSize: '12px' }}
                    >
                      <Award size={13} /> Finalize Ratings
                    </button>
                  )}

                  <button
                    onClick={() => setEditingContest(c)}
                    className="btn-secondary"
                    style={{ padding: '6px 12px', fontSize: '12px' }}
                  >
                    <Edit3 size={13} /> Edit
                  </button>

                  <button
                    onClick={async () => {
                      if (window.confirm(`Delete contest "${c.title}"?`)) {
                        await deleteContest(c.id);
                        showNotice(`Deleted contest "${c.title}".`);
                      }
                    }}
                    className="btn-danger"
                    style={{ padding: '6px 10px', fontSize: '12px' }}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

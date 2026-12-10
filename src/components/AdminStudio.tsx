import React, { useEffect, useState } from 'react';
import {
  Sliders,
  Code,
  Trophy,
  Plus,
  Edit3,
  Trash2,
  Search,
  CheckCircle2,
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
        style={{
          color: tier.color,
          background: tier.bg,
          border: `1px solid ${tier.border}`,
          padding: '2px 9px',
          borderRadius: '999px',
          fontSize: '11px',
          fontWeight: 800,
        }}
      >
        {tier.label} • {rating ?? 1000}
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
      <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '28px 24px' }}>
        <div style={{ marginBottom: '20px' }}>
          <h1 style={{ fontSize: '24px', fontWeight: 800, color: 'var(--text-primary)' }}>
            {editingProblemId ? 'Edit Problem' : 'Create Custom Problem'}
          </h1>
          <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', marginTop: '2px' }}>
            Configure problem structure (Function, Linked List, Binary Tree, or Stdin/Stdout), starter templates, and sample/hidden test cases with Match-Any-Testcase support.
          </p>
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
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '28px 24px' }}>
        <div style={{ marginBottom: '20px' }}>
          <h1 style={{ fontSize: '24px', fontWeight: 800, color: 'var(--text-primary)' }}>
            {editingContest ? 'Edit Contest' : 'Create New Contest'}
          </h1>
          <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', marginTop: '2px' }}>
            Schedule timings, set penalty time and partial marking rules, attach platform or custom problems, and configure Sentinel anti-cheat.
          </p>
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
    <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '28px 24px' }}>
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '24px',
          flexWrap: 'wrap',
          gap: '14px',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Sliders size={24} color="var(--accent-amber)" />
            <h1 style={{ fontSize: '25px', fontWeight: 800, color: 'var(--text-primary)' }}>
              CODE ROYALE Admin Studio
            </h1>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', marginTop: '3px' }}>
            Author function, Linked List, and Binary Tree challenges and manage rated or unrated contests.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={() => setEditingProblemId(null)} className="btn-secondary">
            <Plus size={15} color="var(--accent-amber)" /> Create Problem
          </button>
          <button onClick={() => setEditingContest(null)} className="btn-primary">
            <Plus size={15} /> Create Contest
          </button>
        </div>
      </div>

      {bannerMsg && (
        <div
          style={{
            background: 'var(--verdict-ac-bg)',
            border: '1px solid var(--verdict-ac-border)',
            color: 'var(--verdict-ac)',
            padding: '10px 16px',
            borderRadius: '8px',
            marginBottom: '18px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontWeight: 600,
            fontSize: '13px',
          }}
        >
          <CheckCircle2 size={16} />
          {bannerMsg}
        </div>
      )}

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '6px', borderBottom: '1px solid var(--border-subtle)', marginBottom: '22px' }}>
        <button
          onClick={() => setActiveTab('problems')}
          style={{
            background: activeTab === 'problems' ? 'var(--bg-secondary)' : 'transparent',
            color: activeTab === 'problems' ? 'var(--accent-amber)' : 'var(--text-secondary)',
            border: 'none',
            borderBottom: activeTab === 'problems' ? '2px solid var(--accent-amber)' : '2px solid transparent',
            padding: '10px 18px',
            cursor: 'pointer',
            fontWeight: 700,
            fontSize: '13.5px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <Code size={15} /> Problems Bank ({problems.length})
        </button>

        <button
          onClick={() => setActiveTab('contests')}
          style={{
            background: activeTab === 'contests' ? 'var(--bg-secondary)' : 'transparent',
            color: activeTab === 'contests' ? 'var(--accent-amber)' : 'var(--text-secondary)',
            border: 'none',
            borderBottom: activeTab === 'contests' ? '2px solid var(--accent-amber)' : '2px solid transparent',
            padding: '10px 18px',
            cursor: 'pointer',
            fontWeight: 700,
            fontSize: '13.5px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <Trophy size={15} /> Contests Manager ({contests.length})
        </button>
      </div>

      {/* TAB 1: PROBLEMS BANK */}
      {activeTab === 'problems' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', gap: '12px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
              <div style={{ position: 'relative', width: '300px' }}>
                <Search size={15} color="var(--text-muted)" style={{ position: 'absolute', left: '11px', top: '10px' }} />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search problems or tags..."
                  style={{ width: '100%', paddingLeft: '34px', height: '36px' }}
                />
              </div>

              <select
                value={diffFilter}
                onChange={(e) => setDiffFilter(e.target.value)}
                style={{ height: '36px', fontWeight: 600 }}
              >
                <option value="All">All Difficulties</option>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>

            <button onClick={() => setEditingProblemId(null)} className="btn-primary">
              <Plus size={15} /> New Problem
            </button>
          </div>

          <div
            style={{
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '12px',
              overflow: 'hidden',
            }}
          >
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr
                  style={{
                    background: 'var(--bg-tertiary)',
                    borderBottom: '1px solid var(--border-subtle)',
                    fontSize: '11.5px',
                    fontWeight: 700,
                    color: 'var(--text-secondary)',
                    textTransform: 'uppercase',
                  }}
                >
                  <th style={{ padding: '12px 16px' }}>Problem</th>
                  <th style={{ padding: '12px 16px' }}>Structure</th>
                  <th style={{ padding: '12px 16px' }}>Battle Tier</th>
                  <th style={{ padding: '12px 16px' }}>Limits</th>
                  <th style={{ padding: '12px 16px' }}>Test Cases</th>
                  <th style={{ padding: '12px 16px', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProblems.map((p) => {
                  const hiddenCnt = p.hiddenTestCasesCount ?? p.hiddenTestCases.length;
                  return (
                    <tr key={p.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text-primary)' }}>
                          {p.title}
                        </div>
                        <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '2px' }}>
                          {p.tags.join(', ')}
                        </div>
                      </td>
                      <td style={{ padding: '14px 16px', fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600 }}>
                        {p.problemType === 'linked_list'
                          ? 'Linked List'
                          : p.problemType === 'binary_tree'
                          ? 'Binary Tree'
                          : p.problemType === 'stdio'
                          ? 'Stdin/Stdout'
                          : 'Function'}
                      </td>
                      <td style={{ padding: '14px 16px' }}>{getBattleBadge(p.problemRating)}</td>
                      <td style={{ padding: '14px 16px', fontSize: '12px', color: 'var(--text-secondary)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <Clock size={12} /> {p.timeLimitMs}ms
                          </span>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <Cpu size={12} /> {p.memoryLimitMb}MB
                          </span>
                        </div>
                      </td>
                      <td style={{ padding: '14px 16px', fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                        <strong>{p.sampleTestCases.length}</strong> sample • <strong>{hiddenCnt}</strong> hidden
                      </td>
                      <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '8px' }}>
                          <button
                            onClick={() => setEditingProblemId(p.id)}
                            className="btn-secondary"
                            style={{ padding: '5px 10px', fontSize: '12px' }}
                          >
                            <Edit3 size={13} /> Edit
                          </button>
                          <button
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
            <button onClick={() => setEditingContest(null)} className="btn-primary">
              <Plus size={15} /> Create Contest
            </button>
          </div>

          {contests.length === 0 ? (
            <div className="royale-card" style={{ padding: '44px', textAlign: 'center', color: 'var(--text-muted)' }}>
              No contests created yet. Click <strong>Create Contest</strong> to launch your first tournament.
            </div>
          ) : (
            contests.map((c) => (
              <div
                key={c.id}
                className="royale-card"
                style={{
                  padding: '18px 20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '16px',
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ flex: 1, minWidth: '280px' }}>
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

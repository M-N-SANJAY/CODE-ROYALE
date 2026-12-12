import React, { useEffect, useState } from 'react';
import {
  Trophy,
  Clock,
  Users,
  Lock,
  Calendar,
  CheckCircle,
  ArrowRight,
  Plus,
  KeyRound,
} from 'lucide-react';
import { useCodeRoyale } from '../context/CodeRoyaleContext';
import { Contest } from '../types';
import { EmptyState } from './ui/EmptyState';
import { InlineNotice } from './ui/InlineNotice';

interface ContestListProps {
  onSelectContest: (contest: Contest) => void;
  onOpenCreateContest: () => void;
  onOpenLeaderboard: (contestId: string) => void;
}

export const ContestList: React.FC<ContestListProps> = ({
  onSelectContest,
  onOpenCreateContest,
  onOpenLeaderboard,
}) => {
  const { contests, currentUser, joinContestWithCode } = useCodeRoyale();

  const [selectedContestForJoin, setSelectedContestForJoin] = useState<Contest | null>(null);
  const [accessCodeInput, setAccessCodeInput] = useState('');
  const [accessError, setAccessError] = useState('');
  const [joining, setJoining] = useState(false);

  const liveContests = contests.filter((c) => c.status === 'LIVE');
  const upcomingContests = contests.filter((c) => c.status === 'UPCOMING');
  const endedContests = contests.filter((c) => c.status === 'ENDED');
  const canManage = currentUser.role === 'admin' || currentUser.role === 'owner';

  useEffect(() => {
    if (!selectedContestForJoin) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedContestForJoin(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedContestForJoin]);

  const handleJoinClick = async (contest: Contest) => {
    const isAdmin = currentUser.role === 'owner' || currentUser.role === 'admin';
    const isReg = contest.registeredUserIds.includes(currentUser.id);

    if (!contest.isPrivate || isReg || isAdmin) {
      if (!isReg) {
        await joinContestWithCode(contest.id, '');
      }
      onSelectContest(contest);
      return;
    }

    setSelectedContestForJoin(contest);
    setAccessCodeInput('');
    setAccessError('');
  };

  const handleValidateCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedContestForJoin) return;

    setJoining(true);
    const res = await joinContestWithCode(selectedContestForJoin.id, accessCodeInput);
    setJoining(false);
    if (res.success) {
      const c = selectedContestForJoin;
      setSelectedContestForJoin(null);
      onSelectContest(c);
    } else {
      setAccessError(res.message);
    }
  };

  const formatCountdown = (targetIso: string) => {
    const diffMs = new Date(targetIso).getTime() - Date.now();
    if (diffMs <= 0) return 'Now';
    const hrs = Math.floor(diffMs / 3600000);
    const mins = Math.floor((diffMs % 3600000) / 60000);
    if (hrs >= 24) return `${Math.floor(hrs / 24)}d ${hrs % 24}h`;
    return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
  };

  const renderRuleChips = (c: Contest) => (
    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '14px' }}>
      <span
        style={{
          fontSize: '10.5px',
          fontWeight: 700,
          padding: '2px 8px',
          borderRadius: '999px',
          background: c.isRated ? 'var(--accent-amber-bg)' : 'var(--bg-tertiary)',
          color: c.isRated ? 'var(--accent-amber)' : 'var(--text-muted)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        {c.isRated ? 'Rated' : 'Unrated'}
      </span>
      <span
        style={{
          fontSize: '10.5px',
          fontWeight: 600,
          padding: '2px 8px',
          borderRadius: '999px',
          background: 'var(--bg-tertiary)',
          color: 'var(--text-secondary)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        {c.allowPartialScoring ? 'Partial Marking' : 'All-or-Nothing'}
      </span>
      <span
        style={{
          fontSize: '10.5px',
          fontWeight: 600,
          padding: '2px 8px',
          borderRadius: '999px',
          background: 'var(--bg-tertiary)',
          color: 'var(--text-secondary)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        {c.penaltyMinutes === 0 ? 'No Penalty' : `Penalty: ${c.penaltyMinutes}m`}
      </span>
      <span
        style={{
          fontSize: '10.5px',
          fontWeight: 600,
          padding: '2px 8px',
          borderRadius: '999px',
          background: 'var(--bg-tertiary)',
          color: 'var(--text-secondary)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        {c.problems.length} Problems
      </span>
    </div>
  );

  return (
    <div className="cr-container">
      <div className="cr-page-header">
        <div>
          <h1 className="cr-page-title">Contests</h1>
          <p className="cr-page-subtitle">
            Compete in timed algorithmic rounds with Elo-MMR ratings, custom penalties, and Sentinel proctoring.
          </p>
        </div>

        {canManage && (
          <button type="button" onClick={onOpenCreateContest} className="btn-primary">
            <Plus size={15} /> Create Contest
          </button>
        )}
      </div>

      {contests.length === 0 ? (
        <EmptyState
          icon={<Trophy size={22} />}
          title="No Contests Scheduled Yet"
          description={
            canManage
              ? 'Create your first contest using problems from the platform bank or build custom problems inline with penalty & partial scoring controls.'
              : 'New rated and practice contests will appear here as soon as your contest directors publish them.'
          }
          action={
            canManage ? (
              <button type="button" onClick={onOpenCreateContest} className="btn-primary">
                <Plus size={15} /> Create First Contest
              </button>
            ) : undefined
          }
        />
      ) : (
        <>
          {/* LIVE CONTESTS */}
          <div style={{ marginBottom: '28px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
              <span className="cr-live-dot" style={{ color: 'var(--verdict-ac)', width: '8px', height: '8px' }} />
              <h2 style={{ fontSize: '16px', fontWeight: 700, letterSpacing: '-0.01em', color: 'var(--text-primary)', margin: 0 }}>Live Contests</h2>
              <span
                className="cr-tabular"
                style={{
                  fontSize: '11px',
                  background: 'var(--verdict-ac-bg)',
                  color: 'var(--verdict-ac)',
                  border: '1px solid var(--verdict-ac-border)',
                  padding: '2px 8px',
                  borderRadius: '999px',
                  fontWeight: 700,
                }}
              >
                {liveContests.length} Active
              </span>
            </div>

            {liveContests.length === 0 ? (
              <div className="cr-surface" style={{ padding: '18px 20px', color: 'var(--text-muted)', fontSize: '13px' }}>
                No live contests right now. Check upcoming or ended contests below.
              </div>
            ) : (
              <div className="cr-stagger" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 340px), 1fr))', gap: '16px' }}>
                {liveContests.map((contest) => (
                  <div
                    key={contest.id}
                    className="cr-surface cr-card-interactive"
                    style={{
                      padding: '18px 20px',
                      borderColor: 'var(--verdict-ac-border)',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
                        <span
                          className="cr-tabular"
                          style={{
                            background: 'var(--verdict-ac-bg)',
                            color: 'var(--verdict-ac)',
                            padding: '3px 8px',
                            borderRadius: '6px',
                            fontSize: '11px',
                            fontWeight: 700,
                            fontFamily: 'var(--font-mono)',
                            border: '1px solid var(--verdict-ac-border)',
                          }}
                        >
                          LIVE · Ends in {formatCountdown(contest.endTime)}
                        </span>

                        {contest.isPrivate && (
                          <span
                            style={{
                              background: 'var(--accent-amber-bg)',
                              color: 'var(--accent-amber)',
                              border: '1px solid var(--accent-amber-border)',
                              padding: '3px 8px',
                              borderRadius: '6px',
                              fontSize: '11px',
                              fontWeight: 700,
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                            }}
                          >
                            <Lock size={11} /> PRIVATE PIN
                          </span>
                        )}
                      </div>

                      <h3 style={{ fontSize: '17px', fontWeight: 700, letterSpacing: '-0.015em', color: 'var(--text-primary)', margin: '0 0 6px' }}>
                        {contest.title}
                      </h3>
                      <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: '0 0 12px', lineHeight: 1.5 }}>
                        {contest.description}
                      </p>

                      {renderRuleChips(contest)}

                      <div className="cr-grid-2" style={{ gap: '10px', marginBottom: '16px' }}>
                        <div style={{ background: 'var(--bg-primary)', border: '1px solid var(--border-subtle)', padding: '9px 12px', borderRadius: '8px' }}>
                          <div style={{ fontSize: '10.5px', color: 'var(--text-muted)', fontWeight: 700 }}>DURATION</div>
                          <div className="cr-tabular" style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                            <Clock size={13} color="var(--accent-amber)" />
                            {contest.durationMinutes} mins
                          </div>
                        </div>

                        <div style={{ background: 'var(--bg-primary)', border: '1px solid var(--border-subtle)', padding: '9px 12px', borderRadius: '8px' }}>
                          <div style={{ fontSize: '10.5px', color: 'var(--text-muted)', fontWeight: 700 }}>PARTICIPANTS</div>
                          <div className="cr-tabular" style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                            <Users size={13} color="var(--text-secondary)" />
                            {contest.participantCount ?? contest.registeredUserIds.length} joined
                          </div>
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        type="button"
                        onClick={() => handleJoinClick(contest)}
                        className="btn-success"
                        style={{ flex: 1, justifyContent: 'center', padding: '9px 12px' }}
                      >
                        Enter Arena <ArrowRight size={15} />
                      </button>

                      <button
                        type="button"
                        aria-label={`View standings for ${contest.title}`}
                        onClick={() => onOpenLeaderboard(contest.id)}
                        className="btn-secondary"
                        title="View Standings & Tracker"
                      >
                        <Trophy size={15} color="var(--accent-amber)" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* UPCOMING & ENDED CONTESTS */}
          <div className="cr-grid-2" style={{ gap: '20px', alignItems: 'start' }}>
            <div>
              <h2 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Calendar size={16} color="var(--accent-amber)" /> Upcoming Contests ({upcomingContests.length})
              </h2>

              {upcomingContests.length === 0 ? (
                <div className="cr-surface" style={{ padding: '18px 20px', color: 'var(--text-muted)', fontSize: '13px' }}>
                  No upcoming contests scheduled.
                </div>
              ) : (
                upcomingContests.map((contest) => (
                  <div key={contest.id} className="cr-surface cr-card-interactive" style={{ padding: '16px 18px', marginBottom: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '6px' }}>
                      <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>{contest.title}</h3>
                      <span style={{ fontSize: '10.5px', color: 'var(--accent-amber)', background: 'var(--accent-amber-bg)', border: '1px solid var(--accent-amber-border)', padding: '2px 8px', borderRadius: '6px', fontWeight: 700 }}>
                        UPCOMING
                      </span>
                    </div>
                    <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', margin: '0 0 10px' }}>{contest.description}</p>
                    {renderRuleChips(contest)}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap', fontSize: '12px', color: 'var(--text-muted)' }}>
                      <span className="cr-tabular">Starts in {formatCountdown(contest.startTime)} · {contest.durationMinutes}m</span>
                      <button type="button" onClick={() => handleJoinClick(contest)} className="btn-secondary" style={{ padding: '5px 12px', fontSize: '12px' }}>
                        Register / Open
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div>
              <h2 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CheckCircle size={16} color="var(--text-muted)" /> Ended &amp; Archived Contests ({endedContests.length})
              </h2>

              {endedContests.length === 0 ? (
                <div className="cr-surface" style={{ padding: '18px 20px', color: 'var(--text-muted)', fontSize: '13px' }}>
                  No ended contests yet.
                </div>
              ) : (
                endedContests.map((contest) => (
                  <div key={contest.id} className="cr-surface cr-card-interactive" style={{ padding: '16px 18px', marginBottom: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '6px' }}>
                      <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>{contest.title}</h3>
                      <span style={{ fontSize: '10.5px', color: 'var(--text-muted)', background: 'var(--bg-tertiary)', border: '1px solid var(--border-subtle)', padding: '2px 8px', borderRadius: '6px', fontWeight: 700 }}>
                        ENDED
                      </span>
                    </div>
                    <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', margin: '0 0 10px' }}>{contest.description}</p>
                    {renderRuleChips(contest)}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                      <span className="cr-tabular" style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                        {contest.participantCount ?? contest.registeredUserIds.length} Participants
                      </span>
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        <button type="button" onClick={() => onSelectContest(contest)} className="btn-secondary" style={{ padding: '5px 12px', fontSize: '12px' }}>
                          Arena Tracker
                        </button>
                        <button type="button" onClick={() => onOpenLeaderboard(contest.id)} className="btn-secondary" style={{ padding: '5px 12px', fontSize: '12px' }}>
                          Final Standings
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}

      {/* Private PIN Modal */}
      {selectedContestForJoin && (
        <div
          className="cr-modal-backdrop"
          onClick={() => setSelectedContestForJoin(null)}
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
            aria-label="Private Arena PIN Required"
            onClick={(e) => e.stopPropagation()}
            className="cr-modal-panel"
            style={{
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-medium)',
              borderRadius: '12px',
              padding: '22px',
              width: '100%',
              maxWidth: '420px',
              boxShadow: 'var(--shadow-lg)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <div
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '9px',
                  background: 'var(--accent-amber-bg)',
                  border: '1px solid var(--accent-amber-border)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <KeyRound size={18} color="var(--accent-amber)" />
              </div>
              <div style={{ minWidth: 0 }}>
                <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                  Private Arena PIN Required
                </h3>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '2px 0 0' }}>{selectedContestForJoin.title}</p>
              </div>
            </div>

            <form onSubmit={handleValidateCode}>
              <div style={{ marginBottom: '14px' }}>
                <label htmlFor="contest-pin-input" style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                  CONTEST ACCESS CODE
                </label>
                <input
                  id="contest-pin-input"
                  name="contestAccessCode"
                  type="text"
                  placeholder="e.g. ROYALE-2026"
                  value={accessCodeInput}
                  onChange={(e) => setAccessCodeInput(e.target.value)}
                  style={{ width: '100%', fontSize: '15px', fontWeight: 700, fontFamily: 'var(--font-mono)', letterSpacing: '2px', textAlign: 'center', height: '42px' }}
                  autoFocus
                  required
                />
              </div>

              {accessError && (
                <div style={{ marginBottom: '12px' }}>
                  <InlineNotice variant="error" onDismiss={() => setAccessError('')}>
                    {accessError}
                  </InlineNotice>
                </div>
              )}

              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setSelectedContestForJoin(null)}
                  className="btn-secondary"
                  style={{ flex: 1, justifyContent: 'center' }}
                >
                  Cancel
                </button>
                <button type="submit" disabled={joining} className="btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
                  {joining ? 'Joining...' : 'Join Arena'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

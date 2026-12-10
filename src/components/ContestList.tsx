import React, { useState } from 'react';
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
  AlertCircle,
  Radio,
} from 'lucide-react';
import { useCodeRoyale } from '../context/CodeRoyaleContext';
import { Contest } from '../types';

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
    <div style={{ maxWidth: '1320px', margin: '0 auto', padding: '30px 24px' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '28px',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div>
          <span
            style={{
              background: 'var(--accent-amber-bg)',
              color: 'var(--accent-amber)',
              padding: '3px 10px',
              borderRadius: '6px',
              fontSize: '11px',
              fontWeight: 800,
              border: '1px solid var(--accent-amber-border)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              marginBottom: '8px',
            }}
          >
            <Radio size={12} className="animate-pulse-slow" />
            CODE ROYALE ARENA BATTLES
          </span>

          <h1 style={{ fontSize: '30px', fontWeight: 900, color: 'var(--text-primary)', letterSpacing: '-0.5px' }}>
            Competitive Contests
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '4px', maxWidth: '640px' }}>
            Compete in timed coding contests with LeetCode-style function execution, live submission tracking, and Elo-MMR ratings.
          </p>
        </div>

        {canManage && (
          <button onClick={onOpenCreateContest} className="btn-primary" style={{ padding: '10px 20px' }}>
            <Plus size={16} /> Create Contest
          </button>
        )}
      </div>

      {contests.length === 0 ? (
        <div
          className="royale-card"
          style={{
            padding: '56px 24px',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          <Trophy size={44} color="var(--accent-amber)" />
          <h2 style={{ fontSize: '20px', fontWeight: 800, color: 'var(--text-primary)' }}>
            No Contests Scheduled Yet
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', maxWidth: '480px' }}>
            {canManage
              ? 'Create your first contest using problems from the platform bank or build custom problems inline with penalty & partial scoring controls.'
              : 'New rated and practice contests will appear here as soon as your contest directors publish them.'}
          </p>
          {canManage && (
            <button onClick={onOpenCreateContest} className="btn-primary" style={{ marginTop: '6px' }}>
              <Plus size={16} /> Create First Contest
            </button>
          )}
        </div>
      ) : (
        <>
          {/* LIVE CONTESTS */}
          <div style={{ marginBottom: '36px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
              <div style={{ width: '9px', height: '9px', borderRadius: '50%', background: 'var(--verdict-ac)' }} />
              <h2 style={{ fontSize: '19px', fontWeight: 800, color: 'var(--text-primary)' }}>Live Contests</h2>
              <span
                style={{
                  fontSize: '11.5px',
                  background: 'var(--verdict-ac-bg)',
                  color: 'var(--verdict-ac)',
                  padding: '2px 8px',
                  borderRadius: '999px',
                  fontWeight: 700,
                }}
              >
                {liveContests.length} Active
              </span>
            </div>

            {liveContests.length === 0 ? (
              <div className="royale-card" style={{ padding: '24px', color: 'var(--text-muted)', fontSize: '13.5px' }}>
                No live contests right now. Check upcoming or ended contests below.
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '18px' }}>
                {liveContests.map((contest) => (
                  <div
                    key={contest.id}
                    className="royale-card"
                    style={{
                      padding: '22px',
                      borderColor: 'var(--verdict-ac-border)',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                        <span
                          style={{
                            background: 'var(--verdict-ac-bg)',
                            color: 'var(--verdict-ac)',
                            padding: '3px 9px',
                            borderRadius: '6px',
                            fontSize: '11px',
                            fontWeight: 800,
                            border: '1px solid var(--verdict-ac-border)',
                          }}
                        >
                          LIVE • Ends in {formatCountdown(contest.endTime)}
                        </span>

                        {contest.isPrivate && (
                          <span
                            style={{
                              background: 'var(--accent-purple-bg)',
                              color: 'var(--accent-purple)',
                              padding: '3px 9px',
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

                      <h3 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '6px' }}>
                        {contest.title}
                      </h3>
                      <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '12px', lineHeight: 1.5 }}>
                        {contest.description}
                      </p>

                      {renderRuleChips(contest)}

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '16px' }}>
                        <div style={{ background: 'var(--bg-tertiary)', padding: '9px 12px', borderRadius: '8px' }}>
                          <div style={{ fontSize: '10.5px', color: 'var(--text-muted)', fontWeight: 700 }}>DURATION</div>
                          <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                            <Clock size={13} color="var(--accent-amber)" />
                            {contest.durationMinutes} mins
                          </div>
                        </div>

                        <div style={{ background: 'var(--bg-tertiary)', padding: '9px 12px', borderRadius: '8px' }}>
                          <div style={{ fontSize: '10.5px', color: 'var(--text-muted)', fontWeight: 700 }}>PARTICIPANTS</div>
                          <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                            <Users size={13} color="var(--accent-purple)" />
                            {contest.participantCount ?? contest.registeredUserIds.length} joined
                          </div>
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        onClick={() => handleJoinClick(contest)}
                        className="btn-success"
                        style={{ flex: 1, justifyContent: 'center', padding: '10px' }}
                      >
                        Enter Arena <ArrowRight size={15} />
                      </button>

                      <button
                        onClick={() => onOpenLeaderboard(contest.id)}
                        className="btn-secondary"
                        title="View Standings & Tracker"
                      >
                        <Trophy size={16} color="var(--accent-amber)" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* UPCOMING & ENDED CONTESTS */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
            <div>
              <h2 style={{ fontSize: '17px', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Calendar size={17} color="var(--accent-purple)" /> Upcoming Contests ({upcomingContests.length})
              </h2>

              {upcomingContests.length === 0 ? (
                <div className="royale-card" style={{ padding: '20px', color: 'var(--text-muted)', fontSize: '13px' }}>
                  No upcoming contests scheduled.
                </div>
              ) : (
                upcomingContests.map((contest) => (
                  <div key={contest.id} className="royale-card" style={{ padding: '18px', marginBottom: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                      <h3 style={{ fontSize: '15.5px', fontWeight: 700, color: 'var(--text-primary)' }}>{contest.title}</h3>
                      <span style={{ fontSize: '11px', color: 'var(--accent-purple)', background: 'var(--accent-purple-bg)', padding: '2px 8px', borderRadius: '6px', fontWeight: 700 }}>
                        UPCOMING
                      </span>
                    </div>
                    <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginBottom: '10px' }}>{contest.description}</p>
                    {renderRuleChips(contest)}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', color: 'var(--text-muted)' }}>
                      <span>Starts in {formatCountdown(contest.startTime)} • {contest.durationMinutes}m</span>
                      <button onClick={() => handleJoinClick(contest)} className="btn-secondary" style={{ padding: '4px 12px', fontSize: '12px' }}>
                        Register / Open
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div>
              <h2 style={{ fontSize: '17px', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CheckCircle size={17} color="var(--text-muted)" /> Ended &amp; Archived Contests ({endedContests.length})
              </h2>

              {endedContests.length === 0 ? (
                <div className="royale-card" style={{ padding: '20px', color: 'var(--text-muted)', fontSize: '13px' }}>
                  No ended contests yet.
                </div>
              ) : (
                endedContests.map((contest) => (
                  <div key={contest.id} className="royale-card" style={{ padding: '18px', marginBottom: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                      <h3 style={{ fontSize: '15.5px', fontWeight: 700, color: 'var(--text-primary)' }}>{contest.title}</h3>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)', background: 'var(--bg-tertiary)', padding: '2px 8px', borderRadius: '6px', fontWeight: 700 }}>
                        ENDED
                      </span>
                    </div>
                    <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginBottom: '10px' }}>{contest.description}</p>
                    {renderRuleChips(contest)}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                        {contest.participantCount ?? contest.registeredUserIds.length} Participants
                      </span>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button onClick={() => onSelectContest(contest)} className="btn-secondary" style={{ padding: '4px 12px', fontSize: '12px' }}>
                          Arena Tracker
                        </button>
                        <button onClick={() => onOpenLeaderboard(contest.id)} className="btn-secondary" style={{ padding: '4px 12px', fontSize: '12px' }}>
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
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.75)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2500,
          }}
        >
          <div
            style={{
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-medium)',
              borderRadius: '16px',
              padding: '26px',
              width: '100%',
              maxWidth: '420px',
              boxShadow: 'var(--shadow-lg)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '10px',
                  background: 'var(--accent-purple-bg)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <KeyRound size={20} color="var(--accent-purple)" />
              </div>
              <div>
                <h3 style={{ fontSize: '17px', fontWeight: 800, color: 'var(--text-primary)' }}>
                  Private Arena PIN Required
                </h3>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{selectedContestForJoin.title}</p>
              </div>
            </div>

            <form onSubmit={handleValidateCode}>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                  CONTEST ACCESS CODE
                </label>
                <input
                  type="text"
                  placeholder="e.g. ROYALE-2026"
                  value={accessCodeInput}
                  onChange={(e) => setAccessCodeInput(e.target.value)}
                  style={{ width: '100%', fontSize: '15px', fontWeight: 800, letterSpacing: '2px', textAlign: 'center', height: '42px' }}
                  autoFocus
                  required
                />
              </div>

              {accessError && (
                <div style={{ color: 'var(--verdict-wa)', fontSize: '12.5px', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <AlertCircle size={14} /> {accessError}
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

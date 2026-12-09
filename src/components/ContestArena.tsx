import React, { useState, useEffect } from 'react';
import {
  Clock,
  Shield,
  CheckCircle2,
  ChevronLeft,
  ListOrdered,
  Plus,
} from 'lucide-react';
import { useCodeRoyale } from '../context/CodeRoyaleContext';
import { Contest, Problem } from '../types';
import { ProblemWorkspace } from './ProblemWorkspace';
import { AddProblemModal } from './AddProblemModal';

interface ContestArenaProps {
  contest: Contest;
  onExit: () => void;
  onOpenLeaderboard: () => void;
}

export const ContestArena: React.FC<ContestArenaProps> = ({ contest, onExit, onOpenLeaderboard }) => {
  const { problems, submissions, currentUser } = useCodeRoyale();

  const [activeProblemIndex, setActiveProblemIndex] = useState<number>(0);
  const [showAddModal, setShowAddModal] = useState<boolean>(false);

  const contestProblems: { problem: Problem; points: number }[] = contest.problems
    .map((cp) => {
      const p = problems.find((prob) => prob.id === cp.problemId);
      return p ? { problem: p, points: cp.points } : null;
    })
    .filter(Boolean) as { problem: Problem; points: number }[];

  const currentProblem = contestProblems[activeProblemIndex]?.problem || contestProblems[0]?.problem || problems[0];

  const solvedProblemIds = submissions
    .filter((s) => s.contestId === contest.id && s.userId === currentUser.id && s.verdict === 'ACCEPTED')
    .map((s) => s.problemId);

  const [secondsRemaining, setSecondsRemaining] = useState<number>(() => {
    const endMs = new Date(contest.endTime).getTime();
    return Math.max(0, Math.floor((endMs - Date.now()) / 1000));
  });

  useEffect(() => {
    const interval = setInterval(() => {
      const endMs = new Date(contest.endTime).getTime();
      const rem = Math.max(0, Math.floor((endMs - Date.now()) / 1000));
      setSecondsRemaining(rem);
      if (rem <= 0) {
        clearInterval(interval);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [contest.endTime]);

  const formatTimer = (totalSec: number) => {
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const totalPointsEarned = contestProblems
    .filter((cp) => solvedProblemIds.includes(cp.problem.id))
    .reduce((acc, curr) => acc + curr.points, 0);

  const totalPossiblePoints = contestProblems.reduce((acc, curr) => acc + curr.points, 0);

  if (!currentProblem) {
    return (
      <div style={{ padding: '60px', textAlign: 'center', color: 'var(--text-muted)' }}>
        No problems are attached to this contest yet.
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 58px)', background: 'var(--bg-app)' }}>
      {/* Contest Top Status Bar */}
      <div
        style={{
          height: '48px',
          backgroundColor: 'var(--bg-secondary)',
          borderBottom: '1px solid var(--border-subtle)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 16px',
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            onClick={onExit}
            className="btn-secondary"
            style={{ padding: '4px 10px', fontSize: '12px', height: '30px' }}
          >
            <ChevronLeft size={14} /> Exit
          </button>

          <span style={{ fontWeight: 800, fontSize: '14.5px', color: 'var(--text-primary)' }}>
            {contest.title}
          </span>
          <span
            style={{
              fontSize: '11px',
              background: 'var(--accent-amber-bg)',
              color: 'var(--accent-amber)',
              padding: '2px 8px',
              borderRadius: '999px',
              fontWeight: 700,
            }}
          >
            SCORE: {totalPointsEarned} / {totalPossiblePoints} PTS
          </span>
        </div>

        {/* Problem Tabs */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            background: 'var(--bg-tertiary)',
            padding: '3px',
            borderRadius: '8px',
            border: '1px solid var(--border-subtle)',
          }}
        >
          {contestProblems.map((cp, idx) => {
            const isSolved = solvedProblemIds.includes(cp.problem.id);
            const isActive = idx === activeProblemIndex;
            return (
              <button
                key={cp.problem.id}
                onClick={() => setActiveProblemIndex(idx)}
                style={{
                  background: isActive ? 'var(--bg-secondary)' : 'transparent',
                  color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                  border: isActive ? '1px solid var(--border-medium)' : '1px solid transparent',
                  padding: '4px 11px',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '12px',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                }}
              >
                {isSolved ? (
                  <CheckCircle2 size={13} color="var(--verdict-ac)" />
                ) : (
                  <span style={{ color: 'var(--accent-amber)', fontWeight: 800 }}>Q{idx + 1}</span>
                )}
                <span>{cp.points} pts</span>
              </button>
            );
          })}

          {(currentUser.role === 'admin' || currentUser.role === 'owner') && (
            <button
              onClick={() => setShowAddModal(true)}
              style={{
                background: 'var(--accent-amber-bg)',
                color: 'var(--accent-amber)',
                border: '1px dashed var(--accent-amber-border)',
                padding: '4px 9px',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '11px',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              <Plus size={12} /> Add
            </button>
          )}
        </div>

        {/* Right: Leaderboard + Timer */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            onClick={onOpenLeaderboard}
            className="btn-secondary"
            style={{ fontSize: '12px', height: '30px', padding: '4px 10px' }}
          >
            <ListOrdered size={14} color="var(--accent-amber)" /> Standings
          </button>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: secondsRemaining < 300 ? 'var(--verdict-wa-bg)' : 'var(--bg-tertiary)',
              border: secondsRemaining < 300 ? '1px solid var(--verdict-wa-border)' : '1px solid var(--border-medium)',
              padding: '4px 10px',
              borderRadius: '6px',
              fontFamily: 'var(--font-mono)',
              fontSize: '13.5px',
              fontWeight: 700,
              color: secondsRemaining < 300 ? 'var(--verdict-wa)' : 'var(--text-primary)',
            }}
          >
            <Clock size={14} color={secondsRemaining < 300 ? 'var(--verdict-wa)' : 'var(--accent-amber)'} />
            <span>{formatTimer(secondsRemaining)}</span>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
              background: 'var(--accent-purple-bg)',
              border: '1px solid var(--accent-purple-border)',
              padding: '4px 9px',
              borderRadius: '6px',
              fontSize: '11px',
              color: 'var(--accent-purple)',
              fontWeight: 700,
            }}
          >
            <Shield size={12} /> SENTINEL
          </div>
        </div>
      </div>

      <div style={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
        <ProblemWorkspace
          key={currentProblem.id}
          problem={currentProblem}
          contestId={contest.id}
          onBack={onExit}
        />
      </div>

      <AddProblemModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        contestId={contest.id}
        onProblemCreated={() => setActiveProblemIndex(contestProblems.length)}
      />
    </div>
  );
};

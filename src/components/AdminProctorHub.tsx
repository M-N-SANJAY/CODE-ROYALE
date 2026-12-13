import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  GitCompare,
  Radio,
  RefreshCw,
  RotateCcw,
  Search,
  Shield,
  UserCheck,
  UserX,
  X,
} from 'lucide-react';
import { useCodeRoyale } from '../context/CodeRoyaleContext';
import { AntiCheatEvent, ContestStanding, PlagiarismReport } from '../types';
import { EmptyState } from './ui/EmptyState';
import { InlineNotice } from './ui/InlineNotice';
import { Skeleton, SkeletonTableRows } from './ui/Skeleton';
import { useDialogFocusTrap } from './warfare/warfareUtils';

type SentinelTab = 'live-telemetry' | 'risk-matrix' | 'plagiarism-detector';
type SeverityFilter = 'ALL' | 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
type RiskFilter = 'FLAGGED' | 'DISQUALIFIED' | 'ALL';
type PlagiarismStatusFilter = 'ALL' | 'PENDING_REVIEW' | 'CONFIRMED_COLLUSION' | 'CLEARED';
type ContestScope = 'ALL' | 'SELECTED';

interface DisqualifyTarget {
  contestId: string;
  userId: string;
  username: string;
  defaultReason: string;
  contextLabel?: string;
}

const DQ_REASON_PRESETS = [
  'Repeated tab switching & focus loss',
  'Unauthorized external code paste detected',
  'Confirmed code collusion across submissions',
];

function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return `${date.toLocaleDateString([], { month: 'short', day: 'numeric' })} ${formatTimestamp(iso)}`;
}

function formatViolationLabel(type: string): string {
  return type.replace(/_/g, ' ');
}

function normalizeComparisonLine(line: string): string {
  return line.replace(/\s+/g, ' ').trim();
}

function getSeverityBadgeMeta(severity: AntiCheatEvent['severity']): {
  label: string;
  className: string;
} {
  switch (severity) {
    case 'critical':
      return { label: 'CRITICAL', className: 'is-critical' };
    case 'high':
      return { label: 'HIGH', className: 'is-high' };
    case 'medium':
      return { label: 'MEDIUM', className: 'is-warning' };
    case 'low':
    default:
      return { label: 'LOW', className: 'is-neutral' };
  }
}

function getPlagiarismBadgeMeta(status: PlagiarismReport['status']): {
  label: string;
  className: string;
} {
  switch (status) {
    case 'CONFIRMED_COLLUSION':
      return { label: 'Confirmed', className: 'is-critical' };
    case 'CLEARED':
      return { label: 'Cleared', className: 'is-ok' };
    case 'PENDING_REVIEW':
    default:
      return { label: 'Pending Review', className: 'is-warning' };
  }
}

function getRiskTone(score: number, isDisqualified?: boolean): 'is-critical' | 'is-high' | 'is-warning' | 'is-ok' {
  if (isDisqualified || score >= 80) return 'is-critical';
  if (score >= 50) return 'is-high';
  if (score >= 30) return 'is-warning';
  return 'is-ok';
}

export const AdminProctorHub: React.FC = () => {
  const {
    antiCheatEvents,
    plagiarismReports,
    disqualifyParticipant,
    pardonParticipant,
    updatePlagiarismStatus,
    contests,
    standingsMap,
    getContestStandings,
    fetchStandings,
    refreshProctoring,
  } = useCodeRoyale();

  const [activeTab, setActiveTab] = useState<SentinelTab>('live-telemetry');
  const [selectedContestId, setSelectedContestId] = useState<string>('');
  const [contestScope, setContestScope] = useState<ContestScope>('ALL');

  const [eventSearch, setEventSearch] = useState<string>('');
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>('ALL');

  const [riskSearch, setRiskSearch] = useState<string>('');
  const [riskFilter, setRiskFilter] = useState<RiskFilter>('FLAGGED');

  const [plagSearch, setPlagSearch] = useState<string>('');
  const [plagStatusFilter, setPlagStatusFilter] = useState<PlagiarismStatusFilter>('ALL');
  const [selectedPlagiarismId, setSelectedPlagiarismId] = useState<string | null>(null);
  const [copiedPane, setCopiedPane] = useState<'user1' | 'user2' | null>(null);

  const [initialSyncing, setInitialSyncing] = useState<boolean>(
    antiCheatEvents.length === 0 && plagiarismReports.length === 0
  );
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);

  const [settledStandingsIds, setSettledStandingsIds] = useState<Record<string, boolean>>({});
  const [standingsError, setStandingsError] = useState<string | null>(null);

  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [actionFeedback, setActionFeedback] = useState<{
    variant: 'success' | 'error';
    message: string;
  } | null>(null);

  const [dqTarget, setDqTarget] = useState<DisqualifyTarget | null>(null);
  const [dqReason, setDqReason] = useState<string>('');
  const [dqSubmitting, setDqSubmitting] = useState<boolean>(false);
  const [dqError, setDqError] = useState<string | null>(null);
  const [collusionConfirmReport, setCollusionConfirmReport] = useState<PlagiarismReport | null>(null);

  const dqModalRef = useRef<HTMLDivElement | null>(null);
  const dqInputRef = useRef<HTMLInputElement | null>(null);
  const dqBackdropDown = useRef(false);
  const collusionConfirmRef = useRef<HTMLDivElement | null>(null);
  const collusionBackdropDown = useRef(false);

  const closeDqModal = useCallback(() => {
    if (dqSubmitting) return;
    setDqTarget(null);
    setDqReason('');
    setDqError(null);
  }, [dqSubmitting]);

  const closeCollusionConfirm = useCallback(() => {
    if (busyKey?.startsWith('plag-dq:')) return;
    setCollusionConfirmReport(null);
  }, [busyKey]);

  useDialogFocusTrap(Boolean(dqTarget), dqModalRef, closeDqModal, dqInputRef);
  useDialogFocusTrap(Boolean(collusionConfirmReport), collusionConfirmRef, closeCollusionConfirm);

  const effectiveContestId = useMemo(() => {
    if (selectedContestId && contests.some((c) => c.id === selectedContestId)) {
      return selectedContestId;
    }
    const liveContest = contests.find((c) => c.status === 'LIVE');
    return liveContest?.id || contests[0]?.id || '';
  }, [contests, selectedContestId]);

  const selectedContest = useMemo(
    () => contests.find((c) => c.id === effectiveContestId) || null,
    [contests, effectiveContestId]
  );

  const contestTitleMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of contests) {
      map.set(c.id, c.title);
    }
    return map;
  }, [contests]);

  const syncAllProctoring = useCallback(
    async (isManual = false) => {
      if (isManual) setRefreshing(true);
      setFetchError(null);
      try {
        await refreshProctoring();
        if (effectiveContestId) {
          setStandingsError(null);
          await fetchStandings(effectiveContestId).catch((err: Error) => {
            setStandingsError(err.message || 'Failed to load contest standings.');
          });
        }
        setLastSyncedAt(new Date().toISOString());
      } catch (err) {
        setFetchError((err as Error).message || 'Failed to load Sentinel telemetry.');
      } finally {
        setInitialSyncing(false);
        setRefreshing(false);
      }
    },
    [refreshProctoring, effectiveContestId, fetchStandings]
  );

  useEffect(() => {
    let active = true;
    refreshProctoring()
      .then(() => {
        if (active) {
          setFetchError(null);
          setLastSyncedAt(new Date().toISOString());
        }
      })
      .catch((err: Error) => {
        if (active) {
          setFetchError(err.message || 'Failed to load Sentinel telemetry.');
        }
      })
      .finally(() => {
        if (active) setInitialSyncing(false);
      });

    return () => {
      active = false;
    };
  }, [refreshProctoring]);

  useEffect(() => {
    if (!effectiveContestId) return;
    let active = true;

    fetchStandings(effectiveContestId)
      .then(() => {
        if (active) setStandingsError(null);
      })
      .catch((err: Error) => {
        if (active) {
          setStandingsError(err.message || 'Failed to load contest risk matrix.');
        }
      })
      .finally(() => {
        if (active) {
          setSettledStandingsIds((prev) =>
            prev[effectiveContestId] ? prev : { ...prev, [effectiveContestId]: true }
          );
        }
      });

    return () => {
      active = false;
    };
  }, [effectiveContestId, fetchStandings]);

  const loadingStandings = Boolean(
    effectiveContestId && !standingsMap[effectiveContestId] && !settledStandingsIds[effectiveContestId]
  );

  const standings = useMemo(
    () => (effectiveContestId ? getContestStandings(effectiveContestId) : []),
    [effectiveContestId, getContestStandings]
  );

  const dqLookupByContest = useMemo(() => {
    const map = new Map<string, Set<string>>();
    for (const [cid, rows] of Object.entries(standingsMap)) {
      map.set(cid, new Set(rows.filter((r) => r.isDisqualified).map((r) => r.userId)));
    }
    return map;
  }, [standingsMap]);

  const scopedEvents = useMemo(() => {
    if (contestScope === 'SELECTED' && effectiveContestId) {
      return antiCheatEvents.filter((e) => e.contestId === effectiveContestId);
    }
    return antiCheatEvents;
  }, [antiCheatEvents, contestScope, effectiveContestId]);

  const scopedReports = useMemo(() => {
    if (contestScope === 'SELECTED' && effectiveContestId) {
      return plagiarismReports.filter((r) => r.contestId === effectiveContestId);
    }
    return plagiarismReports;
  }, [plagiarismReports, contestScope, effectiveContestId]);

  const criticalOrHighCount = useMemo(
    () => scopedEvents.filter((e) => e.severity === 'critical' || e.severity === 'high').length,
    [scopedEvents]
  );

  const criticalEventCount = useMemo(
    () => scopedEvents.filter((e) => e.severity === 'critical').length,
    [scopedEvents]
  );

  const flaggedRoster = useMemo(
    () => standings.filter((s) => s.cheatRiskScore >= 30 || s.isDisqualified),
    [standings]
  );

  const disqualifiedCount = useMemo(
    () => standings.filter((s) => s.isDisqualified).length,
    [standings]
  );

  const pendingPlagCount = useMemo(
    () => scopedReports.filter((r) => r.status === 'PENDING_REVIEW').length,
    [scopedReports]
  );

  const posture = useMemo(() => {
    if (criticalEventCount > 0 || pendingPlagCount > 0 && scopedReports.some((r) => r.similarityPercentage >= 85 && r.status === 'PENDING_REVIEW')) {
      return { label: 'CRITICAL', className: 'is-critical' };
    }
    if (criticalOrHighCount > 0 || flaggedRoster.length > 0 || pendingPlagCount > 0) {
      return { label: 'ELEVATED', className: 'is-warning' };
    }
    return { label: 'NOMINAL', className: 'is-ok' };
  }, [criticalEventCount, criticalOrHighCount, flaggedRoster.length, pendingPlagCount, scopedReports]);

  const filteredEvents = useMemo(() => {
    const q = eventSearch.trim().toLowerCase();
    return scopedEvents.filter((evt) => {
      if (severityFilter !== 'ALL' && evt.severity.toUpperCase() !== severityFilter) {
        return false;
      }
      if (!q) return true;
      const contestName = (contestTitleMap.get(evt.contestId) || evt.contestId).toLowerCase();
      return (
        evt.username.toLowerCase().includes(q) ||
        evt.id.toLowerCase().includes(q) ||
        evt.type.toLowerCase().includes(q) ||
        evt.details.toLowerCase().includes(q) ||
        contestName.includes(q)
      );
    });
  }, [scopedEvents, severityFilter, eventSearch, contestTitleMap]);

  const filteredRiskRows = useMemo(() => {
    const q = riskSearch.trim().toLowerCase();
    const base = standings.filter((s) => {
      if (riskFilter === 'FLAGGED') return s.cheatRiskScore >= 30 || s.isDisqualified;
      if (riskFilter === 'DISQUALIFIED') return Boolean(s.isDisqualified);
      return true;
    });
    const sorted = [...base].sort((a, b) => {
      if (Boolean(a.isDisqualified) !== Boolean(b.isDisqualified)) {
        return a.isDisqualified ? -1 : 1;
      }
      if (b.cheatRiskScore !== a.cheatRiskScore) return b.cheatRiskScore - a.cheatRiskScore;
      if (b.violationsCount !== a.violationsCount) return b.violationsCount - a.violationsCount;
      return a.rank - b.rank;
    });
    if (!q) return sorted;
    return sorted.filter(
      (s) =>
        s.username.toLowerCase().includes(q) ||
        (s.country || '').toLowerCase().includes(q) ||
        (s.dqReason || '').toLowerCase().includes(q)
    );
  }, [standings, riskFilter, riskSearch]);

  const filteredReports = useMemo(() => {
    const q = plagSearch.trim().toLowerCase();
    return scopedReports.filter((rep) => {
      if (plagStatusFilter !== 'ALL' && rep.status !== plagStatusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        rep.id.toLowerCase().includes(q) ||
        rep.problemTitle.toLowerCase().includes(q) ||
        rep.user1.username.toLowerCase().includes(q) ||
        rep.user2.username.toLowerCase().includes(q)
      );
    });
  }, [scopedReports, plagStatusFilter, plagSearch]);

  const selectedPlagiarism = useMemo(() => {
    if (filteredReports.length === 0) return null;
    return filteredReports.find((r) => r.id === selectedPlagiarismId) || filteredReports[0];
  }, [filteredReports, selectedPlagiarismId]);

  const sharedLineSet = useMemo(() => {
    if (!selectedPlagiarism) return new Set<string>();
    const lines1 = new Set(
      selectedPlagiarism.user1.code
        .split('\n')
        .map(normalizeComparisonLine)
        .filter((line) => line.length > 3)
    );
    const shared = new Set<string>();
    for (const raw of selectedPlagiarism.user2.code.split('\n')) {
      const norm = normalizeComparisonLine(raw);
      if (norm.length > 3 && lines1.has(norm)) {
        shared.add(norm);
      }
    }
    return shared;
  }, [selectedPlagiarism]);

  const openDisqualifyModal = (target: DisqualifyTarget) => {
    setDqTarget(target);
    setDqReason(target.defaultReason);
    setDqError(null);
  };

  const handleConfirmDisqualify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dqTarget) return;
    const trimmed = dqReason.trim();
    if (!trimmed) {
      setDqError('Provide a short moderation reason before disqualifying.');
      return;
    }

    setDqSubmitting(true);
    setDqError(null);
    try {
      await disqualifyParticipant(dqTarget.contestId, dqTarget.userId, trimmed);
      setActionFeedback({
        variant: 'success',
        message: `Disqualified @${dqTarget.username} (${contestTitleMap.get(dqTarget.contestId) || dqTarget.contestId}).`,
      });
      setDqTarget(null);
      setDqReason('');
    } catch (err) {
      setDqError((err as Error).message || 'Failed to disqualify participant.');
    } finally {
      setDqSubmitting(false);
    }
  };

  const handlePardon = async (contestId: string, userId: string, username: string) => {
    const key = `pardon:${contestId}:${userId}`;
    setBusyKey(key);
    try {
      await pardonParticipant(contestId, userId);
      setActionFeedback({
        variant: 'success',
        message: `Cleared proctoring flags and pardoned @${username}.`,
      });
    } catch (err) {
      setActionFeedback({
        variant: 'error',
        message: (err as Error).message || `Failed to pardon @${username}.`,
      });
    } finally {
      setBusyKey(null);
    }
  };

  const handleConfirmCollusionAndDq = async (report: PlagiarismReport) => {
    const key = `plag-dq:${report.id}`;
    setBusyKey(key);
    try {
      await disqualifyParticipant(report.contestId, report.user1.userId, 'Code Collusion');
      await disqualifyParticipant(report.contestId, report.user2.userId, 'Code Collusion');
      await updatePlagiarismStatus(report.id, 'CONFIRMED_COLLUSION');
      setCollusionConfirmReport(null);
      setActionFeedback({
        variant: 'success',
        message: `Confirmed collusion and disqualified @${report.user1.username} & @${report.user2.username}.`,
      });
    } catch (err) {
      setCollusionConfirmReport(null);
      setActionFeedback({
        variant: 'error',
        message: (err as Error).message || 'Failed to confirm collusion.',
      });
    } finally {
      setBusyKey(null);
    }
  };

  const handleUpdatePlagStatus = async (
    report: PlagiarismReport,
    status: PlagiarismReport['status']
  ) => {
    const key = `plag-status:${report.id}:${status}`;
    setBusyKey(key);
    try {
      await updatePlagiarismStatus(report.id, status);
      setActionFeedback({
        variant: 'success',
        message: `Updated similarity report ${report.id} to ${getPlagiarismBadgeMeta(status).label}.`,
      });
    } catch (err) {
      setActionFeedback({
        variant: 'error',
        message: (err as Error).message || 'Failed to update report status.',
      });
    } finally {
      setBusyKey(null);
    }
  };

  const handleCopyCode = async (pane: 'user1' | 'user2', code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedPane(pane);
      window.setTimeout(() => {
        setCopiedPane((cur) => (cur === pane ? null : cur));
      }, 1500);
    } catch {
      // clipboard unavailable
    }
  };

  const resetEventFilters = () => {
    setEventSearch('');
    setSeverityFilter('ALL');
    setContestScope('ALL');
  };

  const resetRiskFilters = () => {
    setRiskSearch('');
    setRiskFilter('FLAGGED');
  };

  const resetPlagFilters = () => {
    setPlagSearch('');
    setPlagStatusFilter('ALL');
    setContestScope('ALL');
  };

  const hasEventFilters =
    eventSearch.trim() !== '' || severityFilter !== 'ALL' || contestScope !== 'ALL';
  const hasRiskFilters = riskSearch.trim() !== '' || riskFilter !== 'FLAGGED';
  const hasPlagFilters =
    plagSearch.trim() !== '' || plagStatusFilter !== 'ALL' || contestScope !== 'ALL';

  const renderCodePane = (
    pane: 'user1' | 'user2',
    user: PlagiarismReport['user1']
  ) => {
    const lines = user.code.split('\n');
    return (
      <div className="cr-sn-code-pane">
        <div className="cr-sn-code-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
            <span className="cr-mono" style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--text-primary)' }}>
              @{user.username}
            </span>
            <span className="cr-mono cr-tabular" style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
              {lines.length}L
            </span>
          </div>
          <button
            type="button"
            onClick={() => handleCopyCode(pane, user.code)}
            className="btn-ghost"
            style={{ fontSize: '11.5px', padding: '4px 8px' }}
          >
            {copiedPane === pane ? (
              <>
                <Check size={13} strokeWidth={1.5} aria-hidden="true" />
                Copied
              </>
            ) : (
              <>
                <Copy size={13} strokeWidth={1.5} aria-hidden="true" />
                Copy
              </>
            )}
          </button>
        </div>
        <div className="cr-sn-code-body" role="region" aria-label={`Submission source for ${user.username}`}>
          {lines.map((line, idx) => {
            const norm = normalizeComparisonLine(line);
            const isShared = norm.length > 3 && sharedLineSet.has(norm);
            return (
              <div
                key={idx}
                className={`cr-sn-code-line${isShared ? ' is-shared' : ''}`}
              >
                <span className="cr-sn-code-ln">{idx + 1}</span>
                <span className="cr-sn-code-text">{line || ' '}</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="cr-container cr-sn-page">
      {/* Header */}
      <header className="cr-sn-header">
        <div>
          <h1 className="cr-page-title">Sentinel Proctor Hub</h1>
          <p className="cr-page-subtitle">
            Real-time anti-cheat telemetry, contestant risk scoring, and token similarity review.
          </p>
        </div>

        <div className="cr-sn-header-actions">
          <select
            id="sentinel-contest-select"
            name="sentinelContestSelect"
            aria-label="Select contest to monitor"
            value={effectiveContestId}
            disabled={contests.length === 0}
            onChange={(e) => setSelectedContestId(e.target.value)}
            className="cr-sn-contest-select"
          >
            {contests.length === 0 ? (
              <option value="">No contests configured</option>
            ) : (
              contests.map((c) => (
                <option key={c.id} value={c.id}>
                  [{c.status}] {c.title}
                </option>
              ))
            )}
          </select>

          <button
            type="button"
            onClick={() => syncAllProctoring(true)}
            disabled={refreshing}
            className="btn-secondary"
            style={{ height: '36px' }}
          >
            <RefreshCw
              size={14}
              strokeWidth={1.5}
              className={refreshing ? 'cr-spin' : undefined}
              aria-hidden="true"
            />
            {refreshing ? 'Syncing' : 'Refresh'}
          </button>
        </div>
      </header>

      {/* Unified Hairline Telemetry & Policy Strip */}
      <section className="cr-sn-telemetry" aria-label="Sentinel integrity telemetry summary">
        <div className="cr-sn-status-rail">
          <div className="cr-sn-status-left">
            <span className={`cr-sn-badge ${posture.className}`}>
              <span className="cr-sn-dot" aria-hidden="true" />
              Posture: {posture.label}
            </span>

            {selectedContest ? (
              <div className="cr-sn-policy-meta">
                <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                  {selectedContest.title}
                </span>
                <span className="cr-sn-policy-sep" aria-hidden="true">/</span>
                <span className="cr-mono" style={{ textTransform: 'uppercase' }}>
                  {selectedContest.antiCheatStrictness}
                </span>
                <span className="cr-sn-policy-sep" aria-hidden="true">/</span>
                <span>{selectedContest.allowPaste ? 'Paste Allowed' : 'Paste Blocked'}</span>
                <span className="cr-sn-policy-sep" aria-hidden="true">/</span>
                <span className="cr-mono cr-tabular">
                  Max Tabs: {selectedContest.maxTabSwitchesAllowed}
                </span>
                <span className="cr-sn-policy-sep" aria-hidden="true">/</span>
                <span className="cr-mono cr-tabular">
                  Roster: {standings.length}
                </span>
              </div>
            ) : (
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                Standby — create or schedule a contest in Admin Studio to activate per-contest risk tracking.
              </span>
            )}
          </div>

          <div className="cr-sn-sync-stamp cr-tabular">
            {lastSyncedAt
              ? `Synced ${formatTimestamp(lastSyncedAt)}`
              : fetchError
              ? 'Sync failed'
              : 'Syncing telemetry...'}
          </div>
        </div>

        <div className="cr-sn-metrics">
          <div className="cr-sn-metric">
            <span className="cr-sn-metric-label">Telemetry Events</span>
            <span className="cr-sn-metric-val cr-tabular">{scopedEvents.length}</span>
            <span className="cr-sn-metric-sub">
              {contestScope === 'SELECTED' && selectedContest ? 'Selected contest' : 'All contests'}
            </span>
          </div>

          <div className="cr-sn-metric">
            <span className="cr-sn-metric-label">Critical &amp; High</span>
            <span className={`cr-sn-metric-val cr-tabular ${criticalOrHighCount > 0 ? 'is-critical' : 'is-ok'}`}>
              {criticalOrHighCount}
            </span>
            <span className="cr-sn-metric-sub cr-tabular">{criticalEventCount} critical</span>
          </div>

          <div className="cr-sn-metric">
            <span className="cr-sn-metric-label">Flagged Roster</span>
            <span className={`cr-sn-metric-val cr-tabular ${flaggedRoster.length > 0 ? 'is-warning' : ''}`}>
              {flaggedRoster.length}
            </span>
            <span className="cr-sn-metric-sub cr-tabular">
              {selectedContest ? `of ${standings.length} registered` : 'No contest'}
            </span>
          </div>

          <div className="cr-sn-metric">
            <span className="cr-sn-metric-label">Similarity Queue</span>
            <span className={`cr-sn-metric-val cr-tabular ${pendingPlagCount > 0 ? 'is-warning' : ''}`}>
              {pendingPlagCount}
            </span>
            <span className="cr-sn-metric-sub cr-tabular">{scopedReports.length} total pairs</span>
          </div>

          <div className="cr-sn-metric">
            <span className="cr-sn-metric-label">Disqualified</span>
            <span className={`cr-sn-metric-val cr-tabular ${disqualifiedCount > 0 ? 'is-critical' : ''}`}>
              {disqualifiedCount}
            </span>
            <span className="cr-sn-metric-sub">
              {selectedContest ? selectedContest.status : 'Standby'}
            </span>
          </div>
        </div>
      </section>

      {/* Error & Feedback Notices */}
      {fetchError && (
        <InlineNotice variant="error">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <span>{fetchError}</span>
            <button
              type="button"
              onClick={() => syncAllProctoring(true)}
              className="btn-secondary cr-btn-compact"
            >
              Retry
            </button>
          </span>
        </InlineNotice>
      )}

      {actionFeedback && (
        <InlineNotice
          variant={actionFeedback.variant}
          onDismiss={() => setActionFeedback(null)}
        >
          {actionFeedback.message}
        </InlineNotice>
      )}

      {/* Segmented View Switcher */}
      <div className="cr-sn-tabs-row">
        <div className="cr-sn-tabs" role="tablist" aria-label="Sentinel monitoring views">
          <button
            type="button"
            role="tab"
            id="sentinel-tab-events"
            aria-selected={activeTab === 'live-telemetry'}
            aria-controls="sentinel-panel-events"
            onClick={() => setActiveTab('live-telemetry')}
            className="cr-sn-tab"
          >
            <Radio size={14} strokeWidth={1.5} aria-hidden="true" />
            <span>Event Stream</span>
            <span className="cr-sn-tab-count">{scopedEvents.length}</span>
          </button>

          <button
            type="button"
            role="tab"
            id="sentinel-tab-risk"
            aria-selected={activeTab === 'risk-matrix'}
            aria-controls="sentinel-panel-risk"
            onClick={() => setActiveTab('risk-matrix')}
            className="cr-sn-tab"
          >
            <AlertTriangle size={14} strokeWidth={1.5} aria-hidden="true" />
            <span>Risk Matrix</span>
            <span className="cr-sn-tab-count">{flaggedRoster.length}</span>
          </button>

          <button
            type="button"
            role="tab"
            id="sentinel-tab-plag"
            aria-selected={activeTab === 'plagiarism-detector'}
            aria-controls="sentinel-panel-plag"
            onClick={() => setActiveTab('plagiarism-detector')}
            className="cr-sn-tab"
          >
            <GitCompare size={14} strokeWidth={1.5} aria-hidden="true" />
            <span>Similarity Reports</span>
            <span className="cr-sn-tab-count">{scopedReports.length}</span>
          </button>
        </div>

        {activeTab !== 'risk-matrix' && contests.length > 0 && (
          <div className="cr-sn-seg" role="group" aria-label="Filter telemetry by contest scope">
            <button
              type="button"
              aria-pressed={contestScope === 'ALL'}
              onClick={() => setContestScope('ALL')}
              className="cr-sn-seg-btn"
            >
              All Contests
            </button>
            <button
              type="button"
              aria-pressed={contestScope === 'SELECTED'}
              onClick={() => setContestScope('SELECTED')}
              className="cr-sn-seg-btn"
            >
              Selected Contest
            </button>
          </div>
        )}
      </div>

      {/* TAB 1: Event Stream */}
      {activeTab === 'live-telemetry' && (
        <section
          id="sentinel-panel-events"
          role="tabpanel"
          aria-labelledby="sentinel-tab-events"
          style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
        >
          <div className="cr-sn-toolbar">
            <div className="cr-sn-toolbar-left">
              <div className="cr-sn-search-wrap">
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
                  id="sentinel-event-search"
                  name="sentinelEventSearch"
                  type="text"
                  aria-label="Search telemetry events by handle, violation, ID, or details"
                  placeholder="Search @handle, ID, or violation..."
                  value={eventSearch}
                  onChange={(e) => setEventSearch(e.target.value)}
                  className="cr-sn-search-input"
                />
                {eventSearch && (
                  <button
                    type="button"
                    aria-label="Clear event search"
                    onClick={() => setEventSearch('')}
                    className="cr-sn-search-clear"
                  >
                    <X size={13} strokeWidth={1.5} aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="cr-sn-seg" role="group" aria-label="Filter events by severity">
                {(['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'] as const).map((sev) => (
                  <button
                    type="button"
                    key={sev}
                    aria-pressed={severityFilter === sev}
                    onClick={() => setSeverityFilter(sev)}
                    className="cr-sn-seg-btn"
                  >
                    {sev}
                  </button>
                ))}
              </div>
            </div>

            <div className="cr-sn-toolbar-right">
              <span className="cr-sn-count">
                {filteredEvents.length} / {scopedEvents.length}
              </span>
              {hasEventFilters && (
                <button
                  type="button"
                  onClick={resetEventFilters}
                  className="btn-secondary"
                  style={{ fontSize: '12px', padding: '5px 10px' }}
                >
                  <RotateCcw size={13} strokeWidth={1.5} aria-hidden="true" />
                  Reset
                </button>
              )}
            </div>
          </div>

          {initialSyncing ? (
            <SkeletonTableRows rows={6} cols={7} />
          ) : filteredEvents.length === 0 ? (
            <EmptyState
              icon={<Radio size={19} strokeWidth={1.5} />}
              title={
                scopedEvents.length === 0
                  ? 'No telemetry events logged'
                  : 'No events match your active filters'
              }
              description={
                scopedEvents.length === 0
                  ? 'Proctoring violations such as tab switches, fullscreen exits, devtools inspection, or paste drops appear here in real time.'
                  : 'Adjust the severity filter, contest scope, or search query to inspect logged events.'
              }
              action={
                hasEventFilters ? (
                  <button type="button" onClick={resetEventFilters} className="btn-secondary">
                    <RotateCcw size={13} strokeWidth={1.5} aria-hidden="true" />
                    Reset Filters
                  </button>
                ) : undefined
              }
            />
          ) : (
            <div className="cr-table-wrap">
              <table className="cr-table cr-sn-table cr-sn-events-table" aria-label="Intercepted anti-cheat telemetry events">
                <thead>
                  <tr>
                    <th scope="col" style={{ width: '92px' }}>Time</th>
                    <th scope="col" className="cr-sn-col-hide-sm" style={{ width: '124px' }}>Event ID</th>
                    <th scope="col" style={{ width: '108px' }}>Severity</th>
                    <th scope="col" style={{ width: '160px' }}>Contestant</th>
                    <th scope="col" className="cr-sn-col-hide-sm" style={{ width: '150px' }}>Violation</th>
                    <th scope="col" className="cr-sn-col-hide-sm">Details</th>
                    <th scope="col" style={{ width: '116px', textAlign: 'right' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEvents.map((evt) => {
                    const sevMeta = getSeverityBadgeMeta(evt.severity);
                    const isDq = dqLookupByContest.get(evt.contestId)?.has(evt.userId) ?? false;
                    const pardonKey = `pardon:${evt.contestId}:${evt.userId}`;
                    const contestLabel = contestTitleMap.get(evt.contestId) || evt.contestId;

                    return (
                      <tr key={evt.id} className={isDq ? 'is-dq' : undefined}>
                        <td className="cr-sn-cell-time" title={evt.timestamp}>
                          {formatTimestamp(evt.timestamp)}
                        </td>

                        <td className="cr-sn-cell-id cr-sn-col-hide-sm" title={evt.id}>
                          {evt.id}
                        </td>

                        <td>
                          <span className={`cr-sn-badge ${sevMeta.className}`}>
                            <span className="cr-sn-dot" aria-hidden="true" />
                            {sevMeta.label}
                          </span>
                        </td>

                        <td>
                          <div style={{ fontWeight: 600, fontSize: '13px', color: 'var(--text-primary)' }}>
                            @{evt.username}
                          </div>
                          <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '180px' }}>
                            {contestLabel}
                          </div>
                          <div className="cr-sn-mobile-meta">
                            <span className="cr-mono">{formatViolationLabel(evt.type)}</span>
                            <span>·</span>
                            <span>{evt.details}</span>
                          </div>
                        </td>

                        <td className="cr-sn-col-hide-sm">
                          <span className="cr-mono" style={{ fontSize: '11.5px', fontWeight: 600, color: 'var(--text-primary)' }}>
                            {formatViolationLabel(evt.type)}
                          </span>
                        </td>

                        <td className="cr-sn-cell-details cr-sn-col-hide-sm">
                          {evt.details}
                        </td>

                        <td style={{ textAlign: 'right' }}>
                          {isDq ? (
                            <button
                              type="button"
                              disabled={busyKey === pardonKey}
                              aria-label={`Pardon @${evt.username}`}
                              onClick={() => handlePardon(evt.contestId, evt.userId, evt.username)}
                              className="btn-success"
                              style={{ fontSize: '11.5px', padding: '4px 9px' }}
                            >
                              <UserCheck size={12} strokeWidth={1.5} aria-hidden="true" />
                              Pardon
                            </button>
                          ) : (
                            <button
                              type="button"
                              aria-label={`Disqualify @${evt.username}`}
                              onClick={() =>
                                openDisqualifyModal({
                                  contestId: evt.contestId,
                                  userId: evt.userId,
                                  username: evt.username,
                                  defaultReason: `Proctoring: ${formatViolationLabel(evt.type)} — ${evt.details}`,
                                  contextLabel: contestLabel,
                                })
                              }
                              className="btn-danger"
                              style={{ fontSize: '11.5px', padding: '4px 9px' }}
                            >
                              <UserX size={12} strokeWidth={1.5} aria-hidden="true" />
                              Disqualify
                            </button>
                          )}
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

      {/* TAB 2: Risk Matrix */}
      {activeTab === 'risk-matrix' && (
        <section
          id="sentinel-panel-risk"
          role="tabpanel"
          aria-labelledby="sentinel-tab-risk"
          style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
        >
          {standingsError && (
            <InlineNotice variant="error">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <span>{standingsError}</span>
                {effectiveContestId && (
                  <button
                    type="button"
                    onClick={() => fetchStandings(effectiveContestId).catch(() => {})}
                    className="btn-secondary cr-btn-compact"
                  >
                    Retry
                  </button>
                )}
              </span>
            </InlineNotice>
          )}

          <div className="cr-sn-toolbar">
            <div className="cr-sn-toolbar-left">
              <div className="cr-sn-search-wrap">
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
                  id="sentinel-risk-search"
                  name="sentinelRiskSearch"
                  type="text"
                  aria-label="Search roster by handle, country, or reason"
                  placeholder="Search @handle or country..."
                  value={riskSearch}
                  onChange={(e) => setRiskSearch(e.target.value)}
                  className="cr-sn-search-input"
                />
                {riskSearch && (
                  <button
                    type="button"
                    aria-label="Clear roster search"
                    onClick={() => setRiskSearch('')}
                    className="cr-sn-search-clear"
                  >
                    <X size={13} strokeWidth={1.5} aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="cr-sn-seg" role="group" aria-label="Filter contestant risk matrix">
                <button
                  type="button"
                  aria-pressed={riskFilter === 'FLAGGED'}
                  onClick={() => setRiskFilter('FLAGGED')}
                  className="cr-sn-seg-btn cr-tabular"
                >
                  Flagged ({flaggedRoster.length})
                </button>
                <button
                  type="button"
                  aria-pressed={riskFilter === 'DISQUALIFIED'}
                  onClick={() => setRiskFilter('DISQUALIFIED')}
                  className="cr-sn-seg-btn cr-tabular"
                >
                  Disqualified ({disqualifiedCount})
                </button>
                <button
                  type="button"
                  aria-pressed={riskFilter === 'ALL'}
                  onClick={() => setRiskFilter('ALL')}
                  className="cr-sn-seg-btn cr-tabular"
                >
                  All Roster ({standings.length})
                </button>
              </div>
            </div>

            <div className="cr-sn-toolbar-right">
              <span className="cr-sn-count cr-tabular">
                {filteredRiskRows.length} / {standings.length}
              </span>
              {hasRiskFilters && (
                <button
                  type="button"
                  onClick={resetRiskFilters}
                  className="btn-secondary"
                  style={{ fontSize: '12px', padding: '5px 10px' }}
                >
                  <RotateCcw size={13} strokeWidth={1.5} aria-hidden="true" />
                  Reset
                </button>
              )}
            </div>
          </div>

          {!effectiveContestId ? (
            <EmptyState
              icon={<Shield size={19} strokeWidth={1.5} />}
              title="No contest selected"
              description="Create or schedule a contest in Admin Studio to monitor participant cheat risk scores and disqualification status."
            />
          ) : loadingStandings && standings.length === 0 ? (
            <SkeletonTableRows rows={5} cols={7} />
          ) : standings.length === 0 ? (
            <EmptyState
              icon={<Shield size={19} strokeWidth={1.5} />}
              title="No contestants registered"
              description="Participants who register for or submit in this contest will appear in the risk matrix."
            />
          ) : filteredRiskRows.length === 0 ? (
            <EmptyState
              icon={<Shield size={19} strokeWidth={1.5} />}
              title={
                riskFilter === 'FLAGGED' && riskSearch.trim() === ''
                  ? 'All clear — no elevated risk'
                  : 'No contestants match your filters'
              }
              description={
                riskFilter === 'FLAGGED' && riskSearch.trim() === ''
                  ? 'No participants have crossed the 30% proctoring risk threshold or been disqualified in this contest.'
                  : 'Clear your search query or switch to the full contest roster.'
              }
              action={
                riskFilter === 'FLAGGED' && riskSearch.trim() === '' ? (
                  <button
                    type="button"
                    onClick={() => setRiskFilter('ALL')}
                    className="btn-secondary cr-tabular"
                  >
                    View All {standings.length} Contestants
                  </button>
                ) : (
                  <button type="button" onClick={resetRiskFilters} className="btn-secondary">
                    <RotateCcw size={13} strokeWidth={1.5} aria-hidden="true" />
                    Reset Filters
                  </button>
                )
              }
            />
          ) : (
            <div className="cr-table-wrap">
              <table className="cr-table cr-sn-table cr-sn-risk-table" aria-label="Contestant risk matrix">
                <thead>
                  <tr>
                    <th scope="col" className="cr-sn-col-hide-sm" style={{ width: '72px', textAlign: 'right' }}>Rank</th>
                    <th scope="col">Contestant</th>
                    <th scope="col" style={{ width: '124px' }}>Status</th>
                    <th scope="col" style={{ width: '148px' }}>Risk Score</th>
                    <th scope="col" className="cr-sn-col-hide-sm" style={{ width: '104px', textAlign: 'right' }}>Violations</th>
                    <th scope="col" className="cr-sn-col-hide-sm" style={{ width: '96px', textAlign: 'right' }}>Score</th>
                    <th scope="col" style={{ width: '122px', textAlign: 'right' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRiskRows.map((sp: ContestStanding) => {
                    const riskTone = getRiskTone(sp.cheatRiskScore, sp.isDisqualified);
                    const pardonKey = `pardon:${effectiveContestId}:${sp.userId}`;
                    const statusLabel = sp.isDisqualified
                      ? 'DISQUALIFIED'
                      : sp.cheatRiskScore >= 50
                      ? 'HIGH RISK'
                      : sp.cheatRiskScore >= 30
                      ? 'FLAGGED'
                      : 'CLEAR';

                    return (
                      <tr key={sp.userId} className={sp.isDisqualified ? 'is-dq' : undefined}>
                        <td className="cr-mono cr-tabular cr-sn-col-hide-sm" style={{ textAlign: 'right', fontWeight: 700, color: 'var(--text-secondary)' }}>
                          #{sp.rank}
                        </td>

                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                            <img src={sp.avatar} alt="" width={26} height={26} loading="lazy" aria-hidden="true" className="cr-sn-avatar" />
                            <div style={{ minWidth: 0 }}>
                              <div style={{ fontWeight: 600, fontSize: '13px', color: 'var(--text-primary)' }}>
                                @{sp.username}
                              </div>
                              <div className="cr-mono cr-tabular" style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>
                                {sp.country}
                                {sp.dqReason ? ` · ${sp.dqReason}` : ''}
                              </div>
                              <div className="cr-sn-mobile-meta cr-mono cr-tabular">
                                <span>#{sp.rank}</span>
                                <span>·</span>
                                <span>{sp.violationsCount} violations</span>
                                <span>·</span>
                                <span>{sp.totalScore} pts</span>
                              </div>
                            </div>
                          </div>
                        </td>

                        <td>
                          <span className={`cr-sn-badge ${riskTone}`}>
                            <span className="cr-sn-dot" aria-hidden="true" />
                            {statusLabel}
                          </span>
                        </td>

                        <td>
                          <div className="cr-sn-risk-cell">
                            <div className="cr-sn-risk-track" aria-hidden="true">
                              <div
                                className={`cr-sn-risk-fill ${riskTone}`}
                                style={{ width: `${Math.min(100, Math.max(0, sp.cheatRiskScore))}%` }}
                              />
                            </div>
                            <span className="cr-mono cr-tabular" style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--text-primary)' }}>
                              {sp.cheatRiskScore}%
                            </span>
                          </div>
                        </td>

                        <td className="cr-mono cr-tabular cr-sn-col-hide-sm" style={{ textAlign: 'right', color: 'var(--text-primary)', fontWeight: 600 }}>
                          {sp.violationsCount}
                        </td>

                        <td className="cr-mono cr-tabular cr-sn-col-hide-sm" style={{ textAlign: 'right', color: 'var(--text-secondary)' }}>
                          {sp.totalScore} pts
                        </td>

                        <td style={{ textAlign: 'right' }}>
                          {sp.isDisqualified ? (
                            <button
                              type="button"
                              disabled={busyKey === pardonKey}
                              aria-label={`Pardon @${sp.username}`}
                              onClick={() => handlePardon(effectiveContestId, sp.userId, sp.username)}
                              className="btn-success"
                              style={{ fontSize: '11.5px', padding: '4px 9px' }}
                            >
                              <UserCheck size={12} strokeWidth={1.5} aria-hidden="true" />
                              Pardon
                            </button>
                          ) : (
                            <button
                              type="button"
                              aria-label={`Disqualify @${sp.username}`}
                              onClick={() =>
                                openDisqualifyModal({
                                  contestId: effectiveContestId,
                                  userId: sp.userId,
                                  username: sp.username,
                                  defaultReason: `Proctoring: Flagged by CODE ROYALE Sentinel (${sp.cheatRiskScore}% risk)`,
                                  contextLabel: selectedContest?.title,
                                })
                              }
                              className="btn-danger"
                              style={{ fontSize: '11.5px', padding: '4px 9px' }}
                            >
                              <UserX size={12} strokeWidth={1.5} aria-hidden="true" />
                              Disqualify
                            </button>
                          )}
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

      {/* TAB 3: Similarity Reports */}
      {activeTab === 'plagiarism-detector' && (
        <section
          id="sentinel-panel-plag"
          role="tabpanel"
          aria-labelledby="sentinel-tab-plag"
          style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
        >
          <div className="cr-sn-toolbar">
            <div className="cr-sn-toolbar-left">
              <div className="cr-sn-search-wrap">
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
                  id="sentinel-plag-search"
                  name="sentinelPlagSearch"
                  type="text"
                  aria-label="Search similarity reports by handle, problem, or report ID"
                  placeholder="Search @handle, problem, or ID..."
                  value={plagSearch}
                  onChange={(e) => setPlagSearch(e.target.value)}
                  className="cr-sn-search-input"
                />
                {plagSearch && (
                  <button
                    type="button"
                    aria-label="Clear similarity search"
                    onClick={() => setPlagSearch('')}
                    className="cr-sn-search-clear"
                  >
                    <X size={13} strokeWidth={1.5} aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="cr-sn-seg" role="group" aria-label="Filter similarity reports by review status">
                {(
                  [
                    { key: 'ALL', label: 'ALL' },
                    { key: 'PENDING_REVIEW', label: 'PENDING' },
                    { key: 'CONFIRMED_COLLUSION', label: 'CONFIRMED' },
                    { key: 'CLEARED', label: 'CLEARED' },
                  ] as const
                ).map((item) => (
                  <button
                    type="button"
                    key={item.key}
                    aria-pressed={plagStatusFilter === item.key}
                    onClick={() => setPlagStatusFilter(item.key)}
                    className="cr-sn-seg-btn"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="cr-sn-toolbar-right">
              <span className="cr-sn-count">
                {filteredReports.length} / {scopedReports.length}
              </span>
              {hasPlagFilters && (
                <button
                  type="button"
                  onClick={resetPlagFilters}
                  className="btn-secondary"
                  style={{ fontSize: '12px', padding: '5px 10px' }}
                >
                  <RotateCcw size={13} strokeWidth={1.5} aria-hidden="true" />
                  Reset
                </button>
              )}
            </div>
          </div>

          {initialSyncing ? (
            <div className="cr-sn-plag-workbench" aria-busy="true" aria-label="Loading similarity workbench">
              <div className="cr-sn-plag-rail" style={{ padding: '14px', gap: '10px' }}>
                <Skeleton width={120} height={12} />
                <Skeleton width="100%" height={54} />
                <Skeleton width="100%" height={54} />
                <Skeleton width="100%" height={54} />
              </div>
              <div className="cr-sn-plag-detail" style={{ padding: '16px', gap: '14px' }}>
                <Skeleton width={240} height={18} />
                <div className="cr-grid-2">
                  <Skeleton width="100%" height={220} />
                  <Skeleton width="100%" height={220} />
                </div>
              </div>
            </div>
          ) : filteredReports.length === 0 ? (
            <EmptyState
              icon={<GitCompare size={19} strokeWidth={1.5} />}
              title={
                scopedReports.length === 0
                  ? 'No code similarity reports'
                  : 'No similarity pairs match your filters'
              }
              description={
                scopedReports.length === 0
                  ? 'Automated N-gram token similarity matches between contestant submissions will be listed here for side-by-side review.'
                  : 'Reset the status filter, contest scope, or search query to inspect flagged pairs.'
              }
              action={
                hasPlagFilters ? (
                  <button type="button" onClick={resetPlagFilters} className="btn-secondary">
                    <RotateCcw size={13} strokeWidth={1.5} aria-hidden="true" />
                    Reset Filters
                  </button>
                ) : undefined
              }
            />
          ) : (
            <div className="cr-sn-plag-workbench">
              <div className="cr-sn-plag-rail">
                <div className="cr-sn-rail-head">
                  <span>Flagged Pairs</span>
                  <span className="cr-mono cr-tabular">{filteredReports.length}</span>
                </div>
                <div className="cr-sn-rail-list" role="listbox" aria-label="Flagged submission pairs">
                  {filteredReports.map((rep) => {
                    const isSelected = selectedPlagiarism?.id === rep.id;
                    const statusMeta = getPlagiarismBadgeMeta(rep.status);
                    const pctTone = rep.similarityPercentage >= 85 ? 'is-critical' : 'is-warning';

                    return (
                      <button
                        key={rep.id}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => setSelectedPlagiarismId(rep.id)}
                        className={`cr-sn-pair-row${isSelected ? ' is-active' : ''}`}
                      >
                        <div className="cr-sn-pair-top">
                          <span className={`cr-sn-pair-pct ${pctTone}`}>
                            {rep.similarityPercentage}% MATCH
                          </span>
                          <span className={`cr-sn-badge ${statusMeta.className}`}>
                            <span className="cr-sn-dot" aria-hidden="true" />
                            {statusMeta.label}
                          </span>
                        </div>
                        <div className="cr-sn-pair-users">
                          @{rep.user1.username} &amp; @{rep.user2.username}
                        </div>
                        <div className="cr-sn-pair-meta">
                          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {rep.problemTitle}
                          </span>
                          <span className="cr-mono cr-tabular" style={{ flexShrink: 0 }}>
                            {rep.sharedTokenCount} tok
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {selectedPlagiarism && (
                <div className="cr-sn-plag-detail">
                  <div className="cr-sn-plag-head">
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <h2 style={{ fontSize: '16px', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
                          @{selectedPlagiarism.user1.username} vs @{selectedPlagiarism.user2.username}
                        </h2>
                        <span className={`cr-sn-badge ${getPlagiarismBadgeMeta(selectedPlagiarism.status).className}`}>
                          <span className="cr-sn-dot" aria-hidden="true" />
                          {getPlagiarismBadgeMeta(selectedPlagiarism.status).label}
                        </span>
                      </div>
                      <div className="cr-mono cr-tabular" style={{ fontSize: '11.5px', color: 'var(--text-secondary)', marginTop: '4px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        <span>{selectedPlagiarism.problemTitle}</span>
                        <span>·</span>
                        <span>{selectedPlagiarism.similarityPercentage}% similarity</span>
                        <span>·</span>
                        <span>{selectedPlagiarism.sharedTokenCount} shared tokens</span>
                        <span>·</span>
                        <span>{formatDateTime(selectedPlagiarism.detectedAt)}</span>
                        <span>·</span>
                        <span>{selectedPlagiarism.id}</span>
                      </div>
                    </div>

                    <div className="cr-sn-plag-actions">
                      <button
                        type="button"
                        disabled={busyKey === `plag-dq:${selectedPlagiarism.id}`}
                        onClick={() => setCollusionConfirmReport(selectedPlagiarism)}
                        className="btn-danger"
                        style={{ fontSize: '12px' }}
                      >
                        <UserX size={13} strokeWidth={1.5} aria-hidden="true" />
                        Confirm &amp; DQ Both
                      </button>
                      {selectedPlagiarism.status !== 'CLEARED' ? (
                        <button
                          type="button"
                          disabled={busyKey === `plag-status:${selectedPlagiarism.id}:CLEARED`}
                          onClick={() => handleUpdatePlagStatus(selectedPlagiarism, 'CLEARED')}
                          className="btn-secondary"
                          style={{ fontSize: '12px' }}
                        >
                          Mark Cleared
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={busyKey === `plag-status:${selectedPlagiarism.id}:PENDING_REVIEW`}
                          onClick={() => handleUpdatePlagStatus(selectedPlagiarism, 'PENDING_REVIEW')}
                          className="btn-secondary"
                          style={{ fontSize: '12px' }}
                        >
                          Reopen Review
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="cr-sn-code-grid">
                    {renderCodePane('user1', selectedPlagiarism.user1)}
                    {renderCodePane('user2', selectedPlagiarism.user2)}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* Collusion Dual-DQ Confirmation Modal */}
      {collusionConfirmReport && (
        <div
          className="cr-modal-overlay"
          onMouseDown={(e) => {
            collusionBackdropDown.current = e.target === e.currentTarget;
          }}
          onClick={(e) => {
            if (collusionBackdropDown.current && e.target === e.currentTarget) {
              closeCollusionConfirm();
            }
            collusionBackdropDown.current = false;
          }}
        >
          <div
            ref={collusionConfirmRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="sn-collusion-title"
            aria-describedby="sn-collusion-desc"
            className="cr-modal-dialog"
            style={{ maxWidth: '460px', padding: '20px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', marginBottom: '12px' }}>
              <h2 id="sn-collusion-title" style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>
                Confirm Collusion &amp; Disqualify Both?
              </h2>
              <button
                type="button"
                aria-label="Close confirmation dialog"
                onClick={closeCollusionConfirm}
                disabled={busyKey === `plag-dq:${collusionConfirmReport.id}`}
                className="cr-modal-close"
              >
                <X size={16} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>
            <p id="sn-collusion-desc" style={{ margin: '0 0 18px', fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
              Disqualify both <strong>@{collusionConfirmReport.user1.username}</strong> and{' '}
              <strong>@{collusionConfirmReport.user2.username}</strong> from{' '}
              <strong>{collusionConfirmReport.problemTitle}</strong> (<span className="cr-mono cr-tabular">{collusionConfirmReport.similarityPercentage}%</span>{' '}
              token similarity) and mark report <span className="cr-mono">{collusionConfirmReport.id}</span> as Confirmed Collusion?
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button
                type="button"
                onClick={closeCollusionConfirm}
                disabled={busyKey === `plag-dq:${collusionConfirmReport.id}`}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busyKey === `plag-dq:${collusionConfirmReport.id}`}
                onClick={() => void handleConfirmCollusionAndDq(collusionConfirmReport)}
                className="btn-danger"
              >
                <UserX size={14} strokeWidth={1.5} aria-hidden="true" />
                {busyKey === `plag-dq:${collusionConfirmReport.id}` ? 'Disqualifying Both...' : 'Confirm & DQ Both'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Accessible Disqualify Confirmation Modal */}
      {dqTarget && (
        <div
          className="cr-modal-overlay"
          onMouseDown={(e) => {
            dqBackdropDown.current = e.target === e.currentTarget;
          }}
          onClick={(e) => {
            if (dqBackdropDown.current && e.target === e.currentTarget) {
              closeDqModal();
            }
            dqBackdropDown.current = false;
          }}
        >
          <div
            ref={dqModalRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="sn-dq-title"
            aria-describedby="sn-dq-desc"
            className="cr-modal-dialog"
            style={{ maxWidth: '480px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="cr-rk-modal-head">
              <div>
                <h2 id="sn-dq-title" style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>
                  Disqualify @{dqTarget.username}
                </h2>
                <p id="sn-dq-desc" style={{ margin: '3px 0 0', fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                  {dqTarget.contextLabel || 'Contest moderation'} · Zeroes contest score and logs an audit entry.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={closeDqModal}
                disabled={dqSubmitting}
                className="cr-modal-close"
              >
                <X size={16} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleConfirmDisqualify}>
              <div className="cr-rk-modal-body" style={{ gap: '12px' }}>
                {dqError && <InlineNotice variant="error">{dqError}</InlineNotice>}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label
                    htmlFor="sn-dq-reason"
                    style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)' }}
                  >
                    Disqualification Reason
                  </label>
                  <input
                    ref={dqInputRef}
                    id="sn-dq-reason"
                    name="dqReason"
                    type="text"
                    value={dqReason}
                    onChange={(e) => setDqReason(e.target.value)}
                    placeholder="Enter proctoring reason..."
                    disabled={dqSubmitting}
                    style={{ width: '100%' }}
                  />
                </div>

                <div className="cr-sn-preset-row">
                  {DQ_REASON_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setDqReason(preset)}
                      disabled={dqSubmitting}
                      className="cr-sn-preset-chip"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              <div className="cr-sn-modal-foot">
                <button
                  type="button"
                  onClick={closeDqModal}
                  disabled={dqSubmitting}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={dqSubmitting}
                  className="btn-danger"
                >
                  <UserX size={14} strokeWidth={1.5} aria-hidden="true" />
                  {dqSubmitting ? 'Disqualifying...' : 'Confirm Disqualification'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

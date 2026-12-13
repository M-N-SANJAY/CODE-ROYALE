import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Ban,
  Crown,
  FileText,
  RefreshCw,
  RotateCcw,
  Search,
  Settings2,
  ShieldCheck,
  UserCheck,
  UserMinus,
  Users,
  X,
} from 'lucide-react';
import { useCodeRoyale } from '../context/CodeRoyaleContext';
import { api } from '../services/api';
import { Language, Role, RuntimeStatusResponse, SystemAuditLog, User } from '../types';
import { formatRating } from '../utils/ratingTiers';
import { EmptyState } from './ui/EmptyState';
import { InlineNotice } from './ui/InlineNotice';
import { SkeletonTableRows } from './ui/Skeleton';
import { useDialogFocusTrap } from './warfare/warfareUtils';

type OwnerTab = 'admin-mgmt' | 'audit-logs' | 'platform-controls';
type RoleFilter = 'ALL' | 'owner' | 'admin' | 'consumer';
type StatusFilter = 'ALL' | 'ACTIVE' | 'BANNED';
type AuditCategoryFilter = 'ALL' | 'user' | 'problem' | 'contest' | 'anti_cheat';

type GovernanceConfirmAction =
  | { kind: 'promote'; user: User }
  | { kind: 'demote'; user: User }
  | { kind: 'ban'; user: User }
  | { kind: 'unban'; user: User };

const BAN_REASON_PRESETS = [
  'Integrity violation',
  'Confirmed code collusion',
  'Abusive conduct',
  'Unauthorized automation',
];

const RUNTIME_ORDER: Language[] = ['javascript', 'python', 'java', 'cpp'];

function formatDateTimeCompact(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  const datePart = d.toLocaleDateString([], { month: 'short', day: 'numeric', year: '2-digit' });
  const timePart = d.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
  return `${datePart} ${timePart}`;
}

function formatShortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString([], { month: 'short', day: 'numeric', year: '2-digit' });
}

function getAuditBadgeClass(log: SystemAuditLog): string {
  if (
    log.action.includes('BAN') ||
    log.action.includes('DELETED') ||
    log.action.includes('DISQUALIFIED')
  ) {
    return 'is-danger';
  }
  if (log.action.includes('PROMOTED') || log.action.includes('FINALIZED')) {
    return 'is-amber';
  }
  if (
    log.action.includes('CREATED') ||
    log.action.includes('UNBANNED') ||
    log.action.includes('PARDONED')
  ) {
    return 'is-live';
  }
  if (log.targetType === 'anti_cheat') {
    return 'is-info';
  }
  return 'is-neutral';
}

function getRoleBadgeClass(role: Role): string {
  if (role === 'owner') return 'is-owner';
  if (role === 'admin') return 'is-admin';
  return 'is-consumer';
}

function formatRoleLabel(role: Role): string {
  if (role === 'owner') return 'OWNER';
  if (role === 'admin') return 'ADMIN';
  return 'CONTESTANT';
}

export const OwnerSuperPanel: React.FC = () => {
  const {
    currentUser,
    users,
    promoteToAdmin,
    demoteAdmin,
    banUser,
    unbanUser,
    auditLogs,
    problems,
    contests,
    antiCheatEvents,
    plagiarismReports,
    refreshGovernance,
  } = useCodeRoyale();

  const [activeTab, setActiveTab] = useState<OwnerTab>('admin-mgmt');

  // Users & Roles filters
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('ALL');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');

  // Audit Log filters
  const [auditSearch, setAuditSearch] = useState('');
  const [auditCategory, setAuditCategory] = useState<AuditCategoryFilter>('ALL');
  const [auditActorRole, setAuditActorRole] = useState<'ALL' | 'owner' | 'admin'>('ALL');

  // Sync & Runtime state
  const [initialLoading, setInitialLoading] = useState<boolean>(
    () => currentUser.role === 'owner' && users.length === 0
  );
  const [refreshing, setRefreshing] = useState(false);
  const [govError, setGovError] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    variant: 'success' | 'error';
    message: string;
  } | null>(null);

  const [runtimes, setRuntimes] = useState<RuntimeStatusResponse | null>(null);
  const [runtimesLoading, setRuntimesLoading] = useState(false);
  const [runtimesError, setRuntimesError] = useState<string | null>(null);

  // Sensitive Privilege / Ban Confirmation Modal
  const [confirmAction, setConfirmAction] = useState<GovernanceConfirmAction | null>(null);
  const [banReason, setBanReason] = useState('Integrity violation');
  const [actionBusy, setActionBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const confirmModalRef = useRef<HTMLDivElement | null>(null);
  const banInputRef = useRef<HTMLInputElement | null>(null);
  const cancelBtnRef = useRef<HTMLButtonElement | null>(null);
  const confirmBackdropDown = useRef(false);

  const closeConfirmModal = useCallback(() => {
    if (actionBusy) return;
    setConfirmAction(null);
    setActionError(null);
  }, [actionBusy]);

  useDialogFocusTrap(
    Boolean(confirmAction),
    confirmModalRef,
    closeConfirmModal,
    confirmAction?.kind === 'ban' ? banInputRef : cancelBtnRef
  );

  const loadRuntimes = useCallback(async () => {
    setRuntimesLoading(true);
    setRuntimesError(null);
    try {
      const res = await api.getRuntimes();
      setRuntimes(res);
    } catch (err) {
      setRuntimesError((err as Error).message || 'Failed to inspect execution runtimes.');
    } finally {
      setRuntimesLoading(false);
    }
  }, []);

  const syncAllGovernance = useCallback(
    async (manual = false) => {
      if (currentUser.role !== 'owner') return;
      if (manual) setRefreshing(true);
      setGovError(null);
      try {
        await Promise.all([refreshGovernance(), loadRuntimes()]);
        setLastSyncedAt(new Date().toISOString());
      } catch (err) {
        setGovError((err as Error).message || 'Failed to synchronize owner governance data.');
      } finally {
        setRefreshing(false);
      }
    },
    [currentUser.role, refreshGovernance, loadRuntimes]
  );

  useEffect(() => {
    if (currentUser.role !== 'owner') return;
    let active = true;
    setGovError(null);
    Promise.all([refreshGovernance(), loadRuntimes()])
      .then(() => {
        if (active) setLastSyncedAt(new Date().toISOString());
      })
      .catch((err: Error) => {
        if (active) {
          setGovError(err.message || 'Failed to load owner governance ledger.');
        }
      })
      .finally(() => {
        if (active) setInitialLoading(false);
      });
    return () => {
      active = false;
    };
  }, [currentUser.role, refreshGovernance, loadRuntimes]);

  // Derived Telemetry
  const counts = useMemo(() => {
    let owners = 0;
    let admins = 0;
    let consumers = 0;
    let banned = 0;
    for (const u of users) {
      if (u.role === 'owner') owners++;
      else if (u.role === 'admin') admins++;
      else consumers++;
      if (u.isBanned) banned++;
    }
    return { owners, admins, consumers, banned };
  }, [users]);

  const operationalRuntimeCount = useMemo(() => {
    if (!runtimes) return 0;
    return RUNTIME_ORDER.filter((lang) => runtimes.languages[lang]?.available).length;
  }, [runtimes]);

  const filteredUsers = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== 'ALL' && u.role !== roleFilter) return false;
      if (statusFilter === 'ACTIVE' && u.isBanned) return false;
      if (statusFilter === 'BANNED' && !u.isBanned) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.id.toLowerCase().includes(q)
      );
    });
  }, [users, searchTerm, roleFilter, statusFilter]);

  const filteredAuditLogs = useMemo(() => {
    const q = auditSearch.trim().toLowerCase();
    return auditLogs.filter((log) => {
      if (auditCategory !== 'ALL' && log.targetType !== auditCategory) return false;
      if (auditActorRole !== 'ALL' && log.actorRole !== auditActorRole) return false;
      if (!q) return true;
      return (
        log.action.toLowerCase().includes(q) ||
        log.actorUsername.toLowerCase().includes(q) ||
        log.details.toLowerCase().includes(q) ||
        (log.targetId || '').toLowerCase().includes(q)
      );
    });
  }, [auditLogs, auditSearch, auditCategory, auditActorRole]);

  const hasUserFilters =
    searchTerm.trim() !== '' || roleFilter !== 'ALL' || statusFilter !== 'ALL';
  const hasAuditFilters =
    auditSearch.trim() !== '' || auditCategory !== 'ALL' || auditActorRole !== 'ALL';

  const resetUserFilters = () => {
    setSearchTerm('');
    setRoleFilter('ALL');
    setStatusFilter('ALL');
  };

  const resetAuditFilters = () => {
    setAuditSearch('');
    setAuditCategory('ALL');
    setAuditActorRole('ALL');
  };

  const openConfirm = (action: GovernanceConfirmAction) => {
    setConfirmAction(action);
    setActionError(null);
    if (action.kind === 'ban') {
      setBanReason('Integrity violation');
    }
  };

  const executeConfirmedAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmAction) return;

    if (confirmAction.kind === 'ban' && !banReason.trim()) {
      setActionError('Provide a moderation reason before banning this account.');
      return;
    }

    setActionBusy(true);
    setActionError(null);
    try {
      const targetUser = confirmAction.user;
      if (confirmAction.kind === 'promote') {
        await promoteToAdmin(targetUser.id);
        setFeedback({
          variant: 'success',
          message: `Promoted @${targetUser.username} to Admin.`,
        });
      } else if (confirmAction.kind === 'demote') {
        await demoteAdmin(targetUser.id);
        setFeedback({
          variant: 'success',
          message: `Demoted @${targetUser.username} to Contestant.`,
        });
      } else if (confirmAction.kind === 'ban') {
        await banUser(targetUser.id, banReason.trim());
        setFeedback({
          variant: 'success',
          message: `Banned @${targetUser.username} (${banReason.trim()}).`,
        });
      } else if (confirmAction.kind === 'unban') {
        await unbanUser(targetUser.id);
        setFeedback({
          variant: 'success',
          message: `Restored active access for @${targetUser.username}.`,
        });
      }
      setLastSyncedAt(new Date().toISOString());
      setConfirmAction(null);
    } catch (err) {
      setActionError((err as Error).message || 'Governance action failed.');
    } finally {
      setActionBusy(false);
    }
  };

  // Platform posture derivations
  const platformSummary = useMemo(() => {
    const liveContests = contests.filter((c) => c.status === 'LIVE').length;
    const upcomingContests = contests.filter((c) => c.status === 'UPCOMING').length;
    const pendingRatings = contests.filter(
      (c) => c.isRated && !c.ratingsFinalized && c.status === 'ENDED'
    ).length;
    const pendingPlag = plagiarismReports.filter((r) => r.status === 'PENDING_REVIEW').length;
    const complexityProbs = problems.filter((p) => Boolean(p.complexityConstraint)).length;
    const structureMix = {
      fn: problems.filter((p) => !p.problemType || p.problemType === 'function').length,
      ll: problems.filter((p) => p.problemType === 'linked_list').length,
      bt: problems.filter((p) => p.problemType === 'binary_tree').length,
      stdio: problems.filter((p) => p.problemType === 'stdio').length,
    };
    return {
      liveContests,
      upcomingContests,
      pendingRatings,
      pendingPlag,
      complexityProbs,
      structureMix,
    };
  }, [contests, plagiarismReports, problems]);

  // Role-based access guard (after all hooks)
  if (currentUser.role !== 'owner') {
    return (
      <div className="cr-container">
        <EmptyState
          icon={<Crown size={20} strokeWidth={1.5} color="var(--verdict-wa-text)" />}
          title="Owner Access Required"
          description="Role assignments, account bans, runtime diagnostics, and the governance audit ledger are restricted to the Platform Owner role."
        />
      </div>
    );
  }

  return (
    <div className="cr-container cr-own-page">
      {/* Clean Typographic Header (No decorative icon tile) */}
      <header className="cr-own-header">
        <div>
          <h1 className="cr-page-title">Owner Governance</h1>
          <p className="cr-page-subtitle">
            Control Admin privileges, enforce account access, inspect the audit ledger, and verify platform runtimes.
          </p>
        </div>

        <div className="cr-own-header-actions">
          {lastSyncedAt && (
            <span
              className="cr-mono cr-tabular"
              style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}
            >
              Synced {formatDateTimeCompact(lastSyncedAt)}
            </span>
          )}
          <button
            type="button"
            onClick={() => syncAllGovernance(true)}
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

      {/* Unified Hairline Telemetry Strip */}
      <section className="cr-own-telemetry" aria-label="Platform governance summary">
        <div className="cr-own-telemetry-rail">
          <div className="cr-own-rail-meta">
            <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
              Access &amp; Platform Posture
            </span>
            <span className="cr-own-rail-sep" aria-hidden="true">
              /
            </span>
            <span className="cr-mono cr-tabular">
              {users.length} total accounts
            </span>
            <span className="cr-own-rail-sep" aria-hidden="true">
              /
            </span>
            <span className="cr-mono cr-tabular">
              Judge: {runtimes ? runtimes.mode.toUpperCase() : 'CHECKING'} ({operationalRuntimeCount}/4)
            </span>
          </div>
          <span className="cr-own-role is-owner">
            <span className="cr-own-dot" aria-hidden="true" />
            OWNER @{currentUser.username}
          </span>
        </div>

        <div className="cr-own-metrics">
          <div className="cr-own-metric">
            <span className="cr-own-metric-label">Platform Admins</span>
            <span className="cr-own-metric-val cr-tabular is-info">{counts.admins}</span>
            <span className="cr-own-metric-sub cr-tabular">+{counts.owners} owner</span>
          </div>

          <div className="cr-own-metric">
            <span className="cr-own-metric-label">Contestants</span>
            <span className="cr-own-metric-val cr-tabular">{counts.consumers}</span>
            <span className="cr-own-metric-sub">Standard accounts</span>
          </div>

          <div className="cr-own-metric">
            <span className="cr-own-metric-label">Banned Accounts</span>
            <span className={`cr-own-metric-val cr-tabular ${counts.banned > 0 ? 'is-danger' : 'is-ok'}`}>
              {counts.banned}
            </span>
            <span className="cr-own-metric-sub">
              {counts.banned > 0 ? 'Access suspended' : 'Zero bans'}
            </span>
          </div>

          <div className="cr-own-metric">
            <span className="cr-own-metric-label">Hosted Content</span>
            <span className="cr-own-metric-val cr-tabular is-amber">{problems.length}</span>
            <span className="cr-own-metric-sub cr-tabular">{contests.length} contests</span>
          </div>

          <div className="cr-own-metric">
            <span className="cr-own-metric-label">Audit Events</span>
            <span className="cr-own-metric-val cr-tabular">{auditLogs.length}</span>
            <span className="cr-own-metric-sub">Immutable ledger</span>
          </div>
        </div>
      </section>

      {govError && (
        <InlineNotice variant="error">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <span>{govError}</span>
            <button
              type="button"
              onClick={() => syncAllGovernance(true)}
              className="btn-secondary cr-btn-compact"
            >
              Retry
            </button>
          </span>
        </InlineNotice>
      )}

      {feedback && (
        <InlineNotice variant={feedback.variant} onDismiss={() => setFeedback(null)}>
          {feedback.message}
        </InlineNotice>
      )}

      {/* Segmented View Tabs */}
      <div className="cr-own-tabs-row">
        <div className="cr-own-tabs" role="tablist" aria-label="Owner governance sections">
          <button
            type="button"
            role="tab"
            id="owner-tab-users"
            aria-selected={activeTab === 'admin-mgmt'}
            aria-controls="owner-panel-users"
            onClick={() => setActiveTab('admin-mgmt')}
            className="cr-own-tab"
          >
            <ShieldCheck size={14} strokeWidth={1.5} aria-hidden="true" />
            <span>Users &amp; Roles</span>
            <span className="cr-own-tab-count cr-tabular">{users.length}</span>
          </button>

          <button
            type="button"
            role="tab"
            id="owner-tab-audit"
            aria-selected={activeTab === 'audit-logs'}
            aria-controls="owner-panel-audit"
            onClick={() => setActiveTab('audit-logs')}
            className="cr-own-tab"
          >
            <FileText size={14} strokeWidth={1.5} aria-hidden="true" />
            <span>Audit Log</span>
            <span className="cr-own-tab-count cr-tabular">{auditLogs.length}</span>
          </button>

          <button
            type="button"
            role="tab"
            id="owner-tab-controls"
            aria-selected={activeTab === 'platform-controls'}
            aria-controls="owner-panel-controls"
            onClick={() => setActiveTab('platform-controls')}
            className="cr-own-tab"
          >
            <Settings2 size={14} strokeWidth={1.5} aria-hidden="true" />
            <span>Platform Controls</span>
            <span className="cr-own-tab-count cr-tabular">
              {runtimes ? `${operationalRuntimeCount}/4` : '…'}
            </span>
          </button>
        </div>
      </div>

      {/* TAB 1: USERS & ROLES */}
      {activeTab === 'admin-mgmt' && (
        <section
          id="owner-panel-users"
          role="tabpanel"
          aria-labelledby="owner-tab-users"
          style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
        >
          <div className="cr-own-toolbar" role="search" aria-label="Filter users and roles">
            <div className="cr-own-toolbar-left">
              <div className="cr-own-search-wrap">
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
                  id="owner-user-search"
                  name="ownerUserSearch"
                  aria-label="Search users by name, handle, email, or ID"
                  type="text"
                  placeholder="Search name, @handle, email, ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="cr-own-search-input"
                />
                {searchTerm && (
                  <button
                    type="button"
                    aria-label="Clear user search"
                    onClick={() => setSearchTerm('')}
                    className="cr-own-search-clear"
                  >
                    <X size={13} strokeWidth={1.5} aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="cr-own-seg" role="group" aria-label="Filter by role">
                {(['ALL', 'owner', 'admin', 'consumer'] as const).map((role) => (
                  <button
                    key={role}
                    type="button"
                    aria-pressed={roleFilter === role}
                    onClick={() => setRoleFilter(role)}
                    className="cr-own-seg-btn"
                  >
                    {role === 'ALL'
                      ? 'All'
                      : role === 'owner'
                      ? 'Owner'
                      : role === 'admin'
                      ? 'Admin'
                      : 'Contestant'}
                  </button>
                ))}
              </div>

              <select
                aria-label="Filter by account status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
                className="cr-own-select"
              >
                <option value="ALL">Status: All</option>
                <option value="ACTIVE">Active Only</option>
                <option value="BANNED">Banned Only</option>
              </select>
            </div>

            <div className="cr-own-toolbar-right">
              <span className="cr-own-count">
                {filteredUsers.length} / {users.length}
              </span>
              {hasUserFilters && (
                <button
                  type="button"
                  onClick={resetUserFilters}
                  className="btn-secondary"
                  style={{ fontSize: '12px', padding: '5px 10px' }}
                >
                  <RotateCcw size={13} strokeWidth={1.5} aria-hidden="true" />
                  Reset
                </button>
              )}
            </div>
          </div>

          {(initialLoading || refreshing) && users.length === 0 ? (
            <SkeletonTableRows rows={6} cols={7} />
          ) : users.length === 0 ? (
            <EmptyState
              icon={<Users size={20} strokeWidth={1.5} />}
              title="No accounts loaded"
              description="Refresh governance state to fetch platform accounts."
              action={
                <button
                  type="button"
                  onClick={() => syncAllGovernance(true)}
                  className="btn-secondary"
                >
                  <RefreshCw size={14} strokeWidth={1.5} aria-hidden="true" />
                  Retry Sync
                </button>
              }
            />
          ) : filteredUsers.length === 0 ? (
            <EmptyState
              icon={<Search size={20} strokeWidth={1.5} />}
              title="No accounts match your filters"
              description="Broaden your search query or reset role and status filters."
              action={
                <button type="button" onClick={resetUserFilters} className="btn-secondary">
                  <RotateCcw size={14} strokeWidth={1.5} aria-hidden="true" />
                  Reset Filters
                </button>
              }
            />
          ) : (
            <div className="cr-table-wrap">
              <table
                className="cr-table cr-own-table cr-own-users-table"
                aria-label="Users and role access management"
              >
                <thead>
                  <tr>
                    <th scope="col">User</th>
                    <th scope="col" className="cr-own-col-hide-sm" style={{ width: '130px' }}>
                      Role
                    </th>
                    <th scope="col" className="cr-own-col-hide-sm" style={{ width: '96px', textAlign: 'right' }}>
                      Rating
                    </th>
                    <th scope="col" className="cr-own-col-hide-sm" style={{ width: '126px', textAlign: 'right' }}>
                      Solved
                    </th>
                    <th scope="col" className="cr-own-col-hide-sm" style={{ width: '104px' }}>
                      Status
                    </th>
                    <th scope="col" className="cr-own-col-hide-sm" style={{ width: '102px', textAlign: 'right' }}>
                      Joined
                    </th>
                    <th scope="col" className="cr-own-col-actions">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((u) => {
                    const isSelf = u.id === currentUser.id;
                    const isProtected = isSelf || u.role === 'owner';
                    const totalSolved =
                      u.solvedCount.easy + u.solvedCount.medium + u.solvedCount.hard;
                    const emh = `${u.solvedCount.easy}/${u.solvedCount.medium}/${u.solvedCount.hard}`;

                    return (
                      <tr key={u.id}>
                        <td title={u.id}>
                          <div className="cr-own-user-cell">
                            <img
                              src={u.avatar}
                              alt=""
                              width={26}
                              height={26}
                              loading="lazy"
                              aria-hidden="true"
                              className="cr-own-avatar"
                            />
                            <div style={{ minWidth: 0 }}>
                              <div
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '6px',
                                  flexWrap: 'wrap',
                                }}
                              >
                                <span
                                  style={{
                                    fontWeight: 600,
                                    fontSize: '13.5px',
                                    color: 'var(--text-primary)',
                                  }}
                                >
                                  {u.name}
                                </span>
                                {isSelf && <span className="cr-rk-you-tag">You</span>}
                              </div>
                              <div className="cr-own-user-sub">
                                @{u.username} · {u.email}
                              </div>
                              <div className="cr-own-mobile-meta cr-mono cr-tabular">
                                <span className={`cr-own-role ${getRoleBadgeClass(u.role)}`}>
                                  <span className="cr-own-dot" aria-hidden="true" />
                                  {formatRoleLabel(u.role)}
                                </span>
                                <span className={`cr-own-status ${u.isBanned ? 'is-banned' : 'is-active'}`}>
                                  <span className="cr-own-dot" aria-hidden="true" />
                                  {u.isBanned ? 'Banned' : 'Active'}
                                </span>
                                <span>{u.rating !== null ? formatRating(u.rating) : 'Unrated'}</span>
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="cr-own-col-hide-sm">
                          <span className={`cr-own-role ${getRoleBadgeClass(u.role)}`}>
                            <span className="cr-own-dot" aria-hidden="true" />
                            {formatRoleLabel(u.role)}
                          </span>
                        </td>

                        <td
                          className="cr-own-col-hide-sm cr-own-cell-mono"
                          style={{
                            textAlign: 'right',
                            color: u.rating !== null ? 'var(--text-primary)' : 'var(--text-secondary)',
                            fontWeight: u.rating !== null ? 700 : 500,
                          }}
                        >
                          {u.rating !== null ? formatRating(u.rating) : 'Unrated'}
                        </td>

                        <td
                          className="cr-own-col-hide-sm cr-own-cell-mono"
                          style={{ textAlign: 'right' }}
                          title={`Easy ${u.solvedCount.easy} · Medium ${u.solvedCount.medium} · Hard ${u.solvedCount.hard}`}
                        >
                          <strong style={{ color: 'var(--text-primary)' }}>{totalSolved}</strong>{' '}
                          <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                            {emh}
                          </span>
                        </td>

                        <td className="cr-own-col-hide-sm">
                          <span className={`cr-own-status ${u.isBanned ? 'is-banned' : 'is-active'}`}>
                            <span className="cr-own-dot" aria-hidden="true" />
                            {u.isBanned ? 'Banned' : 'Active'}
                          </span>
                        </td>

                        <td
                          className="cr-own-col-hide-sm cr-own-cell-mono"
                          style={{ textAlign: 'right' }}
                        >
                          {formatShortDate(u.registeredAt)}
                        </td>

                        <td style={{ textAlign: 'right' }}>
                          {isProtected ? (
                            <span
                              className="cr-mono"
                              style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}
                            >
                              Protected
                            </span>
                          ) : (
                            <div className="cr-own-actions-group">
                              {u.role === 'consumer' && (
                                <button
                                  type="button"
                                  aria-label={`Promote @${u.username} to Admin`}
                                  onClick={() => openConfirm({ kind: 'promote', user: u })}
                                  className="btn-secondary"
                                  style={{ fontSize: '12px', padding: '4px 10px' }}
                                >
                                  <UserCheck size={13} strokeWidth={1.5} aria-hidden="true" />
                                  Promote Admin
                                </button>
                              )}
                              {u.role === 'admin' && (
                                <button
                                  type="button"
                                  aria-label={`Demote @${u.username} to Contestant`}
                                  onClick={() => openConfirm({ kind: 'demote', user: u })}
                                  className="btn-secondary"
                                  style={{ fontSize: '12px', padding: '4px 10px' }}
                                >
                                  <UserMinus size={13} strokeWidth={1.5} aria-hidden="true" />
                                  Demote
                                </button>
                              )}
                              {u.isBanned ? (
                                <button
                                  type="button"
                                  aria-label={`Unban @${u.username}`}
                                  onClick={() => openConfirm({ kind: 'unban', user: u })}
                                  className="btn-success"
                                  style={{ fontSize: '12px', padding: '4px 10px' }}
                                >
                                  Unban
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  aria-label={`Ban @${u.username}`}
                                  onClick={() => openConfirm({ kind: 'ban', user: u })}
                                  className="btn-danger"
                                  style={{ fontSize: '12px', padding: '4px 10px' }}
                                >
                                  <Ban size={13} strokeWidth={1.5} aria-hidden="true" />
                                  Ban
                                </button>
                              )}
                            </div>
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

      {/* TAB 2: AUDIT LOG */}
      {activeTab === 'audit-logs' && (
        <section
          id="owner-panel-audit"
          role="tabpanel"
          aria-labelledby="owner-tab-audit"
          style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
        >
          <div className="cr-own-toolbar" role="search" aria-label="Filter audit logs">
            <div className="cr-own-toolbar-left">
              <div className="cr-own-search-wrap">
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
                  id="owner-audit-search"
                  name="ownerAuditSearch"
                  aria-label="Search audit action, actor, target, or details"
                  type="text"
                  placeholder="Search action, @actor, target, details..."
                  value={auditSearch}
                  onChange={(e) => setAuditSearch(e.target.value)}
                  className="cr-own-search-input"
                />
                {auditSearch && (
                  <button
                    type="button"
                    aria-label="Clear audit search"
                    onClick={() => setAuditSearch('')}
                    className="cr-own-search-clear"
                  >
                    <X size={13} strokeWidth={1.5} aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="cr-own-seg" role="group" aria-label="Filter by audit target">
                {(
                  [
                    { id: 'ALL', label: 'All' },
                    { id: 'user', label: 'Access & Bans' },
                    { id: 'problem', label: 'Problems' },
                    { id: 'contest', label: 'Contests' },
                    { id: 'anti_cheat', label: 'Proctoring' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={auditCategory === item.id}
                    onClick={() => setAuditCategory(item.id)}
                    className="cr-own-seg-btn"
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <select
                aria-label="Filter by actor role"
                value={auditActorRole}
                onChange={(e) => setAuditActorRole(e.target.value as 'ALL' | 'owner' | 'admin')}
                className="cr-own-select"
              >
                <option value="ALL">Actor: All Roles</option>
                <option value="owner">Owner Only</option>
                <option value="admin">Admin Only</option>
              </select>
            </div>

            <div className="cr-own-toolbar-right">
              <span className="cr-own-count">
                {filteredAuditLogs.length} / {auditLogs.length}
              </span>
              {hasAuditFilters && (
                <button
                  type="button"
                  onClick={resetAuditFilters}
                  className="btn-secondary"
                  style={{ fontSize: '12px', padding: '5px 10px' }}
                >
                  <RotateCcw size={13} strokeWidth={1.5} aria-hidden="true" />
                  Reset
                </button>
              )}
            </div>
          </div>

          {(initialLoading || refreshing) && auditLogs.length === 0 ? (
            <SkeletonTableRows rows={6} cols={5} />
          ) : auditLogs.length === 0 ? (
            <EmptyState
              icon={<FileText size={20} strokeWidth={1.5} />}
              title="No audit events recorded"
              description="Privileged role updates, bans, problem edits, contest operations, and proctoring verdicts appear here."
            />
          ) : filteredAuditLogs.length === 0 ? (
            <EmptyState
              icon={<Search size={20} strokeWidth={1.5} />}
              title="No audit events match your filters"
              description="Clear your search query or reset target category and actor filters."
              action={
                <button type="button" onClick={resetAuditFilters} className="btn-secondary">
                  <RotateCcw size={14} strokeWidth={1.5} aria-hidden="true" />
                  Reset Filters
                </button>
              }
            />
          ) : (
            <div className="cr-table-wrap">
              <table
                className="cr-table cr-own-table cr-own-audit-table"
                aria-label="System audit log"
              >
                <thead>
                  <tr>
                    <th scope="col" className="cr-own-col-hide-sm" style={{ width: '164px' }}>
                      Timestamp
                    </th>
                    <th scope="col" style={{ width: '190px' }}>
                      Action
                    </th>
                    <th scope="col" className="cr-own-col-hide-sm" style={{ width: '170px' }}>
                      Actor
                    </th>
                    <th scope="col" className="cr-own-col-hide-sm" style={{ width: '150px' }}>
                      Target
                    </th>
                    <th scope="col">Details</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAuditLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="cr-own-col-hide-sm cr-own-cell-mono">
                        {formatDateTimeCompact(log.timestamp)}
                      </td>

                      <td>
                        <span className={`cr-adm-badge ${getAuditBadgeClass(log)} cr-mono`}>
                          <span className="cr-adm-dot" aria-hidden="true" />
                          {log.action}
                        </span>
                        <div className="cr-own-mobile-meta cr-mono">
                          <span>{formatDateTimeCompact(log.timestamp)}</span>
                          <span>·</span>
                          <span>@{log.actorUsername}</span>
                          <span>({formatRoleLabel(log.actorRole)})</span>
                        </div>
                      </td>

                      <td className="cr-own-col-hide-sm">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span
                            className="cr-mono"
                            style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--text-primary)' }}
                          >
                            @{log.actorUsername}
                          </span>
                          <span className={`cr-own-role ${getRoleBadgeClass(log.actorRole)}`}>
                            {formatRoleLabel(log.actorRole)}
                          </span>
                        </div>
                      </td>

                      <td className="cr-own-col-hide-sm cr-own-cell-mono">
                        {log.targetType ? (
                          <div>
                            <div style={{ color: 'var(--text-primary)' }}>{log.targetType}</div>
                            {log.targetId && (
                              <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                                {log.targetId}
                              </div>
                            )}
                          </div>
                        ) : (
                          '—'
                        )}
                      </td>

                      <td>
                        <div className="cr-own-audit-details">{log.details}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* TAB 3: PLATFORM CONTROLS */}
      {activeTab === 'platform-controls' && (
        <section
          id="owner-panel-controls"
          role="tabpanel"
          aria-labelledby="owner-tab-controls"
          style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
        >
          {/* Live Execution Runtime Diagnostics */}
          <div className="cr-adm-section">
            <div className="cr-adm-section-head">
              <div>
                <h2 className="cr-adm-section-title">Execution Engine &amp; Runtime Health</h2>
                <p className="cr-adm-section-subtitle">
                  Live compiler and interpreter availability probed from the backend execution driver.
                </p>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                {runtimes && (
                  <span className="cr-adm-badge is-amber cr-mono">
                    <span className="cr-adm-dot" aria-hidden="true" />
                    DRIVER: {runtimes.mode.toUpperCase()}
                  </span>
                )}
                <button
                  type="button"
                  onClick={loadRuntimes}
                  disabled={runtimesLoading}
                  className="btn-secondary"
                  style={{ fontSize: '12px', padding: '5px 11px' }}
                >
                  <RefreshCw
                    size={13}
                    strokeWidth={1.5}
                    className={runtimesLoading ? 'cr-spin' : undefined}
                    aria-hidden="true"
                  />
                  Re-check Runtimes
                </button>
              </div>
            </div>

            {runtimesError ? (
              <div style={{ padding: '14px 16px' }}>
                <InlineNotice variant="error">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                    <span>{runtimesError}</span>
                    <button
                      type="button"
                      onClick={loadRuntimes}
                      className="btn-secondary cr-btn-compact"
                    >
                      Retry
                    </button>
                  </span>
                </InlineNotice>
              </div>
            ) : runtimesLoading && !runtimes ? (
              <div style={{ padding: '14px 16px' }}>
                <SkeletonTableRows rows={4} cols={4} />
              </div>
            ) : !runtimes ? (
              <EmptyState
                icon={<Settings2 size={20} strokeWidth={1.5} />}
                title="Runtime status unavailable"
                description="Trigger a runtime check to verify Node.js, Python 3, JDK, and C++ toolchain status."
                action={
                  <button type="button" onClick={loadRuntimes} className="btn-secondary">
                    Check Runtimes
                  </button>
                }
              />
            ) : (
              <div className="cr-table-wrap" style={{ border: 'none', borderRadius: 0 }}>
                <table className="cr-table cr-own-table" aria-label="Execution runtime status">
                  <thead>
                    <tr>
                      <th scope="col" style={{ width: '130px' }}>
                        Language
                      </th>
                      <th scope="col" style={{ width: '140px' }}>
                        Status
                      </th>
                      <th scope="col">Toolchain</th>
                      <th scope="col" className="cr-own-col-hide-sm">
                        Version / Diagnostics
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {RUNTIME_ORDER.map((lang) => {
                      const info = runtimes.languages[lang];
                      return (
                        <tr key={lang}>
                          <td className="cr-mono" style={{ fontWeight: 700 }}>
                            {lang.toUpperCase()}
                          </td>
                          <td>
                            <span
                              className={`cr-own-status ${
                                info?.available ? 'is-active' : 'is-banned'
                              }`}
                            >
                              <span className="cr-own-dot" aria-hidden="true" />
                              {info?.available ? 'Operational' : 'Unavailable'}
                            </span>
                          </td>
                          <td style={{ fontSize: '13px', fontWeight: 500 }}>
                            <div>{info?.label || lang}</div>
                            <div className="cr-own-mobile-meta cr-mono">
                              {info?.available
                                ? info.version || 'Detected'
                                : info?.reason || 'Binary not found on host'}
                            </div>
                          </td>
                          <td className="cr-own-col-hide-sm cr-own-cell-mono">
                            {info?.available
                              ? info.version || 'Detected'
                              : info?.reason || 'Binary not found on host'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Governance Posture & Operations Matrix */}
          <div className="cr-own-controls-grid">
            <div className="cr-adm-section">
              <div className="cr-adm-section-head">
                <h2 className="cr-adm-section-title">Role Access Matrix</h2>
                <span className="cr-adm-badge is-neutral">RBAC Enforced</span>
              </div>
              <div className="cr-own-kv-list">
                <div className="cr-own-kv-row">
                  <div>
                    <div className="cr-own-kv-label">Owner Authority</div>
                    <div className="cr-own-kv-desc">
                      Promote/demote admins, ban/unban users, audit ledger, full Admin Studio access.
                    </div>
                  </div>
                  <span className="cr-own-kv-val">{counts.owners} account(s)</span>
                </div>
                <div className="cr-own-kv-row">
                  <div>
                    <div className="cr-own-kv-label">Admin / Setter Authority</div>
                    <div className="cr-own-kv-desc">
                      Problem CRUD, hidden test cases, contest creation, Sentinel proctoring &amp; DQ.
                    </div>
                  </div>
                  <span className="cr-own-kv-val">{counts.admins} account(s)</span>
                </div>
                <div className="cr-own-kv-row">
                  <div>
                    <div className="cr-own-kv-label">Contestant Access</div>
                    <div className="cr-own-kv-desc">
                      Warfare campaign, problem workspace, personal notes/lists, rated contest entry.
                    </div>
                  </div>
                  <span className="cr-own-kv-val">{counts.consumers} account(s)</span>
                </div>
              </div>
            </div>

            <div className="cr-adm-section">
              <div className="cr-adm-section-head">
                <h2 className="cr-adm-section-title">Operations &amp; Integrity Watch</h2>
                <span
                  className={`cr-adm-badge ${
                    platformSummary.pendingPlag > 0 || platformSummary.pendingRatings > 0
                      ? 'is-amber'
                      : 'is-live'
                  }`}
                >
                  <span className="cr-adm-dot" aria-hidden="true" />
                  {platformSummary.pendingPlag > 0 || platformSummary.pendingRatings > 0
                    ? 'Action Pending'
                    : 'Nominal'}
                </span>
              </div>
              <div className="cr-own-kv-list">
                <div className="cr-own-kv-row">
                  <div>
                    <div className="cr-own-kv-label">Contest Operations</div>
                    <div className="cr-own-kv-desc">
                      Active rounds, scheduled rounds, and ended rated contests awaiting MMR finalization.
                    </div>
                  </div>
                  <span className="cr-own-kv-val">
                    {platformSummary.liveContests} live · {platformSummary.upcomingContests} up ·{' '}
                    {platformSummary.pendingRatings} unfinalized
                  </span>
                </div>
                <div className="cr-own-kv-row">
                  <div>
                    <div className="cr-own-kv-label">Sentinel Integrity Queue</div>
                    <div className="cr-own-kv-desc">
                      Anti-cheat telemetry events and pending similarity review pairs.
                    </div>
                  </div>
                  <span className="cr-own-kv-val">
                    {antiCheatEvents.length} events · {platformSummary.pendingPlag} pending pairs
                  </span>
                </div>
                <div className="cr-own-kv-row">
                  <div>
                    <div className="cr-own-kv-label">Problem Bank Composition</div>
                    <div className="cr-own-kv-desc">
                      Distribution across execution harnesses and hybrid complexity thresholds.
                    </div>
                  </div>
                  <span className="cr-own-kv-val">
                    {platformSummary.structureMix.fn} fn · {platformSummary.structureMix.ll} ll ·{' '}
                    {platformSummary.structureMix.bt} bt · {platformSummary.complexityProbs} complexity
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Unmistakable Privilege & Destructive Confirmation Modal */}
      {confirmAction && (
        <div
          className="cr-modal-overlay"
          onMouseDown={(e) => {
            confirmBackdropDown.current = e.target === e.currentTarget;
          }}
          onClick={(e) => {
            if (confirmBackdropDown.current && e.target === e.currentTarget) {
              closeConfirmModal();
            }
            confirmBackdropDown.current = false;
          }}
        >
          <div
            ref={confirmModalRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="owner-confirm-title"
            aria-describedby="owner-confirm-desc"
            className="cr-modal-dialog"
            style={{ maxWidth: '490px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="cr-rk-modal-head">
              <div>
                <h2
                  id="owner-confirm-title"
                  style={{
                    margin: 0,
                    fontSize: '16px',
                    fontWeight: 700,
                    color: 'var(--text-primary)',
                  }}
                >
                  {confirmAction.kind === 'promote'
                    ? `Promote @${confirmAction.user.username} to Admin`
                    : confirmAction.kind === 'demote'
                    ? `Demote @${confirmAction.user.username} to Contestant`
                    : confirmAction.kind === 'ban'
                    ? `Ban Account @${confirmAction.user.username}`
                    : `Restore Account @${confirmAction.user.username}`}
                </h2>
                <p id="owner-confirm-desc" style={{ margin: '3px 0 0', fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                  {confirmAction.kind === 'promote'
                    ? 'Grants access to Admin Studio, hidden test cases, and Sentinel Proctor Hub.'
                    : confirmAction.kind === 'demote'
                    ? 'Revokes Admin Studio, problem authoring, and Sentinel moderation privileges.'
                    : confirmAction.kind === 'ban'
                    ? 'Immediately suspends account access and excludes user from global rankings.'
                    : 'Re-enables account access and restores normal platform participation.'}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close confirmation dialog"
                onClick={closeConfirmModal}
                disabled={actionBusy}
                className="cr-modal-close"
              >
                <X size={16} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={executeConfirmedAction}>
              <div className="cr-rk-modal-body" style={{ gap: '12px' }}>
                {actionError && <InlineNotice variant="error">{actionError}</InlineNotice>}

                <div className="cr-own-confirm-summary">
                  <div className="cr-own-confirm-row">
                    <span className="cr-own-confirm-key">Account</span>
                    <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                      {confirmAction.user.name}{' '}
                      <span className="cr-mono" style={{ color: 'var(--text-secondary)' }}>
                        (@{confirmAction.user.username})
                      </span>
                    </span>
                  </div>
                  <div className="cr-own-confirm-row">
                    <span className="cr-own-confirm-key">Email</span>
                    <span className="cr-mono" style={{ color: 'var(--text-secondary)' }}>
                      {confirmAction.user.email}
                    </span>
                  </div>
                  <div className="cr-own-confirm-row">
                    <span className="cr-own-confirm-key">State Change</span>
                    <span
                      className="cr-mono"
                      style={{
                        fontWeight: 700,
                        color:
                          confirmAction.kind === 'ban' || confirmAction.kind === 'demote'
                            ? 'var(--verdict-wa-text)'
                            : 'var(--accent-amber-text)',
                      }}
                    >
                      {confirmAction.kind === 'promote'
                        ? 'CONTESTANT → ADMIN'
                        : confirmAction.kind === 'demote'
                        ? 'ADMIN → CONTESTANT'
                        : confirmAction.kind === 'ban'
                        ? 'ACTIVE → BANNED'
                        : 'BANNED → ACTIVE'}
                    </span>
                  </div>
                </div>

                {confirmAction.kind === 'ban' && (
                  <>
                    <div className="cr-adm-field">
                      <label htmlFor="owner-ban-reason" className="cr-adm-label">
                        Ban Reason (Recorded in Audit Log) *
                      </label>
                      <input
                        ref={banInputRef}
                        id="owner-ban-reason"
                        type="text"
                        value={banReason}
                        onChange={(e) => setBanReason(e.target.value)}
                        placeholder="Enter moderation reason..."
                        disabled={actionBusy}
                        style={{ width: '100%' }}
                      />
                    </div>

                    <div className="cr-sn-preset-row">
                      {BAN_REASON_PRESETS.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setBanReason(preset)}
                          disabled={actionBusy}
                          className="cr-sn-preset-chip"
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                  </>
                )}

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontSize: '12px',
                    color:
                      confirmAction.kind === 'ban'
                        ? 'var(--verdict-wa-text)'
                        : 'var(--text-secondary)',
                  }}
                >
                  <AlertTriangle size={14} strokeWidth={1.5} aria-hidden="true" />
                  <span>
                    This privilege change is logged immediately in the Owner Audit Trail.
                  </span>
                </div>
              </div>

              <div className="cr-sn-modal-foot">
                <button
                  ref={cancelBtnRef}
                  type="button"
                  onClick={closeConfirmModal}
                  disabled={actionBusy}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionBusy}
                  className={
                    confirmAction.kind === 'ban' || confirmAction.kind === 'demote'
                      ? 'btn-danger'
                      : confirmAction.kind === 'unban'
                      ? 'btn-success'
                      : 'btn-primary'
                  }
                >
                  {actionBusy
                    ? 'Applying...'
                    : confirmAction.kind === 'promote'
                    ? 'Confirm Promote to Admin'
                    : confirmAction.kind === 'demote'
                    ? 'Confirm Demote to Contestant'
                    : confirmAction.kind === 'ban'
                    ? 'Confirm Account Ban'
                    : 'Confirm Restore Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

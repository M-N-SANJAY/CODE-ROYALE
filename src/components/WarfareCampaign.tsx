import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Compass,
  Crosshair,
  FastForward,
  Lock,
  Play,
  Plus,
  Radar,
  RotateCcw,
  ShieldAlert,
  Skull,
  Sparkles,
  Target,
  Trash2,
  Trophy,
  Zap,
} from 'lucide-react';
import { useCodeRoyale } from '../context/CodeRoyaleContext';
import { api } from '../services/api';
import {
  CampaignMission,
  CampaignMissionType,
  CampaignResponse,
  CampaignSector,
  Problem,
} from '../types';
import { getBattleTier } from '../utils/battleTiers';

interface WarfareCampaignProps {
  onSelectProblem: (problem: Problem, sectorId?: string) => void;
}

export const WarfareCampaign: React.FC<WarfareCampaignProps> = ({ onSelectProblem }) => {
  const { currentUser, problems, refreshProblems } = useCodeRoyale();
  const [campaign, setCampaign] = useState<CampaignResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedSectorId, setSelectedSectorId] = useState<string>('sec-0');
  const [togglingSkip, setTogglingSkip] = useState(false);

  // Admin attach mission state
  const [attachProblemId, setAttachProblemId] = useState<string>('');
  const [attachType, setAttachType] = useState<CampaignMissionType>('main');
  const [attachCodename, setAttachCodename] = useState<string>('');
  const [attachStoryHook, setAttachStoryHook] = useState<string>('');
  const [attachXp, setAttachXp] = useState<number>(150);
  const [attaching, setAttaching] = useState(false);

  const loadCampaign = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getCampaign();
      setCampaign(data);
      setSelectedSectorId((prev) => {
        if (data.sectors.some((s) => s.id === prev)) return prev;
        const firstActive = data.sectors.find((s) => s.status === 'unlocked');
        return firstActive?.id || data.sectors[0]?.id || 'sec-0';
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load Warfare Campaign.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCampaign();
  }, [loadCampaign]);

  const sectors = campaign?.sectors || [];
  const summary = campaign?.summary;

  const sectorMap = useMemo(() => {
    const m = new Map<string, CampaignSector>();
    sectors.forEach((s) => m.set(s.id, s));
    return m;
  }, [sectors]);

  const selectedSector = useMemo(
    () => sectorMap.get(selectedSectorId) || sectors[0] || null,
    [sectorMap, selectedSectorId, sectors]
  );

  const availableProblemsToAttach = useMemo(() => {
    if (!selectedSector) return [];
    const attachedIds = new Set(selectedSector.missions.map((m) => m.problemId));
    return problems.filter((p) => !attachedIds.has(p.id));
  }, [problems, selectedSector]);

  const isAdmin = currentUser.role === 'admin' || currentUser.role === 'owner';

  const handleToggleSkip = async (sector: CampaignSector) => {
    setTogglingSkip(true);
    try {
      await api.toggleSectorSkip(sector.id, !sector.isSkipped);
      await loadCampaign();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to toggle Veteran Bypass.');
    } finally {
      setTogglingSkip(false);
    }
  };

  const handleDeployMission = async (mission: CampaignMission) => {
    if (!mission.problemId) return;
    const local = problems.find((p) => p.id === mission.problemId);
    if (local) {
      onSelectProblem(local, mission.sectorId);
      return;
    }
    try {
      const res = await api.getProblem(mission.problemId);
      await refreshProblems();
      onSelectProblem(res.problem, mission.sectorId);
    } catch {
      setError(`Could not open problem "${mission.problemTitle}".`);
    }
  };

  const handleAttachMission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSector || !attachProblemId) return;
    setAttaching(true);
    setError(null);
    try {
      await api.addCampaignMission(selectedSector.id, {
        problemId: attachProblemId,
        missionType: attachType,
        codename: attachCodename.trim() || undefined,
        storyHook: attachStoryHook.trim() || undefined,
        xpReward: attachXp,
      });
      setAttachProblemId('');
      setAttachCodename('');
      setAttachStoryHook('');
      await loadCampaign();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to attach mission.');
    } finally {
      setAttaching(false);
    }
  };

  const handleRemoveMission = async (sectorId: string, problemId: string) => {
    try {
      await api.removeCampaignMission(sectorId, problemId);
      await loadCampaign();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to detach mission.');
    }
  };

  if (loading && !campaign) {
    return (
      <div style={{ maxWidth: '1320px', margin: '0 auto', padding: '40px 24px', color: 'var(--text-secondary)' }}>
        Initializing Operation Zero-Day Radar Map...
      </div>
    );
  }

  const xpProgressPct = summary
    ? summary.nextRankXp
      ? Math.min(100, Math.round((summary.totalXp / summary.nextRankXp) * 100))
      : 100
    : 0;

  const primaryMissions = selectedSector
    ? selectedSector.missions.filter((m) => m.missionType !== 'side_quest')
    : [];
  const sideQuests = selectedSector
    ? selectedSector.missions.filter((m) => m.missionType === 'side_quest')
    : [];

  const statusBadgeMeta = (status: CampaignSector['status']) => {
    switch (status) {
      case 'conquered':
        return { label: 'CONQUERED', color: 'var(--verdict-ac)', bg: 'var(--verdict-ac-bg)', border: 'var(--verdict-ac-border)' };
      case 'skipped':
        return { label: 'VETERAN BYPASS', color: '#38bdf8', bg: 'rgba(56, 189, 248, 0.14)', border: 'rgba(56, 189, 248, 0.35)' };
      case 'unlocked':
        return { label: 'ACTIVE FRONT', color: 'var(--accent-amber)', bg: 'var(--accent-amber-bg)', border: 'var(--accent-amber-border)' };
      case 'recon':
        return { label: 'RECON READY', color: '#06b6d4', bg: 'rgba(6, 182, 212, 0.14)', border: 'rgba(6, 182, 212, 0.35)' };
      default:
        return { label: 'LOCKED', color: 'var(--text-dim)', bg: 'var(--bg-tertiary)', border: 'var(--border-subtle)' };
    }
  };

  const renderMissionCard = (m: CampaignMission, isSectorLocked: boolean) => {
    const tier = getBattleTier(m.problemRating);
    const isBoss = m.missionType === 'boss';
    const isSide = m.missionType === 'side_quest';

    return (
      <div
        key={m.id}
        className="royale-card"
        style={{
          padding: '14px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '14px',
          flexWrap: 'wrap',
          borderColor:
            m.status === 'solved'
              ? 'var(--verdict-ac-border)'
              : isBoss
                ? 'rgba(239, 68, 68, 0.4)'
                : isSide
                  ? 'rgba(168, 85, 247, 0.32)'
                  : 'var(--border-subtle)',
          background:
            m.status === 'solved'
              ? 'linear-gradient(90deg, rgba(16,185,129,0.08), var(--bg-secondary))'
              : isBoss
                ? 'linear-gradient(90deg, rgba(239,68,68,0.08), var(--bg-secondary))'
                : 'var(--bg-secondary)',
          opacity: isSectorLocked ? 0.72 : 1,
        }}
      >
        <div style={{ flex: '1 1 280px', minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '5px' }}>
            {m.status === 'solved' ? (
              <CheckCircle2 size={16} color="var(--verdict-ac)" />
            ) : m.status === 'attempted' ? (
              <Target size={16} color="var(--accent-amber)" />
            ) : isBoss ? (
              <Skull size={16} color="#ef4444" />
            ) : isSide ? (
              <Compass size={15} color="#a855f7" />
            ) : (
              <Crosshair size={15} color="var(--text-secondary)" />
            )}

            <span style={{ fontWeight: 800, fontSize: '14px', color: 'var(--text-primary)' }}>
              {m.codename}
            </span>

            <span
              style={{
                fontSize: '10px',
                fontWeight: 800,
                padding: '2px 7px',
                borderRadius: '999px',
                textTransform: 'uppercase',
                background: isBoss
                  ? 'rgba(239, 68, 68, 0.16)'
                  : isSide
                    ? 'rgba(168, 85, 247, 0.16)'
                    : 'rgba(245, 158, 11, 0.14)',
                color: isBoss ? '#f87171' : isSide ? '#c084fc' : 'var(--accent-amber)',
              }}
            >
              {isBoss ? 'BOSS RAID' : isSide ? 'SIDE QUEST' : 'MAIN OP'}
            </span>

            <span
              style={{
                fontSize: '10.5px',
                fontWeight: 800,
                padding: '2px 7px',
                borderRadius: '999px',
                color: tier.color,
                background: tier.bg,
                border: `1px solid ${tier.border}`,
              }}
            >
              {tier.label} • {m.problemRating}
            </span>

            <span
              style={{
                fontSize: '10.5px',
                fontWeight: 800,
                padding: '2px 7px',
                borderRadius: '999px',
                color: '#38bdf8',
                background: 'rgba(56, 189, 248, 0.12)',
              }}
            >
              +{m.xpReward} XP
            </span>
          </div>

          <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginBottom: '4px' }}>
            {m.storyHook}
          </div>
          <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <span>Target: <strong style={{ color: 'var(--text-primary)' }}>{m.problemTitle}</strong></span>
            {m.complexityConstraint && (
              <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-purple)' }}>
                Constraint: {m.complexityConstraint}
              </span>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            type="button"
            disabled={isSectorLocked}
            onClick={() => handleDeployMission(m)}
            className={m.status === 'solved' ? 'btn-secondary' : 'btn-primary'}
            style={{
              padding: '7px 14px',
              fontSize: '12.5px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              opacity: isSectorLocked ? 0.5 : 1,
              cursor: isSectorLocked ? 'not-allowed' : 'pointer',
            }}
          >
            {isSectorLocked ? <Lock size={13} /> : <Play size={13} />}
            {isSectorLocked ? 'Locked' : m.status === 'solved' ? 'Replay' : 'Deploy'}
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={() => handleRemoveMission(m.sectorId, m.problemId || m.id)}
              title="Detach mission from sector"
              style={{
                background: 'transparent',
                border: '1px solid var(--border-subtle)',
                borderRadius: '7px',
                padding: '7px',
                color: 'var(--text-muted)',
                cursor: 'pointer',
              }}
            >
              <Trash2 size={13} />
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div style={{ maxWidth: '1340px', margin: '0 auto', padding: '24px 24px 56px' }}>
      {/* Tactical Command HUD */}
      <div
        className="royale-card"
        style={{
          padding: '20px 24px',
          marginBottom: '20px',
          background:
            'radial-gradient(circle at top right, rgba(245, 158, 11, 0.14), transparent 55%), var(--bg-secondary)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '20px',
          flexWrap: 'wrap',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <Radar size={18} color="var(--accent-amber)" />
            <span
              style={{
                fontSize: '11px',
                fontWeight: 800,
                letterSpacing: '0.1em',
                color: 'var(--accent-amber)',
                textTransform: 'uppercase',
              }}
            >
              WARFARE CAMPAIGN • OPERATION ZERO-DAY
            </span>
          </div>
          <h1 style={{ fontSize: '24px', fontWeight: 900, margin: 0, letterSpacing: '-0.02em' }}>
            Tactical Theater Roadmap
          </h1>
          <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--text-secondary)' }}>
            Conquer interconnected DSA sectors from Bootcamp &amp; Number Theory through Graphs &amp; Omega Citadel.
          </p>
        </div>

        {summary && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
            <div
              style={{
                background: 'var(--bg-tertiary)',
                border: '1px solid var(--border-medium)',
                borderRadius: '10px',
                padding: '10px 14px',
                minWidth: '210px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px' }}>
                <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--accent-gold)' }}>
                  RANK: {summary.rankTitle}
                </span>
                <span style={{ fontSize: '11.5px', fontWeight: 800, color: '#38bdf8' }}>
                  {summary.totalXp} XP
                </span>
              </div>
              <div style={{ height: '6px', borderRadius: '999px', background: 'var(--bg-primary)', overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${xpProgressPct}%`,
                    height: '100%',
                    background: 'linear-gradient(90deg, var(--accent-amber), var(--verdict-ac))',
                  }}
                />
              </div>
              <div style={{ fontSize: '10.5px', color: 'var(--text-muted)', marginTop: '4px' }}>
                {summary.nextRankTitle
                  ? `${Math.max(0, (summary.nextRankXp ?? 0) - summary.totalXp)} XP to ${summary.nextRankTitle}`
                  : 'Maximum Command Rank Reached'}
              </div>
            </div>

            <div
              style={{
                background: 'var(--bg-tertiary)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '10px',
                padding: '10px 14px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
              }}
            >
              <Trophy size={18} color="var(--verdict-ac)" />
              <div>
                <div style={{ fontSize: '10.5px', color: 'var(--text-muted)', fontWeight: 700 }}>SECTORS</div>
                <div style={{ fontSize: '15px', fontWeight: 800 }}>
                  {summary.conqueredSectors} / {summary.totalSectors}
                </div>
              </div>
            </div>

            <div
              style={{
                background: 'var(--bg-tertiary)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '10px',
                padding: '10px 14px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
              }}
            >
              <Zap size={18} color="var(--accent-amber)" />
              <div>
                <div style={{ fontSize: '10.5px', color: 'var(--text-muted)', fontWeight: 700 }}>OPERATIONS</div>
                <div style={{ fontSize: '15px', fontWeight: 800 }}>
                  {summary.solvedMissions} / {summary.totalMissions}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div
          style={{
            marginBottom: '16px',
            padding: '10px 14px',
            borderRadius: '8px',
            background: 'var(--verdict-wa-bg)',
            border: '1px solid var(--verdict-wa-border)',
            color: 'var(--verdict-wa)',
            fontSize: '13px',
            fontWeight: 600,
          }}
        >
          {error}
        </div>
      )}

      {/* Interactive SVG Radar Theater Map */}
      <div
        className="royale-card tactical-grid-bg"
        style={{
          padding: '16px',
          marginBottom: '22px',
          position: 'relative',
          overflowX: 'auto',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '8px' }}>
          <span style={{ fontSize: '11.5px', fontWeight: 800, color: 'var(--text-secondary)', letterSpacing: '0.06em' }}>
            CALLSIGN: {currentUser.username.toUpperCase()} • SELECT A SECTOR TO INSPECT &amp; DEPLOY
          </span>
          <div style={{ display: 'flex', gap: '12px', fontSize: '11px', color: 'var(--text-muted)', flexWrap: 'wrap' }}>
            <span style={{ color: 'var(--verdict-ac)' }}>● Conquered</span>
            <span style={{ color: 'var(--accent-amber)' }}>● Active Front</span>
            <span style={{ color: '#38bdf8' }}>● Skipped</span>
            <span style={{ color: 'var(--text-dim)' }}>● Locked</span>
          </div>
        </div>

        <div style={{ minWidth: '860px', position: 'relative' }}>
          <svg
            viewBox="0 0 1000 360"
            style={{ width: '100%', height: 'auto', display: 'block' }}
          >
            <defs>
              <filter id="crGlow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Prerequisite Supply Lines */}
            {sectors.map((sector) =>
              sector.prerequisites.map((preId) => {
                const pre = sectorMap.get(preId);
                if (!pre) return null;
                const x1 = pre.mapX * 10;
                const y1 = pre.mapY * 3.5;
                const x2 = sector.mapX * 10;
                const y2 = sector.mapY * 3.5;
                const cx = (x1 + x2) / 2;
                const d = `M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}`;

                const isPathActive = sector.status !== 'locked';
                const isPathCleared =
                  (pre.status === 'conquered' || pre.status === 'skipped') &&
                  (sector.status === 'conquered' || sector.status === 'skipped');

                return (
                  <path
                    key={`${preId}->${sector.id}`}
                    d={d}
                    fill="none"
                    stroke={
                      isPathCleared
                        ? '#10b981'
                        : isPathActive
                          ? sector.themeColor
                          : '#334155'
                    }
                    strokeWidth={isPathActive ? 3 : 2}
                    strokeDasharray={isPathActive ? undefined : '6 6'}
                    opacity={isPathActive ? 0.85 : 0.45}
                  />
                );
              })
            )}

            {/* Sector Nodes */}
            {sectors.map((sector) => {
              const cx = sector.mapX * 10;
              const cy = sector.mapY * 3.5;
              const isSelected = selectedSector?.id === sector.id;
              const isLocked = sector.status === 'locked';
              const isConquered = sector.status === 'conquered';
              const isSkipped = sector.status === 'skipped';

              const nodeFill = isConquered
                ? 'rgba(16, 185, 129, 0.22)'
                : isSkipped
                  ? 'rgba(56, 189, 248, 0.2)'
                  : isLocked
                    ? 'rgba(15, 23, 42, 0.92)'
                    : 'rgba(30, 41, 59, 0.95)';

              const ringStroke = isSelected
                ? '#fbbf24'
                : isConquered
                  ? '#10b981'
                  : isSkipped
                    ? '#38bdf8'
                    : isLocked
                      ? '#475569'
                      : sector.themeColor;

              return (
                <g
                  key={sector.id}
                  style={{ cursor: 'pointer' }}
                  onClick={() => setSelectedSectorId(sector.id)}
                >
                  {isSelected && (
                    <circle
                      cx={cx}
                      cy={cy}
                      r={34}
                      fill="none"
                      stroke="#fbbf24"
                      strokeWidth={2}
                      opacity={0.75}
                      filter="url(#crGlow)"
                    />
                  )}

                  <circle
                    cx={cx}
                    cy={cy}
                    r={25}
                    fill={nodeFill}
                    stroke={ringStroke}
                    strokeWidth={isSelected ? 3.5 : 2.5}
                  />

                  <text
                    x={cx}
                    y={cy - 2}
                    textAnchor="middle"
                    fill={isLocked ? '#94a3b8' : '#f8fafc'}
                    fontSize="11"
                    fontWeight="800"
                  >
                    {`S${sector.orderIndex}`}
                  </text>

                  <text
                    x={cx}
                    y={cy + 12}
                    textAnchor="middle"
                    fill={isConquered ? '#34d399' : isSkipped ? '#38bdf8' : '#cbd5e1'}
                    fontSize="9.5"
                    fontWeight="700"
                  >
                    {isSkipped
                      ? 'SKIP'
                      : sector.missions.length > 0
                        ? `${sector.mainSolved}/${sector.mainTotal || sector.missions.length}`
                        : 'RECON'}
                  </text>

                  <text
                    x={cx}
                    y={cy + 40}
                    textAnchor="middle"
                    fill={isSelected ? '#fbbf24' : '#e2e8f0'}
                    fontSize="10.5"
                    fontWeight="800"
                  >
                    {sector.codename.replace('OP: ', '')}
                  </text>

                  {sector.isMandatory && (
                    <text
                      x={cx}
                      y={cy - 32}
                      textAnchor="middle"
                      fill="#f59e0b"
                      fontSize="9"
                      fontWeight="800"
                    >
                      MANDATORY
                    </text>
                  )}
                  {sector.isSkippable && (
                    <text
                      x={cx}
                      y={cy - 32}
                      textAnchor="middle"
                      fill="#38bdf8"
                      fontSize="9"
                      fontWeight="800"
                    >
                      SKIPPABLE
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Quick Sector Strip */}
        <div style={{ display: 'flex', gap: '8px', marginTop: '12px', flexWrap: 'wrap' }}>
          {sectors.map((s) => {
            const active = selectedSector?.id === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setSelectedSectorId(s.id)}
                style={{
                  padding: '6px 11px',
                  borderRadius: '8px',
                  fontSize: '11.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  border: '1px solid',
                  borderColor: active ? 'var(--accent-amber)' : 'var(--border-subtle)',
                  background: active ? 'var(--accent-amber-bg)' : 'var(--bg-tertiary)',
                  color: active ? 'var(--accent-amber)' : 'var(--text-secondary)',
                }}
              >
                {s.code}: {s.codename.replace('OP: ', '')}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Sector Briefing + Missions */}
      {selectedSector && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div
            className="royale-card"
            style={{
              padding: '22px 24px',
              borderLeft: `4px solid ${selectedSector.themeColor}`,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px', flexWrap: 'wrap' }}>
              <div style={{ flex: '1 1 520px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '8px' }}>
                  <span style={{ fontSize: '11px', fontWeight: 800, color: selectedSector.themeColor, letterSpacing: '0.08em' }}>
                    {selectedSector.code} • {selectedSector.codename}
                  </span>
                  {(() => {
                    const meta = statusBadgeMeta(selectedSector.status);
                    return (
                      <span
                        style={{
                          fontSize: '10.5px',
                          fontWeight: 800,
                          padding: '2px 8px',
                          borderRadius: '999px',
                          color: meta.color,
                          background: meta.bg,
                          border: `1px solid ${meta.border}`,
                        }}
                      >
                        {meta.label}
                      </span>
                    );
                  })()}
                  {selectedSector.isMandatory && (
                    <span
                      style={{
                        fontSize: '10.5px',
                        fontWeight: 800,
                        padding: '2px 8px',
                        borderRadius: '999px',
                        background: 'rgba(245, 158, 11, 0.15)',
                        color: 'var(--accent-amber)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                      }}
                    >
                      <ShieldAlert size={11} /> Mandatory Sector
                    </span>
                  )}
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700 }}>
                    Reward Badge: {selectedSector.badgeTitle}
                  </span>
                </div>

                <h2 style={{ fontSize: '21px', fontWeight: 900, margin: '0 0 6px' }}>
                  {selectedSector.title}
                </h2>
                <p style={{ margin: '0 0 12px', fontSize: '13.5px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                  {selectedSector.storyBrief}
                </p>

                {/* Interconnected Concept Chain */}
                <div>
                  <div style={{ fontSize: '11px', fontWeight: 800, color: 'var(--text-muted)', marginBottom: '6px', textTransform: 'uppercase' }}>
                    Connected Concept Chain
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                    {selectedSector.topics.map((topic, idx) => (
                      <React.Fragment key={topic}>
                        <span
                          style={{
                            fontSize: '11.5px',
                            fontWeight: 700,
                            padding: '4px 10px',
                            borderRadius: '6px',
                            background: 'var(--bg-tertiary)',
                            border: '1px solid var(--border-subtle)',
                            color: 'var(--text-primary)',
                          }}
                        >
                          {topic}
                        </span>
                        {idx < selectedSector.topics.length - 1 && (
                          <span style={{ color: 'var(--text-dim)', fontWeight: 800 }}>→</span>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              </div>

              {/* Veteran Bypass Control for Bootcamp */}
              {selectedSector.isSkippable && selectedSector.status !== 'conquered' && (
                <div
                  style={{
                    background: 'var(--bg-tertiary)',
                    border: '1px solid rgba(56, 189, 248, 0.35)',
                    borderRadius: '10px',
                    padding: '14px 16px',
                    maxWidth: '300px',
                  }}
                >
                  <div style={{ fontSize: '11.5px', fontWeight: 800, color: '#38bdf8', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Sparkles size={13} /> Already Know the Basics?
                  </div>
                  <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: '0 0 10px', lineHeight: 1.5 }}>
                    {selectedSector.isSkipped
                      ? 'Veteran Bypass is active. Sector 1 (Number Theory) is unlocked — you can still replay Bootcamp drills anytime.'
                      : 'Skip fundamentals to unlock mandatory Sector 1 (Number Theory) immediately.'}
                  </p>
                  <button
                    type="button"
                    disabled={togglingSkip}
                    onClick={() => handleToggleSkip(selectedSector)}
                    className={selectedSector.isSkipped ? 'btn-secondary' : 'btn-primary'}
                    style={{ width: '100%', padding: '8px 12px', fontSize: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                  >
                    {selectedSector.isSkipped ? <RotateCcw size={13} /> : <FastForward size={13} />}
                    {togglingSkip
                      ? 'Updating...'
                      : selectedSector.isSkipped
                        ? 'Resume Bootcamp Drills'
                        : 'Veteran Bypass: Skip Bootcamp'}
                  </button>
                </div>
              )}
            </div>

            {selectedSector.status === 'locked' && (
              <div
                style={{
                  marginTop: '14px',
                  padding: '10px 14px',
                  borderRadius: '8px',
                  background: 'rgba(239, 68, 68, 0.1)',
                  border: '1px solid rgba(239, 68, 68, 0.3)',
                  color: '#fca5a5',
                  fontSize: '12.5px',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <Lock size={14} />
                Sector locked. Conquer (or bypass if allowed) prerequisites:{' '}
                {selectedSector.prerequisites
                  .map((preId) => sectorMap.get(preId)?.title || preId)
                  .join(' & ')}
              </div>
            )}
          </div>

          {/* Primary Ops + Boss */}
          <div>
            <h3 style={{ fontSize: '14px', fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 10px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Primary Operations &amp; Boss Raid ({primaryMissions.filter((m) => m.status === 'solved').length}/{primaryMissions.length})
            </h3>
            {primaryMissions.length === 0 ? (
              <div className="royale-card" style={{ padding: '24px', color: 'var(--text-muted)', fontSize: '13px' }}>
                Recon theater open — Command has not deployed operations to this sector yet.
                {isAdmin ? ' Use the Command Deployment form below to attach problems to this theater.' : ''}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {primaryMissions.map((m) => renderMissionCard(m, selectedSector.status === 'locked'))}
              </div>
            )}
          </div>

          {/* Side Quests */}
          {sideQuests.length > 0 && (
            <div>
              <h3 style={{ fontSize: '14px', fontWeight: 800, color: '#c084fc', margin: '0 0 10px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Bonus Side Quests ({sideQuests.filter((m) => m.status === 'solved').length}/{sideQuests.length})
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {sideQuests.map((m) => renderMissionCard(m, selectedSector.status === 'locked'))}
              </div>
            </div>
          )}

          {/* Admin Problem Deployment Form */}
          {isAdmin && (
            <form
              onSubmit={handleAttachMission}
              className="royale-card"
              style={{
                padding: '18px 20px',
                borderStyle: 'dashed',
                borderColor: 'var(--border-medium)',
              }}
            >
              <div style={{ fontSize: '12px', fontWeight: 800, color: 'var(--accent-amber)', marginBottom: '10px', textTransform: 'uppercase' }}>
                Command Deployment • Attach Problem to {selectedSector.code}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px', marginBottom: '10px' }}>
                <select
                  value={attachProblemId}
                  onChange={(e) => setAttachProblemId(e.target.value)}
                  required
                  style={{ fontSize: '12.5px', padding: '7px 10px' }}
                >
                  <option value="">Select problem from arsenal...</option>
                  {availableProblemsToAttach.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} ({p.problemRating ?? 1000})
                    </option>
                  ))}
                </select>

                <select
                  value={attachType}
                  onChange={(e) => setAttachType(e.target.value as CampaignMissionType)}
                  style={{ fontSize: '12.5px', padding: '7px 10px' }}
                >
                  <option value="main">Main Operation</option>
                  <option value="side_quest">Side Quest</option>
                  <option value="boss">Sector Boss</option>
                </select>

                <input
                  type="text"
                  value={attachCodename}
                  onChange={(e) => setAttachCodename(e.target.value)}
                  placeholder="Mission codename (optional)"
                  style={{ fontSize: '12.5px', padding: '7px 10px' }}
                />

                <input
                  type="number"
                  min={25}
                  max={2000}
                  step={25}
                  value={attachXp}
                  onChange={(e) => setAttachXp(Number(e.target.value))}
                  placeholder="XP Reward"
                  style={{ fontSize: '12.5px', padding: '7px 10px' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <input
                  type="text"
                  value={attachStoryHook}
                  onChange={(e) => setAttachStoryHook(e.target.value)}
                  placeholder="Story briefing line (optional)"
                  style={{ flex: 1, minWidth: '220px', fontSize: '12.5px', padding: '7px 10px' }}
                />
                <button
                  type="submit"
                  disabled={attaching || !attachProblemId}
                  className="btn-primary"
                  style={{ padding: '7px 14px', fontSize: '12.5px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                >
                  <Plus size={14} /> {attaching ? 'Deploying...' : 'Deploy Mission'}
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
};

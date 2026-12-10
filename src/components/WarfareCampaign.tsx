import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Crosshair,
  Eye,
  EyeOff,
  FastForward,
  FileText,
  Flame,
  FolderKanban,
  Link2,
  Lock,
  Play,
  Plus,
  Radar,
  RotateCcw,
  Search,
  Shield,
  ShieldAlert,
  Skull,
  Sparkles,
  Target,
  Trash2,
  Trophy,
  Zap,
  ZoomIn,
  ZoomOut,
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
import { AgentCaseFileModal } from './AgentCaseFileModal';

interface WarfareCampaignProps {
  onSelectProblem: (problem: Problem, sectorId?: string) => void;
}

type TierFilter = 'ALL' | '0' | '1' | '2' | '3' | '4' | '5' | '99';

const TIER_LABELS: Array<{ id: TierFilter; label: string; color: string }> = [
  { id: 'ALL', label: 'All Fronts (45)', color: '#fbbf24' },
  { id: '99', label: 'Arsenal Range', color: '#f43f5e' },
  { id: '0', label: 'Bootcamp (N00)', color: '#38bdf8' },
  { id: '1', label: 'T1 Foundations (N01–N07)', color: '#f59e0b' },
  { id: '2', label: 'T2 Core Combat (N08–N19)', color: '#ef4444' },
  { id: '3', label: 'T3 Spec Ops (N20–N25)', color: '#a855f7' },
  { id: '4', label: 'T4 Strategic (N26–N36)', color: '#06b6d4' },
  { id: '5', label: 'T5 Apex (N37–N43)', color: '#ec4899' },
];

const THEATER_JUMPS: Array<{ id: TierFilter; label: string; mapX: number; color: string }> = [
  { id: '99', label: 'Arsenal', mapX: 130, color: '#f43f5e' },
  { id: '0', label: 'Bootcamp', mapX: 130, color: '#38bdf8' },
  { id: '1', label: 'T1', mapX: 490, color: '#f59e0b' },
  { id: '2', label: 'T2', mapX: 1170, color: '#ef4444' },
  { id: '3', label: 'T3', mapX: 1835, color: '#a855f7' },
  { id: '4', label: 'T4', mapX: 2375, color: '#06b6d4' },
  { id: '5', label: 'T5', mapX: 2890, color: '#ec4899' },
];

function buildSupplyPath(x1: number, y1: number, x2: number, y2: number): string {
  const dx = x2 - x1;
  const dy = y2 - y1;
  if (Math.abs(dx) < 8) {
    if (Math.abs(dy) <= 230) {
      return `M ${x1} ${y1} L ${x2} ${y2}`;
    }
    const bow = dy > 0 ? 74 : -74;
    return `M ${x1} ${y1} C ${x1 + bow} ${y1}, ${x2 + bow} ${y2}, ${x2} ${y2}`;
  }
  if (Math.abs(dy) < 10 && Math.abs(dx) > 340) {
    const midX = (x1 + x2) / 2;
    return `M ${x1} ${y1} Q ${midX} ${y1 - 86} ${x2} ${y2}`;
  }
  const cx = (x1 + x2) / 2;
  return `M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}`;
}

export const WarfareCampaign: React.FC<WarfareCampaignProps> = ({ onSelectProblem }) => {
  const { currentUser, problems, refreshProblems } = useCodeRoyale();
  const [campaign, setCampaign] = useState<CampaignResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedSectorId, setSelectedSectorId] = useState<string>('N01');
  const [hoveredSectorId, setHoveredSectorId] = useState<string | null>(null);
  const [tierFilter, setTierFilter] = useState<TierFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [mapZoomPct, setMapZoomPct] = useState<number>(100);
  const [showMissionTags, setShowMissionTags] = useState(false);
  const [caseFileSector, setCaseFileSector] = useState<CampaignSector | null>(null);
  const [pendingDeployMission, setPendingDeployMission] = useState<CampaignMission | null>(null);
  const [togglingSkip, setTogglingSkip] = useState(false);
  const [isPanning, setIsPanning] = useState(false);
  const mapViewportRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef({ active: false, startX: 0, scrollLeft: 0, moved: false });
  const suppressNodeClickRef = useRef(false);

  const BRIEFED_KEY = `code_royale_briefed_sectors_${currentUser.id}`;
  const [briefedSectors, setBriefedSectors] = useState<Set<string>>(() => {
    try {
      const raw = localStorage.getItem(`code_royale_briefed_sectors_${currentUser.id}`);
      const arr = raw ? JSON.parse(raw) : [];
      return new Set(Array.isArray(arr) ? arr : []);
    } catch {
      return new Set();
    }
  });

  const markSectorBriefed = useCallback(
    (sectorId: string) => {
      setBriefedSectors((prev) => {
        if (prev.has(sectorId)) return prev;
        const next = new Set(prev);
        next.add(sectorId);
        try {
          localStorage.setItem(BRIEFED_KEY, JSON.stringify(Array.from(next)));
        } catch {
          // ignore
        }
        return next;
      });
    },
    [BRIEFED_KEY]
  );

  // Arsenal battle tier filter
  const [arsenalTierFilter, setArsenalTierFilter] = useState<string>('ALL');

  // Admin attach / bind state
  const [attachProblemId, setAttachProblemId] = useState<string>('');
  const [bindSlotId, setBindSlotId] = useState<string>('');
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
        const firstActive = data.sectors.find((s) => !s.isStandalone && s.status === 'unlocked');
        return firstActive?.id || data.sectors[0]?.id || 'N01';
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load Warfare Campaign.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCampaign();
  }, [loadCampaign, currentUser.id, currentUser.role]);

  const scrollToX = useCallback(
    (mapX: number) => {
      const container = mapViewportRef.current;
      if (!container) return;
      const svgWidth = Math.max(container.clientWidth, Math.round((3080 * mapZoomPct) / 100));
      const targetX = (mapX / 3120) * svgWidth;
      const left = Math.max(0, Math.min(svgWidth - container.clientWidth, targetX - container.clientWidth / 2));
      container.scrollTo({ left, behavior: 'smooth' });
    },
    [mapZoomPct]
  );

  const scrollToSector = useCallback(
    (sector: CampaignSector | undefined | null) => {
      if (!sector) return;
      scrollToX(sector.mapX);
    },
    [scrollToX]
  );

  const selectAndCenterSector = useCallback(
    (sectorId: string) => {
      setSelectedSectorId(sectorId);
      const sec = campaign?.sectors.find((s) => s.id === sectorId);
      if (sec) {
        scrollToSector(sec);
      }
    },
    [campaign, scrollToSector]
  );

  const handleMapMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0 || !mapViewportRef.current) return;
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      scrollLeft: mapViewportRef.current.scrollLeft,
      moved: false,
    };
    suppressNodeClickRef.current = false;
  };

  const handleMapMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const st = dragStateRef.current;
    if (!st.active || !mapViewportRef.current) return;
    const dx = e.clientX - st.startX;
    if (!st.moved && Math.abs(dx) > 5) {
      st.moved = true;
      suppressNodeClickRef.current = true;
      setIsPanning(true);
    }
    if (st.moved) {
      mapViewportRef.current.scrollLeft = st.scrollLeft - dx;
    }
  };

  const handleMapMouseEnd = () => {
    dragStateRef.current.active = false;
    setIsPanning(false);
    if (suppressNodeClickRef.current) {
      window.setTimeout(() => {
        suppressNodeClickRef.current = false;
      }, 60);
    }
  };

  const sectors = useMemo(() => campaign?.sectors || [], [campaign?.sectors]);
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

  const hoveredSector = useMemo(
    () => (hoveredSectorId ? sectorMap.get(hoveredSectorId) || null : null),
    [hoveredSectorId, sectorMap]
  );

  const orderedCampaignSectors = useMemo(
    () => sectors.filter((s) => !s.isStandalone).sort((a, b) => a.orderIndex - b.orderIndex),
    [sectors]
  );

  const sequentialIdx = selectedSector
    ? orderedCampaignSectors.findIndex((s) => s.id === selectedSector.id)
    : -1;
  const prevSequentialSector =
    sequentialIdx > 0 ? orderedCampaignSectors[sequentialIdx - 1] : null;
  const nextSequentialSector =
    sequentialIdx >= 0 && sequentialIdx < orderedCampaignSectors.length - 1
      ? orderedCampaignSectors[sequentialIdx + 1]
      : orderedCampaignSectors.length > 0 && selectedSector?.isStandalone
        ? orderedCampaignSectors[0]
        : null;

  const sequentialSpinePoints = useMemo(
    () => orderedCampaignSectors.map((s) => `${s.mapX},${s.mapY}`).join(' '),
    [orderedCampaignSectors]
  );

  const filteredSectorStrip = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sectors.filter((s) => {
      if (tierFilter !== 'ALL' && String(s.tier) !== tierFilter) return false;
      if (!q) return true;
      return (
        s.code.toLowerCase().includes(q) ||
        s.agentName.toLowerCase().includes(q) ||
        s.title.toLowerCase().includes(q) ||
        s.topics.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [sectors, tierFilter, searchQuery]);

  const highlightedIds = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q && tierFilter === 'ALL') return null;
    return new Set(filteredSectorStrip.map((s) => s.id));
  }, [filteredSectorStrip, searchQuery, tierFilter]);

  const unlinkedSlotsInSelectedSector = useMemo(() => {
    if (!selectedSector) return [];
    return selectedSector.missions.filter((m) => !m.isPlayable && !m.isRedacted);
  }, [selectedSector]);

  const availableProblemsToAttach = useMemo(() => {
    if (!selectedSector) return [];
    const attachedIds = new Set(
      selectedSector.missions.map((m) => m.problemId).filter((id): id is string => Boolean(id))
    );
    return problems.filter((p) => !attachedIds.has(p.id));
  }, [problems, selectedSector]);

  const selectedSectorNextPlayable = useMemo(() => {
    const targetSector = caseFileSector || selectedSector;
    if (!targetSector) return null;
    const playable = targetSector.missions.filter(
      (m) => m.isPlayable && !m.isRedacted && !m.missionLocked
    );
    return playable.find((m) => m.status !== 'solved') || playable[0] || null;
  }, [caseFileSector, selectedSector]);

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

  const launchMissionDirectly = async (mission: CampaignMission) => {
    if (!mission.problemId || mission.isRedacted || mission.missionLocked) return;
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

  const handleDeployMission = async (mission: CampaignMission) => {
    if (!mission.problemId || mission.isRedacted || mission.missionLocked) return;
    if (!(mission.isBossHiddenForPlayers && isAdmin) && !briefedSectors.has(mission.sectorId)) {
      const sec = sectorMap.get(mission.sectorId) || null;
      if (sec) {
        setPendingDeployMission(mission);
        setCaseFileSector(sec);
        return;
      }
    }
    await launchMissionDirectly(mission);
  };

  const handleAttachMission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSector || !attachProblemId) return;
    setAttaching(true);
    setError(null);
    try {
      await api.addCampaignMission(selectedSector.id, {
        missionId: bindSlotId || undefined,
        problemId: attachProblemId,
        missionType: attachType,
        codename: attachCodename.trim() || undefined,
        storyHook: attachStoryHook.trim() || undefined,
        xpReward: selectedSector.isStandalone ? Math.min(55, Math.max(20, attachXp)) : attachXp,
      });
      setAttachProblemId('');
      setBindSlotId('');
      setAttachCodename('');
      setAttachStoryHook('');
      await loadCampaign();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to attach operation.');
    } finally {
      setAttaching(false);
    }
  };

  const handleRemoveMission = async (sectorId: string, missionOrProblemId: string) => {
    try {
      await api.removeCampaignMission(sectorId, missionOrProblemId);
      await loadCampaign();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to detach operation.');
    }
  };

  if (loading && !campaign) {
    return (
      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '40px 24px', color: 'var(--text-secondary)' }}>
        Synchronizing Satellite Theater Map (45 Military Divisions)...
      </div>
    );
  }

  const xpProgressPct = summary
    ? summary.nextRankXp
      ? Math.min(100, Math.round((summary.totalXp / summary.nextRankXp) * 100))
      : 100
    : 0;

  const focusSectorId = hoveredSectorId || selectedSector?.id;

  const statusBadgeMeta = (sector: CampaignSector) => {
    switch (sector.status) {
      case 'conquered':
        return { label: 'CONQUERED', color: 'var(--verdict-ac)', bg: 'var(--verdict-ac-bg)', border: 'var(--verdict-ac-border)' };
      case 'skipped':
        return { label: 'VETERAN BYPASS', color: '#38bdf8', bg: 'rgba(56, 189, 248, 0.14)', border: 'rgba(56, 189, 248, 0.35)' };
      case 'unlocked':
        return {
          label: sector.isStandalone ? 'LIVE-FIRE ACTIVE' : 'ACTIVE FRONT',
          color: sector.isStandalone ? '#f43f5e' : 'var(--accent-amber)',
          bg: sector.isStandalone ? 'rgba(244, 63, 94, 0.14)' : 'var(--accent-amber-bg)',
          border: sector.isStandalone ? 'rgba(244, 63, 94, 0.35)' : 'var(--accent-amber-border)',
        };
      case 'recon':
        return { label: 'RECON READY', color: '#06b6d4', bg: 'rgba(6, 182, 212, 0.14)', border: 'rgba(6, 182, 212, 0.35)' };
      default:
        return {
          label: sector.arsenalLocked ? 'ARSENAL CHECKPOINT LOCKED' : 'LOCKED',
          color: '#f87171',
          bg: 'rgba(239, 68, 68, 0.1)',
          border: 'rgba(239, 68, 68, 0.3)',
        };
    }
  };

  // Partition selected sector missions
  const selectedMissions = selectedSector?.missions || [];
  const primaryOps = selectedSector?.isStandalone
    ? selectedMissions.filter((m) =>
        arsenalTierFilter === 'ALL' ? true : m.battleTier === arsenalTierFilter
      )
    : selectedMissions.filter((m) => m.missionType === 'main' && m.requiredSectors.length === 0);

  const jointOps = selectedSector?.isStandalone
    ? []
    : selectedMissions.filter((m) => m.requiredSectors.length > 0);

  const bossOps = selectedSector?.isStandalone
    ? []
    : selectedMissions.filter((m) => (m.missionType === 'boss' || m.isBossHidden) && m.requiredSectors.length === 0);

  const sideQuests = selectedSector?.isStandalone
    ? []
    : selectedMissions.filter((m) => m.missionType === 'side_quest' && m.requiredSectors.length === 0);

  const renderMissionCard = (m: CampaignMission) => {
    if (m.isRedacted) {
      return (
        <div
          key={m.id}
          className="royale-card cr-scan-overlay"
          style={{
            padding: '16px 18px',
            borderColor: 'rgba(239, 68, 68, 0.45)',
            background: 'repeating-linear-gradient(135deg, rgba(15,23,42,0.95), rgba(15,23,42,0.95) 12px, rgba(239,68,68,0.06) 12px, rgba(239,68,68,0.06) 24px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <Skull size={17} color="#ef4444" />
              <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 900, fontSize: '14px', color: '#f87171', letterSpacing: '0.06em' }}>
                CLASSIFIED FINAL OPERATION // ████████ [REDACTED]
              </span>
            </div>
            <div style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>
              {m.storyHook}
            </div>
          </div>
          <div
            style={{
              padding: '7px 14px',
              borderRadius: '8px',
              border: '1px solid rgba(239, 68, 68, 0.35)',
              background: 'rgba(239, 68, 68, 0.1)',
              color: '#fca5a5',
              fontSize: '12px',
              fontWeight: 800,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <Lock size={13} /> Clear Core Ops to Decrypt
          </div>
        </div>
      );
    }

    const tier = getBattleTier(m.problemRating ?? 1200);
    const isBoss = m.missionType === 'boss' || m.isBossHidden;
    const isJoint = m.requiredSectors.length > 0;

    return (
      <div
        key={m.id}
        className="royale-card cr-card-interactive"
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
                ? 'rgba(239, 68, 68, 0.45)'
                : isJoint
                  ? 'rgba(168, 85, 247, 0.4)'
                  : 'var(--border-subtle)',
          background:
            m.status === 'solved'
              ? 'linear-gradient(90deg, rgba(16,185,129,0.08), var(--bg-secondary))'
              : isBoss
                ? 'linear-gradient(90deg, rgba(239,68,68,0.09), var(--bg-secondary))'
                : 'var(--bg-secondary)',
          opacity: m.missionLocked ? 0.8 : 1,
        }}
      >
        <div style={{ flex: '1 1 320px', minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '5px' }}>
            {m.status === 'solved' ? (
              <CheckCircle2 size={16} color="var(--verdict-ac)" />
            ) : m.status === 'attempted' ? (
              <Target size={16} color="var(--accent-amber)" />
            ) : isBoss ? (
              <Skull size={16} color="#ef4444" />
            ) : isJoint ? (
              <Link2 size={15} color="#c084fc" />
            ) : m.missionType === 'side_quest' ? (
              <Compass size={15} color="#a855f7" />
            ) : (
              <Crosshair size={15} color="var(--text-secondary)" />
            )}

            <span style={{ fontWeight: 800, fontSize: '14px', color: 'var(--text-primary)' }}>
              {m.problemTitle}
            </span>

            <span style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--text-muted)' }}>
              ({m.codename})
            </span>

            {isBoss && (
              <span
                style={{
                  fontSize: '10px',
                  fontWeight: 800,
                  padding: '2px 7px',
                  borderRadius: '999px',
                  background: m.isBossHiddenForPlayers && isAdmin
                    ? 'rgba(245, 158, 11, 0.16)'
                    : 'rgba(239, 68, 68, 0.16)',
                  border: m.isBossHiddenForPlayers && isAdmin
                    ? '1px solid rgba(245, 158, 11, 0.38)'
                    : '1px solid rgba(239, 68, 68, 0.35)',
                  color: m.isBossHiddenForPlayers && isAdmin ? '#fbbf24' : '#f87171',
                }}
              >
                {m.isBossHiddenForPlayers && isAdmin
                  ? 'ADMIN/OWNER PREVIEW • REDACTED FOR PLAYERS'
                  : 'BOSS DECRYPTED'}
              </span>
            )}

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
              {tier.label} • {m.problemRating ?? 1200}
            </span>

            <span
              style={{
                fontSize: '10.5px',
                fontWeight: 800,
                padding: '2px 7px',
                borderRadius: '999px',
                color: selectedSector?.isStandalone ? '#fda4af' : '#38bdf8',
                background: selectedSector?.isStandalone ? 'rgba(244, 63, 94, 0.12)' : 'rgba(56, 189, 248, 0.12)',
              }}
            >
              +{m.xpReward} XP {selectedSector?.isStandalone ? '(Anti-Farm Cap)' : ''}
            </span>
          </div>

          <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginBottom: '6px' }}>
            {m.storyHook}
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
            {m.missingAgents.map((ma) => (
              <button
                key={ma.sectorId}
                type="button"
                onClick={() => selectAndCenterSector(ma.sectorId)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  fontSize: '11px',
                  fontWeight: 800,
                  padding: '3px 9px',
                  borderRadius: '6px',
                  background: 'rgba(168, 85, 247, 0.15)',
                  border: '1px solid rgba(168, 85, 247, 0.4)',
                  color: '#d8b4fe',
                  cursor: 'pointer',
                }}
              >
                <Lock size={11} /> Requires {ma.agentName} ({ma.code}) — Jump to Recruit
              </button>
            ))}

            {showMissionTags &&
              m.tags.map((tag) => (
                <span
                  key={tag}
                  style={{
                    fontSize: '10.5px',
                    padding: '2px 7px',
                    borderRadius: '5px',
                    background: 'var(--bg-tertiary)',
                    border: '1px solid var(--border-subtle)',
                    color: 'var(--text-muted)',
                    fontWeight: 600,
                  }}
                >
                  {tag}
                </span>
              ))}

            {!m.isPlayable && (
              <span
                style={{
                  fontSize: '10.5px',
                  fontWeight: 700,
                  padding: '2px 8px',
                  borderRadius: '5px',
                  background: 'var(--bg-tertiary)',
                  color: 'var(--text-muted)',
                  border: '1px dashed var(--border-medium)',
                }}
              >
                Cataloged Blueprint • Awaiting Admin Problem Link
              </span>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {!m.isPlayable ? (
            isAdmin ? (
              <button
                type="button"
                onClick={() => setBindSlotId(m.id)}
                className="btn-secondary"
                style={{ padding: '7px 12px', fontSize: '12px' }}
              >
                Bind Problem Below
              </button>
            ) : (
              <span style={{ fontSize: '11.5px', color: 'var(--text-dim)', fontWeight: 700, padding: '7px 12px' }}>
                In Queue
              </span>
            )
          ) : (
            <button
              type="button"
              disabled={m.missionLocked}
              onClick={() => handleDeployMission(m)}
              className={m.status === 'solved' ? 'btn-secondary' : 'btn-primary'}
              style={{
                padding: '7px 14px',
                fontSize: '12.5px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                opacity: m.missionLocked ? 0.5 : 1,
                cursor: m.missionLocked ? 'not-allowed' : 'pointer',
              }}
            >
              {m.missionLocked ? (
                <Lock size={13} />
              ) : isBoss && m.isBossHiddenForPlayers && isAdmin && m.status !== 'solved' ? (
                <Eye size={13} />
              ) : (
                <Play size={13} />
              )}
              {m.missionLocked
                ? 'Locked'
                : m.status === 'solved'
                  ? 'Replay'
                  : isBoss && m.isBossHiddenForPlayers && isAdmin
                    ? 'Inspect Boss'
                    : 'Deploy'}
            </button>
          )}

          {isAdmin && (
            <button
              type="button"
              onClick={() => handleRemoveMission(m.sectorId, m.problemId || m.id)}
              title="Detach operation from sector"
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
    <div style={{ maxWidth: '1420px', margin: '0 auto', padding: '22px 24px 56px' }}>
      {/* Command HUD */}
      <div
        className="royale-card"
        style={{
          padding: '18px 22px',
          marginBottom: '18px',
          background:
            'radial-gradient(circle at top right, rgba(245, 158, 11, 0.14), transparent 55%), var(--bg-secondary)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          flexWrap: 'wrap',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '5px' }}>
            <Radar size={18} color="var(--accent-amber)" />
            <span style={{ fontSize: '11px', fontWeight: 800, letterSpacing: '0.1em', color: 'var(--accent-amber)' }}>
              CODE ROYALE TACTICAL WARFARE // 45-NODE CAMPAIGN MATRIX
            </span>
          </div>
          <h1 style={{ fontSize: '23px', fontWeight: 900, margin: 0, letterSpacing: '-0.02em' }}>
            Command Map: Agents, Alliances &amp; Arsenal
          </h1>
          <p style={{ margin: '4px 0 0', fontSize: '12.5px', color: 'var(--text-secondary)' }}>
            Inspect Agent Case Files, recruit specialized Soldiers across 5 Tiers, and clear mid-campaign Arsenal drills to stay combat sharp.
          </p>
        </div>

        {summary && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            {/* Rank & XP */}
            <div
              style={{
                background: 'var(--bg-tertiary)',
                border: '1px solid var(--border-medium)',
                borderRadius: '10px',
                padding: '9px 14px',
                minWidth: '205px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                <span style={{ fontSize: '10.5px', fontWeight: 800, color: 'var(--accent-gold)' }}>
                  {summary.rankTitle}
                </span>
                <span className="cr-tabular" style={{ fontSize: '11.5px', fontWeight: 800, color: '#38bdf8' }}>
                  {summary.totalXp} XP
                </span>
              </div>
              <div style={{ height: '6px', borderRadius: '999px', background: 'var(--bg-primary)', overflow: 'hidden' }}>
                <div
                  className="cr-xp-bar-fill"
                  style={{
                    width: `${xpProgressPct}%`,
                    height: '100%',
                    background: 'linear-gradient(90deg, var(--accent-amber), var(--verdict-ac))',
                  }}
                />
              </div>
              <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '4px' }}>
                {summary.nextRankTitle
                  ? `${Math.max(0, (summary.nextRankXp ?? 0) - summary.totalXp)} XP to ${summary.nextRankTitle}`
                  : 'Supreme Command Rank Reached'}
              </div>
            </div>

            {/* Conquered */}
            <div
              style={{
                background: 'var(--bg-tertiary)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '10px',
                padding: '9px 13px',
                display: 'flex',
                alignItems: 'center',
                gap: '9px',
              }}
            >
              <Trophy size={17} color="var(--verdict-ac)" />
              <div>
                <div style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 700 }}>AGENTS</div>
                <div className="cr-tabular" style={{ fontSize: '14px', fontWeight: 800 }}>
                  {summary.conqueredSectors} / {summary.totalSectors}
                </div>
              </div>
            </div>

            {/* Cleared Ops */}
            <div
              style={{
                background: 'var(--bg-tertiary)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '10px',
                padding: '9px 13px',
                display: 'flex',
                alignItems: 'center',
                gap: '9px',
              }}
            >
              <Zap size={17} color="var(--accent-amber)" />
              <div>
                <div style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 700 }}>CLEARED</div>
                <div className="cr-tabular" style={{ fontSize: '14px', fontWeight: 800 }}>
                  {summary.solvedMissions} / {summary.totalPlayableMissions}
                </div>
              </div>
            </div>

            {/* Arsenal Quick Card */}
            <button
              type="button"
              className="cr-card-interactive"
              onClick={() => selectAndCenterSector('ARSENAL')}
              style={{
                background: selectedSectorId === 'ARSENAL' ? 'rgba(244, 63, 94, 0.22)' : 'rgba(244, 63, 94, 0.1)',
                border: '1px solid rgba(244, 63, 94, 0.45)',
                borderRadius: '10px',
                padding: '9px 14px',
                display: 'flex',
                alignItems: 'center',
                gap: '9px',
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              <Flame size={18} color="#f43f5e" />
              <div>
                <div style={{ fontSize: '10px', color: '#fda4af', fontWeight: 800 }}>
                  ARSENAL LIVE-FIRE ({summary.arsenalSolved} CLEARED)
                </div>
                <div style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--text-primary)' }}>
                  {summary.nextArsenalThreshold
                    ? `Next Gate: ${summary.nextArsenalSectorCode} needs ${summary.nextArsenalThreshold}`
                    : 'All Current Thresholds Met'}
                </div>
              </div>
            </button>
          </div>
        )}
      </div>

      {error && (
        <div
          style={{
            marginBottom: '14px',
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

      {/* Tier Filter, Search & Zoom Toolbar */}
      <div
        className="royale-card"
        style={{
          padding: '12px 16px',
          marginBottom: '16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
          {TIER_LABELS.map((t) => {
            const active = tierFilter === t.id;
            return (
              <button
                key={t.id}
                type="button"
                className="cr-pill"
                onClick={() => setTierFilter(t.id)}
                style={{
                  padding: '5px 10px',
                  borderRadius: '7px',
                  fontSize: '11.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  border: '1px solid',
                  borderColor: active ? t.color : 'var(--border-subtle)',
                  background: active ? `${t.color}22` : 'var(--bg-tertiary)',
                  color: active ? t.color : 'var(--text-secondary)',
                }}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <Search size={13} color="var(--text-muted)" style={{ position: 'absolute', left: '9px' }} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Agent or topic..."
              style={{
                padding: '5px 10px 5px 28px',
                fontSize: '12px',
                borderRadius: '7px',
                width: '185px',
              }}
            />
          </div>

          <button
            type="button"
            onClick={() => setMapZoomPct((z) => Math.max(70, z - 15))}
            className="btn-secondary"
            style={{ padding: '5px 8px' }}
            title="Zoom Out"
          >
            <ZoomOut size={14} />
          </button>
          <span className="cr-tabular" style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--text-muted)', minWidth: '38px', textAlign: 'center' }}>
            {mapZoomPct}%
          </span>
          <button
            type="button"
            onClick={() => setMapZoomPct((z) => Math.min(145, z + 15))}
            className="btn-secondary"
            style={{ padding: '5px 8px' }}
            title="Zoom In"
          >
            <ZoomIn size={14} />
          </button>
          <button
            type="button"
            onClick={() => setMapZoomPct(100)}
            className="btn-secondary"
            style={{ padding: '5px 8px', fontSize: '11px' }}
            title="Reset Zoom (100%)"
          >
            <RotateCcw size={13} />
          </button>
          <button
            type="button"
            onClick={() => scrollToSector(selectedSector)}
            className="btn-secondary"
            style={{ padding: '5px 9px', fontSize: '11px' }}
            title="Center view on selected agent node"
          >
            <Crosshair size={13} color="var(--accent-amber)" /> Center
          </button>
        </div>
      </div>

      {/* Broad Interactive 45-Node Military SVG Graph */}
      <div
        className="royale-card"
        style={{
          padding: '14px',
          marginBottom: '20px',
          position: 'relative',
        }}
      >
        {/* Top Constellation HUD: Callsign + Consecutive Agent Stepper + Quick-Jump Theater + Legend */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '10px',
            flexWrap: 'wrap',
            gap: '10px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 800,
                color: 'var(--text-secondary)',
                letterSpacing: '0.06em',
                marginRight: '4px',
              }}
            >
              CALLSIGN: {currentUser.username.toUpperCase()}
            </span>

            {/* Consecutive Node Stepper */}
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '3px',
                borderRadius: '9px',
                background: 'var(--bg-tertiary)',
                border: '1px solid var(--border-medium)',
              }}
            >
              <button
                type="button"
                disabled={!prevSequentialSector}
                onClick={() => prevSequentialSector && selectAndCenterSector(prevSequentialSector.id)}
                className="btn-secondary"
                title={prevSequentialSector ? `Prev: ${prevSequentialSector.code} ${prevSequentialSector.agentName}` : 'Start of theater'}
                style={{
                  padding: '4px 8px',
                  fontSize: '11px',
                  border: 'none',
                  opacity: prevSequentialSector ? 1 : 0.4,
                  cursor: prevSequentialSector ? 'pointer' : 'not-allowed',
                }}
              >
                <ChevronLeft size={13} /> Prev
              </button>
              <span
                className="cr-tabular"
                style={{
                  fontSize: '11.5px',
                  fontWeight: 800,
                  padding: '0 8px',
                  color: selectedSector?.themeColor || 'var(--accent-amber)',
                  whiteSpace: 'nowrap',
                }}
              >
                {selectedSector ? `${selectedSector.code} • ${selectedSector.agentName}` : 'Select Agent'}
              </span>
              <button
                type="button"
                disabled={!nextSequentialSector}
                onClick={() => nextSequentialSector && selectAndCenterSector(nextSequentialSector.id)}
                className="btn-secondary"
                title={nextSequentialSector ? `Next: ${nextSequentialSector.code} ${nextSequentialSector.agentName}` : 'End of theater'}
                style={{
                  padding: '4px 8px',
                  fontSize: '11px',
                  border: 'none',
                  opacity: nextSequentialSector ? 1 : 0.4,
                  cursor: nextSequentialSector ? 'pointer' : 'not-allowed',
                }}
              >
                Next <ChevronRight size={13} />
              </button>
            </div>

            {selectedSector && (
              <button
                type="button"
                onClick={() => {
                  setPendingDeployMission(null);
                  markSectorBriefed(selectedSector.id);
                  setCaseFileSector(selectedSector);
                }}
                className="btn-primary"
                style={{
                  padding: '5px 12px',
                  fontSize: '11.5px',
                  boxShadow: !briefedSectors.has(selectedSector.id)
                    ? '0 0 18px rgba(245, 158, 11, 0.48)'
                    : undefined,
                }}
              >
                <FileText size={13} />
                Open Case File
                {!briefedSectors.has(selectedSector.id) && (
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      marginLeft: '3px',
                      padding: '1px 6px',
                      borderRadius: '999px',
                      background: 'rgba(9, 13, 22, 0.85)',
                      color: '#fbbf24',
                      fontSize: '9px',
                      fontWeight: 900,
                      letterSpacing: '0.06em',
                    }}
                  >
                    <span className="cr-live-dot" style={{ width: '5px', height: '5px' }} />
                    NEW
                  </span>
                )}
              </button>
            )}
          </div>

          {/* Quick-Jump Theater Bar */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '10px', fontWeight: 800, color: 'var(--text-muted)', letterSpacing: '0.06em' }}>
              GLIDE TO:
            </span>
            {THEATER_JUMPS.map((tj) => (
              <button
                key={tj.id}
                type="button"
                className="cr-pill"
                onClick={() => scrollToX(tj.mapX)}
                style={{
                  padding: '3px 9px',
                  borderRadius: '999px',
                  fontSize: '10.5px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  background: `${tj.color}18`,
                  border: `1px solid ${tj.color}44`,
                  color: tj.color,
                }}
              >
                {tj.label}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '10px', fontSize: '11px', color: 'var(--text-muted)', flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ color: 'var(--verdict-ac)' }}>● Conquered</span>
            <span style={{ color: '#38bdf8' }}>● Prereq In</span>
            <span style={{ color: 'var(--accent-amber)' }}>● Unlocks Out</span>
            <span style={{ color: '#f43f5e' }}>● Arsenal</span>
            <span style={{ color: 'var(--text-dim)' }}>● Locked</span>
          </div>
        </div>

        <div style={{ position: 'relative' }}>
        <div
          ref={mapViewportRef}
          onMouseDown={handleMapMouseDown}
          onMouseMove={handleMapMouseMove}
          onMouseUp={handleMapMouseEnd}
          onMouseLeave={handleMapMouseEnd}
          className="cr-holo-canvas"
          style={{
            overflowX: 'auto',
            cursor: isPanning ? 'grabbing' : 'grab',
            userSelect: 'none',
          }}
        >
        <div style={{ width: `${Math.round((3080 * mapZoomPct) / 100)}px`, minWidth: '100%' }}>
          <svg
            viewBox="0 0 3120 960"
            style={{ width: '100%', height: 'auto', display: 'block' }}
          >
            <defs>
              <radialGradient id="zoneGlowT1" cx="50%" cy="45%" r="55%">
                <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="zoneGlowT2" cx="50%" cy="45%" r="55%">
                <stop offset="0%" stopColor="#ef4444" stopOpacity="0.11" />
                <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="zoneGlowT3" cx="50%" cy="45%" r="55%">
                <stop offset="0%" stopColor="#a855f7" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#a855f7" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="zoneGlowT4" cx="50%" cy="45%" r="55%">
                <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.11" />
                <stop offset="100%" stopColor="#06b6d4" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="zoneGlowT5" cx="50%" cy="45%" r="55%">
                <stop offset="0%" stopColor="#ec4899" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#ec4899" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Five Themed Zone Glass Panels + GPU Radial Auras */}
            {[
              { x: 250, w: 480, grad: 'url(#zoneGlowT1)', stroke: 'rgba(245, 158, 11, 0.22)', pillW: 252, color: '#fbbf24', label: 'TIER 1 • FOUNDATIONS (N01–N07)' },
              { x: 755, w: 820, grad: 'url(#zoneGlowT2)', stroke: 'rgba(239, 68, 68, 0.22)', pillW: 266, color: '#f87171', label: 'TIER 2 • CORE COMBAT (N08–N19)' },
              { x: 1615, w: 445, grad: 'url(#zoneGlowT3)', stroke: 'rgba(168, 85, 247, 0.24)', pillW: 242, color: '#c084fc', label: 'TIER 3 • BLACK-OPS (N20–N25)' },
              { x: 2090, w: 565, grad: 'url(#zoneGlowT4)', stroke: 'rgba(6, 182, 212, 0.24)', pillW: 258, color: '#22d3ee', label: 'TIER 4 • STRATEGIC (N26–N36)' },
              { x: 2685, w: 405, grad: 'url(#zoneGlowT5)', stroke: 'rgba(236, 72, 153, 0.24)', pillW: 244, color: '#f472b6', label: 'TIER 5 • APEX MARSHALS (N37–N43)' },
            ].map((zone) => {
              const midX = zone.x + zone.w / 2;
              return (
                <g key={zone.label}>
                  <rect
                    x={zone.x}
                    y={52}
                    width={zone.w}
                    height={830}
                    rx={16}
                    fill={zone.grad}
                    stroke={zone.stroke}
                    strokeWidth={1.1}
                  />
                  <rect x={zone.x + 18} y={52} width={zone.w - 36} height={3} rx={1.5} fill={zone.color} opacity={0.75} />
                  <rect
                    x={midX - zone.pillW / 2}
                    y={14}
                    width={zone.pillW}
                    height={28}
                    rx={14}
                    fill="rgba(9, 13, 22, 0.94)"
                    stroke={zone.stroke}
                    strokeWidth={1.2}
                  />
                  <text
                    x={midX}
                    y={32}
                    textAnchor="middle"
                    fill={zone.color}
                    fontSize="10.5"
                    fontWeight="900"
                    letterSpacing="0.8"
                  >
                    {zone.label}
                  </text>
                </g>
              );
            })}

            {/* Standalone Arsenal & Bootcamp Enclosures */}
            <rect
              x={34}
              y={96}
              width={192}
              height={222}
              rx={16}
              fill="rgba(244, 63, 94, 0.07)"
              stroke="rgba(244, 63, 94, 0.45)"
              strokeDasharray="6 4"
              strokeWidth={1.5}
            />
            <text x={130} y={120} textAnchor="middle" fill="#fda4af" fontSize="10" fontWeight="900" letterSpacing="1.1">
              BLACK-SITE ARSENAL
            </text>

            <rect
              x={34}
              y={496}
              width={192}
              height={218}
              rx={16}
              fill="rgba(56, 189, 248, 0.06)"
              stroke="rgba(56, 189, 248, 0.38)"
              strokeDasharray="6 4"
              strokeWidth={1.4}
            />
            <text x={130} y={520} textAnchor="middle" fill="#7dd3fc" fontSize="10" fontWeight="900" letterSpacing="1.1">
              ORIENTATION DROPZONE
            </text>

            {/* Command Checkpoint Vertical Lines & Spacious Centered Pill Badges */}
            {[
              { x: 1595, pillW: 254, label: 'CHECKPOINT 1 • N01–N19 CORE' },
              { x: 2075, pillW: 256, label: 'CHECKPOINT 2 • N20–N25 BLACK-OPS' },
              { x: 2670, pillW: 266, label: 'CHECKPOINT 3 • N26–N36 STRATEGIC' },
            ].map((cp) => (
              <g key={cp.label}>
                <line x1={cp.x} y1={52} x2={cp.x} y2={888} stroke="rgba(148, 163, 184, 0.24)" strokeDasharray="8 6" strokeWidth={1.5} />
                <rect
                  x={cp.x - cp.pillW / 2}
                  y={898}
                  width={cp.pillW}
                  height={28}
                  rx={14}
                  fill="rgba(9, 13, 22, 0.96)"
                  stroke="rgba(148, 163, 184, 0.36)"
                  strokeWidth={1.2}
                />
                <text x={cp.x} y={916} textAnchor="middle" fill="#cbd5e1" fontSize="10" fontWeight="800" letterSpacing="0.55">
                  {cp.label}
                </text>
              </g>
            ))}

            {/* Faint Consecutive Sequence Spine N00 -> N01 -> ... -> N43 */}
            {sequentialSpinePoints && (
              <polyline
                points={sequentialSpinePoints}
                fill="none"
                stroke="#fbbf24"
                strokeWidth={1.5}
                strokeDasharray="4 7"
                opacity={0.14}
              />
            )}

            {/* Prerequisite Supply Lines (Smart Routing + Directional Cyan/Amber Focus Beams) */}
            {sectors.map((sector) =>
              sector.prerequisites.map((preId) => {
                const pre = sectorMap.get(preId);
                if (!pre) return null;
                const d = buildSupplyPath(pre.mapX, pre.mapY, sector.mapX, sector.mapY);

                const isIncomingFocus = focusSectorId === sector.id;
                const isOutgoingFocus = focusSectorId === pre.id;
                const touchesFocus = isIncomingFocus || isOutgoingFocus;
                const dimmedByFilter =
                  highlightedIds && !highlightedIds.has(sector.id) && !highlightedIds.has(pre.id);

                const isPathActive = sector.status !== 'locked';
                const isPathCleared =
                  (pre.status === 'conquered' || pre.status === 'skipped') &&
                  (sector.status === 'conquered' || sector.status === 'skipped');

                const lineColor = isIncomingFocus
                  ? '#38bdf8'
                  : isOutgoingFocus
                    ? '#fbbf24'
                    : isPathCleared
                      ? '#10b981'
                      : isPathActive
                        ? sector.themeColor
                        : '#334155';

                const baseOpacity = dimmedByFilter
                  ? 0.08
                  : touchesFocus
                    ? 0.94
                    : focusSectorId
                      ? 0.13
                      : isPathActive
                        ? 0.56
                        : 0.34;

                return (
                  <g
                    key={`${preId}->${sector.id}`}
                    style={{ transition: 'opacity 0.2s ease' }}
                  >
                    <path
                      d={d}
                      fill="none"
                      stroke={lineColor}
                      strokeWidth={touchesFocus ? 3.2 : isPathActive ? 2.1 : 1.4}
                      strokeDasharray={isPathActive || touchesFocus ? undefined : '5 5'}
                      opacity={baseOpacity}
                      style={{ transition: 'stroke 0.2s ease, opacity 0.2s ease' }}
                    />
                    {touchesFocus && !dimmedByFilter && (
                      <path
                        d={d}
                        fill="none"
                        stroke={lineColor}
                        strokeWidth={3.2}
                        className="cr-supply-flow"
                        opacity={0.95}
                      />
                    )}
                  </g>
                );
              })
            )}

            {/* Armored Soldier Agent Medallions (Concentric Progress Arcs + Top Micro-Badges + Legible Backing Pills) */}
            {sectors.map((sector) => {
              const cx = sector.mapX;
              const cy = sector.mapY;
              const isSelected = selectedSector?.id === sector.id;
              const isHovered = hoveredSectorId === sector.id;
              const isLocked = sector.status === 'locked';
              const isConquered = sector.status === 'conquered';
              const isSkipped = sector.status === 'skipped';
              const isActiveFront = sector.status === 'unlocked';
              const dimmed = highlightedIds ? !highlightedIds.has(sector.id) : false;
              const isUnbriefed = !isLocked && !briefedSectors.has(sector.id);

              const solvedNum = sector.isStandalone
                ? sector.missions.filter((m) => m.status === 'solved').length
                : sector.playableMainSolved;
              const totalNum = sector.isStandalone
                ? sector.missions.length
                : sector.playableMainTotal;
              const progressRatio =
                totalNum > 0
                  ? Math.min(1, solvedNum / totalNum)
                  : isConquered || isSkipped
                    ? 1
                    : 0;
              const arcCirc = 2 * Math.PI * 30;

              const nodeFill = sector.isStandalone
                ? 'rgba(244, 63, 94, 0.22)'
                : isConquered
                  ? 'rgba(16, 185, 129, 0.24)'
                  : isSkipped
                    ? 'rgba(56, 189, 248, 0.2)'
                    : isLocked
                      ? 'rgba(11, 17, 30, 0.96)'
                      : 'rgba(24, 34, 53, 0.96)';

              const ringStroke = isSelected
                ? '#fbbf24'
                : isConquered
                  ? '#10b981'
                  : isSkipped
                    ? '#38bdf8'
                    : isLocked
                      ? sector.arsenalLocked
                        ? '#f43f5e'
                        : '#475569'
                      : sector.themeColor;

              return (
                <g
                  key={sector.id}
                  className="cr-node-group"
                  opacity={dimmed ? 0.2 : 1}
                  onMouseEnter={() => setHoveredSectorId(sector.id)}
                  onMouseLeave={() => setHoveredSectorId(null)}
                  onClick={() => {
                    if (suppressNodeClickRef.current) return;
                    setSelectedSectorId(sector.id);
                  }}
                  onDoubleClick={() => {
                    if (suppressNodeClickRef.current) return;
                    setSelectedSectorId(sector.id);
                    setPendingDeployMission(null);
                    markSectorBriefed(sector.id);
                    setCaseFileSector(sector);
                  }}
                >
                  {!dimmed && isSelected && (
                    <circle
                      cx={cx}
                      cy={cy}
                      r={26}
                      fill="none"
                      stroke="#fbbf24"
                      strokeWidth={1.8}
                      className="cr-ping-ring"
                    />
                  )}

                  {(isSelected || isHovered) && (
                    <circle
                      cx={cx}
                      cy={cy}
                      r={isSelected ? 40 : 36}
                      fill={isSelected ? '#fbbf24' : ringStroke}
                      fillOpacity={isSelected ? 0.14 : 0.1}
                    />
                  )}

                  {/* Concentric Progress Track + Completion Arc */}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={30}
                    fill="none"
                    stroke={isActiveFront ? sector.themeColor : '#1e293b'}
                    strokeOpacity={isActiveFront ? 0.25 : 0.65}
                    strokeWidth={2.2}
                  />
                  {progressRatio > 0 && (
                    <circle
                      cx={cx}
                      cy={cy}
                      r={30}
                      fill="none"
                      stroke={isConquered ? '#10b981' : isSkipped ? '#38bdf8' : sector.themeColor}
                      strokeWidth={2.8}
                      strokeLinecap="round"
                      strokeDasharray={`${progressRatio * arcCirc} ${arcCirc}`}
                      transform={`rotate(-90 ${cx} ${cy})`}
                    />
                  )}

                  {/* Main Armored Node Circle */}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={25}
                    fill={nodeFill}
                    stroke={ringStroke}
                    strokeWidth={isSelected ? 3.2 : 2.2}
                  />

                  {/* Top Micro-Badge Code (ARS / N01..N43) */}
                  <rect
                    x={cx - 21}
                    y={cy - 34}
                    width={42}
                    height={14}
                    rx={7}
                    fill={isSelected ? '#fbbf24' : '#090d16'}
                    stroke={isSelected ? '#fbbf24' : ringStroke}
                    strokeWidth={1.1}
                  />
                  <text
                    x={cx}
                    y={cy - 24}
                    textAnchor="middle"
                    fill={isSelected ? '#090d16' : isLocked ? '#94a3b8' : '#f8fafc'}
                    fontSize="9"
                    fontWeight="900"
                    letterSpacing="0.4"
                  >
                    {sector.isStandalone ? 'ARS' : sector.code}
                  </text>

                  {/* Unread Case File Beacon Dot */}
                  {isUnbriefed && !dimmed && (
                    <circle
                      cx={cx + 22}
                      cy={cy - 21}
                      r={4.2}
                      fill="#fbbf24"
                      stroke="#090d16"
                      strokeWidth={1.4}
                    />
                  )}

                  {/* Inner Status / Completion Metric */}
                  <text
                    x={cx}
                    y={cy + 3}
                    textAnchor="middle"
                    fill={isConquered ? '#34d399' : isSkipped ? '#38bdf8' : isLocked ? '#64748b' : '#f1f5f9'}
                    fontSize="11"
                    fontWeight="900"
                  >
                    {isConquered
                      ? `✓ ${solvedNum}/${totalNum || 1}`
                      : isSkipped
                        ? 'BYPASS'
                        : totalNum > 0
                          ? `${solvedNum}/${totalNum}`
                          : isLocked
                            ? 'LOCK'
                            : 'INTEL'}
                  </text>

                  {/* Dark Translucent Pill Backing Behind Agent Callsign */}
                  <rect
                    x={cx - 64}
                    y={cy + 33}
                    width={128}
                    height={19}
                    rx={9}
                    fill="rgba(7, 11, 20, 0.9)"
                    stroke={isSelected ? 'rgba(251, 191, 36, 0.65)' : 'rgba(148, 163, 184, 0.22)'}
                    strokeWidth={1}
                  />
                  <text
                    x={cx}
                    y={cy + 46}
                    textAnchor="middle"
                    fill={isSelected ? '#fbbf24' : isLocked ? '#94a3b8' : '#f8fafc'}
                    fontSize="10"
                    fontWeight="800"
                  >
                    {sector.agentName}
                  </text>

                  {sector.arsenalLocked && (
                    <g>
                      <rect
                        x={cx - 46}
                        y={cy - 53}
                        width={92}
                        height={15}
                        rx={7}
                        fill="rgba(136, 19, 55, 0.92)"
                        stroke="rgba(244, 63, 94, 0.65)"
                        strokeWidth={1}
                      />
                      <text x={cx} y={cy - 42} textAnchor="middle" fill="#ffe4e6" fontSize="8.5" fontWeight="900">
                        ARSENAL GATE ({sector.arsenalRequiredCount})
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
        </div>

        {/* Floating Live Hover Intel Bar */}
        {hoveredSector && (
          <div
            style={{
              position: 'absolute',
              left: '14px',
              bottom: '12px',
              background: 'rgba(9, 13, 22, 0.92)',
              backdropFilter: 'blur(10px)',
              WebkitBackdropFilter: 'blur(10px)',
              border: `1px solid ${hoveredSector.themeColor}66`,
              borderRadius: '10px',
              padding: '7px 13px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              pointerEvents: 'none',
              boxShadow: '0 10px 28px rgba(0, 0, 0, 0.55)',
              flexWrap: 'wrap',
              maxWidth: 'calc(100% - 28px)',
            }}
          >
            <span style={{ fontSize: '11px', fontWeight: 900, color: hoveredSector.themeColor }}>
              {hoveredSector.code} • {hoveredSector.agentName.toUpperCase()}
            </span>
            <span style={{ fontSize: '12px', fontWeight: 700, color: '#f8fafc' }}>
              {hoveredSector.title}
            </span>
            <span className="cr-tabular" style={{ fontSize: '11px', color: '#94a3b8' }}>
              {hoveredSector.playableMainTotal > 0
                ? `${hoveredSector.playableMainSolved}/${hoveredSector.playableMainTotal} Core Cleared`
                : 'Cataloged Recon'}
            </span>
            <span style={{ fontSize: '10.5px', color: '#fbbf24', fontWeight: 700 }}>
              Click to Select • Double-Click for Case File
            </span>
          </div>
        )}
        </div>

        {/* Filtered Sector Pill Strip */}
        <div style={{ display: 'flex', gap: '6px', marginTop: '12px', flexWrap: 'wrap', maxHeight: '110px', overflowY: 'auto' }}>
          {filteredSectorStrip.map((s) => {
            const active = selectedSector?.id === s.id;
            return (
              <button
                key={s.id}
                type="button"
                className="cr-pill"
                onClick={() => selectAndCenterSector(s.id)}
                style={{
                  padding: '5px 10px',
                  borderRadius: '7px',
                  fontSize: '11px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  border: '1px solid',
                  borderColor: active ? s.themeColor : 'var(--border-subtle)',
                  background: active ? `${s.themeColor}22` : 'var(--bg-tertiary)',
                  color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                }}
              >
                {s.code} • {s.agentName}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Agent / Sector Briefing & Operations */}
      {selectedSector && (
        <div key={selectedSector.id} className="cr-panel-fade" style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div
            className="royale-card"
            style={{
              padding: '22px 24px',
              borderLeft: `4px solid ${selectedSector.themeColor}`,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'stretch', gap: '20px', flexWrap: 'wrap' }}>
              <div style={{ flex: '1 1 520px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '8px' }}>
                  <span style={{ fontSize: '11.5px', fontWeight: 900, color: selectedSector.themeColor, letterSpacing: '0.08em' }}>
                    {selectedSector.code} • {selectedSector.agentName.toUpperCase()} ({selectedSector.agentRank})
                  </span>
                  {(() => {
                    const meta = statusBadgeMeta(selectedSector);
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
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700 }}>
                    Commendation: {selectedSector.badgeTitle}
                  </span>
                </div>

                <h2 style={{ fontSize: '21px', fontWeight: 900, margin: '0 0 6px' }}>
                  {selectedSector.title}
                </h2>
                <p style={{ margin: '0 0 12px', fontSize: '13.5px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                  {selectedSector.storyBrief}
                </p>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '12px' }}>
                  {!selectedSector.isStandalone && (
                    <button
                      type="button"
                      onClick={() => setShowMissionTags((v) => !v)}
                      className="btn-secondary"
                      style={{
                        padding: '7px 13px',
                        fontSize: '12px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                      }}
                    >
                      {showMissionTags ? <EyeOff size={14} /> : <Eye size={14} />}
                      {showMissionTags ? 'Hide Mission Concept Tags' : 'Show Optional Concept Tags'}
                    </button>
                  )}
                </div>

                {/* Connected Concept Chain */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                  {selectedSector.topics.map((topic, idx) => (
                    <React.Fragment key={topic}>
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: 700,
                          padding: '3px 9px',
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

              {/* Right Column: Prominent Classified Dossier Preview Card + Veteran Bypass */}
              <div style={{ flex: '0 1 355px', width: '100%', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {selectedSector.caseFile && (
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      setPendingDeployMission(null);
                      markSectorBriefed(selectedSector.id);
                      setCaseFileSector(selectedSector);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setPendingDeployMission(null);
                        markSectorBriefed(selectedSector.id);
                        setCaseFileSector(selectedSector);
                      }
                    }}
                    className="cr-dossier-card cr-scan-overlay"
                    style={{
                      padding: '15px 16px',
                      borderColor: `${selectedSector.themeColor}66`,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: '10px',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '7px', flexWrap: 'wrap' }}>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 900, letterSpacing: '0.08em', color: selectedSector.themeColor }}>
                          {selectedSector.caseFile.dossierCode}
                        </span>
                        {!briefedSectors.has(selectedSector.id) ? (
                          <span className="cr-unread-beacon">
                            <span className="cr-live-dot" style={{ width: '5px', height: '5px' }} />
                            UNREAD BRIEFING
                          </span>
                        ) : (
                          <span
                            style={{
                              fontSize: '10px',
                              fontWeight: 800,
                              padding: '2px 8px',
                              borderRadius: '999px',
                              color: 'var(--verdict-ac)',
                              background: 'var(--verdict-ac-bg)',
                              border: '1px solid var(--verdict-ac-border)',
                            }}
                          >
                            REVIEWED ✓
                          </span>
                        )}
                      </div>

                      <div style={{ fontSize: '13.5px', fontWeight: 900, color: 'var(--text-primary)', marginBottom: '4px' }}>
                        Intel Dossier: {selectedSector.agentName}
                      </div>

                      <p
                        style={{
                          margin: 0,
                          fontSize: '12px',
                          color: 'var(--text-secondary)',
                          lineHeight: 1.5,
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}
                      >
                        {selectedSector.caseFile.roleSummary}
                      </p>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px' }}>
                      <div style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--border-subtle)', borderRadius: '7px', padding: '5px 8px', textAlign: 'center' }}>
                        <div className="cr-tabular" style={{ fontSize: '13px', fontWeight: 900, color: 'var(--accent-amber)' }}>
                          {selectedSector.caseFile.powers.length}
                        </div>
                        <div style={{ fontSize: '9.5px', fontWeight: 700, color: 'var(--text-muted)' }}>POWERS</div>
                      </div>
                      <div style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--border-subtle)', borderRadius: '7px', padding: '5px 8px', textAlign: 'center' }}>
                        <div className="cr-tabular" style={{ fontSize: '13px', fontWeight: 900, color: '#38bdf8' }}>
                          {selectedSector.caseFile.complexityProfile.length}
                        </div>
                        <div style={{ fontSize: '9.5px', fontWeight: 700, color: 'var(--text-muted)' }}>PROFILES</div>
                      </div>
                      <div style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--border-subtle)', borderRadius: '7px', padding: '5px 8px', textAlign: 'center' }}>
                        <div className="cr-tabular" style={{ fontSize: '13px', fontWeight: 900, color: '#f87171' }}>
                          {selectedSector.caseFile.doctrine.length}
                        </div>
                        <div style={{ fontSize: '9.5px', fontWeight: 700, color: 'var(--text-muted)' }}>DOCTRINES</div>
                      </div>
                    </div>

                    <div
                      className="btn-primary"
                      style={{
                        width: '100%',
                        justifyContent: 'center',
                        padding: '8px 12px',
                        fontSize: '12px',
                      }}
                    >
                      <FolderKanban size={14} /> OPEN CLASSIFIED CASE FILE →
                    </div>
                  </div>
                )}

                {/* Veteran Bypass Box inside N00 drawer */}
                {selectedSector.isSkippable && selectedSector.status !== 'conquered' && (
                  <div
                    style={{
                      background: 'var(--bg-tertiary)',
                      border: '1px solid rgba(56, 189, 248, 0.35)',
                      borderRadius: '10px',
                      padding: '13px 15px',
                    }}
                  >
                    <div style={{ fontSize: '11.5px', fontWeight: 800, color: '#38bdf8', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Sparkles size={13} /> Veteran Bypass Protocol
                    </div>
                    <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: '0 0 10px', lineHeight: 1.5 }}>
                      {selectedSector.isSkipped
                        ? 'Bypass engaged—Tier 1 Foundations are unlocked while Bootcamp drills stay open for warmup.'
                        : 'Already comfortable with syntax, I/O, and loops? Engage bypass to deploy directly to N01 Vanguard Euclid.'}
                    </p>
                    <button
                      type="button"
                      disabled={togglingSkip}
                      onClick={() => handleToggleSkip(selectedSector)}
                      className={selectedSector.isSkipped ? 'btn-secondary' : 'btn-primary'}
                      style={{ width: '100%', padding: '8px 12px', fontSize: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                    >
                      {selectedSector.isSkipped ? <RotateCcw size={13} /> : <FastForward size={13} />}
                      {togglingSkip ? 'Updating...' : selectedSector.isSkipped ? 'Resume Bootcamp' : 'Bypass to Tier 1'}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Mandatory Mid-Campaign Arsenal Gate Alert */}
            {selectedSector.arsenalLocked && (
              <div
                style={{
                  marginTop: '14px',
                  padding: '13px 16px',
                  borderRadius: '10px',
                  background: 'rgba(244, 63, 94, 0.1)',
                  border: '1px solid rgba(244, 63, 94, 0.42)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '14px',
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ flex: '1 1 420px' }}>
                  <div style={{ fontSize: '12px', fontWeight: 900, color: '#fda4af', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                    <Flame size={15} /> COMMAND DIRECTIVE — RANDOM ARSENAL CHECKPOINT REQUIRED
                  </div>
                  <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                    Random problems must also be fought in the middle of conquering a topic so you stay sharp without knowing which algorithm applies.{' '}
                    Clear <strong style={{ color: '#fff' }}>{selectedSector.arsenalMissing}</strong> more Arsenal live-fire op(s) ({selectedSector.userArsenalSolved}/{selectedSector.arsenalRequiredCount} cleared).
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => selectAndCenterSector('ARSENAL')}
                  className="btn-primary"
                  style={{ background: '#e11d48', padding: '8px 15px', fontSize: '12.5px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                >
                  <Flame size={14} /> Deploy to Arsenal Range
                </button>
              </div>
            )}

            {/* Prerequisite Lock Notice */}
            {(selectedSector.lockReason === 'prerequisites' || selectedSector.lockReason === 'both') && (
              <div
                style={{
                  marginTop: '12px',
                  padding: '10px 14px',
                  borderRadius: '8px',
                  background: 'rgba(239, 68, 68, 0.09)',
                  border: '1px solid rgba(239, 68, 68, 0.3)',
                  color: '#fca5a5',
                  fontSize: '12.5px',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  flexWrap: 'wrap',
                }}
              >
                <ShieldAlert size={14} />
                Prerequisite Divisions Required:{' '}
                {selectedSector.prerequisites.map((preId) => {
                  const pSec = sectorMap.get(preId);
                  return (
                    <button
                      key={preId}
                      type="button"
                      className="cr-pill"
                      onClick={() => selectAndCenterSector(preId)}
                      style={{
                        background: 'rgba(255,255,255,0.08)',
                        border: '1px solid rgba(255,255,255,0.18)',
                        color: '#fff',
                        borderRadius: '6px',
                        padding: '2px 8px',
                        fontSize: '11.5px',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      {pSec ? `${pSec.code} ${pSec.agentName}` : preId}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Standalone ARSENAL Filter Bar */}
          {selectedSector.isStandalone && (
            <div className="royale-card" style={{ padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
              <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                <strong style={{ color: '#fda4af' }}>Anti-Farm Reduced XP Protocol:</strong> Arsenal drills grant 20–55 XP across all Battle Tiers so XP stays balanced while keeping your reflexes unpredictable.
              </div>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {['ALL', 'RECRUIT', 'VANGUARD', 'ELITE', 'WARLORD', 'APEX', 'MYTHIC'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setArsenalTierFilter(t)}
                    className={`cr-pill ${arsenalTierFilter === t ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ padding: '4px 10px', fontSize: '11px' }}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Primary Ops */}
          <div>
            <h3 style={{ fontSize: '13.5px', fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 10px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              {selectedSector.isStandalone
                ? `Competitive Live-Fire Operations (${primaryOps.filter((m) => m.status === 'solved').length}/${primaryOps.length})`
                : `Primary Operations (${primaryOps.filter((m) => m.status === 'solved').length}/${primaryOps.length})`}
            </h3>
            {primaryOps.length === 0 ? (
              <div className="royale-card" style={{ padding: '20px', color: 'var(--text-muted)', fontSize: '13px' }}>
                No operations matching the current filter.
              </div>
            ) : (
              <div key={`${selectedSector.id}-prim`} className="cr-stagger" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {primaryOps.map((m) => renderMissionCard(m))}
              </div>
            )}
          </div>

          {/* Side Quests */}
          {sideQuests.length > 0 && (
            <div>
              <h3 style={{ fontSize: '13.5px', fontWeight: 800, color: '#c084fc', margin: '0 0 10px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Bonus Side Operations ({sideQuests.filter((m) => m.status === 'solved').length}/{sideQuests.length})
              </h3>
              <div key={`${selectedSector.id}-side`} className="cr-stagger" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {sideQuests.map((m) => renderMissionCard(m))}
              </div>
            </div>
          )}

          {/* Joint Cross-Agent Operations */}
          {jointOps.length > 0 && (
            <div>
              <h3 style={{ fontSize: '13.5px', fontWeight: 800, color: '#a855f7', margin: '0 0 10px', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '7px' }}>
                <Link2 size={14} /> Cross-Agent Joint Operations ({jointOps.filter((m) => m.status === 'solved').length}/{jointOps.length})
              </h3>
              <div key={`${selectedSector.id}-joint`} className="cr-stagger" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {jointOps.map((m) => renderMissionCard(m))}
              </div>
            </div>
          )}

          {/* Boss / Final Operation */}
          {bossOps.length > 0 && (
            <div>
              <h3 style={{ fontSize: '13.5px', fontWeight: 800, color: '#f87171', margin: '0 0 10px', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '7px' }}>
                <Skull size={14} /> Classified Final Sector Boss
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {bossOps.map((m) => renderMissionCard(m))}
              </div>
            </div>
          )}

          {/* Admin Problem Deployment / Slot Binding */}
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
              <div style={{ fontSize: '12px', fontWeight: 800, color: 'var(--accent-amber)', marginBottom: '10px', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Shield size={14} /> Command HQ • {selectedSector.isStandalone ? 'Deploy Competitive Problem to Arsenal' : `Attach or Bind Problem to ${selectedSector.code} (${selectedSector.agentName})`}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(185px, 1fr))', gap: '10px', marginBottom: '10px' }}>
                {unlinkedSlotsInSelectedSector.length > 0 && (
                  <select
                    value={bindSlotId}
                    onChange={(e) => setBindSlotId(e.target.value)}
                    style={{ fontSize: '12px', padding: '7px 10px' }}
                  >
                    <option value="">Create NEW mission (or select slot to bind)...</option>
                    {unlinkedSlotsInSelectedSector.map((slot) => (
                      <option key={slot.id} value={slot.id}>
                        Bind Slot: {slot.problemTitle}
                      </option>
                    ))}
                  </select>
                )}

                <select
                  value={attachProblemId}
                  onChange={(e) => setAttachProblemId(e.target.value)}
                  required
                  style={{ fontSize: '12px', padding: '7px 10px' }}
                >
                  <option value="">Select platform problem...</option>
                  {availableProblemsToAttach.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} ({p.problemRating ?? 1000})
                    </option>
                  ))}
                </select>

                {!bindSlotId && (
                  <>
                    <select
                      value={attachType}
                      onChange={(e) => setAttachType(e.target.value as CampaignMissionType)}
                      style={{ fontSize: '12px', padding: '7px 10px' }}
                    >
                      <option value="main">Main Operation</option>
                      <option value="side_quest">Side Quest</option>
                      <option value="boss">Classified Boss</option>
                    </select>

                    <input
                      type="text"
                      value={attachCodename}
                      onChange={(e) => setAttachCodename(e.target.value)}
                      placeholder="Mission codename (optional)"
                      style={{ fontSize: '12px', padding: '7px 10px' }}
                    />

                    <input
                      type="number"
                      min={20}
                      max={selectedSector.isStandalone ? 55 : 2000}
                      step={5}
                      value={selectedSector.isStandalone ? Math.min(55, attachXp) : attachXp}
                      onChange={(e) => setAttachXp(Number(e.target.value))}
                      placeholder="XP Reward"
                      style={{ fontSize: '12px', padding: '7px 10px' }}
                    />
                  </>
                )}
              </div>

              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                {!bindSlotId && (
                  <input
                    type="text"
                    value={attachStoryHook}
                    onChange={(e) => setAttachStoryHook(e.target.value)}
                    placeholder="Anti-spoiler briefing line (optional)"
                    style={{ flex: 1, minWidth: '220px', fontSize: '12px', padding: '7px 10px' }}
                  />
                )}
                <button
                  type="submit"
                  disabled={attaching || !attachProblemId}
                  className="btn-primary"
                  style={{ padding: '7px 14px', fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                >
                  <Plus size={14} /> {attaching ? 'Deploying...' : bindSlotId ? 'Bind to Blueprint Slot' : 'Deploy Problem'}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Agent Case File Dossier Modal */}
      <AgentCaseFileModal
        sector={caseFileSector}
        pendingMission={
          pendingDeployMission
            ? { title: pendingDeployMission.problemTitle, codename: pendingDeployMission.codename }
            : null
        }
        nextPlayableMission={
          selectedSectorNextPlayable
            ? { title: selectedSectorNextPlayable.problemTitle, codename: selectedSectorNextPlayable.codename }
            : null
        }
        onConfirmDeploy={async () => {
          const target = pendingDeployMission;
          if (!target) return;
          markSectorBriefed(target.sectorId);
          setPendingDeployMission(null);
          setCaseFileSector(null);
          await launchMissionDirectly(target);
        }}
        onLaunchNextMission={async () => {
          const target = selectedSectorNextPlayable;
          if (!target) return;
          markSectorBriefed(target.sectorId);
          setPendingDeployMission(null);
          setCaseFileSector(null);
          await launchMissionDirectly(target);
        }}
        onClose={() => {
          if (caseFileSector && !pendingDeployMission) {
            markSectorBriefed(caseFileSector.id);
          }
          setPendingDeployMission(null);
          setCaseFileSector(null);
        }}
        onJumpToSector={(id) => {
          setPendingDeployMission(null);
          selectAndCenterSector(id);
        }}
      />
    </div>
  );
};

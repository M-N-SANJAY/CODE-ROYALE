import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Compass,
  EyeOff,
  FileText,
  Flame,
  Link2,
  Lock,
  Play,
  Plus,
  Radio,
  RotateCcw,
  Shield,
  Skull,
  Sparkles,
  Swords,
  Target,
  Trash2,
  Unlock,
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
import { BATTLE_TIERS, getBattleTier } from '../utils/battleTiers';
import { AgentCaseFileModal } from './AgentCaseFileModal';
import { TacticalNodeEmblem } from './warfare/TacticalNodeEmblem';
import { hexPoints } from './warfare/hexGeometry';
import { NodeLocatorModal } from './warfare/NodeLocatorModal';

interface WarfareCampaignProps {
  onSelectProblem: (problem: Problem, sectorId?: string) => void;
}

type TrackTab = 'INTERVIEW' | 'ACT1' | 'ACT2' | 'ACT3' | 'BLACK_VAULT' | 'ARSENAL';
type OpsDeckTab = 'primary' | 'joint_side' | 'boss' | 'hq';

const TRACK_TABS: Array<{ id: TrackTab; label: string; jumpX: number; color: string }> = [
  { id: 'INTERVIEW', label: 'Interview Front', jumpX: 345, color: '#38bdf8' },
  { id: 'ACT1', label: 'Act I: Breach (N01–N09)', jumpX: 660, color: '#60a5fa' },
  { id: 'ACT2', label: 'Act II: IronCore (N10–N22)', jumpX: 1620, color: '#34d399' },
  { id: 'ACT3', label: 'Act III: Black-Ops (N23–N29)', jumpX: 2560, color: '#f43f5e' },
  { id: 'BLACK_VAULT', label: 'Black-Vault (Optional)', jumpX: 3050, color: '#94a3b8' },
  { id: 'ARSENAL', label: 'Arsenal Range', jumpX: 140, color: '#f59e0b' },
];

function buildSupplyPath(x1: number, y1: number, x2: number, y2: number): string {
  const dx = x2 - x1;
  const dy = y2 - y1;
  if (Math.abs(dx) < 8) {
    if (Math.abs(dy) <= 230) return `M ${x1} ${y1} L ${x2} ${y2}`;
    const bow = dy > 0 ? 68 : -68;
    return `M ${x1} ${y1} C ${x1 + bow} ${y1}, ${x2 + bow} ${y2}, ${x2} ${y2}`;
  }
  if (Math.abs(dy) < 10 && Math.abs(dx) > 340) {
    const midX = (x1 + x2) / 2;
    return `M ${x1} ${y1} Q ${midX} ${y1 - 80} ${x2} ${y2}`;
  }
  const cx = (x1 + x2) / 2;
  return `M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}`;
}

function splitAgentLabel(name: string): [string, string] {
  const words = name.split(' ');
  if (words.length <= 2) return [words[0] || name, words.slice(1).join(' ')];
  const splitIdx = Math.ceil(words.length / 2);
  return [words.slice(0, splitIdx).join(' '), words.slice(splitIdx).join(' ')];
}

export const WarfareCampaign: React.FC<WarfareCampaignProps> = ({ onSelectProblem }) => {
  const { currentUser, problems, refreshProblems } = useCodeRoyale();
  const [campaign, setCampaign] = useState<CampaignResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedSectorId, setSelectedSectorId] = useState<string>('N01');
  const [hoveredSectorId, setHoveredSectorId] = useState<string | null>(null);
  const [activeTrack, setActiveTrack] = useState<TrackTab>('INTERVIEW');
  const [showBlackVault, setShowBlackVault] = useState(false);
  const [mapZoomPct, setMapZoomPct] = useState<number>(100);
  const [showMissionTags, setShowMissionTags] = useState(false);
  const [showStoryRibbon, setShowStoryRibbon] = useState(false);
  const [activeOpsTab, setActiveOpsTab] = useState<OpsDeckTab>('primary');
  const [locatorOpen, setLocatorOpen] = useState(false);
  const [caseFileSector, setCaseFileSector] = useState<CampaignSector | null>(null);
  const [pendingDeployMission, setPendingDeployMission] = useState<CampaignMission | null>(null);
  const [togglingSkip, setTogglingSkip] = useState(false);
  const [isPanning, setIsPanning] = useState(false);

  const mapViewportRef = useRef<HTMLDivElement | null>(null);
  const opsDeckRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    scrollLeft: 0,
    scrollTop: 0,
    moved: false,
  });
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
          // ignore storage quota errors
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
        const firstActive = data.sectors.find(
          (s) => !s.isStandalone && s.track !== 'BLACK_VAULT' && s.status === 'unlocked'
        );
        return firstActive?.id || data.sectors[0]?.id || 'N01';
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load Operation IronHorizon.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    api
      .getCampaign()
      .then((data) => {
        if (!active) return;
        setCampaign(data);
        setSelectedSectorId((prev) => {
          if (data.sectors.some((s) => s.id === prev)) return prev;
          const firstActive = data.sectors.find(
            (s) => !s.isStandalone && s.track !== 'BLACK_VAULT' && s.status === 'unlocked'
          );
          return firstActive?.id || data.sectors[0]?.id || 'N01';
        });
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Failed to load Operation IronHorizon.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Global Ctrl+K / Cmd+K shortcut to open Tactical Node Locator
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setLocatorOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const sectors = useMemo(() => campaign?.sectors ?? [], [campaign]);
  const summary = campaign?.summary ?? null;
  const isAdmin = currentUser.role === 'admin' || currentUser.role === 'owner';

  const sectorMap = useMemo(() => {
    const map = new Map<string, CampaignSector>();
    for (const s of sectors) map.set(s.id, s);
    return map;
  }, [sectors]);

  const orderedSectors = useMemo(
    () =>
      [...sectors].sort((a, b) => {
        if (a.isStandalone !== b.isStandalone) return a.isStandalone ? 1 : -1;
        return a.orderIndex - b.orderIndex;
      }),
    [sectors]
  );

  const selectedSector = useMemo(
    () => sectorMap.get(selectedSectorId) || sectors[0] || null,
    [sectorMap, selectedSectorId, sectors]
  );

  const hoveredSector = useMemo(
    () => (hoveredSectorId ? sectorMap.get(hoveredSectorId) || null : null),
    [hoveredSectorId, sectorMap]
  );

  const recommendedSectorId = useMemo(() => {
    const interviewPending = orderedSectors.find(
      (s) =>
        !s.isStandalone &&
        s.track !== 'BLACK_VAULT' &&
        s.status === 'unlocked' &&
        s.playableMainSolved < s.playableMainTotal
    );
    if (interviewPending) return interviewPending.id;
    const anyUnlocked = orderedSectors.find((s) => !s.isStandalone && s.status === 'unlocked');
    return anyUnlocked?.id || 'N01';
  }, [orderedSectors]);

  const includeVaultOnMap =
    showBlackVault || activeTrack === 'BLACK_VAULT' || selectedSector?.track === 'BLACK_VAULT';

  const mapWidth = includeVaultOnMap ? 3260 : 2980;
  const mapHeight = 980;

  const mapSectors = useMemo(
    () => (includeVaultOnMap ? sectors : sectors.filter((s) => s.track !== 'BLACK_VAULT')),
    [sectors, includeVaultOnMap]
  );

  const visibleTrackMatches = useCallback(
    (s: CampaignSector): boolean => {
      if (activeTrack === 'INTERVIEW') return s.track !== 'BLACK_VAULT';
      if (activeTrack === 'ACT1') return s.tier === 1;
      if (activeTrack === 'ACT2') return s.tier === 2;
      if (activeTrack === 'ACT3') return s.tier === 3;
      if (activeTrack === 'BLACK_VAULT') return s.track === 'BLACK_VAULT';
      if (activeTrack === 'ARSENAL') return s.isStandalone;
      return true;
    },
    [activeTrack]
  );

  const scrollMapToX = useCallback(
    (mapX: number, behavior: ScrollBehavior = 'smooth') => {
      const vp = mapViewportRef.current;
      if (!vp) return;
      const scale = mapZoomPct / 100;
      const targetLeft = Math.max(0, mapX * scale - vp.clientWidth * 0.42);
      vp.scrollTo({ left: targetLeft, behavior });
    },
    [mapZoomPct]
  );

  const selectAndCenterSector = useCallback(
    (sectorId: string, resetOpsTab = true) => {
      const sec = sectorMap.get(sectorId);
      if (!sec) return;
      setSelectedSectorId(sectorId);
      setBindSlotId('');
      setAttachProblemId('');
      if (sec.track === 'BLACK_VAULT') setShowBlackVault(true);
      if (resetOpsTab) setActiveOpsTab('primary');
      window.setTimeout(() => scrollMapToX(sec.mapX, 'smooth'), 20);
    },
    [sectorMap, scrollMapToX]
  );

  const handleTrackChange = (track: TrackTab) => {
    setActiveTrack(track);
    if (track === 'BLACK_VAULT') setShowBlackVault(true);
    const meta = TRACK_TABS.find((t) => t.id === track);
    if (meta) window.setTimeout(() => scrollMapToX(meta.jumpX, 'smooth'), 20);
    if (track === 'ARSENAL') {
      selectAndCenterSector('ARSENAL');
    } else if (track === 'BLACK_VAULT') {
      selectAndCenterSector('V01');
    } else if (track === 'ACT1' && (!selectedSector || selectedSector.tier !== 1)) {
      selectAndCenterSector('N01');
    } else if (track === 'ACT2' && (!selectedSector || selectedSector.tier !== 2)) {
      selectAndCenterSector('N10');
    } else if (track === 'ACT3' && (!selectedSector || selectedSector.tier !== 3)) {
      selectAndCenterSector('N23');
    }
  };

  const handleFitZoom = () => {
    const vp = mapViewportRef.current;
    if (!vp) return;
    const fitPct = Math.max(55, Math.min(100, Math.floor(((vp.clientWidth - 20) / mapWidth) * 100)));
    setMapZoomPct(fitPct);
    vp.scrollTo({ left: 0, behavior: 'smooth' });
  };

  // Mouse Drag Panning (X + Y)
  const handleMapPointerDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0 || !mapViewportRef.current) return;
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      scrollLeft: mapViewportRef.current.scrollLeft,
      scrollTop: mapViewportRef.current.scrollTop,
      moved: false,
    };
    setIsPanning(true);
  };

  const handleMapPointerMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const d = dragStateRef.current;
    if (!d.active || !mapViewportRef.current) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (Math.abs(dx) > 5 || Math.abs(dy) > 5) d.moved = true;
    if (d.moved) {
      mapViewportRef.current.scrollLeft = d.scrollLeft - dx;
      mapViewportRef.current.scrollTop = d.scrollTop - dy;
    }
  };

  const handleMapPointerUp = () => {
    const d = dragStateRef.current;
    if (!d.active) return;
    if (d.moved) {
      suppressNodeClickRef.current = true;
      window.setTimeout(() => {
        suppressNodeClickRef.current = false;
      }, 60);
    }
    d.active = false;
    setIsPanning(false);
  };

  // Consecutive Navigation (< Prev / Next >)
  const navOrderedList = useMemo(
    () => (includeVaultOnMap ? orderedSectors : orderedSectors.filter((s) => s.track !== 'BLACK_VAULT')),
    [orderedSectors, includeVaultOnMap]
  );

  const selectedNavIndex = useMemo(() => {
    if (!selectedSector) return -1;
    return navOrderedList.findIndex((s) => s.id === selectedSector.id);
  }, [navOrderedList, selectedSector]);

  const prevSector = selectedNavIndex > 0 ? navOrderedList[selectedNavIndex - 1] : null;
  const nextSector =
    selectedNavIndex >= 0 && selectedNavIndex < navOrderedList.length - 1
      ? navOrderedList[selectedNavIndex + 1]
      : null;

  // Categorized missions for the Tabbed Ops Deck
  const categorizedMissions = useMemo(() => {
    const list = selectedSector?.missions ?? [];
    if (selectedSector?.isStandalone) {
      const filtered =
        arsenalTierFilter === 'ALL'
          ? list
          : list.filter(
              (m) =>
                (m.battleTier || getBattleTier(m.problemRating).name) === arsenalTierFilter
            );
      return { primary: filtered, jointSide: [] as CampaignMission[], boss: [] as CampaignMission[] };
    }
    return {
      primary: list.filter((m) => m.missionType === 'main' && m.requiredSectors.length === 0),
      jointSide: list.filter(
        (m) => m.missionType === 'side_quest' || (m.missionType !== 'boss' && m.requiredSectors.length > 0)
      ),
      boss: list.filter((m) => m.missionType === 'boss' || m.isBossHidden),
    };
  }, [selectedSector, arsenalTierFilter]);

  const unplannedSlots = useMemo(() => {
    if (!selectedSector) return [];
    return selectedSector.missions.filter((m) => !m.problemId);
  }, [selectedSector]);

  const availableProblemsToAttach = useMemo(() => {
    if (!selectedSector) return [];
    const attached = new Set(
      selectedSector.missions.map((m) => m.problemId).filter((id): id is string => Boolean(id))
    );
    return problems.filter((p) => !attached.has(p.id));
  }, [problems, selectedSector]);

  const caseFileNextPlayable = useMemo(() => {
    const sec = caseFileSector || selectedSector;
    if (!sec) return null;
    const playable = sec.missions.filter((m) => m.isPlayable && !m.isRedacted && !m.missionLocked);
    return playable.find((m) => m.status !== 'solved') || playable[0] || null;
  }, [caseFileSector, selectedSector]);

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
      setError(`Could not load mission "${mission.problemTitle}".`);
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
        xpReward: selectedSector.isStandalone ? Math.min(75, Math.max(25, attachXp)) : attachXp,
      });
      setAttachProblemId('');
      setBindSlotId('');
      setAttachCodename('');
      setAttachStoryHook('');
      await loadCampaign();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to assign operation.');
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

  const statusBadgeMeta = (sec: CampaignSector) => {
    switch (sec.status) {
      case 'conquered':
        return { label: 'CONQUERED', color: 'var(--verdict-ac)', bg: 'var(--verdict-ac-bg)', border: 'var(--verdict-ac-border)' };
      case 'skipped':
        return { label: 'BYPASSED', color: '#38bdf8', bg: 'rgba(56, 189, 248, 0.14)', border: 'rgba(56, 189, 248, 0.38)' };
      case 'recon':
        return { label: 'RECON CLEAR', color: '#22d3ee', bg: 'rgba(34, 211, 238, 0.14)', border: 'rgba(34, 211, 238, 0.35)' };
      case 'unlocked':
        return {
          label: sec.isStandalone ? 'LIVE-FIRE' : 'ACTIVE FRONT',
          color: sec.isStandalone ? '#f59e0b' : sec.themeColor,
          bg: `${sec.themeColor}20`,
          border: `${sec.themeColor}55`,
        };
      default:
        return { label: 'LOCKED', color: '#94a3b8', bg: 'rgba(148,163,184,0.12)', border: 'rgba(148,163,184,0.28)' };
    }
  };

  if (loading && !campaign) {
    return (
      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '48px 24px', color: 'var(--text-secondary)' }}>
        Synchronizing Operation IronHorizon Satellite Telemetry...
      </div>
    );
  }

  const xpProgressPct = summary
    ? summary.nextRankXp
      ? Math.min(100, Math.round((summary.totalXp / summary.nextRankXp) * 100))
      : 100
    : 0;

  const focusSectorId = hoveredSectorId || selectedSector?.id || null;

  const renderMissionCard = (mission: CampaignMission) => {
    const isBoss = mission.missionType === 'boss' || mission.isBossHidden;
    const bossAdminOverride = Boolean(mission.isBossHiddenForPlayers && isAdmin);
    const hiddenLocked = mission.isRedacted;
    const isSolved = mission.status === 'solved';
    const isAttempted = mission.status === 'attempted';
    const isPlayable = mission.isPlayable && !mission.missionLocked && !hiddenLocked;
    const tierMeta = getBattleTier(mission.problemRating);

    return (
      <div
        key={mission.id}
        className="cr-panel-fade"
        style={{
          padding: '15px 17px',
          borderRadius: '12px',
          border: `1px solid ${
            isSolved
              ? 'var(--verdict-ac-border)'
              : isBoss
              ? 'rgba(244, 63, 94, 0.38)'
              : mission.missionLocked
              ? 'rgba(148, 163, 184, 0.22)'
              : 'var(--border-color)'
          }`,
          background: isSolved
            ? 'linear-gradient(135deg, rgba(16, 185, 129, 0.08), var(--bg-primary))'
            : isBoss
            ? 'linear-gradient(135deg, rgba(244, 63, 94, 0.08), var(--bg-primary))'
            : 'var(--bg-primary)',
          display: 'flex',
          flexDirection: 'column',
          gap: '9px',
          opacity: hiddenLocked ? 0.78 : 1,
        }}
      >
        {/* Card Top Row */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
            <span className="cr-tabular" style={{ fontSize: '10.5px', fontWeight: 900, letterSpacing: '0.06em', color: isBoss ? '#fb7185' : '#38bdf8' }}>
              {mission.codename}
            </span>
            {bossAdminOverride && (
              <span className="cr-pill" style={{ background: 'rgba(244, 63, 94, 0.18)', color: '#fda4af', border: '1px solid rgba(244, 63, 94, 0.45)' }}>
                ADMIN OVERRIDE
              </span>
            )}
            {mission.problemRating && !hiddenLocked && (
              <span className="cr-pill" style={{ background: tierMeta.bg, color: tierMeta.color, border: `1px solid ${tierMeta.border}` }}>
                {tierMeta.label} {mission.problemRating}
              </span>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="cr-tabular" style={{ fontSize: '11px', fontWeight: 800, color: '#fbbf24' }}>
              +{mission.xpReward} XP
            </span>
            {isSolved ? (
              <span className="cr-pill" style={{ background: 'var(--verdict-ac-bg)', color: 'var(--verdict-ac)', border: '1px solid var(--verdict-ac-border)' }}>
                <CheckCircle2 size={11} /> CLEARED
              </span>
            ) : isAttempted ? (
              <span className="cr-pill" style={{ background: 'rgba(245, 158, 11, 0.14)', color: '#fbbf24', border: '1px solid rgba(245, 158, 11, 0.35)' }}>
                IN PROGRESS
              </span>
            ) : hiddenLocked ? (
              <span className="cr-pill" style={{ background: 'rgba(244, 63, 94, 0.14)', color: '#fda4af', border: '1px solid rgba(244, 63, 94, 0.32)' }}>
                <EyeOff size={11} /> CLASSIFIED
              </span>
            ) : !mission.isPlayable ? (
              <span className="cr-pill" style={{ background: 'rgba(148,163,184,0.14)', color: 'var(--text-muted)' }}>
                INTEL SLOT
              </span>
            ) : mission.missionLocked ? (
              <span className="cr-pill" style={{ background: 'rgba(148,163,184,0.14)', color: '#94a3b8' }}>
                <Lock size={11} /> LOCKED
              </span>
            ) : (
              <span className="cr-pill" style={{ background: 'rgba(56, 189, 248, 0.14)', color: '#38bdf8' }}>
                READY
              </span>
            )}
          </div>
        </div>

        {/* Title & Story */}
        <div>
          <div style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '4px' }}>
            {hiddenLocked ? 'CLASSIFIED CITADEL OBJECTIVE' : mission.problemTitle}
          </div>
          <div style={{ fontSize: '12.5px', lineHeight: 1.5, color: 'var(--text-secondary)' }}>
            {hiddenLocked
              ? 'Complete every Primary Operation in this division to decrypt Final Boss telemetry.'
              : mission.storyHook}
          </div>
        </div>

        {/* Cross-Dependency Missing Agent Chips */}
        {mission.missingAgents.length > 0 && !hiddenLocked && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#fbbf24', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <Link2 size={12} /> Requires Joint Clearance:
            </span>
            {mission.missingAgents.map((gate) => (
              <button
                key={gate.sectorId}
                onClick={() => selectAndCenterSector(gate.sectorId)}
                style={{
                  padding: '2px 9px',
                  borderRadius: '999px',
                  border: '1px solid rgba(245, 158, 11, 0.45)',
                  background: 'rgba(245, 158, 11, 0.14)',
                  color: '#fbbf24',
                  fontSize: '11px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                [{gate.code}] {gate.agentName} →
              </button>
            ))}
          </div>
        )}

        {/* Tags & Launch Controls */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap', marginTop: '2px' }}>
          <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
            {showMissionTags &&
              !hiddenLocked &&
              mission.tags.map((t) => (
                <span
                  key={t}
                  style={{
                    fontSize: '10.5px',
                    padding: '2px 7px',
                    borderRadius: '6px',
                    background: 'rgba(148,163,184,0.12)',
                    color: 'var(--text-muted)',
                    fontWeight: 600,
                  }}
                >
                  {t}
                </span>
              ))}
            {mission.complexityConstraint && !hiddenLocked && (
              <span
                style={{
                  fontSize: '10.5px',
                  padding: '2px 7px',
                  borderRadius: '6px',
                  background: 'rgba(56, 189, 248, 0.12)',
                  color: '#38bdf8',
                  fontWeight: 700,
                }}
              >
                Target: {mission.complexityConstraint}
              </span>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
            {isAdmin && (
              <button
                onClick={() => void handleRemoveMission(mission.sectorId, mission.id)}
                title="Remove/clear mission from slot"
                style={{
                  padding: '5px 8px',
                  borderRadius: '7px',
                  border: '1px solid rgba(239, 68, 68, 0.35)',
                  background: 'rgba(239, 68, 68, 0.1)',
                  color: '#f87171',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                }}
              >
                <Trash2 size={13} />
              </button>
            )}
            {isPlayable ? (
              <button
                onClick={() => void handleDeployMission(mission)}
                style={{
                  padding: '7px 15px',
                  borderRadius: '8px',
                  border: 'none',
                  background: isSolved
                    ? 'linear-gradient(135deg, #10b981, #059669)'
                    : isBoss
                    ? 'linear-gradient(135deg, #e11d48, #be123c)'
                    : 'linear-gradient(135deg, #0ea5e9, #2563eb)',
                  color: '#fff',
                  fontSize: '12px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <Play size={13} />
                {isSolved ? 'Replay Drill' : isBoss ? 'Engage Final Boss' : 'Deploy Mission'}
              </button>
            ) : !mission.isPlayable && isAdmin ? (
              <button
                onClick={() => {
                  setBindSlotId(mission.id);
                  setActiveOpsTab('hq');
                }}
                style={{
                  padding: '6px 11px',
                  borderRadius: '8px',
                  border: '1px solid rgba(56, 189, 248, 0.45)',
                  background: 'rgba(56, 189, 248, 0.14)',
                  color: '#38bdf8',
                  fontSize: '11.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Bind Problem in HQ
              </button>
            ) : null}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div style={{ maxWidth: '1540px', margin: '0 auto', padding: '14px 20px 44px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
      {/* ==================== 1. SLIM COMMAND HEADER ==================== */}
      <div
        className="royale-card cr-panel-fade"
        style={{
          padding: '14px 18px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '14px',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.2), rgba(245, 158, 11, 0.2))',
              border: '1px solid rgba(56, 189, 248, 0.4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Swords size={20} color="#38bdf8" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '17px', fontWeight: 900, letterSpacing: '0.04em', color: 'var(--text-primary)' }}>
                OPERATION IRONHORIZON
              </span>
              {summary && (
                <span className="cr-pill" style={{ background: 'rgba(245, 158, 11, 0.16)', color: '#fbbf24', border: '1px solid rgba(245, 158, 11, 0.4)' }}>
                  {summary.rankTitle}
                </span>
              )}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '4px', flexWrap: 'wrap' }}>
              {summary && (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <div style={{ width: '92px', height: '5px', borderRadius: '999px', background: 'rgba(148,163,184,0.2)', overflow: 'hidden' }}>
                      <div className="cr-xp-bar-fill" style={{ width: `${xpProgressPct}%`, height: '100%', background: 'linear-gradient(90deg, #38bdf8, #f59e0b)' }} />
                    </div>
                    <span className="cr-tabular" style={{ fontSize: '11.5px', fontWeight: 800, color: '#38bdf8' }}>
                      {summary.totalXp} XP
                    </span>
                  </div>
                  <span className="cr-tabular" style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--text-secondary)' }}>
                    Interview Front: <strong style={{ color: 'var(--text-primary)' }}>{summary.conqueredSectors}/{summary.totalSectors}</strong>
                  </span>
                  <span className="cr-tabular" style={{ fontSize: '11.5px', fontWeight: 700, color: '#fbbf24' }}>
                    Live-Fire Range: {summary.arsenalSolved}/{sectorMap.get('ARSENAL')?.missions.length || 6}
                    {summary.nextArsenalThreshold ? ` (Next Gate: ${summary.nextArsenalThreshold})` : ''}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <button
            onClick={() => setLocatorOpen(true)}
            style={{
              padding: '8px 14px',
              borderRadius: '9px',
              border: '1px solid rgba(56, 189, 248, 0.45)',
              background: 'rgba(56, 189, 248, 0.15)',
              color: '#38bdf8',
              fontSize: '12px',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
            }}
          >
            <Compass size={15} />
            Locate Node
            <span
              className="cr-tabular"
              style={{
                fontSize: '10px',
                padding: '1px 5px',
                borderRadius: '4px',
                background: 'rgba(15, 23, 42, 0.5)',
                border: '1px solid rgba(56, 189, 248, 0.3)',
              }}
            >
              Ctrl+K
            </span>
          </button>

          <button
            onClick={() => setShowStoryRibbon((v) => !v)}
            style={{
              padding: '8px 12px',
              borderRadius: '9px',
              border: `1px solid ${showStoryRibbon ? 'rgba(245, 158, 11, 0.5)' : 'var(--border-color)'}`,
              background: showStoryRibbon ? 'rgba(245, 158, 11, 0.14)' : 'var(--bg-primary)',
              color: showStoryRibbon ? '#fbbf24' : 'var(--text-secondary)',
              fontSize: '12px',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <Radio size={14} />
            Story Transmission
            {showStoryRibbon ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          </button>

          <button
            onClick={() => setShowBlackVault((v) => !v)}
            style={{
              padding: '8px 11px',
              borderRadius: '9px',
              border: `1px solid ${includeVaultOnMap ? 'rgba(148, 163, 184, 0.55)' : 'var(--border-color)'}`,
              background: includeVaultOnMap ? 'rgba(148, 163, 184, 0.16)' : 'var(--bg-primary)',
              color: includeVaultOnMap ? 'var(--text-primary)' : 'var(--text-muted)',
              fontSize: '11.5px',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {includeVaultOnMap ? 'Hide Black-Vault' : '+ Black-Vault (Opt)'}
          </button>
        </div>
      </div>

      {/* Collapsible Story Transmission Ribbon */}
      {showStoryRibbon && (
        <div className="cr-story-ribbon cr-panel-fade">
          <div style={{ fontSize: '11px', fontWeight: 900, letterSpacing: '0.08em', color: '#fbbf24', marginBottom: '4px' }}>
            COMMAND TRANSMISSION // OBSIDIAN ECLIPSE CRISIS BRIEFING
          </div>
          <div style={{ fontSize: '12.5px', lineHeight: 1.55, color: 'var(--text-secondary)' }}>
            <strong style={{ color: 'var(--text-primary)' }}>Theater Narrative:</strong> Rogue AI syndicate <em>Obsidian Eclipse</em> seized the eastern defense grid across 3 Acts (<em>Border Breach</em> → <em>IronCore Assault</em> → <em>Eclipse Endgame</em>). Conquer each specialized algorithmic division in sequence, keep combat readiness razor-sharp via cold <strong>Armorer Live-Fire Range</strong> drills between checkpoints, and neutralize Obsidian Eclipse at Chapter 29.
            {selectedSector ? ` Currently tuned to [${selectedSector.code}] ${selectedSector.agentName}: ${selectedSector.storyBrief}` : ''}
          </div>
        </div>
      )}

      {error && (
        <div
          style={{
            padding: '10px 14px',
            borderRadius: '10px',
            border: '1px solid rgba(239, 68, 68, 0.4)',
            background: 'rgba(239, 68, 68, 0.12)',
            color: '#fca5a5',
            fontSize: '12.5px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <AlertTriangle size={15} /> {error}
        </div>
      )}

      {/* ==================== 2. UNIFIED TRACK & ZOOM STRIP ==================== */}
      <div
        className="royale-card"
        style={{
          padding: '10px 14px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
          {TRACK_TABS.map((t) => {
            const active = activeTrack === t.id;
            return (
              <button
                key={t.id}
                onClick={() => handleTrackChange(t.id)}
                style={{
                  padding: '6px 12px',
                  borderRadius: '8px',
                  border: `1px solid ${active ? t.color : 'var(--border-color)'}`,
                  background: active ? `${t.color}20` : 'var(--bg-primary)',
                  color: active ? t.color : 'var(--text-secondary)',
                  fontSize: '11.5px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  transition: 'border-color 0.15s ease, background 0.15s ease',
                }}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
          <button
            onClick={() => setShowMissionTags((v) => !v)}
            title="Show/Hide algorithm concept tags on mission cards"
            style={{
              padding: '5px 10px',
              borderRadius: '7px',
              border: `1px solid ${showMissionTags ? '#38bdf8' : 'var(--border-color)'}`,
              background: showMissionTags ? 'rgba(56, 189, 248, 0.15)' : 'var(--bg-primary)',
              color: showMissionTags ? '#38bdf8' : 'var(--text-muted)',
              fontSize: '11px',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {showMissionTags ? 'Tags: Visible' : 'Tags: Hidden'}
          </button>

          <div style={{ display: 'inline-flex', alignItems: 'center', borderRadius: '8px', border: '1px solid var(--border-color)', overflow: 'hidden' }}>
            <button
              onClick={() => setMapZoomPct((z) => Math.max(55, z - 15))}
              style={{ padding: '5px 8px', background: 'var(--bg-primary)', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', display: 'flex' }}
              title="Zoom Out"
            >
              <ZoomOut size={13} />
            </button>
            {[75, 100, 125].map((pct) => (
              <button
                key={pct}
                onClick={() => setMapZoomPct(pct)}
                className="cr-tabular"
                style={{
                  padding: '5px 8px',
                  border: 'none',
                  borderLeft: '1px solid var(--border-color)',
                  background: mapZoomPct === pct ? 'rgba(56, 189, 248, 0.18)' : 'var(--bg-primary)',
                  color: mapZoomPct === pct ? '#38bdf8' : 'var(--text-muted)',
                  fontSize: '11px',
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
              >
                {pct}%
              </button>
            ))}
            <button
              onClick={handleFitZoom}
              style={{
                padding: '5px 9px',
                border: 'none',
                borderLeft: '1px solid var(--border-color)',
                background: 'var(--bg-primary)',
                color: 'var(--text-secondary)',
                fontSize: '11px',
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              Fit
            </button>
            <button
              onClick={() => setMapZoomPct((z) => Math.min(135, z + 15))}
              style={{ padding: '5px 8px', border: 'none', borderLeft: '1px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-secondary)', cursor: 'pointer', display: 'flex' }}
              title="Zoom In"
            >
              <ZoomIn size={13} />
            </button>
          </div>
        </div>
      </div>

      {/* ==================== 3. ANIMATED TACTICAL SATELLITE HEX MAP ==================== */}
      <div style={{ position: 'relative' }}>
        {/* Floating Hover Intel HUD */}
        {hoveredSector && (
          <div
            style={{
              position: 'absolute',
              top: '14px',
              left: '14px',
              zIndex: 20,
              pointerEvents: 'none',
              width: '290px',
              padding: '11px 13px',
              borderRadius: '11px',
              background: 'rgba(7, 11, 20, 0.92)',
              border: `1px solid ${hoveredSector.themeColor}66`,
              backdropFilter: 'blur(10px)',
              boxShadow: '0 12px 28px rgba(0, 0, 0, 0.5)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '3px' }}>
              <span className="cr-tabular" style={{ fontSize: '11px', fontWeight: 900, color: hoveredSector.themeColor }}>
                [{hoveredSector.code}] {hoveredSector.agentRank.toUpperCase()}
              </span>
              <span style={{ fontSize: '10px', fontWeight: 800, color: statusBadgeMeta(hoveredSector).color }}>
                {statusBadgeMeta(hoveredSector).label}
              </span>
            </div>
            <div style={{ fontSize: '14px', fontWeight: 800, color: '#f8fafc', marginBottom: '2px' }}>
              {hoveredSector.agentName}
            </div>
            <div style={{ fontSize: '11.5px', color: '#94a3b8', marginBottom: '6px' }}>
              {hoveredSector.subtitle}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '11px', color: '#cbd5e1' }}>
              <span className="cr-tabular">
                Core Ops: <strong>{hoveredSector.playableMainSolved}/{hoveredSector.playableMainTotal}</strong>
              </span>
              {hoveredSector.prerequisites.length > 0 && (
                <span>Prereqs: {hoveredSector.prerequisites.join(', ')}</span>
              )}
            </div>
          </div>
        )}

        <div
          ref={mapViewportRef}
          className="cr-holo-canvas"
          onMouseDown={handleMapPointerDown}
          onMouseMove={handleMapPointerMove}
          onMouseUp={handleMapPointerUp}
          onMouseLeave={handleMapPointerUp}
          style={{
            overflowX: 'auto',
            overflowY: 'auto',
            maxHeight: '590px',
            cursor: isPanning ? 'grabbing' : 'grab',
            userSelect: 'none',
          }}
        >
          <div style={{ width: `${(mapWidth * mapZoomPct) / 100}px`, height: `${(mapHeight * mapZoomPct) / 100}px` }}>
            <svg
              width={mapWidth}
              height={mapHeight}
              viewBox={`0 0 ${mapWidth} ${mapHeight}`}
              style={{
                display: 'block',
                transform: `scale(${mapZoomPct / 100})`,
                transformOrigin: 'top left',
              }}
            >
              <defs>
                <radialGradient id="crRadarSweepGrad" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="rgba(56, 189, 248, 0.2)" />
                  <stop offset="65%" stopColor="rgba(56, 189, 248, 0.06)" />
                  <stop offset="100%" stopColor="rgba(56, 189, 248, 0)" />
                </radialGradient>
                <filter id="crHexGlow" x="-30%" y="-30%" width="160%" height="160%">
                  <feGaussianBlur stdDeviation="4" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Coordinate Axis Ticks */}
              {Array.from({ length: includeVaultOnMap ? 15 : 13 }).map((_, idx) => {
                const xPos = 140 + idx * 210;
                return (
                  <g key={`coord-${xPos}`} pointerEvents="none">
                    <line x1={xPos} y1={18} x2={xPos} y2={mapHeight - 18} stroke="rgba(148,163,184,0.05)" strokeDasharray="3 6" />
                    <text x={xPos} y={28} textAnchor="middle" fill="rgba(148,163,184,0.38)" fontSize={9.5} fontWeight={800} fontFamily="monospace">
                      GRID-{String(idx).padStart(2, '0')}
                    </text>
                  </g>
                );
              })}

              {/* Act Zone Backdrop Panels */}
              <g pointerEvents="none">
                <rect x={35} y={50} width={215} height={875} rx={16} fill="rgba(56, 189, 248, 0.03)" stroke="rgba(56, 189, 248, 0.14)" />
                <text x={142} y={76} textAnchor="middle" fill="#38bdf8" fontSize={11} fontWeight={900} letterSpacing="0.12em">
                  PROLOGUE & RANGE
                </text>

                <rect x={265} y={50} width={1015} height={875} rx={18} fill="rgba(96, 165, 250, 0.035)" stroke="rgba(96, 165, 250, 0.16)" />
                <text x={292} y={78} fill="#60a5fa" fontSize={11.5} fontWeight={900} letterSpacing="0.12em">
                  ACT I // THE BORDER BREACH (FOUNDATIONS N01–N09)
                </text>

                <rect x={1295} y={50} width={1035} height={875} rx={18} fill="rgba(52, 211, 153, 0.035)" stroke="rgba(52, 211, 153, 0.16)" />
                <text x={1322} y={78} fill="#34d399" fontSize={11.5} fontWeight={900} letterSpacing="0.12em">
                  ACT II // IRONCORE ASSAULT (INTERVIEW CORE N10–N22)
                </text>

                <rect x={2345} y={50} width={605} height={875} rx={18} fill="rgba(244, 63, 94, 0.04)" stroke="rgba(244, 63, 94, 0.2)" />
                <text x={2372} y={78} fill="#fb7185" fontSize={11.5} fontWeight={900} letterSpacing="0.12em">
                  ACT III // ECLIPSE ENDGAME (N23–N29)
                </text>

                {includeVaultOnMap && (
                  <>
                    <rect x={2970} y={50} width={255} height={875} rx={18} fill="rgba(148, 163, 184, 0.04)" stroke="rgba(148, 163, 184, 0.22)" strokeDasharray="6 4" />
                    <text x={3097} y={78} textAnchor="middle" fill="#94a3b8" fontSize={11} fontWeight={900} letterSpacing="0.1em">
                      BLACK-VAULT (OPT)
                    </text>
                  </>
                )}
              </g>

              {/* Rotating GPU Radar Sweep Backdrop */}
              <g pointerEvents="none" opacity={0.34}>
                <circle cx={1490} cy={490} r={340} fill="none" stroke="rgba(56, 189, 248, 0.1)" />
                <circle cx={1490} cy={490} r={190} fill="none" stroke="rgba(56, 189, 248, 0.08)" strokeDasharray="4 6" />
                <g className="cr-radar-sweep">
                  <path d="M 1490 490 L 1490 150 A 340 340 0 0 1 1775 305 Z" fill="url(#crRadarSweepGrad)" />
                  <line x1={1490} y1={490} x2={1490} y2={150} stroke="rgba(56, 189, 248, 0.35)" strokeWidth={1.5} />
                </g>
              </g>

              {/* Prerequisite Supply Lines */}
              <g pointerEvents="none">
                {mapSectors.map((sec) =>
                  sec.prerequisites.map((preId) => {
                    const pre = sectorMap.get(preId);
                    if (!pre) return null;
                    if (!includeVaultOnMap && (pre.track === 'BLACK_VAULT' || sec.track === 'BLACK_VAULT')) return null;

                    const isIncoming = focusSectorId === sec.id;
                    const isOutgoing = focusSectorId === pre.id;
                    const highlighted = isIncoming || isOutgoing;
                    const dimByTrack = !visibleTrackMatches(sec) && !visibleTrackMatches(pre);
                    const pathD = buildSupplyPath(pre.mapX, pre.mapY, sec.mapX, sec.mapY);

                    return (
                      <g key={`${pre.id}->${sec.id}`} opacity={dimByTrack && !highlighted ? 0.14 : highlighted ? 1 : 0.42}>
                        <path
                          d={pathD}
                          fill="none"
                          stroke={isIncoming ? '#38bdf8' : isOutgoing ? '#f59e0b' : 'rgba(148, 163, 184, 0.42)'}
                          strokeWidth={highlighted ? 2.8 : 1.5}
                          className={highlighted ? 'cr-focus-beam' : undefined}
                        />
                      </g>
                    );
                  })
                )}
              </g>

              {/* Armored Hexagonal Tactical Nodes */}
              {mapSectors.map((sec) => {
                const isSelected = selectedSector?.id === sec.id;
                const isHovered = hoveredSectorId === sec.id;
                const isLocked = sec.status === 'locked';
                const isConquered = sec.status === 'conquered';
                const isSkipped = sec.status === 'skipped';
                const isUnbriefed = (sec.status === 'unlocked' || sec.status === 'recon') && !briefedSectors.has(sec.id);
                const trackDimmed = !visibleTrackMatches(sec) && !isSelected && !isHovered;

                const progressRadius = 44;
                const circumference = 2 * Math.PI * progressRadius;
                const ratio =
                  sec.playableMainTotal > 0
                    ? Math.min(1, sec.playableMainSolved / sec.playableMainTotal)
                    : isConquered || isSkipped
                    ? 1
                    : 0;
                const dashOffset = circumference * (1 - ratio);

                const [line1, line2] = splitAgentLabel(sec.agentName);
                const strokeTone = isConquered
                  ? '#22c55e'
                  : isSkipped
                  ? '#38bdf8'
                  : isLocked
                  ? '#475569'
                  : sec.themeColor;

                return (
                  <g
                    key={sec.id}
                    className="cr-hex-node"
                    transform={`translate(${sec.mapX}, ${sec.mapY})`}
                    opacity={trackDimmed ? 0.28 : isLocked && !isSelected ? 0.72 : 1}
                    onMouseEnter={() => setHoveredSectorId(sec.id)}
                    onMouseLeave={() => setHoveredSectorId((curr) => (curr === sec.id ? null : curr))}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (suppressNodeClickRef.current) return;
                      setSelectedSectorId(sec.id);
                      setBindSlotId('');
                      setAttachProblemId('');
                      setActiveOpsTab('primary');
                    }}
                  >
                    {/* Lock-On Target Reticle */}
                    {isSelected && (
                      <g className="cr-lockon-pulse" pointerEvents="none">
                        <circle cx={0} cy={0} r={53} fill="none" stroke={sec.themeColor} strokeWidth={1.6} strokeDasharray="8 6" />
                      </g>
                    )}

                    {/* Concentric Completion Progress Ring */}
                    <circle
                      cx={0}
                      cy={0}
                      r={progressRadius}
                      fill="none"
                      stroke="rgba(148, 163, 184, 0.16)"
                      strokeWidth={2.5}
                    />
                    {ratio > 0 && (
                      <circle
                        cx={0}
                        cy={0}
                        r={progressRadius}
                        fill="none"
                        stroke={strokeTone}
                        strokeWidth={2.8}
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={dashOffset}
                        transform="rotate(-90)"
                      />
                    )}

                    {/* Outer Armor Hex Shell */}
                    <polygon
                      points={hexPoints(0, 0, 38)}
                      fill={isSelected ? '#0f172a' : '#090e1a'}
                      stroke={strokeTone}
                      strokeWidth={isSelected ? 2.6 : 1.7}
                      filter={isSelected || isHovered ? 'url(#crHexGlow)' : undefined}
                    />

                    {/* Inner Recessed Armor Plate */}
                    <polygon
                      points={hexPoints(0, 0, 30)}
                      fill={isConquered ? 'rgba(34, 197, 94, 0.14)' : `${strokeTone}18`}
                      stroke={strokeTone}
                      strokeOpacity={0.42}
                      strokeWidth={1}
                    />

                    {/* Bespoke Tactical Role Emblem */}
                    <TacticalNodeEmblem sectorId={sec.id} color={strokeTone} isLocked={isLocked} />

                    {/* Code Callsign Chip above Top Vertex */}
                    <g transform="translate(0, -52)" pointerEvents="none">
                      <rect
                        x={-22}
                        y={-9}
                        width={44}
                        height={17}
                        rx={5}
                        fill="#0f172a"
                        stroke={strokeTone}
                        strokeWidth={1.1}
                      />
                      <text
                        x={0}
                        y={3.2}
                        textAnchor="middle"
                        fill={isLocked ? '#94a3b8' : '#f8fafc'}
                        fontSize={10}
                        fontWeight={900}
                        fontFamily="monospace"
                      >
                        {sec.code}
                      </text>
                    </g>

                    {/* Status Badge Corner */}
                    {isConquered ? (
                      <g transform="translate(27, -26)" pointerEvents="none">
                        <circle cx={0} cy={0} r={9} fill="#16a34a" stroke="#090e1a" strokeWidth={2} />
                        <path d="M-3.5 0 L-1 2.8 L4 -2.8" fill="none" stroke="#fff" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
                      </g>
                    ) : isLocked ? (
                      <g transform="translate(27, -26)" pointerEvents="none">
                        <circle cx={0} cy={0} r={8.5} fill="#334155" stroke="#090e1a" strokeWidth={2} />
                        <rect x={-3} y={-0.5} width={6} height={4.5} rx={1} fill="#cbd5e1" />
                        <path d="M-2 -0.5 V-2.2 A2 2 0 0 1 2 -2.2 V-0.5" fill="none" stroke="#cbd5e1" strokeWidth={1.3} />
                      </g>
                    ) : isUnbriefed ? (
                      <circle cx={27} cy={-26} r={6} fill="#f59e0b" stroke="#090e1a" strokeWidth={2} />
                    ) : null}

                    {/* Arsenal Gate Pill */}
                    {sec.arsenalRequiredCount > 0 && (
                      <g transform="translate(0, 39)" pointerEvents="none">
                        <rect
                          x={-25}
                          y={-7}
                          width={50}
                          height={14}
                          rx={4}
                          fill={sec.arsenalLocked ? '#78350f' : '#064e3b'}
                          stroke={sec.arsenalLocked ? '#f59e0b' : '#34d399'}
                          strokeWidth={1}
                        />
                        <text x={0} y={3} textAnchor="middle" fill="#fef3c7" fontSize={8.5} fontWeight={900} fontFamily="monospace">
                          ARS {Math.min(sec.userArsenalSolved, sec.arsenalRequiredCount)}/{sec.arsenalRequiredCount}
                        </text>
                      </g>
                    )}

                    {/* Clear 2-Line Division Label Below Bottom Vertex */}
                    <g transform={`translate(0, ${sec.arsenalRequiredCount > 0 ? 59 : 54})`} pointerEvents="none">
                      <text x={0} y={0} textAnchor="middle" fill={isSelected ? '#ffffff' : isLocked ? '#94a3b8' : '#e2e8f0'} fontSize={11.5} fontWeight={800}>
                        {line1}
                      </text>
                      {line2 && (
                        <text x={0} y={13} textAnchor="middle" fill={isSelected ? '#cbd5e1' : '#94a3b8'} fontSize={10.5} fontWeight={600}>
                          {line2}
                        </text>
                      )}
                    </g>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Floating Command Dock */}
        {selectedSector && (
          <div className="cr-command-dock">
            <button
              disabled={!prevSector}
              onClick={() => prevSector && selectAndCenterSector(prevSector.id)}
              style={{
                padding: '6px 10px',
                borderRadius: '999px',
                border: '1px solid var(--border-color)',
                background: 'var(--bg-primary)',
                color: prevSector ? 'var(--text-primary)' : 'var(--text-muted)',
                fontSize: '11.5px',
                fontWeight: 800,
                cursor: prevSector ? 'pointer' : 'not-allowed',
                opacity: prevSector ? 1 : 0.45,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              <ChevronLeft size={14} /> {prevSector ? prevSector.code : 'Start'}
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '0 6px' }}>
              <span
                className="cr-tabular"
                style={{
                  fontSize: '11px',
                  fontWeight: 900,
                  padding: '2px 7px',
                  borderRadius: '6px',
                  background: `${selectedSector.themeColor}22`,
                  color: selectedSector.themeColor,
                }}
              >
                {selectedSector.code}
              </span>
              <span style={{ fontSize: '12.5px', fontWeight: 800, color: 'var(--text-primary)' }}>
                {selectedSector.agentName}
              </span>
            </div>

            <button
              disabled={!nextSector}
              onClick={() => nextSector && selectAndCenterSector(nextSector.id)}
              style={{
                padding: '6px 10px',
                borderRadius: '999px',
                border: '1px solid var(--border-color)',
                background: 'var(--bg-primary)',
                color: nextSector ? 'var(--text-primary)' : 'var(--text-muted)',
                fontSize: '11.5px',
                fontWeight: 800,
                cursor: nextSector ? 'pointer' : 'not-allowed',
                opacity: nextSector ? 1 : 0.45,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              {nextSector ? nextSector.code : 'End'} <ChevronRight size={14} />
            </button>

            <button
              onClick={() => setCaseFileSector(selectedSector)}
              style={{
                padding: '6px 13px',
                borderRadius: '999px',
                border: 'none',
                background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                color: '#0f172a',
                fontSize: '11.5px',
                fontWeight: 900,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
              }}
            >
              <FileText size={13} />
              Open Case File
              {!briefedSectors.has(selectedSector.id) && (
                <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#0f172a' }} />
              )}
            </button>

            <button
              onClick={() => opsDeckRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
              style={{
                padding: '6px 11px',
                borderRadius: '999px',
                border: '1px solid rgba(56, 189, 248, 0.4)',
                background: 'rgba(56, 189, 248, 0.14)',
                color: '#38bdf8',
                fontSize: '11.5px',
                fontWeight: 800,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              Ops Deck <ArrowDown size={12} />
            </button>
          </div>
        )}
      </div>

      {/* ==================== 4. TABBED DIVISION OPERATIONS DECK ==================== */}
      {selectedSector && (
        <div ref={opsDeckRef} className="royale-card cr-panel-fade" style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {/* Selected Division Header Strip */}
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '5px' }}>
                <span className="cr-tabular" style={{ fontSize: '11.5px', fontWeight: 900, padding: '3px 9px', borderRadius: '6px', background: `${selectedSector.themeColor}22`, color: selectedSector.themeColor }}>
                  {selectedSector.code} // {selectedSector.agentRank.toUpperCase()}
                </span>
                <span
                  className="cr-pill"
                  style={{
                    background: statusBadgeMeta(selectedSector).bg,
                    color: statusBadgeMeta(selectedSector).color,
                    border: `1px solid ${statusBadgeMeta(selectedSector).border}`,
                  }}
                >
                  {statusBadgeMeta(selectedSector).label}
                </span>
                <span style={{ fontSize: '11px', fontWeight: 800, letterSpacing: '0.06em', color: 'var(--text-muted)' }}>
                  {selectedSector.codename}
                </span>
              </div>

              <h2 style={{ fontSize: '21px', fontWeight: 900, margin: 0, color: 'var(--text-primary)' }}>
                {selectedSector.agentName}{' '}
                <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-muted)' }}>
                  — {selectedSector.subtitle}
                </span>
              </h2>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '9px', flexWrap: 'wrap' }}>
              {selectedSector.isSkippable && selectedSector.status !== 'conquered' && (
                <button
                  disabled={togglingSkip}
                  onClick={() => void handleToggleSkip(selectedSector)}
                  style={{
                    padding: '8px 13px',
                    borderRadius: '9px',
                    border: '1px solid rgba(56, 189, 248, 0.45)',
                    background: selectedSector.isSkipped ? 'rgba(56, 189, 248, 0.2)' : 'var(--bg-primary)',
                    color: '#38bdf8',
                    fontSize: '12px',
                    fontWeight: 800,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  {selectedSector.isSkipped ? <RotateCcw size={13} /> : <Sparkles size={13} />}
                  {selectedSector.isSkipped ? 'Restore Bootcamp' : 'Fast-Forward Bypass'}
                </button>
              )}

              <button
                onClick={() => setCaseFileSector(selectedSector)}
                className="cr-dossier-card"
                style={{
                  padding: '8px 14px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  color: '#fbbf24',
                  fontSize: '12px',
                  fontWeight: 900,
                }}
              >
                <BookOpen size={14} />
                Agent Case File & Tactics
                {!briefedSectors.has(selectedSector.id) && (
                  <span className="cr-unread-beacon">UNREAD</span>
                )}
              </button>
            </div>
          </div>

          {/* Lock / Arsenal Gate Banners */}
          {selectedSector.status === 'locked' && (
            <div
              style={{
                padding: '12px 15px',
                borderRadius: '10px',
                border: '1px solid rgba(245, 158, 11, 0.42)',
                background: 'rgba(245, 158, 11, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '12.5px', color: '#fde68a' }}>
                <Shield size={17} color="#fbbf24" />
                <div>
                  {selectedSector.lockReason === 'arsenal' || selectedSector.lockReason === 'both' ? (
                    <>
                      <strong>Arsenal Readiness Checkpoint:</strong> Solve{' '}
                      <strong>{selectedSector.arsenalMissing} more Live-Fire drill(s)</strong> ({selectedSector.userArsenalSolved}/
                      {selectedSector.arsenalRequiredCount}) in the Arsenal Range — unlabelled drills mid-campaign keep your instincts sharp for live interviews!
                    </>
                  ) : (
                    <>
                      <strong>Prerequisite Clearance Needed:</strong> Conquer division(s){' '}
                      <strong>{selectedSector.prerequisites.join(', ')}</strong> first.
                    </>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '7px', flexWrap: 'wrap' }}>
                {selectedSector.prerequisites.map((pid) => {
                  const pSec = sectorMap.get(pid);
                  if (!pSec || pSec.status === 'conquered' || pSec.status === 'skipped') return null;
                  return (
                    <button
                      key={pid}
                      onClick={() => selectAndCenterSector(pid)}
                      style={{
                        padding: '6px 11px',
                        borderRadius: '8px',
                        border: '1px solid rgba(56, 189, 248, 0.45)',
                        background: 'rgba(56, 189, 248, 0.14)',
                        color: '#38bdf8',
                        fontSize: '11.5px',
                        fontWeight: 800,
                        cursor: 'pointer',
                      }}
                    >
                      Go to [{pSec.code}] {pSec.agentName} →
                    </button>
                  );
                })}
                {selectedSector.arsenalLocked && (
                  <button
                    onClick={() => selectAndCenterSector('ARSENAL')}
                    style={{
                      padding: '6px 12px',
                      borderRadius: '8px',
                      border: 'none',
                      background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                      color: '#0f172a',
                      fontSize: '11.5px',
                      fontWeight: 900,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                    }}
                  >
                    <Flame size={13} /> Enter Arsenal Range →
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Standalone Arsenal Tier Filter OR 4-Tab Operations Selector */}
          {selectedSector.isStandalone ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap', paddingBottom: '8px', borderBottom: '1px solid var(--border-color)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                <button
                  onClick={() => setArsenalTierFilter('ALL')}
                  style={{
                    padding: '5px 11px',
                    borderRadius: '999px',
                    border: `1px solid ${arsenalTierFilter === 'ALL' ? '#f59e0b' : 'var(--border-color)'}`,
                    background: arsenalTierFilter === 'ALL' ? 'rgba(245, 158, 11, 0.16)' : 'transparent',
                    color: arsenalTierFilter === 'ALL' ? '#fbbf24' : 'var(--text-muted)',
                    fontSize: '11px',
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  All Tiers ({selectedSector.missions.length})
                </button>
                {BATTLE_TIERS.map((bt) => (
                  <button
                    key={bt.name}
                    onClick={() => setArsenalTierFilter(bt.name)}
                    style={{
                      padding: '5px 10px',
                      borderRadius: '999px',
                      border: `1px solid ${arsenalTierFilter === bt.name ? bt.color : 'var(--border-color)'}`,
                      background: arsenalTierFilter === bt.name ? bt.bg : 'transparent',
                      color: arsenalTierFilter === bt.name ? bt.color : 'var(--text-muted)',
                      fontSize: '11px',
                      fontWeight: 800,
                      cursor: 'pointer',
                    }}
                  >
                    {bt.label}
                  </button>
                ))}
              </div>
              {isAdmin && (
                <button
                  onClick={() => setActiveOpsTab((t) => (t === 'hq' ? 'primary' : 'hq'))}
                  style={{
                    padding: '5px 11px',
                    borderRadius: '8px',
                    border: '1px solid rgba(56, 189, 248, 0.4)',
                    background: 'rgba(56, 189, 248, 0.12)',
                    color: '#38bdf8',
                    fontSize: '11.5px',
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  {activeOpsTab === 'hq' ? '← Back to Drills' : 'Command HQ / Bind'}
                </button>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px' }}>
              {(
                [
                  { id: 'primary', label: `Primary Ops (${categorizedMissions.primary.length})`, icon: Target, color: '#38bdf8' },
                  { id: 'joint_side', label: `Joint & Side Ops (${categorizedMissions.jointSide.length})`, icon: Link2, color: '#fbbf24' },
                  { id: 'boss', label: `Final Boss (${categorizedMissions.boss.length})`, icon: Skull, color: '#fb7185' },
                  { id: 'hq', label: 'Command HQ', icon: Shield, color: '#a78bfa' },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = activeOpsTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveOpsTab(tab.id)}
                    style={{
                      padding: '8px 14px',
                      borderRadius: '9px',
                      border: `1px solid ${active ? tab.color : 'var(--border-color)'}`,
                      background: active ? `${tab.color}1c` : 'var(--bg-primary)',
                      color: active ? tab.color : 'var(--text-secondary)',
                      fontSize: '12px',
                      fontWeight: 800,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    <Icon size={14} /> {tab.label}
                  </button>
                );
              })}
            </div>
          )}

          {/* Active Tab Content */}
          {activeOpsTab === 'hq' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '14px' }}>
                <div style={{ padding: '15px', borderRadius: '11px', border: '1px solid var(--border-color)', background: 'var(--bg-primary)' }}>
                  <div style={{ fontSize: '11px', fontWeight: 900, letterSpacing: '0.07em', color: '#38bdf8', marginBottom: '6px' }}>
                    CHAPTER TRANSMISSION BRIEF
                  </div>
                  <div style={{ fontSize: '13px', lineHeight: 1.6, color: 'var(--text-secondary)', marginBottom: '12px' }}>
                    {selectedSector.storyBrief}
                  </div>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    {selectedSector.topics.map((tp) => (
                      <span key={tp} className="cr-pill" style={{ background: 'rgba(148,163,184,0.12)', color: 'var(--text-secondary)' }}>
                        {tp}
                      </span>
                    ))}
                  </div>
                </div>

                <div style={{ padding: '15px', borderRadius: '11px', border: '1px solid var(--border-color)', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div style={{ fontSize: '11px', fontWeight: 900, letterSpacing: '0.07em', color: '#fbbf24' }}>
                    CROSS-DIVISION SYNERGY & CASE FILE
                  </div>
                  <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                    {selectedSector.caseFile?.roleSummary}
                  </div>
                  {selectedSector.unlocksCrossMissions.length > 0 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <div style={{ fontSize: '11px', fontWeight: 800, color: '#34d399' }}>
                        Clearing [{selectedSector.code}] unlocks Joint Operations in:
                      </div>
                      {selectedSector.unlocksCrossMissions.map((u) => (
                        <button
                          key={`${u.sectorId}-${u.codename}`}
                          onClick={() => selectAndCenterSector(u.sectorId)}
                          style={{
                            textAlign: 'left',
                            padding: '6px 10px',
                            borderRadius: '8px',
                            border: '1px solid rgba(52, 211, 153, 0.35)',
                            background: 'rgba(16, 185, 129, 0.1)',
                            color: '#34d399',
                            fontSize: '11.5px',
                            fontWeight: 700,
                            cursor: 'pointer',
                          }}
                        >
                          [{u.sectorCode}] {u.agentName} — {u.missionTitle} →
                        </button>
                      ))}
                    </div>
                  )}
                  <button
                    onClick={() => setCaseFileSector(selectedSector)}
                    style={{
                      marginTop: 'auto',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '1px solid rgba(245, 158, 11, 0.4)',
                      background: 'rgba(245, 158, 11, 0.14)',
                      color: '#fbbf24',
                      fontSize: '12px',
                      fontWeight: 800,
                      cursor: 'pointer',
                    }}
                  >
                    Open Full Case File Dossier
                  </button>
                </div>
              </div>

              {/* Admin / Owner Assignment Console */}
              {isAdmin && (
                <form
                  onSubmit={(e) => void handleAttachMission(e)}
                  style={{
                    padding: '16px',
                    borderRadius: '12px',
                    border: '1px solid rgba(56, 189, 248, 0.35)',
                    background: 'rgba(15, 23, 42, 0.45)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#38bdf8', fontSize: '12px', fontWeight: 900, letterSpacing: '0.07em' }}>
                    <Unlock size={14} /> ADMIN STUDIO // BIND OR ATTACH MISSION TO [{selectedSector.code}]
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '10px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '4px' }}>
                        Target Planned Slot (Optional)
                      </label>
                      <select
                        value={bindSlotId}
                        onChange={(e) => setBindSlotId(e.target.value)}
                        style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-primary)', fontSize: '12px' }}
                      >
                        <option value="">-- Create New Operation Card --</option>
                        {unplannedSlots.map((slot) => (
                          <option key={slot.id} value={slot.id}>
                            [{slot.codename}] {slot.problemTitle}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '4px' }}>
                        Platform Problem
                      </label>
                      <select
                        value={attachProblemId}
                        onChange={(e) => setAttachProblemId(e.target.value)}
                        required
                        style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-primary)', fontSize: '12px' }}
                      >
                        <option value="">-- Select Problem --</option>
                        {availableProblemsToAttach.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.title} ({p.difficulty})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '4px' }}>
                        Operation Type & XP
                      </label>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <select
                          value={attachType}
                          onChange={(e) => setAttachType(e.target.value as CampaignMissionType)}
                          style={{ flex: 1, padding: '8px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-primary)', fontSize: '12px' }}
                        >
                          <option value="main">Primary Op</option>
                          <option value="side_quest">Side / Recon Op</option>
                          <option value="boss">Final Boss</option>
                        </select>
                        <input
                          type="number"
                          value={attachXp}
                          onChange={(e) => setAttachXp(Number(e.target.value))}
                          min={25}
                          max={600}
                          style={{ width: '74px', padding: '8px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-primary)', fontSize: '12px' }}
                        />
                      </div>
                    </div>
                  </div>

                  {!bindSlotId && (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '10px' }}>
                      <input
                        value={attachCodename}
                        onChange={(e) => setAttachCodename(e.target.value)}
                        placeholder="Optional Codename (e.g. CH04-OP04)"
                        style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-primary)', fontSize: '12px' }}
                      />
                      <input
                        value={attachStoryHook}
                        onChange={(e) => setAttachStoryHook(e.target.value)}
                        placeholder="Narrative Story Hook connecting to Operation IronHorizon..."
                        style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-primary)', fontSize: '12px' }}
                      />
                    </div>
                  )}

                  <div>
                    <button
                      type="submit"
                      disabled={attaching || !attachProblemId}
                      style={{
                        padding: '8px 16px',
                        borderRadius: '8px',
                        border: 'none',
                        background: 'linear-gradient(135deg, #0ea5e9, #2563eb)',
                        color: '#fff',
                        fontSize: '12px',
                        fontWeight: 800,
                        cursor: attaching || !attachProblemId ? 'not-allowed' : 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                      }}
                    >
                      <Plus size={14} /> {attaching ? 'Assigning...' : bindSlotId ? 'Bind Problem to Slot' : 'Attach New Operation'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          ) : (
            (() => {
              const activeList =
                activeOpsTab === 'primary'
                  ? categorizedMissions.primary
                  : activeOpsTab === 'joint_side'
                  ? categorizedMissions.jointSide
                  : categorizedMissions.boss;

              if (activeList.length === 0) {
                return (
                  <div style={{ padding: '26px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
                    No missions registered in this division tab yet.
                  </div>
                );
              }
              return (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '12px' }}>
                  {activeList.map(renderMissionCard)}
                </div>
              );
            })()
          )}
        </div>
      )}

      {/* ==================== MODALS ==================== */}
      <NodeLocatorModal
        isOpen={locatorOpen}
        sectors={orderedSectors}
        selectedSectorId={selectedSector?.id || null}
        recommendedSectorId={recommendedSectorId}
        onSelectSector={(id) => selectAndCenterSector(id)}
        onOpenCaseFile={(id) => {
          const sec = sectorMap.get(id);
          if (sec) setCaseFileSector(sec);
        }}
        onClose={() => setLocatorOpen(false)}
      />

      <AgentCaseFileModal
        sector={caseFileSector}
        pendingMission={
          pendingDeployMission
            ? { title: pendingDeployMission.problemTitle, codename: pendingDeployMission.codename }
            : null
        }
        nextPlayableMission={
          caseFileNextPlayable
            ? { title: caseFileNextPlayable.problemTitle, codename: caseFileNextPlayable.codename }
            : null
        }
        onConfirmDeploy={
          pendingDeployMission
            ? () => {
                const missionToLaunch = pendingDeployMission;
                if (caseFileSector) markSectorBriefed(caseFileSector.id);
                setPendingDeployMission(null);
                setCaseFileSector(null);
                void launchMissionDirectly(missionToLaunch);
              }
            : undefined
        }
        onLaunchNextMission={
          !pendingDeployMission && caseFileNextPlayable
            ? () => {
                if (caseFileSector) markSectorBriefed(caseFileSector.id);
                setCaseFileSector(null);
                void launchMissionDirectly(caseFileNextPlayable);
              }
            : undefined
        }
        onJumpToSector={(id) => {
          setCaseFileSector(null);
          selectAndCenterSector(id);
        }}
        onClose={() => {
          if (caseFileSector) markSectorBriefed(caseFileSector.id);
          setPendingDeployMission(null);
          setCaseFileSector(null);
        }}
      />
    </div>
  );
};

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUp,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Compass,
  EyeOff,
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
import { EmptyState } from './ui/EmptyState';
import { InlineNotice } from './ui/InlineNotice';
import { Skeleton, SkeletonTableRows } from './ui/Skeleton';
import { NodeLocatorModal } from './warfare/NodeLocatorModal';
import { TacticalMapCanvas, TrackTab } from './warfare/TacticalMapCanvas';

interface WarfareCampaignProps {
  onSelectProblem: (problem: Problem, sectorId?: string) => void;
  initialSectorId?: string | null;
  onActiveSectorChange?: (sectorId: string | null) => void;
}

function speakerTone(speaker: string): { color: string; bg: string; border: string } {
  const key = speaker.toUpperCase();
  if (key.includes('VANCE')) {
    return { color: 'var(--accent-amber)', bg: 'var(--accent-amber-bg)', border: 'var(--accent-amber-border)' };
  }
  if (key.includes('ARIA')) {
    return { color: 'var(--accent-cyan)', bg: 'rgba(6, 182, 212, 0.1)', border: 'rgba(6, 182, 212, 0.28)' };
  }
  if (key.includes('KNOX')) {
    return { color: 'var(--verdict-ac)', bg: 'var(--verdict-ac-bg)', border: 'var(--verdict-ac-border)' };
  }
  if (key.includes('ECLIPSE') || key.includes('KANE')) {
    return { color: 'var(--verdict-wa)', bg: 'var(--verdict-wa-bg)', border: 'var(--verdict-wa-border)' };
  }
  return { color: 'var(--accent-purple)', bg: 'var(--accent-purple-bg)', border: 'var(--accent-purple-border)' };
}

function renderDialogueLine(line: string, keyPrefix: string) {
  const trimmed = line.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
    return (
      <div key={keyPrefix} className="cr-script-slug">
        {trimmed}
      </div>
    );
  }
  const match = trimmed.match(/^([A-Z0-9.\s[\]-]{2,32}):\s*(.+)$/);
  if (match) {
    const [, rawSpeaker, dialogue] = match;
    const tone = speakerTone(rawSpeaker);
    return (
      <div key={keyPrefix} className="cr-script-line">
        <span
          className="cr-speaker-tag"
          style={{ color: tone.color, background: tone.bg, border: `1px solid ${tone.border}` }}
        >
          {rawSpeaker.trim()}
        </span>
        <span style={{ color: 'var(--text-primary)' }}>{dialogue}</span>
      </div>
    );
  }
  return (
    <div key={keyPrefix} style={{ fontSize: '12.5px', lineHeight: 1.5, color: 'var(--text-secondary)' }}>
      {trimmed}
    </div>
  );
}

const TRACK_TABS: Array<{ id: TrackTab; label: string; jumpX: number; color: string }> = [
  { id: 'INTERVIEW', label: 'Interview Front', jumpX: 345, color: '#38bdf8' },
  { id: 'ACT1', label: 'Act I: Breach (N01–N09)', jumpX: 660, color: '#60a5fa' },
  { id: 'ACT2', label: 'Act II: IronCore (N10–N22)', jumpX: 1620, color: '#34d399' },
  { id: 'ACT3', label: 'Act III: Black-Ops (N23–N29)', jumpX: 2560, color: '#f43f5e' },
  { id: 'BLACK_VAULT', label: 'Black-Vault (Optional)', jumpX: 3050, color: '#94a3b8' },
  { id: 'ARSENAL', label: 'Arsenal Range', jumpX: 140, color: '#f59e0b' },
];

export const WarfareCampaign: React.FC<WarfareCampaignProps> = ({
  onSelectProblem,
  initialSectorId = null,
  onActiveSectorChange,
}) => {
  const { currentUser, problems, refreshProblems } = useCodeRoyale();
  const [campaign, setCampaign] = useState<CampaignResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedSectorId, setSelectedSectorId] = useState<string>(initialSectorId || 'N01');
  const [activeTrack, setActiveTrack] = useState<TrackTab>('INTERVIEW');
  const [showBlackVault, setShowBlackVault] = useState(false);
  const [mapZoomPct, setMapZoomPct] = useState<number>(100);
  const [showMissionTags, setShowMissionTags] = useState(false);
  const [showStoryRibbon, setShowStoryRibbon] = useState(false);
  const [showAdminAssign, setShowAdminAssign] = useState(false);
  const [locatorOpen, setLocatorOpen] = useState(false);
  const [caseFileSector, setCaseFileSector] = useState<CampaignSector | null>(null);
  const [pendingDeployMission, setPendingDeployMission] = useState<CampaignMission | null>(null);
  const [togglingSkip, setTogglingSkip] = useState(false);

  const mapTopRef = useRef<HTMLDivElement | null>(null);
  const mapViewportRef = useRef<HTMLDivElement | null>(null);
  const opsPanelRef = useRef<HTMLDivElement | null>(null);
  const initialScrolledRef = useRef(false);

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

  const selectAndRevealDivision = useCallback(
    (sectorId: string, scrollToOps = true) => {
      const sec = sectorMap.get(sectorId);
      setSelectedSectorId(sectorId);
      setBindSlotId('');
      setAttachProblemId('');
      setShowAdminAssign(false);
      if (sec?.track === 'BLACK_VAULT') setShowBlackVault(true);
      onActiveSectorChange?.(sectorId);
      if (sec) {
        window.setTimeout(() => scrollMapToX(sec.mapX, 'smooth'), 20);
      }
      if (scrollToOps) {
        window.setTimeout(() => {
          opsPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 65);
      }
    },
    [sectorMap, onActiveSectorChange, scrollMapToX]
  );

  const scrollBackToMap = useCallback(() => {
    mapTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    const sec = sectorMap.get(selectedSectorId);
    if (sec) {
      window.setTimeout(() => scrollMapToX(sec.mapX, 'smooth'), 40);
    }
  }, [sectorMap, selectedSectorId, scrollMapToX]);

  // If returning from a mission workspace, scroll cleanly down to that division's Operations List
  useEffect(() => {
    if (!initialSectorId || !campaign || initialScrolledRef.current) return;
    initialScrolledRef.current = true;
    const sec = campaign.sectors.find((s) => s.id === initialSectorId);
    if (sec) {
      window.setTimeout(() => {
        scrollMapToX(sec.mapX, 'auto');
        opsPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 90);
    }
  }, [initialSectorId, campaign, scrollMapToX]);

  const handleTrackChange = (track: TrackTab) => {
    setActiveTrack(track);
    if (track === 'BLACK_VAULT') setShowBlackVault(true);
    if (track === 'ARSENAL') {
      selectAndRevealDivision('ARSENAL', true);
      return;
    }
    const meta = TRACK_TABS.find((t) => t.id === track);
    if (meta) window.setTimeout(() => scrollMapToX(meta.jumpX, 'smooth'), 20);
  };

  const handleFitZoom = () => {
    const vp = mapViewportRef.current;
    if (!vp) return;
    const fitPct = Math.max(55, Math.min(100, Math.floor(((vp.clientWidth - 20) / mapWidth) * 100)));
    setMapZoomPct(fitPct);
    vp.scrollTo({ left: 0, behavior: 'smooth' });
  };

  const handleCanvasSelectSector = useCallback(
    (sectorId: string) => {
      selectAndRevealDivision(sectorId, true);
    },
    [selectAndRevealDivision]
  );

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
      onSelectProblem({ ...local, title: mission.problemTitle || local.title }, mission.sectorId);
      return;
    }
    try {
      const res = await api.getProblem(mission.problemId);
      await refreshProblems();
      onSelectProblem(
        { ...res.problem, title: mission.problemTitle || res.problem.title },
        mission.sectorId
      );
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
        return { label: 'BYPASSED', color: 'var(--accent-cyan)', bg: 'rgba(6, 182, 212, 0.1)', border: 'rgba(6, 182, 212, 0.3)' };
      case 'recon':
        return { label: 'RECON CLEAR', color: 'var(--accent-cyan)', bg: 'rgba(6, 182, 212, 0.1)', border: 'rgba(6, 182, 212, 0.3)' };
      case 'unlocked':
        return {
          label: sec.isStandalone ? 'LIVE-FIRE' : 'ACTIVE FRONT',
          color: 'var(--accent-amber)',
          bg: 'var(--accent-amber-bg)',
          border: 'var(--accent-amber-border)',
        };
      default:
        return { label: 'LOCKED', color: 'var(--text-muted)', bg: 'var(--bg-tertiary)', border: 'var(--border-subtle)' };
    }
  };

  if (loading && !campaign) {
    return (
      <div className="cr-container-wide" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div className="cr-surface" style={{ padding: '16px 18px', display: 'flex', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <Skeleton width={230} height={20} />
            <Skeleton width={310} height={12} />
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <Skeleton width={116} height={32} borderRadius={8} />
            <Skeleton width={128} height={32} borderRadius={8} />
          </div>
        </div>
        <div className="cr-surface" style={{ padding: '16px', height: '320px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Skeleton width="92%" height="84%" borderRadius={10} />
        </div>
        <SkeletonTableRows rows={5} cols={4} />
      </div>
    );
  }

  const xpProgressPct = summary
    ? summary.nextRankXp
      ? Math.min(100, Math.round((summary.totalXp / summary.nextRankXp) * 100))
      : 100
    : 0;

  const renderMissionRow = (
    mission: CampaignMission,
    displayIndex: number,
    variant: 'primary' | 'joint' | 'boss'
  ) => {
    const isBoss = mission.missionType === 'boss' || mission.isBossHidden;
    const bossAdminOverride = Boolean(mission.isBossHiddenForPlayers && isAdmin);
    const hiddenLocked = mission.isRedacted;
    const isSolved = mission.status === 'solved';
    const isAttempted = mission.status === 'attempted';
    const isPlayable = mission.isPlayable && !mission.missionLocked && !hiddenLocked;
    const tierMeta = getBattleTier(mission.problemRating);
    const isJoint = mission.requiredSectors.length > 0;

    const isSideRecon = !isBoss && !isJoint && mission.missionType === 'side_quest';

    const rowClass = `cr-ops-row ${
      isSolved
        ? 'is-solved'
        : variant === 'boss'
        ? 'is-boss'
        : variant === 'joint'
        ? 'is-joint'
        : 'is-primary'
    }`;

    return (
      <div
        key={mission.id}
        className={rowClass}
        style={{ opacity: hiddenLocked ? 0.78 : 1 }}
      >
        {/* Left: Tactical Marker (No numeric bulletin on Final Boss) + Core Mission Brief */}
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', flex: 1, minWidth: 0 }}>
          {isBoss ? (
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '9px',
                flexShrink: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: isSolved ? 'var(--verdict-ac-bg)' : 'var(--verdict-wa-bg)',
                border: `1px solid ${isSolved ? 'var(--verdict-ac-border)' : 'var(--verdict-wa-border)'}`,
                color: isSolved ? 'var(--verdict-ac)' : 'var(--verdict-wa)',
              }}
            >
              {isSolved ? <CheckCircle2 size={17} /> : hiddenLocked ? <EyeOff size={16} /> : <Skull size={17} />}
            </div>
          ) : (
            <div
              className="cr-tabular"
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                flexShrink: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '11.5px',
                fontWeight: 700,
                background: isSolved
                  ? 'var(--verdict-ac-bg)'
                  : isJoint
                  ? 'var(--accent-amber-bg)'
                  : isSideRecon
                  ? 'var(--accent-purple-bg)'
                  : 'var(--bg-tertiary)',
                border: `1px solid ${
                  isSolved
                    ? 'var(--verdict-ac-border)'
                    : isJoint
                    ? 'var(--accent-amber-border)'
                    : isSideRecon
                    ? 'var(--accent-purple-border)'
                    : 'var(--border-subtle)'
                }`,
                color: isSolved
                  ? 'var(--verdict-ac)'
                  : isJoint
                  ? 'var(--accent-amber)'
                  : isSideRecon
                  ? 'var(--accent-purple)'
                  : mission.missionLocked
                  ? 'var(--text-muted)'
                  : 'var(--text-primary)',
              }}
            >
              {isSolved ? (
                <CheckCircle2 size={15} />
              ) : mission.missionLocked ? (
                <Lock size={13} />
              ) : isJoint ? (
                <Link2 size={14} />
              ) : isSideRecon ? (
                <Compass size={14} />
              ) : (
                String(displayIndex).padStart(2, '0')
              )}
            </div>
          )}

          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {/* Clean Tactical Meta Strip (No cluttered bulletins on Final Boss) */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '7px', flexWrap: 'wrap' }}>
              {isBoss ? (
                <span
                  className="cr-pill"
                  style={{
                    background: 'var(--verdict-wa-bg)',
                    color: 'var(--verdict-wa)',
                    border: '1px solid var(--verdict-wa-border)',
                    fontSize: '10px',
                    padding: '1px 7px',
                    letterSpacing: '0.07em',
                  }}
                >
                  FINAL BOSS
                </span>
              ) : isJoint ? (
                <span
                  className="cr-pill"
                  style={{
                    background: 'var(--accent-amber-bg)',
                    color: 'var(--accent-amber)',
                    border: '1px solid var(--accent-amber-border)',
                    fontSize: '10px',
                    padding: '1px 7px',
                  }}
                >
                  JOINT OP
                </span>
              ) : isSideRecon ? (
                <span
                  className="cr-pill"
                  style={{
                    background: 'var(--accent-purple-bg)',
                    color: 'var(--accent-purple)',
                    border: '1px solid var(--accent-purple-border)',
                    fontSize: '10px',
                    padding: '1px 7px',
                  }}
                >
                  RECON
                </span>
              ) : null}

              {!isBoss && (
                <span className="cr-tabular" style={{ fontSize: '10.5px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.03em' }}>
                  {mission.codename}
                </span>
              )}
              {bossAdminOverride && (
                <span className="cr-pill" style={{ background: 'var(--verdict-wa-bg)', color: 'var(--verdict-wa)', border: '1px solid var(--verdict-wa-border)' }}>
                  ADMIN OVERRIDE
                </span>
              )}
              {isAttempted && !isSolved && (
                <span className="cr-pill" style={{ background: 'var(--accent-amber-bg)', color: 'var(--accent-amber)', border: '1px solid var(--accent-amber-border)' }}>
                  ATTEMPTED
                </span>
              )}
            </div>

            {/* Problem Title */}
            <div>
              {isPlayable ? (
                <button
                  type="button"
                  onClick={() => void handleDeployMission(mission)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    padding: 0,
                    margin: 0,
                    textAlign: 'left',
                    fontSize: '14px',
                    fontWeight: 700,
                    color: 'var(--text-primary)',
                    cursor: 'pointer',
                  }}
                >
                  {mission.problemTitle}
                </button>
              ) : (
                <span style={{ fontSize: '14px', fontWeight: 700, color: hiddenLocked ? 'var(--verdict-wa)' : 'var(--text-primary)' }}>
                  {hiddenLocked ? 'CLASSIFIED CITADEL OBJECTIVE' : mission.problemTitle}
                </span>
              )}
            </div>

            {/* Live Field Radio Hook */}
            {hiddenLocked ? (
              <div style={{ fontSize: '12px', lineHeight: 1.45, color: 'var(--text-secondary)' }}>
                Clear every Primary Operation in this division to decrypt Final Boss telemetry.
              </div>
            ) : (
              (() => {
                const match = mission.storyHook.trim().match(/^([A-Z0-9.\s[\]-]{2,32}):\s*(.+)$/);
                if (match) {
                  const [, rawSpk, body] = match;
                  const tone = speakerTone(rawSpk);
                  return (
                    <div className="cr-hook-line">
                      <span
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: '10px',
                          fontWeight: 700,
                          color: tone.color,
                          letterSpacing: '0.04em',
                          flexShrink: 0,
                        }}
                      >
                        {rawSpk.trim()}:
                      </span>
                      <span style={{ color: 'var(--text-secondary)' }}>{body}</span>
                    </div>
                  );
                }
                return (
                  <div style={{ fontSize: '12px', lineHeight: 1.45, color: 'var(--text-secondary)' }}>
                    {mission.storyHook}
                  </div>
                );
              })()
            )}

            {/* Joint Clearance Chips & Optional Concept Tags */}
            {((mission.missingAgents.length > 0 && !hiddenLocked) ||
              (showMissionTags && !hiddenLocked && mission.tags.length > 0)) && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', marginTop: '3px' }}>
                {mission.missingAgents.map((gate) => (
                  <button
                    key={gate.sectorId}
                    type="button"
                    onClick={() => selectAndRevealDivision(gate.sectorId, true)}
                    className="cr-pill"
                    style={{
                      border: '1px solid var(--accent-amber-border)',
                      background: 'var(--accent-amber-bg)',
                      color: 'var(--accent-amber)',
                      cursor: 'pointer',
                    }}
                  >
                    <Link2 size={11} /> Needs [{gate.code}] {gate.agentName} →
                  </button>
                ))}
                {showMissionTags &&
                  mission.tags.map((t) => (
                    <span
                      key={t}
                      className="cr-pill"
                      style={{
                        background: 'var(--bg-tertiary)',
                        border: '1px solid var(--border-subtle)',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {t}
                    </span>
                  ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Telemetry Pills + Action Controls */}
        <div className="cr-ops-row-right">
          <div className="cr-ops-row-meta">
            {mission.complexityConstraint && !hiddenLocked && (
              <span
                className="cr-tabular"
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '11px',
                  padding: '2px 7px',
                  borderRadius: '6px',
                  background: 'var(--bg-tertiary)',
                  border: '1px solid var(--border-subtle)',
                  color: 'var(--accent-cyan)',
                  fontWeight: 600,
                }}
              >
                {mission.complexityConstraint}
              </span>
            )}
            {mission.problemRating && !hiddenLocked && (
              <span
                className="cr-pill cr-tabular"
                style={{
                  background: tierMeta.bg,
                  color: tierMeta.color,
                  border: `1px solid ${tierMeta.border}`,
                }}
              >
                {tierMeta.label} {mission.problemRating}
              </span>
            )}
            <span
              className="cr-tabular"
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '11.5px',
                fontWeight: 700,
                color: 'var(--accent-amber)',
              }}
            >
              +{mission.xpReward} XP
            </span>
          </div>

          <div className="cr-ops-row-actions">
            {isAdmin && (
              <button
                type="button"
                onClick={() => void handleRemoveMission(mission.sectorId, mission.id)}
                title="Remove/clear mission from slot"
                aria-label="Remove mission"
                className="btn-danger"
                style={{ padding: '6px 8px' }}
              >
                <Trash2 size={13} />
              </button>
            )}

            {isPlayable ? (
              <button
                type="button"
                onClick={() => void handleDeployMission(mission)}
                className={isSolved ? 'btn-success' : isBoss ? 'btn-danger' : 'btn-primary'}
                style={{ minWidth: '112px', fontSize: '12px', padding: '6px 12px' }}
              >
                <Play size={12} />
                {isSolved ? 'Replay ✓' : isBoss ? 'Engage Boss' : 'Deploy →'}
              </button>
            ) : !mission.isPlayable && isAdmin ? (
              <button
                type="button"
                onClick={() => {
                  setBindSlotId(mission.id);
                  setShowAdminAssign(true);
                }}
                className="btn-secondary"
                style={{ fontSize: '12px', padding: '6px 11px' }}
              >
                Bind Slot
              </button>
            ) : (
              <span
                className="cr-pill"
                style={{
                  minWidth: '92px',
                  justifyContent: 'center',
                  padding: '5px 10px',
                  background: hiddenLocked ? 'var(--verdict-wa-bg)' : 'var(--bg-tertiary)',
                  border: `1px solid ${hiddenLocked ? 'var(--verdict-wa-border)' : 'var(--border-subtle)'}`,
                  color: hiddenLocked ? 'var(--verdict-wa)' : 'var(--text-muted)',
                }}
              >
                {hiddenLocked ? 'CLASSIFIED' : 'LOCKED'}
              </span>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="cr-container-wide" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      {/* ==================== 1. SLIM COMMAND HEADER ==================== */}
      <div
        className="cr-surface cr-panel-fade"
        style={{
          padding: '14px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', minWidth: 0 }}>
          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '9px',
              background: 'var(--accent-amber-bg)',
              border: '1px solid var(--accent-amber-border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Swords size={18} color="var(--accent-amber)" />
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <h1 style={{ fontSize: '17px', fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--text-primary)', margin: 0 }}>
                OPERATION IRONHORIZON
              </h1>
              {summary && (
                <span
                  className="cr-pill"
                  style={{
                    background: 'var(--accent-amber-bg)',
                    color: 'var(--accent-amber)',
                    border: '1px solid var(--accent-amber-border)',
                  }}
                >
                  {summary.rankTitle}
                </span>
              )}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '4px', flexWrap: 'wrap' }}>
              {summary && (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <div style={{ width: '84px', height: '5px', borderRadius: '999px', background: 'var(--bg-elevated)', overflow: 'hidden' }}>
                      <div className="cr-xp-bar-fill" style={{ width: `${xpProgressPct}%`, height: '100%', background: 'var(--accent-amber)' }} />
                    </div>
                    <span className="cr-tabular" style={{ fontFamily: 'var(--font-mono)', fontSize: '11.5px', fontWeight: 700, color: 'var(--text-primary)' }}>
                      {summary.totalXp} XP
                    </span>
                  </div>
                  <span className="cr-tabular" style={{ fontSize: '11.5px', fontWeight: 500, color: 'var(--text-secondary)' }}>
                    Interview Front: <strong style={{ color: 'var(--text-primary)' }}>{summary.conqueredSectors}/{summary.totalSectors}</strong>
                  </span>
                  <span className="cr-tabular" style={{ fontSize: '11.5px', fontWeight: 600, color: 'var(--accent-amber)' }}>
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
            type="button"
            onClick={() => setLocatorOpen(true)}
            className="btn-secondary"
            style={{ fontSize: '12px', padding: '6px 12px' }}
          >
            <Compass size={14} color="var(--accent-amber)" />
            Locate Node
            <span
              className="cr-tabular cr-kbd-desktop-only"
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '10px',
                padding: '1px 5px',
                borderRadius: '4px',
                background: 'var(--bg-primary)',
                border: '1px solid var(--border-subtle)',
                color: 'var(--text-muted)',
              }}
            >
              Ctrl+K
            </span>
          </button>

          <button
            type="button"
            onClick={() => setShowStoryRibbon((v) => !v)}
            className="btn-secondary"
            style={{
              fontSize: '12px',
              padding: '6px 12px',
              borderColor: showStoryRibbon ? 'var(--accent-amber-border)' : 'var(--border-medium)',
              color: showStoryRibbon ? 'var(--accent-amber)' : 'var(--text-primary)',
            }}
          >
            <Radio size={14} />
            Story Transmission
            {showStoryRibbon ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          </button>

          <button
            type="button"
            onClick={() => setShowBlackVault((v) => !v)}
            className="btn-secondary"
            style={{ fontSize: '12px', padding: '6px 11px' }}
          >
            {includeVaultOnMap ? 'Hide Black-Vault' : '+ Black-Vault (Opt)'}
          </button>
        </div>
      </div>

      {/* Collapsible Story Transmission SITREP */}
      {showStoryRibbon && (
        <div className="cr-story-ribbon cr-panel-fade" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.07em', color: 'var(--accent-amber)' }}>
                ENCRYPTED COMMS : TASK FORCE IRONHORIZON
              </span>
              <span className="cr-pill" style={{ background: 'var(--verdict-wa-bg)', color: 'var(--verdict-wa)', border: '1px solid var(--verdict-wa-border)' }}>
                HOSTILE: VIKTOR KANE · OBSIDIAN ECLIPSE
              </span>
            </div>
            <span className="cr-tabular" style={{ fontSize: '10.5px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.04em' }}>
              SQUAD: CPT. VANCE · LT. ARIA · SGT. KNOX · GHOST-7
            </span>
          </div>

          {/* 3-Act Operational Campaign Strip */}
          <div className="cr-grid-3">
            {[
              {
                act: 'ACT I : BORDER BREACH',
                color: 'var(--accent-blue)',
                summary:
                  "Reboot darkened Outpost Zero, smash through Viktor Kane's Northern Border Wall, clear Bunker One and the flooded Red Dam, splice the tunnel cables, and crack the Outer Firewall guarding IronCore.",
                ids: ['N01', 'N02', 'N03', 'N04', 'N05', 'N06', 'N07', 'N08', 'N09'],
              },
              {
                act: 'ACT II : OPERATION IRONCORE',
                color: 'var(--verdict-ac)',
                summary:
                  "Rappel deep inside Kane's underground IronCore missile complex, break rotated blast locks and server trees, pull trapped Bravo Squad out of the flooded tunnels, and shatter the central command vault.",
                ids: ['N10', 'N11', 'N12', 'N13', 'N14', 'N15', 'N16', 'N17', 'N18', 'N19', 'N20', 'N21', 'N22'],
              },
              {
                act: 'ACT III : CITADEL ZERO',
                color: 'var(--verdict-wa)',
                summary:
                  "Storm the blizzard-lashed peak of Citadel Zero, patch hijacked missile firmware, outsmart Kane's counterfeit broadcasts, shatter the Mass Prime Shield Array, and pull the launch abort switch.",
                ids: ['N23', 'N24', 'N25', 'N26', 'N27', 'N28', 'N29'],
              },
            ].map((stage) => {
              const cleared = stage.ids.filter((id) => sectorMap.get(id)?.status === 'conquered').length;
              return (
                <div
                  key={stage.act}
                  style={{
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: '1px solid var(--border-subtle)',
                    borderTop: `2px solid ${stage.color}`,
                    background: 'var(--bg-primary)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
                    <span style={{ fontSize: '10.5px', fontWeight: 700, color: stage.color, letterSpacing: '0.05em' }}>
                      {stage.act}
                    </span>
                    <span className="cr-tabular" style={{ fontFamily: 'var(--font-mono)', fontSize: '10.5px', fontWeight: 600, color: 'var(--text-muted)' }}>
                      {cleared}/{stage.ids.length}
                    </span>
                  </div>
                  <div style={{ fontSize: '12px', lineHeight: 1.45, color: 'var(--text-secondary)' }}>
                    {stage.summary}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Live Opening Intercept */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', paddingTop: '8px', borderTop: '1px solid var(--border-subtle)' }}>
            {renderDialogueLine('[FORWARD COMMAND : EASTERN DEFENSE GRID]', 'ribbon-0')}
            {renderDialogueLine('CPT. VANCE: "Former defense chief Viktor Kane just turned our own security grid against us under Obsidian Eclipse. Three border outposts went dark in seconds, Bravo Squad is cut off behind the wall, and his missile clock at Citadel Zero is already ticking."', 'ribbon-1')}
            {renderDialogueLine('LT. ARIA: "Every division between here and the mountain peak runs a different digital lock. Crack each sector in order and we can trace Kane straight from the border wall down into IronCore and up to the launch deck."', 'ribbon-2')}
            {renderDialogueLine('SGT. KNOX: "Don\'t rely on chapter labels alone, Ghost-7. Drop into Hangar Delta\'s Live-Fire Range between acts—solving unmarked emergencies under pressure keeps your reflexes sharp when Kane throws curveballs."', 'ribbon-3')}
            {renderDialogueLine('VIKTOR KANE [INTERCEPT]: "Task Force IronHorizon... so Vance finally brought Ghost-7 out of the shadows. Twenty-nine fortified zones stand between your little squad and my launch console. Come break them—if you can."', 'ribbon-4')}
          </div>
        </div>
      )}

      {error && (
        <InlineNotice variant="error" onDismiss={() => setError(null)}>
          {error}
        </InlineNotice>
      )}

      {/* ==================== ALWAYS-VISIBLE TACTICAL MAP ==================== */}
      <div ref={mapTopRef} style={{ display: 'flex', flexDirection: 'column', gap: '10px', scrollMarginTop: '68px' }}>
        {/* UNIFIED TRACK & ZOOM STRIP */}
        <div
          className="cr-surface"
          style={{
            padding: '8px 12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            flexWrap: 'wrap',
          }}
        >
          <div className="cr-track-strip">
            {TRACK_TABS.map((t) => {
              const active = activeTrack === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => handleTrackChange(t.id)}
                  style={{
                    padding: '5px 10px',
                    borderRadius: '7px',
                    border: `1px solid ${active ? 'var(--accent-amber-border)' : 'var(--border-subtle)'}`,
                    background: active ? 'var(--accent-amber-bg)' : 'var(--bg-primary)',
                    color: active ? 'var(--accent-amber)' : 'var(--text-secondary)',
                    fontSize: '12px',
                    fontWeight: active ? 600 : 500,
                    cursor: 'pointer',
                    transition: 'border-color var(--ease-fast), background-color var(--ease-fast), color var(--ease-fast)',
                  }}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', borderRadius: '7px', border: '1px solid var(--border-subtle)', overflow: 'hidden' }}>
              <button
                type="button"
                onClick={() => setMapZoomPct((z) => Math.max(55, z - 15))}
                style={{ padding: '5px 8px', background: 'var(--bg-primary)', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', display: 'flex' }}
                title="Zoom Out"
                aria-label="Zoom out map"
              >
                <ZoomOut size={13} />
              </button>
              {[75, 100, 125].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => setMapZoomPct(pct)}
                  className="cr-tabular"
                  style={{
                    padding: '5px 8px',
                    border: 'none',
                    borderLeft: '1px solid var(--border-subtle)',
                    background: mapZoomPct === pct ? 'var(--bg-tertiary)' : 'var(--bg-primary)',
                    color: mapZoomPct === pct ? 'var(--accent-amber)' : 'var(--text-muted)',
                    fontSize: '11px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  {pct}%
                </button>
              ))}
              <button
                type="button"
                onClick={handleFitZoom}
                style={{
                  padding: '5px 9px',
                  border: 'none',
                  borderLeft: '1px solid var(--border-subtle)',
                  background: 'var(--bg-primary)',
                  color: 'var(--text-secondary)',
                  fontSize: '11px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Fit
              </button>
              <button
                type="button"
                onClick={() => setMapZoomPct((z) => Math.min(135, z + 15))}
                style={{ padding: '5px 8px', border: 'none', borderLeft: '1px solid var(--border-subtle)', background: 'var(--bg-primary)', color: 'var(--text-secondary)', cursor: 'pointer', display: 'flex' }}
                title="Zoom In"
                aria-label="Zoom in map"
              >
                <ZoomIn size={13} />
              </button>
            </div>
          </div>
        </div>

        {/* TACTICAL HEX MAP */}
        <div style={{ position: 'relative' }}>
          <TacticalMapCanvas
            viewportRef={mapViewportRef}
            mapWidth={mapWidth}
            mapHeight={mapHeight}
            mapZoomPct={mapZoomPct}
            includeVaultOnMap={includeVaultOnMap}
            mapSectors={mapSectors}
            sectorMap={sectorMap}
            selectedSectorId={selectedSector?.id || null}
            activeTrack={activeTrack}
            briefedSectors={briefedSectors}
            onSelectSector={handleCanvasSelectSector}
          />

          {/* Compact Tactical Objective Dock */}
          <div className="cr-command-dock">
            <span style={{ fontSize: '11.5px', fontWeight: 500, color: 'var(--text-secondary)', padding: '0 4px' }}>
              Select any division hex to jump to its Operations List below
            </span>
            {recommendedSectorId && sectorMap.get(recommendedSectorId) && (
              <button
                type="button"
                onClick={() => selectAndRevealDivision(recommendedSectorId, true)}
                className="btn-primary"
                style={{ fontSize: '11.5px', padding: '5px 11px' }}
              >
                Next Objective: [{sectorMap.get(recommendedSectorId)?.code}] {sectorMap.get(recommendedSectorId)?.agentName} ↓
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ==================== ALWAYS-ACCESSIBLE DIVISION OPERATIONS LIST BELOW MAP ==================== */}
      {selectedSector && (
        <div
          ref={opsPanelRef}
          className="cr-surface cr-panel-fade"
          style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: '14px', scrollMarginTop: '68px' }}
        >
          {/* Top Navigation Bar: Scroll to Map + Division Stepper + Tags Toggle */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
              flexWrap: 'wrap',
              paddingBottom: '12px',
              borderBottom: '1px solid var(--border-subtle)',
            }}
          >
            <button type="button" onClick={scrollBackToMap} className="btn-secondary" style={{ fontSize: '12px', padding: '6px 12px' }}>
              <ArrowUp size={14} /> Scroll Up to Tactical Map
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
              <button
                type="button"
                disabled={!prevSector}
                onClick={() => prevSector && selectAndRevealDivision(prevSector.id, false)}
                className="btn-secondary"
                style={{ fontSize: '11.5px', padding: '5px 10px' }}
              >
                <ChevronLeft size={14} /> {prevSector ? `${prevSector.code} Prev` : 'Start'}
              </button>

              <button
                type="button"
                disabled={!nextSector}
                onClick={() => nextSector && selectAndRevealDivision(nextSector.id, false)}
                className="btn-secondary"
                style={{ fontSize: '11.5px', padding: '5px 10px' }}
              >
                {nextSector ? `Next ${nextSector.code}` : 'End'} <ChevronRight size={14} />
              </button>

              <button
                type="button"
                onClick={() => setShowMissionTags((v) => !v)}
                title="Show/Hide algorithm concept tags on mission rows"
                className="btn-secondary"
                style={{
                  fontSize: '11.5px',
                  padding: '5px 10px',
                  borderColor: showMissionTags ? 'var(--accent-amber-border)' : 'var(--border-medium)',
                  color: showMissionTags ? 'var(--accent-amber)' : 'var(--text-secondary)',
                }}
              >
                {showMissionTags ? 'Tags: Visible' : 'Tags: Hidden'}
              </button>
            </div>
          </div>

            {/* Selected Division Header Strip */}
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '14px', flexWrap: 'wrap' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '5px' }}>
                  <span
                    className="cr-tabular cr-pill"
                    style={{
                      fontFamily: 'var(--font-mono)',
                      background: 'var(--bg-tertiary)',
                      border: '1px solid var(--border-medium)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    {selectedSector.code} · {selectedSector.agentRank.toUpperCase()}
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
                  <span style={{ fontSize: '11px', fontWeight: 600, letterSpacing: '0.04em', color: 'var(--text-muted)' }}>
                    {selectedSector.codename}
                  </span>
                </div>

                <h2 style={{ fontSize: '19px', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
                  {selectedSector.agentName}{' '}
                  <span style={{ fontSize: '13.5px', fontWeight: 500, color: 'var(--text-secondary)' }}>
                    — {selectedSector.subtitle}
                  </span>
                </h2>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                {selectedSector.isSkippable && selectedSector.status !== 'conquered' && (
                  <button
                    type="button"
                    disabled={togglingSkip}
                    onClick={() => void handleToggleSkip(selectedSector)}
                    className="btn-secondary"
                    style={{ fontSize: '12px', padding: '7px 12px' }}
                  >
                    {selectedSector.isSkipped ? <RotateCcw size={13} /> : <Sparkles size={13} color="var(--accent-amber)" />}
                    {selectedSector.isSkipped ? 'Restore Bootcamp' : 'Fast-Forward Bypass'}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setCaseFileSector(selectedSector)}
                  className="cr-dossier-card"
                  style={{
                    padding: '7px 13px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '7px',
                    color: 'var(--accent-amber)',
                    fontSize: '12px',
                    fontWeight: 700,
                  }}
                >
                  <BookOpen size={14} />
                  Agent Case File &amp; Tactics
                  {!briefedSectors.has(selectedSector.id) && (
                    <span className="cr-unread-beacon">UNREAD</span>
                  )}
                </button>
              </div>
            </div>

            {/* Lock / Arsenal Gate Banners (High-Contrast Dark & Light Safe) */}
            {selectedSector.status === 'locked' && (
              <div
                style={{
                  padding: '12px 14px',
                  borderRadius: '9px',
                  border: '1px solid var(--accent-amber-border)',
                  borderLeft: '3px solid var(--accent-amber)',
                  background: 'var(--bg-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: 'var(--text-primary)' }}>
                  <Shield size={16} color="var(--accent-amber)" style={{ flexShrink: 0 }} />
                  <div>
                    {selectedSector.lockReason === 'arsenal' || selectedSector.lockReason === 'both' ? (
                      <>
                        <strong>Arsenal Readiness Checkpoint:</strong> Solve{' '}
                        <strong>{selectedSector.arsenalMissing} more drill(s)</strong> ({selectedSector.userArsenalSolved}/
                        {selectedSector.arsenalRequiredCount}) in the Arsenal Range — practicing random problems without topic hints between chapters keeps your instincts sharp.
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
                        type="button"
                        onClick={() => selectAndRevealDivision(pid, true)}
                        className="btn-secondary"
                        style={{ fontSize: '12px', padding: '5px 11px' }}
                      >
                        Go to [{pSec.code}] {pSec.agentName} →
                      </button>
                    );
                  })}
                  {selectedSector.arsenalLocked && (
                    <button
                      type="button"
                      onClick={() => selectAndRevealDivision('ARSENAL', true)}
                      className="btn-primary"
                      style={{ fontSize: '12px', padding: '5px 11px' }}
                    >
                      <Flame size={13} /> Enter Arsenal Range →
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Live Field Briefing Comms Card */}
            <div className="cr-script-card">
              {selectedSector.storyBrief
                .split('\n')
                .map((line, idx) => renderDialogueLine(line, `brief-${selectedSector.id}-${idx}`))}

              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', marginTop: '4px', paddingTop: '8px', borderTop: '1px solid rgba(148, 163, 184, 0.14)' }}>
                {selectedSector.topics.map((tp) => (
                  <span key={tp} className="cr-pill" style={{ background: 'rgba(148,163,184,0.12)', color: 'var(--text-secondary)' }}>
                    {tp}
                  </span>
                ))}
                {selectedSector.unlocksCrossMissions.map((u) => (
                  <button
                    key={`${u.sectorId}-${u.codename}`}
                    onClick={() => selectAndRevealDivision(u.sectorId, true)}
                    style={{
                      padding: '3px 9px',
                      borderRadius: '999px',
                      border: '1px solid var(--verdict-ac-border)',
                      background: 'var(--verdict-ac-bg)',
                      color: 'var(--verdict-ac)',
                      fontSize: '11px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    Unlocks [{u.sectorCode}] →
                  </button>
                ))}
              </div>
            </div>

          {/* Standalone Arsenal Tier Filter OR Unified Operations Progress Bar */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
            {selectedSector.isStandalone ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => setArsenalTierFilter('ALL')}
                  style={{
                    padding: '5px 11px',
                    borderRadius: '999px',
                    border: `1px solid ${arsenalTierFilter === 'ALL' ? 'var(--accent-amber-border)' : 'var(--border-color)'}`,
                    background: arsenalTierFilter === 'ALL' ? 'var(--accent-amber-bg)' : 'transparent',
                    color: arsenalTierFilter === 'ALL' ? 'var(--accent-amber)' : 'var(--text-muted)',
                    fontSize: '11px',
                    fontWeight: 700,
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
            ) : (
              (() => {
                const totalAll = selectedSector.missions.length;
                const solvedAll = selectedSector.missions.filter((m) => m.status === 'solved').length;
                const pctAll = totalAll > 0 ? Math.round((solvedAll / totalAll) * 100) : 0;
                return (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '11.5px', fontWeight: 700, letterSpacing: '0.06em', color: 'var(--text-primary)' }}>
                      DIVISION OPERATIONS LEDGER
                    </span>
                    <div style={{ width: '104px', height: '5px', borderRadius: '999px', background: 'var(--bg-elevated)', overflow: 'hidden' }}>
                      <div style={{ width: `${pctAll}%`, height: '100%', background: 'var(--accent-amber)' }} />
                    </div>
                    <span className="cr-tabular" style={{ fontFamily: 'var(--font-mono)', fontSize: '11.5px', fontWeight: 600, color: 'var(--text-secondary)' }}>
                      {solvedAll}/{totalAll} Cleared
                    </span>
                  </div>
                );
              })()
            )}

            {isAdmin && (
              <button
                type="button"
                onClick={() => setShowAdminAssign((v) => !v)}
                className="btn-secondary"
                style={{ fontSize: '12px', padding: '5px 11px' }}
              >
                <Unlock size={13} /> {showAdminAssign ? 'Hide Admin Assignment' : 'Admin: + Attach / Bind Problem'}
              </button>
            )}
          </div>

          {/* Single Unified Vertical Operations List */}
          {(() => {
            let seq = 0;
            const { primary, jointSide, boss } = categorizedMissions;
            const totalVisible = primary.length + jointSide.length + boss.length;

            if (totalVisible === 0) {
              return (
                <EmptyState
                  icon={<Compass size={18} />}
                  title="No matching operations"
                  description="No operations match the active filter in this division."
                  action={
                    selectedSector.isStandalone && arsenalTierFilter !== 'ALL' ? (
                      <button type="button" onClick={() => setArsenalTierFilter('ALL')} className="btn-secondary">
                        Show All Tiers
                      </button>
                    ) : undefined
                  }
                />
              );
            }

            if (selectedSector.isStandalone) {
              return (
                <div className="cr-ops-ledger">
                  {primary.map((m) => renderMissionRow(m, ++seq, 'joint'))}
                </div>
              );
            }

            return (
              <div className="cr-ops-ledger">
                {primary.map((m) => renderMissionRow(m, ++seq, 'primary'))}
                {jointSide.map((m) => renderMissionRow(m, ++seq, 'joint'))}
                {boss.map((m) => renderMissionRow(m, 0, 'boss'))}
              </div>
            );
          })()}

          {/* Collapsible Admin Assignment Panel */}
          {isAdmin && showAdminAssign && (
            <form
              onSubmit={(e) => void handleAttachMission(e)}
              style={{
                padding: '16px',
                borderRadius: '10px',
                border: '1px solid var(--border-subtle)',
                background: 'var(--bg-elevated)',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-cyan)', fontSize: '12px', fontWeight: 700, letterSpacing: '0.06em' }}>
                <Unlock size={14} /> ADMIN STUDIO : BIND OR ATTACH MISSION TO [{selectedSector.code}]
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
                    <option value="">-- Create New Operation Row --</option>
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
                <div className="cr-grid-2">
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
                  className="btn-primary"
                  style={{
                    padding: '8px 16px',
                    fontSize: '12.5px',
                  }}
                >
                  <Plus size={14} /> {attaching ? 'Assigning...' : bindSlotId ? 'Bind Problem to Slot' : 'Attach New Operation'}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* ==================== MODALS ==================== */}
      <NodeLocatorModal
        isOpen={locatorOpen}
        sectors={orderedSectors}
        selectedSectorId={selectedSector?.id || null}
        recommendedSectorId={recommendedSectorId}
        onSelectSector={(id) => selectAndRevealDivision(id, true)}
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
          selectAndRevealDivision(id, true);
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

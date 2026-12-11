import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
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
    return { color: '#fbbf24', bg: 'rgba(245, 158, 11, 0.16)', border: 'rgba(245, 158, 11, 0.38)' };
  }
  if (key.includes('ARIA')) {
    return { color: '#38bdf8', bg: 'rgba(56, 189, 248, 0.16)', border: 'rgba(56, 189, 248, 0.38)' };
  }
  if (key.includes('KNOX')) {
    return { color: '#34d399', bg: 'rgba(16, 185, 129, 0.16)', border: 'rgba(16, 185, 129, 0.38)' };
  }
  if (key.includes('ECLIPSE') || key.includes('KANE')) {
    return { color: '#fb7185', bg: 'rgba(244, 63, 94, 0.18)', border: 'rgba(244, 63, 94, 0.42)' };
  }
  return { color: '#c084fc', bg: 'rgba(192, 132, 252, 0.16)', border: 'rgba(192, 132, 252, 0.36)' };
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
                width: '38px',
                height: '38px',
                borderRadius: '11px',
                flexShrink: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: isSolved
                  ? 'linear-gradient(135deg, rgba(16, 185, 129, 0.24), rgba(5, 150, 105, 0.14))'
                  : 'linear-gradient(135deg, rgba(244, 63, 94, 0.26), rgba(159, 18, 57, 0.18))',
                border: `1.5px solid ${isSolved ? 'rgba(16, 185, 129, 0.55)' : 'rgba(244, 63, 94, 0.55)'}`,
                color: isSolved ? '#10b981' : '#fb7185',
                boxShadow: isSolved ? 'none' : '0 0 14px rgba(244, 63, 94, 0.22)',
              }}
            >
              {isSolved ? <CheckCircle2 size={18} /> : hiddenLocked ? <EyeOff size={17} /> : <Skull size={18} />}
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
                fontWeight: 900,
                background: isSolved
                  ? 'rgba(16, 185, 129, 0.16)'
                  : isJoint
                  ? 'rgba(245, 158, 11, 0.15)'
                  : isSideRecon
                  ? 'rgba(192, 132, 252, 0.14)'
                  : mission.missionLocked
                  ? 'rgba(148, 163, 184, 0.12)'
                  : 'rgba(56, 189, 248, 0.13)',
                border: `1px solid ${
                  isSolved
                    ? 'rgba(16, 185, 129, 0.4)'
                    : isJoint
                    ? 'rgba(245, 158, 11, 0.38)'
                    : isSideRecon
                    ? 'rgba(192, 132, 252, 0.35)'
                    : mission.missionLocked
                    ? 'rgba(148, 163, 184, 0.26)'
                    : 'rgba(56, 189, 248, 0.32)'
                }`,
                color: isSolved
                  ? '#10b981'
                  : isJoint
                  ? '#fbbf24'
                  : isSideRecon
                  ? '#c084fc'
                  : mission.missionLocked
                  ? '#94a3b8'
                  : '#38bdf8',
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
                    background: 'rgba(244, 63, 94, 0.18)',
                    color: '#fb7185',
                    border: '1px solid rgba(244, 63, 94, 0.45)',
                    fontSize: '9.5px',
                    padding: '1px 8px',
                    letterSpacing: '0.09em',
                  }}
                >
                  FINAL BOSS
                </span>
              ) : isJoint ? (
                <span
                  className="cr-pill"
                  style={{
                    background: 'rgba(245, 158, 11, 0.14)',
                    color: '#fbbf24',
                    border: '1px solid rgba(245, 158, 11, 0.35)',
                    fontSize: '9.5px',
                    padding: '1px 7px',
                  }}
                >
                  JOINT OP
                </span>
              ) : isSideRecon ? (
                <span
                  className="cr-pill"
                  style={{
                    background: 'rgba(192, 132, 252, 0.14)',
                    color: '#c084fc',
                    border: '1px solid rgba(192, 132, 252, 0.35)',
                    fontSize: '9.5px',
                    padding: '1px 7px',
                  }}
                >
                  RECON
                </span>
              ) : null}

              {!isBoss && (
                <span className="cr-tabular" style={{ fontSize: '10.5px', fontWeight: 800, color: 'var(--text-muted)', letterSpacing: '0.04em' }}>
                  {mission.codename}
                </span>
              )}
              {bossAdminOverride && (
                <span className="cr-pill" style={{ background: 'rgba(244, 63, 94, 0.16)', color: '#fda4af', border: '1px solid rgba(244, 63, 94, 0.4)' }}>
                  ADMIN OVERRIDE
                </span>
              )}
              {isAttempted && !isSolved && (
                <span className="cr-pill" style={{ background: 'rgba(245, 158, 11, 0.14)', color: '#fbbf24', border: '1px solid rgba(245, 158, 11, 0.35)' }}>
                  ATTEMPTED
                </span>
              )}
            </div>

            {/* Problem Title */}
            <div>
              {isPlayable ? (
                <button
                  onClick={() => void handleDeployMission(mission)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    padding: 0,
                    margin: 0,
                    textAlign: 'left',
                    fontSize: '14.5px',
                    fontWeight: 800,
                    color: 'var(--text-primary)',
                    cursor: 'pointer',
                  }}
                >
                  {mission.problemTitle}
                </button>
              ) : (
                <span style={{ fontSize: '14.5px', fontWeight: 800, color: hiddenLocked ? '#fda4af' : 'var(--text-primary)' }}>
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
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '7px', fontSize: '12px', lineHeight: 1.45 }}>
                      <span
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: '10px',
                          fontWeight: 900,
                          color: tone.color,
                          letterSpacing: '0.05em',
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
                    onClick={() => selectAndRevealDivision(gate.sectorId, true)}
                    style={{
                      padding: '2px 8px',
                      borderRadius: '999px',
                      border: '1px solid rgba(245, 158, 11, 0.45)',
                      background: 'rgba(245, 158, 11, 0.14)',
                      color: '#fbbf24',
                      fontSize: '10.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    <Link2 size={11} /> Needs [{gate.code}] {gate.agentName} →
                  </button>
                ))}
                {showMissionTags &&
                  mission.tags.map((t) => (
                    <span
                      key={t}
                      style={{
                        fontSize: '10px',
                        padding: '1px 7px',
                        borderRadius: '6px',
                        background: 'rgba(148,163,184,0.12)',
                        color: 'var(--text-muted)',
                        fontWeight: 600,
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
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', flexShrink: 0 }}>
          {mission.complexityConstraint && !hiddenLocked && (
            <span
              className="cr-tabular"
              style={{
                fontSize: '10.5px',
                padding: '3px 8px',
                borderRadius: '6px',
                background: 'rgba(56, 189, 248, 0.12)',
                color: '#38bdf8',
                fontWeight: 700,
              }}
            >
              {mission.complexityConstraint}
            </span>
          )}
          {mission.problemRating && !hiddenLocked && (
            <span
              className="cr-pill"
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
              fontSize: '11.5px',
              fontWeight: 800,
              color: '#fbbf24',
              minWidth: '58px',
              textAlign: 'right',
            }}
          >
            +{mission.xpReward} XP
          </span>

          {isAdmin && (
            <button
              onClick={() => void handleRemoveMission(mission.sectorId, mission.id)}
              title="Remove/clear mission from slot"
              style={{
                padding: '6px 8px',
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
                minWidth: '124px',
                padding: '7px 13px',
                borderRadius: '8px',
                border: 'none',
                background: isSolved
                  ? 'linear-gradient(135deg, #10b981, #059669)'
                  : isBoss
                  ? 'linear-gradient(135deg, #e11d48, #be123c)'
                  : 'linear-gradient(135deg, #0ea5e9, #2563eb)',
                color: '#fff',
                fontSize: '11.5px',
                fontWeight: 800,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '5px',
              }}
            >
              <Play size={12} />
              {isSolved ? 'Replay ✓' : isBoss ? 'Engage Boss' : 'Deploy →'}
            </button>
          ) : !mission.isPlayable && isAdmin ? (
            <button
              onClick={() => {
                setBindSlotId(mission.id);
                setShowAdminAssign(true);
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
              Bind Slot
            </button>
          ) : (
            <span
              style={{
                minWidth: '102px',
                textAlign: 'center',
                padding: '6px 10px',
                borderRadius: '8px',
                background: hiddenLocked ? 'rgba(244, 63, 94, 0.12)' : 'rgba(148,163,184,0.12)',
                color: hiddenLocked ? '#fda4af' : '#94a3b8',
                fontSize: '11px',
                fontWeight: 800,
              }}
            >
              {hiddenLocked ? 'CLASSIFIED' : 'LOCKED'}
            </span>
          )}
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

      {/* Collapsible Story Transmission SITREP */}
      {showStoryRibbon && (
        <div className="cr-story-ribbon cr-panel-fade" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '11px', fontWeight: 900, letterSpacing: '0.1em', color: '#fbbf24' }}>
                ENCRYPTED COMMS : TASK FORCE IRONHORIZON
              </span>
              <span className="cr-pill" style={{ background: 'rgba(244, 63, 94, 0.16)', color: '#fb7185', border: '1px solid rgba(244, 63, 94, 0.38)' }}>
                HOSTILE: VIKTOR KANE · OBSIDIAN ECLIPSE
              </span>
            </div>
            <span className="cr-tabular" style={{ fontSize: '10.5px', fontWeight: 800, color: 'var(--text-muted)', letterSpacing: '0.06em' }}>
              SQUAD: CPT. VANCE · LT. ARIA · SGT. KNOX · GHOST-7
            </span>
          </div>

          {/* 3-Act Operational Campaign Strip */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '8px' }}>
            {[
              {
                act: 'ACT I : BORDER BREACH',
                color: '#60a5fa',
                summary: "Shatter Kane's prime-locked border wall, sweep raw bunker feeds, and crack the outer IronCore firewall.",
                ids: ['N01', 'N02', 'N03', 'N04', 'N05', 'N06', 'N07', 'N08', 'N09'],
              },
              {
                act: 'ACT II : OPERATION IRONCORE',
                color: '#34d399',
                summary: 'Infiltrate the subterranean missile complex: snipe rotated rings, raid the command vault, and survive flooded extraction tunnels.',
                ids: ['N10', 'N11', 'N12', 'N13', 'N14', 'N15', 'N16', 'N17', 'N18', 'N19', 'N20', 'N21', 'N22'],
              },
              {
                act: 'ACT III : CITADEL ZERO',
                color: '#f43f5e',
                summary: "Storm the mountaintop Obsidian Citadel, shatter the mass Prime Shield Array, and pull Eclipse's kill switch before launch.",
                ids: ['N23', 'N24', 'N25', 'N26', 'N27', 'N28', 'N29'],
              },
            ].map((stage) => {
              const cleared = stage.ids.filter((id) => sectorMap.get(id)?.status === 'conquered').length;
              return (
                <div
                  key={stage.act}
                  style={{
                    padding: '9px 11px',
                    borderRadius: '9px',
                    border: `1px solid ${stage.color}38`,
                    background: 'rgba(15, 23, 42, 0.34)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
                    <span style={{ fontSize: '10.5px', fontWeight: 900, color: stage.color, letterSpacing: '0.06em' }}>
                      {stage.act}
                    </span>
                    <span className="cr-tabular" style={{ fontSize: '10px', fontWeight: 800, color: 'var(--text-muted)' }}>
                      {cleared}/{stage.ids.length}
                    </span>
                  </div>
                  <div style={{ fontSize: '11.5px', lineHeight: 1.45, color: 'var(--text-secondary)' }}>
                    {stage.summary}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Live Opening Intercept */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', paddingTop: '6px', borderTop: '1px solid rgba(148, 163, 184, 0.16)' }}>
            {renderDialogueLine('[FORWARD COMMAND : EASTERN DEFENSE GRID]', 'ribbon-0')}
            {renderDialogueLine('CPT. VANCE: "Ex-SIGINT architect Viktor Kane just turned Obsidian Eclipse against our own defense grid. Three frontline sectors are dark and the launch countdown is live."', 'ribbon-1')}
            {renderDialogueLine('SGT. KNOX: "Every sector ahead runs a different lock. Drop by Hangar Delta\'s Live-Fire Range between ops—cold instincts save lives when Kane improvises."', 'ribbon-2')}
            {renderDialogueLine('VIKTOR KANE [INTERCEPT]: "Task Force IronHorizon... you brought Ghost-7. Twenty-nine fortified sectors stand between your squad and Citadel Zero. Come try me."', 'ribbon-3')}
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

      {/* ==================== ALWAYS-VISIBLE TACTICAL MAP ==================== */}
      <div ref={mapTopRef} style={{ display: 'flex', flexDirection: 'column', gap: '12px', scrollMarginTop: '12px' }}>
        {/* UNIFIED TRACK & ZOOM STRIP */}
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

        {/* BUTTER-SMOOTH TACTICAL HEX MAP */}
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
            <span style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--text-secondary)', padding: '0 4px' }}>
              Click any division hex to jump straight to its Operations List below
            </span>
            {recommendedSectorId && sectorMap.get(recommendedSectorId) && (
              <button
                onClick={() => selectAndRevealDivision(recommendedSectorId, true)}
                style={{
                  padding: '6px 13px',
                  borderRadius: '999px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #10b981, #059669)',
                  color: '#fff',
                  fontSize: '11.5px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                }}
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
          className="royale-card cr-panel-fade"
          style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: '14px', scrollMarginTop: '14px' }}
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
              borderBottom: '1px solid var(--border-color)',
            }}
          >
            <button
              onClick={scrollBackToMap}
              style={{
                padding: '7px 14px',
                borderRadius: '9px',
                border: '1px solid rgba(56, 189, 248, 0.42)',
                background: 'rgba(56, 189, 248, 0.14)',
                color: '#38bdf8',
                fontSize: '12px',
                fontWeight: 800,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <ArrowUp size={14} /> Scroll Up to Tactical Map
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '7px', flexWrap: 'wrap' }}>
              <button
                disabled={!prevSector}
                onClick={() => prevSector && selectAndRevealDivision(prevSector.id, false)}
                style={{
                  padding: '6px 10px',
                  borderRadius: '8px',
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
                <ChevronLeft size={14} /> {prevSector ? `${prevSector.code} Prev` : 'Start'}
              </button>

              <button
                disabled={!nextSector}
                onClick={() => nextSector && selectAndRevealDivision(nextSector.id, false)}
                style={{
                  padding: '6px 10px',
                  borderRadius: '8px',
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
                {nextSector ? `Next ${nextSector.code}` : 'End'} <ChevronRight size={14} />
              </button>

              <button
                onClick={() => setShowMissionTags((v) => !v)}
                title="Show/Hide algorithm concept tags on mission rows"
                style={{
                  padding: '6px 10px',
                  borderRadius: '8px',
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
            </div>
          </div>

            {/* Selected Division Header Strip */}
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '5px' }}>
                  <span className="cr-tabular" style={{ fontSize: '11.5px', fontWeight: 900, padding: '3px 9px', borderRadius: '6px', background: `${selectedSector.themeColor}22`, color: selectedSector.themeColor }}>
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
                        {selectedSector.arsenalRequiredCount}) in the Arsenal Range — cold unlabelled drills mid-campaign keep your instincts sharp!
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
                        onClick={() => selectAndRevealDivision(pid, true)}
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
                      onClick={() => selectAndRevealDivision('ARSENAL', true)}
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
                      border: '1px solid rgba(52, 211, 153, 0.35)',
                      background: 'rgba(16, 185, 129, 0.1)',
                      color: '#34d399',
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
            ) : (
              (() => {
                const totalAll = selectedSector.missions.length;
                const solvedAll = selectedSector.missions.filter((m) => m.status === 'solved').length;
                const pctAll = totalAll > 0 ? Math.round((solvedAll / totalAll) * 100) : 0;
                return (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '12px', fontWeight: 900, letterSpacing: '0.06em', color: 'var(--text-primary)' }}>
                      DIVISION OPERATIONS LEDGER
                    </span>
                    <div style={{ width: '110px', height: '6px', borderRadius: '999px', background: 'rgba(148,163,184,0.18)', overflow: 'hidden' }}>
                      <div style={{ width: `${pctAll}%`, height: '100%', background: 'linear-gradient(90deg, #38bdf8, #10b981)' }} />
                    </div>
                    <span className="cr-tabular" style={{ fontSize: '11.5px', fontWeight: 800, color: '#38bdf8' }}>
                      {solvedAll}/{totalAll} Cleared
                    </span>
                  </div>
                );
              })()
            )}

            {isAdmin && (
              <button
                onClick={() => setShowAdminAssign((v) => !v)}
                style={{
                  padding: '6px 12px',
                  borderRadius: '8px',
                  border: `1px solid ${showAdminAssign ? '#38bdf8' : 'rgba(56, 189, 248, 0.35)'}`,
                  background: showAdminAssign ? 'rgba(56, 189, 248, 0.18)' : 'rgba(56, 189, 248, 0.08)',
                  color: '#38bdf8',
                  fontSize: '11.5px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                }}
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
                <div className="cr-ops-ledger" style={{ padding: '28px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
                  No operations found matching this filter.
                </div>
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
                borderRadius: '12px',
                border: '1px solid rgba(56, 189, 248, 0.35)',
                background: 'rgba(15, 23, 42, 0.45)',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#38bdf8', fontSize: '12px', fontWeight: 900, letterSpacing: '0.07em' }}>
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

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  CircleDot,
  Compass,
  EyeOff,
  Flame,
  Link2,
  ListTree,
  Lock,
  Map as MapIcon,
  Play,
  Plus,
  Radio,
  RotateCcw,
  Shield,
  ShieldCheck,
  Skull,
  Sparkles,
  Tag,
  Trash2,
  Unlock,
  Volume2,
  VolumeX,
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
import { BATTLE_TIERS } from '../utils/battleTiers';
import { playMissionUnlock, playNodeSelect, useTacticalAudio } from '../utils/tacticalAudio';
import { parseSectorTransmission } from '../utils/transmissionParser';
import { getWorkspaceTierStyle } from '../utils/workspaceSemantics';
import { AgentCaseFileModal } from './AgentCaseFileModal';
import { EmptyState } from './ui/EmptyState';
import { InlineNotice } from './ui/InlineNotice';
import { Skeleton, SkeletonTableRows } from './ui/Skeleton';
import { NodeLocatorModal } from './warfare/NodeLocatorModal';
import { TacticalMapCanvas, TrackTab } from './warfare/TacticalMapCanvas';
import { TransmissionBriefing } from './warfare/TransmissionBriefing';
import {
  getScrollBehavior,
  getSectorArcKey,
  getSectorStatusMeta,
  getSpeakerTone,
  isSectorAdvanced,
  WARFARE_ARC_GROUPS,
  WarfareArcKey,
} from './warfare/warfareUtils';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface WarfareCampaignProps {
  onSelectProblem: (problem: Problem, sectorId?: string) => void;
  initialSectorId?: string | null;
  onActiveSectorChange?: (sectorId: string | null) => void;
}

const ARC_ORDER: WarfareArcKey[] = [
  '0_PROLOGUE',
  '1_ACT1',
  '2_ACT2',
  '3_ACT3',
  '4_VAULT',
];

function resolveFrontierSectorId(sectors: CampaignSector[]): string {
  const firstPending = sectors.find(
    (s) =>
      !s.isStandalone &&
      s.track !== 'BLACK_VAULT' &&
      s.status === 'unlocked' &&
      s.playableMainSolved < s.playableMainTotal
  );
  if (firstPending) return firstPending.id;
  const firstActive = sectors.find(
    (s) => !s.isStandalone && s.track !== 'BLACK_VAULT' && s.status === 'unlocked'
  );
  if (firstActive) return firstActive.id;
  const firstClearedBossPending = sectors.find(
    (s) => !s.isStandalone && s.track !== 'BLACK_VAULT' && s.status === 'cleared'
  );
  return firstClearedBossPending?.id || sectors[0]?.id || 'N00';
}

function trackForSector(sec: CampaignSector): TrackTab {
  if (sec.isStandalone) return 'ARSENAL';
  if (sec.track === 'BLACK_VAULT') return 'BLACK_VAULT';
  if (sec.tier === 1) return 'ACT1';
  if (sec.tier === 2) return 'ACT2';
  if (sec.tier === 3) return 'ACT3';
  return 'INTERVIEW';
}

function renderDialogueLine(line: string, keyPrefix: string) {
  const trimmed = line.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
    return (
      <div key={keyPrefix} className="cr-wf-script-slug">
        {trimmed}
      </div>
    );
  }
  const match = trimmed.match(/^([A-Z0-9.\s[\]-]{2,32}):\s*(.+)$/);
  if (match) {
    const [, rawSpeaker, dialogue] = match;
    const tone = getSpeakerTone(rawSpeaker);
    return (
      <div key={keyPrefix} className="cr-wf-script-line">
        <span className={`cr-wf-speaker-tag cr-wf-tone-${tone}`}>{rawSpeaker.trim()}</span>
        <span style={{ color: 'var(--text-primary)' }}>{dialogue}</span>
      </div>
    );
  }
  return (
    <div key={keyPrefix} style={{ fontSize: '13px', lineHeight: 1.5, color: 'var(--text-secondary)', maxWidth: '72ch' }}>
      {trimmed}
    </div>
  );
}

const TRACK_TABS: Array<{ id: TrackTab; label: string; jumpX: number }> = [
  { id: 'INTERVIEW', label: 'Interview Front', jumpX: 345 },
  { id: 'ACT1', label: 'Act I (N01–N09)', jumpX: 660 },
  { id: 'ACT2', label: 'Act II (N10–N22)', jumpX: 1620 },
  { id: 'ACT3', label: 'Act III (N23–N29)', jumpX: 2560 },
  { id: 'ARSENAL', label: 'Arsenal Range', jumpX: 140 },
];

export const WarfareCampaign: React.FC<WarfareCampaignProps> = ({
  onSelectProblem,
  initialSectorId = null,
  onActiveSectorChange,
}) => {
  const { currentUser, problems, refreshProblems } = useCodeRoyale();
  const shouldReduceMotion = Boolean(useReducedMotion());
  const { enabled: audioEnabled, toggle: toggleAudio } = useTacticalAudio();

  const [campaign, setCampaign] = useState<CampaignResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<{
    variant: 'success' | 'info' | 'error';
    text: string;
  } | null>(null);

  const [selectedSectorId, setSelectedSectorId] = useState<string>(initialSectorId || '');
  const [activeTrack, setActiveTrack] = useState<TrackTab>('INTERVIEW');
  const [viewMode, setViewMode] = useState<'campaign' | 'map'>('map');
  const [showBlackVault, setShowBlackVault] = useState(false);
  const [mapZoomPct, setMapZoomPct] = useState<number>(85);
  const [isFitZoom, setIsFitZoom] = useState(false);
  const [showMissionTags, setShowMissionTags] = useState(false);
  const [showStoryRibbon, setShowStoryRibbon] = useState(false);
  const [showAdminAssign, setShowAdminAssign] = useState(false);
  const [locatorOpen, setLocatorOpen] = useState(false);
  const [caseFileSector, setCaseFileSector] = useState<CampaignSector | null>(null);
  const [launchingMissionId, setLaunchingMissionId] = useState<string | null>(null);
  const [confirmRemoveMissionId, setConfirmRemoveMissionId] = useState<string | null>(null);
  const [togglingSkip, setTogglingSkip] = useState(false);
  const [stageFocusFlash, setStageFocusFlash] = useState(false);

  const mapViewportRef = useRef<HTMLDivElement | null>(null);
  const opsPanelRef = useRef<HTMLDivElement | null>(null);
  const mapPanTimerRef = useRef<number | null>(null);
  const opsScrollTimerRef = useRef<number | null>(null);
  const stageFlashTimerRef = useRef<number | null>(null);
  const initialScrolledRef = useRef(false);
  const initialMapFramedRef = useRef(false);
  const mountedRef = useRef(true);
  const prevUnlockedSnapshotRef = useRef<{
    unlockedSectors: Set<string>;
    decryptedBosses: Set<string>;
  } | null>(null);

  const BRIEFED_KEY = `code_royale_briefed_sectors_${currentUser.id}`;
  const [briefedMap, setBriefedMap] = useState<Record<string, string[]>>({});

  const briefedSectors = useMemo(() => {
    const cached = briefedMap[BRIEFED_KEY];
    if (cached) return new Set(cached);
    try {
      const raw = localStorage.getItem(BRIEFED_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return new Set<string>(Array.isArray(arr) ? arr : []);
    } catch {
      return new Set<string>();
    }
  }, [BRIEFED_KEY, briefedMap]);

  const markSectorBriefed = useCallback(
    (sectorId: string) => {
      if (briefedSectors.has(sectorId)) return;
      const nextArr = Array.from(new Set([...Array.from(briefedSectors), sectorId]));
      try {
        localStorage.setItem(BRIEFED_KEY, JSON.stringify(nextArr));
      } catch {
        // ignore storage quota errors
      }
      setBriefedMap((prev) => ({ ...prev, [BRIEFED_KEY]: nextArr }));
    },
    [BRIEFED_KEY, briefedSectors]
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

  const clearScheduledTimers = useCallback(() => {
    if (mapPanTimerRef.current !== null) {
      window.clearTimeout(mapPanTimerRef.current);
      mapPanTimerRef.current = null;
    }
    if (opsScrollTimerRef.current !== null) {
      window.clearTimeout(opsScrollTimerRef.current);
      opsScrollTimerRef.current = null;
    }
    if (stageFlashTimerRef.current !== null) {
      window.clearTimeout(stageFlashTimerRef.current);
      stageFlashTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clearScheduledTimers();
    };
  }, [clearScheduledTimers]);

  const applyCampaignData = useCallback((data: CampaignResponse) => {
    const nextUnlockedSectors = new Set<string>();
    const nextDecryptedBosses = new Set<string>();
    for (const sec of data.sectors) {
      if (sec.status !== 'locked') nextUnlockedSectors.add(sec.id);
      for (const m of sec.missions) {
        if ((m.missionType === 'boss' || m.isBossHidden) && !m.isRedacted) {
          nextDecryptedBosses.add(m.id);
        }
      }
    }

    const prev = prevUnlockedSnapshotRef.current;
    if (prev) {
      let hasNewUnlock = false;
      for (const id of nextUnlockedSectors) {
        if (!prev.unlockedSectors.has(id)) {
          hasNewUnlock = true;
          break;
        }
      }
      if (!hasNewUnlock) {
        for (const id of nextDecryptedBosses) {
          if (!prev.decryptedBosses.has(id)) {
            hasNewUnlock = true;
            break;
          }
        }
      }
      if (hasNewUnlock) {
        playMissionUnlock();
      }
    }
    prevUnlockedSnapshotRef.current = {
      unlockedSectors: nextUnlockedSectors,
      decryptedBosses: nextDecryptedBosses,
    };

    setCampaign(data);
    setSelectedSectorId((prev) => {
      if (prev && data.sectors.some((s) => s.id === prev)) return prev;
      return resolveFrontierSectorId(data.sectors);
    });
  }, []);

  const loadCampaign = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getCampaign();
      if (!mountedRef.current) return;
      applyCampaignData(data);
    } catch (err) {
      if (!mountedRef.current) return;
      setError(err instanceof Error ? err.message : 'Failed to load Operation IronHorizon.');
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, [applyCampaignData]);

  useEffect(() => {
    let active = true;
    api
      .getCampaign()
      .then((data) => {
        if (!active) return;
        applyCampaignData(data);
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
  }, [applyCampaignData]);

  // Global Ctrl+K / Cmd+K shortcut to open Division Locator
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
    () => (selectedSectorId ? sectorMap.get(selectedSectorId) : null) || orderedSectors[0] || null,
    [sectorMap, selectedSectorId, orderedSectors]
  );

  const recommendedSectorId = useMemo(() => {
    if (orderedSectors.length === 0) return null;
    return resolveFrontierSectorId(orderedSectors);
  }, [orderedSectors]);

  const includeVaultOnMap =
    showBlackVault || activeTrack === 'BLACK_VAULT' || selectedSector?.track === 'BLACK_VAULT';

  const mapWidth = includeVaultOnMap ? 3260 : 2980;
  const mapHeight = 980;

  const mapSectors = useMemo(
    () => (includeVaultOnMap ? sectors : sectors.filter((s) => s.track !== 'BLACK_VAULT')),
    [sectors, includeVaultOnMap]
  );

  const scrollMapToSector = useCallback(
    (mapX: number, mapY?: number, behavior?: ScrollBehavior) => {
      const vp = mapViewportRef.current;
      if (!vp) return;
      const scale = mapZoomPct / 100;
      const targetLeft = Math.max(0, mapX * scale - vp.clientWidth * 0.45);
      const targetTop =
        typeof mapY === 'number'
          ? Math.max(0, mapY * scale - vp.clientHeight * 0.45)
          : vp.scrollTop;
      vp.scrollTo({
        left: targetLeft,
        top: targetTop,
        behavior: behavior ?? (shouldReduceMotion ? 'auto' : getScrollBehavior()),
      });
    },
    [mapZoomPct, shouldReduceMotion]
  );

  const syncTrackForSector = useCallback((sec: CampaignSector) => {
    if (sec.track === 'BLACK_VAULT') {
      setShowBlackVault(true);
    }
    setActiveTrack((prev) => {
      if (prev === 'INTERVIEW' && sec.track !== 'BLACK_VAULT' && !sec.isStandalone) return prev;
      const target = trackForSector(sec);
      if (prev === target) return prev;
      if (prev === 'ACT1' && sec.tier === 1) return prev;
      if (prev === 'ACT2' && sec.tier === 2) return prev;
      if (prev === 'ACT3' && sec.tier === 3) return prev;
      if (prev === 'BLACK_VAULT' && sec.track === 'BLACK_VAULT') return prev;
      if (prev === 'ARSENAL' && sec.isStandalone) return prev;
      return sec.track === 'BLACK_VAULT' ? 'BLACK_VAULT' : sec.isStandalone ? 'ARSENAL' : 'INTERVIEW';
    });
  }, []);

  const selectDivision = useCallback(
    (
      sectorId: string,
      options?: { panMap?: boolean; scrollToStage?: boolean; silent?: boolean }
    ) => {
      if (!options?.silent) {
        playNodeSelect();
      }
      const sec = sectorMap.get(sectorId);
      setSelectedSectorId(sectorId);
      setBindSlotId('');
      setAttachProblemId('');
      setShowAdminAssign(false);
      setConfirmRemoveMissionId(null);
      setActionNotice(null);
      if (sec) syncTrackForSector(sec);
      onActiveSectorChange?.(sectorId);

      clearScheduledTimers();
      if (sec && options?.panMap) {
        mapPanTimerRef.current = window.setTimeout(() => {
          scrollMapToSector(sec.mapX, sec.mapY);
          mapPanTimerRef.current = null;
        }, 20);
      }
      if (options?.scrollToStage) {
        setStageFocusFlash(true);
        stageFlashTimerRef.current = window.setTimeout(() => {
          setStageFocusFlash(false);
          stageFlashTimerRef.current = null;
        }, 550);

        opsScrollTimerRef.current = window.setTimeout(() => {
          opsPanelRef.current?.scrollIntoView({
            behavior: shouldReduceMotion ? 'auto' : 'smooth',
            block: 'start',
          });
          opsScrollTimerRef.current = null;
        }, 45);
      }
    },
    [
      sectorMap,
      syncTrackForSector,
      onActiveSectorChange,
      clearScheduledTimers,
      scrollMapToSector,
      shouldReduceMotion,
    ]
  );

  // Center tactical map viewport on the active frontier sector on initial load
  useEffect(() => {
    if (!campaign || viewMode !== 'map' || initialMapFramedRef.current) return;
    const targetId = initialSectorId || resolveFrontierSectorId(campaign.sectors);
    const sec = campaign.sectors.find((s) => s.id === targetId);
    if (!sec) return;
    initialMapFramedRef.current = true;
    window.requestAnimationFrame(() => {
      scrollMapToSector(sec.mapX, sec.mapY, 'auto');
    });
  }, [campaign, viewMode, initialSectorId, scrollMapToSector]);

  // If returning from a mission workspace, scroll cleanly to that division's operations
  useEffect(() => {
    if (!initialSectorId || !campaign || initialScrolledRef.current) return;
    initialScrolledRef.current = true;
    const sec = campaign.sectors.find((s) => s.id === initialSectorId);
    if (sec) {
      opsScrollTimerRef.current = window.setTimeout(() => {
        if (viewMode === 'map') {
          scrollMapToSector(sec.mapX, sec.mapY, 'auto');
        }
        opsPanelRef.current?.scrollIntoView({
          behavior: shouldReduceMotion ? 'auto' : getScrollBehavior(),
          block: 'start',
        });
        opsScrollTimerRef.current = null;
      }, 60);
    }
  }, [initialSectorId, campaign, viewMode, scrollMapToSector, shouldReduceMotion]);

  const handleTrackChange = (track: TrackTab) => {
    playNodeSelect();
    setActiveTrack(track);
    if (track === 'BLACK_VAULT') setShowBlackVault(true);

    if (track === 'ARSENAL') {
      selectDivision('ARSENAL', { panMap: viewMode === 'map', silent: true });
      return;
    }

    // If current division isn't in the selected arc, move to the first active/available division in that arc
    const matchesTrack = (s: CampaignSector) => {
      if (track === 'INTERVIEW') return s.track !== 'BLACK_VAULT' && !s.isStandalone;
      if (track === 'ACT1') return s.tier === 1;
      if (track === 'ACT2') return s.tier === 2;
      if (track === 'ACT3') return s.tier === 3;
      if (track === 'BLACK_VAULT') return s.track === 'BLACK_VAULT';
      return true;
    };

    if (!selectedSector || !matchesTrack(selectedSector)) {
      const inTrack = orderedSectors.filter(matchesTrack);
      const firstActiveInTrack =
        inTrack.find((s) => s.status === 'unlocked' && s.playableMainSolved < s.playableMainTotal) ||
        inTrack.find((s) => s.status === 'unlocked') ||
        inTrack[0];
      if (firstActiveInTrack) {
        setSelectedSectorId(firstActiveInTrack.id);
        onActiveSectorChange?.(firstActiveInTrack.id);
      }
    }

    if (viewMode === 'map') {
      const meta = TRACK_TABS.find((t) => t.id === track);
      const jumpX = track === 'BLACK_VAULT' ? 3050 : meta?.jumpX;
      if (jumpX !== undefined) {
        clearScheduledTimers();
        mapPanTimerRef.current = window.setTimeout(() => {
          scrollMapToSector(jumpX, 420);
          mapPanTimerRef.current = null;
        }, 20);
      }
    }
  };

  const handleFitZoom = () => {
    const vp = mapViewportRef.current;
    if (!vp) return;
    const fitPct = Math.max(30, Math.min(100, Math.floor(((vp.clientWidth - 16) / mapWidth) * 100)));
    setMapZoomPct(fitPct);
    setIsFitZoom(true);
    vp.scrollTo({ left: 0, top: 0, behavior: shouldReduceMotion ? 'auto' : getScrollBehavior() });
  };

  const handleCanvasSelectSector = useCallback(
    (sectorId: string) => {
      selectDivision(sectorId, { panMap: true, scrollToStage: true });
    },
    [selectDivision]
  );

  // Map bottom-boundary scroll handoff: glide the page to the active division's Mission Dossier.
  const handleMapBottomHandoff = useCallback(() => {
    const panel = opsPanelRef.current;
    if (!panel) return;
    if (stageFlashTimerRef.current !== null) window.clearTimeout(stageFlashTimerRef.current);
    setStageFocusFlash(true);
    stageFlashTimerRef.current = window.setTimeout(() => {
      setStageFocusFlash(false);
      stageFlashTimerRef.current = null;
    }, 550);
    // .cr-wf-stage scroll-margin-top accounts for the sticky navbar.
    panel.scrollIntoView({ behavior: shouldReduceMotion ? 'auto' : 'smooth', block: 'start' });
  }, [shouldReduceMotion]);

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

  // Filtered divisions for the Left Progression Rail
  const railGroups = useMemo(() => {
    const visible = orderedSectors.filter((s) => {
      if (!includeVaultOnMap && s.track === 'BLACK_VAULT') return false;
      if (activeTrack === 'ACT1') return s.tier === 1;
      if (activeTrack === 'ACT2') return s.tier === 2;
      if (activeTrack === 'ACT3') return s.tier === 3;
      if (activeTrack === 'BLACK_VAULT') return s.track === 'BLACK_VAULT';
      if (activeTrack === 'ARSENAL') return s.isStandalone;
      return true;
    });

    const buckets = new Map<WarfareArcKey, CampaignSector[]>();
    for (const s of visible) {
      const k = getSectorArcKey(s);
      const list = buckets.get(k) || [];
      list.push(s);
      buckets.set(k, list);
    }

    return ARC_ORDER.filter((key) => buckets.has(key)).map((key) => {
      const meta = WARFARE_ARC_GROUPS[key];
      const items = buckets.get(key)!;
      const cleared = items.filter(
        (s) => s.status === 'cleared' || s.status === 'conquered' || s.status === 'skipped'
      ).length;
      return { key, meta, items, cleared, total: items.length };
    });
  }, [orderedSectors, includeVaultOnMap, activeTrack]);

  // Categorized missions for the Division Operations Stage
  const categorizedMissions = useMemo(() => {
    const list = selectedSector?.missions ?? [];
    if (selectedSector?.isStandalone) {
      const filtered =
        arsenalTierFilter === 'ALL'
          ? list
          : list.filter(
              (m) => getWorkspaceTierStyle(m.problemRating).name === arsenalTierFilter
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

  const nextRecommendedMissionId = useMemo(() => {
    if (!selectedSector) return null;
    const playable = selectedSector.missions.filter(
      (m) => m.isPlayable && !m.isRedacted && !m.missionLocked
    );
    const nextUnsolved = playable.find((m) => m.status !== 'solved');
    return nextUnsolved?.id || null;
  }, [selectedSector]);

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
    setActionNotice(null);
    const local = problems.find((p) => p.id === mission.problemId);
    if (local) {
      onSelectProblem({ ...local, title: mission.problemTitle || local.title }, mission.sectorId);
      return;
    }
    setLaunchingMissionId(mission.id);
    try {
      const res = await api.getProblem(mission.problemId);
      await refreshProblems();
      onSelectProblem(
        { ...res.problem, title: mission.problemTitle || res.problem.title },
        mission.sectorId
      );
    } catch {
      setActionNotice({
        variant: 'error',
        text: `Could not load mission "${mission.problemTitle}". Check connection and try again.`,
      });
    } finally {
      if (mountedRef.current) setLaunchingMissionId(null);
    }
  };

  const handleToggleSkip = async (sector: CampaignSector) => {
    setTogglingSkip(true);
    setActionNotice(null);
    try {
      const nextSkipped = !sector.isSkipped;
      await api.toggleSectorSkip(sector.id, nextSkipped);
      await loadCampaign();
      setActionNotice({
        variant: 'info',
        text: nextSkipped
          ? `${sector.code} bypassed. Act I division N01 is now open; you can restore and solve Bootcamp anytime.`
          : `${sector.code} restored to active progression.`,
      });
    } catch (err) {
      setActionNotice({
        variant: 'error',
        text: err instanceof Error ? err.message : 'Failed to toggle Veteran Bypass.',
      });
    } finally {
      if (mountedRef.current) setTogglingSkip(false);
    }
  };

  const handleAttachMission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSector || !attachProblemId) return;
    setAttaching(true);
    setActionNotice(null);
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
      setActionNotice({
        variant: 'success',
        text: `Mission assigned to ${selectedSector.code}.`,
      });
    } catch (err) {
      setActionNotice({
        variant: 'error',
        text: err instanceof Error ? err.message : 'Failed to assign operation.',
      });
    } finally {
      if (mountedRef.current) setAttaching(false);
    }
  };

  const handleRemoveMission = async (sectorId: string, missionId: string, title: string) => {
    setActionNotice(null);
    try {
      await api.removeCampaignMission(sectorId, missionId);
      setConfirmRemoveMissionId(null);
      await loadCampaign();
      setActionNotice({
        variant: 'info',
        text: `Removed "${title}" from division ledger.`,
      });
    } catch (err) {
      setActionNotice({
        variant: 'error',
        text: err instanceof Error ? err.message : 'Failed to detach operation.',
      });
    }
  };

  const openCaseFileForSector = (sec: CampaignSector) => {
    markSectorBriefed(sec.id);
    setCaseFileSector(sec);
  };

  if (loading && !campaign) {
    return (
      <div className="cr-container-wide" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <Skeleton width={240} height={24} />
            <Skeleton width="min(360px, 100%)" height={14} />
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <Skeleton width={132} height={34} borderRadius={8} />
            <Skeleton width={132} height={34} borderRadius={8} />
          </div>
        </div>
        <div className="cr-wf-telemetry">
          <Skeleton width={120} height={18} />
          <Skeleton width={180} height={18} />
          <Skeleton width={140} height={18} />
        </div>
        <div className="cr-wf-split">
          <div className="cr-surface" style={{ padding: '14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <Skeleton width="60%" height={14} />
            <Skeleton width="100%" height={38} />
            <Skeleton width="100%" height={38} />
            <Skeleton width="100%" height={38} />
            <Skeleton width="100%" height={38} />
            <Skeleton width="100%" height={38} />
          </div>
          <SkeletonTableRows rows={5} cols={4} />
        </div>
      </div>
    );
  }

  if (!campaign && error) {
    return (
      <div className="cr-container-wide">
        <EmptyState
          icon={<Radio size={18} strokeWidth={1.5} aria-hidden="true" />}
          title="Unable to load Operation IronHorizon"
          description={error}
          action={
            <button type="button" onClick={() => void loadCampaign()} className="btn-primary">
              Retry Connection
            </button>
          }
        />
      </div>
    );
  }

  const xpProgressPct = summary
    ? summary.nextRankXp
      ? Math.min(100, Math.round((summary.totalXp / summary.nextRankXp) * 100))
      : 100
    : 0;

  const arsenalTotal = sectorMap.get('ARSENAL')?.missions.length || 6;
  const recommendedSector = recommendedSectorId ? sectorMap.get(recommendedSectorId) || null : null;

  const trackClearedSummary = (trackId: TrackTab): string => {
    const list = orderedSectors.filter((s) => {
      if (trackId === 'INTERVIEW') return s.track !== 'BLACK_VAULT' && !s.isStandalone;
      if (trackId === 'ACT1') return s.tier === 1;
      if (trackId === 'ACT2') return s.tier === 2;
      if (trackId === 'ACT3') return s.tier === 3;
      if (trackId === 'ARSENAL') return s.isStandalone;
      return false;
    });
    if (trackId === 'ARSENAL') {
      const ars = sectorMap.get('ARSENAL');
      return ars ? `${ars.playableMainSolved}/${ars.playableMainTotal}` : '0/0';
    }
    const done = list.filter(
      (s) => s.status === 'cleared' || s.status === 'conquered' || s.status === 'skipped'
    ).length;
    return `${done}/${list.length}`;
  };

  const renderMissionRow = (mission: CampaignMission, displayIndex: number) => {
    const isBoss = mission.missionType === 'boss' || mission.isBossHidden;
    const bossAdminOverride = Boolean(mission.isBossHiddenForPlayers && isAdmin);
    const hiddenLocked = mission.isRedacted;
    const isSolved = mission.status === 'solved';
    const isAttempted = mission.status === 'attempted';
    const isPlayable = mission.isPlayable && !mission.missionLocked && !hiddenLocked;
    const isNextUp = mission.id === nextRecommendedMissionId;
    const isJoint = mission.requiredSectors.length > 0;
    const isSideRecon = !isBoss && !isJoint && mission.missionType === 'side_quest';
    const tierStyle = getWorkspaceTierStyle(mission.problemRating);
    const isLaunching = launchingMissionId === mission.id;
    const isConfirmingRemove = confirmRemoveMissionId === mission.id;

    const rowClasses = [
      'cr-wf-mission-row',
      isBoss ? 'is-boss' : isNextUp && !isSolved ? 'is-next' : '',
    ]
      .filter(Boolean)
      .join(' ');

    const nodeToneClass = isSolved
      ? 'is-solved'
      : isBoss
      ? 'is-boss'
      : isAttempted || isNextUp
      ? 'is-active'
      : mission.missionLocked || hiddenLocked
      ? 'is-locked'
      : '';

    return (
      <div key={mission.id} className={rowClasses}>
        <div className="cr-wf-mission-main">
          <div className="cr-wf-mission-track">
            <div className={`cr-wf-mission-node ${nodeToneClass}`} aria-hidden="true">
              {isSolved ? (
                <CheckCircle2 size={15} strokeWidth={1.5} />
              ) : isBoss ? (
                hiddenLocked ? (
                  <EyeOff size={14} strokeWidth={1.5} />
                ) : (
                  <Skull size={15} strokeWidth={1.5} />
                )
              ) : mission.missionLocked ? (
                <Lock size={13} strokeWidth={1.5} />
              ) : isAttempted ? (
                <CircleDot size={14} strokeWidth={1.5} />
              ) : isJoint ? (
                <Link2 size={14} strokeWidth={1.5} />
              ) : isSideRecon ? (
                <Compass size={14} strokeWidth={1.5} />
              ) : (
                String(displayIndex).padStart(2, '0')
              )}
            </div>
          </div>

          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {/* Status & Codename Strip */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '7px', flexWrap: 'wrap' }}>
              {isBoss && (
                <span className="cr-wf-badge cr-wf-tone-danger">Final Boss</span>
              )}
              {!isBoss && isJoint && (
                <span className="cr-wf-badge cr-wf-tone-amber">Joint Op</span>
              )}
              {!isBoss && isSideRecon && (
                <span className="cr-wf-badge cr-wf-tone-info">Recon</span>
              )}
              {!isBoss && (
                <span className="cr-mono cr-tabular" style={{ fontSize: '11.5px', fontWeight: 600, color: 'var(--text-secondary)' }}>
                  {mission.codename}
                </span>
              )}
              {isNextUp && !isSolved && !isAttempted && (
                <span className="cr-wf-badge cr-wf-tone-amber">Next Objective</span>
              )}
              {isAttempted && !isSolved && (
                <span className="cr-wf-badge cr-wf-tone-amber">In Progress</span>
              )}
              {isSolved && (
                <span className="cr-wf-badge cr-wf-tone-success">Cleared</span>
              )}
              {bossAdminOverride && (
                <span className="cr-wf-badge cr-wf-tone-danger">Admin Override</span>
              )}
            </div>

            {/* Mission Title */}
            <div>
              {isPlayable ? (
                <button
                  type="button"
                  disabled={isLaunching}
                  onClick={() => void launchMissionDirectly(mission)}
                  className="cr-wf-mission-title"
                >
                  {mission.problemTitle}
                </button>
              ) : (
                <span
                  className={hiddenLocked ? 'cr-wf-text-danger' : undefined}
                  style={{
                    fontSize: '14px',
                    fontWeight: 600,
                    color: hiddenLocked ? undefined : 'var(--text-primary)',
                  }}
                >
                  {hiddenLocked ? 'Classified Citadel Objective' : mission.problemTitle}
                </span>
              )}
            </div>

            {/* Field Radio Hook */}
            {hiddenLocked ? (
              <div style={{ fontSize: '12.5px', lineHeight: 1.5, color: 'var(--text-secondary)', maxWidth: '72ch' }}>
                Clear every Primary Operation in this division to decrypt Final Boss telemetry.
              </div>
            ) : (
              (() => {
                const match = mission.storyHook.trim().match(/^([A-Z0-9.\s[\]-]{2,32}):\s*(.+)$/);
                if (match) {
                  const [, rawSpk, body] = match;
                  const tone = getSpeakerTone(rawSpk);
                  return (
                    <div className="cr-wf-hook-line">
                      <span
                        className={`cr-mono cr-wf-text-${tone}`}
                        style={{ fontSize: '11px', fontWeight: 600, flexShrink: 0 }}
                      >
                        {rawSpk.trim()}:
                      </span>
                      <span>{body}</span>
                    </div>
                  );
                }
                return (
                  <div style={{ fontSize: '12.5px', lineHeight: 1.5, color: 'var(--text-secondary)', maxWidth: '72ch' }}>
                    {mission.storyHook}
                  </div>
                );
              })()
            )}

            {/* Gate Chips & Optional Concept Tags */}
            {((mission.missingAgents.length > 0 && !hiddenLocked) ||
              (showMissionTags && !hiddenLocked && mission.tags.length > 0)) && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginTop: '4px' }}>
                {mission.missingAgents.map((gate) => (
                  <button
                    key={gate.sectorId}
                    type="button"
                    onClick={() =>
                      selectDivision(gate.sectorId, { panMap: viewMode === 'map', scrollToStage: false })
                    }
                    className="cr-wf-chip-btn is-amber"
                  >
                    <Link2 size={12} strokeWidth={1.5} aria-hidden="true" />
                    Conquer <span className="cr-mono">{gate.code}</span> {gate.agentName} (Boss)
                    <ArrowRight size={12} strokeWidth={1.5} aria-hidden="true" />
                  </button>
                ))}
                {showMissionTags &&
                  mission.tags.map((t) => (
                    <span key={t} className="cr-wf-badge cr-wf-tone-neutral">
                      {t}
                    </span>
                  ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Monospace Telemetry + Action */}
        <div className="cr-wf-ops-row-right">
          <div className="cr-wf-ops-row-meta">
            {mission.complexityConstraint && !hiddenLocked && (
              <span
                className="cr-mono cr-tabular"
                style={{
                  fontSize: '11.5px',
                  padding: '2px 8px',
                  borderRadius: '6px',
                  background: 'var(--bg-tertiary)',
                  border: '1px solid var(--border-subtle)',
                  color: 'var(--text-primary)',
                  fontWeight: 500,
                }}
              >
                {mission.complexityConstraint}
              </span>
            )}
            {mission.problemRating && !hiddenLocked && (
              <span className={`cr-pl-tier ${tierStyle.toneClass}`}>
                <span
                  aria-hidden="true"
                  className="cr-pl-tier-dot"
                  style={{ background: tierStyle.dotColor }}
                />
                {tierStyle.label}
                <span className="cr-pl-tier-rating cr-tabular">{tierStyle.rating}</span>
              </span>
            )}
            <span
              className="cr-mono cr-tabular cr-wf-text-amber"
              style={{ fontSize: '12px', fontWeight: 600 }}
            >
              +{mission.xpReward} XP
            </span>
          </div>

          <div className="cr-wf-ops-row-actions">
            {isAdmin &&
              (isConfirmingRemove ? (
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <button
                    type="button"
                    onClick={() => void handleRemoveMission(mission.sectorId, mission.id, mission.problemTitle)}
                    className="btn-danger"
                    style={{ padding: '5px 9px', fontSize: '12px' }}
                  >
                    Confirm Remove
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmRemoveMissionId(null)}
                    className="btn-secondary"
                    style={{ padding: '5px 9px', fontSize: '12px' }}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmRemoveMissionId(mission.id)}
                  title="Remove mission from slot"
                  aria-label={`Remove ${mission.problemTitle}`}
                  className="btn-danger"
                  style={{ padding: '6px 9px' }}
                >
                  <Trash2 size={14} strokeWidth={1.5} aria-hidden="true" />
                </button>
              ))}

            {isPlayable ? (
              <button
                type="button"
                disabled={isLaunching}
                onClick={() => void launchMissionDirectly(mission)}
                className={isSolved ? 'btn-success' : isBoss ? 'btn-danger' : 'btn-primary'}
                style={{ minWidth: '112px', fontSize: '12.5px', padding: '6px 12px' }}
              >
                {isSolved ? (
                  <RotateCcw size={13} strokeWidth={1.5} aria-hidden="true" />
                ) : (
                  <Play size={13} strokeWidth={1.5} aria-hidden="true" />
                )}
                {isLaunching
                  ? 'Opening...'
                  : isSolved
                  ? 'Replay'
                  : isBoss
                  ? 'Engage Boss'
                  : isAttempted
                  ? 'Continue'
                  : 'Deploy'}
              </button>
            ) : !mission.isPlayable && !hiddenLocked && isAdmin ? (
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
                className={`cr-wf-badge ${hiddenLocked ? 'cr-wf-tone-danger' : 'cr-wf-tone-neutral'}`}
                style={{ minWidth: '94px', justifyContent: 'center', padding: '4px 10px' }}
              >
                {hiddenLocked ? 'Classified' : !mission.isPlayable ? 'Planned Slot' : 'Locked'}
              </span>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="cr-container-wide" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      {/* ==================== 1. COMPACT COMMAND HEADER ==================== */}
      <div className="cr-wf-header">
        <div style={{ minWidth: 0 }}>
          <h1 className="cr-wf-h1">Operation IronHorizon</h1>
          <p className="cr-wf-subtitle">
            Structured DSA campaign across interconnected divisions, joint operations, and unmarked Live-Fire gates.
          </p>
        </div>

        <div className="cr-wf-header-actions">
          <button
            type="button"
            aria-pressed={audioEnabled}
            aria-label={audioEnabled ? 'Mute tactical audio' : 'Unmute tactical audio'}
            title={audioEnabled ? 'Tactical Audio: On (click to mute)' : 'Tactical Audio: Muted (click to enable)'}
            onClick={toggleAudio}
            className="btn-secondary"
            style={{ fontSize: '12.5px' }}
          >
            {audioEnabled ? (
              <Volume2 size={14} strokeWidth={1.5} className="cr-wf-text-amber" aria-hidden="true" />
            ) : (
              <VolumeX size={14} strokeWidth={1.5} aria-hidden="true" />
            )}
            <span>{audioEnabled ? 'Audio: On' : 'Audio: Off'}</span>
          </button>

          <button
            type="button"
            onClick={() => setLocatorOpen(true)}
            className="btn-secondary"
            style={{ fontSize: '12.5px' }}
          >
            <Compass size={14} strokeWidth={1.5} className="cr-wf-text-amber" aria-hidden="true" />
            Locate Division
            <kbd className="cr-wf-kbd cr-kbd-desktop-only">Ctrl+K</kbd>
          </button>

          <button
            type="button"
            aria-expanded={showStoryRibbon}
            onClick={() => {
              playNodeSelect();
              setShowStoryRibbon((v) => !v);
            }}
            className="btn-secondary"
            style={{ fontSize: '12.5px' }}
          >
            <Radio size={14} strokeWidth={1.5} aria-hidden="true" />
            Campaign Brief
            {showStoryRibbon ? (
              <ChevronUp size={14} strokeWidth={1.5} aria-hidden="true" />
            ) : (
              <ChevronDown size={14} strokeWidth={1.5} aria-hidden="true" />
            )}
          </button>

          {recommendedSector && (
            <button
              type="button"
              onClick={() =>
                selectDivision(recommendedSector.id, {
                  panMap: viewMode === 'map',
                  scrollToStage: viewMode === 'map',
                })
              }
              className="btn-primary"
              style={{ fontSize: '12.5px' }}
            >
              Continue <span className="cr-mono">{recommendedSector.code}</span>
              <ArrowRight size={14} strokeWidth={1.5} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* ==================== 2. SINGLE-ROW CAMPAIGN TELEMETRY ==================== */}
      {summary && (
        <div className="cr-wf-telemetry">
          <div className="cr-wf-telemetry-group">
            <span className="cr-wf-badge cr-wf-tone-amber">{summary.rankTitle}</span>

            <div className="cr-wf-telemetry-item">
              <div
                role="progressbar"
                aria-label="Campaign XP progress toward next rank"
                aria-valuenow={summary.totalXp}
                aria-valuemin={0}
                aria-valuemax={Math.max(1, summary.nextRankXp ?? summary.totalXp)}
                className="cr-wf-progress-track"
              >
                <div className="cr-wf-progress-fill cr-xp-bar-fill" style={{ width: `${xpProgressPct}%` }} />
              </div>
              <span className="cr-mono cr-tabular" style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)' }}>
                {summary.totalXp}
                {summary.nextRankXp ? ` / ${summary.nextRankXp} XP` : ' XP (MAX)'}
              </span>
              {summary.nextRankTitle && (
                <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                  Next: {summary.nextRankTitle}
                </span>
              )}
            </div>

            <span className="cr-wf-telemetry-sep" aria-hidden="true" />

            <span className="cr-wf-telemetry-item">
              Cleared
              <strong className="cr-mono cr-tabular" style={{ color: 'var(--text-primary)' }}>
                {summary.clearedSectors ?? summary.conqueredSectors}/{summary.totalSectors}
              </strong>
            </span>

            <span className="cr-wf-telemetry-sep" aria-hidden="true" />

            <span className="cr-wf-telemetry-item">
              Mastered
              <strong className="cr-mono cr-tabular" style={{ color: 'var(--verdict-ac-text)' }}>
                {summary.conqueredSectors}/{summary.totalSectors}
              </strong>
            </span>

            <span className="cr-wf-telemetry-sep" aria-hidden="true" />

            <span className="cr-wf-telemetry-item">
              Missions
              <strong className="cr-mono cr-tabular" style={{ color: 'var(--text-primary)' }}>
                {summary.solvedMissions}/{summary.totalPlayableMissions}
              </strong>
            </span>
          </div>

          <button
            type="button"
            onClick={() => handleTrackChange('ARSENAL')}
            className="cr-wf-telemetry-btn"
            title="Jump to Live-Fire Arsenal Range"
          >
            <Flame size={14} strokeWidth={1.5} className="cr-wf-text-amber" aria-hidden="true" />
            <span>Arsenal Range</span>
            <span className="cr-mono cr-tabular cr-wf-text-amber" style={{ fontWeight: 600 }}>
              {summary.arsenalSolved}/{arsenalTotal}
            </span>
            {summary.nextArsenalThreshold && (
              <span className="cr-mono cr-tabular" style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>
                (Gate {summary.nextArsenalThreshold})
              </span>
            )}
          </button>
        </div>
      )}

      {/* ==================== 3. COLLAPSIBLE CAMPAIGN BRIEF ==================== */}
      <AnimatePresence initial={false}>
        {showStoryRibbon && (
          <motion.div
            key="campaign-brief-ribbon"
            initial={shouldReduceMotion ? false : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: -4 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.18, ease: EASE_OUT_EXPO }}
            className="cr-wf-story-panel"
          >
            <div className="cr-wf-story-head">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <span className="cr-mono" style={{ fontSize: '11.5px', fontWeight: 600, color: 'var(--text-primary)' }}>
                  ENCRYPTED COMMS : TASK FORCE IRONHORIZON
                </span>
                <span className="cr-wf-badge cr-wf-tone-danger">Hostile: Viktor Kane · Obsidian Eclipse</span>
              </div>
              <span className="cr-mono" style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>
                Squad: CPT. VANCE · LT. ARIA · SGT. KNOX · GHOST-7
              </span>
            </div>

            <div className="cr-wf-act-grid">
              {[
                {
                  track: 'ACT1' as TrackTab,
                  act: 'Act I — Border Breach',
                  summary:
                    "Reboot darkened Outpost Zero, smash through Viktor Kane's Northern Border Wall, clear Bunker One and the flooded Red Dam, splice the tunnel cables, and crack the Outer Firewall guarding IronCore.",
                  ids: ['N01', 'N02', 'N03', 'N04', 'N05', 'N06', 'N07', 'N08', 'N09'],
                },
                {
                  track: 'ACT2' as TrackTab,
                  act: 'Act II — Operation IronCore',
                  summary:
                    "Rappel deep inside Kane's underground IronCore missile complex, break rotated blast locks and server trees, pull trapped Bravo Squad out of the flooded tunnels, and shatter the central command vault.",
                  ids: ['N10', 'N11', 'N12', 'N13', 'N14', 'N15', 'N16', 'N17', 'N18', 'N19', 'N20', 'N21', 'N22'],
                },
                {
                  track: 'ACT3' as TrackTab,
                  act: 'Act III — Citadel Zero',
                  summary:
                    "Storm the blizzard-lashed peak of Citadel Zero, patch hijacked missile firmware, outsmart Kane's counterfeit broadcasts, shatter the Mass Prime Shield Array, and pull the launch abort switch.",
                  ids: ['N23', 'N24', 'N25', 'N26', 'N27', 'N28', 'N29'],
                },
              ].map((stage) => {
                const cleared = stage.ids.filter((id) => {
                  const st = sectorMap.get(id)?.status;
                  return st === 'cleared' || st === 'conquered' || st === 'skipped';
                }).length;
                const pct = Math.round((cleared / stage.ids.length) * 100);
                return (
                  <button
                    key={stage.act}
                    type="button"
                    aria-pressed={activeTrack === stage.track}
                    onClick={() => handleTrackChange(stage.track)}
                    className="cr-wf-act-cell"
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', width: '100%' }}>
                      <span style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--text-primary)' }}>
                        {stage.act}
                      </span>
                      <span className="cr-mono cr-tabular" style={{ fontSize: '11.5px', fontWeight: 600, color: 'var(--text-secondary)' }}>
                        {cleared}/{stage.ids.length}
                      </span>
                    </div>
                    <div className="cr-wf-progress-track" style={{ width: '100%', height: '3px' }}>
                      <div className="cr-wf-progress-fill is-success" style={{ width: `${pct}%` }} />
                    </div>
                    <div style={{ fontSize: '12.5px', lineHeight: 1.5, color: 'var(--text-secondary)' }}>
                      {stage.summary}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="cr-wf-transcript">
              {renderDialogueLine('[FORWARD COMMAND : EASTERN DEFENSE GRID]', 'ribbon-0')}
              {renderDialogueLine(
                'CPT. VANCE: "Former defense chief Viktor Kane just turned our own security grid against us under Obsidian Eclipse. Three border outposts went dark in seconds, Bravo Squad is cut off behind the wall, and his missile clock at Citadel Zero is already ticking."',
                'ribbon-1'
              )}
              {renderDialogueLine(
                'LT. ARIA: "Every division between here and the mountain peak runs a different digital lock. Crack each sector in order and we can trace Kane straight from the border wall down into IronCore and up to the launch deck."',
                'ribbon-2'
              )}
              {renderDialogueLine(
                'SGT. KNOX: "Don\'t rely on chapter labels alone, Ghost-7. Drop into Hangar Delta\'s Live-Fire Range between acts—solving unmarked emergencies under pressure keeps your reflexes sharp when Kane throws curveballs."',
                'ribbon-3'
              )}
              {renderDialogueLine(
                'VIKTOR KANE [INTERCEPT]: "Task Force IronHorizon... so Vance finally brought Ghost-7 out of the shadows. Twenty-nine fortified zones stand between your little squad and my launch console. Come break them—if you can."',
                'ribbon-4'
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {error && (
        <InlineNotice variant="error" onDismiss={() => setError(null)}>
          {error}
        </InlineNotice>
      )}

      {/* ==================== 4. UNIFIED CAMPAIGN TOOLBAR ==================== */}
      <div className="cr-wf-toolbar">
        <div className="cr-wf-track-strip" role="group" aria-label="Campaign arc filter">
          {TRACK_TABS.map((t) => {
            const active = activeTrack === t.id;
            return (
              <button
                key={t.id}
                type="button"
                aria-pressed={active}
                onClick={() => handleTrackChange(t.id)}
                className="cr-wf-tab-btn"
              >
                <span>{t.label}</span>
                <span className="cr-mono cr-tabular" style={{ fontSize: '11px', opacity: 0.85 }}>
                  {trackClearedSummary(t.id)}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            aria-pressed={includeVaultOnMap}
            onClick={() => {
              const next = !showBlackVault;
              setShowBlackVault(next);
              if (next) {
                setActiveTrack('BLACK_VAULT');
                const firstVault = orderedSectors.find((s) => s.track === 'BLACK_VAULT');
                if (firstVault) selectDivision(firstVault.id, { panMap: viewMode === 'map' });
              } else if (activeTrack === 'BLACK_VAULT') {
                handleTrackChange('INTERVIEW');
              }
            }}
            className="cr-wf-tab-btn"
          >
            {includeVaultOnMap ? 'Black-Vault: Shown' : '+ Black-Vault (Opt)'}
          </button>
        </div>

        <div className="cr-wf-toolbar-right">
          {viewMode === 'map' && (
            <div className="cr-wf-zoom-group" role="group" aria-label="Map zoom controls">
              <button
                type="button"
                onClick={() => {
                  setIsFitZoom(false);
                  setMapZoomPct((z) => Math.max(45, z - 15));
                }}
                title="Zoom Out"
                aria-label="Zoom out map"
                className="cr-wf-zoom-btn"
              >
                <ZoomOut size={14} strokeWidth={1.5} aria-hidden="true" />
              </button>
              <span
                className="cr-wf-zoom-btn cr-mono cr-tabular"
                style={{ cursor: 'default', minWidth: '52px', color: 'var(--text-primary)' }}
              >
                {mapZoomPct}%
              </span>
              <button
                type="button"
                onClick={() => {
                  setIsFitZoom(false);
                  setMapZoomPct((z) => Math.min(135, z + 15));
                }}
                title="Zoom In"
                aria-label="Zoom in map"
                className="cr-wf-zoom-btn"
              >
                <ZoomIn size={14} strokeWidth={1.5} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-pressed={isFitZoom}
                onClick={handleFitZoom}
                className="cr-wf-zoom-btn"
              >
                Fit
              </button>
            </div>
          )}

          <div className="cr-wf-seg-group" role="tablist" aria-label="Warfare layout mode">
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'map'}
              onClick={() => {
                playNodeSelect();
                setViewMode('map');
                if (selectedSector) {
                  clearScheduledTimers();
                  mapPanTimerRef.current = window.setTimeout(() => {
                    scrollMapToSector(selectedSector.mapX, selectedSector.mapY, 'auto');
                    mapPanTimerRef.current = null;
                  }, 30);
                }
              }}
              className="cr-wf-seg-btn"
            >
              <MapIcon size={14} strokeWidth={1.5} aria-hidden="true" />
              Tactical Map
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'campaign'}
              onClick={() => {
                playNodeSelect();
                setViewMode('campaign');
              }}
              className="cr-wf-seg-btn"
            >
              <ListTree size={14} strokeWidth={1.5} aria-hidden="true" />
              Division List
            </button>
          </div>
        </div>
      </div>

      {/* ==================== 5. INTERACTIVE TACTICAL MAP VIEW ==================== */}
      {viewMode === 'map' && (
        <TacticalMapCanvas
          viewportRef={mapViewportRef}
          mapWidth={mapWidth}
          mapHeight={mapHeight}
          mapZoomPct={mapZoomPct}
          includeVaultOnMap={includeVaultOnMap}
          mapSectors={mapSectors}
          sectorMap={sectorMap}
          selectedSectorId={selectedSector?.id || null}
          recommendedSectorId={recommendedSectorId}
          activeTrack={activeTrack}
          briefedSectors={briefedSectors}
          onSelectSector={handleCanvasSelectSector}
          onInspectOperations={(id) => selectDivision(id, { panMap: false, scrollToStage: true })}
          onBottomBoundaryScroll={handleMapBottomHandoff}
        />
      )}

      {/* ==================== 6. MASTER-DETAIL CAMPAIGN STAGE ==================== */}
      <div className={viewMode === 'campaign' ? 'cr-wf-split' : undefined}>
        {/* Mobile Compact Division Selector Strip (Campaign Mode <= 1024px) */}
        {viewMode === 'campaign' && (
          <div className="cr-wf-mobile-rail" aria-label="Division selector">
            {railGroups.flatMap((g) => g.items).map((sec) => {
              const isSelected = selectedSector?.id === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  aria-current={isSelected ? 'true' : undefined}
                  onClick={() => selectDivision(sec.id)}
                  className="cr-wf-tab-btn"
                  style={
                    isSelected
                      ? {
                          background: 'var(--accent-amber-bg)',
                          borderColor: 'var(--accent-amber-border)',
                          color: 'var(--accent-amber-text)',
                        }
                      : undefined
                  }
                >
                  <span className="cr-mono cr-tabular" style={{ fontWeight: 700 }}>
                    {sec.code}
                  </span>
                  <span>{sec.agentName}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Desktop Sticky Left Division Rail */}
        {viewMode === 'campaign' && (
          <aside className="cr-wf-rail" aria-label="Campaign divisions">
            {railGroups.map((group) => {
              const pct = group.total > 0 ? Math.round((group.cleared / group.total) * 100) : 0;
              return (
                <div key={group.key} className="cr-wf-rail-group">
                  <div className="cr-wf-rail-group-hdr">
                    <h3 style={{ margin: 0, font: 'inherit', color: 'inherit' }}>{group.meta.title}</h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <div className="cr-wf-progress-track" style={{ width: '40px', height: '3px' }}>
                        <div className="cr-wf-progress-fill is-success" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="cr-mono cr-tabular">
                        {group.cleared}/{group.total}
                      </span>
                    </div>
                  </div>

                  <div className="cr-wf-rail-list">
                    {group.items.map((sec) => {
                      const isSelected = selectedSector?.id === sec.id;
                      const isConquered = sec.status === 'conquered';
                      const isCleared = sec.status === 'cleared';
                      const isSkipped = sec.status === 'skipped' || sec.status === 'recon';
                      const isLocked = sec.status === 'locked';
                      const nodeClass = isConquered
                        ? 'is-conquered'
                        : isCleared
                        ? 'is-cleared'
                        : isSkipped
                        ? 'is-info'
                        : isLocked
                        ? ''
                        : 'is-active';

                      return (
                        <button
                          key={sec.id}
                          type="button"
                          aria-current={isSelected ? 'true' : undefined}
                          onClick={() => selectDivision(sec.id)}
                          className="cr-wf-rail-item"
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                            <div className="cr-wf-rail-spine" aria-hidden="true">
                              <span className={`cr-wf-rail-node ${nodeClass}`}>
                                {isConquered ? (
                                  <ShieldCheck size={12} strokeWidth={1.5} aria-hidden="true" />
                                ) : isCleared || isSkipped ? (
                                  <Check size={12} strokeWidth={1.5} aria-hidden="true" />
                                ) : isLocked ? (
                                  <Lock size={11} strokeWidth={1.5} aria-hidden="true" />
                                ) : (
                                  <CircleDot size={11} strokeWidth={1.5} aria-hidden="true" />
                                )}
                              </span>
                            </div>

                            <span
                              className="cr-mono cr-tabular"
                              style={{
                                fontSize: '12px',
                                fontWeight: 700,
                                color: isLocked ? 'var(--text-secondary)' : 'var(--text-primary)',
                                flexShrink: 0,
                              }}
                            >
                              {sec.code}
                            </span>

                            <div style={{ minWidth: 0 }}>
                              <div
                                style={{
                                  fontSize: '13px',
                                  fontWeight: isSelected ? 600 : 500,
                                  color: isLocked ? 'var(--text-secondary)' : 'var(--text-primary)',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                {sec.agentName}
                              </div>
                              {sec.arsenalRequiredCount > 0 && (
                                <div className="cr-mono cr-tabular" style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                                  Gate {Math.min(sec.userArsenalSolved, sec.arsenalRequiredCount)}/{sec.arsenalRequiredCount} ARS
                                </div>
                              )}
                            </div>
                          </div>

                          <span
                            className={`cr-mono cr-tabular ${isConquered ? 'cr-wf-text-success' : isCleared ? 'cr-wf-text-info' : ''}`}
                            style={{
                              fontSize: '12px',
                              fontWeight: 600,
                              color: isConquered || isCleared ? undefined : 'var(--text-secondary)',
                              flexShrink: 0,
                            }}
                          >
                            {sec.playableMainSolved}/{sec.playableMainTotal}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </aside>
        )}

        {/* Right Active Division Stage */}
        {selectedSector ? (
          <div
            ref={opsPanelRef}
            className={`cr-wf-stage${stageFocusFlash ? ' is-focus-flash' : ''}`}
          >
            <motion.div
              key={selectedSector.id}
              initial={shouldReduceMotion ? false : { opacity: 0.35, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.18, ease: EASE_OUT_EXPO }}
            >
            {/* Division Header */}
            <div className="cr-wf-stage-header">
              <div className="cr-wf-stage-top">
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '6px' }}>
                    <span className="cr-wf-badge cr-wf-tone-neutral cr-mono cr-tabular">
                      {selectedSector.code} · {selectedSector.agentRank.toUpperCase()}
                    </span>
                    {selectedSector.status === 'cleared' ? (
                      <span className="cr-wf-badge cr-wf-tone-info">
                        <CheckCircle2 size={11} strokeWidth={1.5} aria-hidden="true" />
                        Cleared · Next Unlocked
                      </span>
                    ) : selectedSector.status === 'conquered' ? (
                      <>
                        <span className="cr-wf-badge cr-wf-tone-success">
                          <ShieldCheck size={11} strokeWidth={1.5} aria-hidden="true" />
                          Conquered
                        </span>
                        {selectedSector.badgeTitle && (
                          <span className="cr-wf-badge cr-wf-tone-amber">
                            <Award size={11} strokeWidth={1.5} aria-hidden="true" />
                            {selectedSector.badgeTitle}
                          </span>
                        )}
                      </>
                    ) : (
                      <span className={`cr-wf-badge cr-wf-tone-${getSectorStatusMeta(selectedSector).tone}`}>
                        {getSectorStatusMeta(selectedSector).label}
                      </span>
                    )}
                    <span className="cr-mono" style={{ fontSize: '11.5px', fontWeight: 500, color: 'var(--text-secondary)' }}>
                      {selectedSector.codename}
                    </span>
                  </div>

                  <h2 className="cr-wf-h2">{selectedSector.agentName}</h2>
                  <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                    {selectedSector.subtitle}
                  </div>
                </div>

                <div className="cr-wf-stage-actions">
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <button
                      type="button"
                      disabled={!prevSector}
                      onClick={() => prevSector && selectDivision(prevSector.id, { panMap: viewMode === 'map' })}
                      className="btn-secondary"
                      style={{ fontSize: '12px', padding: '6px 10px' }}
                    >
                      <ChevronLeft size={14} strokeWidth={1.5} aria-hidden="true" />
                      <span className="cr-mono cr-tabular">{prevSector ? prevSector.code : 'Start'}</span>
                    </button>

                    <button
                      type="button"
                      disabled={!nextSector}
                      onClick={() => nextSector && selectDivision(nextSector.id, { panMap: viewMode === 'map' })}
                      className="btn-secondary"
                      style={{ fontSize: '12px', padding: '6px 10px' }}
                    >
                      <span className="cr-mono cr-tabular">{nextSector ? nextSector.code : 'End'}</span>
                      <ChevronRight size={14} strokeWidth={1.5} aria-hidden="true" />
                    </button>
                  </div>

                  {selectedSector.isSkippable &&
                    selectedSector.status !== 'conquered' &&
                    selectedSector.status !== 'cleared' && (
                    <button
                      type="button"
                      disabled={togglingSkip}
                      title="Bypass Bootcamp to unlock Act I (N01) immediately. Reversible anytime."
                      onClick={() => void handleToggleSkip(selectedSector)}
                      className="btn-secondary"
                      style={{ fontSize: '12px', padding: '6px 11px' }}
                    >
                      {selectedSector.isSkipped ? (
                        <RotateCcw size={13} strokeWidth={1.5} aria-hidden="true" />
                      ) : (
                        <Sparkles size={13} strokeWidth={1.5} className="cr-wf-text-amber" aria-hidden="true" />
                      )}
                      {selectedSector.isSkipped ? 'Restore Bootcamp' : 'Fast-Forward Bypass'}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => openCaseFileForSector(selectedSector)}
                    className="btn-secondary"
                    style={{ fontSize: '12.5px', padding: '6px 12px' }}
                  >
                    <BookOpen size={14} strokeWidth={1.5} className="cr-wf-text-amber" aria-hidden="true" />
                    Field Dossier
                    {!briefedSectors.has(selectedSector.id) && (
                      <span className="cr-wf-badge cr-wf-tone-amber" style={{ padding: '0 6px' }}>
                        Unread
                      </span>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {actionNotice && (
              <div style={{ padding: '10px 18px', background: 'var(--bg-primary)' }}>
                <InlineNotice variant={actionNotice.variant} onDismiss={() => setActionNotice(null)}>
                  {actionNotice.text}
                </InlineNotice>
              </div>
            )}

            {/* Cleared-State Mastery Callout (Downstream Unlocked, Boss Mastery Optional) */}
            {selectedSector.status === 'cleared' && categorizedMissions.boss.length > 0 && (() => {
              const bossMission = categorizedMissions.boss.find((m) => m.isPlayable && !m.isRedacted && !m.missionLocked);
              const bossXp = selectedSector.bossXpReward ?? bossMission?.xpReward ?? 0;
              return (
                <div className="cr-wf-cleared-strip">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: 'var(--text-primary)' }}>
                    <CheckCircle2 size={16} strokeWidth={1.5} className="cr-wf-text-info" style={{ flexShrink: 0 }} aria-hidden="true" />
                    <div>
                      <strong>Core Ops Cleared — Downstream Unlocked.</strong>{' '}
                      <span style={{ color: 'var(--text-secondary)' }}>
                        Defeat the decrypted Division Boss to earn full mastery status
                        {bossXp > 0 ? ` (+${bossXp} XP)` : ''} and Joint Ops clearance.
                      </span>
                    </div>
                  </div>
                  {bossMission && (
                    <button
                      type="button"
                      disabled={launchingMissionId === bossMission.id}
                      onClick={() => void launchMissionDirectly(bossMission)}
                      className="btn-danger"
                      style={{ fontSize: '12px', padding: '5px 12px' }}
                    >
                      <Skull size={13} strokeWidth={1.5} aria-hidden="true" />
                      Engage Boss{bossXp > 0 ? ` (+${bossXp} XP)` : ''}
                    </button>
                  )}
                </div>
              );
            })()}

            {/* Lock / Arsenal Gate Notice Strip */}
            {selectedSector.status === 'locked' && (
              <div className="cr-wf-lock-strip">
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: 'var(--text-primary)' }}>
                  <Shield size={16} strokeWidth={1.5} className="cr-wf-text-amber" style={{ flexShrink: 0 }} aria-hidden="true" />
                  <div>
                    {selectedSector.lockReason === 'arsenal' || selectedSector.lockReason === 'both' ? (
                      <>
                        <strong>Arsenal Readiness Checkpoint:</strong> Solve{' '}
                        <strong className="cr-mono cr-tabular">{selectedSector.arsenalMissing}</strong> more drill(s) (
                        <span className="cr-mono cr-tabular">
                          {selectedSector.userArsenalSolved}/{selectedSector.arsenalRequiredCount}
                        </span>
                        ) in the Arsenal Range — practicing unmarked problems between chapters keeps pattern recognition sharp.
                      </>
                    ) : (
                      <>
                        <strong>Prerequisite Clearance Needed:</strong> Clear core operations in division(s){' '}
                        <strong className="cr-mono">{selectedSector.prerequisites.join(', ')}</strong> first.
                      </>
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {selectedSector.prerequisites.map((pid) => {
                    const pSec = sectorMap.get(pid);
                    if (!pSec || isSectorAdvanced(pSec.status)) return null;
                    return (
                      <button
                        key={pid}
                        type="button"
                        onClick={() => selectDivision(pid, { panMap: viewMode === 'map' })}
                        className="btn-secondary"
                        style={{ fontSize: '12px', padding: '5px 11px' }}
                      >
                        Go to <span className="cr-mono">{pSec.code}</span> {pSec.agentName}
                        <ArrowRight size={13} strokeWidth={1.5} aria-hidden="true" />
                      </button>
                    );
                  })}
                  {selectedSector.arsenalLocked && (
                    <button
                      type="button"
                      onClick={() => selectDivision('ARSENAL', { panMap: viewMode === 'map' })}
                      className="btn-primary"
                      style={{ fontSize: '12px', padding: '5px 11px' }}
                    >
                      <Flame size={13} strokeWidth={1.5} aria-hidden="true" />
                      Enter Arsenal Range
                      <ArrowRight size={13} strokeWidth={1.5} aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Field Briefing Section (Spoiler-Safe Transmission Beats) */}
            {(() => {
              const secTx = parseSectorTransmission(selectedSector.storyBrief, selectedSector.code);
              const hasFooterMeta =
                selectedSector.unlocksCrossMissions.length > 0 ||
                (showMissionTags && !selectedSector.isStandalone && selectedSector.topics.length > 0);
              return (
                <div className="cr-wf-brief-section">
                  <TransmissionBriefing
                    transmissionKey={`sector-${selectedSector.id}`}
                    channelLabel={secTx.channelLabel}
                    beats={secTx.beats}
                    mode="sector"
                    skipLabel="Skip Brief"
                    footerMeta={
                      hasFooterMeta ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                          {showMissionTags &&
                            !selectedSector.isStandalone &&
                            selectedSector.topics.map((tp) => (
                              <span key={tp} className="cr-wf-badge cr-wf-tone-neutral">
                                {tp}
                              </span>
                            ))}
                          {selectedSector.unlocksCrossMissions.map((u) => (
                            <button
                              key={`${u.sectorId}-${u.codename}`}
                              type="button"
                              onClick={() =>
                                selectDivision(u.sectorId, {
                                  panMap: viewMode === 'map',
                                  scrollToStage: viewMode === 'map',
                                })
                              }
                              className="cr-wf-chip-btn is-success"
                            >
                              Unlocks <span className="cr-mono">{u.sectorCode}</span>
                              <ArrowRight size={12} strokeWidth={1.5} aria-hidden="true" />
                            </button>
                          ))}
                        </div>
                      ) : undefined
                    }
                  />
                </div>
              );
            })()}

            {/* Operations Progress & Filter Bar */}
            <div className="cr-wf-ops-bar">
              {selectedSector.isStandalone ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    aria-pressed={arsenalTierFilter === 'ALL'}
                    onClick={() => setArsenalTierFilter('ALL')}
                    className="cr-wf-tier-pill"
                  >
                    All Tiers{' '}
                    <span className="cr-mono cr-tabular">({selectedSector.missions.length})</span>
                  </button>
                  {BATTLE_TIERS.map((bt) => {
                    const tierPreview = getWorkspaceTierStyle(bt.minRating);
                    const active = arsenalTierFilter === bt.name;
                    return (
                      <button
                        key={bt.name}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setArsenalTierFilter(bt.name)}
                        className="cr-wf-tier-pill"
                      >
                        <span
                          aria-hidden="true"
                          className="cr-pl-tier-dot"
                          style={{ background: tierPreview.dotColor }}
                        />
                        {bt.label}
                      </button>
                    );
                  })}
                </div>
              ) : (
                (() => {
                  const totalAll = selectedSector.missions.length;
                  const solvedAll = selectedSector.missions.filter((m) => m.status === 'solved').length;
                  const coreTotal = selectedSector.coreMainTotal ?? selectedSector.playableMainTotal;
                  const coreSolved = selectedSector.coreMainSolved ?? selectedSector.playableMainSolved;
                  const bossTotal = selectedSector.bossTotal ?? 0;
                  const bossSolved = selectedSector.bossSolved ?? 0;
                  const pctCore =
                    coreTotal > 0
                      ? Math.round((coreSolved / coreTotal) * 100)
                      : 0;
                  return (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                      <h3 className="cr-wf-group-title" style={{ margin: 0, color: 'var(--text-primary)' }}>
                        Operations Ledger
                      </h3>
                      <div
                        role="progressbar"
                        aria-label="Division core operations progress"
                        aria-valuenow={coreSolved}
                        aria-valuemin={0}
                        aria-valuemax={Math.max(1, coreTotal)}
                        className="cr-wf-progress-track"
                        style={{ width: '96px' }}
                      >
                        <div className="cr-wf-progress-fill" style={{ width: `${pctCore}%` }} />
                      </div>
                      <span className="cr-mono cr-tabular" style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                        <strong style={{ color: 'var(--text-primary)' }}>
                          {coreSolved}/{coreTotal}
                        </strong>{' '}
                        Core
                        {bossTotal > 0 && (
                          <>
                            {' · '}
                            <span className={bossSolved === bossTotal ? 'cr-wf-text-success' : undefined}>
                              {bossSolved === bossTotal
                                ? 'Boss Mastered'
                                : coreSolved === coreTotal
                                ? 'Boss Ready'
                                : 'Boss Locked'}
                            </span>
                          </>
                        )}
                        {' · '}
                        {solvedAll}/{totalAll} Total
                      </span>
                    </div>
                  );
                })()
              )}

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                {!selectedSector.isStandalone && (
                  <button
                    type="button"
                    aria-pressed={showMissionTags}
                    onClick={() => setShowMissionTags((v) => !v)}
                    title="Reveal or hide algorithm concept tags (kept hidden by default to prevent spoilers)"
                    className="btn-secondary"
                    style={{ fontSize: '12px', padding: '5px 10px' }}
                  >
                    <Tag size={13} strokeWidth={1.5} aria-hidden="true" />
                    {showMissionTags ? 'Tags: Visible' : 'Tags: Hidden'}
                  </button>
                )}

                {isAdmin && (
                  <button
                    type="button"
                    aria-expanded={showAdminAssign}
                    onClick={() => setShowAdminAssign((v) => !v)}
                    className="btn-secondary"
                    style={{ fontSize: '12px', padding: '5px 10px' }}
                  >
                    <Unlock size={13} strokeWidth={1.5} aria-hidden="true" />
                    {showAdminAssign ? 'Hide Admin Assign' : 'Attach / Bind Problem'}
                  </button>
                )}
              </div>
            </div>

            {/* Grouped Operations Progression List */}
            {(() => {
              let seq = 0;
              const { primary, jointSide, boss } = categorizedMissions;
              const totalVisible = primary.length + jointSide.length + boss.length;

              if (totalVisible === 0) {
                return (
                  <div style={{ padding: '16px' }}>
                    <EmptyState
                      flush
                      icon={<Compass size={18} strokeWidth={1.5} aria-hidden="true" />}
                      title="No matching operations"
                      description="No operations match the active filter in this division."
                      action={
                        selectedSector.isStandalone && arsenalTierFilter !== 'ALL' ? (
                          <button
                            type="button"
                            onClick={() => setArsenalTierFilter('ALL')}
                            className="btn-secondary"
                          >
                            Show All Tiers
                          </button>
                        ) : undefined
                      }
                    />
                  </div>
                );
              }

              if (selectedSector.isStandalone) {
                return (
                  <div>
                    <div className="cr-wf-group-hdr">
                      <h3 className="cr-wf-group-title" style={{ margin: 0 }}>Unmarked Live-Fire Drills</h3>
                      <span className="cr-mono cr-tabular" style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>
                        {primary.filter((m) => m.status === 'solved').length}/{primary.length} cleared
                      </span>
                    </div>
                    <div>{primary.map((m) => renderMissionRow(m, ++seq))}</div>
                  </div>
                );
              }

              return (
                <div>
                  {primary.length > 0 && (
                    <div>
                      <div className="cr-wf-group-hdr">
                        <h3 className="cr-wf-group-title" style={{ margin: 0 }}>
                          Primary Operations{boss.length > 0 ? ' — Unlocks Next Division & Decrypts Boss' : ''}
                        </h3>
                        <span className="cr-mono cr-tabular" style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>
                          {primary.filter((m) => m.status === 'solved').length}/{primary.length} cleared
                        </span>
                      </div>
                      <div>{primary.map((m) => renderMissionRow(m, ++seq))}</div>
                    </div>
                  )}

                  {jointSide.length > 0 && (
                    <div>
                      <div className="cr-wf-group-hdr">
                        <h3 className="cr-wf-group-title" style={{ margin: 0 }}>Joint &amp; Recon Operations</h3>
                        <span className="cr-mono cr-tabular" style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>
                          {jointSide.filter((m) => m.status === 'solved').length}/{jointSide.length} cleared
                        </span>
                      </div>
                      <div>{jointSide.map((m) => renderMissionRow(m, ++seq))}</div>
                    </div>
                  )}

                  {boss.length > 0 && (
                    <div>
                      <div className="cr-wf-group-hdr">
                        <h3 className="cr-wf-group-title" style={{ margin: 0 }}>Division Boss — Conquest Mastery &amp; Bonus XP</h3>
                        <span className="cr-mono cr-tabular" style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>
                          {boss.filter((m) => m.status === 'solved').length}/{boss.length} cleared
                        </span>
                      </div>
                      <div>{boss.map((m) => renderMissionRow(m, 0))}</div>
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Collapsible Admin Assignment Panel */}
            {isAdmin && showAdminAssign && (
              <form onSubmit={(e) => void handleAttachMission(e)} className="cr-wf-admin-form">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-primary)', fontSize: '12.5px', fontWeight: 600 }}>
                  <Unlock size={14} strokeWidth={1.5} className="cr-wf-text-amber" aria-hidden="true" />
                  <span>
                    Admin Studio: Bind or Attach Mission to <span className="cr-mono">{selectedSector.code}</span>
                  </span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '10px' }}>
                  <div>
                    <label htmlFor="wf-admin-slot" className="cr-wf-field-label">
                      Target Planned Slot (Optional)
                    </label>
                    <select
                      id="wf-admin-slot"
                      value={bindSlotId}
                      onChange={(e) => setBindSlotId(e.target.value)}
                      style={{ width: '100%', fontSize: '12.5px' }}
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
                    <label htmlFor="wf-admin-problem" className="cr-wf-field-label">
                      Platform Problem *
                    </label>
                    <select
                      id="wf-admin-problem"
                      value={attachProblemId}
                      onChange={(e) => setAttachProblemId(e.target.value)}
                      required
                      aria-required="true"
                      style={{ width: '100%', fontSize: '12.5px' }}
                    >
                      <option value="">-- Select Problem --</option>
                      {availableProblemsToAttach.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.title} ({p.difficulty})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 92px', gap: '8px' }}>
                    <div>
                      <label htmlFor="wf-admin-type" className="cr-wf-field-label">
                        Operation Type
                      </label>
                      <select
                        id="wf-admin-type"
                        value={attachType}
                        onChange={(e) => setAttachType(e.target.value as CampaignMissionType)}
                        style={{ width: '100%', fontSize: '12.5px' }}
                      >
                        <option value="main">Primary Op</option>
                        <option value="side_quest">Side / Recon Op</option>
                        <option value="boss">Final Boss</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="wf-admin-xp" className="cr-wf-field-label">
                        XP Reward
                      </label>
                      <input
                        id="wf-admin-xp"
                        type="number"
                        value={attachXp}
                        onChange={(e) => setAttachXp(Number(e.target.value))}
                        min={25}
                        max={selectedSector.isStandalone ? 75 : 600}
                        className="cr-mono cr-tabular"
                        style={{ width: '100%', fontSize: '12.5px' }}
                      />
                    </div>
                  </div>
                </div>

                {selectedSector.isStandalone && (
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                    Arsenal Live-Fire drills clamp XP rewards between <span className="cr-mono">25</span> and{' '}
                    <span className="cr-mono">75 XP</span>.
                  </div>
                )}

                {!bindSlotId && (
                  <div className="cr-grid-2">
                    <div>
                      <label htmlFor="wf-admin-codename" className="cr-wf-field-label">
                        Codename (Optional)
                      </label>
                      <input
                        id="wf-admin-codename"
                        value={attachCodename}
                        onChange={(e) => setAttachCodename(e.target.value)}
                        placeholder="e.g. CH04-OP04"
                        style={{ width: '100%', fontSize: '12.5px' }}
                      />
                    </div>
                    <div>
                      <label htmlFor="wf-admin-hook" className="cr-wf-field-label">
                        Narrative Story Hook
                      </label>
                      <input
                        id="wf-admin-hook"
                        value={attachStoryHook}
                        onChange={(e) => setAttachStoryHook(e.target.value)}
                        placeholder="Narrative Story Hook connecting to Operation IronHorizon..."
                        style={{ width: '100%', fontSize: '12.5px' }}
                      />
                    </div>
                  </div>
                )}

                <div>
                  <button
                    type="submit"
                    disabled={attaching || !attachProblemId}
                    className="btn-primary"
                    style={{ fontSize: '12.5px' }}
                  >
                    <Plus size={14} strokeWidth={1.5} aria-hidden="true" />
                    {attaching ? 'Assigning...' : bindSlotId ? 'Bind Problem to Slot' : 'Attach New Operation'}
                  </button>
                </div>
              </form>
            )}
            </motion.div>
          </div>
        ) : (
          <EmptyState
            icon={<Compass size={18} strokeWidth={1.5} aria-hidden="true" />}
            title="No division selected"
            description="Select a division from the campaign rail to inspect its mission briefings and launch problems."
          />
        )}
      </div>

      {/* ==================== MODALS ==================== */}
      <NodeLocatorModal
        isOpen={locatorOpen}
        sectors={orderedSectors}
        selectedSectorId={selectedSector?.id || null}
        recommendedSectorId={recommendedSectorId}
        onSelectSector={(id) =>
          selectDivision(id, { panMap: viewMode === 'map', scrollToStage: viewMode === 'map' })
        }
        onOpenCaseFile={(id) => {
          const sec = sectorMap.get(id);
          if (sec) openCaseFileForSector(sec);
        }}
        onClose={() => setLocatorOpen(false)}
      />

      <AgentCaseFileModal
        sector={caseFileSector}
        nextPlayableMission={
          caseFileNextPlayable
            ? { title: caseFileNextPlayable.problemTitle, codename: caseFileNextPlayable.codename }
            : null
        }
        onLaunchNextMission={
          caseFileNextPlayable
            ? () => {
                setCaseFileSector(null);
                void launchMissionDirectly(caseFileNextPlayable);
              }
            : undefined
        }
        onJumpToSector={(id) => {
          setCaseFileSector(null);
          selectDivision(id, { panMap: viewMode === 'map' });
        }}
        onClose={() => {
          setCaseFileSector(null);
        }}
      />
    </div>
  );
};

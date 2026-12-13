import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Crosshair,
  FileText,
  Lock,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  X,
} from 'lucide-react';
import { CampaignSector } from '../../types';
import { EmptyState } from '../ui/EmptyState';
import {
  getSectorArcKey,
  getSectorStatusMeta,
  useDialogFocusTrap,
  WARFARE_ARC_GROUPS,
  WarfareArcKey,
} from './warfareUtils';

export type LocatorTrackFilter =
  | 'ALL'
  | 'INTERVIEW_FRONT'
  | 'ACT1'
  | 'ACT2'
  | 'ACT3'
  | 'BLACK_VAULT'
  | 'ARSENAL';

export type LocatorStatusFilter = 'ALL' | 'UNLOCKED' | 'CLEARED' | 'CONQUERED' | 'LOCKED';

interface NodeLocatorModalProps {
  isOpen: boolean;
  sectors: CampaignSector[];
  selectedSectorId: string | null;
  recommendedSectorId: string | null;
  onSelectSector: (sectorId: string) => void;
  onOpenCaseFile: (sectorId: string) => void;
  onClose: () => void;
}

const ARC_ORDER: WarfareArcKey[] = [
  '0_PROLOGUE',
  '1_ACT1',
  '2_ACT2',
  '3_ACT3',
  '4_VAULT',
];

export const NodeLocatorModal: React.FC<NodeLocatorModalProps> = ({
  isOpen,
  sectors,
  selectedSectorId,
  recommendedSectorId,
  onSelectSector,
  onOpenCaseFile,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const [trackFilter, setTrackFilter] = useState<LocatorTrackFilter>('ALL');
  const [statusFilter, setStatusFilter] = useState<LocatorStatusFilter>('ALL');
  const [activeIndex, setActiveIndex] = useState(0);

  const dialogRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const rowRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  const handleClose = () => {
    setQuery('');
    setTrackFilter('ALL');
    setStatusFilter('ALL');
    setActiveIndex(0);
    onClose();
  };

  useDialogFocusTrap(isOpen, dialogRef, handleClose, inputRef);

  const groupTotals = useMemo(() => {
    const totals = new Map<WarfareArcKey, { cleared: number; total: number }>();
    for (const s of sectors) {
      const k = getSectorArcKey(s);
      const entry = totals.get(k) || { cleared: 0, total: 0 };
      entry.total += 1;
      if (s.status === 'cleared' || s.status === 'conquered' || s.status === 'skipped') {
        entry.cleared += 1;
      }
      totals.set(k, entry);
    }
    return totals;
  }, [sectors]);

  const filteredSectors = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sectors.filter((s) => {
      if (trackFilter === 'INTERVIEW_FRONT' && s.track === 'BLACK_VAULT') return false;
      if (trackFilter === 'ACT1' && s.tier !== 1) return false;
      if (trackFilter === 'ACT2' && s.tier !== 2) return false;
      if (trackFilter === 'ACT3' && s.tier !== 3) return false;
      if (trackFilter === 'BLACK_VAULT' && s.track !== 'BLACK_VAULT') return false;
      if (trackFilter === 'ARSENAL' && !s.isStandalone) return false;

      const effectiveStatus = s.status === 'skipped' ? 'cleared' : s.status;
      if (statusFilter === 'UNLOCKED' && effectiveStatus !== 'unlocked' && effectiveStatus !== 'recon') return false;
      if (statusFilter === 'CLEARED' && effectiveStatus !== 'cleared') return false;
      if (statusFilter === 'CONQUERED' && effectiveStatus !== 'conquered') return false;
      if (statusFilter === 'LOCKED' && effectiveStatus !== 'locked') return false;

      if (!q) return true;
      const inSectorMeta =
        s.code.toLowerCase().includes(q) ||
        s.agentName.toLowerCase().includes(q) ||
        s.subtitle.toLowerCase().includes(q) ||
        s.topics.some((t) => t.toLowerCase().includes(q));
      if (inSectorMeta) return true;

      return s.missions.some(
        (m) =>
          !m.isRedacted &&
          !m.isBossHiddenForPlayers &&
          (m.problemTitle.toLowerCase().includes(q) ||
            m.codename.toLowerCase().includes(q) ||
            m.tags.some((t) => t.toLowerCase().includes(q)))
      );
    });
  }, [sectors, query, trackFilter, statusFilter]);

  const groupedSections = useMemo(() => {
    const buckets = new Map<WarfareArcKey, CampaignSector[]>();
    for (const s of filteredSectors) {
      const k = getSectorArcKey(s);
      const list = buckets.get(k) || [];
      list.push(s);
      buckets.set(k, list);
    }
    return ARC_ORDER.filter((key) => buckets.has(key)).map((key) => {
      const meta = WARFARE_ARC_GROUPS[key];
      const counts = groupTotals.get(key) || { cleared: 0, total: 0 };
      return {
        key,
        title: meta.title,
        range: meta.range,
        clearedCount: counts.cleared,
        totalCount: counts.total,
        items: buckets.get(key)!,
      };
    });
  }, [filteredSectors, groupTotals]);

  const flatOrdered = useMemo(
    () => groupedSections.flatMap((g) => g.items),
    [groupedSections]
  );

  const indexLookup = useMemo(() => {
    const map = new Map<string, number>();
    flatOrdered.forEach((sec, idx) => map.set(sec.id, idx));
    return map;
  }, [flatOrdered]);

  const clampedActiveIndex =
    flatOrdered.length === 0 ? 0 : Math.min(activeIndex, flatOrdered.length - 1);
  const activeSector = flatOrdered[clampedActiveIndex] || null;

  useEffect(() => {
    if (!isOpen || !activeSector) return;
    rowRefs.current.get(activeSector.id)?.scrollIntoView({ block: 'nearest' });
  }, [isOpen, activeSector]);

  if (!isOpen) return null;

  const recommendedSector = recommendedSectorId
    ? sectors.find((s) => s.id === recommendedSectorId) || null
    : null;

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (flatOrdered.length === 0 ? 0 : (prev + 1) % flatOrdered.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        flatOrdered.length === 0 ? 0 : (prev - 1 + flatOrdered.length) % flatOrdered.length
      );
    } else if (e.key === 'Enter' && activeSector) {
      e.preventDefault();
      onSelectSector(activeSector.id);
      handleClose();
    }
  };

  const resetFilters = () => {
    setQuery('');
    setTrackFilter('ALL');
    setStatusFilter('ALL');
    setActiveIndex(0);
    inputRef.current?.focus();
  };

  const trackPills: Array<{ id: LocatorTrackFilter; label: string }> = [
    { id: 'ALL', label: 'All' },
    { id: 'INTERVIEW_FRONT', label: 'Interview Front' },
    { id: 'ACT1', label: 'Act I' },
    { id: 'ACT2', label: 'Act II' },
    { id: 'ACT3', label: 'Act III' },
    { id: 'BLACK_VAULT', label: 'Black-Vault' },
    { id: 'ARSENAL', label: 'Arsenal' },
  ];

  const statusPills: Array<{ id: LocatorStatusFilter; label: string }> = [
    { id: 'ALL', label: 'All' },
    { id: 'UNLOCKED', label: 'Active' },
    { id: 'CLEARED', label: 'Cleared' },
    { id: 'CONQUERED', label: 'Conquered' },
    { id: 'LOCKED', label: 'Locked' },
  ];

  return (
    <div className="cr-wf-modal-backdrop cr-modal-backdrop" onClick={handleClose}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cr-wf-locator-title"
        tabIndex={-1}
        className="cr-wf-modal-panel cr-modal-panel"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header & Search */}
        <div className="cr-wf-modal-head">
          <div className="cr-wf-modal-head-row">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', minWidth: 0 }}>
              <Compass size={16} strokeWidth={1.5} color="var(--accent-amber)" aria-hidden="true" />
              <h2
                id="cr-wf-locator-title"
                style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}
              >
                Locate Division
              </h2>
              <span
                aria-live="polite"
                className="cr-wf-badge cr-wf-tone-neutral cr-mono cr-tabular"
              >
                {flatOrdered.length}/{sectors.length} visible
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
              <span className="cr-kbd-desktop-only" style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                Up/Down · Enter · Esc
              </span>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close division locator"
                className="cr-wf-icon-close"
              >
                <X size={16} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="cr-wf-search-box">
            <Search size={15} strokeWidth={1.5} color="var(--text-secondary)" aria-hidden="true" />
            <input
              id="node-locator-search"
              name="nodeLocatorSearch"
              aria-label="Search divisions and missions"
              role="combobox"
              aria-expanded={true}
              aria-controls="cr-wf-locator-list"
              aria-activedescendant={activeSector ? `cr-wf-loc-opt-${activeSector.id}` : undefined}
              ref={inputRef}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIndex(0);
              }}
              onKeyDown={handleInputKeyDown}
              placeholder="Search code (N11), division (Binary Search, DP), topic, or mission..."
              className="cr-wf-search-input"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setActiveIndex(0);
                  inputRef.current?.focus();
                }}
                className="cr-wf-chip-btn"
              >
                Clear
              </button>
            )}
          </div>

          {/* Filter Bar */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {trackPills.map((t) => {
                const active = trackFilter === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setTrackFilter(t.id);
                      setActiveIndex(0);
                    }}
                    className="cr-wf-tab-btn"
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {statusPills.map((st) => {
                const active = statusFilter === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setStatusFilter(st.id);
                      setActiveIndex(0);
                    }}
                    className="cr-wf-tab-btn"
                  >
                    {st.label}
                  </button>
                );
              })}
            </div>
          </div>

          {recommendedSector && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                flexWrap: 'wrap',
                padding: '9px 12px',
                borderRadius: '8px',
                border: '1px solid var(--verdict-ac-border)',
                background: 'var(--verdict-ac-bg)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', minWidth: 0 }}>
                <Sparkles size={14} strokeWidth={1.5} className="cr-wf-text-success" aria-hidden="true" />
                <span className="cr-wf-text-success" style={{ fontSize: '12px', fontWeight: 600 }}>
                  Next Recommended:
                </span>
                <span className="cr-mono cr-tabular" style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-primary)' }}>
                  {recommendedSector.code}
                </span>
                <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
                  {recommendedSector.agentName}
                </span>
                <span className="cr-mono cr-tabular" style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                  ({recommendedSector.playableMainSolved}/{recommendedSector.playableMainTotal} Core)
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  onSelectSector(recommendedSector.id);
                  handleClose();
                }}
                className="btn-success"
                style={{ padding: '5px 11px', fontSize: '12px' }}
              >
                <Target size={13} strokeWidth={1.5} aria-hidden="true" />
                Jump to Division
              </button>
            </div>
          )}
        </div>

        {/* Single-Column Command List */}
        <div
          id="cr-wf-locator-list"
          role="listbox"
          aria-label="Matching campaign divisions"
          className="cr-wf-modal-body"
        >
          {groupedSections.length === 0 ? (
            <div style={{ padding: '24px 20px' }}>
              <EmptyState
                icon={<Search size={18} strokeWidth={1.5} aria-hidden="true" />}
                title="No matching divisions"
                description="No Operation IronHorizon divisions match your search query or active status filters."
                action={
                  <button type="button" onClick={resetFilters} className="btn-secondary">
                    Reset Filters
                  </button>
                }
              />
            </div>
          ) : (
            groupedSections.map((group) => {
              const pct = group.totalCount > 0 ? Math.round((group.clearedCount / group.totalCount) * 100) : 0;
              return (
                <div key={group.key} className="cr-wf-loc-group">
                  <div className="cr-wf-loc-group-hdr">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <span className="cr-mono cr-wf-badge cr-wf-tone-neutral">{group.range}</span>
                      <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)' }}>
                        {group.title}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div className="cr-wf-progress-track" style={{ width: '72px' }}>
                        <div className="cr-wf-progress-fill is-success" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="cr-mono cr-tabular" style={{ fontSize: '11.5px', fontWeight: 600, color: 'var(--text-secondary)' }}>
                        {group.clearedCount}/{group.totalCount}
                      </span>
                    </div>
                  </div>

                  <div>
                    {group.items.map((sec) => {
                      const idx = indexLookup.get(sec.id) ?? -1;
                      const isSelected = sec.id === selectedSectorId;
                      const isCursor = idx === clampedActiveIndex;
                      const isLocked = sec.status === 'locked';
                      const isConquered = sec.status === 'conquered';
                      const isCleared = sec.status === 'cleared' || sec.status === 'skipped';
                      const statusMeta = getSectorStatusMeta(sec);

                      return (
                        <div
                          key={sec.id}
                          id={`cr-wf-loc-opt-${sec.id}`}
                          ref={(el) => {
                            if (el) rowRefs.current.set(sec.id, el);
                            else rowRefs.current.delete(sec.id);
                          }}
                          role="option"
                          aria-selected={isCursor}
                          onMouseEnter={() => idx >= 0 && setActiveIndex(idx)}
                          className={`cr-wf-loc-row${isSelected ? ' is-selected' : isCursor ? ' is-cursor' : ''}`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              onSelectSector(sec.id);
                              handleClose();
                            }}
                            className="cr-wf-loc-select"
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                              <span
                                className={`cr-wf-rail-node ${
                                  isConquered
                                    ? 'is-conquered'
                                    : isCleared
                                    ? 'is-cleared'
                                    : sec.status === 'recon'
                                    ? 'is-info'
                                    : isLocked
                                    ? ''
                                    : 'is-active'
                                }`}
                                aria-hidden="true"
                              >
                                {isConquered ? (
                                  <ShieldCheck size={13} strokeWidth={1.5} />
                                ) : isCleared ? (
                                  <CheckCircle2 size={13} strokeWidth={1.5} />
                                ) : isLocked ? (
                                  <Lock size={12} strokeWidth={1.5} />
                                ) : (
                                  <Crosshair size={13} strokeWidth={1.5} />
                                )}
                              </span>

                              <span
                                className="cr-mono cr-tabular"
                                style={{
                                  fontSize: '12px',
                                  fontWeight: 600,
                                  color: isLocked ? 'var(--text-secondary)' : 'var(--text-primary)',
                                  flexShrink: 0,
                                }}
                              >
                                {sec.code}
                              </span>

                              <div style={{ minWidth: 0 }}>
                                <div
                                  style={{
                                    fontSize: '13.5px',
                                    fontWeight: 600,
                                    color: 'var(--text-primary)',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
                                  }}
                                >
                                  {sec.agentName}
                                </div>
                                <div
                                  style={{
                                    fontSize: '12px',
                                    color: 'var(--text-secondary)',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
                                  }}
                                >
                                  {sec.subtitle}
                                </div>
                              </div>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                              <span className={`cr-wf-badge cr-wf-tone-${statusMeta.tone}`}>
                                {statusMeta.shortLabel}
                              </span>
                              <span className="cr-mono cr-tabular" style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                                {sec.playableMainSolved}/{sec.playableMainTotal}
                                {sec.arsenalRequiredCount > 0
                                  ? ` · ARS ${Math.min(sec.userArsenalSolved, sec.arsenalRequiredCount)}/${sec.arsenalRequiredCount}`
                                  : ''}
                              </span>
                              <ArrowRight size={14} strokeWidth={1.5} color="var(--text-secondary)" aria-hidden="true" />
                            </div>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              handleClose();
                              onOpenCaseFile(sec.id);
                            }}
                            className="btn-ghost"
                            style={{ padding: '5px 9px', fontSize: '12px', flexShrink: 0 }}
                          >
                            <FileText size={13} strokeWidth={1.5} aria-hidden="true" />
                            Dossier
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

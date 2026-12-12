import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Compass,
  Crosshair,
  FileText,
  Lock,
  Search,
  Sparkles,
  Target,
  X,
} from 'lucide-react';
import { CampaignSector } from '../../types';

export type LocatorTrackFilter =
  | 'ALL'
  | 'INTERVIEW_FRONT'
  | 'ACT1'
  | 'ACT2'
  | 'ACT3'
  | 'BLACK_VAULT'
  | 'ARSENAL';

export type LocatorStatusFilter = 'ALL' | 'UNLOCKED' | 'CONQUERED' | 'LOCKED';

interface NodeLocatorModalProps {
  isOpen: boolean;
  sectors: CampaignSector[];
  selectedSectorId: string | null;
  recommendedSectorId: string | null;
  onSelectSector: (sectorId: string) => void;
  onOpenCaseFile: (sectorId: string) => void;
  onClose: () => void;
}

function getSectorGroupKey(s: CampaignSector): string {
  if (s.id === 'ARSENAL' || s.id === 'N00') return '0_PROLOGUE';
  if (s.tier === 1) return '1_ACT1';
  if (s.tier === 2) return '2_ACT2';
  if (s.tier === 3) return '3_ACT3';
  return '4_VAULT';
}

const GROUP_LABELS: Record<string, { title: string; badge: string; accent: string }> = {
  '0_PROLOGUE': { title: 'PROLOGUE & LIVE-FIRE RANGE', badge: 'BOOT / ARS', accent: '#0284c7' },
  '1_ACT1': { title: 'ACT I : THE BORDER BREACH (N01–N09)', badge: 'FOUNDATIONS', accent: '#2563eb' },
  '2_ACT2': { title: 'ACT II : IRONCORE ASSAULT (N10–N22)', badge: 'SDE CORE', accent: '#059669' },
  '3_ACT3': { title: 'ACT III : CITADEL ZERO (N23–N29)', badge: 'BLACK-OPS', accent: '#e11d48' },
  '4_VAULT': { title: 'OPTIONAL BLACK-VAULT ARCHIVE (V01–V04)', badge: 'COMPETITIVE', accent: '#64748b' },
};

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
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const id = window.setTimeout(() => inputRef.current?.focus(), 40);
    return () => window.clearTimeout(id);
  }, [isOpen]);

  const filteredSectors = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sectors.filter((s) => {
      if (trackFilter === 'INTERVIEW_FRONT' && s.track === 'BLACK_VAULT') return false;
      if (trackFilter === 'ACT1' && s.tier !== 1) return false;
      if (trackFilter === 'ACT2' && s.tier !== 2) return false;
      if (trackFilter === 'ACT3' && s.tier !== 3) return false;
      if (trackFilter === 'BLACK_VAULT' && s.track !== 'BLACK_VAULT') return false;
      if (trackFilter === 'ARSENAL' && !s.isStandalone) return false;

      const effectiveStatus = s.status === 'skipped' ? 'conquered' : s.status;
      if (statusFilter === 'UNLOCKED' && effectiveStatus !== 'unlocked' && effectiveStatus !== 'recon') return false;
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
    const buckets: Record<string, CampaignSector[]> = {};
    for (const s of filteredSectors) {
      const k = getSectorGroupKey(s);
      if (!buckets[k]) buckets[k] = [];
      buckets[k].push(s);
    }
    return Object.keys(buckets)
      .sort()
      .map((key) => {
        const meta = GROUP_LABELS[key] || { title: key, badge: 'SECTOR', accent: '#38bdf8' };
        const allInGroup = sectors.filter((sec) => getSectorGroupKey(sec) === key);
        const cleared = allInGroup.filter((sec) => sec.status === 'conquered' || sec.status === 'skipped').length;
        return {
          key,
          ...meta,
          clearedCount: cleared,
          totalCount: allInGroup.length,
          items: buckets[key],
        };
      });
  }, [filteredSectors, sectors]);

  const flatOrdered = useMemo(
    () => groupedSections.flatMap((g) => g.items),
    [groupedSections]
  );

  const clampedActiveIndex =
    flatOrdered.length === 0 ? 0 : Math.min(activeIndex, flatOrdered.length - 1);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (flatOrdered.length === 0 ? 0 : (prev + 1) % flatOrdered.length));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          flatOrdered.length === 0 ? 0 : (prev - 1 + flatOrdered.length) % flatOrdered.length
        );
      } else if (e.key === 'Enter' && flatOrdered[clampedActiveIndex]) {
        e.preventDefault();
        onSelectSector(flatOrdered[clampedActiveIndex].id);
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, flatOrdered, clampedActiveIndex, onSelectSector, onClose]);

  if (!isOpen) return null;

  const recommendedSector = recommendedSectorId
    ? sectors.find((s) => s.id === recommendedSectorId) || null
    : null;

  const indexLookup = new Map<string, number>();
  flatOrdered.forEach((sec, idx) => indexLookup.set(sec.id, idx));

  const trackPills: Array<{ id: LocatorTrackFilter; label: string }> = [
    { id: 'ALL', label: 'All Divisions' },
    { id: 'INTERVIEW_FRONT', label: 'Interview Front' },
    { id: 'ACT1', label: 'Act I' },
    { id: 'ACT2', label: 'Act II' },
    { id: 'ACT3', label: 'Act III' },
    { id: 'BLACK_VAULT', label: 'Black-Vault' },
    { id: 'ARSENAL', label: 'Arsenal' },
  ];

  const statusPills: Array<{ id: LocatorStatusFilter; label: string }> = [
    { id: 'ALL', label: 'Any Status' },
    { id: 'UNLOCKED', label: 'Active' },
    { id: 'CONQUERED', label: 'Cleared' },
    { id: 'LOCKED', label: 'Locked' },
  ];

  return (
    <div
      className="cr-modal-backdrop"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0, 0, 0, 0.68)',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        padding: '36px 12px 20px',
        zIndex: 2200,
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Tactical Node Locator"
        className="cr-modal-panel"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '840px',
          maxHeight: '84vh',
          borderRadius: '12px',
          border: '1px solid var(--border-medium)',
          background: 'var(--bg-secondary)',
          boxShadow: 'var(--shadow-lg)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* Top Command Header & Search Input */}
        <div
          style={{
            padding: '14px 16px 12px',
            borderBottom: '1px solid var(--border-subtle)',
            background: 'var(--bg-primary)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '10px', gap: '10px', flexWrap: 'nowrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', minWidth: 0 }}>
              <Compass size={15} color="var(--accent-amber)" style={{ flexShrink: 0 }} />
              <span style={{ fontSize: '12px', fontWeight: 700, letterSpacing: '0.06em', color: 'var(--text-primary)' }}>
                TACTICAL NODE LOCATOR : OPERATION IRONHORIZON
              </span>
              <span className="cr-pill cr-tabular" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-muted)' }}>
                {flatOrdered.length} / {sectors.length} VISIBLE
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
              <span className="cr-kbd-desktop-only" style={{ fontSize: '11px', color: 'var(--text-muted)' }}>↑↓ Navigate · Enter Lock · Esc Close</span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close locator"
                style={{
                  background: 'var(--bg-tertiary)',
                  border: '1px solid var(--border-subtle)',
                  color: 'var(--text-secondary)',
                  borderRadius: '7px',
                  padding: '5px',
                  cursor: 'pointer',
                  display: 'flex',
                  flexShrink: 0,
                }}
              >
                <X size={16} />
              </button>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-medium)',
              borderRadius: '9px',
              padding: '8px 12px',
            }}
          >
            <Search size={16} color="var(--text-muted)" />
            <input
              id="node-locator-search"
              name="nodeLocatorSearch"
              aria-label="Search divisions and missions"
              ref={inputRef}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIndex(0);
              }}
              placeholder="Search node code (N11), division (Binary Search, DP, Graphs), topic, or mission..."
              style={{
                flex: 1,
                border: 'none',
                outline: 'none',
                background: 'transparent',
                color: 'var(--text-primary)',
                fontSize: '13.5px',
                fontWeight: 500,
              }}
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  fontSize: '11px',
                  fontWeight: 700,
                }}
              >
                CLEAR
              </button>
            )}
          </div>

          {/* Filter Pills */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap', marginTop: '11px' }}>
            <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
              {trackPills.map((t) => {
                const active = trackFilter === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => {
                      setTrackFilter(t.id);
                      setActiveIndex(0);
                    }}
                    style={{
                      padding: '4px 10px',
                      borderRadius: '999px',
                      border: `1px solid ${active ? 'var(--accent-amber-border)' : 'var(--border-color)'}`,
                      background: active ? 'var(--accent-amber-bg)' : 'transparent',
                      color: active ? 'var(--accent-amber)' : 'var(--text-secondary)',
                      fontSize: '11px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
              {statusPills.map((st) => {
                const active = statusFilter === st.id;
                return (
                  <button
                    key={st.id}
                    onClick={() => {
                      setStatusFilter(st.id);
                      setActiveIndex(0);
                    }}
                    style={{
                      padding: '4px 9px',
                      borderRadius: '7px',
                      border: `1px solid ${active ? 'var(--accent-amber-border)' : 'var(--border-color)'}`,
                      background: active ? 'var(--accent-amber-bg)' : 'transparent',
                      color: active ? 'var(--accent-amber)' : 'var(--text-muted)',
                      fontSize: '11px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    {st.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Recommended Next Objective Quick Banner */}
          {recommendedSector && (
            <div
              style={{
                marginTop: '11px',
                padding: '9px 12px',
                borderRadius: '10px',
                border: '1px solid var(--verdict-ac-border)',
                background: 'var(--verdict-ac-bg)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <Sparkles size={15} color="var(--verdict-ac)" />
                <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--verdict-ac)' }}>
                  NEXT RECOMMENDED OBJECTIVE:
                </span>
                <span style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--text-primary)' }}>
                  [{recommendedSector.code}] {recommendedSector.agentName}
                </span>
                <span style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                  ({recommendedSector.playableMainSolved}/{recommendedSector.playableMainTotal} Core Ops)
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  onSelectSector(recommendedSector.id);
                  onClose();
                }}
                className="btn-success"
                style={{
                  padding: '5px 12px',
                  fontSize: '11.5px',
                }}
              >
                <Target size={13} /> Auto-Lock Objective
              </button>
            </div>
          )}
        </div>

        {/* Grouped Results */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px 22px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {groupedSections.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '44px 16px', color: 'var(--text-muted)', fontSize: '13.5px' }}>
              No Operation IronHorizon divisions match your active search or status filters.
            </div>
          ) : (
            groupedSections.map((group) => {
              const pct = group.totalCount > 0 ? Math.round((group.clearedCount / group.totalCount) * 100) : 0;
              return (
                <div key={group.key}>
                  {/* Act Progress Group Header */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                      marginBottom: '9px',
                      paddingBottom: '6px',
                      borderBottom: `1px solid ${group.accent}33`,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span
                        className="cr-pill"
                        style={{
                          background: `${group.accent}1f`,
                          color: group.accent,
                          border: `1px solid ${group.accent}44`,
                        }}
                      >
                        {group.badge}
                      </span>
                      <span style={{ fontSize: '12px', fontWeight: 900, letterSpacing: '0.06em', color: 'var(--text-primary)' }}>
                        {group.title}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{ width: '90px', height: '5px', borderRadius: '999px', background: 'rgba(148,163,184,0.18)', overflow: 'hidden' }}>
                        <div style={{ width: `${pct}%`, height: '100%', background: group.accent }} />
                      </div>
                      <span className="cr-tabular" style={{ fontSize: '11px', fontWeight: 800, color: 'var(--text-muted)' }}>
                        {group.clearedCount}/{group.totalCount}
                      </span>
                    </div>
                  </div>

                  {/* Division Grid */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '10px' }}>
                    {group.items.map((sec) => {
                      const idx = indexLookup.get(sec.id) ?? -1;
                      const isSelected = sec.id === selectedSectorId;
                      const isCursor = idx === clampedActiveIndex;
                      const isLocked = sec.status === 'locked';
                      const isConquered = sec.status === 'conquered' || sec.status === 'skipped';

                      return (
                        <div
                          key={sec.id}
                          onMouseEnter={() => idx >= 0 && setActiveIndex(idx)}
                          onClick={() => {
                            onSelectSector(sec.id);
                            onClose();
                          }}
                          style={{
                            borderRadius: '10px',
                            border: `1px solid ${
                              isSelected || isCursor ? 'var(--accent-amber-border)' : 'var(--border-subtle)'
                            }`,
                            background: isSelected
                              ? 'var(--accent-amber-bg)'
                              : isCursor
                              ? 'var(--bg-tertiary)'
                              : 'var(--bg-primary)',
                            padding: '11px 12px',
                            cursor: 'pointer',
                            opacity: isLocked ? 0.72 : 1,
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '7px',
                            transition: 'border-color var(--ease-fast), background-color var(--ease-fast)',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '7px', minWidth: 0 }}>
                              <span
                                className="cr-tabular"
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '5px',
                                  fontFamily: 'var(--font-mono)',
                                  fontSize: '10.5px',
                                  fontWeight: 700,
                                  padding: '2px 7px',
                                  borderRadius: '6px',
                                  border: '1px solid var(--border-subtle)',
                                  background: 'var(--bg-tertiary)',
                                  color: isLocked ? 'var(--text-muted)' : 'var(--text-primary)',
                                  flexShrink: 0,
                                }}
                              >
                                <span
                                  style={{
                                    width: '6px',
                                    height: '6px',
                                    borderRadius: '999px',
                                    background: isLocked ? 'var(--text-muted)' : sec.themeColor,
                                    flexShrink: 0,
                                  }}
                                />
                                {sec.code}
                              </span>
                              <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {sec.agentName}
                              </span>
                            </div>
                            {isConquered ? (
                              <CheckCircle2 size={15} color="var(--verdict-ac)" style={{ flexShrink: 0 }} />
                            ) : isLocked ? (
                              <Lock size={14} color="var(--text-muted)" style={{ flexShrink: 0 }} />
                            ) : (
                              <Crosshair size={14} color="var(--accent-amber)" style={{ flexShrink: 0 }} />
                            )}
                          </div>

                          <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                            {sec.subtitle}
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px', marginTop: 'auto', paddingTop: '4px' }}>
                            <span className="cr-tabular" style={{ fontSize: '11px', fontWeight: 600, color: isConquered ? 'var(--verdict-ac)' : 'var(--text-secondary)' }}>
                              {sec.playableMainSolved}/{sec.playableMainTotal} Core Ops
                              {sec.arsenalRequiredCount > 0 ? ` · ARS ${sec.userArsenalSolved}/${sec.arsenalRequiredCount}` : ''}
                            </span>

                            <div style={{ display: 'flex', gap: '5px', flexShrink: 0 }}>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onClose();
                                  onOpenCaseFile(sec.id);
                                }}
                                style={{
                                  padding: '3px 7px',
                                  borderRadius: '6px',
                                  border: '1px solid var(--border-subtle)',
                                  background: 'var(--bg-tertiary)',
                                  color: 'var(--text-secondary)',
                                  fontSize: '10.5px',
                                  fontWeight: 600,
                                  cursor: 'pointer',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '3px',
                                }}
                              >
                                <FileText size={11} /> Dossier
                              </button>
                              <span
                                style={{
                                  padding: '3px 8px',
                                  borderRadius: '6px',
                                  border: `1px solid ${isSelected ? 'var(--accent-amber-border)' : 'var(--border-medium)'}`,
                                  background: isSelected ? 'var(--accent-amber-bg)' : 'var(--bg-secondary)',
                                  color: isSelected ? 'var(--accent-amber)' : 'var(--text-primary)',
                                  fontSize: '10.5px',
                                  fontWeight: 700,
                                }}
                              >
                                Lock On →
                              </span>
                            </div>
                          </div>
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

import React, { useEffect } from 'react';
import {
  Cpu,
  FileWarning,
  Link2,
  Shield,
  Sparkles,
  Target,
  X,
  Zap,
} from 'lucide-react';
import { CampaignSector } from '../types';

interface AgentCaseFileModalProps {
  sector: CampaignSector | null;
  pendingMission?: { title: string; codename: string } | null;
  nextPlayableMission?: { title: string; codename: string } | null;
  onConfirmDeploy?: () => void;
  onLaunchNextMission?: () => void;
  onClose: () => void;
  onJumpToSector?: (sectorId: string) => void;
}

export const AgentCaseFileModal: React.FC<AgentCaseFileModalProps> = ({
  sector,
  pendingMission,
  nextPlayableMission,
  onConfirmDeploy,
  onLaunchNextMission,
  onClose,
  onJumpToSector,
}) => {
  useEffect(() => {
    if (!sector) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [sector, onClose]);

  if (!sector || !sector.caseFile) return null;
  const cf = sector.caseFile;

  return (
    <div
      className="cr-modal-backdrop"
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0, 0, 0, 0.68)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 2100,
        padding: '14px',
      }}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Agent Case File Briefing"
        className="cr-modal-panel"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '800px',
          maxHeight: '90vh',
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border-medium)',
          borderRadius: '12px',
          boxShadow: 'var(--shadow-lg)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* Top Classified Header */}
        <div
          style={{
            padding: '16px 20px',
            borderBottom: '1px solid var(--border-subtle)',
            background: 'var(--bg-primary)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: '14px',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '6px' }}>
              <span
                className="cr-pill"
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '10px',
                  background: 'var(--accent-amber-bg)',
                  color: 'var(--accent-amber)',
                  border: '1px solid var(--accent-amber-border)',
                }}
              >
                DECLASSIFIED BRIEFING : {cf.dossierCode}
              </span>
              <span
                style={{
                  fontSize: '10.5px',
                  fontWeight: 800,
                  padding: '3px 8px',
                  borderRadius: '4px',
                  background: 'var(--bg-tertiary)',
                  color: 'var(--text-secondary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                {cf.division}
              </span>
            </div>

            <h2 style={{ margin: 0, fontSize: '23px', fontWeight: 900, letterSpacing: '-0.02em', color: 'var(--text-primary)' }}>
              {cf.callsign}{' '}
              <span style={{ fontSize: '14px', fontWeight: 700, color: sector.themeColor }}>
                ({sector.code} • {cf.rank})
              </span>
            </h2>
            <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '3px', fontWeight: 600 }}>
              {sector.title}
            </div>
            {pendingMission && (
              <div
                style={{
                  marginTop: '8px',
                  padding: '6px 10px',
                  borderRadius: '6px',
                  background: 'rgba(16, 185, 129, 0.14)',
                  border: '1px solid rgba(16, 185, 129, 0.35)',
                  color: 'var(--verdict-ac)',
                  fontSize: '11.5px',
                  fontWeight: 800,
                }}
              >
                PRE-DEPLOYMENT BRIEFING REQUIRED FOR: {pendingMission.title} ({pendingMission.codename})
              </div>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
            <span
              className="cr-stamp"
              style={{
                fontSize: '10px',
                fontWeight: 900,
                letterSpacing: '0.12em',
                padding: '4px 10px',
                borderRadius: '5px',
                border: `1px solid ${sector.status === 'conquered' ? 'var(--verdict-ac-border)' : 'var(--accent-amber-border)'}`,
                color: sector.status === 'conquered' ? 'var(--verdict-ac)' : 'var(--accent-amber)',
                background: sector.status === 'conquered' ? 'var(--verdict-ac-bg)' : 'var(--accent-amber-bg)',
                userSelect: 'none',
              }}
            >
              {sector.status === 'conquered'
                ? 'AGENT RECRUITED'
                : pendingMission
                  ? 'PRE-OP BRIEFING'
                  : 'EYES ONLY : TOP SECRET'}
            </span>
            <button
              type="button"
              onClick={onClose}
              style={{
                background: 'var(--bg-tertiary)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '8px',
                padding: '7px',
                color: 'var(--text-muted)',
                cursor: 'pointer',
              }}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div style={{ padding: '22px 24px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {cf.stopPointNote && (
            <div
              style={{
                padding: '10px 14px',
                borderRadius: '9px',
                background: 'rgba(16, 185, 129, 0.12)',
                border: '1px solid rgba(16, 185, 129, 0.35)',
                color: 'var(--verdict-ac)',
                fontSize: '12.5px',
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <Sparkles size={15} />
              {cf.stopPointNote}
            </div>
          )}

          {/* Narrative Summary */}
          <div
            style={{
              background: 'var(--bg-tertiary)',
              borderLeft: `3px solid ${sector.themeColor}`,
              borderRadius: '8px',
              padding: '14px 16px',
            }}
          >
            <div style={{ fontSize: '11px', fontWeight: 800, color: 'var(--text-muted)', letterSpacing: '0.08em', marginBottom: '6px' }}>
              BATTLEFIELD ROLE &amp; CAPABILITY BRIEF
            </div>
            <p style={{ margin: 0, fontSize: '13.5px', color: 'var(--text-primary)', lineHeight: 1.65 }}>
              {cf.roleSummary}
            </p>
          </div>

          {/* Combat Powers */}
          <div>
            <div style={{ fontSize: '11.5px', fontWeight: 800, color: 'var(--accent-amber)', letterSpacing: '0.06em', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Zap size={14} /> AGENT POWERS &amp; TACTICAL ADVANTAGES
            </div>
            <div className="cr-stagger" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '8px' }}>
              {cf.powers.map((pw, idx) => (
                <div
                  key={idx}
                  className="cr-card-interactive"
                  style={{
                    background: 'var(--bg-tertiary)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '8px',
                    padding: '10px 12px',
                    fontSize: '12.5px',
                    color: 'var(--text-secondary)',
                    lineHeight: 1.5,
                    display: 'flex',
                    gap: '8px',
                    alignItems: 'flex-start',
                  }}
                >
                  <span style={{ color: sector.themeColor, fontWeight: 900 }}>▸</span>
                  <span>{pw}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Scope & Algorithmic Techniques */}
          {cf.scopeTopics.length > 0 && (
            <div>
              <div style={{ fontSize: '11.5px', fontWeight: 800, color: 'var(--text-muted)', letterSpacing: '0.06em', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Target size={14} /> OPERATIONAL SCOPE
              </div>
              <div style={{ display: 'flex', gap: '7px', flexWrap: 'wrap' }}>
                {cf.scopeTopics.map((topic) => (
                  <span
                    key={topic}
                    style={{
                      fontSize: '12px',
                      fontWeight: 700,
                      padding: '4px 10px',
                      borderRadius: '6px',
                      background: 'var(--bg-primary)',
                      border: '1px solid var(--border-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    {topic}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Complexity Profile Table */}
          {cf.complexityProfile.length > 0 && (
            <div>
              <div style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--accent-cyan)', letterSpacing: '0.06em', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Cpu size={14} /> ASYMPTOTIC COMPLEXITY PROFILE
              </div>
              <div className="cr-table-wrap">
                <table className="cr-table" style={{ fontSize: '12.5px' }}>
                  <thead>
                    <tr>
                      <th>Operation / Technique</th>
                      <th>Time Complexity</th>
                      <th>Space Complexity</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cf.complexityProfile.map((row, idx) => (
                      <tr key={idx}>
                        <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{row.operation}</td>
                        <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--verdict-ac)', fontWeight: 700 }}>
                          {row.time}
                        </td>
                        <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-purple)', fontWeight: 700 }}>
                          {row.space}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Field Doctrine / Pitfalls */}
          {cf.doctrine.length > 0 && (
            <div>
              <div style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--verdict-wa)', letterSpacing: '0.06em', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <FileWarning size={14} /> FIELD DOCTRINE &amp; COMBAT PITFALLS
              </div>
              <ul style={{ margin: 0, paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12.5px', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                {cf.doctrine.map((d, idx) => (
                  <li key={idx}>
                    {d.split(/(`[^`]+`)/g).map((seg, sIdx) =>
                      seg.startsWith('`') && seg.endsWith('`') ? (
                        <code
                          key={sIdx}
                          style={{
                            fontFamily: 'var(--font-mono)',
                            fontSize: '11.5px',
                            padding: '1px 5px',
                            borderRadius: '4px',
                            background: 'var(--bg-tertiary)',
                            border: '1px solid var(--border-subtle)',
                            color: 'var(--text-primary)',
                          }}
                        >
                          {seg.slice(1, -1)}
                        </code>
                      ) : (
                        <React.Fragment key={sIdx}>{seg}</React.Fragment>
                      )
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Cross-Agent Joint Ops Unlocked */}
          {sector.unlocksCrossMissions && sector.unlocksCrossMissions.length > 0 && (
            <div
              style={{
                background: 'var(--bg-tertiary)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '10px',
                padding: '14px 16px',
              }}
            >
              <div style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--accent-purple)', letterSpacing: '0.06em', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Link2 size={14} /> JOINT-OPS UNLOCKS ACROSS OTHER DIVISIONS
              </div>
              <p style={{ margin: '0 0 10px', fontSize: '12px', color: 'var(--text-secondary)' }}>
                Conquering {sector.agentName} ({sector.code}) provides field clearance for these gated joint operations:
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {sector.unlocksCrossMissions.map((u, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '10px',
                      padding: '7px 10px',
                      borderRadius: '7px',
                      background: 'var(--bg-secondary)',
                      border: '1px solid var(--border-subtle)',
                      fontSize: '12px',
                    }}
                  >
                    <span>
                      <strong style={{ color: 'var(--text-primary)' }}>{u.missionTitle}</strong>{' '}
                      <span style={{ color: 'var(--text-muted)' }}>in {u.sectorCode} ({u.agentName})</span>
                    </span>
                    {onJumpToSector && (
                      <button
                        type="button"
                        onClick={() => {
                          onJumpToSector(u.sectorId);
                          onClose();
                        }}
                        className="btn-secondary"
                        style={{ padding: '3px 9px', fontSize: '11px' }}
                      >
                        View Sector
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '14px 20px',
            borderTop: '1px solid var(--border-subtle)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
            flexWrap: 'wrap',
            background: 'var(--bg-tertiary)',
          }}
        >
          <span style={{ fontSize: '11.5px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Shield size={13} color={sector.themeColor} />
            Badge on Conquest: <strong style={{ color: 'var(--text-primary)' }}>{sector.badgeTitle}</strong>
          </span>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            {pendingMission && onConfirmDeploy ? (
              <>
                <button type="button" onClick={onClose} className="btn-secondary" style={{ padding: '8px 14px', fontSize: '12.5px' }}>
                  Cancel
                </button>
                <button type="button" onClick={onConfirmDeploy} className="btn-primary" style={{ padding: '8px 18px', fontSize: '13px' }}>
                  Acknowledge Dossier &amp; Launch Mission →
                </button>
              </>
            ) : nextPlayableMission && onLaunchNextMission ? (
              <>
                <button type="button" onClick={onClose} className="btn-secondary" style={{ padding: '8px 14px', fontSize: '12.5px' }}>
                  Acknowledge Briefing
                </button>
                <button type="button" onClick={onLaunchNextMission} className="btn-primary" style={{ padding: '8px 18px', fontSize: '13px' }}>
                  Deploy: {nextPlayableMission.codename} →
                </button>
              </>
            ) : (
              <button type="button" onClick={onClose} className="btn-primary" style={{ padding: '8px 18px', fontSize: '13px' }}>
                Acknowledge Briefing &amp; Enter Theater
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

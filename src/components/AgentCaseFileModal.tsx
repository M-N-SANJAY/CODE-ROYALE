import React, { useRef } from 'react';
import {
  ArrowRight,
  ChevronRight,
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
import { getSectorStatusMeta, useDialogFocusTrap } from './warfare/warfareUtils';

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
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const isOpen = Boolean(sector && sector.caseFile);
  useDialogFocusTrap(isOpen, dialogRef, onClose);

  if (!sector || !sector.caseFile) return null;
  const cf = sector.caseFile;
  const statusMeta = getSectorStatusMeta(sector);

  const statusBadgeLabel =
    sector.status === 'conquered'
      ? 'Division Conquered'
      : sector.status === 'cleared'
      ? 'Division Cleared'
      : pendingMission
      ? 'Pre-Op Briefing'
      : statusMeta.label;

  return (
    <div className="cr-wf-modal-backdrop is-centered cr-modal-backdrop" onClick={onClose}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cr-wf-dossier-title"
        tabIndex={-1}
        className="cr-wf-modal-panel cr-modal-panel"
        style={{ maxWidth: '780px', maxHeight: '90vh' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Dossier Header */}
        <div className="cr-wf-modal-head">
          <div className="cr-wf-modal-head-row">
            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '6px' }}>
                <span className="cr-wf-badge cr-wf-tone-amber cr-mono">
                  {cf.dossierCode}
                </span>
                <span className="cr-wf-badge cr-wf-tone-neutral">
                  {cf.division}
                </span>
                <span
                  className={`cr-wf-badge ${
                    sector.status === 'conquered'
                      ? 'cr-wf-tone-success'
                      : sector.status === 'cleared'
                      ? 'cr-wf-tone-info'
                      : 'cr-wf-tone-amber'
                  }`}
                >
                  {statusBadgeLabel}
                </span>
              </div>

              <h2 id="cr-wf-dossier-title" className="cr-wf-h2">
                {cf.callsign}{' '}
                <span className="cr-mono" style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-secondary)' }}>
                  ({sector.code} · {cf.rank})
                </span>
              </h2>

              <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '3px' }}>
                {sector.title} — {sector.subtitle}
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close division dossier"
              className="cr-wf-icon-close"
            >
              <X size={16} strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>

          {pendingMission && (
            <div
              style={{
                padding: '8px 12px',
                borderRadius: '8px',
                background: 'var(--verdict-ac-bg)',
                border: '1px solid var(--verdict-ac-border)',
                fontSize: '12.5px',
                fontWeight: 600,
              }}
              className="cr-wf-text-success"
            >
              Mission target: {pendingMission.title} ({pendingMission.codename})
            </div>
          )}
        </div>

        {/* Body (Flat Hairline-Divided Sections) */}
        <div className="cr-wf-modal-body">
          {cf.stopPointNote && (
            <div
              className="cr-wf-case-section"
              style={{
                background: 'var(--verdict-ac-bg)',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '13px',
                fontWeight: 600,
              }}
            >
              <Sparkles size={15} strokeWidth={1.5} className="cr-wf-text-success" aria-hidden="true" />
              <span className="cr-wf-text-success">{cf.stopPointNote}</span>
            </div>
          )}

          {/* Narrative Summary */}
          <div className="cr-wf-case-section">
            <h3 className="cr-wf-section-h3">Squad Role &amp; Overview</h3>
            <p style={{ margin: 0, fontSize: '13.5px', color: 'var(--text-primary)', lineHeight: 1.6, maxWidth: '72ch' }}>
              {cf.roleSummary}
            </p>
          </div>

          {/* Key Skills */}
          <div className="cr-wf-case-section">
            <h3 className="cr-wf-section-h3">
              <Zap size={13} strokeWidth={1.5} className="cr-wf-text-amber" aria-hidden="true" />
              Key Skills &amp; Objectives
            </h3>
            <ul className="cr-wf-powers-list">
              {cf.powers.map((pw, idx) => (
                <li key={idx} className="cr-wf-powers-item">
                  <ChevronRight
                    size={14}
                    strokeWidth={1.5}
                    className="cr-wf-text-amber"
                    style={{ flexShrink: 0, marginTop: '3px' }}
                    aria-hidden="true"
                  />
                  <span>{pw}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Topics Covered */}
          {cf.scopeTopics.length > 0 && (
            <div className="cr-wf-case-section">
              <h3 className="cr-wf-section-h3">
                <Target size={13} strokeWidth={1.5} aria-hidden="true" />
                Topics Covered
              </h3>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {cf.scopeTopics.map((topic) => (
                  <span key={topic} className="cr-wf-badge cr-wf-tone-neutral">
                    {topic}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Complexity Profile Table */}
          {cf.complexityProfile.length > 0 && (
            <div className="cr-wf-case-section">
              <h3 className="cr-wf-section-h3">
                <Cpu size={13} strokeWidth={1.5} aria-hidden="true" />
                Speed &amp; Memory Guide
              </h3>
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
                        <td className="cr-mono cr-wf-text-success" style={{ fontWeight: 600 }}>
                          {row.time}
                        </td>
                        <td className="cr-mono" style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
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
            <div className="cr-wf-case-section">
              <h3 className="cr-wf-section-h3">
                <FileWarning size={13} strokeWidth={1.5} className="cr-wf-text-danger" aria-hidden="true" />
                Field Tips &amp; Common Mistakes
              </h3>
              <ul
                style={{
                  margin: 0,
                  paddingLeft: '18px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                  fontSize: '13px',
                  color: 'var(--text-secondary)',
                  lineHeight: 1.55,
                  maxWidth: '72ch',
                }}
              >
                {cf.doctrine.map((d, idx) => (
                  <li key={idx}>
                    {d.split(/(`[^`]+`)/g).map((seg, sIdx) =>
                      seg.startsWith('`') && seg.endsWith('`') ? (
                        <code
                          key={sIdx}
                          className="cr-mono"
                          style={{
                            fontSize: '12px',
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
            <div className="cr-wf-case-section">
              <h3 className="cr-wf-section-h3">
                <Link2 size={13} strokeWidth={1.5} aria-hidden="true" />
                Joint-Ops Unlocks Across Other Divisions
              </h3>
              <p style={{ margin: '0 0 10px', fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                Conquering {sector.agentName} ({sector.code}, including its Division Boss) provides field clearance for these gated joint operations:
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
                      padding: '8px 12px',
                      borderRadius: '8px',
                      background: 'var(--bg-secondary)',
                      border: '1px solid var(--border-subtle)',
                      fontSize: '12.5px',
                    }}
                  >
                    <span>
                      <strong style={{ color: 'var(--text-primary)' }}>{u.missionTitle}</strong>{' '}
                      <span style={{ color: 'var(--text-secondary)' }}>
                        in <span className="cr-mono">{u.sectorCode}</span> ({u.agentName})
                      </span>
                    </span>
                    {onJumpToSector && (
                      <button
                        type="button"
                        onClick={() => {
                          onJumpToSector(u.sectorId);
                          onClose();
                        }}
                        className="cr-wf-chip-btn"
                      >
                        View Division
                        <ArrowRight size={12} strokeWidth={1.5} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="cr-wf-modal-footer">
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <Shield size={14} strokeWidth={1.5} className="cr-wf-text-amber" aria-hidden="true" />
            Badge on Conquest: <strong style={{ color: 'var(--text-primary)' }}>{sector.badgeTitle}</strong>
          </span>

          <div className="cr-wf-modal-footer-actions">
            {pendingMission && onConfirmDeploy ? (
              <>
                <button type="button" onClick={onClose} className="btn-secondary">
                  Cancel
                </button>
                <button type="button" onClick={onConfirmDeploy} className="btn-primary">
                  Launch Mission
                  <ArrowRight size={14} strokeWidth={1.5} aria-hidden="true" />
                </button>
              </>
            ) : nextPlayableMission && onLaunchNextMission ? (
              <>
                <button type="button" onClick={onClose} className="btn-secondary">
                  Close Dossier
                </button>
                <button type="button" onClick={onLaunchNextMission} className="btn-primary">
                  Deploy {nextPlayableMission.codename}
                  <ArrowRight size={14} strokeWidth={1.5} aria-hidden="true" />
                </button>
              </>
            ) : (
              <button type="button" onClick={onClose} className="btn-primary">
                Close Briefing
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { ArrowRight, CheckCircle2, FileText, Map as MapIcon, ShieldCheck, Skull, Unlock, X } from 'lucide-react';
import { ExecutionResult } from '../../services/codeRunner';
import { CampaignNavContext, CampaignXpSnapshot } from '../../types';
import { getCampaignVictoryPayoff } from '../../utils/militaryComms';
import { VerdictBadge } from '../VerdictBadge';
import { getSpeakerTone, useDialogFocusTrap } from './warfareUtils';

interface TacticalVictoryOverlayProps {
  isOpen: boolean;
  result: ExecutionResult | null;
  problemTitle: string;
  campaignNav: CampaignNavContext | null;
  xpSnapshot: CampaignXpSnapshot | null;
  onClose: () => void;
  onViewFullReport: () => void;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const TacticalVictoryOverlay: React.FC<TacticalVictoryOverlayProps> = ({
  isOpen,
  result,
  problemTitle,
  campaignNav,
  xpSnapshot,
  onClose,
  onViewFullReport,
}) => {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const primaryBtnRef = useRef<HTMLButtonElement | null>(null);

  useDialogFocusTrap(isOpen, dialogRef, onClose, primaryBtnRef);

  const visible = isOpen && Boolean(result) && Boolean(campaignNav);

  const payoff =
    visible && result && campaignNav
      ? getCampaignVictoryPayoff({
          seed: result.submissionId || `${campaignNav.sectorId}-${problemTitle}`,
          sectorCode: campaignNav.sectorCode,
          agentName: campaignNav.agentName,
          isBoss: campaignNav.isBoss,
          sectorJustCleared: xpSnapshot?.sectorJustCleared ?? campaignNav.sectorJustCleared,
          sectorJustConquered: xpSnapshot?.sectorJustConquered ?? campaignNav.sectorJustConquered,
          nextMissionTitle: campaignNav.nextMission?.title ?? null,
          bossJustDecrypted: xpSnapshot?.bossJustDecrypted,
        })
      : null;

  const speakerTone = payoff ? getSpeakerTone(payoff.speaker) : 'amber';

  const prevXpRatio =
    xpSnapshot && xpSnapshot.nextRankXp && xpSnapshot.nextRankXp > 0
      ? Math.min(1, Math.max(0, xpSnapshot.prevXp / xpSnapshot.nextRankXp))
      : 1;
  const newXpRatio =
    xpSnapshot && xpSnapshot.nextRankXp && xpSnapshot.nextRankXp > 0
      ? Math.min(1, Math.max(0, xpSnapshot.newXp / xpSnapshot.nextRankXp))
      : 1;

  const prevSectorRatio =
    xpSnapshot && xpSnapshot.sectorTotal > 0
      ? Math.min(1, Math.max(0, xpSnapshot.prevSectorSolved / xpSnapshot.sectorTotal))
      : 0;
  const newSectorRatio =
    xpSnapshot && xpSnapshot.sectorTotal > 0
      ? Math.min(1, Math.max(0, xpSnapshot.newSectorSolved / xpSnapshot.sectorTotal))
      : 1;

  const hasNextMission = Boolean(campaignNav?.nextMission && campaignNav?.onGoNext);

  return (
    <AnimatePresence>
      {visible && result && campaignNav && payoff && (
        <motion.div
          key="tactical-victory-backdrop"
          initial={shouldReduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={shouldReduceMotion ? undefined : { opacity: 0 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.16, ease: EASE_OUT_EXPO }}
          className="cr-vo-backdrop"
          onClick={onClose}
        >
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="cr-vo-title"
            tabIndex={-1}
            initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.97, y: 6 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.24, ease: EASE_OUT_EXPO }}
            className="cr-vo-panel"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="cr-vo-head">
              <div className="cr-vo-head-left">
                <div className="cr-vo-check-wrap" aria-hidden="true">
                  <svg width={32} height={32} viewBox="0 0 36 36" fill="none">
                    <polygon
                      points="18,2 32,10 32,26 18,34 4,26 4,10"
                      stroke="var(--verdict-ac)"
                      strokeWidth={1.5}
                      fill="var(--verdict-ac-bg)"
                    />
                    <motion.path
                      d="M11.5 18.5 L16 23 L24.5 13.5"
                      stroke="var(--verdict-ac)"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={shouldReduceMotion ? false : { pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{
                        duration: shouldReduceMotion ? 0 : 0.45,
                        delay: shouldReduceMotion ? 0 : 0.08,
                        ease: EASE_OUT_EXPO,
                      }}
                    />
                  </svg>
                </div>

                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <span className="cr-mono cr-wf-badge cr-wf-tone-neutral cr-tabular">
                      {campaignNav.sectorCode} · {campaignNav.agentName}
                    </span>
                    <VerdictBadge verdict="ACCEPTED" size="sm" />
                  </div>
                  <h2 id="cr-vo-title" className="cr-vo-title">
                    {payoff.title}
                  </h2>
                </div>
              </div>

              <button
                type="button"
                aria-label="Close mission completion overlay"
                onClick={onClose}
                className="cr-wf-icon-close"
              >
                <X size={16} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>

            {/* Body */}
            <div className="cr-vo-body">
              {/* Telemetry Strip */}
              <div className="cr-vo-telemetry">
                <span className="cr-vo-problem-name">{problemTitle}</span>
                <div className="cr-vo-telemetry-metrics cr-mono cr-tabular">
                  <span>
                    {result.passedTestCases}/{result.totalTestCases} cases
                  </span>
                  <span aria-hidden="true" style={{ color: 'var(--text-dim)' }}>·</span>
                  <span>{result.runtimeMs} ms</span>
                  {result.complexityAnalysis?.timeComplexity && (
                    <>
                      <span aria-hidden="true" style={{ color: 'var(--text-dim)' }}>·</span>
                      <span style={{ color: 'var(--accent-amber-text)' }}>
                        {result.complexityAnalysis.timeComplexity}
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* 1-Line Story Payoff */}
              <div className="cr-vo-payoff">
                <span className={`cr-wf-speaker-tag cr-wf-tone-${speakerTone}`}>
                  {payoff.speaker}
                </span>
                <p className="cr-vo-payoff-text">{payoff.payoff}</p>
              </div>

              {/* Animated XP & Sector Progress */}
              {xpSnapshot && (
                <div className="cr-vo-meters">
                  <div className="cr-vo-meter-card">
                    <div className="cr-vo-meter-row">
                      <span className="cr-vo-meter-label">Campaign XP</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {xpSnapshot.gainedXp > 0 && !xpSnapshot.wasAlreadySolved ? (
                          <span className="cr-wf-badge cr-wf-tone-amber cr-mono cr-tabular">
                            +{xpSnapshot.gainedXp} XP
                          </span>
                        ) : (
                          <span className="cr-wf-badge cr-wf-tone-success cr-mono">
                            VERIFIED · REPLAY
                          </span>
                        )}
                        <span className="cr-mono cr-tabular cr-vo-meter-val">
                          {xpSnapshot.newXp}
                          {xpSnapshot.nextRankXp ? ` / ${xpSnapshot.nextRankXp}` : ' XP'}
                        </span>
                      </div>
                    </div>

                    <div
                      role="progressbar"
                      aria-label="Campaign XP progress"
                      aria-valuenow={xpSnapshot.newXp}
                      aria-valuemin={0}
                      aria-valuemax={Math.max(1, xpSnapshot.nextRankXp ?? xpSnapshot.newXp)}
                      className="cr-vo-bar-track"
                    >
                      <motion.div
                        className="cr-vo-bar-fill is-amber"
                        initial={shouldReduceMotion ? { scaleX: newXpRatio } : { scaleX: prevXpRatio }}
                        animate={{ scaleX: newXpRatio }}
                        transition={{
                          duration: shouldReduceMotion ? 0 : 0.85,
                          delay: shouldReduceMotion ? 0 : 0.22,
                          ease: EASE_OUT_EXPO,
                        }}
                      />
                    </div>

                    <div className="cr-vo-meter-sub cr-mono cr-tabular">
                      <span>Rank: {xpSnapshot.rankTitle}</span>
                      {xpSnapshot.nextRankTitle && <span>Next: {xpSnapshot.nextRankTitle}</span>}
                    </div>
                  </div>

                  {xpSnapshot.sectorTotal > 0 && (
                    <div className="cr-vo-meter-card">
                      <div className="cr-vo-meter-row">
                        <span className="cr-vo-meter-label">{campaignNav.sectorCode} Core Progress</span>
                        <span className="cr-mono cr-tabular cr-vo-meter-val">
                          {xpSnapshot.newSectorSolved} / {xpSnapshot.sectorTotal} cleared
                        </span>
                      </div>

                      <div
                        role="progressbar"
                        aria-label="Division core progress"
                        aria-valuenow={xpSnapshot.newSectorSolved}
                        aria-valuemin={0}
                        aria-valuemax={Math.max(1, xpSnapshot.sectorTotal)}
                        className="cr-vo-bar-track"
                      >
                        <motion.div
                          className="cr-vo-bar-fill is-success"
                          initial={
                            shouldReduceMotion ? { scaleX: newSectorRatio } : { scaleX: prevSectorRatio }
                          }
                          animate={{ scaleX: newSectorRatio }}
                          transition={{
                            duration: shouldReduceMotion ? 0 : 0.75,
                            delay: shouldReduceMotion ? 0 : 0.3,
                            ease: EASE_OUT_EXPO,
                          }}
                        />
                      </div>
                    </div>
                  )}

                  {(xpSnapshot.bossJustDecrypted || xpSnapshot.sectorJustCleared || xpSnapshot.sectorJustConquered) && (
                    <motion.div
                      initial={shouldReduceMotion ? false : { opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: shouldReduceMotion ? 0 : 0.25,
                        delay: shouldReduceMotion ? 0 : 0.4,
                        ease: EASE_OUT_EXPO,
                      }}
                      className={`cr-vo-unlock-chip ${
                        xpSnapshot.sectorJustConquered
                          ? 'is-success'
                          : xpSnapshot.sectorJustCleared
                          ? 'is-info'
                          : 'is-amber'
                      }`}
                    >
                      {xpSnapshot.sectorJustConquered ? (
                        <>
                          <ShieldCheck size={14} strokeWidth={1.5} aria-hidden="true" />
                          <span>
                            DIVISION CONQUERED — Full Boss Mastery achieved &amp; Joint Ops clearance granted.
                          </span>
                        </>
                      ) : xpSnapshot.sectorJustCleared ? (
                        <>
                          <CheckCircle2 size={14} strokeWidth={1.5} aria-hidden="true" />
                          <span>
                            DIVISION CLEARED — Downstream divisions unlocked &amp; Final Boss decrypted.
                          </span>
                        </>
                      ) : (
                        <>
                          <Unlock size={14} strokeWidth={1.5} aria-hidden="true" />
                          <span>
                            DIVISION BOSS DECRYPTED — Final Boss target is now unlocked.
                          </span>
                        </>
                      )}
                    </motion.div>
                  )}
                </div>
              )}

              {/* Direct CTAs */}
              <div className="cr-vo-actions">
                <div className="cr-vo-actions-secondary">
                  <button
                    type="button"
                    onClick={onViewFullReport}
                    className="btn-secondary"
                    style={{ fontSize: '12.5px' }}
                  >
                    <FileText size={13} strokeWidth={1.5} aria-hidden="true" />
                    Judge Report
                  </button>

                  {hasNextMission && campaignNav.onReturnToMap && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        campaignNav.onReturnToMap?.();
                      }}
                      className="btn-secondary"
                      style={{ fontSize: '12.5px' }}
                    >
                      <MapIcon size={13} strokeWidth={1.5} aria-hidden="true" />
                      Return to Map
                    </button>
                  )}
                </div>

                {hasNextMission && campaignNav.onGoNext ? (
                  <button
                    ref={primaryBtnRef}
                    type="button"
                    onClick={() => {
                      onClose();
                      campaignNav.onGoNext?.();
                    }}
                    className={campaignNav.nextMission?.isBoss ? 'btn-danger' : 'btn-primary'}
                    style={{ fontSize: '13px' }}
                  >
                    {campaignNav.nextMission?.isBoss ? (
                      <Skull size={14} strokeWidth={1.5} aria-hidden="true" />
                    ) : null}
                    <span>
                      {campaignNav.nextMission?.isBoss ? 'Engage Boss' : 'Next Mission'}
                    </span>
                    <ArrowRight size={14} strokeWidth={1.5} aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    ref={primaryBtnRef}
                    type="button"
                    onClick={() => {
                      onClose();
                      campaignNav.onReturnToMap?.();
                    }}
                    className="btn-primary"
                    style={{ fontSize: '13px' }}
                  >
                    <MapIcon size={14} strokeWidth={1.5} aria-hidden="true" />
                    Return to Map
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

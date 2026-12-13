import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Clock,
  Cpu,
  Lock,
  Map as MapIcon,
  Radio,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import { ExecutionResult } from '../services/codeRunner';
import { CampaignNavContext, Problem } from '../types';
import { getMilitaryVerdictMessage, getTacticalAlertLine } from '../utils/militaryComms';
import { OutputDiff } from './OutputDiff';
import { getVerdictMeta, VerdictBadge } from './VerdictBadge';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface SubmissionModalProps {
  result: ExecutionResult | null;
  problem: Problem;
  campaignNav?: CampaignNavContext | null;
  onClose: () => void;
  onNextUnsolved?: () => void;
}

export const SubmissionModal: React.FC<SubmissionModalProps> = ({
  result,
  problem,
  campaignNav,
  onClose,
  onNextUnsolved,
}) => {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const isAccepted = result?.verdict === 'ACCEPTED';
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!result) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      prevFocus?.focus?.();
    };
  }, [result, onClose]);

  const meta = result ? getVerdictMeta(result.verdict) : null;
  const progressPct =
    result && result.totalTestCases > 0
      ? Math.round((result.passedTestCases / result.totalTestCases) * 100)
      : 0;
  const dispatch = result
    ? getMilitaryVerdictMessage(result.verdict, {
        seed: result.submissionId || `${problem.id}-${result.passedTestCases}-${result.runtimeMs}`,
        isBoss: campaignNav?.isBoss,
        hybridOverride: result.complexityAnalysis?.hybridOverride,
      })
    : null;
  const tacticalAlert =
    result && campaignNav && !isAccepted
      ? getTacticalAlertLine(result.verdict, {
          seed: result.submissionId || `${problem.id}-${result.passedTestCases}-${result.runtimeMs}`,
          sectorCode: campaignNav.sectorCode,
          isBoss: campaignNav.isBoss,
        })
      : null;

  return (
    <AnimatePresence>
      {result && meta && dispatch && (
        <motion.div
          key="submission-modal-overlay"
          initial={shouldReduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={shouldReduceMotion ? undefined : { opacity: 0 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.14, ease: EASE_OUT_EXPO }}
          className="cr-modal-overlay"
          style={{ animation: 'none' }}
          onClick={onClose}
        >
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={`Submission result for ${problem.title}`}
            tabIndex={-1}
            onClick={(e) => e.stopPropagation()}
            initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.98, y: 4 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.18, ease: EASE_OUT_EXPO }}
            className="cr-modal-dialog"
            style={{
              border: `1px solid ${meta.border}`,
              animation: 'none',
            }}
          >
        {/* Header */}
        <div
          className="cr-modal-head"
          style={{
            background: meta.bg,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', minWidth: 0 }}>
            <VerdictBadge verdict={result.verdict} size="lg" />
            <div style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--text-primary)' }}>
              {problem.title}
            </div>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            aria-label="Close submission result"
            onClick={onClose}
            className="cr-modal-close"
          >
            <X size={16} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="cr-modal-body">
          {/* Restrained Tactical Alert Line (Campaign WA/TLE/RTE) or Military Radio Banner */}
          {tacticalAlert ? (
            <div
              className="cr-ws-tactical-alert"
              style={{
                padding: '9px 12px',
                borderRadius: '8px',
                background: meta.bg,
                border: `1px solid ${meta.border}`,
              }}
            >
              <Radio size={13} strokeWidth={1.5} color={meta.color} aria-hidden="true" />
              <span className="cr-mono cr-ws-tactical-alert-tag" style={{ color: meta.color }}>
                {tacticalAlert.tag}
              </span>
              <span aria-hidden="true" style={{ color: 'var(--text-dim)' }}>—</span>
              <span style={{ color: 'var(--text-primary)' }}>{tacticalAlert.message}</span>
            </div>
          ) : (
            <div
              style={{
                background: meta.bg,
                border: `1px solid ${meta.border}`,
                borderRadius: '8px',
                padding: '11px 14px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '11px',
                  fontWeight: 700,
                  letterSpacing: '0.06em',
                  color: meta.color,
                  marginBottom: '4px',
                }}
              >
                <Radio size={13} strokeWidth={1.5} aria-hidden="true" />
                <span>COMMS : {dispatch.callsign} — {dispatch.headline}</span>
              </div>
              <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                {dispatch.body}
              </div>
            </div>
          )}

          {/* Testcases progress */}
          <div
            style={{
              background: 'var(--bg-primary)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '10px',
              padding: '12px 16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '12px',
            }}
          >
            <div>
              <div style={{ fontSize: '11px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 }}>
                Test Cases Passed
              </div>
              <div className="cr-tabular" style={{ fontSize: '20px', fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--text-primary)', marginTop: '2px' }}>
                {result.passedTestCases} / {result.totalTestCases}{' '}
                <span style={{ fontSize: '12.5px', fontWeight: 500, color: 'var(--text-secondary)' }}>
                  ({progressPct}%)
                </span>
              </div>
            </div>

            <div
              role="progressbar"
              aria-label="Test cases passed"
              aria-valuenow={result.passedTestCases}
              aria-valuemin={0}
              aria-valuemax={Math.max(1, result.totalTestCases)}
              style={{
                flex: '1 1 140px',
                maxWidth: '200px',
                minWidth: '120px',
                height: '6px',
                background: 'var(--bg-tertiary)',
                borderRadius: '999px',
                overflow: 'hidden',
              }}
            >
              <motion.div
                initial={shouldReduceMotion ? false : { scaleX: 0 }}
                animate={{ scaleX: progressPct / 100 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.45, ease: EASE_OUT_EXPO }}
                style={{
                  width: '100%',
                  height: '100%',
                  transformOrigin: '0% 50%',
                  background: meta.color,
                  borderRadius: '999px',
                }}
              />
            </div>
          </div>

          {/* Real Runtime & Limits */}
          <div className="cr-grid-2">
            <div
              style={{
                background: 'var(--bg-primary)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '10px',
                padding: '12px 14px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)', fontSize: '12px', marginBottom: '4px' }}>
                <Clock size={14} strokeWidth={1.5} color="var(--accent-amber-text)" aria-hidden="true" />
                <span>Max Case Runtime</span>
              </div>
              <div className="cr-tabular" style={{ fontSize: '20px', fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>
                {result.runtimeMs} <span style={{ fontSize: '12.5px', fontWeight: 500, color: 'var(--text-secondary)' }}>ms</span>
              </div>
              <div className="cr-tabular" style={{ fontSize: '11.5px', fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)', marginTop: '2px' }}>
                Limit: {problem.timeLimitMs} ms
              </div>
            </div>

            <div
              style={{
                background: 'var(--bg-primary)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '10px',
                padding: '12px 14px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)', fontSize: '12px', marginBottom: '4px' }}>
                <Cpu size={14} strokeWidth={1.5} color="var(--text-secondary)" aria-hidden="true" />
                <span>Memory Limit</span>
              </div>
              <div className="cr-tabular" style={{ fontSize: '20px', fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>
                {result.memoryMb > 0 ? result.memoryMb : problem.memoryLimitMb}{' '}
                <span style={{ fontSize: '12.5px', fontWeight: 500, color: 'var(--text-secondary)' }}>
                  MB {result.memoryMb > 0 ? 'used' : 'ceiling'}
                </span>
              </div>
              <div className="cr-tabular" style={{ fontSize: '11.5px', fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)', marginTop: '2px' }}>
                Configured cap: {problem.memoryLimitMb} MB
              </div>
            </div>
          </div>

          {/* Complexity Analysis Card */}
          {result.complexityAnalysis && (
            <div
              style={{
                background: 'var(--bg-primary)',
                border: result.complexityAnalysis.hybridOverride
                  ? '1px solid var(--accent-amber-border)'
                  : '1px solid var(--border-subtle)',
                borderRadius: '10px',
                padding: '12px 14px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--accent-amber-text)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <Sparkles size={14} strokeWidth={1.5} aria-hidden="true" /> Complexity Intelligence Report
                </span>
                <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
                  Engine: {result.complexityAnalysis.engine === 'llm' ? 'AI Analyzer' : 'Static Complexity Engine'}
                </span>
              </div>

              {result.complexityAnalysis.hybridOverride && (
                <div
                  style={{
                    background: 'var(--accent-amber-bg)',
                    border: '1px solid var(--accent-amber-border)',
                    color: 'var(--accent-amber-text)',
                    padding: '8px 10px',
                    borderRadius: '6px',
                    fontSize: '12px',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '7px',
                  }}
                >
                  <Zap size={14} strokeWidth={1.5} aria-hidden="true" />
                  <span>
                    Hybrid Judge Override: Code hit strict TLE, but its {result.complexityAnalysis.timeComplexity} complexity satisfies threshold ({result.complexityAnalysis.thresholdLabel}) → Accepted.
                  </span>
                </div>
              )}

              <div className="cr-grid-2">
                <div style={{ background: 'var(--bg-secondary)', padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
                  <div style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600 }}>TIME COMPLEXITY</div>
                  <div className="cr-tabular" style={{ fontSize: '16px', fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--text-primary)', marginTop: '2px' }}>
                    {result.complexityAnalysis.timeComplexity}
                  </div>
                </div>
                <div style={{ background: 'var(--bg-secondary)', padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
                  <div style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600 }}>SPACE COMPLEXITY</div>
                  <div className="cr-tabular" style={{ fontSize: '16px', fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--text-primary)', marginTop: '2px' }}>
                    {result.complexityAnalysis.spaceComplexity}
                  </div>
                </div>
              </div>

              <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                {result.complexityAnalysis.explanation}
                {result.complexityAnalysis.thresholdLabel && (
                  <span
                    style={{
                      marginLeft: '6px',
                      fontFamily: 'var(--font-mono)',
                      color: result.complexityAnalysis.meetsConstraint ? 'var(--verdict-ac-text)' : 'var(--verdict-wa-text)',
                      fontWeight: 600,
                    }}
                  >
                    [Target: {result.complexityAnalysis.thresholdLabel} — {result.complexityAnalysis.meetsConstraint ? 'PASS' : 'EXCEEDS'}]
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Failed Hidden Test Case */}
          {!isAccepted && result.failedTestCase?.isHidden && (
            <div
              style={{
                background: 'var(--bg-primary)',
                border: '1px solid var(--border-medium)',
                borderRadius: '8px',
                padding: '12px 14px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                fontSize: '12.5px',
                color: 'var(--text-secondary)',
              }}
            >
              <Lock size={15} strokeWidth={1.5} color="var(--accent-amber-text)" aria-hidden="true" />
              <span className="cr-tabular">
                Failed on <strong>Hidden Test Case #{result.failedTestCase.caseNumber}</strong> ({result.failedTestCase.verdict?.replace(/_/g, ' ')}). Hidden test inputs and outputs are protected; try testing edge cases in the custom Testcase tab.
              </span>
            </div>
          )}

          {/* Failed Sample Test Case with Diff */}
          {!isAccepted && result.failedTestCase && !result.failedTestCase.isHidden && (
            <div
              style={{
                background: 'var(--bg-primary)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '10px',
                padding: '12px 14px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
              }}
            >
              <div className="cr-tabular" style={{ color: meta.color, fontWeight: 700, fontSize: '12.5px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <AlertCircle size={15} strokeWidth={1.5} aria-hidden="true" />
                Failed on Sample Test Case #{result.failedTestCase.caseNumber || 1}
              </div>

              {result.failedTestCase.input !== undefined && (
                <div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', marginBottom: '4px' }}>
                    Input (stdin)
                  </div>
                  <pre className="cr-ws-code-block">
                    {result.failedTestCase.input || '(empty)'}
                  </pre>
                </div>
              )}

              {result.failedTestCase.userStdout && (
                <div>
                  <div style={{ color: 'var(--accent-amber-text)', fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', marginBottom: '4px' }}>
                    Stdout (Your Debug Logs)
                  </div>
                  <pre className="cr-ws-code-block" style={{ borderColor: 'var(--accent-amber-border)' }}>
                    {result.failedTestCase.userStdout}
                  </pre>
                </div>
              )}

              {result.failedTestCase.expected !== undefined && result.failedTestCase.actual !== undefined && (
                result.failedTestCase.matchAnyLine ? (
                  <div className="cr-grid-2">
                    <div>
                      <div style={{ color: 'var(--verdict-wa-text)', fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', marginBottom: '4px' }}>
                        Your Output
                      </div>
                      <pre className="cr-ws-code-block">
                        {result.failedTestCase.actual || '(empty)'}
                      </pre>
                    </div>
                    <div>
                      <div style={{ color: 'var(--verdict-ac-text)', fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', marginBottom: '4px' }}>
                        Accepted Answers (Any Line)
                      </div>
                      <pre className="cr-ws-code-block" style={{ color: 'var(--verdict-ac-text)' }}>
                        {result.failedTestCase.expected}
                      </pre>
                    </div>
                  </div>
                ) : (
                  <OutputDiff expected={result.failedTestCase.expected} actual={result.failedTestCase.actual} />
                )
              )}
            </div>
          )}

          {/* Compilation / Runtime Error Details */}
          {result.errorMessage && (
            <pre
              className="cr-ws-code-block"
              style={{
                background: meta.bg,
                borderColor: meta.border,
                padding: '10px 12px',
              }}
            >
              {result.errorMessage}
            </pre>
          )}

          {/* Camp Mission Debrief & Seamless Navigation Prompt */}
          {campaignNav && isAccepted && (
            <div
              style={{
                background: 'var(--accent-amber-bg)',
                border: '1px solid var(--accent-amber-border)',
                borderRadius: '10px',
                padding: '12px 14px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--accent-amber-text)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <ShieldCheck size={15} strokeWidth={1.5} aria-hidden="true" />
                  {campaignNav.nextMission
                    ? 'OPERATION CLEARED — Move forward to next mission?'
                    : campaignNav.sectorJustConquered
                      ? `${campaignNav.sectorCode} (${campaignNav.agentName}) CONQUERED`
                      : campaignNav.sectorJustCleared
                        ? `${campaignNav.sectorCode} (${campaignNav.agentName}) CLEARED — Downstream Unlocked`
                        : 'OPERATION CLEARED — STANDING BY'}
                </div>
                <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-secondary)' }}>
                  {campaignNav.sectorCode} · {campaignNav.agentName}
                </span>
              </div>

              {campaignNav.nextMission && (
                <div style={{ fontSize: '13px', color: 'var(--text-primary)' }}>
                  Next Target:{' '}
                  <strong style={{ color: campaignNav.nextMission.isBoss ? 'var(--verdict-wa-text)' : 'var(--accent-amber-text)' }}>
                    {campaignNav.nextMission.isBoss ? 'BOSS RAID: ' : ''}
                    {campaignNav.nextMission.title}
                  </strong>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {campaignNav.prevMission && campaignNav.onGoPrev && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        campaignNav.onGoPrev!();
                      }}
                      className="btn-secondary"
                      style={{ padding: '7px 12px', fontSize: '12px' }}
                    >
                      <ArrowLeft size={13} strokeWidth={1.5} aria-hidden="true" /> Previous Mission
                    </button>
                  )}
                  {campaignNav.onReturnToMap && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        campaignNav.onReturnToMap!();
                      }}
                      className="btn-secondary"
                      style={{ padding: '7px 12px', fontSize: '12px' }}
                    >
                      <MapIcon size={13} strokeWidth={1.5} aria-hidden="true" /> Warfare Map
                    </button>
                  )}
                </div>

                {campaignNav.nextMission && campaignNav.onGoNext && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      campaignNav.onGoNext!();
                    }}
                    className="btn-primary"
                    style={{ padding: '8px 16px', fontSize: '12.5px' }}
                  >
                    Move Forward to Next Mission <ArrowRight size={14} strokeWidth={1.5} aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Footer Actions */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', paddingTop: '4px', flexWrap: 'wrap' }}>
            <div>
              {campaignNav && !isAccepted && campaignNav.prevMission && campaignNav.onGoPrev && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    campaignNav.onGoPrev!();
                  }}
                  className="btn-secondary"
                  style={{ fontSize: '12px' }}
                >
                  <ArrowLeft size={13} strokeWidth={1.5} aria-hidden="true" /> Previous Mission
                </button>
              )}
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button type="button" onClick={onClose} className="btn-secondary">
                Close
              </button>
              {isAccepted && !campaignNav && onNextUnsolved && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNextUnsolved();
                  }}
                  className="btn-primary"
                >
                  Next Unsolved
                  <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
                </button>
              )}
              {isAccepted && !campaignNav && !onNextUnsolved && (
                <button type="button" onClick={onClose} className="btn-primary">
                  Continue Practice
                  <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

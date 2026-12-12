import React, { useEffect, useRef } from 'react';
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
import confetti from 'canvas-confetti';
import { ExecutionResult } from '../services/codeRunner';
import { CampaignNavContext, Problem } from '../types';
import { getMilitaryVerdictMessage } from '../utils/militaryComms';
import { OutputDiff } from './OutputDiff';
import { getVerdictMeta, VerdictBadge } from './VerdictBadge';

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
  const isAccepted = result?.verdict === 'ACCEPTED';
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isAccepted) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    try {
      const colors = ['#f59e0b', '#fbbf24', '#22c55e'];
      confetti({
        particleCount: 55,
        angle: 60,
        spread: 55,
        origin: { x: 0.16, y: 0.65 },
        colors,
      });
      confetti({
        particleCount: 55,
        angle: 120,
        spread: 55,
        origin: { x: 0.84, y: 0.65 },
        colors,
      });
      if (campaignNav?.isBoss || campaignNav?.sectorJustConquered) {
        setTimeout(() => {
          confetti({
            particleCount: 85,
            spread: 90,
            origin: { x: 0.5, y: 0.52 },
            colors,
          });
        }, 260);
      }
    } catch {
      // ignore confetti failures
    }
  }, [isAccepted, result, campaignNav?.isBoss, campaignNav?.sectorJustConquered]);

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

  if (!result) return null;

  const meta = getVerdictMeta(result.verdict);
  const progressPct =
    result.totalTestCases > 0 ? Math.round((result.passedTestCases / result.totalTestCases) * 100) : 0;
  const dispatch = getMilitaryVerdictMessage(result.verdict, {
    seed: result.submissionId || `${problem.id}-${result.passedTestCases}-${result.runtimeMs}`,
    isBoss: campaignNav?.isBoss,
    hybridOverride: result.complexityAnalysis?.hybridOverride,
  });

  return (
    <div
      className="cr-modal-backdrop"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'var(--bg-overlay)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 2000,
        padding: '16px',
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={`Submission result for ${problem.title}`}
        onClick={(e) => e.stopPropagation()}
        className="cr-modal-panel"
        style={{
          background: 'var(--bg-secondary)',
          border: `1px solid ${meta.border}`,
          borderRadius: '12px',
          width: '100%',
          maxWidth: '720px',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: 'var(--shadow-lg)',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '14px 18px',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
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
            className="cr-ws-icon-btn"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '16px 18px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {/* Military Radio Transmission Banner */}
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
              <Radio size={13} aria-hidden="true" />
              <span>COMMS : {dispatch.callsign} — {dispatch.headline}</span>
            </div>
            <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
              {dispatch.body}
            </div>
          </div>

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
              <div
                className="cr-xp-bar-fill"
                style={{
                  width: `${progressPct}%`,
                  height: '100%',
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
                <Clock size={14} color="var(--accent-amber)" aria-hidden="true" />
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
                <Cpu size={14} color="var(--text-secondary)" aria-hidden="true" />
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
                <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--accent-amber)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <Sparkles size={14} aria-hidden="true" /> Complexity Intelligence Report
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
                    color: 'var(--accent-amber)',
                    padding: '8px 10px',
                    borderRadius: '6px',
                    fontSize: '12px',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '7px',
                  }}
                >
                  <Zap size={14} aria-hidden="true" />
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
                      color: result.complexityAnalysis.meetsConstraint ? 'var(--verdict-ac)' : 'var(--verdict-wa)',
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
              <Lock size={15} color="var(--accent-amber)" aria-hidden="true" />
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
                <AlertCircle size={15} aria-hidden="true" />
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
                  <div style={{ color: 'var(--accent-amber)', fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', marginBottom: '4px' }}>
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
                      <div style={{ color: 'var(--verdict-wa)', fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', marginBottom: '4px' }}>
                        Your Output
                      </div>
                      <pre className="cr-ws-code-block">
                        {result.failedTestCase.actual || '(empty)'}
                      </pre>
                    </div>
                    <div>
                      <div style={{ color: 'var(--verdict-ac)', fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', marginBottom: '4px' }}>
                        Accepted Answers (Any Line)
                      </div>
                      <pre className="cr-ws-code-block" style={{ color: 'var(--verdict-ac)' }}>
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
                <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--accent-amber)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <ShieldCheck size={15} aria-hidden="true" />
                  {campaignNav.nextMission
                    ? 'OPERATION CLEARED — Move forward to next mission?'
                    : campaignNav.sectorJustConquered
                      ? `${campaignNav.sectorCode} (${campaignNav.agentName}) CONQUERED`
                      : 'OPERATION CLEARED — STANDING BY'}
                </div>
                <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-secondary)' }}>
                  {campaignNav.sectorCode} · {campaignNav.agentName}
                </span>
              </div>

              {campaignNav.nextMission && (
                <div style={{ fontSize: '13px', color: 'var(--text-primary)' }}>
                  Next Target:{' '}
                  <strong style={{ color: campaignNav.nextMission.isBoss ? 'var(--verdict-wa)' : 'var(--accent-amber)' }}>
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
                      <ArrowLeft size={13} aria-hidden="true" /> Previous Mission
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
                      <MapIcon size={13} aria-hidden="true" /> Warfare Map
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
                    Move Forward to Next Mission <ArrowRight size={14} aria-hidden="true" />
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
                  <ArrowLeft size={13} aria-hidden="true" /> Previous Mission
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
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
              )}
              {isAccepted && !campaignNav && !onNextUnsolved && (
                <button type="button" onClick={onClose} className="btn-primary">
                  Continue Practice
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

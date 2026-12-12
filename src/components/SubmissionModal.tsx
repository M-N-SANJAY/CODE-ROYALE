import React, { useEffect } from 'react';
import { Clock, Cpu, X, ArrowRight, ArrowLeft, AlertCircle, Lock, Sparkles, Zap, Radio, ShieldCheck, Map as MapIcon } from 'lucide-react';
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
}

export const SubmissionModal: React.FC<SubmissionModalProps> = ({
  result,
  problem,
  campaignNav,
  onClose,
}) => {
  const isAccepted = result?.verdict === 'ACCEPTED';

  useEffect(() => {
    if (isAccepted) {
      try {
        const colors = ['#fbbf24', '#10b981', '#38bdf8', '#a855f7'];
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
              colors: ['#fbbf24', '#f59e0b', '#10b981'],
            });
          }, 260);
        }
      } catch {
        // ignore
      }
    }
  }, [isAccepted, result, campaignNav?.isBoss, campaignNav?.sectorJustConquered]);

  useEffect(() => {
    if (!result) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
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
        background: 'rgba(0, 0, 0, 0.72)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 2000,
        padding: '16px',
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Submission result for ${problem.title}`}
        onClick={(e) => e.stopPropagation()}
        className={`cr-modal-panel ${isAccepted ? 'cr-victory-pulse' : 'cr-verdict-shake'}`}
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
            padding: '16px 20px',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            background: meta.bg,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', minWidth: 0 }}>
            <VerdictBadge verdict={result.verdict} size="lg" />
            <div style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--text-secondary)' }}>
              {problem.title}
            </div>
          </div>

          <button
            type="button"
            aria-label="Close submission result"
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              padding: '6px',
              borderRadius: '6px',
              flexShrink: 0,
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '18px 20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Military Radio Transmission Banner */}
          <div
            style={{
              background: isAccepted ? 'rgba(16, 185, 129, 0.08)' : 'rgba(239, 68, 68, 0.08)',
              border: `1px solid ${meta.border}`,
              borderLeft: `4px solid ${meta.color}`,
              borderRadius: '10px',
              padding: '12px 15px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '10.5px', fontWeight: 900, letterSpacing: '0.08em', color: meta.color, marginBottom: '4px' }}>
              <span className="cr-live-dot" />
              <Radio size={13} />
              <span>COMMS : {dispatch.callsign} — {dispatch.headline}</span>
            </div>
            <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
              {dispatch.body}
            </div>
          </div>

          {/* Testcases progress */}
          <div
            style={{
              background: 'var(--bg-tertiary)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '10px',
              padding: '14px 18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '16px',
            }}
          >
            <div>
              <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
                Test Cases Passed
              </div>
              <div style={{ fontSize: '22px', fontWeight: 800, color: 'var(--text-primary)', marginTop: '2px' }}>
                {result.passedTestCases} / {result.totalTestCases}{' '}
                <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)' }}>
                  ({progressPct}%)
                </span>
              </div>
            </div>

            <div style={{ width: '180px', height: '8px', background: 'var(--bg-elevated)', borderRadius: '999px', overflow: 'hidden' }}>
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
                background: 'var(--bg-tertiary)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '10px',
                padding: '14px 16px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)', fontSize: '12px', marginBottom: '4px' }}>
                <Clock size={14} color="var(--accent-amber)" />
                <span>Max Case Runtime</span>
              </div>
              <div className="cr-tabular" style={{ fontSize: '22px', fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>
                {result.runtimeMs} <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-muted)' }}>ms</span>
              </div>
              <div className="cr-tabular" style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '2px' }}>
                Limit: {problem.timeLimitMs} ms
              </div>
            </div>

            <div
              style={{
                background: 'var(--bg-tertiary)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '10px',
                padding: '14px 16px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)', fontSize: '12px', marginBottom: '4px' }}>
                <Cpu size={14} color="var(--accent-purple)" />
                <span>Memory Limit</span>
              </div>
              <div className="cr-tabular" style={{ fontSize: '22px', fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>
                {result.memoryMb > 0 ? result.memoryMb : problem.memoryLimitMb}{' '}
                <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-muted)' }}>
                  MB {result.memoryMb > 0 ? 'used' : 'ceiling'}
                </span>
              </div>
              <div className="cr-tabular" style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '2px' }}>
                Configured cap: {problem.memoryLimitMb} MB
              </div>
            </div>
          </div>

          {/* Intelligent Complexity Analysis Card (Always shown on every submission) */}
          {result.complexityAnalysis && (
            <div
              style={{
                background: 'var(--bg-tertiary)',
                border: result.complexityAnalysis.hybridOverride
                  ? '1px solid var(--accent-amber-border)'
                  : '1px solid var(--border-subtle)',
                borderRadius: '10px',
                padding: '14px 16px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                <span style={{ fontSize: '12px', fontWeight: 800, color: 'var(--accent-amber)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <Sparkles size={14} /> Complexity Intelligence Report
                </span>
                <span style={{ fontSize: '10.5px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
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
                    borderRadius: '8px',
                    fontSize: '12px',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '7px',
                  }}
                >
                  <Zap size={14} />
                  Hybrid Judge Override: Code hit strict TLE, but its {result.complexityAnalysis.timeComplexity} complexity satisfies threshold ({result.complexityAnalysis.thresholdLabel}) → Accepted!
                </div>
              )}

              <div className="cr-grid-2">
                <div style={{ background: 'var(--bg-secondary)', padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
                  <div style={{ fontSize: '10.5px', color: 'var(--text-muted)', fontWeight: 700 }}>TIME COMPLEXITY</div>
                  <div style={{ fontSize: '17px', fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--text-primary)', marginTop: '2px' }}>
                    {result.complexityAnalysis.timeComplexity}
                  </div>
                </div>
                <div style={{ background: 'var(--bg-secondary)', padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
                  <div style={{ fontSize: '10.5px', color: 'var(--text-muted)', fontWeight: 700 }}>SPACE COMPLEXITY</div>
                  <div style={{ fontSize: '17px', fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--accent-purple)', marginTop: '2px' }}>
                    {result.complexityAnalysis.spaceComplexity}
                  </div>
                </div>
              </div>

              <div style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                {result.complexityAnalysis.explanation}
                {result.complexityAnalysis.thresholdLabel && (
                  <span style={{ marginLeft: '6px', fontFamily: 'var(--font-mono)', color: result.complexityAnalysis.meetsConstraint ? 'var(--verdict-ac)' : 'var(--verdict-wa)', fontWeight: 700 }}>
                    [Target: {result.complexityAnalysis.thresholdLabel} — {result.complexityAnalysis.meetsConstraint ? 'PASS' : 'EXCEEDS'}]
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Failed Hidden Test Case (Privacy-preserving) */}
          {!isAccepted && result.failedTestCase?.isHidden && (
            <div
              style={{
                background: 'var(--bg-tertiary)',
                border: '1px solid var(--border-medium)',
                borderRadius: '10px',
                padding: '14px 16px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                fontSize: '13px',
                color: 'var(--text-secondary)',
              }}
            >
              <Lock size={16} color="var(--accent-purple)" />
              <span>
                Failed on <strong>Hidden Test Case #{result.failedTestCase.caseNumber}</strong> ({result.failedTestCase.verdict?.replace(/_/g, ' ')}). Hidden test inputs and outputs are protected.
              </span>
            </div>
          )}

          {/* Failed Sample Test Case with Diff */}
          {!isAccepted && result.failedTestCase && !result.failedTestCase.isHidden && (
            <div
              style={{
                background: 'var(--bg-tertiary)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '10px',
                padding: '14px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
              }}
            >
              <div style={{ color: meta.color, fontWeight: 700, fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <AlertCircle size={15} />
                Failed on Sample Test Case #{result.failedTestCase.caseNumber || 1}
              </div>

              {result.failedTestCase.input !== undefined && (
                <div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>
                    Input (stdin)
                  </div>
                  <pre
                    style={{
                      color: 'var(--text-primary)',
                      background: 'var(--bg-code)',
                      border: '1px solid var(--border-subtle)',
                      padding: '8px 10px',
                      borderRadius: '6px',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '12px',
                      overflowX: 'auto',
                    }}
                  >
                    {result.failedTestCase.input || '(empty)'}
                  </pre>
                </div>
              )}

              {result.failedTestCase.userStdout && (
                <div>
                  <div style={{ color: 'var(--accent-amber)', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>
                    Stdout (Your Debug Logs)
                  </div>
                  <pre
                    style={{
                      color: 'var(--text-secondary)',
                      background: 'var(--bg-code)',
                      border: '1px solid var(--accent-amber-border)',
                      padding: '8px 10px',
                      borderRadius: '6px',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '12px',
                      overflowX: 'auto',
                    }}
                  >
                    {result.failedTestCase.userStdout}
                  </pre>
                </div>
              )}

              {result.failedTestCase.expected !== undefined && result.failedTestCase.actual !== undefined && (
                result.failedTestCase.matchAnyLine ? (
                  <div className="cr-grid-2">
                    <div>
                      <div style={{ color: 'var(--verdict-wa)', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>
                        Your Output
                      </div>
                      <pre style={{ background: 'var(--bg-code)', border: '1px solid var(--border-subtle)', padding: '8px 10px', borderRadius: '6px', fontFamily: 'var(--font-mono)', fontSize: '12px' }}>
                        {result.failedTestCase.actual || '(empty)'}
                      </pre>
                    </div>
                    <div>
                      <div style={{ color: 'var(--verdict-ac)', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>
                        Accepted Answers (Any Line)
                      </div>
                      <pre style={{ background: 'var(--bg-code)', border: '1px solid var(--border-subtle)', padding: '8px 10px', borderRadius: '6px', fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--verdict-ac)' }}>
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
            <div
              style={{
                background: 'var(--verdict-ce-bg)',
                border: '1px solid var(--verdict-ce-border)',
                borderRadius: '8px',
                padding: '12px',
                fontFamily: 'var(--font-mono)',
                fontSize: '12px',
                color: 'var(--text-primary)',
                whiteSpace: 'pre-wrap',
                overflowX: 'auto',
              }}
            >
              {result.errorMessage}
            </div>
          )}

          {/* Camp Mission Debrief & Seamless Navigation Prompt */}
          {campaignNav && isAccepted && (
            <div
              style={{
                background: 'var(--accent-amber-bg)',
                border: '1px solid var(--accent-amber-border)',
                borderRadius: '10px',
                padding: '14px 16px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--accent-amber)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <ShieldCheck size={15} />
                  {campaignNav.nextMission
                    ? 'OPERATION CLEARED — Move forward to next mission?'
                    : campaignNav.sectorJustConquered
                      ? `${campaignNav.sectorCode} (${campaignNav.agentName}) CONQUERED!`
                      : 'OPERATION CLEARED — STANDING BY'}
                </div>
                <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)' }}>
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
                      style={{ padding: '7px 12px', fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                    >
                      <ArrowLeft size={13} /> Previous Mission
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
                      style={{ padding: '7px 12px', fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                    >
                      <MapIcon size={13} /> Warfare Map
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
                    style={{ padding: '8px 16px', fontSize: '12.5px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                  >
                    Move Forward to Next Mission <ArrowRight size={14} />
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
                  style={{ fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                >
                  <ArrowLeft size={13} /> Previous Mission
                </button>
              )}
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={onClose} className="btn-secondary">
                Close
              </button>
              {isAccepted && !campaignNav && (
                <button onClick={onClose} className="btn-primary">
                  Continue Practice
                  <ArrowRight size={15} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

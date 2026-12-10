import React, { useEffect } from 'react';
import { Clock, Cpu, X, ArrowRight, AlertCircle, Lock, Sparkles, Zap } from 'lucide-react';
import confetti from 'canvas-confetti';
import { ExecutionResult } from '../services/codeRunner';
import { Problem } from '../types';
import { OutputDiff } from './OutputDiff';
import { getVerdictMeta, VerdictBadge } from './VerdictBadge';

interface SubmissionModalProps {
  result: ExecutionResult | null;
  problem: Problem;
  onClose: () => void;
}

export const SubmissionModal: React.FC<SubmissionModalProps> = ({ result, problem, onClose }) => {
  const isAccepted = result?.verdict === 'ACCEPTED';

  useEffect(() => {
    if (isAccepted) {
      try {
        confetti({
          particleCount: 70,
          spread: 65,
          origin: { y: 0.6 },
        });
      } catch {
        // ignore
      }
    }
  }, [isAccepted, result]);

  if (!result) return null;

  const meta = getVerdictMeta(result.verdict);
  const progressPct =
    result.totalTestCases > 0 ? Math.round((result.passedTestCases / result.totalTestCases) * 100) : 0;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0, 0, 0, 0.72)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 2000,
        padding: '20px',
      }}
    >
      <div
        style={{
          background: 'var(--bg-secondary)',
          border: `1px solid ${meta.border}`,
          borderRadius: '16px',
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
            padding: '18px 24px',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: meta.bg,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <VerdictBadge verdict={result.verdict} size="lg" />
            <div style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--text-secondary)' }}>
              {problem.title}
            </div>
          </div>

          <button
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              padding: '6px',
              borderRadius: '6px',
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '22px 24px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '18px' }}>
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
                style={{
                  width: `${progressPct}%`,
                  height: '100%',
                  background: meta.color,
                  borderRadius: '999px',
                  transition: 'width 0.3s ease',
                }}
              />
            </div>
          </div>

          {/* Real Runtime & Limits */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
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
              <div style={{ fontSize: '22px', fontWeight: 800, color: 'var(--text-primary)' }}>
                {result.runtimeMs} <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-muted)' }}>ms</span>
              </div>
              <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '2px' }}>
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
              <div style={{ fontSize: '22px', fontWeight: 800, color: 'var(--text-primary)' }}>
                {result.memoryMb > 0 ? result.memoryMb : problem.memoryLimitMb}{' '}
                <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-muted)' }}>
                  MB {result.memoryMb > 0 ? 'used' : 'ceiling'}
                </span>
              </div>
              <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '2px' }}>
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

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div style={{ background: 'var(--bg-secondary)', padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
                  <div style={{ fontSize: '10.5px', color: 'var(--text-muted)', fontWeight: 700 }}>TIME COMPLEXITY</div>
                  <div style={{ fontSize: '17px', fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--text-primary)', marginTop: '2px' }}>
                    {result.complexityAnalysis.timeComplexity}
                  </div>
                </div>
                <div style={{ background: 'var(--bg-secondary)', padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
                  <div style={{ fontSize: '10.5px', color: 'var(--text-muted)', fontWeight: 700 }}>SPACE COMPLEXITY</div>
                  <div style={{ fontSize: '17px', fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--accent-purple)', marginTop: '2px' }}>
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
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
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

          {/* Footer Actions */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', paddingTop: '4px' }}>
            <button onClick={onClose} className="btn-secondary">
              Close
            </button>
            {isAccepted && (
              <button onClick={onClose} className="btn-primary">
                Continue Practice
                <ArrowRight size={15} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

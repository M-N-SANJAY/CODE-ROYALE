import React, { useState, useEffect, useRef, useCallback } from 'react';
import Editor from '@monaco-editor/react';
import {
  Play,
  Send,
  RotateCcw,
  ChevronLeft,
  FileText,
  History,
  Shield,
  AlertTriangle,
  Maximize2,
  Terminal as TerminalIcon,
  CheckCircle2,
  Clock,
  Cpu,
  Plus,
  Trash2,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  GripVertical,
  GripHorizontal,
} from 'lucide-react';
import { useCodeRoyale } from '../context/CodeRoyaleContext';
import { useTheme } from '../context/ThemeContext';
import { Problem, Language, TestCase, Difficulty, RuntimeStatusResponse } from '../types';
import {
  runSampleCode,
  submitSolutionCode,
  getAvailableRuntimes,
  ExecutionResult,
} from '../services/codeRunner';
import { SubmissionModal } from './SubmissionModal';
import { MarkdownRenderer } from './MarkdownRenderer';
import { OutputDiff } from './OutputDiff';
import { VerdictBadge, getVerdictMeta } from './VerdictBadge';
import { requestContestFullscreen } from '../services/antiCheatEngine';

interface ProblemWorkspaceProps {
  problem: Problem;
  onBack: () => void;
  contestId?: string;
  onNextProblem?: () => void;
  onPrevProblem?: () => void;
}

const DRAFT_KEY = (probId: string, lang: Language) => `code_royale_draft_${probId}_${lang}`;

export const ProblemWorkspace: React.FC<ProblemWorkspaceProps> = ({
  problem,
  onBack,
  contestId,
}) => {
  const { currentUser, refreshSubmissions, logAntiCheatEvent, contests, submissions } = useCodeRoyale();
  const { theme } = useTheme();

  const contest = contestId ? contests.find((c) => c.id === contestId) : null;
  const isContestMode = !!contest;

  // Editor & Runtimes
  const [selectedLanguage, setSelectedLanguage] = useState<Language>('javascript');
  const [code, setCode] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY(problem.id, 'javascript'));
      if (saved !== null) return saved;
    } catch {
      // ignore
    }
    return problem.boilerplate.javascript || '';
  });
  const [fontSize, setFontSize] = useState<number>(14);
  const [runtimes, setRuntimes] = useState<RuntimeStatusResponse | null>(null);

  // Split Pane Layout (percentages)
  const containerRef = useRef<HTMLDivElement>(null);
  const rightPaneRef = useRef<HTMLDivElement>(null);
  const [leftWidthPct, setLeftWidthPct] = useState<number>(45);
  const [editorHeightPct, setEditorHeightPct] = useState<number>(60);
  const [isConsoleCollapsed, setIsConsoleCollapsed] = useState<boolean>(false);
  const [draggingAxis, setDraggingAxis] = useState<'h' | 'v' | null>(null);

  // Tabs
  const [leftTab, setLeftTab] = useState<'description' | 'submissions'>('description');
  const [consoleTab, setConsoleTab] = useState<'testcase' | 'result'>('testcase');

  // Testcases
  const [customTestCases, setCustomTestCases] = useState<TestCase[]>(problem.sampleTestCases);
  const [activeTestCaseIndex, setActiveTestCaseIndex] = useState<number>(0);
  const [activeResultCaseIndex, setActiveResultCaseIndex] = useState<number>(0);
  const [copiedExampleIdx, setCopiedExampleIdx] = useState<number | null>(null);

  // Execution
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [runResult, setRunResult] = useState<ExecutionResult | null>(null);
  const [runError, setRunError] = useState<string | null>(null);
  const [submissionResult, setSubmissionResult] = useState<ExecutionResult | null>(null);

  // Anti-cheat proctoring
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [tabSwitchCount, setTabSwitchCount] = useState<number>(0);
  const [showCheatWarning, setShowCheatWarning] = useState<boolean>(false);
  const [cheatWarningMsg, setCheatWarningMsg] = useState<string>('');

  useEffect(() => {
    getAvailableRuntimes()
      .then(setRuntimes)
      .catch(() => {});
  }, []);

  // Sync editor draft when problem or language changes
  useEffect(() => {
    let initial = problem.boilerplate[selectedLanguage] || '';
    try {
      const saved = localStorage.getItem(DRAFT_KEY(problem.id, selectedLanguage));
      if (saved !== null) initial = saved;
    } catch {
      // ignore
    }
    setCode(initial);
  }, [problem.id, problem.boilerplate, selectedLanguage]);

  // Reset test cases & results when switching problems
  useEffect(() => {
    setCustomTestCases(problem.sampleTestCases.length > 0 ? problem.sampleTestCases : [{ id: 'custom-1', input: '', expectedOutput: '' }]);
    setActiveTestCaseIndex(0);
    setActiveResultCaseIndex(0);
    setRunResult(null);
    setRunError(null);
  }, [problem.id, problem.sampleTestCases]);

  // Resizable split pane drag handlers
  useEffect(() => {
    if (!draggingAxis) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (draggingAxis === 'h' && containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const pct = ((e.clientX - rect.left) / rect.width) * 100;
        setLeftWidthPct(Math.min(70, Math.max(25, pct)));
      } else if (draggingAxis === 'v' && rightPaneRef.current) {
        const rect = rightPaneRef.current.getBoundingClientRect();
        const pct = ((e.clientY - rect.top) / rect.height) * 100;
        setEditorHeightPct(Math.min(82, Math.max(22, pct)));
        if (isConsoleCollapsed && pct < 80) setIsConsoleCollapsed(false);
      }
    };

    const handleMouseUp = () => setDraggingAxis(null);

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [draggingAxis, isConsoleCollapsed]);

  // Anti-cheat listeners in contest mode
  useEffect(() => {
    if (!isContestMode || !contestId) return;

    const handleFullscreenChange = () => {
      const isNowFull = !!document.fullscreenElement;
      setIsFullscreen(isNowFull);
      if (!isNowFull) {
        logAntiCheatEvent({
          contestId,
          userId: currentUser.id,
          username: currentUser.username,
          problemId: problem.id,
          type: 'FULLSCREEN_EXIT',
          severity: 'medium',
          details: `Participant exited fullscreen mode while solving ${problem.title}`,
        });
        setCheatWarningMsg('Warning: Fullscreen exited. Remain in fullscreen mode during the contest.');
        setShowCheatWarning(true);
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        setTabSwitchCount((prev) => {
          const updated = prev + 1;
          logAntiCheatEvent({
            contestId,
            userId: currentUser.id,
            username: currentUser.username,
            problemId: problem.id,
            type: 'TAB_SWITCH',
            severity: updated >= 3 ? 'critical' : 'high',
            details: `Tab switch / focus blur detected (Violation #${updated})`,
          });
          setCheatWarningMsg(
            `Proctor Alert: Tab switch detected (Violation #${updated} of ${contest?.maxTabSwitchesAllowed || 3} allowed).`
          );
          setShowCheatWarning(true);
          return updated;
        });
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F12' || (e.ctrlKey && e.shiftKey && ['I', 'J', 'C'].includes(e.key.toUpperCase()))) {
        e.preventDefault();
        logAntiCheatEvent({
          contestId,
          userId: currentUser.id,
          username: currentUser.username,
          problemId: problem.id,
          type: 'DEVTOOLS_OPEN',
          severity: 'critical',
          details: `Attempted to open DevTools (${e.key}) during contest`,
        });
        setCheatWarningMsg('Proctor Alert: Developer Tools inspection is prohibited during contests.');
        setShowCheatWarning(true);
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isContestMode, contestId, currentUser, problem.id, problem.title, contest, logAntiCheatEvent]);

  const handleEditorChange = (newCode: string | undefined) => {
    const val = newCode ?? '';
    const diff = val.length - code.length;
    if (isContestMode && contestId && !contest?.allowPaste && diff > 60) {
      logAntiCheatEvent({
        contestId,
        userId: currentUser.id,
        username: currentUser.username,
        problemId: problem.id,
        type: 'PASTE_DROP',
        severity: 'high',
        details: `Large code insertion detected: ${diff} characters pasted`,
      });
      setCheatWarningMsg(`Proctor Alert: Large paste of ${diff} characters flagged by CODE ROYALE Sentinel.`);
      setShowCheatWarning(true);
    }
    setCode(val);
    try {
      localStorage.setItem(DRAFT_KEY(problem.id, selectedLanguage), val);
    } catch {
      // ignore
    }
  };

  const handleRunCode = useCallback(async () => {
    if (isRunning || isSubmitting) return;
    setIsRunning(true);
    setRunError(null);
    setConsoleTab('result');
    setIsConsoleCollapsed(false);
    try {
      const cases = customTestCases.length > 0 ? customTestCases : problem.sampleTestCases;
      const res = await runSampleCode(problem, selectedLanguage, code, cases);
      setRunResult(res);
      setActiveResultCaseIndex(0);
    } catch (err) {
      setRunError((err as Error).message);
    } finally {
      setIsRunning(false);
    }
  }, [isRunning, isSubmitting, customTestCases, problem, selectedLanguage, code]);

  const handleSubmitCode = useCallback(async () => {
    if (isRunning || isSubmitting) return;
    setIsSubmitting(true);
    setRunError(null);
    try {
      const res = await submitSolutionCode(problem, selectedLanguage, code, contestId);
      setSubmissionResult(res);
      await refreshSubmissions();
    } catch (err) {
      setRunError((err as Error).message);
      setConsoleTab('result');
      setIsConsoleCollapsed(false);
    } finally {
      setIsSubmitting(false);
    }
  }, [isRunning, isSubmitting, problem, selectedLanguage, code, contestId, refreshSubmissions]);

  // Keyboard shortcuts Ctrl+Enter / Ctrl+Shift+Enter
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        if (e.shiftKey) handleSubmitCode();
        else handleRunCode();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleRunCode, handleSubmitCode]);

  const handleResetCode = () => {
    if (window.confirm('Reset editor to starter template?')) {
      const starter = problem.boilerplate[selectedLanguage] || '';
      setCode(starter);
      try {
        localStorage.removeItem(DRAFT_KEY(problem.id, selectedLanguage));
      } catch {
        // ignore
      }
    }
  };

  const handleAddCustomCase = () => {
    const nextIdx = customTestCases.length + 1;
    setCustomTestCases((prev) => [
      ...prev,
      { id: `custom-${Date.now()}`, input: '', expectedOutput: '' },
    ]);
    setActiveTestCaseIndex(nextIdx - 1);
  };

  const handleRemoveCustomCase = (idx: number) => {
    if (customTestCases.length <= 1) return;
    setCustomTestCases((prev) => prev.filter((_, i) => i !== idx));
    setActiveTestCaseIndex((prev) => Math.max(0, prev >= idx ? prev - 1 : prev));
  };

  const getDifficultyBadge = (diff: Difficulty) => {
    if (diff === 'Easy') return <span className="badge-easy">Easy</span>;
    if (diff === 'Medium') return <span className="badge-medium">Medium</span>;
    return <span className="badge-hard">Hard</span>;
  };

  const problemSubmissions = submissions.filter((s) => s.problemId === problem.id);
  const activeCase = customTestCases[activeTestCaseIndex] || customTestCases[0];
  const activeResultCase = runResult?.results[activeResultCaseIndex] || runResult?.results[0];
  const selectedLangRuntime = runtimes?.languages[selectedLanguage];

  return (
    <div style={{ height: 'calc(100vh - 58px)', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--bg-app)' }}>
      {/* Top Workspace Toolbar */}
      <div
        style={{
          height: '46px',
          backgroundColor: 'var(--bg-secondary)',
          borderBottom: '1px solid var(--border-subtle)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 14px',
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
          <button
            onClick={onBack}
            className="btn-secondary"
            style={{ padding: '4px 10px', fontSize: '12px', height: '30px' }}
          >
            <ChevronLeft size={14} />
            {isContestMode ? 'Contest Arena' : 'Problem List'}
          </button>

          <span
            style={{
              fontWeight: 700,
              fontSize: '14.5px',
              color: 'var(--text-primary)',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {problem.title}
          </span>
          {getDifficultyBadge(problem.difficulty)}

          {isContestMode && (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                background: 'var(--accent-purple-bg)',
                border: '1px solid var(--accent-purple-border)',
                padding: '2px 9px',
                borderRadius: '999px',
                fontSize: '11px',
                color: 'var(--accent-purple)',
                fontWeight: 700,
              }}
            >
              <Shield size={12} />
              Sentinel Active
              {tabSwitchCount > 0 && (
                <span style={{ background: 'var(--verdict-wa)', color: '#fff', padding: '0 5px', borderRadius: '999px', fontSize: '10px' }}>
                  {tabSwitchCount}
                </span>
              )}
            </span>
          )}
        </div>

        {/* Center/Right Run & Submit Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {isContestMode && !isFullscreen && (
            <button
              onClick={requestContestFullscreen}
              className="btn-secondary"
              style={{ height: '30px', fontSize: '12px', padding: '4px 10px', color: 'var(--accent-amber)' }}
            >
              <Maximize2 size={13} />
              Fullscreen
            </button>
          )}

          <button
            onClick={handleRunCode}
            disabled={isRunning || isSubmitting}
            className="btn-secondary"
            title="Run Sample Tests (Ctrl+Enter)"
            style={{ height: '32px', fontSize: '13px', padding: '4px 14px' }}
          >
            <Play size={14} color="var(--accent-amber)" />
            {isRunning ? 'Running...' : 'Run'}
          </button>

          <button
            onClick={handleSubmitCode}
            disabled={isRunning || isSubmitting}
            className="btn-primary"
            title="Submit Solution (Ctrl+Shift+Enter)"
            style={{ height: '32px', fontSize: '13px', padding: '4px 16px' }}
          >
            <Send size={14} />
            {isSubmitting ? 'Judging...' : 'Submit'}
          </button>
        </div>
      </div>

      {/* Proctoring Warning Banner */}
      {showCheatWarning && (
        <div
          style={{
            background: 'var(--verdict-wa)',
            color: '#fff',
            padding: '8px 18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '12.5px',
            fontWeight: 600,
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertTriangle size={16} />
            <span>{cheatWarningMsg}</span>
          </div>
          <button
            onClick={() => setShowCheatWarning(false)}
            style={{ background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer', fontWeight: 700 }}
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Resizable Split-Pane Workspace */}
      <div
        ref={containerRef}
        style={{
          flex: 1,
          display: 'flex',
          minHeight: 0,
          overflow: 'hidden',
          padding: '8px',
          gap: '0px',
        }}
      >
        {/* LEFT PANE: Problem Statement & Submissions */}
        <div
          style={{
            width: `${leftWidthPct}%`,
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            backgroundColor: 'var(--bg-secondary)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '10px',
            overflow: 'hidden',
          }}
        >
          {/* Left Tabs */}
          <div
            style={{
              height: '40px',
              borderBottom: '1px solid var(--border-subtle)',
              display: 'flex',
              alignItems: 'center',
              padding: '0 10px',
              gap: '4px',
              backgroundColor: 'var(--bg-tertiary)',
              flexShrink: 0,
            }}
          >
            <button
              onClick={() => setLeftTab('description')}
              style={{
                background: leftTab === 'description' ? 'var(--bg-secondary)' : 'transparent',
                color: leftTab === 'description' ? 'var(--text-primary)' : 'var(--text-secondary)',
                border: leftTab === 'description' ? '1px solid var(--border-subtle)' : '1px solid transparent',
                padding: '5px 12px',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '12.5px',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <FileText size={13} color="var(--accent-amber)" />
              Description
            </button>

            <button
              onClick={() => setLeftTab('submissions')}
              style={{
                background: leftTab === 'submissions' ? 'var(--bg-secondary)' : 'transparent',
                color: leftTab === 'submissions' ? 'var(--text-primary)' : 'var(--text-secondary)',
                border: leftTab === 'submissions' ? '1px solid var(--border-subtle)' : '1px solid transparent',
                padding: '5px 12px',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '12.5px',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <History size={13} color="var(--accent-purple)" />
              Submissions ({problemSubmissions.length})
            </button>
          </div>

          {/* Left Scroll Area */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '20px 22px' }}>
            {leftTab === 'description' ? (
              <div>
                <h1 style={{ fontSize: '20px', fontWeight: 800, marginBottom: '12px', color: 'var(--text-primary)' }}>
                  {problem.title}
                </h1>

                {/* Meta Badges */}
                <div style={{ display: 'flex', gap: '8px', marginBottom: '18px', flexWrap: 'wrap', alignItems: 'center' }}>
                  {getDifficultyBadge(problem.difficulty)}
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      fontSize: '11.5px',
                      padding: '2px 9px',
                      borderRadius: '999px',
                      background: 'var(--bg-tertiary)',
                      border: '1px solid var(--border-subtle)',
                      color: 'var(--text-secondary)',
                      fontWeight: 600,
                    }}
                  >
                    <Clock size={12} /> {problem.timeLimitMs} ms
                  </span>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      fontSize: '11.5px',
                      padding: '2px 9px',
                      borderRadius: '999px',
                      background: 'var(--bg-tertiary)',
                      border: '1px solid var(--border-subtle)',
                      color: 'var(--text-secondary)',
                      fontWeight: 600,
                    }}
                  >
                    <Cpu size={12} /> {problem.memoryLimitMb} MB
                  </span>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                    Acceptance: <strong style={{ color: 'var(--text-primary)' }}>{problem.acceptanceRate}%</strong>
                  </span>
                </div>

                {/* Tags */}
                {problem.tags.length > 0 && (
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '18px' }}>
                    {problem.tags.map((tag) => (
                      <span
                        key={tag}
                        style={{
                          fontSize: '11px',
                          background: 'var(--bg-tertiary)',
                          color: 'var(--text-secondary)',
                          padding: '2px 8px',
                          borderRadius: '6px',
                          border: '1px solid var(--border-subtle)',
                          fontWeight: 600,
                        }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                {/* Markdown Description */}
                <MarkdownRenderer content={problem.description} />

                {/* Input & Output Format */}
                {problem.inputFormat && (
                  <div style={{ marginTop: '18px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '6px', color: 'var(--text-primary)' }}>
                      Input Format
                    </h3>
                    <MarkdownRenderer content={problem.inputFormat} />
                  </div>
                )}

                {problem.outputFormat && (
                  <div style={{ marginTop: '14px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '6px', color: 'var(--text-primary)' }}>
                      Output Format
                    </h3>
                    <MarkdownRenderer content={problem.outputFormat} />
                  </div>
                )}

                {/* Examples */}
                {problem.examples.length > 0 && (
                  <div style={{ marginTop: '20px' }}>
                    <h3 style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '10px', color: 'var(--text-primary)' }}>
                      Examples
                    </h3>
                    {problem.examples.map((ex, i) => (
                      <div
                        key={i}
                        style={{
                          background: 'var(--bg-tertiary)',
                          border: '1px solid var(--border-subtle)',
                          borderRadius: '8px',
                          padding: '12px 14px',
                          marginBottom: '10px',
                          fontSize: '12.5px',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                          <span style={{ fontWeight: 700, color: 'var(--accent-amber)' }}>Example {i + 1}</span>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard?.writeText(ex.input);
                              setCopiedExampleIdx(i);
                              setTimeout(() => setCopiedExampleIdx(null), 1500);
                            }}
                            style={{
                              background: 'transparent',
                              border: 'none',
                              color: 'var(--text-muted)',
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              fontSize: '11px',
                            }}
                          >
                            {copiedExampleIdx === i ? <Check size={12} color="var(--verdict-ac)" /> : <Copy size={12} />}
                            {copiedExampleIdx === i ? 'Copied' : 'Copy Input'}
                          </button>
                        </div>

                        <div style={{ fontFamily: 'var(--font-mono)', marginBottom: '6px' }}>
                          <div style={{ color: 'var(--text-muted)', fontSize: '11px', fontWeight: 700 }}>Input:</div>
                          <pre style={{ margin: '2px 0 0', whiteSpace: 'pre-wrap', color: 'var(--text-primary)' }}>{ex.input}</pre>
                        </div>
                        <div style={{ fontFamily: 'var(--font-mono)' }}>
                          <div style={{ color: 'var(--text-muted)', fontSize: '11px', fontWeight: 700 }}>Output:</div>
                          <pre style={{ margin: '2px 0 0', whiteSpace: 'pre-wrap', color: 'var(--text-primary)' }}>{ex.output}</pre>
                        </div>
                        {ex.explanation && (
                          <div style={{ color: 'var(--text-secondary)', marginTop: '6px', fontSize: '12px' }}>
                            <strong>Explanation:</strong> {ex.explanation}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Constraints */}
                {problem.constraints.length > 0 && (
                  <div style={{ marginTop: '18px' }}>
                    <h3 style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '8px', color: 'var(--text-primary)' }}>
                      Constraints
                    </h3>
                    <ul style={{ paddingLeft: '20px', color: 'var(--text-secondary)', fontSize: '12.5px', lineHeight: 1.8 }}>
                      {problem.constraints.map((c, i) => (
                        <li key={i} style={{ fontFamily: 'var(--font-mono)' }}>{c}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Hints */}
                {problem.hints.length > 0 && (
                  <div style={{ marginTop: '18px' }}>
                    <h3 style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '8px', color: 'var(--text-primary)' }}>
                      Hints
                    </h3>
                    {problem.hints.map((h, i) => (
                      <details
                        key={i}
                        style={{
                          background: 'var(--bg-tertiary)',
                          border: '1px solid var(--border-subtle)',
                          borderRadius: '8px',
                          padding: '9px 12px',
                          marginBottom: '8px',
                          fontSize: '13px',
                          cursor: 'pointer',
                        }}
                      >
                        <summary style={{ fontWeight: 600, color: 'var(--accent-amber)' }}>Hint {i + 1}</summary>
                        <p style={{ marginTop: '8px', color: 'var(--text-secondary)' }}>{h}</p>
                      </details>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div>
                <h2 style={{ fontSize: '16px', fontWeight: 800, marginBottom: '12px', color: 'var(--text-primary)' }}>
                  Your Submission History
                </h2>
                {problemSubmissions.length === 0 ? (
                  <div style={{ color: 'var(--text-muted)', fontSize: '13px', textAlign: 'center', padding: '40px 16px' }}>
                    No submissions yet for this problem.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {problemSubmissions.map((sub) => (
                      <div
                        key={sub.id}
                        style={{
                          background: 'var(--bg-tertiary)',
                          border: '1px solid var(--border-subtle)',
                          borderRadius: '8px',
                          padding: '10px 14px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '10px',
                        }}
                      >
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                            <VerdictBadge verdict={sub.verdict} size="sm" />
                            <span style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600 }}>
                              {sub.passedTestCases}/{sub.totalTestCases} passed
                            </span>
                          </div>
                          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                            {new Date(sub.submittedAt).toLocaleString()} • {sub.language.toUpperCase()} • {sub.runtimeMs} ms
                          </div>
                        </div>

                        <button
                          onClick={() => {
                            setSelectedLanguage(sub.language);
                            setCode(sub.code);
                          }}
                          className="btn-secondary"
                          style={{ padding: '4px 10px', fontSize: '11.5px' }}
                        >
                          Load Code
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* HORIZONTAL RESIZER */}
        <div
          className="split-handle-h"
          data-dragging={draggingAxis === 'h'}
          onMouseDown={() => setDraggingAxis('h')}
          onDoubleClick={() => setLeftWidthPct(45)}
          title="Drag to resize (double-click to reset)"
        >
          <GripVertical size={12} color="var(--text-dim)" />
        </div>

        {/* RIGHT PANE: Code Editor + Bottom Testcase/Result Console */}
        <div
          ref={rightPaneRef}
          style={{
            flex: 1,
            minWidth: 0,
            minHeight: 0,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {/* TOP-RIGHT: Monaco Code Editor */}
          <div
            style={{
              height: isConsoleCollapsed ? 'calc(100% - 42px)' : `${editorHeightPct}%`,
              minHeight: '140px',
              display: 'flex',
              flexDirection: 'column',
              backgroundColor: 'var(--bg-secondary)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '10px',
              overflow: 'hidden',
            }}
          >
            {/* Editor Toolbar */}
            <div
              style={{
                height: '40px',
                backgroundColor: 'var(--bg-tertiary)',
                borderBottom: '1px solid var(--border-subtle)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0 12px',
                flexShrink: 0,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <select
                  value={selectedLanguage}
                  onChange={(e) => setSelectedLanguage(e.target.value as Language)}
                  style={{ height: '28px', fontSize: '12px', padding: '2px 8px', fontWeight: 700 }}
                >
                  <option value="javascript">JavaScript (Node.js)</option>
                  <option value="python">Python 3</option>
                  <option value="java">Java (JDK 21)</option>
                  <option value="cpp">C++ 17</option>
                </select>

                {selectedLangRuntime && !selectedLangRuntime.available && (
                  <span
                    title={selectedLangRuntime.reason}
                    style={{
                      fontSize: '11px',
                      color: 'var(--verdict-tle)',
                      background: 'var(--verdict-tle-bg)',
                      border: '1px solid var(--verdict-tle-border)',
                      padding: '2px 8px',
                      borderRadius: '6px',
                      fontWeight: 600,
                    }}
                  >
                    Compiler unavailable
                  </span>
                )}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <select
                  value={fontSize}
                  onChange={(e) => setFontSize(Number(e.target.value))}
                  title="Editor font size"
                  style={{ height: '26px', fontSize: '11.5px', padding: '1px 6px' }}
                >
                  {[12, 13, 14, 15, 16, 18].map((sz) => (
                    <option key={sz} value={sz}>{sz}px</option>
                  ))}
                </select>

                <button
                  onClick={handleResetCode}
                  title="Reset to starter code"
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--text-muted)',
                    cursor: 'pointer',
                    padding: '4px',
                    display: 'inline-flex',
                  }}
                >
                  <RotateCcw size={14} />
                </button>
              </div>
            </div>

            <div style={{ flex: 1, minHeight: 0 }}>
              <Editor
                height="100%"
                language={selectedLanguage}
                value={code}
                theme={theme === 'dark' ? 'vs-dark' : 'vs'}
                onChange={handleEditorChange}
                options={{
                  fontSize,
                  minimap: { enabled: false },
                  scrollBeyondLastLine: false,
                  lineNumbers: 'on',
                  tabSize: 2,
                  automaticLayout: true,
                  fontFamily: "'JetBrains Mono', Consolas, monospace",
                  fontLigatures: true,
                  padding: { top: 10, bottom: 10 },
                }}
              />
            </div>
          </div>

          {/* VERTICAL RESIZER */}
          {!isConsoleCollapsed && (
            <div
              className="split-handle-v"
              data-dragging={draggingAxis === 'v'}
              onMouseDown={() => setDraggingAxis('v')}
              onDoubleClick={() => setEditorHeightPct(60)}
              title="Drag to resize console (double-click to reset)"
            >
              <GripHorizontal size={12} color="var(--text-dim)" />
            </div>
          )}

          {/* BOTTOM-RIGHT: Testcase / Console Output */}
          <div
            style={{
              flex: isConsoleCollapsed ? '0 0 38px' : 1,
              minHeight: isConsoleCollapsed ? '38px' : '120px',
              backgroundColor: 'var(--bg-secondary)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '10px',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
            }}
          >
            {/* Console Tabs Header */}
            <div
              style={{
                height: '38px',
                borderBottom: isConsoleCollapsed ? 'none' : '1px solid var(--border-subtle)',
                backgroundColor: 'var(--bg-tertiary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0 10px',
                flexShrink: 0,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <button
                  onClick={() => {
                    setConsoleTab('testcase');
                    setIsConsoleCollapsed(false);
                  }}
                  style={{
                    background: consoleTab === 'testcase' ? 'var(--bg-secondary)' : 'transparent',
                    color: consoleTab === 'testcase' ? 'var(--text-primary)' : 'var(--text-secondary)',
                    border: consoleTab === 'testcase' ? '1px solid var(--border-subtle)' : '1px solid transparent',
                    padding: '4px 10px',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '12px',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <TerminalIcon size={13} color="var(--accent-amber)" />
                  Testcase
                </button>

                <button
                  onClick={() => {
                    setConsoleTab('result');
                    setIsConsoleCollapsed(false);
                  }}
                  style={{
                    background: consoleTab === 'result' ? 'var(--bg-secondary)' : 'transparent',
                    color: consoleTab === 'result' ? 'var(--text-primary)' : 'var(--text-secondary)',
                    border: consoleTab === 'result' ? '1px solid var(--border-subtle)' : '1px solid transparent',
                    padding: '4px 10px',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '12px',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <CheckCircle2 size={13} color="var(--verdict-ac)" />
                  Test Result
                </button>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {runResult && (
                  <VerdictBadge verdict={runResult.verdict} size="sm" />
                )}
                <button
                  onClick={() => setIsConsoleCollapsed(!isConsoleCollapsed)}
                  title={isConsoleCollapsed ? 'Expand console' : 'Collapse console'}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--text-muted)',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    padding: '4px',
                  }}
                >
                  {isConsoleCollapsed ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                </button>
              </div>
            </div>

            {!isConsoleCollapsed && (
              <div style={{ flex: 1, overflowY: 'auto', padding: '12px 14px' }}>
                {consoleTab === 'testcase' ? (
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px', flexWrap: 'wrap' }}>
                      {customTestCases.map((tc, idx) => (
                        <div key={tc.id} style={{ display: 'inline-flex', alignItems: 'center', gap: '2px' }}>
                          <button
                            onClick={() => setActiveTestCaseIndex(idx)}
                            style={{
                              background: activeTestCaseIndex === idx ? 'var(--bg-tertiary)' : 'transparent',
                              color: activeTestCaseIndex === idx ? 'var(--text-primary)' : 'var(--text-secondary)',
                              border: activeTestCaseIndex === idx ? '1px solid var(--border-medium)' : '1px solid var(--border-subtle)',
                              padding: '4px 10px',
                              borderRadius: '6px',
                              cursor: 'pointer',
                              fontSize: '12px',
                              fontWeight: 600,
                            }}
                          >
                            Case {idx + 1}
                          </button>
                          {customTestCases.length > 1 && (
                            <button
                              onClick={() => handleRemoveCustomCase(idx)}
                              title="Remove case"
                              style={{ background: 'transparent', border: 'none', color: 'var(--text-dim)', cursor: 'pointer', padding: '2px' }}
                            >
                              <Trash2 size={12} />
                            </button>
                          )}
                        </div>
                      ))}

                      <button
                        onClick={handleAddCustomCase}
                        className="btn-secondary"
                        style={{ padding: '4px 9px', fontSize: '11.5px' }}
                      >
                        <Plus size={12} /> Custom
                      </button>
                    </div>

                    {activeCase && (
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                        <div>
                          <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
                            INPUT (stdin)
                          </label>
                          <textarea
                            rows={4}
                            value={activeCase.input}
                            onChange={(e) => {
                              const val = e.target.value;
                              setCustomTestCases((prev) =>
                                prev.map((c, i) => (i === activeTestCaseIndex ? { ...c, input: val } : c))
                              );
                            }}
                            style={{ width: '100%', fontFamily: 'var(--font-mono)', fontSize: '12.5px' }}
                          />
                        </div>

                        <div>
                          <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
                            EXPECTED OUTPUT (optional for custom)
                          </label>
                          <textarea
                            rows={4}
                            value={activeCase.expectedOutput}
                            onChange={(e) => {
                              const val = e.target.value;
                              setCustomTestCases((prev) =>
                                prev.map((c, i) => (i === activeTestCaseIndex ? { ...c, expectedOutput: val } : c))
                              );
                            }}
                            style={{ width: '100%', fontFamily: 'var(--font-mono)', fontSize: '12.5px' }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div>
                    {runError && (
                      <div
                        style={{
                          background: 'var(--verdict-wa-bg)',
                          border: '1px solid var(--verdict-wa-border)',
                          color: 'var(--verdict-wa)',
                          padding: '10px 14px',
                          borderRadius: '8px',
                          fontSize: '12.5px',
                          marginBottom: '12px',
                        }}
                      >
                        {runError}
                      </div>
                    )}

                    {!runResult && !runError && (
                      <div style={{ color: 'var(--text-muted)', fontSize: '13px', textAlign: 'center', padding: '26px' }}>
                        Click <strong>Run</strong> (or press <code>Ctrl+Enter</code>) to execute your code against the test cases.
                      </div>
                    )}

                    {runResult && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {/* Verdict Summary Banner */}
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '10px 14px',
                            borderRadius: '8px',
                            background: getVerdictMeta(runResult.verdict).bg,
                            border: `1px solid ${getVerdictMeta(runResult.verdict).border}`,
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <VerdictBadge verdict={runResult.verdict} size="md" />
                            <span style={{ fontSize: '12.5px', color: 'var(--text-secondary)', fontWeight: 600 }}>
                              {runResult.passedTestCases}/{runResult.totalTestCases} cases passed
                            </span>
                          </div>
                          <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                            Runtime: <strong style={{ color: 'var(--text-primary)' }}>{runResult.runtimeMs} ms</strong>
                          </span>
                        </div>

                        {runResult.verdict === 'COMPILE_ERROR' && runResult.errorMessage && (
                          <pre
                            style={{
                              background: 'var(--verdict-ce-bg)',
                              border: '1px solid var(--verdict-ce-border)',
                              color: 'var(--text-primary)',
                              padding: '12px',
                              borderRadius: '8px',
                              fontFamily: 'var(--font-mono)',
                              fontSize: '12px',
                              whiteSpace: 'pre-wrap',
                              overflowX: 'auto',
                            }}
                          >
                            {runResult.errorMessage}
                          </pre>
                        )}

                        {runResult.verdict !== 'COMPILE_ERROR' && runResult.results.length > 0 && (
                          <>
                            {/* Per-case result tabs */}
                            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                              {runResult.results.map((r, idx) => (
                                <button
                                  key={r.id}
                                  onClick={() => setActiveResultCaseIndex(idx)}
                                  style={{
                                    background: activeResultCaseIndex === idx ? 'var(--bg-tertiary)' : 'transparent',
                                    color: 'var(--text-primary)',
                                    border:
                                      activeResultCaseIndex === idx
                                        ? '1px solid var(--border-medium)'
                                        : '1px solid var(--border-subtle)',
                                    padding: '4px 10px',
                                    borderRadius: '6px',
                                    cursor: 'pointer',
                                    fontSize: '12px',
                                    fontWeight: 600,
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                  }}
                                >
                                  <span
                                    style={{
                                      width: '7px',
                                      height: '7px',
                                      borderRadius: '50%',
                                      background: r.passed ? 'var(--verdict-ac)' : 'var(--verdict-wa)',
                                    }}
                                  />
                                  Case {r.index}
                                </button>
                              ))}
                            </div>

                            {activeResultCase && (
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '12px' }}>
                                  <VerdictBadge verdict={activeResultCase.verdict} size="sm" />
                                  <span style={{ color: 'var(--text-muted)' }}>{activeResultCase.runtimeMs} ms</span>
                                </div>

                                <div>
                                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>
                                    Input (stdin)
                                  </div>
                                  <pre
                                    style={{
                                      background: 'var(--bg-code)',
                                      border: '1px solid var(--border-subtle)',
                                      padding: '8px 10px',
                                      borderRadius: '6px',
                                      fontFamily: 'var(--font-mono)',
                                      fontSize: '12px',
                                      color: 'var(--text-primary)',
                                      whiteSpace: 'pre-wrap',
                                    }}
                                  >
                                    {activeResultCase.input || '(empty)'}
                                  </pre>
                                </div>

                                {activeResultCase.verdict === 'WRONG_ANSWER' && activeResultCase.expectedOutput !== undefined ? (
                                  <OutputDiff
                                    expected={activeResultCase.expectedOutput}
                                    actual={activeResultCase.actualOutput || ''}
                                  />
                                ) : (
                                  <div style={{ display: 'grid', gridTemplateColumns: activeResultCase.expectedOutput ? '1fr 1fr' : '1fr', gap: '10px' }}>
                                    <div>
                                      <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>
                                        Output (stdout)
                                      </div>
                                      <pre
                                        style={{
                                          background: 'var(--bg-code)',
                                          border: '1px solid var(--border-subtle)',
                                          padding: '8px 10px',
                                          borderRadius: '6px',
                                          fontFamily: 'var(--font-mono)',
                                          fontSize: '12px',
                                          color: 'var(--text-primary)',
                                          whiteSpace: 'pre-wrap',
                                        }}
                                      >
                                        {activeResultCase.actualOutput || '(empty)'}
                                      </pre>
                                    </div>
                                    {activeResultCase.expectedOutput !== undefined && activeResultCase.expectedOutput !== '' && (
                                      <div>
                                        <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>
                                          Expected Output
                                        </div>
                                        <pre
                                          style={{
                                            background: 'var(--bg-code)',
                                            border: '1px solid var(--border-subtle)',
                                            padding: '8px 10px',
                                            borderRadius: '6px',
                                            fontFamily: 'var(--font-mono)',
                                            fontSize: '12px',
                                            color: 'var(--verdict-ac)',
                                            whiteSpace: 'pre-wrap',
                                          }}
                                        >
                                          {activeResultCase.expectedOutput}
                                        </pre>
                                      </div>
                                    )}
                                  </div>
                                )}

                                {(activeResultCase.stderr || activeResultCase.errorMessage) && (
                                  <div>
                                    <div style={{ fontSize: '11px', color: 'var(--verdict-re)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>
                                      Stderr / Error
                                    </div>
                                    <pre
                                      style={{
                                        background: 'var(--verdict-re-bg)',
                                        border: '1px solid var(--verdict-re-border)',
                                        padding: '8px 10px',
                                        borderRadius: '6px',
                                        fontFamily: 'var(--font-mono)',
                                        fontSize: '12px',
                                        color: 'var(--text-primary)',
                                        whiteSpace: 'pre-wrap',
                                      }}
                                    >
                                      {activeResultCase.stderr || activeResultCase.errorMessage}
                                    </pre>
                                  </div>
                                )}
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <SubmissionModal
        result={submissionResult}
        problem={problem}
        onClose={() => setSubmissionResult(null)}
      />
    </div>
  );
};

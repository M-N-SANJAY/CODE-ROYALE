import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import Editor, { OnMount } from '@monaco-editor/react';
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
  Minimize2,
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
  Code2,
  GitBranch,
  ListOrdered,
  WrapText,
  Sparkles,
  Bookmark,
  StickyNote,
  Eye,
  Edit3,
  ChevronRight,
  FolderKanban,
  Radio,
} from 'lucide-react';
import { useCodeRoyale } from '../context/CodeRoyaleContext';
import { useTheme } from '../context/ThemeContext';
import {
  CampaignNavContext,
  CampaignSector,
  Difficulty,
  Language,
  Problem,
  RuntimeStatusResponse,
  TestCase,
} from '../types';
import { api } from '../services/api';
import { AgentCaseFileModal } from './AgentCaseFileModal';
import { getMilitaryVerdictMessage } from '../utils/militaryComms';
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
import { InlineNotice } from './ui/InlineNotice';
import { requestContestFullscreen } from '../services/antiCheatEngine';
import { getBattleTier } from '../utils/battleTiers';
import {
  formatBinaryTreeInput,
  formatLinkedListInput,
  parseBinaryTreePreview,
  parseLinkedListPreview,
} from '../utils/structurePreview';

interface ProblemWorkspaceProps {
  problem: Problem;
  onBack: () => void;
  contestId?: string;
  campaignSectorId?: string | null;
  onSelectCampaignProblem?: (problemId: string) => void;
  onSubmitted?: () => void;
}

const DRAFT_KEY = (probId: string, lang: Language) => `code_royale_draft_v2_${probId}_${lang}`;

function getInitialDraft(problem: Problem, lang: Language): string {
  try {
    const saved = localStorage.getItem(DRAFT_KEY(problem.id, lang));
    if (saved !== null) return saved;
  } catch {
    // ignore storage errors
  }
  return problem.boilerplate[lang] || '';
}

const StructurePreviewBadge: React.FC<{ problemType: Problem['problemType']; input: string }> = ({
  problemType,
  input,
}) => {
  if (problemType === 'linked_list') {
    const parsed = parseLinkedListPreview(input);
    return (
      <div
        style={{
          marginTop: '6px',
          padding: '8px 10px',
          borderRadius: '6px',
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border-subtle)',
          fontSize: '12px',
          fontFamily: 'var(--font-mono)',
        }}
      >
        <div style={{ fontSize: '10px', color: 'var(--accent-amber)', fontWeight: 800, marginBottom: '4px' }}>
          LINKED LIST VISUAL ({parsed.isEmpty ? 'Empty' : `${parsed.count} nodes`})
        </div>
        {!parsed.isValid ? (
          <span style={{ color: 'var(--verdict-wa)', fontSize: '11.5px' }}>{parsed.warning}</span>
        ) : parsed.isEmpty ? (
          <span style={{ color: 'var(--text-muted)' }}>head → null</span>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flexWrap: 'wrap' }}>
            {parsed.values.map((v, idx) => (
              <React.Fragment key={idx}>
                <span
                  style={{
                    padding: '2px 8px',
                    borderRadius: '5px',
                    background: 'var(--accent-amber-bg)',
                    border: '1px solid var(--accent-amber-border)',
                    color: 'var(--text-primary)',
                    fontWeight: 700,
                  }}
                >
                  {v}
                </span>
                <span style={{ color: 'var(--text-muted)' }}>→</span>
              </React.Fragment>
            ))}
            <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>null</span>
          </div>
        )}
      </div>
    );
  }

  if (problemType === 'binary_tree') {
    const parsed = parseBinaryTreePreview(input);
    return (
      <div
        style={{
          marginTop: '6px',
          padding: '8px 10px',
          borderRadius: '6px',
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border-subtle)',
          fontSize: '12px',
          fontFamily: 'var(--font-mono)',
        }}
      >
        <div style={{ fontSize: '10px', color: 'var(--accent-purple)', fontWeight: 800, marginBottom: '4px' }}>
          BINARY TREE VISUAL ({parsed.isEmpty ? 'Level 0 • Empty Tree' : `${parsed.levels} level(s)`})
        </div>
        {!parsed.isValid ? (
          <span style={{ color: 'var(--verdict-wa)', fontSize: '11.5px' }}>{parsed.warning}</span>
        ) : parsed.isEmpty ? (
          <span style={{ color: 'var(--text-muted)' }}>root = null</span>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {parsed.nodesByLevel.map((row, lvlIdx) => (
              <div key={lvlIdx} style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '10.5px', color: 'var(--text-dim)', minWidth: '30px' }}>L{lvlIdx + 1}:</span>
                {row.map((val, nIdx) => (
                  <span
                    key={nIdx}
                    style={{
                      padding: '1px 7px',
                      borderRadius: '5px',
                      background: val === null ? 'transparent' : 'var(--accent-purple-bg)',
                      border: val === null ? '1px dashed var(--border-subtle)' : '1px solid var(--accent-purple-border)',
                      color: val === null ? 'var(--text-dim)' : 'var(--text-primary)',
                      fontWeight: val === null ? 400 : 700,
                      fontSize: '11.5px',
                    }}
                  >
                    {val === null ? 'null' : val}
                  </span>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return null;
};

export const ProblemWorkspace: React.FC<ProblemWorkspaceProps> = ({
  problem,
  onBack,
  contestId,
  campaignSectorId,
  onSelectCampaignProblem,
  onSubmitted,
}) => {
  const {
    currentUser,
    refreshSubmissions,
    logAntiCheatEvent,
    contests,
    submissions,
    problemLists,
    toggleProblemInList,
    createProblemList,
  } = useCodeRoyale();
  const { theme } = useTheme();

  const contest = contestId ? contests.find((c) => c.id === contestId) : null;
  const isContestMode = !!contest;
  const allowedLanguages = useMemo<Language[]>(
    () =>
      contest && contest.allowedLanguages && contest.allowedLanguages.length > 0
        ? contest.allowedLanguages
        : ['javascript', 'python', 'java', 'cpp'],
    [contest]
  );

  // Editor & Runtimes
  const [selectedLanguage, setSelectedLanguage] = useState<Language>(() =>
    allowedLanguages.includes('javascript') ? 'javascript' : allowedLanguages[0]
  );
  const codeRef = useRef<string>(getInitialDraft(problem, selectedLanguage));
  const editorRef = useRef<Parameters<OnMount>[0] | null>(null);
  const monacoRef = useRef<Parameters<OnMount>[1] | null>(null);
  const suppressChangeRef = useRef<boolean>(false);

  const [fontSize, setFontSize] = useState<number>(14);
  const [tabSize, setTabSize] = useState<number>(2);
  const [wordWrap, setWordWrap] = useState<'on' | 'off'>('off');
  const [autocompleteEnabled, setAutocompleteEnabled] = useState<boolean>(() => {
    try {
      return localStorage.getItem('code_royale_autocomplete') !== '0';
    } catch {
      return true;
    }
  });
  const [isEditorExpanded, setIsEditorExpanded] = useState<boolean>(false);
  const [cursorPos, setCursorPos] = useState<{ line: number; column: number }>({ line: 1, column: 1 });
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [runtimes, setRuntimes] = useState<RuntimeStatusResponse | null>(null);

  // Split Pane Layout (percentages)
  const containerRef = useRef<HTMLDivElement>(null);
  const rightPaneRef = useRef<HTMLDivElement>(null);
  const [leftWidthPct, setLeftWidthPct] = useState<number>(45);
  const [editorHeightPct, setEditorHeightPct] = useState<number>(62);
  const [isConsoleCollapsed, setIsConsoleCollapsed] = useState<boolean>(false);
  const [draggingAxis, setDraggingAxis] = useState<'h' | 'v' | null>(null);

  // Tabs
  const [leftTab, setLeftTab] = useState<'description' | 'submissions' | 'notes'>('description');
  const [consoleTab, setConsoleTab] = useState<'testcase' | 'result'>('testcase');
  const [mobilePane, setMobilePane] = useState<'description' | 'editor'>('description');
  const [showTags, setShowTags] = useState(false);
  const [campSector, setCampSector] = useState<CampaignSector | null>(null);
  const [showCaseFileModal, setShowCaseFileModal] = useState(false);

  const loadCampSector = useCallback(async () => {
    if (!campaignSectorId || isContestMode) {
      setCampSector(null);
      return null;
    }
    try {
      const data = await api.getCampaign();
      const found = data.sectors.find((s) => s.id === campaignSectorId) || null;
      setCampSector(found);
      return found;
    } catch {
      return null;
    }
  }, [campaignSectorId, isContestMode]);

  useEffect(() => {
    loadCampSector();
  }, [loadCampSector, problem.id]);

  useEffect(() => {
    setShowTags(false);
  }, [problem.id]);

  // Personal Revision Notes & Custom Lists state
  const [noteContent, setNoteContent] = useState('');
  const [notePreview, setNotePreview] = useState(false);
  const [noteSaving, setNoteSaving] = useState(false);
  const [noteSavedAt, setNoteSavedAt] = useState<string | null>(null);
  const [noteLoadedForId, setNoteLoadedForId] = useState<string | null>(null);
  const [showListMenu, setShowListMenu] = useState(false);
  const [quickNewListName, setQuickNewListName] = useState('');

  useEffect(() => {
    let active = true;
    setNoteLoadedForId(null);
    setNoteSavedAt(null);
    if (!currentUser) {
      setNoteContent('');
      setNoteLoadedForId(problem.id);
      return;
    }
    api
      .getProblemNote(problem.id)
      .then((res) => {
        if (!active) return;
        setNoteContent(res.note?.content || '');
        setNoteSavedAt(res.note?.updatedAt || null);
        setNoteLoadedForId(problem.id);
      })
      .catch(() => {
        if (!active) return;
        setNoteContent('');
        setNoteLoadedForId(problem.id);
      });
    return () => {
      active = false;
    };
  }, [problem.id, currentUser?.id]);

  const handleSaveNote = async (contentOverride?: string) => {
    if (!currentUser) return;
    setNoteSaving(true);
    try {
      const saved = await api.saveProblemNote(problem.id, contentOverride ?? noteContent);
      setNoteSavedAt(saved.note?.updatedAt || new Date().toISOString());
    } catch {
      // Silent fallback; user can retry with Save button
    } finally {
      setNoteSaving(false);
    }
  };

  useEffect(() => {
    if (!currentUser || noteLoadedForId !== problem.id) return;
    const timer = setTimeout(() => {
      api
        .saveProblemNote(problem.id, noteContent)
        .then((saved) => setNoteSavedAt(saved.note?.updatedAt || new Date().toISOString()))
        .catch(() => {});
    }, 900);
    return () => clearTimeout(timer);
  }, [noteContent, problem.id, currentUser?.id, noteLoadedForId]);

  const handleQuickCreateList = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = quickNewListName.trim();
    if (!title) return;
    const created = await createProblemList(title);
    await toggleProblemInList(created.id, problem.id);
    setQuickNewListName('');
  };

  const problemInAnyList = problemLists.some((l) => l.problemIds.includes(problem.id));

  // Testcases & Quick Converters
  const [customTestCases, setCustomTestCases] = useState<TestCase[]>(problem.sampleTestCases);
  const [activeTestCaseIndex, setActiveTestCaseIndex] = useState<number>(0);
  const [activeResultCaseIndex, setActiveResultCaseIndex] = useState<number>(0);
  const [copiedExampleIdx, setCopiedExampleIdx] = useState<number | null>(null);
  const [quickListStr, setQuickListStr] = useState<string>('');
  const [quickTreeLevels, setQuickTreeLevels] = useState<number>(3);
  const [quickTreeStr, setQuickTreeStr] = useState<string>('');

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

  // Ensure selectedLanguage stays allowed in contest mode
  useEffect(() => {
    if (!allowedLanguages.includes(selectedLanguage)) {
      setSelectedLanguage(allowedLanguages[0]);
    }
  }, [contestId, allowedLanguages, selectedLanguage]);

  // Adjust sensible default tabSize when switching languages
  useEffect(() => {
    setTabSize(selectedLanguage === 'javascript' ? 2 : 4);
  }, [selectedLanguage]);

  // Sync editor draft imperatively ONLY when problem or language changes (prevents cursor jumping!)
  const applyCodeToEditor = useCallback((nextCode: string) => {
    codeRef.current = nextCode;
    const editor = editorRef.current;
    if (editor && editor.getValue() !== nextCode) {
      suppressChangeRef.current = true;
      editor.setValue(nextCode);
      suppressChangeRef.current = false;
    }
  }, []);

  useEffect(() => {
    const initial = getInitialDraft(problem, selectedLanguage);
    applyCodeToEditor(initial);
  }, [problem, selectedLanguage, applyCodeToEditor]);

  // Reset test cases & results when switching problems
  useEffect(() => {
    setCustomTestCases(
      problem.sampleTestCases.length > 0
        ? problem.sampleTestCases
        : [{ id: 'custom-1', input: '', expectedOutput: '' }]
    );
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

  const handleEditorChange = useCallback(
    (newCode: string | undefined) => {
      if (suppressChangeRef.current) return;
      const val = newCode ?? '';
      const diff = val.length - codeRef.current.length;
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
      codeRef.current = val;
      try {
        localStorage.setItem(DRAFT_KEY(problem.id, selectedLanguage), val);
        setLastSavedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      } catch {
        // ignore
      }
    },
    [isContestMode, contestId, contest?.allowPaste, currentUser, problem.id, selectedLanguage, logAntiCheatEvent]
  );

  const handleRunCode = useCallback(async () => {
    if (isRunning || isSubmitting) return;
    const currentCode = editorRef.current?.getValue() ?? codeRef.current;
    setIsRunning(true);
    setRunError(null);
    setConsoleTab('result');
    setIsConsoleCollapsed(false);
    setMobilePane('editor');
    try {
      const cases = customTestCases.length > 0 ? customTestCases : problem.sampleTestCases;
      const res = await runSampleCode(problem, selectedLanguage, currentCode, cases);
      setRunResult(res);
      setActiveResultCaseIndex(0);
    } catch (err) {
      setRunError((err as Error).message);
    } finally {
      setIsRunning(false);
    }
  }, [isRunning, isSubmitting, customTestCases, problem, selectedLanguage]);

  const handleSubmitCode = useCallback(async () => {
    if (isRunning || isSubmitting) return;
    const currentCode = editorRef.current?.getValue() ?? codeRef.current;
    setIsSubmitting(true);
    setRunError(null);
    try {
      const res = await submitSolutionCode(problem, selectedLanguage, currentCode, contestId);
      setSubmissionResult(res);
      await refreshSubmissions();
      if (campaignSectorId) {
        await loadCampSector();
      }
      if (onSubmitted) onSubmitted();
    } catch (err) {
      setRunError((err as Error).message);
      setConsoleTab('result');
      setIsConsoleCollapsed(false);
    } finally {
      setIsSubmitting(false);
    }
  }, [isRunning, isSubmitting, problem, selectedLanguage, contestId, refreshSubmissions, campaignSectorId, loadCampSector, onSubmitted]);

  // Keep latest handlers in refs so Monaco commands always invoke fresh callbacks
  const runHandlerRef = useRef(handleRunCode);
  const submitHandlerRef = useRef(handleSubmitCode);
  useEffect(() => {
    runHandlerRef.current = handleRunCode;
    submitHandlerRef.current = handleSubmitCode;
  }, [handleRunCode, handleSubmitCode]);

  const handleEditorMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;

    // Ensure initial value matches current draft
    const initial = getInitialDraft(problem, selectedLanguage);
    if (editor.getValue() !== initial) {
      suppressChangeRef.current = true;
      editor.setValue(initial);
      suppressChangeRef.current = false;
    }

    editor.onDidChangeCursorPosition((e) => {
      setCursorPos({ line: e.position.lineNumber, column: e.position.column });
    });

    // Override Ctrl+Enter inside Monaco so it runs code instead of inserting a blank line
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      runHandlerRef.current();
    });
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.Enter, () => {
      submitHandlerRef.current();
    });
  };

  // Global shortcut fallback when focus is outside Monaco
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (editorRef.current?.hasTextFocus()) return;
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        if (e.shiftKey) submitHandlerRef.current();
        else runHandlerRef.current();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleResetCode = () => {
    if (window.confirm('Reset editor to starter template?')) {
      const starter = problem.boilerplate[selectedLanguage] || '';
      applyCodeToEditor(starter);
      try {
        localStorage.removeItem(DRAFT_KEY(problem.id, selectedLanguage));
      } catch {
        // ignore
      }
    }
  };

  const handleCopyCode = () => {
    const currentCode = editorRef.current?.getValue() ?? codeRef.current;
    navigator.clipboard?.writeText(currentCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1500);
  };

  const handleAddCustomCase = () => {
    const nextIdx = customTestCases.length + 1;
    const defaultInput =
      problem.problemType === 'linked_list'
        ? '3\n1 2 3'
        : problem.problemType === 'binary_tree'
        ? '2\n1 2 3'
        : '';
    setCustomTestCases((prev) => [
      ...prev,
      { id: `custom-${Date.now()}`, input: defaultInput, expectedOutput: '' },
    ]);
    setActiveTestCaseIndex(nextIdx - 1);
  };

  const handleRemoveCustomCase = (idx: number) => {
    if (customTestCases.length <= 1) return;
    setCustomTestCases((prev) => prev.filter((_, i) => i !== idx));
    setActiveTestCaseIndex((prev) => Math.max(0, prev >= idx ? prev - 1 : prev));
  };

  const getDifficultyBadge = (diff: Difficulty) => {
    const tier = getBattleTier(problem.problemRating);
    return (
      <span
        title={`${tier.name} Tier (Base ${diff})`}
        style={{
          color: tier.color,
          background: tier.bg,
          border: `1px solid ${tier.border}`,
          padding: '2px 9px',
          borderRadius: '999px',
          fontSize: '11px',
          fontWeight: 800,
          display: 'inline-flex',
          alignItems: 'center',
          gap: '4px',
          letterSpacing: '0.3px',
        }}
      >
        {tier.label} • {problem.problemRating ?? 1000}
      </span>
    );
  };

  const getStructureBadge = () => {
    if (problem.problemType === 'linked_list') {
      return (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            fontSize: '11px',
            padding: '2px 8px',
            borderRadius: '999px',
            background: 'var(--accent-amber-bg)',
            border: '1px solid var(--accent-amber-border)',
            color: 'var(--accent-amber)',
            fontWeight: 700,
          }}
        >
          <ListOrdered size={11} /> Linked List (ListNode)
        </span>
      );
    }
    if (problem.problemType === 'binary_tree') {
      return (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            fontSize: '11px',
            padding: '2px 8px',
            borderRadius: '999px',
            background: 'var(--accent-purple-bg)',
            border: '1px solid var(--accent-purple-border)',
            color: 'var(--accent-purple)',
            fontWeight: 700,
          }}
        >
          <GitBranch size={11} /> Binary Tree (TreeNode)
        </span>
      );
    }
    if (problem.problemType === 'stdio') {
      return (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            fontSize: '11px',
            padding: '2px 8px',
            borderRadius: '999px',
            background: 'var(--bg-tertiary)',
            border: '1px solid var(--border-subtle)',
            color: 'var(--text-secondary)',
            fontWeight: 700,
          }}
        >
          <TerminalIcon size={11} /> Stdin / Stdout
        </span>
      );
    }
    return (
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '4px',
          fontSize: '11px',
          padding: '2px 8px',
          borderRadius: '999px',
          background: 'var(--verdict-ac-bg)',
          border: '1px solid var(--verdict-ac-border)',
          color: 'var(--verdict-ac)',
          fontWeight: 700,
        }}
      >
        <Code2 size={11} /> Function Mode
      </span>
    );
  };

  const problemSubmissions = submissions.filter((s) => s.problemId === problem.id);
  const activeCase = customTestCases[activeTestCaseIndex] || customTestCases[0];
  const activeResultCase = runResult?.results[activeResultCaseIndex] || runResult?.results[0];
  const selectedLangRuntime = runtimes?.languages[selectedLanguage];
  const sig = problem.functionSignature;

  // Seamless Warfare Camp Prev/Next & Dropdown state
  const playableUnlockedMissions = useMemo(() => {
    if (!campSector) return [];
    return campSector.missions.filter(
      (m) => !m.isRedacted && !m.missionLocked && m.isPlayable && !!m.problemId
    );
  }, [campSector]);

  const currentCampIndex = useMemo(
    () => playableUnlockedMissions.findIndex((m) => m.problemId === problem.id),
    [playableUnlockedMissions, problem.id]
  );

  const prevCampMission =
    currentCampIndex > 0 ? playableUnlockedMissions[currentCampIndex - 1] : null;
  const nextCampMission =
    currentCampIndex >= 0 && currentCampIndex < playableUnlockedMissions.length - 1
      ? playableUnlockedMissions[currentCampIndex + 1]
      : null;
  const currentCampMissionObj =
    currentCampIndex >= 0 ? playableUnlockedMissions[currentCampIndex] : null;
  const displayProblemTitle = currentCampMissionObj?.problemTitle || problem.title;

  const campaignNav: CampaignNavContext | null =
    campSector && onSelectCampaignProblem
      ? {
          sectorId: campSector.id,
          sectorCode: campSector.code,
          agentName: campSector.agentName,
          currentMissionTitle: displayProblemTitle,
          isBoss: currentCampMissionObj?.missionType === 'boss' || currentCampMissionObj?.isBossHidden,
          prevMission:
            prevCampMission && prevCampMission.problemId
              ? { problemId: prevCampMission.problemId, title: prevCampMission.problemTitle }
              : null,
          nextMission:
            nextCampMission && nextCampMission.problemId
              ? {
                  problemId: nextCampMission.problemId,
                  title: nextCampMission.problemTitle,
                  isBoss: nextCampMission.missionType === 'boss' || nextCampMission.isBossHidden,
                }
              : null,
          sectorJustConquered: campSector.status === 'conquered',
          onGoPrev: prevCampMission?.problemId
            ? () => onSelectCampaignProblem(prevCampMission.problemId!)
            : undefined,
          onGoNext: nextCampMission?.problemId
            ? () => onSelectCampaignProblem(nextCampMission.problemId!)
            : undefined,
          onReturnToMap: onBack,
        }
      : null;

  return (
    <div style={{ height: isContestMode ? '100%' : 'calc(100vh - 56px)', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--bg-app)', minWidth: 0 }}>
      {/* Top Workspace Toolbar */}
      <div
        style={{
          minHeight: '46px',
          backgroundColor: 'var(--bg-secondary)',
          borderBottom: '1px solid var(--border-subtle)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '6px 12px',
          gap: '8px',
          flexWrap: 'wrap',
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, flexWrap: 'wrap', flex: '1 1 220px' }}>
          {!isContestMode && (
            <button
              type="button"
              onClick={onBack}
              className="btn-secondary"
              style={{ padding: '4px 10px', fontSize: '12px', height: '30px', flexShrink: 0 }}
            >
              <ChevronLeft size={14} />
              {campSector ? 'Warfare Map' : 'Problem List'}
            </button>
          )}

          {campSector && onSelectCampaignProblem && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'wrap' }}>
              <button
                type="button"
                disabled={!prevCampMission?.problemId}
                onClick={() => prevCampMission?.problemId && onSelectCampaignProblem(prevCampMission.problemId)}
                className="btn-secondary"
                title={prevCampMission ? `Previous: ${prevCampMission.codename}` : 'No previous mission'}
                style={{
                  padding: '4px 8px',
                  fontSize: '11.5px',
                  height: '30px',
                }}
              >
                <ChevronLeft size={13} /> Prev
              </button>

              <select
                aria-label="Jump between operations in this division"
                value={problem.id}
                onChange={(e) => e.target.value && onSelectCampaignProblem(e.target.value)}
                title="Jump between operations in this camp"
                style={{
                  height: '30px',
                  fontSize: '11.5px',
                  fontWeight: 600,
                  padding: '2px 8px',
                  maxWidth: '170px',
                  background: 'var(--bg-tertiary)',
                  borderColor: 'var(--border-medium)',
                }}
              >
                {campSector.missions.map((m, idx) => {
                  const canOpen = !m.isRedacted && !m.missionLocked && m.isPlayable && !!m.problemId;
                  const isBossRow = m.missionType === 'boss' || m.isBossHidden;
                  const label = m.isRedacted
                    ? '★ CLASSIFIED FINAL TARGET'
                    : isBossRow
                    ? `★ ${m.problemTitle}${m.isBossHiddenForPlayers ? ' [HQ View]' : ''}`
                    : `${idx + 1}. ${
                        m.status === 'solved'
                          ? `✓ ${m.problemTitle}`
                          : m.missionLocked
                            ? `🔒 ${m.problemTitle}`
                            : m.problemTitle
                      }`;
                  return (
                    <option
                      key={m.id}
                      value={m.problemId || m.id}
                      disabled={!canOpen}
                    >
                      {label}
                    </option>
                  );
                })}
              </select>

              <button
                type="button"
                disabled={!nextCampMission?.problemId}
                onClick={() => nextCampMission?.problemId && onSelectCampaignProblem(nextCampMission.problemId)}
                className="btn-secondary"
                title={nextCampMission ? `Next: ${nextCampMission.codename}` : 'No next unlocked mission'}
                style={{
                  padding: '4px 8px',
                  fontSize: '11.5px',
                  height: '30px',
                }}
              >
                Next <ChevronRight size={13} />
              </button>

              <button
                type="button"
                onClick={() => setShowCaseFileModal(true)}
                className="btn-secondary"
                title={`View Case File: ${campSector.agentName}`}
                style={{
                  padding: '4px 9px',
                  fontSize: '11.5px',
                  height: '30px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                }}
              >
                <FolderKanban size={13} color="var(--accent-amber)" />
                <span>Case File</span>
                <span style={{ width: '6px', height: '6px', borderRadius: '999px', background: campSector.themeColor }} />
              </button>
            </div>
          )}

          <span
            style={{
              fontWeight: 700,
              fontSize: '14px',
              color: 'var(--text-primary)',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              maxWidth: '100%',
            }}
          >
            {displayProblemTitle}
          </span>
          <span className="cr-kbd-desktop-only" style={{ alignItems: 'center', gap: '6px' }}>
            {getDifficultyBadge(problem.difficulty)}
            {getStructureBadge()}
          </span>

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
          {currentUser && (
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                onClick={() => setShowListMenu((prev) => !prev)}
                className="btn-secondary"
                style={{
                  padding: '6px 10px',
                  fontSize: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                  borderColor: problemInAnyList ? 'var(--accent-gold)' : 'var(--border-subtle)',
                  color: problemInAnyList ? 'var(--accent-gold)' : 'var(--text-secondary)',
                }}
                title="Save problem to a custom list"
              >
                <Bookmark size={13} fill={problemInAnyList ? 'currentColor' : 'none'} />
                Save to List
              </button>
              {showListMenu && (
                <div
                  className="cr-dropdown-enter"
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 6px)',
                    right: 0,
                    width: '250px',
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '10px',
                    padding: '10px',
                    zIndex: 60,
                    boxShadow: '0 12px 30px rgba(0,0,0,0.45)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--text-primary)' }}>YOUR PROBLEM LISTS</span>
                    <button
                      type="button"
                      onClick={() => setShowListMenu(false)}
                      style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '12px' }}
                    >
                      ✕
                    </button>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', maxHeight: '170px', overflowY: 'auto', marginBottom: '8px' }}>
                    {problemLists.length === 0 ? (
                      <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', padding: '6px 2px' }}>No lists yet. Create one below.</div>
                    ) : (
                      problemLists.map((list) => {
                        const checked = list.problemIds.includes(problem.id);
                        return (
                          <button
                            key={list.id}
                            type="button"
                            onClick={() => toggleProblemInList(list.id, problem.id)}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              padding: '6px 8px',
                              borderRadius: '6px',
                              border: '1px solid',
                              borderColor: checked ? 'rgba(245, 158, 11, 0.35)' : 'transparent',
                              background: checked ? 'rgba(245, 158, 11, 0.1)' : 'var(--bg-tertiary)',
                              color: 'var(--text-primary)',
                              fontSize: '12px',
                              cursor: 'pointer',
                              textAlign: 'left',
                            }}
                          >
                            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{list.name}</span>
                            <span style={{ fontSize: '11px', fontWeight: 700, color: checked ? 'var(--accent-gold)' : 'var(--text-muted)' }}>
                              {checked ? '✓' : '+'}
                            </span>
                          </button>
                        );
                      })
                    )}
                  </div>
                  <form onSubmit={handleQuickCreateList} style={{ display: 'flex', gap: '6px' }}>
                    <input
                      type="text"
                      value={quickNewListName}
                      onChange={(e) => setQuickNewListName(e.target.value)}
                      placeholder="New list title..."
                      style={{
                        flex: 1,
                        fontSize: '11.5px',
                        padding: '5px 8px',
                        borderRadius: '6px',
                        border: '1px solid var(--border-subtle)',
                        background: 'var(--bg-primary)',
                        color: 'var(--text-primary)',
                      }}
                    />
                    <button
                      type="submit"
                      className="btn-primary"
                      style={{ padding: '5px 8px', fontSize: '11.5px', display: 'flex', alignItems: 'center', gap: '3px' }}
                    >
                      <Plus size={12} /> Add
                    </button>
                  </form>
                </div>
              )}
            </div>
          )}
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

      {/* Mobile Pane Switcher (visible <= 900px) */}
      <div className="cr-workspace-mobile-bar" role="tablist" aria-label="Workspace view switcher">
        <button
          type="button"
          role="tab"
          aria-selected={mobilePane === 'description'}
          onClick={() => {
            setIsEditorExpanded(false);
            setMobilePane('description');
          }}
          style={{
            flex: 1,
            padding: '7px 12px',
            borderRadius: '7px',
            border: `1px solid ${mobilePane === 'description' ? 'var(--accent-amber-border)' : 'var(--border-subtle)'}`,
            background: mobilePane === 'description' ? 'var(--accent-amber-bg)' : 'var(--bg-primary)',
            color: mobilePane === 'description' ? 'var(--accent-amber)' : 'var(--text-secondary)',
            fontSize: '12.5px',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
          }}
        >
          <FileText size={13} /> Problem
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mobilePane === 'editor'}
          onClick={() => setMobilePane('editor')}
          style={{
            flex: 1,
            padding: '7px 12px',
            borderRadius: '7px',
            border: `1px solid ${mobilePane === 'editor' ? 'var(--accent-amber-border)' : 'var(--border-subtle)'}`,
            background: mobilePane === 'editor' ? 'var(--accent-amber-bg)' : 'var(--bg-primary)',
            color: mobilePane === 'editor' ? 'var(--accent-amber)' : 'var(--text-secondary)',
            fontSize: '12.5px',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
          }}
        >
          <Code2 size={13} /> Editor &amp; Console
        </button>
      </div>

      {/* Resizable Split-Pane Workspace */}
      <div
        ref={containerRef}
        className="cr-workspace-split"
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
        {!isEditorExpanded && (
          <>
            <div
              className="cr-workspace-pane"
              data-mobile-hidden={mobilePane !== 'description'}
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
                <button
                  onClick={() => setLeftTab('notes')}
                  style={{
                    background: leftTab === 'notes' ? 'var(--bg-secondary)' : 'transparent',
                    color: leftTab === 'notes' ? 'var(--text-primary)' : 'var(--text-secondary)',
                    border: leftTab === 'notes' ? '1px solid var(--border-subtle)' : '1px solid transparent',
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
                  <StickyNote size={13} color="var(--accent-gold)" />
                  Notes {noteContent.trim() ? '•' : ''}
                </button>
              </div>

              {/* Left Scroll Area */}
              <div style={{ flex: 1, overflowY: 'auto', padding: '20px 22px' }}>
                {leftTab === 'description' ? (
                  <div>
                    <h1 style={{ fontSize: '20px', fontWeight: 800, marginBottom: '12px', color: 'var(--text-primary)' }}>
                      {displayProblemTitle}
                    </h1>

                    {/* Meta Badges */}
                    <div style={{ display: 'flex', gap: '8px', marginBottom: '14px', flexWrap: 'wrap', alignItems: 'center' }}>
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

                    {/* Function Signature Card */}
                    {problem.problemType !== 'stdio' && sig && (
                      <div
                        style={{
                          background: 'var(--bg-tertiary)',
                          border: '1px solid var(--border-medium)',
                          borderRadius: '8px',
                          padding: '10px 14px',
                          marginBottom: '16px',
                          fontSize: '12px',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap', marginBottom: '4px' }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--accent-amber)', fontWeight: 800, fontSize: '11px', textTransform: 'uppercase' }}>
                            <Sparkles size={12} /> Hidden I/O Driver Active • Complete Only This Function
                          </span>
                          {problem.complexityConstraint && (
                            <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--accent-purple)', fontWeight: 700 }}>
                              Target: {problem.complexityConstraint}
                            </span>
                          )}
                        </div>
                        <code style={{ fontFamily: 'var(--font-mono)', fontSize: '12.5px', color: 'var(--text-primary)' }}>
                          {sig.functionName}({sig.params.map((p) => `${p.name}: ${p.type}`).join(', ')}) → {sig.returnType}
                        </code>
                      </div>
                    )}

                    {/* Anti-Spoiler Optional Tags */}
                    {problem.tags.length > 0 && (
                      <div style={{ marginBottom: '16px' }}>
                        <button
                          type="button"
                          onClick={() => setShowTags((v) => !v)}
                          style={{
                            background: 'var(--bg-tertiary)',
                            border: '1px solid var(--border-subtle)',
                            color: 'var(--text-muted)',
                            borderRadius: '6px',
                            padding: '3px 9px',
                            fontSize: '11px',
                            fontWeight: 700,
                            cursor: 'pointer',
                            marginBottom: showTags ? '8px' : 0,
                          }}
                        >
                          {showTags ? `Hide Concept Tags (${problem.tags.length})` : `Reveal Concept Tags (${problem.tags.length})`}
                        </button>
                        {showTags && (
                          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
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
                      </div>
                    )}

                    <MarkdownRenderer content={problem.description} />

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
                              <pre style={{ margin: '2px 0 0', whiteSpace: 'pre-wrap', color: 'var(--text-primary)' }}>{ex.input || '(empty)'}</pre>
                            </div>

                            <StructurePreviewBadge problemType={problem.problemType} input={ex.input} />

                            <div style={{ fontFamily: 'var(--font-mono)', marginTop: '6px' }}>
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
                ) : leftTab === 'submissions' ? (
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
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px', flexWrap: 'wrap' }}>
                                <VerdictBadge verdict={sub.verdict} size="sm" />
                                <span style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600 }}>
                                  {sub.passedTestCases}/{sub.totalTestCases} passed
                                </span>
                                {sub.timeComplexity && (
                                  <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', padding: '1px 6px', borderRadius: '5px', background: 'var(--bg-secondary)', border: '1px solid var(--border-subtle)', color: 'var(--accent-amber)' }}>
                                    {sub.timeComplexity} / {sub.spaceComplexity || 'O(1)'}
                                  </span>
                                )}
                                {sub.hybridOverride && (
                                  <span style={{ fontSize: '10px', fontWeight: 800, color: 'var(--verdict-ac)' }}>
                                    HYBRID PASS
                                  </span>
                                )}
                              </div>
                              <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                                {new Date(sub.submittedAt).toLocaleString()} • {sub.language.toUpperCase()} • {sub.runtimeMs} ms
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                setSelectedLanguage(sub.language);
                                try {
                                  localStorage.setItem(DRAFT_KEY(problem.id, sub.language), sub.code);
                                } catch {
                                  // ignore
                                }
                                applyCodeToEditor(sub.code);
                                setMobilePane('editor');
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
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', height: '100%' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                      <div>
                        <h3 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                          Personal Revision Notes
                        </h3>
                        <p style={{ fontSize: '11.5px', color: 'var(--text-muted)', margin: '2px 0 0' }}>
                          {currentUser
                            ? noteSaving
                              ? 'Saving note...'
                              : noteSavedAt
                                ? `Saved at ${new Date(noteSavedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                                : 'Auto-saved privately to your account'
                            : 'Sign in to save personal notes'}
                        </p>
                      </div>
                      <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                        <button
                          type="button"
                          onClick={() =>
                            setNoteContent((prev) =>
                              prev.trim()
                                ? prev
                                : `## Approach & Intuition\n- \n\n## Edge Cases\n- \n\n## Complexity\n- Time: O()\n- Space: O()\n`
                            )
                          }
                          className="btn-secondary"
                          style={{ padding: '4px 9px', fontSize: '11.5px' }}
                        >
                          Insert Template
                        </button>
                        <button
                          type="button"
                          onClick={() => setNotePreview((p) => !p)}
                          className="btn-secondary"
                          style={{ padding: '4px 9px', fontSize: '11.5px', display: 'flex', alignItems: 'center', gap: '4px' }}
                        >
                          {notePreview ? <Edit3 size={12} /> : <Eye size={12} />}
                          {notePreview ? 'Edit' : 'Preview'}
                        </button>
                        {currentUser && (
                          <button
                            type="button"
                            onClick={() => handleSaveNote()}
                            className="btn-primary"
                            disabled={noteSaving}
                            style={{ padding: '4px 10px', fontSize: '11.5px' }}
                          >
                            {noteSaving ? 'Saving...' : 'Save'}
                          </button>
                        )}
                      </div>
                    </div>

                    {notePreview ? (
                      <div
                        style={{
                          flex: 1,
                          minHeight: '300px',
                          padding: '14px',
                          borderRadius: '8px',
                          background: 'var(--bg-tertiary)',
                          border: '1px solid var(--border-subtle)',
                          color: 'var(--text-secondary)',
                          fontSize: '13.5px',
                          lineHeight: 1.65,
                          whiteSpace: 'pre-wrap',
                          overflowY: 'auto',
                        }}
                      >
                        {noteContent.trim() || 'Nothing written yet. Switch to Edit mode to jot down key ideas and pitfalls.'}
                      </div>
                    ) : (
                      <textarea
                        value={noteContent}
                        onChange={(e) => setNoteContent(e.target.value)}
                        disabled={!currentUser}
                        placeholder={
                          currentUser
                            ? 'Write key observations, recurrence relations, edge cases, or mistakes to remember for revision...'
                            : 'Sign in to write revision notes for this problem.'
                        }
                        style={{
                          flex: 1,
                          minHeight: '320px',
                          width: '100%',
                          resize: 'vertical',
                          padding: '12px 14px',
                          borderRadius: '8px',
                          border: '1px solid var(--border-subtle)',
                          background: 'var(--bg-tertiary)',
                          color: 'var(--text-primary)',
                          fontFamily: "'JetBrains Mono', monospace",
                          fontSize: '12.5px',
                          lineHeight: 1.6,
                          outline: 'none',
                        }}
                      />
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
          </>
        )}

        {/* RIGHT PANE: Code Editor + Bottom Testcase/Result Console */}
        <div
          ref={rightPaneRef}
          className="cr-workspace-pane"
          data-mobile-hidden={mobilePane !== 'editor'}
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
              minHeight: '160px',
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
                minHeight: '40px',
                backgroundColor: 'var(--bg-tertiary)',
                borderBottom: '1px solid var(--border-subtle)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '6px 10px',
                flexShrink: 0,
                gap: '8px',
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <select
                  aria-label="Programming language"
                  value={selectedLanguage}
                  onChange={(e) => setSelectedLanguage(e.target.value as Language)}
                  style={{ height: '28px', fontSize: '12px', padding: '2px 8px', fontWeight: 600 }}
                >
                  {(
                    [
                      { id: 'javascript', label: 'JavaScript (Node.js)' },
                      { id: 'python', label: 'Python 3' },
                      { id: 'java', label: 'Java (JDK 21)' },
                      { id: 'cpp', label: 'C++ 17' },
                    ] as const
                  )
                    .filter((l) => allowedLanguages.includes(l.id))
                    .map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.label}
                      </option>
                    ))}
                </select>

                {selectedLangRuntime && (
                  <span
                    title={selectedLangRuntime.reason || selectedLangRuntime.version || selectedLangRuntime.label}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      fontSize: '11px',
                      color: selectedLangRuntime.available ? 'var(--verdict-ac)' : 'var(--verdict-tle)',
                      background: selectedLangRuntime.available ? 'var(--verdict-ac-bg)' : 'var(--verdict-tle-bg)',
                      border: `1px solid ${selectedLangRuntime.available ? 'var(--verdict-ac-border)' : 'var(--verdict-tle-border)'}`,
                      padding: '2px 8px',
                      borderRadius: '6px',
                      fontWeight: 600,
                    }}
                  >
                    <span
                      style={{
                        width: '6px',
                        height: '6px',
                        borderRadius: '50%',
                        background: selectedLangRuntime.available ? 'var(--verdict-ac)' : 'var(--verdict-tle)',
                      }}
                    />
                    {selectedLangRuntime.available ? 'Ready' : 'Compiler unavailable'}
                  </span>
                )}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <select
                  value={tabSize}
                  onChange={(e) => setTabSize(Number(e.target.value))}
                  title="Indentation width"
                  style={{ height: '26px', fontSize: '11px', padding: '1px 6px' }}
                >
                  <option value={2}>2 sp</option>
                  <option value={4}>4 sp</option>
                </select>

                <select
                  value={fontSize}
                  onChange={(e) => setFontSize(Number(e.target.value))}
                  title="Editor font size"
                  style={{ height: '26px', fontSize: '11px', padding: '1px 6px' }}
                >
                  {[12, 13, 14, 15, 16, 18].map((sz) => (
                    <option key={sz} value={sz}>{sz}px</option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => {
                    setAutocompleteEnabled((prev) => {
                      const next = !prev;
                      try {
                        localStorage.setItem('code_royale_autocomplete', next ? '1' : '0');
                      } catch {
                        // ignore
                      }
                      return next;
                    });
                  }}
                  title={autocompleteEnabled ? 'Disable code autocomplete' : 'Enable code autocomplete'}
                  style={{
                    background: autocompleteEnabled ? 'var(--verdict-ac-bg)' : 'var(--bg-secondary)',
                    border: autocompleteEnabled ? '1px solid var(--verdict-ac-border)' : '1px solid var(--border-subtle)',
                    borderRadius: '5px',
                    color: autocompleteEnabled ? 'var(--verdict-ac)' : 'var(--text-muted)',
                    cursor: 'pointer',
                    padding: '2px 7px',
                    fontSize: '10.5px',
                    fontWeight: 700,
                    height: '26px',
                    display: 'inline-flex',
                    alignItems: 'center',
                  }}
                >
                  {autocompleteEnabled ? 'AC: ON' : 'AC: OFF'}
                </button>

                <button
                  onClick={() => setWordWrap((w) => (w === 'on' ? 'off' : 'on'))}
                  title="Toggle word wrap"
                  style={{
                    background: wordWrap === 'on' ? 'var(--accent-amber-bg)' : 'transparent',
                    border: wordWrap === 'on' ? '1px solid var(--accent-amber-border)' : '1px solid transparent',
                    borderRadius: '5px',
                    color: wordWrap === 'on' ? 'var(--accent-amber)' : 'var(--text-muted)',
                    cursor: 'pointer',
                    padding: '4px',
                    display: 'inline-flex',
                  }}
                >
                  <WrapText size={14} />
                </button>

                <button
                  onClick={handleCopyCode}
                  title="Copy code"
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: copiedCode ? 'var(--verdict-ac)' : 'var(--text-muted)',
                    cursor: 'pointer',
                    padding: '4px',
                    display: 'inline-flex',
                  }}
                >
                  {copiedCode ? <Check size={14} /> : <Copy size={14} />}
                </button>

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

                <button
                  onClick={() => setIsEditorExpanded(!isEditorExpanded)}
                  title={isEditorExpanded ? 'Restore split view' : 'Expand code editor'}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--text-muted)',
                    cursor: 'pointer',
                    padding: '4px',
                    display: 'inline-flex',
                  }}
                >
                  {isEditorExpanded ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                </button>
              </div>
            </div>

            <div style={{ flex: 1, minHeight: 0 }}>
              <Editor
                height="100%"
                path={`file:///${problem.id}/${selectedLanguage}`}
                language={selectedLanguage}
                defaultValue={getInitialDraft(problem, selectedLanguage)}
                theme={theme === 'dark' ? 'vs-dark' : 'vs'}
                onMount={handleEditorMount}
                onChange={handleEditorChange}
                options={{
                  fontSize,
                  tabSize,
                  insertSpaces: true,
                  autoIndent: 'advanced',
                  formatOnPaste: false,
                  formatOnType: false,
                  wordWrap,
                  minimap: { enabled: false },
                  scrollBeyondLastLine: false,
                  lineNumbers: 'on',
                  automaticLayout: true,
                  smoothScrolling: true,
                  cursorBlinking: 'smooth',
                  cursorSmoothCaretAnimation: 'on',
                  bracketPairColorization: { enabled: true },
                  guides: { bracketPairs: true, indentation: true },
                  fontFamily: "'JetBrains Mono', Consolas, monospace",
                  fontLigatures: true,
                  padding: { top: 12, bottom: 12 },
                  quickSuggestions: autocompleteEnabled,
                  suggestOnTriggerCharacters: autocompleteEnabled,
                  wordBasedSuggestions: autocompleteEnabled ? 'matchingDocuments' : 'off',
                  parameterHints: { enabled: autocompleteEnabled },
                  acceptSuggestionOnEnter: autocompleteEnabled ? 'on' : 'off',
                  tabCompletion: autocompleteEnabled ? 'on' : 'off',
                  inlineSuggest: { enabled: autocompleteEnabled },
                  snippetSuggestions: autocompleteEnabled ? 'inline' : 'none',
                }}
              />
            </div>

            {/* Editor Status Footer */}
            <div
              style={{
                height: '26px',
                backgroundColor: 'var(--bg-tertiary)',
                borderTop: '1px solid var(--border-subtle)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0 12px',
                fontSize: '11px',
                color: 'var(--text-muted)',
                fontFamily: 'var(--font-mono)',
                flexShrink: 0,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span className="cr-tabular">Ln {cursorPos.line}, Col {cursorPos.column}</span>
                <span>{lastSavedAt ? `Saved ${lastSavedAt}` : 'Auto-save ready'}</span>
              </div>
              <div className="cr-kbd-desktop-only" style={{ alignItems: 'center', gap: '10px' }}>
                <span>Ctrl+Enter: Run</span>
                <span>Ctrl+Shift+Enter: Submit</span>
              </div>
            </div>
          </div>

          {/* VERTICAL RESIZER */}
          {!isConsoleCollapsed && (
            <div
              className="split-handle-v"
              data-dragging={draggingAxis === 'v'}
              onMouseDown={() => setDraggingAxis('v')}
              onDoubleClick={() => setEditorHeightPct(62)}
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
            {(isRunning || isSubmitting) && <div className="cr-exec-bar" />}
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
                {runResult && <VerdictBadge verdict={runResult.verdict} size="sm" />}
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
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '5px',
                            }}
                          >
                            Case {idx + 1}
                            {tc.matchAnyLine && (
                              <span style={{ fontSize: '9px', background: 'var(--accent-purple-bg)', color: 'var(--accent-purple)', padding: '0 4px', borderRadius: '4px' }}>
                                ANY
                              </span>
                            )}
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
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {/* Quick Converter for Linked List / Binary Tree */}
                        {problem.problemType === 'linked_list' && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'var(--bg-tertiary)', padding: '7px 10px', borderRadius: '8px', flexWrap: 'wrap' }}>
                            <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--accent-amber)' }}>Quick List:</span>
                            <input
                              type="text"
                              placeholder="e.g. 1 2 3 4 5"
                              value={quickListStr}
                              onChange={(e) => setQuickListStr(e.target.value)}
                              style={{ flex: 1, minWidth: '140px', height: '28px', fontSize: '12px', fontFamily: 'var(--font-mono)' }}
                            />
                            <button
                              type="button"
                              className="btn-secondary"
                              style={{ padding: '3px 9px', fontSize: '11px' }}
                              onClick={() => {
                                const formatted = formatLinkedListInput(quickListStr);
                                setCustomTestCases((prev) =>
                                  prev.map((c, i) => (i === activeTestCaseIndex ? { ...c, input: formatted } : c))
                                );
                              }}
                            >
                              Convert
                            </button>
                          </div>
                        )}

                        {problem.problemType === 'binary_tree' && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'var(--bg-tertiary)', padding: '7px 10px', borderRadius: '8px', flexWrap: 'wrap' }}>
                            <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--accent-purple)' }}>Quick Tree:</span>
                            <input
                              type="number"
                              min={0}
                              max={10}
                              value={quickTreeLevels}
                              onChange={(e) => setQuickTreeLevels(Number(e.target.value))}
                              title="Levels (0 for empty)"
                              style={{ width: '58px', height: '28px', fontSize: '12px', textAlign: 'center' }}
                            />
                            <input
                              type="text"
                              placeholder="level order e.g. 1 null 2 3"
                              value={quickTreeStr}
                              onChange={(e) => setQuickTreeStr(e.target.value)}
                              style={{ flex: 1, minWidth: '140px', height: '28px', fontSize: '12px', fontFamily: 'var(--font-mono)' }}
                            />
                            <button
                              type="button"
                              className="btn-secondary"
                              style={{ padding: '3px 9px', fontSize: '11px' }}
                              onClick={() => {
                                const formatted = formatBinaryTreeInput(quickTreeLevels, quickTreeStr);
                                setCustomTestCases((prev) =>
                                  prev.map((c, i) => (i === activeTestCaseIndex ? { ...c, input: formatted } : c))
                                );
                              }}
                            >
                              Convert
                            </button>
                          </div>
                        )}

                        <div className="cr-grid-2">
                          <div>
                            <label htmlFor="workspace-custom-input" style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
                              INPUT
                            </label>
                            <textarea
                              id="workspace-custom-input"
                              name="workspaceCustomInput"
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
                            <label htmlFor="workspace-custom-expected" style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                              <span>{activeCase.matchAnyLine ? 'ACCEPTED ANSWERS (ANY LINE)' : 'EXPECTED OUTPUT (optional)'}</span>
                            </label>
                            <textarea
                              id="workspace-custom-expected"
                              name="workspaceCustomExpected"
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

                        <StructurePreviewBadge problemType={problem.problemType} input={activeCase.input} />
                      </div>
                    )}
                  </div>
                ) : (
                  <div>
                    {runError && (
                      <div style={{ marginBottom: '12px' }}>
                        <InlineNotice variant="error" onDismiss={() => setRunError(null)}>
                          {runError}
                        </InlineNotice>
                      </div>
                    )}

                    {!runResult && !runError && (
                      <div style={{ color: 'var(--text-muted)', fontSize: '13px', textAlign: 'center', padding: '26px' }}>
                        Click <strong>Run</strong> (or press <code>Ctrl+Enter</code>) to execute your code against the test cases.
                      </div>
                    )}

                    {runResult && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {/* Verdict Summary Banner + Military Radio Line */}
                        <div
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '6px',
                            padding: '10px 14px',
                            borderRadius: '8px',
                            background: getVerdictMeta(runResult.verdict).bg,
                            border: `1px solid ${getVerdictMeta(runResult.verdict).border}`,
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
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
                          {(() => {
                            const comms = getMilitaryVerdictMessage(runResult.verdict, {
                              seed: `${problem.id}-run-${runResult.runtimeMs}-${runResult.passedTestCases}`,
                              hybridOverride: runResult.complexityAnalysis?.hybridOverride,
                            });
                            return (
                              <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <Radio size={12} color={getVerdictMeta(runResult.verdict).color} />
                                <span>
                                  <strong>[{comms.callsign}]</strong> {comms.headline}
                                </span>
                              </div>
                            );
                          })()}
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
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <VerdictBadge verdict={activeResultCase.verdict} size="sm" />
                                    {activeResultCase.matchAnyLine && (
                                      <span style={{ fontSize: '11px', background: 'var(--accent-purple-bg)', color: 'var(--accent-purple)', padding: '2px 7px', borderRadius: '999px', fontWeight: 700 }}>
                                        Match-Any-Line Rule
                                      </span>
                                    )}
                                  </div>
                                  <span style={{ color: 'var(--text-muted)' }}>{activeResultCase.runtimeMs} ms</span>
                                </div>

                                <div>
                                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>
                                    Input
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

                                {activeResultCase.userStdout && (
                                  <div>
                                    <div style={{ fontSize: '11px', color: 'var(--accent-amber)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>
                                      Stdout (Your Debug Logs)
                                    </div>
                                    <pre
                                      style={{
                                        background: 'var(--bg-code)',
                                        border: '1px solid var(--accent-amber-border)',
                                        padding: '8px 10px',
                                        borderRadius: '6px',
                                        fontFamily: 'var(--font-mono)',
                                        fontSize: '12px',
                                        color: 'var(--text-secondary)',
                                        whiteSpace: 'pre-wrap',
                                      }}
                                    >
                                      {activeResultCase.userStdout}
                                    </pre>
                                  </div>
                                )}

                                {activeResultCase.verdict === 'WRONG_ANSWER' &&
                                activeResultCase.expectedOutput !== undefined &&
                                !activeResultCase.matchAnyLine ? (
                                  <OutputDiff
                                    expected={activeResultCase.expectedOutput}
                                    actual={activeResultCase.actualOutput || ''}
                                  />
                                ) : (
                                  <div style={{ display: 'grid', gridTemplateColumns: activeResultCase.expectedOutput ? '1fr 1fr' : '1fr', gap: '10px' }}>
                                    <div>
                                      <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>
                                        Output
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
                                          {activeResultCase.matchAnyLine ? 'Accepted Answers (Any Line)' : 'Expected Output'}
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
        campaignNav={campaignNav}
        onClose={() => setSubmissionResult(null)}
      />

      <AgentCaseFileModal
        sector={showCaseFileModal ? campSector : null}
        onClose={() => setShowCaseFileModal(false)}
      />
    </div>
  );
};

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import Editor, { OnMount } from '@monaco-editor/react';
import {
  AlertTriangle,
  Bookmark,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Code2,
  Copy,
  Edit3,
  Eye,
  FileText,
  FolderKanban,
  History,
  Maximize2,
  Minimize2,
  Play,
  Plus,
  Radio,
  RotateCcw,
  Send,
  Shield,
  SlidersHorizontal,
  Sparkles,
  StickyNote,
  Terminal as TerminalIcon,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useCodeRoyale } from '../context/CodeRoyaleContext';
import { useTheme } from '../context/ThemeContext';
import { requestContestFullscreen } from '../services/antiCheatEngine';
import { api } from '../services/api';
import {
  ExecutionResult,
  getAvailableRuntimes,
  runSampleCode,
  submitSolutionCode,
} from '../services/codeRunner';
import {
  CampaignNavContext,
  CampaignSector,
  CampaignSummary,
  CampaignXpSnapshot,
  Language,
  Problem,
  RuntimeStatusResponse,
  TestCase,
} from '../types';
import { getMilitaryVerdictMessage, getTacticalAlertLine } from '../utils/militaryComms';
import {
  playAcceptedChime,
  playCountermeasureCue,
  playMissionUnlock,
  useTacticalAudio,
} from '../utils/tacticalAudio';
import { parseProblemNarrative } from '../utils/transmissionParser';
import {
  formatBinaryTreeInput,
  formatLinkedListInput,
  parseBinaryTreePreview,
  parseLinkedListPreview,
} from '../utils/structurePreview';
import { formatAcceptanceRate, getWorkspaceTierStyle } from '../utils/workspaceSemantics';
import { AgentCaseFileModal } from './AgentCaseFileModal';
import { MarkdownRenderer } from './MarkdownRenderer';
import { OutputDiff } from './OutputDiff';
import { ProblemListPopover } from './ProblemListPopover';
import { SubmissionModal } from './SubmissionModal';
import { EmptyState } from './ui/EmptyState';
import { InlineNotice } from './ui/InlineNotice';
import { Skeleton } from './ui/Skeleton';
import { getVerdictMeta, VerdictBadge } from './VerdictBadge';
import { TacticalVictoryOverlay } from './warfare/TacticalVictoryOverlay';
import { TransmissionBriefing } from './warfare/TransmissionBriefing';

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

function getStructureLabel(problemType: Problem['problemType']): string {
  if (problemType === 'linked_list') return 'ListNode';
  if (problemType === 'binary_tree') return 'TreeNode';
  if (problemType === 'stdio') return 'Stdin / Stdout';
  return 'Function';
}

const EditorSkeleton: React.FC = () => (
  <div
    role="status"
    aria-label="Loading code editor"
    style={{
      height: '100%',
      padding: '16px 20px',
      background: 'var(--bg-code)',
      display: 'flex',
      flexDirection: 'column',
      gap: '10px',
    }}
  >
    <Skeleton width="38%" height={13} />
    <Skeleton width="62%" height={13} />
    <Skeleton width="54%" height={13} />
    <Skeleton width="72%" height={13} />
    <Skeleton width="44%" height={13} />
    <Skeleton width="28%" height={13} />
  </div>
);

interface EditorFooterHandle {
  setCursor: (line: number, column: number) => void;
  setSavedAt: (time: string | null) => void;
}

const EditorStatusFooter = React.memo(
  React.forwardRef<EditorFooterHandle>((_, ref) => {
    const [cursor, setCursor] = useState({ line: 1, column: 1 });
    const [savedAt, setSavedAt] = useState<string | null>(null);

    React.useImperativeHandle(
      ref,
      () => ({
        setCursor: (line: number, column: number) => setCursor({ line, column }),
        setSavedAt: (time: string | null) => setSavedAt(time),
      }),
      []
    );

    return (
      <div className="cr-ws-editor-footer">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span className="cr-tabular">
            Ln {cursor.line}, Col {cursor.column}
          </span>
          <span className="cr-tabular">
            {savedAt ? `Saved ${savedAt}` : 'Auto-save ready'}
          </span>
        </div>
        <div className="cr-kbd-desktop-only" style={{ alignItems: 'center', gap: '10px' }}>
          <span>Ctrl+Enter Run</span>
          <span>Ctrl+Shift+Enter Submit</span>
        </div>
      </div>
    );
  })
);
EditorStatusFooter.displayName = 'EditorStatusFooter';

const StructurePreviewBadge: React.FC<{ problemType: Problem['problemType']; input: string }> =
  React.memo(({ problemType, input }) => {
    if (problemType === 'linked_list') {
      const parsed = parseLinkedListPreview(input);
      return (
        <div
          style={{
            marginTop: '8px',
            padding: '8px 10px',
            borderRadius: '6px',
            background: 'var(--bg-code)',
            border: '1px solid var(--border-subtle)',
            fontSize: '12px',
            fontFamily: 'var(--font-mono)',
          }}
        >
          <div
            className="cr-tabular"
            style={{
              fontSize: '11px',
              color: 'var(--accent-amber-text)',
              fontWeight: 700,
              letterSpacing: '0.04em',
              marginBottom: '4px',
            }}
          >
            LINKED LIST ({parsed.isEmpty ? 'Empty' : `${parsed.count} nodes`})
          </div>
          {!parsed.isValid ? (
            <span style={{ color: 'var(--verdict-wa-text)', fontSize: '11.5px' }}>{parsed.warning}</span>
          ) : parsed.isEmpty ? (
            <span style={{ color: 'var(--text-secondary)' }}>head → null</span>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flexWrap: 'wrap' }}>
              {parsed.values.map((v, idx) => (
                <React.Fragment key={idx}>
                  <span
                    className="cr-tabular"
                    style={{
                      padding: '1px 7px',
                      borderRadius: '6px',
                      background: 'var(--accent-amber-bg)',
                      border: '1px solid var(--accent-amber-border)',
                      color: 'var(--text-primary)',
                      fontWeight: 600,
                    }}
                  >
                    {v}
                  </span>
                  <span aria-hidden="true" style={{ color: 'var(--text-secondary)' }}>→</span>
                </React.Fragment>
              ))}
              <span style={{ color: 'var(--text-secondary)', fontStyle: 'italic' }}>null</span>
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
            marginTop: '8px',
            padding: '8px 10px',
            borderRadius: '6px',
            background: 'var(--bg-code)',
            border: '1px solid var(--border-subtle)',
            fontSize: '12px',
            fontFamily: 'var(--font-mono)',
          }}
        >
          <div
            className="cr-tabular"
            style={{
              fontSize: '11px',
              color: 'var(--accent-blue-text)',
              fontWeight: 700,
              letterSpacing: '0.04em',
              marginBottom: '4px',
            }}
          >
            BINARY TREE ({parsed.isEmpty ? 'Level 0 · Empty' : `${parsed.levels} level(s)`})
          </div>
          {!parsed.isValid ? (
            <span style={{ color: 'var(--verdict-wa-text)', fontSize: '11.5px' }}>{parsed.warning}</span>
          ) : parsed.isEmpty ? (
            <span style={{ color: 'var(--text-secondary)' }}>root = null</span>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {parsed.nodesByLevel.map((row, lvlIdx) => (
                <div key={lvlIdx} style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                  <span className="cr-tabular" style={{ fontSize: '11px', color: 'var(--text-secondary)', minWidth: '28px' }}>
                    L{lvlIdx + 1}:
                  </span>
                  {row.map((val, nIdx) => (
                    <span
                      key={nIdx}
                      className="cr-tabular"
                      style={{
                        padding: '1px 7px',
                        borderRadius: '6px',
                        background: val === null ? 'transparent' : 'var(--accent-blue-bg)',
                        border: val === null ? '1px dashed var(--border-medium)' : '1px solid var(--accent-blue-border)',
                        color: val === null ? 'var(--text-secondary)' : 'var(--text-primary)',
                        fontWeight: val === null ? 400 : 600,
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
  });
StructurePreviewBadge.displayName = 'StructurePreviewBadge';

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
  const shouldReduceMotion = Boolean(useReducedMotion());
  const { enabled: audioEnabled, toggle: toggleAudio } = useTacticalAudio();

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
  const footerRef = useRef<EditorFooterHandle>(null);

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
  const [showEditorSettings, setShowEditorSettings] = useState<boolean>(false);
  const [confirmingReset, setConfirmingReset] = useState<boolean>(false);
  const [isEditorExpanded, setIsEditorExpanded] = useState<boolean>(false);
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [runtimes, setRuntimes] = useState<RuntimeStatusResponse | null>(null);

  const settingsRef = useRef<HTMLDivElement>(null);
  const settingsBtnRef = useRef<HTMLButtonElement>(null);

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
  const [campSummary, setCampSummary] = useState<CampaignSummary | null>(null);
  const [showCaseFileModal, setShowCaseFileModal] = useState(false);
  const [victoryOverlayState, setVictoryOverlayState] = useState<{
    result: ExecutionResult;
    xpSnapshot: CampaignXpSnapshot;
  } | null>(null);
  const taskSectionRef = useRef<HTMLDivElement | null>(null);
  const unlockAudioTimerRef = useRef<number | null>(null);

  // Undo buffers for non-destructive workflows
  const [loadedCodeBackup, setLoadedCodeBackup] = useState<{
    code: string;
    language: Language;
  } | null>(null);
  const [deletedCaseBackup, setDeletedCaseBackup] = useState<{
    testCase: TestCase;
    index: number;
  } | null>(null);

  // Popover anchor for Save to List
  const [showListMenu, setShowListMenu] = useState(false);
  const listBtnRef = useRef<HTMLButtonElement>(null);

  const loadCampSector = useCallback(async () => {
    if (!campaignSectorId || isContestMode) {
      setCampSector(null);
      setCampSummary(null);
      return { sector: null, summary: null };
    }
    try {
      const data = await api.getCampaign();
      const found = data.sectors.find((s) => s.id === campaignSectorId) || null;
      setCampSector(found);
      setCampSummary(data.summary);
      return { sector: found, summary: data.summary };
    } catch {
      return { sector: null, summary: null };
    }
  }, [campaignSectorId, isContestMode]);

  useEffect(() => {
    loadCampSector();
  }, [loadCampSector, problem.id]);

  useEffect(() => {
    setShowTags(false);
    setConfirmingReset(false);
    setLoadedCodeBackup(null);
    setDeletedCaseBackup(null);
    setVictoryOverlayState(null);
  }, [problem.id]);

  useEffect(() => {
    return () => {
      if (unlockAudioTimerRef.current !== null) {
        window.clearTimeout(unlockAudioTimerRef.current);
      }
    };
  }, []);

  // Personal Revision Notes state
  const [noteContent, setNoteContent] = useState('');
  const [notePreview, setNotePreview] = useState(false);
  const [noteSaving, setNoteSaving] = useState(false);
  const [noteSavedAt, setNoteSavedAt] = useState<string | null>(null);
  const [noteError, setNoteError] = useState<string | null>(null);
  const [noteLoadedForId, setNoteLoadedForId] = useState<string | null>(null);
  const currentUserId = currentUser?.id;

  useEffect(() => {
    let active = true;
    setNoteLoadedForId(null);
    setNoteSavedAt(null);
    setNoteError(null);
    if (!currentUserId) {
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
      .catch((err) => {
        if (!active) return;
        setNoteContent('');
        setNoteLoadedForId(problem.id);
        setNoteError((err as Error).message || 'Could not load saved notes.');
      });
    return () => {
      active = false;
    };
  }, [problem.id, currentUserId]);

  const handleSaveNote = async (contentOverride?: string) => {
    if (!currentUserId) return;
    setNoteSaving(true);
    setNoteError(null);
    try {
      const saved = await api.saveProblemNote(problem.id, contentOverride ?? noteContent);
      setNoteSavedAt(saved.note?.updatedAt || new Date().toISOString());
    } catch (err) {
      setNoteError((err as Error).message || 'Failed to save note. Please retry.');
    } finally {
      setNoteSaving(false);
    }
  };

  useEffect(() => {
    if (!currentUserId || noteLoadedForId !== problem.id) return;
    const timer = setTimeout(() => {
      api
        .saveProblemNote(problem.id, noteContent)
        .then((saved) => {
          setNoteSavedAt(saved.note?.updatedAt || new Date().toISOString());
          setNoteError(null);
        })
        .catch((err) => {
          setNoteError((err as Error).message || 'Auto-save failed. Use Save to retry.');
        });
    }, 900);
    return () => clearTimeout(timer);
  }, [noteContent, problem.id, currentUserId, noteLoadedForId]);

  const problemInAnyList = useMemo(
    () => problemLists.some((l) => l.problemIds.includes(problem.id)),
    [problemLists, problem.id]
  );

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

  useEffect(() => {
    if (!allowedLanguages.includes(selectedLanguage)) {
      setSelectedLanguage(allowedLanguages[0]);
    }
  }, [contestId, allowedLanguages, selectedLanguage]);

  useEffect(() => {
    setTabSize(selectedLanguage === 'javascript' ? 2 : 4);
  }, [selectedLanguage]);

  // Close editor settings popover on Escape or outside click & manage focus
  useEffect(() => {
    if (!showEditorSettings) return;
    const focusTimer = window.setTimeout(() => {
      const firstCtrl = settingsRef.current?.querySelector<HTMLElement>('button, select, input');
      firstCtrl?.focus();
    }, 0);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowEditorSettings(false);
        settingsBtnRef.current?.focus();
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (settingsRef.current?.contains(target) || settingsBtnRef.current?.contains(target)) return;
      setShowEditorSettings(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [showEditorSettings]);

  const applyCodeToEditor = useCallback((nextCode: string) => {
    codeRef.current = nextCode;
    const editor = editorRef.current;
    if (editor && editor.getValue() !== nextCode) {
      suppressChangeRef.current = true;
      editor.setValue(nextCode);
      suppressChangeRef.current = false;
    }
  }, []);

  const initialDraft = useMemo(
    () => getInitialDraft(problem, selectedLanguage),
    [problem, selectedLanguage]
  );

  useEffect(() => {
    applyCodeToEditor(initialDraft);
    footerRef.current?.setSavedAt(null);
  }, [initialDraft, applyCodeToEditor]);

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

  // Pointer-event split pane drag handlers (mouse + touch + pen safe)
  useEffect(() => {
    if (!draggingAxis) return;

    const prevUserSelect = document.body.style.userSelect;
    document.body.style.userSelect = 'none';

    const handlePointerMove = (e: PointerEvent) => {
      if (draggingAxis === 'h' && containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        if (rect.width <= 0) return;
        const pct = ((e.clientX - rect.left) / rect.width) * 100;
        setLeftWidthPct(Math.round(Math.min(70, Math.max(25, pct)) * 10) / 10);
      } else if (draggingAxis === 'v' && rightPaneRef.current) {
        const rect = rightPaneRef.current.getBoundingClientRect();
        if (rect.height <= 0) return;
        const pct = ((e.clientY - rect.top) / rect.height) * 100;
        setEditorHeightPct(Math.round(Math.min(82, Math.max(22, pct)) * 10) / 10);
        if (isConsoleCollapsed && pct < 80) setIsConsoleCollapsed(false);
      }
    };

    const stopDrag = () => setDraggingAxis(null);

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', stopDrag);
    window.addEventListener('pointercancel', stopDrag);
    window.addEventListener('blur', stopDrag);
    return () => {
      document.body.style.userSelect = prevUserSelect;
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', stopDrag);
      window.removeEventListener('pointercancel', stopDrag);
      window.removeEventListener('blur', stopDrag);
    };
  }, [draggingAxis, isConsoleCollapsed]);

  const handleHorizontalResizerKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setLeftWidthPct((v) => Math.max(25, v - 2));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setLeftWidthPct((v) => Math.min(70, v + 2));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setLeftWidthPct(25);
    } else if (e.key === 'End') {
      e.preventDefault();
      setLeftWidthPct(70);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      setLeftWidthPct(45);
    }
  };

  const handleVerticalResizerKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setEditorHeightPct((v) => Math.max(22, v - 2));
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setEditorHeightPct((v) => Math.min(82, v + 2));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setEditorHeightPct(22);
    } else if (e.key === 'End') {
      e.preventDefault();
      setEditorHeightPct(82);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      setEditorHeightPct(62);
    }
  };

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
        footerRef.current?.setSavedAt(
          new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
        );
      } catch {
        // ignore storage errors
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
    const prevSector = campSector;
    const prevSummary = campSummary;
    const prevMission = prevSector?.missions.find((m) => m.problemId === problem.id) ?? null;
    const prevBossWasRedacted = Boolean(prevSector?.missions.some((m) => m.isRedacted));
    const wasAlreadySolved = prevMission?.status === 'solved';

    setIsSubmitting(true);
    setRunError(null);
    try {
      const res = await submitSolutionCode(problem, selectedLanguage, currentCode, contestId);
      await refreshSubmissions();

      if (campaignSectorId && !isContestMode) {
        const updated = await loadCampSector();
        if (res.verdict === 'ACCEPTED') {
          playAcceptedChime();
          const newSector = updated.sector ?? prevSector;
          const newSummary = updated.summary ?? prevSummary;
          const nowBossRedacted = Boolean(newSector?.missions.some((m) => m.isRedacted));
          const bossJustDecrypted = prevBossWasRedacted && !nowBossRedacted;
          const sectorJustCleared = Boolean(
            prevSector && newSector && prevSector.status !== 'cleared' && newSector.status === 'cleared'
          );
          const sectorJustConquered = Boolean(
            prevSector && newSector && prevSector.status !== 'conquered' && newSector.status === 'conquered'
          );

          if (bossJustDecrypted || sectorJustCleared || sectorJustConquered) {
            if (unlockAudioTimerRef.current !== null) {
              window.clearTimeout(unlockAudioTimerRef.current);
            }
            unlockAudioTimerRef.current = window.setTimeout(() => {
              playMissionUnlock();
              unlockAudioTimerRef.current = null;
            }, 420);
          }

          const prevXp = prevSummary?.totalXp ?? 0;
          const newXp = newSummary?.totalXp ?? prevXp;
          const gainedXp = Math.max(
            0,
            newXp > prevXp ? newXp - prevXp : wasAlreadySolved ? 0 : prevMission?.xpReward ?? 0
          );

          setSubmissionResult(null);
          setVictoryOverlayState({
            result: res,
            xpSnapshot: {
              prevXp,
              newXp,
              gainedXp,
              nextRankXp: newSummary?.nextRankXp ?? null,
              rankTitle: newSummary?.rankTitle ?? prevSummary?.rankTitle ?? 'RECRUIT',
              nextRankTitle: newSummary?.nextRankTitle ?? null,
              prevSectorSolved: prevSector?.playableMainSolved ?? 0,
              newSectorSolved: newSector?.playableMainSolved ?? prevSector?.playableMainSolved ?? 0,
              sectorTotal: newSector?.playableMainTotal ?? prevSector?.playableMainTotal ?? 0,
              bossJustDecrypted,
              sectorJustCleared,
              sectorJustConquered,
              wasAlreadySolved,
            },
          });
        } else {
          playCountermeasureCue();
          setSubmissionResult(res);
        }
      } else {
        if (res.verdict === 'ACCEPTED') {
          playAcceptedChime();
        }
        setSubmissionResult(res);
      }
      if (onSubmitted) onSubmitted();
    } catch (err) {
      setRunError((err as Error).message);
      setConsoleTab('result');
      setIsConsoleCollapsed(false);
    } finally {
      setIsSubmitting(false);
    }
  }, [
    isRunning,
    isSubmitting,
    campSector,
    campSummary,
    problem,
    selectedLanguage,
    contestId,
    isContestMode,
    refreshSubmissions,
    campaignSectorId,
    loadCampSector,
    onSubmitted,
  ]);

  const runHandlerRef = useRef(handleRunCode);
  const submitHandlerRef = useRef(handleSubmitCode);
  useEffect(() => {
    runHandlerRef.current = handleRunCode;
    submitHandlerRef.current = handleSubmitCode;
  }, [handleRunCode, handleSubmitCode]);

  const handleEditorMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;

    const initial = getInitialDraft(problem, selectedLanguage);
    if (editor.getValue() !== initial) {
      suppressChangeRef.current = true;
      editor.setValue(initial);
      suppressChangeRef.current = false;
    }

    editor.onDidChangeCursorPosition((e) => {
      footerRef.current?.setCursor(e.position.lineNumber, e.position.column);
    });

    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      runHandlerRef.current();
    });
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.Enter, () => {
      submitHandlerRef.current();
    });
  };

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

  const performResetCode = () => {
    const starter = problem.boilerplate[selectedLanguage] || '';
    applyCodeToEditor(starter);
    try {
      localStorage.removeItem(DRAFT_KEY(problem.id, selectedLanguage));
    } catch {
      // ignore
    }
    footerRef.current?.setSavedAt(null);
    setConfirmingReset(false);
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
    const removed = customTestCases[idx];
    setDeletedCaseBackup({ testCase: removed, index: idx });
    setCustomTestCases((prev) => prev.filter((_, i) => i !== idx));
    setActiveTestCaseIndex((prev) => Math.max(0, prev >= idx ? prev - 1 : prev));
  };

  const handleUndoRemoveCase = () => {
    if (!deletedCaseBackup) return;
    const { testCase, index } = deletedCaseBackup;
    setCustomTestCases((prev) => {
      const copy = [...prev];
      copy.splice(Math.min(index, copy.length), 0, testCase);
      return copy;
    });
    setActiveTestCaseIndex(index);
    setDeletedCaseBackup(null);
  };

  const editorOptions = useMemo(
    () => ({
      fontSize,
      tabSize,
      insertSpaces: true,
      autoIndent: 'advanced' as const,
      formatOnPaste: false,
      formatOnType: false,
      wordWrap,
      minimap: { enabled: false },
      scrollBeyondLastLine: false,
      lineNumbers: 'on' as const,
      automaticLayout: true,
      smoothScrolling: true,
      cursorBlinking: 'smooth' as const,
      cursorSmoothCaretAnimation: 'on' as const,
      bracketPairColorization: { enabled: true },
      guides: { bracketPairs: true, indentation: true },
      fontFamily: "'JetBrains Mono', ui-monospace, SFMono-Regular, Consolas, monospace",
      fontLigatures: true,
      padding: { top: 12, bottom: 12 },
      quickSuggestions: autocompleteEnabled,
      suggestOnTriggerCharacters: autocompleteEnabled,
      wordBasedSuggestions: (autocompleteEnabled ? 'matchingDocuments' : 'off') as 'matchingDocuments' | 'off',
      parameterHints: { enabled: autocompleteEnabled },
      acceptSuggestionOnEnter: (autocompleteEnabled ? 'on' : 'off') as 'on' | 'off',
      tabCompletion: (autocompleteEnabled ? 'on' : 'off') as 'on' | 'off',
      inlineSuggest: { enabled: autocompleteEnabled },
      snippetSuggestions: (autocompleteEnabled ? 'inline' : 'none') as 'inline' | 'none',
    }),
    [fontSize, tabSize, wordWrap, autocompleteEnabled]
  );

  const problemSubmissions = useMemo(
    () => submissions.filter((s) => s.problemId === problem.id),
    [submissions, problem.id]
  );

  const activeCase = customTestCases[activeTestCaseIndex] || customTestCases[0];
  const activeResultCase = runResult?.results[activeResultCaseIndex] || runResult?.results[0];
  const selectedLangRuntime = runtimes?.languages[selectedLanguage];
  const sig = problem.functionSignature;
  const tierStyle = getWorkspaceTierStyle(problem.problemRating);

  // Campaign navigation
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

  const parsedNarrative = useMemo(
    () =>
      parseProblemNarrative(problem.description, {
        missionHook: currentCampMissionObj?.storyHook,
        sectorCode: campSector?.code,
        missionCodename: currentCampMissionObj?.codename,
      }),
    [
      problem.description,
      currentCampMissionObj?.storyHook,
      currentCampMissionObj?.codename,
      campSector?.code,
    ]
  );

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
          sectorJustCleared: campSector.status === 'cleared',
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

  const leftTabsOrder: Array<'description' | 'submissions' | 'notes'> = ['description', 'submissions', 'notes'];
  const handleLeftTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, current: 'description' | 'submissions' | 'notes') => {
    const idx = leftTabsOrder.indexOf(current);
    let nextTab: 'description' | 'submissions' | 'notes' | null = null;
    if (e.key === 'ArrowRight') nextTab = leftTabsOrder[(idx + 1) % leftTabsOrder.length];
    else if (e.key === 'ArrowLeft') nextTab = leftTabsOrder[(idx - 1 + leftTabsOrder.length) % leftTabsOrder.length];
    else if (e.key === 'Home') nextTab = leftTabsOrder[0];
    else if (e.key === 'End') nextTab = leftTabsOrder[leftTabsOrder.length - 1];
    if (nextTab) {
      e.preventDefault();
      setLeftTab(nextTab);
      window.requestAnimationFrame(() => {
        document.getElementById(`ws-tab-${nextTab}`)?.focus();
      });
    }
  };

  const handleConsoleTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, current: 'testcase' | 'result') => {
    let nextTab: 'testcase' | 'result' | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      nextTab = current === 'testcase' ? 'result' : 'testcase';
    } else if (e.key === 'Home') {
      nextTab = 'testcase';
    } else if (e.key === 'End') {
      nextTab = 'result';
    }
    if (nextTab) {
      e.preventDefault();
      setConsoleTab(nextTab);
      setIsConsoleCollapsed(false);
      window.requestAnimationFrame(() => {
        document.getElementById(`ws-console-tab-${nextTab}`)?.focus();
      });
    }
  };

  const handleLoadSubmissionCode = (subCode: string, subLanguage: Language) => {
    const currentCode = editorRef.current?.getValue() ?? codeRef.current;
    setLoadedCodeBackup({ code: currentCode, language: selectedLanguage });
    setSelectedLanguage(subLanguage);
    try {
      localStorage.setItem(DRAFT_KEY(problem.id, subLanguage), subCode);
    } catch {
      // ignore
    }
    applyCodeToEditor(subCode);
    setMobilePane('editor');
  };

  const handleUndoLoadCode = () => {
    if (!loadedCodeBackup) return;
    setSelectedLanguage(loadedCodeBackup.language);
    try {
      localStorage.setItem(DRAFT_KEY(problem.id, loadedCodeBackup.language), loadedCodeBackup.code);
    } catch {
      // ignore
    }
    applyCodeToEditor(loadedCodeBackup.code);
    setLoadedCodeBackup(null);
  };

  return (
    <div className={`cr-ws-root ${isContestMode ? 'is-contest' : ''}`}>
      {/* Top Workspace Toolbar */}
      <div className="cr-ws-topbar">
        <div className="cr-ws-topbar-left">
          {!isContestMode && (
            <button
              type="button"
              onClick={onBack}
              className="btn-secondary cr-btn-compact"
              style={{ flexShrink: 0 }}
            >
              <ChevronLeft size={14} strokeWidth={1.5} aria-hidden="true" />
              {campSector ? 'Warfare Map' : 'Problems'}
            </button>
          )}

          {campSector && onSelectCampaignProblem && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'wrap' }}>
              <button
                type="button"
                disabled={!prevCampMission?.problemId}
                onClick={() => prevCampMission?.problemId && onSelectCampaignProblem(prevCampMission.problemId)}
                className="btn-secondary cr-btn-compact"
                title={prevCampMission ? `Previous: ${prevCampMission.codename}` : 'No previous mission'}
              >
                <ChevronLeft size={13} strokeWidth={1.5} aria-hidden="true" /> Prev
              </button>

              <select
                aria-label="Jump between operations in this division"
                value={problem.id}
                onChange={(e) => e.target.value && onSelectCampaignProblem(e.target.value)}
                title="Jump between operations in this division"
                style={{
                  minHeight: '28px',
                  fontSize: '12px',
                  fontWeight: 500,
                  padding: '2px 8px',
                  maxWidth: '180px',
                  background: 'var(--bg-primary)',
                }}
              >
                {campSector.missions.map((m, idx) => {
                  const canOpen = !m.isRedacted && !m.missionLocked && m.isPlayable && !!m.problemId;
                  const isBossRow = m.missionType === 'boss' || m.isBossHidden;
                  const label = m.isRedacted
                    ? '[Classified] Final Target'
                    : isBossRow
                    ? `[Boss] ${m.problemTitle}${m.isBossHiddenForPlayers ? ' (HQ View)' : ''}`
                    : `${idx + 1}. ${
                        m.status === 'solved'
                          ? `[Solved] ${m.problemTitle}`
                          : m.missionLocked
                            ? `[Locked] ${m.problemTitle}`
                            : m.problemTitle
                      }`;
                  return (
                    <option key={m.id} value={m.problemId || m.id} disabled={!canOpen}>
                      {label}
                    </option>
                  );
                })}
              </select>

              <button
                type="button"
                disabled={!nextCampMission?.problemId}
                onClick={() => nextCampMission?.problemId && onSelectCampaignProblem(nextCampMission.problemId)}
                className="btn-secondary cr-btn-compact"
                title={nextCampMission ? `Next: ${nextCampMission.codename}` : 'No next unlocked mission'}
              >
                Next <ChevronRight size={13} strokeWidth={1.5} aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => setShowCaseFileModal(true)}
                className="btn-secondary cr-btn-compact"
                title={`View Case File: ${campSector.agentName}`}
              >
                <FolderKanban size={13} strokeWidth={1.5} color="var(--accent-amber-text)" aria-hidden="true" />
                <span>Case File</span>
              </button>

              <button
                type="button"
                aria-pressed={audioEnabled}
                aria-label={audioEnabled ? 'Mute tactical audio' : 'Unmute tactical audio'}
                title={audioEnabled ? 'Tactical Audio: On' : 'Tactical Audio: Off'}
                onClick={toggleAudio}
                className="btn-secondary cr-btn-compact"
              >
                {audioEnabled ? (
                  <Volume2 size={13} strokeWidth={1.5} color="var(--accent-amber-text)" aria-hidden="true" />
                ) : (
                  <VolumeX size={13} strokeWidth={1.5} aria-hidden="true" />
                )}
              </button>
            </div>
          )}

          <span className="cr-ws-topbar-title">{displayProblemTitle}</span>

          {isContestMode && (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                background: 'var(--accent-amber-bg)',
                border: '1px solid var(--accent-amber-border)',
                padding: '2px 8px',
                borderRadius: '6px',
                fontSize: '11px',
                color: 'var(--accent-amber-text)',
                fontWeight: 600,
                flexShrink: 0,
              }}
            >
              <Shield size={12} strokeWidth={1.5} aria-hidden="true" />
              Sentinel Active
              {tabSwitchCount > 0 && (
                <span
                  className="cr-tabular"
                  style={{
                    background: 'var(--verdict-wa-solid)',
                    color: 'var(--text-on-danger)',
                    padding: '0 5px',
                    borderRadius: '6px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '11px',
                    fontWeight: 700,
                  }}
                >
                  {tabSwitchCount}
                </span>
              )}
            </span>
          )}
        </div>

        {/* Right Run / Submit / Save Actions */}
        <div className="cr-ws-topbar-right">
          <button
            type="button"
            onClick={handleRunCode}
            disabled={isRunning || isSubmitting}
            className="btn-secondary cr-btn-compact"
            title="Run Sample Tests (Ctrl+Enter)"
          >
            <Play size={13} strokeWidth={1.5} color="var(--accent-amber-text)" aria-hidden="true" />
            <span>{isRunning ? 'Running...' : 'Run'}</span>
            <kbd aria-hidden="true" className="cr-ws-kbd cr-kbd-desktop-only">Ctrl+↵</kbd>
          </button>

          <button
            type="button"
            onClick={handleSubmitCode}
            disabled={isRunning || isSubmitting}
            className="btn-primary cr-btn-compact"
            title="Submit Solution (Ctrl+Shift+Enter)"
          >
            <Send size={13} strokeWidth={1.5} aria-hidden="true" />
            <span>{isSubmitting ? 'Judging...' : 'Submit'}</span>
            <kbd aria-hidden="true" className="cr-ws-kbd cr-kbd-desktop-only">Ctrl+⇧+↵</kbd>
          </button>

          {currentUser && (
            <>
              <span className="cr-ws-divider-v cr-kbd-desktop-only" aria-hidden="true" />
              <button
                ref={listBtnRef}
                type="button"
                aria-expanded={showListMenu}
                aria-haspopup="dialog"
                onClick={() => setShowListMenu((prev) => !prev)}
                className="btn-secondary cr-btn-compact"
                style={{
                  borderColor: problemInAnyList ? 'var(--accent-amber-border)' : undefined,
                  color: problemInAnyList ? 'var(--accent-amber-text)' : undefined,
                }}
                title="Save problem to a custom list"
              >
                <Bookmark size={13} strokeWidth={1.5} fill={problemInAnyList ? 'currentColor' : 'none'} aria-hidden="true" />
                Save
              </button>
            </>
          )}

          {isContestMode && !isFullscreen && (
            <button
              type="button"
              onClick={requestContestFullscreen}
              className="btn-secondary cr-btn-compact"
              style={{ color: 'var(--accent-amber-text)' }}
            >
              <Maximize2 size={13} strokeWidth={1.5} aria-hidden="true" />
              Fullscreen
            </button>
          )}
        </div>
      </div>

      {/* Proctoring Warning Banner */}
      {showCheatWarning && (
        <div role="alert" className="cr-ws-proctor-banner">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertTriangle size={15} strokeWidth={1.5} aria-hidden="true" />
            <span>{cheatWarningMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setShowCheatWarning(false)}
            className="cr-ws-proctor-dismiss"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Mobile Pane Switcher (<= 900px) */}
      <div className="cr-workspace-mobile-bar" role="tablist" aria-label="Workspace view switcher">
        <button
          type="button"
          role="tab"
          aria-selected={mobilePane === 'description'}
          onClick={() => {
            setIsEditorExpanded(false);
            setMobilePane('description');
          }}
          className="cr-ws-mobile-switch-btn"
        >
          <FileText size={13} strokeWidth={1.5} aria-hidden="true" /> Problem
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mobilePane === 'editor'}
          onClick={() => setMobilePane('editor')}
          className="cr-ws-mobile-switch-btn"
        >
          <Code2 size={13} strokeWidth={1.5} aria-hidden="true" /> Editor &amp; Console
        </button>
      </div>

      {(isEditorExpanded || leftTab !== 'description') && (
        <h1 className="cr-sr-only">{displayProblemTitle}</h1>
      )}

      {/* Full-Bleed Split-Pane Workspace with 1px Hairline Dividers */}
      <div ref={containerRef} className="cr-ws-split cr-workspace-split">
        {/* LEFT PANE: Problem Statement / Submissions / Notes */}
        {!isEditorExpanded && (
          <>
            <div
              className="cr-ws-pane cr-workspace-pane"
              data-mobile-hidden={mobilePane !== 'description'}
              style={{ width: `${leftWidthPct}%` }}
            >
              {/* Left Tabs */}
              <div className="cr-ws-tablist">
                <div className="cr-ws-tablist-group" role="tablist" aria-label="Problem views">
                  <button
                    type="button"
                    role="tab"
                    id="ws-tab-description"
                    aria-selected={leftTab === 'description'}
                    onClick={() => setLeftTab('description')}
                    onKeyDown={(e) => handleLeftTabKeyDown(e, 'description')}
                    className="cr-ws-tab"
                  >
                    <span className="cr-ws-tab-icon">
                      <FileText size={13} strokeWidth={1.5} aria-hidden="true" />
                    </span>
                    Description
                  </button>

                  <button
                    type="button"
                    role="tab"
                    id="ws-tab-submissions"
                    aria-selected={leftTab === 'submissions'}
                    onClick={() => setLeftTab('submissions')}
                    onKeyDown={(e) => handleLeftTabKeyDown(e, 'submissions')}
                    className="cr-ws-tab"
                  >
                    <span className="cr-ws-tab-icon">
                      <History size={13} strokeWidth={1.5} aria-hidden="true" />
                    </span>
                    <span>Submissions</span>
                    <span className="cr-tabular" style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-secondary)' }}>
                      ({problemSubmissions.length})
                    </span>
                  </button>

                  <button
                    type="button"
                    role="tab"
                    id="ws-tab-notes"
                    aria-selected={leftTab === 'notes'}
                    onClick={() => setLeftTab('notes')}
                    onKeyDown={(e) => handleLeftTabKeyDown(e, 'notes')}
                    className="cr-ws-tab"
                  >
                    <span className="cr-ws-tab-icon">
                      <StickyNote size={13} strokeWidth={1.5} aria-hidden="true" />
                    </span>
                    <span>Notes</span>
                    {noteContent.trim() && (
                      <>
                        <span
                          aria-hidden="true"
                          style={{
                            width: '5px',
                            height: '5px',
                            borderRadius: '50%',
                            background: 'var(--accent-amber)',
                          }}
                        />
                        <span className="cr-sr-only"> (has saved note)</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Left Scroll Area */}
              <div
                role="tabpanel"
                aria-labelledby={`ws-tab-${leftTab}`}
                className="cr-ws-pane-scroll"
              >
                {leftTab === 'description' ? (
                  <div>
                    <h1 className="cr-ws-h1">{displayProblemTitle}</h1>

                    {/* Clean Metadata Strip */}
                    <div className="cr-ws-meta-strip">
                      <span className={`cr-pl-tier ${tierStyle.toneClass}`}>
                        <span className="cr-pl-tier-dot" style={{ background: tierStyle.dotColor }} aria-hidden="true" />
                        <span>{tierStyle.label}</span>
                        <span className="cr-pl-tier-rating cr-tabular">{tierStyle.rating}</span>
                      </span>

                      <span className="cr-pl-struct-tag">{getStructureLabel(problem.problemType)}</span>

                      <span className="cr-tabular" style={{ fontFamily: 'var(--font-mono)', fontSize: '11.5px' }}>
                        {problem.timeLimitMs}ms
                      </span>

                      <span aria-hidden="true" style={{ color: 'var(--text-dim)' }}>·</span>

                      <span className="cr-tabular" style={{ fontFamily: 'var(--font-mono)', fontSize: '11.5px' }}>
                        {problem.memoryLimitMb}MB
                      </span>

                      <span aria-hidden="true" style={{ color: 'var(--text-dim)' }}>·</span>

                      <span className="cr-tabular" style={{ fontFamily: 'var(--font-mono)', fontSize: '11.5px' }}>
                        {formatAcceptanceRate(problem.acceptanceRate)} accept
                      </span>
                    </div>

                    {/* Hidden I/O Function Signature Block */}
                    {problem.problemType !== 'stdio' && sig && (
                      <div className="cr-ws-sig-box">
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '8px',
                            flexWrap: 'wrap',
                            marginBottom: '5px',
                          }}
                        >
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '5px',
                              color: 'var(--accent-amber-text)',
                              fontWeight: 700,
                              fontSize: '11px',
                              letterSpacing: '0.05em',
                              textTransform: 'uppercase',
                            }}
                          >
                            <Sparkles size={11} strokeWidth={1.5} aria-hidden="true" />
                            Hidden I/O Driver Active · Implement Function
                          </span>
                          {problem.complexityConstraint && (
                            <span
                              className="cr-tabular"
                              style={{
                                fontSize: '11px',
                                fontFamily: 'var(--font-mono)',
                                color: 'var(--accent-amber-text)',
                                fontWeight: 600,
                              }}
                            >
                              Target: {problem.complexityConstraint}
                            </span>
                          )}
                        </div>
                        <code
                          style={{
                            fontFamily: 'var(--font-mono)',
                            fontSize: '12.5px',
                            color: 'var(--text-primary)',
                            display: 'block',
                            overflowX: 'auto',
                          }}
                        >
                          {sig.functionName}({sig.params.map((p) => `${p.name}: ${p.type}`).join(', ')}) → {sig.returnType}
                        </code>
                      </div>
                    )}

                    {/* Anti-Spoiler Optional Tags */}
                    {problem.tags.length > 0 && (
                      <div style={{ marginBottom: '14px' }}>
                        <button
                          type="button"
                          aria-expanded={showTags}
                          onClick={() => setShowTags((v) => !v)}
                          className="btn-secondary"
                          style={{
                            height: '26px',
                            padding: '0 9px',
                            fontSize: '11.5px',
                            borderRadius: '6px',
                            marginBottom: showTags ? '8px' : 0,
                          }}
                        >
                          {showTags ? 'Hide' : 'Reveal'} Concept Tags{' '}
                          <span className="cr-tabular" style={{ fontFamily: 'var(--font-mono)' }}>
                            ({problem.tags.length})
                          </span>
                        </button>
                        {showTags && (
                          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                            {problem.tags.map((tag) => (
                              <span key={tag} className="cr-pl-topic-tag">
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {parsedNarrative.hasTransmission ? (
                      <>
                        <div style={{ marginBottom: '14px' }}>
                          <TransmissionBriefing
                            transmissionKey={`${problem.id}-${campSector?.id ?? 'std'}`}
                            channelLabel={parsedNarrative.channelLabel}
                            beats={parsedNarrative.beats}
                            mode="problem"
                            defaultCollapsed={isContestMode}
                            skipLabel="Skip / Deploy to Problem"
                            onSkipOrDeploy={() => {
                              taskSectionRef.current?.scrollIntoView({
                                behavior: shouldReduceMotion ? 'auto' : 'smooth',
                                block: 'start',
                              });
                            }}
                          />
                        </div>
                        <div ref={taskSectionRef} style={{ scrollMarginTop: '12px' }}>
                          <MarkdownRenderer content={parsedNarrative.taskMarkdown} />
                        </div>
                      </>
                    ) : (
                      <MarkdownRenderer content={problem.description} />
                    )}

                    {problem.inputFormat && (
                      <div style={{ marginTop: '20px' }}>
                        <h2 className="cr-ws-h2">Input Format</h2>
                        <MarkdownRenderer content={problem.inputFormat} />
                      </div>
                    )}

                    {problem.outputFormat && (
                      <div style={{ marginTop: '16px' }}>
                        <h2 className="cr-ws-h2">Output Format</h2>
                        <MarkdownRenderer content={problem.outputFormat} />
                      </div>
                    )}

                    {/* Examples */}
                    {problem.examples.length > 0 && (
                      <div style={{ marginTop: '22px' }}>
                        <h2 className="cr-ws-h2">Examples</h2>
                        {problem.examples.map((ex, i) => (
                          <div key={i} className="cr-ws-example-card">
                            <div
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                marginBottom: '8px',
                              }}
                            >
                              <span className="cr-tabular" style={{ fontWeight: 600, fontSize: '12.5px', color: 'var(--accent-amber-text)' }}>
                                Example {i + 1}
                              </span>
                              <button
                                type="button"
                                aria-label={`Copy input for example ${i + 1}`}
                                onClick={() => {
                                  navigator.clipboard?.writeText(ex.input);
                                  setCopiedExampleIdx(i);
                                  setTimeout(() => setCopiedExampleIdx(null), 1500);
                                }}
                                className="cr-ws-icon-btn"
                                style={{ padding: '2px 7px' }}
                              >
                                {copiedExampleIdx === i ? (
                                  <Check size={12} strokeWidth={1.5} color="var(--verdict-ac-text)" aria-hidden="true" />
                                ) : (
                                  <Copy size={12} strokeWidth={1.5} aria-hidden="true" />
                                )}
                                <span>{copiedExampleIdx === i ? 'Copied' : 'Copy'}</span>
                              </button>
                            </div>

                            <div>
                              <div style={{ color: 'var(--text-secondary)', fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                                Input
                              </div>
                              <pre className="cr-ws-code-block">{ex.input || '(empty)'}</pre>
                            </div>

                            <StructurePreviewBadge problemType={problem.problemType} input={ex.input} />

                            <div style={{ marginTop: '8px' }}>
                              <div style={{ color: 'var(--text-secondary)', fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                                Output
                              </div>
                              <pre className="cr-ws-code-block">{ex.output}</pre>
                            </div>

                            {ex.explanation && (
                              <div style={{ color: 'var(--text-secondary)', marginTop: '8px', fontSize: '12.5px', lineHeight: 1.55 }}>
                                <strong style={{ color: 'var(--text-primary)' }}>Explanation:</strong> {ex.explanation}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Constraints */}
                    {problem.constraints.length > 0 && (
                      <div style={{ marginTop: '20px' }}>
                        <h2 className="cr-ws-h2">Constraints</h2>
                        <ul
                          style={{
                            paddingLeft: '18px',
                            color: 'var(--text-secondary)',
                            fontSize: '12.5px',
                            lineHeight: 1.8,
                          }}
                        >
                          {problem.constraints.map((c, i) => (
                            <li key={i} className="cr-tabular" style={{ fontFamily: 'var(--font-mono)' }}>
                              {c}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Hints */}
                    {problem.hints.length > 0 && (
                      <div style={{ marginTop: '20px' }}>
                        <h2 className="cr-ws-h2">Hints</h2>
                        {problem.hints.map((h, i) => (
                          <details
                            key={i}
                            className="cr-ws-hint-details"
                            style={{
                              marginBottom: '8px',
                              fontSize: '13px',
                              cursor: 'pointer',
                            }}
                          >
                            <summary className="cr-tabular" style={{ fontWeight: 600, color: 'var(--accent-amber-text)' }}>
                              Hint {i + 1}
                            </summary>
                            <p style={{ marginTop: '8px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{h}</p>
                          </details>
                        ))}
                      </div>
                    )}
                  </div>
                ) : leftTab === 'submissions' ? (
                  <div>
                    <h2 className="cr-ws-h2" style={{ fontSize: '18px', marginBottom: '12px' }}>
                      Submission History
                    </h2>

                    {loadedCodeBackup && (
                      <div style={{ marginBottom: '12px' }}>
                        <InlineNotice variant="info" onDismiss={() => setLoadedCodeBackup(null)}>
                          <span>
                            Replaced editor buffer with historical submission.{' '}
                            <button
                              type="button"
                              onClick={handleUndoLoadCode}
                              className="cr-ws-undo-btn"
                            >
                              Undo
                            </button>
                          </span>
                        </InlineNotice>
                      </div>
                    )}

                    {problemSubmissions.length === 0 ? (
                      <EmptyState
                        icon={<History size={20} strokeWidth={1.5} aria-hidden="true" />}
                        title="No submissions yet"
                        description="Submit a solution when ready to record verdicts, runtime, and complexity analysis here."
                        action={
                          <button
                            type="button"
                            className="btn-secondary"
                            onClick={() => {
                              setMobilePane('editor');
                              editorRef.current?.focus();
                            }}
                          >
                            Focus Editor
                          </button>
                        }
                      />
                    ) : (
                      <div style={{ borderTop: '1px solid var(--border-subtle)' }}>
                        {problemSubmissions.map((sub) => (
                          <div key={sub.id} className="cr-ws-sub-row">
                            <div style={{ minWidth: 0 }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px', flexWrap: 'wrap' }}>
                                <VerdictBadge verdict={sub.verdict} size="sm" />
                                <span
                                  className="cr-tabular"
                                  style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600 }}
                                >
                                  {sub.passedTestCases}/{sub.totalTestCases}
                                </span>
                                {sub.timeComplexity && (
                                  <span
                                    className="cr-tabular"
                                    style={{
                                      fontSize: '11px',
                                      fontFamily: 'var(--font-mono)',
                                      padding: '1px 6px',
                                      borderRadius: '6px',
                                      background: 'var(--bg-secondary)',
                                      border: '1px solid var(--border-subtle)',
                                      color: 'var(--accent-amber-text)',
                                    }}
                                  >
                                    {sub.timeComplexity} / {sub.spaceComplexity || 'O(1)'}
                                  </span>
                                )}
                                {sub.hybridOverride && (
                                  <span
                                    style={{
                                      fontSize: '11px',
                                      fontWeight: 700,
                                      fontFamily: 'var(--font-mono)',
                                      color: 'var(--verdict-ac-text)',
                                    }}
                                  >
                                    HYBRID
                                  </span>
                                )}
                              </div>
                              <div
                                className="cr-tabular"
                                style={{ fontSize: '11.5px', fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}
                              >
                                {sub.language.toUpperCase()} · {sub.runtimeMs}ms · {new Date(sub.submittedAt).toLocaleString()}
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleLoadSubmissionCode(sub.code, sub.language)}
                              className="btn-secondary cr-btn-compact"
                              style={{ flexShrink: 0 }}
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
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px' }}>
                      <div>
                        <h2 className="cr-ws-h2" style={{ fontSize: '18px', marginBottom: '2px' }}>
                          Personal Revision Notes
                        </h2>
                        <p className="cr-tabular" style={{ fontSize: '11.5px', color: 'var(--text-secondary)', margin: 0 }}>
                          {currentUser
                            ? noteSaving
                              ? 'Saving note...'
                              : noteSavedAt
                                ? `Saved at ${new Date(noteSavedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                                : 'Auto-saved privately to your account'
                            : 'Sign in to save personal notes'}
                        </p>
                      </div>
                      <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          onClick={() =>
                            setNoteContent((prev) =>
                              prev.trim()
                                ? prev
                                : `## Approach & Intuition\n- \n\n## Edge Cases\n- \n\n## Complexity\n- Time: O()\n- Space: O()\n`
                            )
                          }
                          className="btn-secondary cr-btn-compact"
                        >
                          Template
                        </button>
                        <button
                          type="button"
                          aria-pressed={notePreview}
                          onClick={() => setNotePreview((p) => !p)}
                          className="btn-secondary cr-btn-compact"
                        >
                          {notePreview ? <Edit3 size={12} strokeWidth={1.5} aria-hidden="true" /> : <Eye size={12} strokeWidth={1.5} aria-hidden="true" />}
                          {notePreview ? 'Edit' : 'Preview'}
                        </button>
                        {currentUser && (
                          <button
                            type="button"
                            onClick={() => handleSaveNote()}
                            className="btn-primary cr-btn-compact"
                            disabled={noteSaving}
                          >
                            {noteSaving ? 'Saving...' : 'Save'}
                          </button>
                        )}
                      </div>
                    </div>

                    {noteError && (
                      <InlineNotice variant="error" onDismiss={() => setNoteError(null)}>
                        {noteError}
                      </InlineNotice>
                    )}

                    {noteLoadedForId !== problem.id ? (
                      <div
                        style={{
                          flex: 1,
                          minHeight: '280px',
                          padding: '14px',
                          borderRadius: '8px',
                          border: '1px solid var(--border-subtle)',
                          background: 'var(--bg-code)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '10px',
                        }}
                      >
                        <Skeleton width="45%" height={14} />
                        <Skeleton width="85%" height={13} />
                        <Skeleton width="72%" height={13} />
                        <Skeleton width="60%" height={13} />
                      </div>
                    ) : notePreview ? (
                      noteContent.trim() ? (
                        <div
                          style={{
                            flex: 1,
                            minHeight: '280px',
                            padding: '14px 16px',
                            borderRadius: '8px',
                            background: 'var(--bg-secondary)',
                            border: '1px solid var(--border-subtle)',
                            overflowY: 'auto',
                          }}
                        >
                          <MarkdownRenderer content={noteContent} />
                        </div>
                      ) : (
                        <EmptyState
                          icon={<StickyNote size={20} strokeWidth={1.5} aria-hidden="true" />}
                          title="No notes written yet"
                          description="Switch to Edit mode or insert the revision template to record approach and edge cases."
                          action={
                            <button type="button" className="btn-secondary" onClick={() => setNotePreview(false)}>
                              Switch to Edit
                            </button>
                          }
                        />
                      )
                    ) : (
                      <textarea
                        aria-label="Personal revision notes"
                        value={noteContent}
                        onChange={(e) => setNoteContent(e.target.value)}
                        disabled={!currentUser}
                        placeholder={
                          currentUser
                            ? 'Write Markdown observations, recurrence relations, edge cases, or mistakes to review...'
                            : 'Sign in to write revision notes for this problem.'
                        }
                        style={{
                          flex: 1,
                          minHeight: '300px',
                          width: '100%',
                          resize: 'vertical',
                          padding: '12px 14px',
                          borderRadius: '8px',
                          border: '1px solid var(--border-subtle)',
                          background: 'var(--bg-code)',
                          color: 'var(--text-primary)',
                          fontFamily: 'var(--font-mono)',
                          fontSize: '12.5px',
                          lineHeight: 1.6,
                        }}
                      />
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* HORIZONTAL 1px HAIRLINE RESIZER */}
            <div
              role="separator"
              tabIndex={0}
              aria-orientation="vertical"
              aria-label="Resize problem statement and editor panes"
              aria-valuemin={25}
              aria-valuemax={70}
              aria-valuenow={Math.round(leftWidthPct)}
              className="split-handle-h"
              data-dragging={draggingAxis === 'h'}
              onPointerDown={(e) => {
                e.preventDefault();
                e.currentTarget.setPointerCapture?.(e.pointerId);
                setDraggingAxis('h');
              }}
              onDoubleClick={() => setLeftWidthPct(45)}
              onKeyDown={handleHorizontalResizerKey}
              title="Drag to resize (double-click or Enter to reset)"
            />
          </>
        )}

        {/* RIGHT PANE: Code Editor + Bottom Testcase/Result Console */}
        <div
          ref={rightPaneRef}
          className="cr-ws-pane cr-workspace-pane"
          data-mobile-hidden={mobilePane !== 'editor'}
          style={{ flex: 1 }}
        >
          {/* TOP-RIGHT: Monaco Code Editor */}
          <div
            className={`cr-ws-editor-panel ${isConsoleCollapsed ? 'is-console-collapsed' : ''}`}
            style={{
              height: isConsoleCollapsed ? 'calc(100% - 37px)' : `${editorHeightPct}%`,
              minHeight: '160px',
              display: 'flex',
              flexDirection: 'column',
              background: 'var(--bg-code)',
              overflow: 'hidden',
            }}
          >
            {/* Editor Toolbar */}
            <div
              style={{
                minHeight: '38px',
                background: 'var(--bg-secondary)',
                borderBottom: '1px solid var(--border-subtle)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '4px 10px',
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
                  style={{ height: '28px', fontSize: '12px', padding: '0 8px', fontWeight: 600 }}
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
                      color: selectedLangRuntime.available ? 'var(--verdict-ac-text)' : 'var(--verdict-tle-text)',
                      background: selectedLangRuntime.available ? 'var(--verdict-ac-bg)' : 'var(--verdict-tle-bg)',
                      border: `1px solid ${selectedLangRuntime.available ? 'var(--verdict-ac-border)' : 'var(--verdict-tle-border)'}`,
                      padding: '2px 7px',
                      borderRadius: '6px',
                      fontWeight: 600,
                    }}
                  >
                    <span
                      aria-hidden="true"
                      style={{
                        width: '6px',
                        height: '6px',
                        borderRadius: '50%',
                        background: selectedLangRuntime.available ? 'var(--verdict-ac)' : 'var(--verdict-tle)',
                      }}
                    />
                    {selectedLangRuntime.available ? 'Ready' : 'Unavailable'}
                  </span>
                )}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', position: 'relative' }}>
                <button
                  ref={settingsBtnRef}
                  type="button"
                  aria-label="Editor settings"
                  aria-expanded={showEditorSettings}
                  aria-haspopup="dialog"
                  onClick={() => setShowEditorSettings((prev) => !prev)}
                  className="cr-ws-icon-btn"
                  title="Editor settings"
                >
                  <SlidersHorizontal size={14} strokeWidth={1.5} aria-hidden="true" />
                  <span className="cr-kbd-desktop-only">Settings</span>
                </button>

                {showEditorSettings && (
                  <div
                    ref={settingsRef}
                    role="dialog"
                    aria-label="Editor settings"
                    className="cr-ws-settings-popover cr-dropdown-enter"
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '11px', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>
                        Editor Settings
                      </span>
                      <button
                        type="button"
                        aria-label="Close editor settings"
                        onClick={() => {
                          setShowEditorSettings(false);
                          settingsBtnRef.current?.focus();
                        }}
                        className="cr-ws-icon-btn"
                        style={{ padding: '2px' }}
                      >
                        <X size={13} strokeWidth={1.5} aria-hidden="true" />
                      </button>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12.5px' }}>
                      <span style={{ color: 'var(--text-primary)' }}>Autocomplete</span>
                      <button
                        type="button"
                        aria-pressed={autocompleteEnabled}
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
                        className="cr-pl-filter-toggle cr-btn-compact"
                        style={{ height: 'auto', fontSize: '11.5px' }}
                      >
                        {autocompleteEnabled ? 'Enabled' : 'Off'}
                      </button>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12.5px' }}>
                      <span style={{ color: 'var(--text-primary)' }}>Word Wrap</span>
                      <button
                        type="button"
                        aria-pressed={wordWrap === 'on'}
                        onClick={() => setWordWrap((w) => (w === 'on' ? 'off' : 'on'))}
                        className="cr-pl-filter-toggle cr-btn-compact"
                        style={{ height: 'auto', fontSize: '11.5px' }}
                      >
                        {wordWrap === 'on' ? 'On' : 'Off'}
                      </button>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12.5px' }}>
                      <label htmlFor="ws-tab-size" style={{ color: 'var(--text-primary)' }}>
                        Indentation
                      </label>
                      <select
                        id="ws-tab-size"
                        aria-label="Indentation width"
                        value={tabSize}
                        onChange={(e) => setTabSize(Number(e.target.value))}
                        style={{ minHeight: '28px', fontSize: '11.5px', padding: '0 6px' }}
                      >
                        <option value={2}>2 spaces</option>
                        <option value={4}>4 spaces</option>
                      </select>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12.5px' }}>
                      <label htmlFor="ws-font-size" style={{ color: 'var(--text-primary)' }}>
                        Font Size
                      </label>
                      <select
                        id="ws-font-size"
                        aria-label="Editor font size"
                        value={fontSize}
                        onChange={(e) => setFontSize(Number(e.target.value))}
                        style={{ minHeight: '28px', fontSize: '11.5px', padding: '0 6px' }}
                      >
                        {[12, 13, 14, 15, 16, 18].map((sz) => (
                          <option key={sz} value={sz}>
                            {sz}px
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  aria-label="Copy code"
                  onClick={handleCopyCode}
                  title="Copy code"
                  className="cr-ws-icon-btn"
                >
                  {copiedCode ? (
                    <Check size={14} strokeWidth={1.5} color="var(--verdict-ac-text)" aria-hidden="true" />
                  ) : (
                    <Copy size={14} strokeWidth={1.5} aria-hidden="true" />
                  )}
                </button>

                {confirmingReset ? (
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <button
                      type="button"
                      onClick={performResetCode}
                      className="btn-danger cr-btn-compact"
                      style={{ fontSize: '11.5px' }}
                    >
                      Confirm Reset
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmingReset(false)}
                      className="btn-ghost cr-btn-compact"
                      style={{ fontSize: '11.5px' }}
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    aria-label="Reset code to starter template"
                    onClick={() => setConfirmingReset(true)}
                    title="Reset to starter code"
                    className="cr-ws-icon-btn"
                  >
                    <RotateCcw size={14} strokeWidth={1.5} aria-hidden="true" />
                  </button>
                )}

                <button
                  type="button"
                  aria-label={isEditorExpanded ? 'Restore split view' : 'Expand code editor'}
                  aria-pressed={isEditorExpanded}
                  onClick={() => setIsEditorExpanded(!isEditorExpanded)}
                  title={isEditorExpanded ? 'Restore split view' : 'Expand code editor'}
                  className="cr-ws-icon-btn"
                >
                  {isEditorExpanded ? <Minimize2 size={14} strokeWidth={1.5} aria-hidden="true" /> : <Maximize2 size={14} strokeWidth={1.5} aria-hidden="true" />}
                </button>
              </div>
            </div>

            <div style={{ flex: 1, minHeight: 0, pointerEvents: draggingAxis ? 'none' : 'auto' }}>
              <Editor
                height="100%"
                path={`file:///${problem.id}/${selectedLanguage}`}
                language={selectedLanguage}
                defaultValue={initialDraft}
                theme={theme === 'dark' ? 'vs-dark' : 'vs'}
                loading={<EditorSkeleton />}
                onMount={handleEditorMount}
                onChange={handleEditorChange}
                options={editorOptions}
              />
            </div>

            <EditorStatusFooter ref={footerRef} />
          </div>

          {/* VERTICAL 1px HAIRLINE RESIZER */}
          {!isConsoleCollapsed && (
            <div
              role="separator"
              tabIndex={0}
              aria-orientation="horizontal"
              aria-label="Resize code editor and testcase console"
              aria-valuemin={22}
              aria-valuemax={82}
              aria-valuenow={Math.round(editorHeightPct)}
              className="split-handle-v"
              data-dragging={draggingAxis === 'v'}
              onPointerDown={(e) => {
                e.preventDefault();
                e.currentTarget.setPointerCapture?.(e.pointerId);
                setDraggingAxis('v');
              }}
              onDoubleClick={() => setEditorHeightPct(62)}
              onKeyDown={handleVerticalResizerKey}
              title="Drag to resize console (double-click or Enter to reset)"
            />
          )}

          {/* BOTTOM-RIGHT: Testcase / Console Drawer */}
          <div
            className={`cr-ws-console-panel ${isConsoleCollapsed ? 'is-collapsed' : ''}`}
            style={{
              flex: isConsoleCollapsed ? '0 0 37px' : 1,
              minHeight: isConsoleCollapsed ? '37px' : '120px',
              background: 'var(--bg-primary)',
              borderTop: isConsoleCollapsed ? '1px solid var(--border-subtle)' : 'none',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
            }}
          >
            {(isRunning || isSubmitting) && <div className="cr-exec-bar" />}

            {/* Console Tabs Header */}
            <div
              style={{
                height: '36px',
                borderBottom: isConsoleCollapsed ? 'none' : '1px solid var(--border-subtle)',
                background: 'var(--bg-secondary)',
                display: 'flex',
                alignItems: 'stretch',
                justifyContent: 'space-between',
                padding: '0 10px',
                flexShrink: 0,
              }}
            >
              <div className="cr-ws-tablist-group" role="tablist" aria-label="Console views">
                <button
                  type="button"
                  role="tab"
                  id="ws-console-tab-testcase"
                  aria-selected={consoleTab === 'testcase'}
                  onClick={() => {
                    setConsoleTab('testcase');
                    setIsConsoleCollapsed(false);
                  }}
                  onKeyDown={(e) => handleConsoleTabKeyDown(e, 'testcase')}
                  className="cr-ws-tab"
                >
                  <span className="cr-ws-tab-icon">
                    <TerminalIcon size={13} strokeWidth={1.5} aria-hidden="true" />
                  </span>
                  Testcase
                </button>

                <button
                  type="button"
                  role="tab"
                  id="ws-console-tab-result"
                  aria-selected={consoleTab === 'result'}
                  onClick={() => {
                    setConsoleTab('result');
                    setIsConsoleCollapsed(false);
                  }}
                  onKeyDown={(e) => handleConsoleTabKeyDown(e, 'result')}
                  className="cr-ws-tab"
                >
                  <span className="cr-ws-tab-icon">
                    <CheckCircle2 size={13} strokeWidth={1.5} aria-hidden="true" />
                  </span>
                  Test Result
                </button>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {isRunning || isSubmitting ? (
                  <VerdictBadge
                    verdict="PENDING"
                    size="sm"
                    label={isSubmitting ? 'Judging' : 'Running'}
                  />
                ) : (
                  runResult && (
                    <>
                      <VerdictBadge verdict={runResult.verdict} size="sm" />
                      <span
                        className="cr-tabular cr-kbd-desktop-only"
                        style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-secondary)' }}
                      >
                        {runResult.runtimeMs}ms
                      </span>
                    </>
                  )
                )}

                <button
                  type="button"
                  aria-label={isConsoleCollapsed ? 'Expand console drawer' : 'Collapse console drawer'}
                  aria-expanded={!isConsoleCollapsed}
                  onClick={() => setIsConsoleCollapsed(!isConsoleCollapsed)}
                  title={isConsoleCollapsed ? 'Expand console' : 'Collapse console'}
                  className="cr-ws-icon-btn"
                >
                  {isConsoleCollapsed ? <ChevronUp size={15} strokeWidth={1.5} aria-hidden="true" /> : <ChevronDown size={15} strokeWidth={1.5} aria-hidden="true" />}
                </button>
              </div>
            </div>

            {!isConsoleCollapsed && (
              <div
                role="tabpanel"
                aria-labelledby={`ws-console-tab-${consoleTab}`}
                style={{ flex: 1, overflowY: 'auto', padding: '12px 14px' }}
              >
                {consoleTab === 'testcase' ? (
                  <div>
                    {deletedCaseBackup && (
                      <div style={{ marginBottom: '10px' }}>
                        <InlineNotice variant="info" onDismiss={() => setDeletedCaseBackup(null)}>
                          <span>
                            Removed test case.{' '}
                            <button
                              type="button"
                              onClick={handleUndoRemoveCase}
                              className="cr-ws-undo-btn"
                            >
                              Undo
                            </button>
                          </span>
                        </InlineNotice>
                      </div>
                    )}

                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px', flexWrap: 'wrap' }}>
                      {customTestCases.map((tc, idx) => (
                        <div key={tc.id} style={{ display: 'inline-flex', alignItems: 'center', gap: '2px' }}>
                          <button
                            type="button"
                            aria-pressed={activeTestCaseIndex === idx}
                            onClick={() => setActiveTestCaseIndex(idx)}
                            className="cr-ws-case-pill"
                          >
                            <span className="cr-tabular">Case {idx + 1}</span>
                            {tc.matchAnyLine && (
                              <span
                                style={{
                                  fontSize: '11px',
                                  fontFamily: 'var(--font-mono)',
                                  background: 'var(--accent-amber-bg)',
                                  color: 'var(--accent-amber-text)',
                                  padding: '0 4px',
                                  borderRadius: '6px',
                                  fontWeight: 700,
                                }}
                              >
                                ANY
                              </span>
                            )}
                          </button>
                          {customTestCases.length > 1 && (
                            <button
                              type="button"
                              aria-label={`Remove Case ${idx + 1}`}
                              onClick={() => handleRemoveCustomCase(idx)}
                              title={`Remove Case ${idx + 1}`}
                              className="cr-ws-icon-btn"
                              style={{ padding: '2px' }}
                            >
                              <Trash2 size={12} strokeWidth={1.5} aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      ))}

                      <button
                        type="button"
                        onClick={handleAddCustomCase}
                        className="btn-secondary cr-btn-compact"
                        style={{ fontSize: '11.5px' }}
                      >
                        <Plus size={12} strokeWidth={1.5} aria-hidden="true" /> Custom
                      </button>
                    </div>

                    {activeCase && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {problem.problemType === 'linked_list' && (
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px',
                              background: 'var(--bg-secondary)',
                              border: '1px solid var(--border-subtle)',
                              padding: '7px 10px',
                              borderRadius: '8px',
                              flexWrap: 'wrap',
                            }}
                          >
                            <label
                              htmlFor="ws-quick-list"
                              style={{ fontSize: '11px', fontWeight: 700, color: 'var(--accent-amber-text)' }}
                            >
                              Quick List:
                            </label>
                            <input
                              id="ws-quick-list"
                              type="text"
                              aria-label="Linked list values space-separated"
                              placeholder="e.g. 1 2 3 4 5"
                              value={quickListStr}
                              onChange={(e) => setQuickListStr(e.target.value)}
                              style={{ flex: 1, minWidth: '140px', height: '28px', fontSize: '12px', fontFamily: 'var(--font-mono)' }}
                            />
                            <button
                              type="button"
                              className="btn-secondary cr-btn-compact"
                              style={{ fontSize: '11.5px' }}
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
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px',
                              background: 'var(--bg-secondary)',
                              border: '1px solid var(--border-subtle)',
                              padding: '7px 10px',
                              borderRadius: '8px',
                              flexWrap: 'wrap',
                            }}
                          >
                            <label
                              htmlFor="ws-quick-tree-vals"
                              style={{ fontSize: '11px', fontWeight: 700, color: 'var(--accent-blue-text)' }}
                            >
                              Quick Tree:
                            </label>
                            <input
                              id="ws-quick-tree-levels"
                              type="number"
                              aria-label="Tree depth levels"
                              min={0}
                              max={10}
                              value={quickTreeLevels}
                              onChange={(e) => setQuickTreeLevels(Number(e.target.value))}
                              title="Levels (0 for empty)"
                              className="cr-mono cr-tabular"
                              style={{ width: '58px', height: '28px', fontSize: '12px', textAlign: 'center' }}
                            />
                            <input
                              id="ws-quick-tree-vals"
                              type="text"
                              aria-label="Binary tree level-order values"
                              placeholder="level order e.g. 1 null 2 3"
                              value={quickTreeStr}
                              onChange={(e) => setQuickTreeStr(e.target.value)}
                              style={{ flex: 1, minWidth: '140px', height: '28px', fontSize: '12px', fontFamily: 'var(--font-mono)' }}
                            />
                            <button
                              type="button"
                              className="btn-secondary cr-btn-compact"
                              style={{ fontSize: '11.5px' }}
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
                            <label
                              htmlFor="workspace-custom-input"
                              style={{
                                fontSize: '11px',
                                color: 'var(--text-secondary)',
                                fontWeight: 600,
                                letterSpacing: '0.04em',
                                display: 'block',
                                marginBottom: '4px',
                              }}
                            >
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
                              style={{
                                width: '100%',
                                fontFamily: 'var(--font-mono)',
                                fontSize: '12.5px',
                                background: 'var(--bg-code)',
                              }}
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="workspace-custom-expected"
                              style={{
                                fontSize: '11px',
                                color: 'var(--text-secondary)',
                                fontWeight: 600,
                                letterSpacing: '0.04em',
                                display: 'block',
                                marginBottom: '4px',
                              }}
                            >
                              {activeCase.matchAnyLine ? 'ACCEPTED ANSWERS (ANY LINE)' : 'EXPECTED OUTPUT (OPTIONAL)'}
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
                              style={{
                                width: '100%',
                                fontFamily: 'var(--font-mono)',
                                fontSize: '12.5px',
                                background: 'var(--bg-code)',
                              }}
                            />
                          </div>
                        </div>

                        <StructurePreviewBadge problemType={problem.problemType} input={activeCase.input} />
                      </div>
                    )}
                  </div>
                ) : (
                  <div aria-live="polite">
                    {runError && (
                      <div style={{ marginBottom: '12px' }}>
                        <InlineNotice variant="error" onDismiss={() => setRunError(null)}>
                          {runError}
                        </InlineNotice>
                      </div>
                    )}

                    {(isRunning || isSubmitting) && !runResult && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '10px 12px',
                            borderRadius: '8px',
                            background: 'var(--accent-blue-bg)',
                            border: '1px solid var(--accent-blue-border)',
                          }}
                        >
                          <VerdictBadge
                            verdict="PENDING"
                            size="sm"
                            label={isSubmitting ? 'Judging hidden suite...' : 'Executing test cases...'}
                          />
                          <span className="cr-tabular" style={{ fontFamily: 'var(--font-mono)', fontSize: '11.5px', color: 'var(--text-secondary)' }}>
                            {customTestCases.length} case(s)
                          </span>
                        </div>
                        <Skeleton width="42%" height={14} />
                        <Skeleton width="100%" height={48} borderRadius={8} />
                        <Skeleton width="78%" height={48} borderRadius={8} />
                      </div>
                    )}

                    {!isRunning && !isSubmitting && !runResult && !runError && (
                      <EmptyState
                        icon={<TerminalIcon size={18} strokeWidth={1.5} aria-hidden="true" />}
                        title="No test run output yet"
                        description="Run your code against the sample cases (Ctrl+Enter) to inspect stdout, output diffs, and runtime."
                        action={
                          <button type="button" onClick={handleRunCode} className="btn-secondary">
                            <Play size={13} strokeWidth={1.5} color="var(--accent-amber-text)" aria-hidden="true" />
                            Run Sample Tests
                          </button>
                        }
                      />
                    )}

                    {runResult && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', opacity: isRunning || isSubmitting ? 0.55 : 1 }}>
                        {/* Verdict Summary Banner + Military Radio Line */}
                        <div
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '6px',
                            padding: '10px 12px',
                            borderRadius: '8px',
                            background: getVerdictMeta(runResult.verdict).bg,
                            border: `1px solid ${getVerdictMeta(runResult.verdict).border}`,
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                              <VerdictBadge verdict={runResult.verdict} size="md" />
                              <span
                                className="cr-tabular"
                                style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600 }}
                              >
                                {runResult.passedTestCases}/{runResult.totalTestCases} passed
                              </span>
                            </div>
                            <span
                              className="cr-tabular"
                              style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-secondary)' }}
                            >
                              Runtime: <strong style={{ color: 'var(--text-primary)' }}>{runResult.runtimeMs} ms</strong>
                            </span>
                          </div>
                          {(() => {
                            if (campSector && !isContestMode && runResult.verdict !== 'ACCEPTED') {
                              const tacticalAlert = getTacticalAlertLine(runResult.verdict, {
                                seed: `${problem.id}-run-${runResult.runtimeMs}-${runResult.passedTestCases}`,
                                sectorCode: campSector.code,
                                isBoss:
                                  currentCampMissionObj?.missionType === 'boss' ||
                                  currentCampMissionObj?.isBossHidden,
                              });
                              return (
                                <div className="cr-ws-tactical-alert">
                                  <Radio size={12} strokeWidth={1.5} color={getVerdictMeta(runResult.verdict).color} aria-hidden="true" />
                                  <span className="cr-mono cr-ws-tactical-alert-tag" style={{ color: getVerdictMeta(runResult.verdict).color }}>
                                    {tacticalAlert.tag}
                                  </span>
                                  <span aria-hidden="true" style={{ color: 'var(--text-dim)' }}>—</span>
                                  <span>{tacticalAlert.message}</span>
                                </div>
                              );
                            }
                            const comms = getMilitaryVerdictMessage(runResult.verdict, {
                              seed: `${problem.id}-run-${runResult.runtimeMs}-${runResult.passedTestCases}`,
                              hybridOverride: runResult.complexityAnalysis?.hybridOverride,
                            });
                            return (
                              <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <Radio size={12} strokeWidth={1.5} color={getVerdictMeta(runResult.verdict).color} aria-hidden="true" />
                                <span>
                                  <strong style={{ color: 'var(--text-primary)' }}>[{comms.callsign}]</strong> {comms.headline}
                                </span>
                              </div>
                            );
                          })()}
                        </div>

                        {runResult.verdict === 'COMPILE_ERROR' && runResult.errorMessage && (
                          <pre
                            className="cr-ws-code-block"
                            style={{
                              background: getVerdictMeta('COMPILE_ERROR').bg,
                              borderColor: getVerdictMeta('COMPILE_ERROR').border,
                              padding: '10px 12px',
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
                                  type="button"
                                  aria-pressed={activeResultCaseIndex === idx}
                                  onClick={() => setActiveResultCaseIndex(idx)}
                                  className="cr-ws-case-pill"
                                >
                                  {r.passed ? (
                                    <Check size={12} strokeWidth={1.5} color="var(--verdict-ac-text)" aria-hidden="true" />
                                  ) : (
                                    <X size={12} strokeWidth={1.5} color="var(--verdict-wa-text)" aria-hidden="true" />
                                  )}
                                  <span className="cr-tabular">Case {r.index}</span>
                                  <span className="cr-sr-only">{r.passed ? 'Passed' : 'Failed'}</span>
                                </button>
                              ))}
                            </div>

                            {activeResultCase && (
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '12px', flexWrap: 'wrap', gap: '8px' }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <VerdictBadge verdict={activeResultCase.verdict} size="sm" />
                                    {activeResultCase.matchAnyLine && (
                                      <span className="cr-pl-struct-tag">Match-Any-Line</span>
                                    )}
                                  </div>
                                  <span
                                    className="cr-tabular"
                                    style={{ fontFamily: 'var(--font-mono)', fontSize: '11.5px', color: 'var(--text-secondary)' }}
                                  >
                                    {activeResultCase.runtimeMs} ms
                                  </span>
                                </div>

                                <div>
                                  <div style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '4px' }}>
                                    Input
                                  </div>
                                  <pre className="cr-ws-code-block">{activeResultCase.input || '(empty)'}</pre>
                                </div>

                                {activeResultCase.userStdout && (
                                  <div>
                                    <div style={{ fontSize: '11px', color: 'var(--accent-amber-text)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '4px' }}>
                                      Stdout (Your Debug Logs)
                                    </div>
                                    <pre className="cr-ws-code-block" style={{ borderColor: 'var(--accent-amber-border)' }}>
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
                                  <div
                                    className={activeResultCase.expectedOutput ? 'cr-grid-2' : undefined}
                                    style={!activeResultCase.expectedOutput ? { display: 'grid', gridTemplateColumns: '1fr', gap: '10px' } : undefined}
                                  >
                                    <div>
                                      <div style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '4px' }}>
                                        Output
                                      </div>
                                      <pre className="cr-ws-code-block">{activeResultCase.actualOutput || '(empty)'}</pre>
                                    </div>
                                    {activeResultCase.expectedOutput !== undefined && activeResultCase.expectedOutput !== '' && (
                                      <div>
                                        <div style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '4px' }}>
                                          {activeResultCase.matchAnyLine ? 'Accepted Answers (Any Line)' : 'Expected Output'}
                                        </div>
                                        <pre className="cr-ws-code-block" style={{ color: 'var(--verdict-ac-text)' }}>
                                          {activeResultCase.expectedOutput}
                                        </pre>
                                      </div>
                                    )}
                                  </div>
                                )}

                                {(activeResultCase.stderr || activeResultCase.errorMessage) && (
                                  <div>
                                    <div style={{ fontSize: '11px', color: 'var(--verdict-re-text)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '4px' }}>
                                      Stderr / Error
                                    </div>
                                    <pre
                                      className="cr-ws-code-block"
                                      style={{
                                        background: 'var(--verdict-re-bg)',
                                        borderColor: 'var(--verdict-re-border)',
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

      <ProblemListPopover
        problemId={problem.id}
        anchorRef={listBtnRef}
        isOpen={showListMenu}
        onClose={() => setShowListMenu(false)}
        problemLists={problemLists}
        onToggleProblemInList={toggleProblemInList}
        onCreateProblemList={(name) => createProblemList(name)}
      />

      <TacticalVictoryOverlay
        isOpen={Boolean(victoryOverlayState)}
        result={victoryOverlayState?.result ?? null}
        problemTitle={displayProblemTitle}
        campaignNav={campaignNav}
        xpSnapshot={victoryOverlayState?.xpSnapshot ?? null}
        onClose={() => setVictoryOverlayState(null)}
        onViewFullReport={() => {
          const captured = victoryOverlayState?.result ?? null;
          setVictoryOverlayState(null);
          if (captured) setSubmissionResult(captured);
        }}
      />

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

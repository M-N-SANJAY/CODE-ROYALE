import React, { useEffect, useState } from 'react';
import Editor from '@monaco-editor/react';
import {
  ArrowLeft,
  ChevronDown,
  Edit3,
  Eye,
  Play,
  RotateCcw,
  Save,
  Sparkles,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { api } from '../../services/api';
import {
  BoilerplateCode,
  Difficulty,
  ExecutionResult,
  FunctionSignature,
  Language,
  Problem,
  ProblemType,
  TestCase,
} from '../../types';
import { getBattleTier } from '../../utils/battleTiers';
import { getWorkspaceTierStyle } from '../../utils/workspaceSemantics';
import { MarkdownRenderer } from '../MarkdownRenderer';
import { VerdictBadge } from '../VerdictBadge';
import { InlineNotice } from '../ui/InlineNotice';
import { Skeleton } from '../ui/Skeleton';
import {
  FunctionSignatureBuilder,
  getDefaultSignatureForType,
  ProblemStructureSelector,
  TestCaseWorkbench,
} from './ProblemStructureControls';

const DEFAULT_STDIO_TEMPLATES: BoilerplateCode = {
  javascript: `const fs = require('fs');\n\nfunction solve() {\n  const input = fs.readFileSync(0, 'utf8').trim();\n  // Write your solution here\n}\n\nsolve();\n`,
  python: `import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your solution here\n\nif __name__ == "__main__":\n    solve()\n`,
  cpp: `#include <iostream>\n#include <vector>\n#include <string>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    // Write your solution here\n    return 0;\n}\n`,
  java: `import java.io.*;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n        // Write your solution here\n    }\n}\n`,
};

const EMPTY_DRIVER_CODE: Record<Language, string> = {
  javascript: '',
  python: '',
  java: '',
  cpp: '',
};

const LANGUAGE_LABELS: Record<Language, string> = {
  javascript: 'JavaScript',
  python: 'Python 3',
  java: 'Java',
  cpp: 'C++',
};

const COMPLEXITY_PRESETS = ['< O(n^2)', '<= O(n log n)', '<= O(n)', '< O(n)'];

interface ProblemEditorProps {
  initialProblemId?: string | null;
  onCancel: () => void;
  onSaved: (problem: Problem) => void;
}

export const ProblemEditor: React.FC<ProblemEditorProps> = ({
  initialProblemId,
  onCancel,
  onSaved,
}) => {
  const { theme } = useTheme();
  const isEditMode = !!initialProblemId;

  const [loading, setLoading] = useState(isEditMode);
  const [saving, setSaving] = useState(false);
  const [generatingTemplates, setGeneratingTemplates] = useState(false);
  const [error, setError] = useState('');

  const [title, setTitle] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('Medium');
  const [category, setCategory] = useState('Algorithms');
  const [tagsText, setTagsText] = useState('Array, Hash Table');
  const [timeLimitMs, setTimeLimitMs] = useState(2000);
  const [memoryLimitMb, setMemoryLimitMb] = useState(256);
  const [complexityConstraint, setComplexityConstraint] = useState('');
  const [problemRating, setProblemRating] = useState<number>(1000);
  const [autoRatingReason, setAutoRatingReason] = useState('');
  const [autoRatingBusy, setAutoRatingBusy] = useState(false);

  const [problemType, setProblemType] = useState<ProblemType>('function');
  const [functionSignature, setFunctionSignature] = useState<FunctionSignature>(
    getDefaultSignatureForType('function')!
  );

  const [description, setDescription] = useState('');
  const [descPreview, setDescPreview] = useState(false);
  const [inputFormat, setInputFormat] = useState('');
  const [outputFormat, setOutputFormat] = useState('');
  const [constraintsText, setConstraintsText] = useState('1 <= n <= 10^5');
  const [hintsText, setHintsText] = useState('');

  const [boilerplate, setBoilerplate] = useState<BoilerplateCode>({ ...DEFAULT_STDIO_TEMPLATES });
  const [driverCode, setDriverCode] = useState<Record<Language, string>>({ ...EMPTY_DRIVER_CODE });
  const [codeMode, setCodeMode] = useState<'starter' | 'driver'>('starter');
  const [templateVersion, setTemplateVersion] = useState(0);
  const [activeLangTab, setActiveLangTab] = useState<Language>('javascript');

  const [sampleCases, setSampleCases] = useState<TestCase[]>([
    { id: 'stc-1', input: '', expectedOutput: '', isHidden: false, matchAnyLine: false },
  ]);
  const [hiddenCases, setHiddenCases] = useState<TestCase[]>([]);

  // Reference solution verifier
  const [verifyLang, setVerifyLang] = useState<Language>('javascript');
  const [verifyCode, setVerifyCode] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [verifyResult, setVerifyResult] = useState<ExecutionResult | null>(null);

  const regenerateTemplates = async (type: ProblemType, sig: FunctionSignature | null) => {
    setGeneratingTemplates(true);
    try {
      const res = await api.generateProblemTemplates({ problemType: type, functionSignature: sig });
      setBoilerplate(res.boilerplate);
      setTemplateVersion((v) => v + 1);
    } catch {
      // ignore fallback
    } finally {
      setGeneratingTemplates(false);
    }
  };

  useEffect(() => {
    if (!initialProblemId) {
      regenerateTemplates('function', getDefaultSignatureForType('function'));
      return;
    }
    let active = true;
    setLoading(true);
    api
      .getProblem(initialProblemId)
      .then(({ problem: p }) => {
        if (!active) return;
        setTitle(p.title);
        setDifficulty(p.difficulty);
        setCategory(p.category);
        setTagsText(p.tags.join(', '));
        setTimeLimitMs(p.timeLimitMs || 2000);
        setMemoryLimitMb(p.memoryLimitMb || 256);
        setComplexityConstraint(p.complexityConstraint || '');
        setProblemRating(p.problemRating ?? 1000);
        const resolvedType = p.problemType || 'function';
        setProblemType(resolvedType);
        if (resolvedType === 'stdio') {
          setCodeMode('starter');
        }
        if (p.functionSignature) {
          setFunctionSignature(p.functionSignature);
        } else {
          setFunctionSignature(
            getDefaultSignatureForType(resolvedType) || getDefaultSignatureForType('function')!
          );
        }
        setDescription(p.description);
        setInputFormat(p.inputFormat || '');
        setOutputFormat(p.outputFormat || '');
        setConstraintsText(p.constraints.join('\n'));
        setHintsText(p.hints.join('\n'));
        setBoilerplate({
          javascript: p.boilerplate.javascript || DEFAULT_STDIO_TEMPLATES.javascript,
          python: p.boilerplate.python || DEFAULT_STDIO_TEMPLATES.python,
          cpp: p.boilerplate.cpp || DEFAULT_STDIO_TEMPLATES.cpp,
          java: p.boilerplate.java || DEFAULT_STDIO_TEMPLATES.java,
        });
        setDriverCode({
          javascript: p.driverCode?.javascript || '',
          python: p.driverCode?.python || '',
          cpp: p.driverCode?.cpp || '',
          java: p.driverCode?.java || '',
        });
        setTemplateVersion((v) => v + 1);
        setSampleCases(p.sampleTestCases.length > 0 ? p.sampleTestCases : []);
        setHiddenCases(p.hiddenTestCases || []);
      })
      .catch((err) => {
        if (active) setError((err as Error).message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [initialProblemId]);

  const handleProblemTypeChange = async (nextType: ProblemType) => {
    setProblemType(nextType);
    if (nextType === 'stdio') {
      setCodeMode('starter');
    }
    const nextSig = getDefaultSignatureForType(nextType);
    if (nextSig) {
      setFunctionSignature(nextSig);
    }
    if (!isEditMode) {
      if (nextType === 'linked_list') {
        setCategory('Data Structures');
        setTagsText('Linked List');
        setInputFormat(
          'Line 1: integer n (node count, 0 for empty list)\nLine 2: n space-separated node values'
        );
        setSampleCases([
          {
            id: `stc-${Date.now()}`,
            input: '5\n1 2 3 4 5',
            expectedOutput: '[5,4,3,2,1]',
            isHidden: false,
            matchAnyLine: false,
          },
        ]);
      } else if (nextType === 'binary_tree') {
        setCategory('Data Structures');
        setTagsText('Tree, Binary Tree, DFS');
        setInputFormat(
          'Line 1: integer levels (0 for empty tree)\nLine 2: level-order traversal values (use null for missing nodes)'
        );
        setSampleCases([
          {
            id: `stc-${Date.now()}`,
            input: '3\n1 null 2 3',
            expectedOutput: '[1,3,2]',
            isHidden: false,
            matchAnyLine: false,
          },
        ]);
      }
      await regenerateTemplates(nextType, nextSig);
    }
  };

  const handleAutoRate = async () => {
    setAutoRatingBusy(true);
    try {
      const res = await api.autoRateProblem({
        title,
        description,
        tags: tagsText
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        constraints: constraintsText
          .split('\n')
          .map((c) => c.trim())
          .filter(Boolean),
        problemType,
        complexityConstraint: complexityConstraint.trim() || undefined,
      });
      setProblemRating(res.rating);
      setDifficulty(res.difficulty);
      setAutoRatingReason(`${res.battleTier} (${res.rating}) — ${res.reasoning}`);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setAutoRatingBusy(false);
    }
  };

  const buildDriverPayload = (): Partial<Record<Language, string>> | null => {
    if (problemType === 'stdio') return null;
    const entries = (Object.keys(driverCode) as Language[])
      .map((lang) => [lang, driverCode[lang].trim()] as const)
      .filter(([, code]) => code.length > 0);
    if (entries.length === 0) return null;
    return Object.fromEntries(entries) as Partial<Record<Language, string>>;
  };

  const validateDrivers = (): string | null => {
    if (problemType === 'stdio') return null;
    for (const lang of ['javascript', 'python', 'java', 'cpp'] as Language[]) {
      const code = driverCode[lang].trim();
      if (code.length > 0 && !code.includes('{{USER_CODE}}')) {
        return `Custom driver override for ${LANGUAGE_LABELS[lang]} must include the {{USER_CODE}} placeholder.`;
      }
    }
    return null;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!title.trim()) {
      setError('Problem title is required.');
      return;
    }
    if (sampleCases.length === 0 && hiddenCases.length === 0) {
      setError('Please add at least one sample or hidden test case.');
      return;
    }
    const driverErr = validateDrivers();
    if (driverErr) {
      setError(driverErr);
      return;
    }

    setSaving(true);
    try {
      const payload: Partial<Problem> = {
        title: title.trim(),
        difficulty,
        category,
        tags: tagsText
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        timeLimitMs: Number(timeLimitMs) || 2000,
        memoryLimitMb: Number(memoryLimitMb) || 256,
        complexityConstraint: complexityConstraint.trim() || undefined,
        problemRating: Number(problemRating) || 1000,
        battleTier: getBattleTier(problemRating).name,
        problemType,
        functionSignature: problemType === 'stdio' ? null : functionSignature,
        driverCode: buildDriverPayload(),
        description,
        inputFormat,
        outputFormat,
        constraints: constraintsText
          .split('\n')
          .map((c) => c.trim())
          .filter(Boolean),
        hints: hintsText
          .split('\n')
          .map((h) => h.trim())
          .filter(Boolean),
        boilerplate,
        sampleTestCases: sampleCases,
        hiddenTestCases: hiddenCases,
      };

      const res = isEditMode
        ? await api.updateProblem(initialProblemId!, payload)
        : await api.createProblem(payload);

      onSaved(res.problem);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const handleVerifyReference = async () => {
    const allCases = [...sampleCases, ...hiddenCases];
    if (allCases.length === 0) {
      setError('Add test cases before verifying a reference solution.');
      return;
    }
    const driverErr = validateDrivers();
    if (driverErr) {
      setError(driverErr);
      return;
    }

    setVerifying(true);
    setVerifyResult(null);
    setError('');
    try {
      const res = await api.verifyAdminSolution({
        language: verifyLang,
        code: verifyCode || boilerplate[verifyLang],
        testCases: allCases,
        timeLimitMs,
        memoryLimitMb,
        problemType,
        functionSignature: problemType === 'stdio' ? null : functionSignature,
        driverCode: buildDriverPayload(),
      });
      setVerifyResult(res);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setVerifying(false);
    }
  };

  const tierStyle = getWorkspaceTierStyle(problemRating);
  const customDriverCount = (Object.values(driverCode) as string[]).filter(
    (v) => v.trim().length > 0
  ).length;
  const activeEditorValue =
    codeMode === 'driver' && problemType !== 'stdio'
      ? driverCode[activeLangTab]
      : boilerplate[activeLangTab];

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div className="cr-adm-editor-bar">
          <Skeleton width={140} height={34} borderRadius={8} />
          <Skeleton width={160} height={34} borderRadius={8} />
        </div>
        <div className="cr-adm-section">
          <div className="cr-adm-section-head">
            <Skeleton width={210} height={16} />
          </div>
          <div className="cr-adm-section-body">
            <div className="cr-adm-form-grid-3">
              <Skeleton width="100%" height={36} borderRadius={8} />
              <Skeleton width="100%" height={36} borderRadius={8} />
              <Skeleton width="100%" height={36} borderRadius={8} />
            </div>
            <Skeleton width="100%" height={120} borderRadius={8} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Top Action Bar & Section Jump Links */}
      <div className="cr-adm-editor-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <button type="button" onClick={onCancel} className="btn-secondary">
            <ArrowLeft size={14} strokeWidth={1.5} aria-hidden="true" />
            Back to Problems
          </button>

          <nav className="cr-adm-jump-nav" aria-label="Problem editor sections">
            <a href="#prob-sec-metadata" className="cr-adm-jump-link">
              Metadata
            </a>
            <a href="#prob-sec-statement" className="cr-adm-jump-link">
              Statement
            </a>
            <a href="#prob-sec-code" className="cr-adm-jump-link">
              Code &amp; Driver
            </a>
            <a href="#prob-sec-testcases" className="cr-adm-jump-link">
              Test Cases
            </a>
            <a href="#prob-sec-verifier" className="cr-adm-jump-link">
              Verifier
            </a>
          </nav>
        </div>

        <button type="submit" disabled={saving} className="btn-primary">
          <Save size={14} strokeWidth={1.5} aria-hidden="true" />
          {saving ? 'Saving...' : isEditMode ? 'Save Problem Changes' : 'Publish Problem'}
        </button>
      </div>

      {error && (
        <InlineNotice variant="error" onDismiss={() => setError('')}>
          {error}
        </InlineNotice>
      )}

      {/* Problem Metadata, Structure & Limits */}
      <section id="prob-sec-metadata" className="cr-adm-section">
        <div className="cr-adm-section-head">
          <div>
            <h2 className="cr-adm-section-title">Problem Metadata, Structure &amp; Limits</h2>
            <p className="cr-adm-section-subtitle">
              Configure execution harness, resource bounds, complexity threshold, and rating tier.
            </p>
          </div>
          <span className={`cr-pl-tier ${tierStyle.toneClass}`}>
            <span
              className="cr-pl-tier-dot"
              style={{ background: tierStyle.dotColor }}
              aria-hidden="true"
            />
            <span>{tierStyle.label}</span>
            <span className="cr-pl-tier-rating cr-tabular">{tierStyle.rating}</span>
          </span>
        </div>

        <div className="cr-adm-section-body">
          <ProblemStructureSelector value={problemType} onChange={handleProblemTypeChange} />

          <div className="cr-adm-form-grid-title">
            <div className="cr-adm-field">
              <label htmlFor="prob-title" className="cr-adm-label">
                Problem Title *
              </label>
              <input
                id="prob-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Maximum Subarray Sum"
                style={{ width: '100%' }}
                required
              />
            </div>

            <div className="cr-adm-field">
              <label htmlFor="prob-difficulty" className="cr-adm-label">
                Difficulty
              </label>
              <select
                id="prob-difficulty"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as Difficulty)}
                style={{ width: '100%' }}
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>

            <div className="cr-adm-field">
              <label htmlFor="prob-category" className="cr-adm-label">
                Category
              </label>
              <select
                id="prob-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                style={{ width: '100%' }}
              >
                <option value="Algorithms">Algorithms</option>
                <option value="Data Structures">Data Structures</option>
                <option value="Dynamic Programming">Dynamic Programming</option>
                <option value="Graphs">Graphs</option>
                <option value="Math">Math</option>
              </select>
            </div>
          </div>

          <div className="cr-adm-form-grid-3">
            <div className="cr-adm-field">
              <label htmlFor="prob-tags" className="cr-adm-label">
                Tags (comma-separated)
              </label>
              <input
                id="prob-tags"
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="Array, Hash Table, Two Pointers"
                style={{ width: '100%' }}
              />
            </div>

            <div className="cr-adm-field">
              <label htmlFor="prob-time-limit" className="cr-adm-label">
                Time Limit (ms)
              </label>
              <input
                id="prob-time-limit"
                type="number"
                min={250}
                max={15000}
                step={250}
                value={timeLimitMs}
                onChange={(e) => setTimeLimitMs(Number(e.target.value))}
                className="cr-mono cr-tabular"
                style={{ width: '100%' }}
              />
            </div>

            <div className="cr-adm-field">
              <label htmlFor="prob-memory-limit" className="cr-adm-label">
                Memory Limit (MB)
              </label>
              <input
                id="prob-memory-limit"
                type="number"
                min={32}
                max={2048}
                step={32}
                value={memoryLimitMb}
                onChange={(e) => setMemoryLimitMb(Number(e.target.value))}
                className="cr-mono cr-tabular"
                style={{ width: '100%' }}
              />
            </div>
          </div>

          <div className="cr-adm-divider-row cr-adm-form-grid-2">
            <div className="cr-adm-field">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                <label htmlFor="prob-complexity" className="cr-adm-label">
                  Complexity Threshold (Hybrid Judge)
                </label>
                {complexityConstraint && (
                  <button
                    type="button"
                    onClick={() => setComplexityConstraint('')}
                    className="btn-ghost"
                    style={{ padding: '2px 8px', fontSize: '11px', minHeight: '24px' }}
                  >
                    Clear
                  </button>
                )}
              </div>
              <input
                id="prob-complexity"
                type="text"
                value={complexityConstraint}
                onChange={(e) => setComplexityConstraint(e.target.value)}
                placeholder="e.g. <= O(n log n) or < O(n^2)"
                className="cr-mono"
                style={{ width: '100%', fontSize: '12.5px' }}
              />
              <div className="cr-adm-preset-row">
                {COMPLEXITY_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setComplexityConstraint(preset)}
                    className={`cr-adm-preset-chip${
                      complexityConstraint.trim() === preset ? ' is-active' : ''
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <div className="cr-adm-field">
              <label htmlFor="prob-rating" className="cr-adm-label">
                Battle Royale Rating ({getBattleTier(problemRating).label})
              </label>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                <input
                  id="prob-rating"
                  type="number"
                  min={800}
                  max={3500}
                  step={50}
                  value={problemRating}
                  onChange={(e) => setProblemRating(Number(e.target.value))}
                  className="cr-mono cr-tabular"
                  style={{ width: '110px', fontWeight: 700 }}
                />
                <button
                  type="button"
                  onClick={handleAutoRate}
                  disabled={autoRatingBusy}
                  className="btn-secondary"
                  style={{
                    fontSize: '12px',
                    padding: '6px 11px',
                    borderColor: 'var(--accent-amber-border)',
                  }}
                >
                  <Sparkles size={13} strokeWidth={1.5} color="var(--accent-amber-text)" aria-hidden="true" />
                  {autoRatingBusy ? 'Rating...' : 'Auto-Rate'}
                </button>
              </div>
              {autoRatingReason ? (
                <div className="cr-adm-help cr-tabular">{autoRatingReason}</div>
              ) : (
                <div className="cr-adm-help cr-tabular">
                  Range 800 (Recruit) to 3500 (Mythic). Auto-Rate infers tier from statement &amp; constraints.
                </div>
              )}
            </div>
          </div>

          <FunctionSignatureBuilder
            problemType={problemType}
            signature={functionSignature}
            onChange={setFunctionSignature}
            onGenerateTemplates={() => regenerateTemplates(problemType, functionSignature)}
            generating={generatingTemplates}
          />
        </div>
      </section>

      {/* Problem Statement & Specification */}
      <section id="prob-sec-statement" className="cr-adm-section">
        <div className="cr-adm-section-head">
          <div>
            <h2 className="cr-adm-section-title">Problem Statement &amp; Specification</h2>
            <p className="cr-adm-section-subtitle">
              Author Markdown narrative, argument/return formats, constraints, and optional hints.
            </p>
          </div>

          <div className="cr-adm-seg" role="group" aria-label="Statement editor mode">
            <button
              type="button"
              aria-pressed={!descPreview}
              onClick={() => setDescPreview(false)}
              className="cr-adm-seg-btn"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}
            >
              <Edit3 size={12} strokeWidth={1.5} aria-hidden="true" />
              Write Markdown
            </button>
            <button
              type="button"
              aria-pressed={descPreview}
              onClick={() => setDescPreview(true)}
              className="cr-adm-seg-btn"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}
            >
              <Eye size={12} strokeWidth={1.5} aria-hidden="true" />
              Preview
            </button>
          </div>
        </div>

        <div className="cr-adm-section-body">
          <div className="cr-adm-field">
            <label htmlFor="prob-description" className="cr-adm-label">
              Statement Markdown
            </label>
            {descPreview ? (
              <div
                style={{
                  background: 'var(--bg-code)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '8px',
                  padding: '14px 16px',
                  minHeight: '148px',
                }}
              >
                <MarkdownRenderer content={description || '*No problem statement entered yet.*'} />
              </div>
            ) : (
              <textarea
                id="prob-description"
                rows={6}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Write the problem statement in Markdown (no topic or algorithm spoilers)..."
                style={{ width: '100%' }}
              />
            )}
          </div>

          <div className="cr-adm-form-grid-2">
            <div className="cr-adm-field">
              <label htmlFor="prob-input-format" className="cr-adm-label">
                Input Format
              </label>
              <textarea
                id="prob-input-format"
                rows={3}
                value={inputFormat}
                onChange={(e) => setInputFormat(e.target.value)}
                placeholder="Describe arguments or stdin lines..."
                style={{ width: '100%', fontSize: '12.5px' }}
              />
            </div>

            <div className="cr-adm-field">
              <label htmlFor="prob-output-format" className="cr-adm-label">
                Output Format
              </label>
              <textarea
                id="prob-output-format"
                rows={3}
                value={outputFormat}
                onChange={(e) => setOutputFormat(e.target.value)}
                placeholder="Describe return value or stdout format..."
                style={{ width: '100%', fontSize: '12.5px' }}
              />
            </div>
          </div>

          <div className="cr-adm-form-grid-2">
            <div className="cr-adm-field">
              <label htmlFor="prob-constraints" className="cr-adm-label">
                Constraints (one per line)
              </label>
              <textarea
                id="prob-constraints"
                rows={3}
                value={constraintsText}
                onChange={(e) => setConstraintsText(e.target.value)}
                className="cr-mono"
                style={{ width: '100%', fontSize: '12.5px' }}
              />
            </div>

            <div className="cr-adm-field">
              <label htmlFor="prob-hints" className="cr-adm-label">
                Hints (one per line)
              </label>
              <textarea
                id="prob-hints"
                rows={3}
                value={hintsText}
                onChange={(e) => setHintsText(e.target.value)}
                placeholder="Keep algorithmic hints strictly here rather than in the statement..."
                style={{ width: '100%', fontSize: '12.5px' }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Starter & Driver Code */}
      <section id="prob-sec-code" className="cr-adm-section">
        <div className="cr-adm-section-head">
          <div>
            <h2 className="cr-adm-section-title">Starter &amp; Driver Code</h2>
            <p className="cr-adm-section-subtitle">
              Edit contestant starter templates and optional per-language hidden I/O driver overrides.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            {customDriverCount > 0 && (
              <span className="cr-adm-badge is-amber cr-mono cr-tabular">
                <span className="cr-adm-dot" aria-hidden="true" />
                {customDriverCount} custom driver{customDriverCount > 1 ? 's' : ''}
              </span>
            )}

            {problemType !== 'stdio' && (
              <div className="cr-adm-seg" role="group" aria-label="Code layer">
                <button
                  type="button"
                  aria-pressed={codeMode === 'starter'}
                  onClick={() => setCodeMode('starter')}
                  className="cr-adm-seg-btn"
                >
                  Starter Code
                </button>
                <button
                  type="button"
                  aria-pressed={codeMode === 'driver'}
                  onClick={() => setCodeMode('driver')}
                  className="cr-adm-seg-btn"
                >
                  Driver Override
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="cr-adm-section-body">
          <div className="cr-adm-code-toolbar">
            <div className="cr-adm-tabs" role="tablist" aria-label="Programming language">
              {(['javascript', 'python', 'java', 'cpp'] as Language[]).map((lang) => {
                const hasCustomDriver = driverCode[lang].trim().length > 0;
                return (
                  <button
                    key={lang}
                    type="button"
                    role="tab"
                    id={`prob-lang-tab-${lang}`}
                    aria-controls="prob-lang-panel"
                    aria-selected={activeLangTab === lang}
                    onClick={() => setActiveLangTab(lang)}
                    className="cr-adm-tab"
                  >
                    <span>{LANGUAGE_LABELS[lang]}</span>
                    {hasCustomDriver && (
                      <span
                        className="cr-adm-lang-dot"
                        title="Custom driver override configured"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {codeMode === 'driver' && problemType !== 'stdio' ? (
              <button
                type="button"
                disabled={!driverCode[activeLangTab].trim()}
                onClick={() => {
                  setDriverCode((prev) => ({ ...prev, [activeLangTab]: '' }));
                  setTemplateVersion((v) => v + 1);
                }}
                className="btn-secondary"
                style={{ fontSize: '12px', padding: '5px 11px' }}
              >
                <RotateCcw size={12} strokeWidth={1.5} aria-hidden="true" />
                Clear {LANGUAGE_LABELS[activeLangTab]} Override
              </button>
            ) : (
              <button
                type="button"
                disabled={generatingTemplates}
                onClick={() =>
                  regenerateTemplates(
                    problemType,
                    problemType === 'stdio' ? null : functionSignature
                  )
                }
                className="btn-secondary"
                style={{ fontSize: '12px', padding: '5px 11px' }}
              >
                <RotateCcw size={12} strokeWidth={1.5} aria-hidden="true" />
                {generatingTemplates ? 'Regenerating...' : 'Regenerate All Starters'}
              </button>
            )}
          </div>

          {codeMode === 'driver' && problemType !== 'stdio' && (
            <div className="cr-adm-help">
              Leave empty to use the auto-generated hidden I/O harness for{' '}
              <strong>{LANGUAGE_LABELS[activeLangTab]}</strong>. Custom drivers must include{' '}
              <code>{'{{USER_CODE}}'}</code> and may wrap return output in{' '}
              <code>__CR_RESULT_START__</code> / <code>__CR_RESULT_END__</code>.
            </div>
          )}

          <div
            id="prob-lang-panel"
            role="tabpanel"
            aria-labelledby={`prob-lang-tab-${activeLangTab}`}
            className="cr-adm-monaco-wrap"
          >
            <Editor
              key={`${codeMode}-${activeLangTab}-${templateVersion}`}
              height="100%"
              language={activeLangTab}
              defaultValue={activeEditorValue}
              theme={theme === 'dark' ? 'vs-dark' : 'vs'}
              onChange={(val) => {
                const next = val ?? '';
                if (codeMode === 'driver' && problemType !== 'stdio') {
                  setDriverCode((prev) => ({ ...prev, [activeLangTab]: next }));
                } else {
                  setBoilerplate((prev) => ({ ...prev, [activeLangTab]: next }));
                }
              }}
              options={{
                fontSize: 13,
                minimap: { enabled: false },
                scrollBeyondLastLine: false,
                automaticLayout: true,
                autoIndent: 'advanced',
                fontFamily: "'JetBrains Mono', Consolas, monospace",
              }}
            />
          </div>
        </div>
      </section>

      {/* Sample & Hidden Test Cases Workbench */}
      <TestCaseWorkbench
        id="prob-sec-testcases"
        problemType={problemType}
        sampleCases={sampleCases}
        hiddenCases={hiddenCases}
        onSampleChange={setSampleCases}
        onHiddenChange={setHiddenCases}
      />

      {/* Reference Solution Verifier */}
      <details id="prob-sec-verifier" className="cr-adm-section">
        <summary
          className="cr-adm-section-head"
          style={{ cursor: 'pointer', listStyle: 'none' }}
        >
          <div>
            <span className="cr-adm-section-title">
              Verify Reference Solution (Optional)
            </span>
            <p className="cr-adm-section-subtitle">
              Dry-run a solution against all{' '}
              <span className="cr-mono cr-tabular">
                {sampleCases.length + hiddenCases.length}
              </span>{' '}
              sample and hidden test cases before publishing.
            </p>
          </div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <span className="cr-adm-badge is-neutral cr-mono cr-tabular">
              {sampleCases.length + hiddenCases.length} cases
            </span>
            <ChevronDown size={14} strokeWidth={1.5} style={{ color: 'var(--text-secondary)' }} aria-hidden="true" />
          </div>
        </summary>

        <div className="cr-adm-section-body">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
              flexWrap: 'wrap',
            }}
          >
            <select
              aria-label="Reference solution language"
              value={verifyLang}
              onChange={(e) => setVerifyLang(e.target.value as Language)}
              className="cr-adm-select"
            >
              <option value="javascript">JavaScript (Node.js)</option>
              <option value="python">Python 3</option>
              <option value="java">Java (JDK 21)</option>
              <option value="cpp">C++ 17</option>
            </select>

            <button
              type="button"
              onClick={handleVerifyReference}
              disabled={verifying}
              className="btn-success cr-tabular"
            >
              <Play size={14} strokeWidth={1.5} aria-hidden="true" />
              {verifying
                ? 'Verifying...'
                : `Run Against ${sampleCases.length + hiddenCases.length} Cases`}
            </button>
          </div>

          <textarea
            rows={7}
            aria-label="Reference solution code"
            value={verifyCode}
            onChange={(e) => setVerifyCode(e.target.value)}
            placeholder={
              problemType === 'stdio'
                ? 'Paste your complete reference solution here (stdin -> stdout)...'
                : 'Paste your function / Solution class here (defaults to Starter Code if left empty)...'
            }
            className="cr-mono"
            style={{ width: '100%', fontSize: '12.5px' }}
          />

          {verifyResult && (
            <div
              style={{
                background: 'var(--bg-primary)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '8px',
                padding: '12px 14px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                  flexWrap: 'wrap',
                }}
              >
                <VerdictBadge verdict={verifyResult.verdict} />
                <div
                  className="cr-mono cr-tabular"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    fontSize: '12px',
                    color: 'var(--text-secondary)',
                    flexWrap: 'wrap',
                  }}
                >
                  <span>
                    {verifyResult.passedTestCases}/{verifyResult.totalTestCases} passed
                  </span>
                  <span>{verifyResult.runtimeMs} ms</span>
                  <span>{verifyResult.memoryMb} MB</span>
                  {verifyResult.complexityAnalysis && (
                    <span>
                      {verifyResult.complexityAnalysis.timeComplexity} /{' '}
                      {verifyResult.complexityAnalysis.spaceComplexity}
                    </span>
                  )}
                </div>
              </div>
              {verifyResult.errorMessage && (
                <pre
                  className="cr-mono"
                  style={{
                    fontSize: '12px',
                    color: 'var(--verdict-wa)',
                    whiteSpace: 'pre-wrap',
                    margin: 0,
                  }}
                >
                  {verifyResult.errorMessage}
                </pre>
              )}
            </div>
          )}
        </div>
      </details>

      {/* Bottom Action Footer */}
      <div className="cr-adm-action-foot">
        <div
          className="cr-mono cr-tabular"
          style={{ fontSize: '12px', color: 'var(--text-secondary)' }}
        >
          {problemType.replace('_', ' ').toUpperCase()} · {sampleCases.length} sample /{' '}
          {hiddenCases.length} hidden cases · {tierStyle.label} ({tierStyle.rating})
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <button type="button" onClick={onCancel} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={saving} className="btn-primary">
            <Save size={14} strokeWidth={1.5} aria-hidden="true" />
            {saving ? 'Saving...' : isEditMode ? 'Save Problem Changes' : 'Publish Problem'}
          </button>
        </div>
      </div>
    </form>
  );
};

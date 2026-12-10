import React, { useEffect, useState } from 'react';
import Editor from '@monaco-editor/react';
import {
  Save,
  Eye,
  Edit3,
  Play,
  ArrowLeft,
  AlertCircle,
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
import { MarkdownRenderer } from '../MarkdownRenderer';
import { VerdictBadge } from '../VerdictBadge';
import {
  FunctionSignatureBuilder,
  getDefaultSignatureForType,
  ProblemStructureSelector,
  TestCaseSection,
} from './ProblemStructureControls';

const DEFAULT_STDIO_TEMPLATES: BoilerplateCode = {
  javascript: `const fs = require('fs');\n\nfunction solve() {\n  const input = fs.readFileSync(0, 'utf8').trim();\n  // Write your solution here\n}\n\nsolve();\n`,
  python: `import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your solution here\n\nif __name__ == "__main__":\n    solve()\n`,
  cpp: `#include <iostream>\n#include <vector>\n#include <string>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    // Write your solution here\n    return 0;\n}\n`,
  java: `import java.io.*;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n        // Write your solution here\n    }\n}\n`,
};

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
    setLoading(true);
    api
      .getProblem(initialProblemId)
      .then(({ problem: p }) => {
        setTitle(p.title);
        setDifficulty(p.difficulty);
        setCategory(p.category);
        setTagsText(p.tags.join(', '));
        setTimeLimitMs(p.timeLimitMs || 2000);
        setMemoryLimitMb(p.memoryLimitMb || 256);
        setComplexityConstraint(p.complexityConstraint || '');
        setProblemRating(p.problemRating ?? 1000);
        setProblemType(p.problemType || 'function');
        if (p.functionSignature) {
          setFunctionSignature(p.functionSignature);
        } else {
          setFunctionSignature(getDefaultSignatureForType(p.problemType || 'function') || getDefaultSignatureForType('function')!);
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
        setTemplateVersion((v) => v + 1);
        setSampleCases(p.sampleTestCases.length > 0 ? p.sampleTestCases : []);
        setHiddenCases(p.hiddenTestCases || []);
      })
      .catch((err) => setError((err as Error).message))
      .finally(() => setLoading(false));
  }, [initialProblemId]);

  const handleProblemTypeChange = async (nextType: ProblemType) => {
    setProblemType(nextType);
    const nextSig = getDefaultSignatureForType(nextType);
    if (nextSig) {
      setFunctionSignature(nextSig);
    }
    if (!isEditMode) {
      if (nextType === 'linked_list') {
        setCategory('Data Structures');
        setTagsText('Linked List');
        setInputFormat('Line 1: integer n (node count, 0 for empty list)\nLine 2: n space-separated node values');
        setSampleCases([{ id: `stc-${Date.now()}`, input: '5\n1 2 3 4 5', expectedOutput: '[5,4,3,2,1]', isHidden: false, matchAnyLine: false }]);
      } else if (nextType === 'binary_tree') {
        setCategory('Data Structures');
        setTagsText('Tree, Binary Tree, DFS');
        setInputFormat('Line 1: integer levels (0 for empty tree)\nLine 2: level-order traversal values (use null for missing nodes)');
        setSampleCases([{ id: `stc-${Date.now()}`, input: '3\n1 null 2 3', expectedOutput: '[1,3,2]', isHidden: false, matchAnyLine: false }]);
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
        tags: tagsText.split(',').map((t) => t.trim()).filter(Boolean),
        constraints: constraintsText.split('\n').map((c) => c.trim()).filter(Boolean),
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

    setSaving(true);
    try {
      const payload: Partial<Problem> = {
        title: title.trim(),
        difficulty,
        category,
        tags: tagsText.split(',').map((t) => t.trim()).filter(Boolean),
        timeLimitMs: Number(timeLimitMs) || 2000,
        memoryLimitMb: Number(memoryLimitMb) || 256,
        complexityConstraint: complexityConstraint.trim() || undefined,
        problemRating: Number(problemRating) || 1000,
        battleTier: getBattleTier(problemRating).name,
        problemType,
        functionSignature: problemType === 'stdio' ? null : functionSignature,
        description,
        inputFormat,
        outputFormat,
        constraints: constraintsText.split('\n').map((c) => c.trim()).filter(Boolean),
        hints: hintsText.split('\n').map((h) => h.trim()).filter(Boolean),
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
      });
      setVerifyResult(res);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setVerifying(false);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
        Loading problem details &amp; hidden test suite...
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <button type="button" onClick={onCancel} className="btn-secondary">
          <ArrowLeft size={15} /> Back to Problems
        </button>

        <button type="submit" disabled={saving} className="btn-primary" style={{ padding: '10px 22px' }}>
          <Save size={15} />
          {saving ? 'Saving...' : isEditMode ? 'Save Problem Changes' : 'Publish Problem'}
        </button>
      </div>

      {error && (
        <div
          style={{
            background: 'var(--verdict-wa-bg)',
            border: '1px solid var(--verdict-wa-border)',
            color: 'var(--verdict-wa)',
            padding: '10px 14px',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '13px',
          }}
        >
          <AlertCircle size={16} />
          {error}
        </div>
      )}

      {/* 1. Metadata & Limits */}
      <div
        style={{
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border-subtle)',
          borderRadius: '12px',
          padding: '20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px',
        }}
      >
        <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>
          1. Problem Metadata, Structure &amp; Execution Limits
        </h3>

        <ProblemStructureSelector value={problemType} onChange={handleProblemTypeChange} />

        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '14px' }}>
          <div>
            <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
              PROBLEM TITLE *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. 53. Maximum Subarray Sum"
              style={{ width: '100%' }}
              required
            />
          </div>

          <div>
            <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
              DIFFICULTY
            </label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as Difficulty)}
              style={{ width: '100%' }}
            >
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>

          <div>
            <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
              CATEGORY
            </label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} style={{ width: '100%' }}>
              <option value="Algorithms">Algorithms</option>
              <option value="Data Structures">Data Structures</option>
              <option value="Dynamic Programming">Dynamic Programming</option>
              <option value="Graphs">Graphs</option>
              <option value="Math">Math</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '14px' }}>
          <div>
            <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
              TAGS (comma-separated)
            </label>
            <input
              type="text"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              style={{ width: '100%' }}
            />
          </div>

          <div>
            <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
              TIME LIMIT (ms)
            </label>
            <input
              type="number"
              min={250}
              max={15000}
              step={250}
              value={timeLimitMs}
              onChange={(e) => setTimeLimitMs(Number(e.target.value))}
              style={{ width: '100%' }}
            />
          </div>

          <div>
            <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
              MEMORY LIMIT (MB)
            </label>
            <input
              type="number"
              min={32}
              max={2048}
              step={32}
              value={memoryLimitMb}
              onChange={(e) => setMemoryLimitMb(Number(e.target.value))}
              style={{ width: '100%' }}
            />
          </div>
        </div>

        {/* Hybrid Complexity Constraint & Intelligent Battle Rating */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: '14px', background: 'var(--bg-tertiary)', padding: '14px', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
          <div>
            <label style={{ fontSize: '11px', color: 'var(--accent-purple)', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
              COMPLEXITY THRESHOLD (OPTIONAL HYBRID JUDGE RULE)
            </label>
            <input
              type="text"
              value={complexityConstraint}
              onChange={(e) => setComplexityConstraint(e.target.value)}
              placeholder='e.g. lesser than O(n^2) or <= O(n log n)'
              style={{ width: '100%', fontFamily: 'var(--font-mono)', fontSize: '12.5px' }}
            />
            <div style={{ display: 'flex', gap: '6px', marginTop: '6px', flexWrap: 'wrap' }}>
              {['< O(n^2)', '<= O(n log n)', '<= O(n)', '< O(n)'].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setComplexityConstraint(preset)}
                  className="btn-secondary"
                  style={{ padding: '2px 7px', fontSize: '10.5px', fontFamily: 'var(--font-mono)' }}
                >
                  {preset}
                </button>
              ))}
              {complexityConstraint && (
                <button
                  type="button"
                  onClick={() => setComplexityConstraint('')}
                  style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', fontSize: '10.5px', cursor: 'pointer' }}
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          <div>
            <label style={{ fontSize: '11px', color: 'var(--accent-amber)', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
              BATTLE ROYALE PROBLEM RATING ({getBattleTier(problemRating).label})
            </label>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <input
                type="number"
                min={800}
                max={3500}
                step={50}
                value={problemRating}
                onChange={(e) => setProblemRating(Number(e.target.value))}
                style={{ width: '110px', fontWeight: 800, fontFamily: 'var(--font-mono)' }}
              />
              <button
                type="button"
                onClick={handleAutoRate}
                disabled={autoRatingBusy}
                className="btn-secondary"
                style={{ fontSize: '11.5px', padding: '6px 10px', borderColor: 'var(--accent-amber-border)', color: 'var(--accent-amber)' }}
              >
                <Sparkles size={13} />
                {autoRatingBusy ? 'Rating...' : 'Auto-Rate'}
              </button>
            </div>
            {autoRatingReason && (
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '5px' }}>{autoRatingReason}</div>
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

      {/* 2. Statement, I/O Format, Constraints */}
      <div
        style={{
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border-subtle)',
          borderRadius: '12px',
          padding: '20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>
            2. Problem Statement &amp; Specification
          </h3>
          <button
            type="button"
            onClick={() => setDescPreview(!descPreview)}
            className="btn-secondary"
            style={{ fontSize: '12px', padding: '5px 10px' }}
          >
            {descPreview ? <Edit3 size={13} /> : <Eye size={13} />}
            {descPreview ? 'Edit Markdown' : 'Preview Markdown'}
          </button>
        </div>

        {descPreview ? (
          <div
            style={{
              background: 'var(--bg-tertiary)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '8px',
              padding: '16px',
              minHeight: '140px',
            }}
          >
            <MarkdownRenderer content={description || '*No description yet.*'} />
          </div>
        ) : (
          <textarea
            rows={6}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Write the problem statement in Markdown..."
            style={{ width: '100%', fontFamily: 'var(--font-sans)' }}
          />
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
          <div>
            <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
              INPUT FORMAT
            </label>
            <textarea
              rows={3}
              value={inputFormat}
              onChange={(e) => setInputFormat(e.target.value)}
              placeholder="Describe arguments or input format..."
              style={{ width: '100%', fontSize: '13px' }}
            />
          </div>

          <div>
            <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
              OUTPUT FORMAT
            </label>
            <textarea
              rows={3}
              value={outputFormat}
              onChange={(e) => setOutputFormat(e.target.value)}
              placeholder="Describe return value or stdout format..."
              style={{ width: '100%', fontSize: '13px' }}
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
          <div>
            <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
              CONSTRAINTS (one per line)
            </label>
            <textarea
              rows={3}
              value={constraintsText}
              onChange={(e) => setConstraintsText(e.target.value)}
              style={{ width: '100%', fontFamily: 'var(--font-mono)', fontSize: '12.5px' }}
            />
          </div>

          <div>
            <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
              HINTS (one per line)
            </label>
            <textarea
              rows={3}
              value={hintsText}
              onChange={(e) => setHintsText(e.target.value)}
              style={{ width: '100%', fontSize: '13px' }}
            />
          </div>
        </div>
      </div>

      {/* 3. Starter Code Templates */}
      <div
        style={{
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border-subtle)',
          borderRadius: '12px',
          padding: '20px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>
            3. Starter Code Templates (Shown to Contestants)
          </h3>

          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {(['javascript', 'python', 'java', 'cpp'] as Language[]).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setActiveLangTab(lang)}
                style={{
                  background: activeLangTab === lang ? 'var(--accent-amber-bg)' : 'var(--bg-tertiary)',
                  color: activeLangTab === lang ? 'var(--accent-amber)' : 'var(--text-secondary)',
                  border: activeLangTab === lang ? '1px solid var(--accent-amber-border)' : '1px solid var(--border-subtle)',
                  padding: '5px 12px',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '12px',
                  fontWeight: 700,
                }}
              >
                {lang === 'javascript' ? 'JavaScript' : lang === 'python' ? 'Python 3' : lang === 'java' ? 'Java' : 'C++'}
              </button>
            ))}

            <button
              type="button"
              onClick={() => regenerateTemplates(problemType, problemType === 'stdio' ? null : functionSignature)}
              className="btn-secondary"
              style={{ fontSize: '11.5px', padding: '4px 10px' }}
            >
              Regenerate All
            </button>
          </div>
        </div>

        <div style={{ height: '220px', border: '1px solid var(--border-subtle)', borderRadius: '8px', overflow: 'hidden' }}>
          <Editor
            key={`${activeLangTab}-${templateVersion}`}
            height="100%"
            language={activeLangTab}
            defaultValue={boilerplate[activeLangTab]}
            theme={theme === 'dark' ? 'vs-dark' : 'vs'}
            onChange={(val) => setBoilerplate((prev) => ({ ...prev, [activeLangTab]: val ?? '' }))}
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

      {/* 4. Test Cases: Sample & Hidden */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
        <TestCaseSection
          title="4A. Sample Test Cases"
          subtitle="Visible to users in the problem workspace & Run Code."
          isHidden={false}
          problemType={problemType}
          cases={sampleCases}
          onChange={setSampleCases}
        />

        <TestCaseSection
          title="4B. Hidden Test Cases"
          subtitle="Used exclusively on Submit grading. Never exposed to contestants."
          isHidden={true}
          problemType={problemType}
          cases={hiddenCases}
          onChange={setHiddenCases}
        />
      </div>

      {/* 5. Reference Solution Tester */}
      <details
        style={{
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border-subtle)',
          borderRadius: '12px',
          padding: '16px 20px',
        }}
      >
        <summary style={{ fontWeight: 700, fontSize: '14.5px', color: 'var(--text-primary)', cursor: 'pointer' }}>
          5. Verify Reference Solution Against All Sample &amp; Hidden Cases (Optional)
        </summary>
        <div style={{ marginTop: '14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <select
              value={verifyLang}
              onChange={(e) => setVerifyLang(e.target.value as Language)}
              style={{ height: '32px', fontSize: '12.5px', fontWeight: 600 }}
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
              className="btn-success"
            >
              <Play size={14} />
              {verifying ? 'Verifying...' : `Run Against ${sampleCases.length + hiddenCases.length} Cases`}
            </button>
          </div>

          <textarea
            rows={7}
            value={verifyCode}
            onChange={(e) => setVerifyCode(e.target.value)}
            placeholder={
              problemType === 'stdio'
                ? 'Paste your complete reference solution here (stdin -> stdout)...'
                : 'Paste your function / Solution class here to verify all test cases...'
            }
            style={{ width: '100%', fontFamily: 'var(--font-mono)', fontSize: '12.5px' }}
          />

          {verifyResult && (
            <div
              style={{
                background: 'var(--bg-tertiary)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '8px',
                padding: '12px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <VerdictBadge verdict={verifyResult.verdict} />
                <span style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                  {verifyResult.passedTestCases}/{verifyResult.totalTestCases} passed • {verifyResult.runtimeMs} ms
                </span>
              </div>
              {verifyResult.errorMessage && (
                <pre style={{ fontSize: '12px', fontFamily: 'var(--font-mono)', color: 'var(--verdict-wa)', whiteSpace: 'pre-wrap' }}>
                  {verifyResult.errorMessage}
                </pre>
              )}
            </div>
          )}
        </div>
      </details>
    </form>
  );
};

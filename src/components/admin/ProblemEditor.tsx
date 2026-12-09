import React, { useEffect, useState } from 'react';
import Editor from '@monaco-editor/react';
import {
  Save,
  Plus,
  Trash2,
  Upload,
  FileArchive,
  Eye,
  Edit3,
  Play,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  Lock,
  Unlock,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { api } from '../../services/api';
import { BoilerplateCode, Difficulty, Language, Problem, TestCase, ExecutionResult } from '../../types';
import { MarkdownRenderer } from '../MarkdownRenderer';
import { VerdictBadge } from '../VerdictBadge';

const DEFAULT_TEMPLATES: BoilerplateCode = {
  javascript: `const fs = require('fs');\n\nfunction solve() {\n  const input = fs.readFileSync(0, 'utf8').trim();\n  // Write your solution here\n}\n\nsolve();\n`,
  python: `import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your solution here\n\nif __name__ == "__main__":\n    solve()\n`,
  cpp: `#include <iostream>\n#include <vector>\n#include <string>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    // Write your solution here\n    return 0;\n}\n`,
  java: `import java.io.*;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n        // Write your solution here\n    }\n}\n`,
};

interface TestCaseManagerProps {
  title: string;
  subtitle: string;
  isHidden: boolean;
  cases: TestCase[];
  onChange: (next: TestCase[]) => void;
}

const TestCaseSection: React.FC<TestCaseManagerProps> = ({
  title,
  subtitle,
  isHidden,
  cases,
  onChange,
}) => {
  const [mode, setMode] = useState<'manual' | 'upload'>('manual');
  const [uploading, setUploading] = useState(false);
  const [uploadWarnings, setUploadWarnings] = useState<string[]>([]);
  const [uploadNotice, setUploadNotice] = useState<string>('');
  const [replaceOnUpload, setReplaceOnUpload] = useState(false);

  const handleFilesSelected = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setUploading(true);
    setUploadWarnings([]);
    setUploadNotice('');
    try {
      const files = Array.from(fileList);
      const res = await api.parseTestCaseFiles(files);
      setUploadWarnings(res.warnings);
      if (res.testCases.length === 0) {
        setUploadNotice('No valid paired test cases were found in the uploaded files.');
        return;
      }
      const mapped: TestCase[] = res.testCases.map((tc, idx) => ({
        id: `${isHidden ? 'htc' : 'stc'}-${Date.now()}-${idx}`,
        input: tc.input,
        expectedOutput: tc.expectedOutput,
        isHidden,
      }));
      onChange(replaceOnUpload ? mapped : [...cases, ...mapped]);
      setUploadNotice(`Imported ${mapped.length} test case(s) successfully.`);
      setMode('manual');
    } catch (err) {
      setUploadWarnings([(err as Error).message]);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div
      style={{
        background: 'var(--bg-secondary)',
        border: '1px solid var(--border-subtle)',
        borderRadius: '12px',
        padding: '18px',
        display: 'flex',
        flexDirection: 'column',
        gap: '14px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {isHidden ? <Lock size={15} color="var(--accent-purple)" /> : <Unlock size={15} color="var(--accent-amber)" />}
            <h4 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)' }}>
              {title} ({cases.length})
            </h4>
          </div>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>{subtitle}</p>
        </div>

        {/* Dual Mode Switcher */}
        <div
          style={{
            display: 'inline-flex',
            background: 'var(--bg-tertiary)',
            padding: '3px',
            borderRadius: '8px',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <button
            type="button"
            onClick={() => setMode('manual')}
            style={{
              background: mode === 'manual' ? 'var(--bg-secondary)' : 'transparent',
              color: mode === 'manual' ? 'var(--text-primary)' : 'var(--text-secondary)',
              border: 'none',
              padding: '5px 10px',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '12px',
              fontWeight: 600,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
            }}
          >
            <Edit3 size={12} /> Manual Input
          </button>
          <button
            type="button"
            onClick={() => setMode('upload')}
            style={{
              background: mode === 'upload' ? 'var(--bg-secondary)' : 'transparent',
              color: mode === 'upload' ? 'var(--text-primary)' : 'var(--text-secondary)',
              border: 'none',
              padding: '5px 10px',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '12px',
              fontWeight: 600,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
            }}
          >
            <Upload size={12} /> Upload Files / ZIP
          </button>
        </div>
      </div>

      {uploadNotice && (
        <div
          style={{
            background: 'var(--verdict-ac-bg)',
            border: '1px solid var(--verdict-ac-border)',
            color: 'var(--verdict-ac)',
            padding: '8px 12px',
            borderRadius: '8px',
            fontSize: '12px',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
          }}
        >
          <CheckCircle2 size={14} /> {uploadNotice}
        </div>
      )}

      {uploadWarnings.length > 0 && (
        <div
          style={{
            background: 'var(--verdict-tle-bg)',
            border: '1px solid var(--verdict-tle-border)',
            color: 'var(--text-primary)',
            padding: '10px 12px',
            borderRadius: '8px',
            fontSize: '12px',
          }}
        >
          <div style={{ fontWeight: 700, marginBottom: '4px', color: 'var(--verdict-tle)' }}>Upload Notes:</div>
          {uploadWarnings.map((w, i) => (
            <div key={i}>• {w}</div>
          ))}
        </div>
      )}

      {mode === 'upload' ? (
        <div
          style={{
            border: '2px dashed var(--border-medium)',
            borderRadius: '10px',
            padding: '24px',
            textAlign: 'center',
            background: 'var(--bg-tertiary)',
          }}
        >
          <FileArchive size={28} color="var(--accent-amber)" style={{ margin: '0 auto 10px' }} />
          <div style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text-primary)', marginBottom: '4px' }}>
            Upload Paired Test Case Files or ZIP Archive
          </div>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '12px' }}>
            Supports <code>.in</code>/<code>.out</code>, <code>input01.txt</code>/<code>output01.txt</code>, or a <code>.zip</code> containing <code>input/</code> and <code>output/</code> folders.
          </p>

          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '14px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={replaceOnUpload}
              onChange={(e) => setReplaceOnUpload(e.target.checked)}
              style={{ width: '14px', height: '14px' }}
            />
            Replace existing cases instead of appending
          </label>
          <br />
          <label className="btn-primary" style={{ cursor: 'pointer', display: 'inline-flex' }}>
            <Upload size={14} />
            {uploading ? 'Parsing Files...' : 'Choose Files or .ZIP'}
            <input
              type="file"
              multiple
              accept=".zip,.in,.out,.txt,.ans"
              onChange={(e) => handleFilesSelected(e.target.files)}
              style={{ display: 'none' }}
              disabled={uploading}
            />
          </label>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {cases.map((tc, idx) => (
            <div
              key={tc.id}
              style={{
                background: 'var(--bg-tertiary)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '10px',
                padding: '12px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)' }}>
                  {isHidden ? `Hidden Case #${idx + 1}` : `Sample Case #${idx + 1}`}
                </span>
                <button
                  type="button"
                  onClick={() => onChange(cases.filter((_, i) => i !== idx))}
                  style={{ background: 'transparent', border: 'none', color: 'var(--verdict-wa)', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '11.5px' }}
                >
                  <Trash2 size={13} /> Remove
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '10.5px', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '3px' }}>
                    INPUT (stdin)
                  </label>
                  <textarea
                    rows={3}
                    value={tc.input}
                    onChange={(e) =>
                      onChange(cases.map((c, i) => (i === idx ? { ...c, input: e.target.value } : c)))
                    }
                    placeholder="e.g. 4 9&#10;2 7 11 15"
                    style={{ width: '100%', fontFamily: 'var(--font-mono)', fontSize: '12px' }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '10.5px', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '3px' }}>
                    EXPECTED OUTPUT (stdout)
                  </label>
                  <textarea
                    rows={3}
                    value={tc.expectedOutput}
                    onChange={(e) =>
                      onChange(cases.map((c, i) => (i === idx ? { ...c, expectedOutput: e.target.value } : c)))
                    }
                    placeholder="e.g. 0 1"
                    style={{ width: '100%', fontFamily: 'var(--font-mono)', fontSize: '12px' }}
                  />
                </div>
              </div>

              {!isHidden && (
                <div style={{ marginTop: '8px' }}>
                  <input
                    type="text"
                    value={tc.explanation || ''}
                    onChange={(e) =>
                      onChange(cases.map((c, i) => (i === idx ? { ...c, explanation: e.target.value } : c)))
                    }
                    placeholder="Optional explanation shown in Example block..."
                    style={{ width: '100%', fontSize: '12px' }}
                  />
                </div>
              )}
            </div>
          ))}

          <button
            type="button"
            onClick={() =>
              onChange([
                ...cases,
                {
                  id: `${isHidden ? 'htc' : 'stc'}-${Date.now()}`,
                  input: '',
                  expectedOutput: '',
                  isHidden,
                },
              ])
            }
            className="btn-secondary"
            style={{ alignSelf: 'flex-start', fontSize: '12px' }}
          >
            <Plus size={14} /> Add {isHidden ? 'Hidden' : 'Sample'} Test Case
          </button>
        </div>
      )}
    </div>
  );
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
  const [error, setError] = useState('');

  const [title, setTitle] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('Medium');
  const [category, setCategory] = useState('Algorithms');
  const [tagsText, setTagsText] = useState('Array, Hash Table');
  const [timeLimitMs, setTimeLimitMs] = useState(2000);
  const [memoryLimitMb, setMemoryLimitMb] = useState(256);

  const [description, setDescription] = useState('');
  const [descPreview, setDescPreview] = useState(false);
  const [inputFormat, setInputFormat] = useState('');
  const [outputFormat, setOutputFormat] = useState('');
  const [constraintsText, setConstraintsText] = useState('1 <= n <= 10^5');
  const [hintsText, setHintsText] = useState('');

  const [boilerplate, setBoilerplate] = useState<BoilerplateCode>({ ...DEFAULT_TEMPLATES });
  const [activeLangTab, setActiveLangTab] = useState<Language>('javascript');

  const [sampleCases, setSampleCases] = useState<TestCase[]>([
    { id: 'stc-1', input: '', expectedOutput: '', isHidden: false },
  ]);
  const [hiddenCases, setHiddenCases] = useState<TestCase[]>([]);

  // Reference solution verifier
  const [verifyLang, setVerifyLang] = useState<Language>('javascript');
  const [verifyCode, setVerifyCode] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [verifyResult, setVerifyResult] = useState<ExecutionResult | null>(null);

  useEffect(() => {
    if (!initialProblemId) return;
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
        setDescription(p.description);
        setInputFormat(p.inputFormat || '');
        setOutputFormat(p.outputFormat || '');
        setConstraintsText(p.constraints.join('\n'));
        setHintsText(p.hints.join('\n'));
        setBoilerplate({
          javascript: p.boilerplate.javascript || DEFAULT_TEMPLATES.javascript,
          python: p.boilerplate.python || DEFAULT_TEMPLATES.python,
          cpp: p.boilerplate.cpp || DEFAULT_TEMPLATES.cpp,
          java: p.boilerplate.java || DEFAULT_TEMPLATES.java,
        });
        setSampleCases(p.sampleTestCases.length > 0 ? p.sampleTestCases : []);
        setHiddenCases(p.hiddenTestCases || []);
      })
      .catch((err) => setError((err as Error).message))
      .finally(() => setLoading(false));
  }, [initialProblemId]);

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

      {/* Metadata & Limits */}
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
          1. Problem Metadata &amp; Execution Limits
        </h3>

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
      </div>

      {/* Statement, I/O Format, Constraints */}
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
              INPUT FORMAT (stdin)
            </label>
            <textarea
              rows={3}
              value={inputFormat}
              onChange={(e) => setInputFormat(e.target.value)}
              placeholder="First line contains n..."
              style={{ width: '100%', fontSize: '13px' }}
            />
          </div>

          <div>
            <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
              OUTPUT FORMAT (stdout)
            </label>
            <textarea
              rows={3}
              value={outputFormat}
              onChange={(e) => setOutputFormat(e.target.value)}
              placeholder="Print a single integer..."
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

      {/* Starter Code Templates */}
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
            3. Starter Code Templates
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
              onClick={() =>
                setBoilerplate((prev) => ({
                  ...prev,
                  [activeLangTab]: DEFAULT_TEMPLATES[activeLangTab],
                }))
              }
              className="btn-secondary"
              style={{ fontSize: '11.5px', padding: '4px 10px' }}
            >
              Reset Default Template
            </button>
          </div>
        </div>

        <div style={{ height: '220px', border: '1px solid var(--border-subtle)', borderRadius: '8px', overflow: 'hidden' }}>
          <Editor
            height="100%"
            language={activeLangTab}
            value={boilerplate[activeLangTab]}
            theme={theme === 'dark' ? 'vs-dark' : 'vs'}
            onChange={(val) => setBoilerplate((prev) => ({ ...prev, [activeLangTab]: val ?? '' }))}
            options={{
              fontSize: 13,
              minimap: { enabled: false },
              scrollBeyondLastLine: false,
              automaticLayout: true,
              fontFamily: "'JetBrains Mono', Consolas, monospace",
            }}
          />
        </div>
      </div>

      {/* Test Cases: Sample & Hidden */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
        <TestCaseSection
          title="4A. Sample Test Cases"
          subtitle="Visible to users in the problem workspace & Run Code."
          isHidden={false}
          cases={sampleCases}
          onChange={setSampleCases}
        />

        <TestCaseSection
          title="4B. Hidden Test Cases"
          subtitle="Used exclusively on Submit grading. Never exposed to contestants."
          isHidden={true}
          cases={hiddenCases}
          onChange={setHiddenCases}
        />
      </div>

      {/* Reference Solution Tester */}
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
            placeholder="Paste your complete reference solution here (stdin -> stdout) to validate all test cases..."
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

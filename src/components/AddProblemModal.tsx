import React, { useState } from 'react';
import { X, Plus, Trash2, Save, Code, Upload } from 'lucide-react';
import { useCodeRoyale } from '../context/CodeRoyaleContext';
import { api } from '../services/api';
import { Difficulty, TestCase, Problem } from '../types';

interface AddProblemModalProps {
  isOpen: boolean;
  onClose: () => void;
  contestId?: string;
  onProblemCreated?: (newProb: Problem) => void;
}

export const AddProblemModal: React.FC<AddProblemModalProps> = ({
  isOpen,
  onClose,
  contestId,
  onProblemCreated,
}) => {
  const { addProblem, addProblemToContest } = useCodeRoyale();

  const [title, setTitle] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('Medium');
  const [category, setCategory] = useState('Algorithms');
  const [tags, setTags] = useState('Array, Hash Table');
  const [timeLimitMs, setTimeLimitMs] = useState(2000);
  const [memoryLimitMb, setMemoryLimitMb] = useState(256);
  const [description, setDescription] = useState('');
  const [inputFormat, setInputFormat] = useState('Line 1: integer n\nLine 2: n space-separated integers');
  const [outputFormat, setOutputFormat] = useState('Print the answer to stdout');
  const [constraints, setConstraints] = useState('1 <= n <= 10^5');
  const [contestPoints, setContestPoints] = useState(5);
  const [saving, setSaving] = useState(false);

  const [sampleCases, setSampleCases] = useState<TestCase[]>([
    { id: 'stc-1', input: '3\n1 2 3', expectedOutput: '6', explanation: '1 + 2 + 3 = 6' },
  ]);

  const [hiddenCases, setHiddenCases] = useState<TestCase[]>([
    { id: 'htc-1', input: '2\n10 20', expectedOutput: '30', isHidden: true },
  ]);

  if (!isOpen) return null;

  const handleUploadCases = async (files: FileList | null, target: 'sample' | 'hidden') => {
    if (!files || files.length === 0) return;
    try {
      const res = await api.parseTestCaseFiles(Array.from(files));
      const mapped: TestCase[] = res.testCases.map((tc, i) => ({
        id: `${target === 'hidden' ? 'htc' : 'stc'}-${Date.now()}-${i}`,
        input: tc.input,
        expectedOutput: tc.expectedOutput,
        isHidden: target === 'hidden',
      }));
      if (target === 'sample') setSampleCases((prev) => [...prev, ...mapped]);
      else setHiddenCases((prev) => [...prev, ...mapped]);
    } catch (err) {
      alert((err as Error).message);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      const cleanTitle = title.trim();
      const problemData: Partial<Problem> = {
        title: cleanTitle,
        difficulty,
        category,
        tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
        timeLimitMs,
        memoryLimitMb,
        description: description || 'Write an efficient algorithm to solve this problem.',
        inputFormat,
        outputFormat,
        constraints: constraints.split('\n').map((c) => c.trim()).filter(Boolean),
        hints: ['Consider optimizing time complexity.'],
        boilerplate: {
          javascript: `const fs = require('fs');\nfunction solve() {\n  const input = fs.readFileSync(0, 'utf8').trim();\n  // Write your solution here\n}\nsolve();\n`,
          python: `import sys\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your solution here\nif __name__ == "__main__":\n    solve()\n`,
          cpp: `#include <iostream>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    return 0;\n}\n`,
          java: `import java.io.*;\nimport java.util.*;\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n    }\n}\n`,
        },
        sampleTestCases: sampleCases,
        hiddenTestCases: hiddenCases,
      };

      const newProb = contestId
        ? await addProblemToContest(contestId, problemData, contestPoints)
        : await addProblem(problemData);

      if (onProblemCreated) onProblemCreated(newProb);
      onClose();
    } catch (err) {
      alert((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0, 0, 0, 0.78)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 2500,
        padding: '20px',
      }}
    >
      <div
        style={{
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border-medium)',
          borderRadius: '16px',
          width: '100%',
          maxWidth: '820px',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: 'var(--shadow-lg)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            padding: '16px 22px',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'var(--bg-tertiary)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Code size={18} color="var(--accent-amber)" />
            <h3 style={{ fontSize: '17px', fontWeight: 800, color: 'var(--text-primary)' }}>
              {contestId ? 'Create & Attach Problem to Contest' : 'Quick Create Problem'}
            </h3>
          </div>

          <button
            onClick={onClose}
            style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ flex: 1, overflowY: 'auto', padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
                PROBLEM TITLE *
              </label>
              <input
                type="text"
                placeholder="e.g. 53. Maximum Subarray Sum"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                style={{ width: '100%' }}
                required
              />
            </div>

            <div>
              <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
                DIFFICULTY
              </label>
              <select value={difficulty} onChange={(e) => setDifficulty(e.target.value as Difficulty)} style={{ width: '100%' }}>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>

            {contestId ? (
              <div>
                <label style={{ fontSize: '11px', color: 'var(--accent-amber)', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
                  CONTEST POINTS
                </label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={contestPoints}
                  onChange={(e) => setContestPoints(Number(e.target.value))}
                  style={{ width: '100%', fontWeight: 700 }}
                />
              </div>
            ) : (
              <div>
                <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
                  CATEGORY
                </label>
                <select value={category} onChange={(e) => setCategory(e.target.value)} style={{ width: '100%' }}>
                  <option value="Algorithms">Algorithms</option>
                  <option value="Data Structures">Data Structures</option>
                  <option value="Dynamic Programming">Dynamic Programming</option>
                  <option value="Math">Math</option>
                </select>
              </div>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
                TAGS
              </label>
              <input type="text" value={tags} onChange={(e) => setTags(e.target.value)} style={{ width: '100%' }} />
            </div>
            <div>
              <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
                TIME LIMIT (ms)
              </label>
              <input type="number" min={250} max={15000} value={timeLimitMs} onChange={(e) => setTimeLimitMs(Number(e.target.value))} style={{ width: '100%' }} />
            </div>
            <div>
              <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
                MEMORY LIMIT (MB)
              </label>
              <input type="number" min={32} max={2048} value={memoryLimitMb} onChange={(e) => setMemoryLimitMb(Number(e.target.value))} style={{ width: '100%' }} />
            </div>
          </div>

          <div>
            <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
              DESCRIPTION (Markdown) *
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Problem statement..."
              style={{ width: '100%' }}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
                INPUT FORMAT
              </label>
              <textarea rows={2} value={inputFormat} onChange={(e) => setInputFormat(e.target.value)} style={{ width: '100%', fontSize: '12.5px' }} />
            </div>
            <div>
              <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
                OUTPUT FORMAT
              </label>
              <textarea rows={2} value={outputFormat} onChange={(e) => setOutputFormat(e.target.value)} style={{ width: '100%', fontSize: '12.5px' }} />
            </div>
          </div>

          <div>
            <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
              CONSTRAINTS (one per line)
            </label>
            <textarea rows={2} value={constraints} onChange={(e) => setConstraints(e.target.value)} style={{ width: '100%', fontFamily: 'var(--font-mono)', fontSize: '12px' }} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            {/* Sample cases */}
            <div style={{ background: 'var(--bg-tertiary)', padding: '12px', borderRadius: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', gap: '6px' }}>
                <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--accent-amber)' }}>SAMPLE CASES</span>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <label className="btn-secondary" style={{ fontSize: '11px', padding: '2px 7px', cursor: 'pointer' }}>
                    <Upload size={11} /> Upload
                    <input type="file" multiple accept=".zip,.in,.out,.txt,.ans" onChange={(e) => handleUploadCases(e.target.files, 'sample')} style={{ display: 'none' }} />
                  </label>
                  <button
                    type="button"
                    onClick={() => setSampleCases((prev) => [...prev, { id: `stc-${Date.now()}`, input: '', expectedOutput: '' }])}
                    className="btn-secondary"
                    style={{ fontSize: '11px', padding: '2px 7px' }}
                  >
                    <Plus size={11} /> Add
                  </button>
                </div>
              </div>
              {sampleCases.map((sc, idx) => (
                <div key={sc.id} style={{ background: 'var(--bg-secondary)', padding: '8px', borderRadius: '6px', marginBottom: '6px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px' }}>
                    <span>Case {idx + 1}</span>
                    {sampleCases.length > 1 && (
                      <Trash2 size={12} color="var(--verdict-wa)" style={{ cursor: 'pointer' }} onClick={() => setSampleCases((p) => p.filter((c) => c.id !== sc.id))} />
                    )}
                  </div>
                  <textarea
                    rows={2}
                    placeholder="stdin"
                    value={sc.input}
                    onChange={(e) => setSampleCases((p) => p.map((c) => (c.id === sc.id ? { ...c, input: e.target.value } : c)))}
                    style={{ width: '100%', marginBottom: '4px', fontSize: '12px', fontFamily: 'var(--font-mono)' }}
                  />
                  <textarea
                    rows={1}
                    placeholder="expected stdout"
                    value={sc.expectedOutput}
                    onChange={(e) => setSampleCases((p) => p.map((c) => (c.id === sc.id ? { ...c, expectedOutput: e.target.value } : c)))}
                    style={{ width: '100%', fontSize: '12px', fontFamily: 'var(--font-mono)' }}
                  />
                </div>
              ))}
            </div>

            {/* Hidden cases */}
            <div style={{ background: 'var(--bg-tertiary)', padding: '12px', borderRadius: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', gap: '6px' }}>
                <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--accent-purple)' }}>HIDDEN CASES</span>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <label className="btn-secondary" style={{ fontSize: '11px', padding: '2px 7px', cursor: 'pointer' }}>
                    <Upload size={11} /> Upload
                    <input type="file" multiple accept=".zip,.in,.out,.txt,.ans" onChange={(e) => handleUploadCases(e.target.files, 'hidden')} style={{ display: 'none' }} />
                  </label>
                  <button
                    type="button"
                    onClick={() => setHiddenCases((prev) => [...prev, { id: `htc-${Date.now()}`, input: '', expectedOutput: '', isHidden: true }])}
                    className="btn-secondary"
                    style={{ fontSize: '11px', padding: '2px 7px' }}
                  >
                    <Plus size={11} /> Add
                  </button>
                </div>
              </div>
              {hiddenCases.map((hc, idx) => (
                <div key={hc.id} style={{ background: 'var(--bg-secondary)', padding: '8px', borderRadius: '6px', marginBottom: '6px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px' }}>
                    <span>Hidden {idx + 1}</span>
                    {hiddenCases.length > 1 && (
                      <Trash2 size={12} color="var(--verdict-wa)" style={{ cursor: 'pointer' }} onClick={() => setHiddenCases((p) => p.filter((c) => c.id !== hc.id))} />
                    )}
                  </div>
                  <textarea
                    rows={2}
                    placeholder="stdin"
                    value={hc.input}
                    onChange={(e) => setHiddenCases((p) => p.map((c) => (c.id === hc.id ? { ...c, input: e.target.value } : c)))}
                    style={{ width: '100%', marginBottom: '4px', fontSize: '12px', fontFamily: 'var(--font-mono)' }}
                  />
                  <textarea
                    rows={1}
                    placeholder="expected stdout"
                    value={hc.expectedOutput}
                    onChange={(e) => setHiddenCases((p) => p.map((c) => (c.id === hc.id ? { ...c, expectedOutput: e.target.value } : c)))}
                    style={{ width: '100%', fontSize: '12px', fontFamily: 'var(--font-mono)' }}
                  />
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', paddingTop: '6px' }}>
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">
              <Save size={15} /> {saving ? 'Saving...' : contestId ? 'Create & Attach' : 'Publish Problem'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { X, Save, Code, Sparkles } from 'lucide-react';
import { useCodeRoyale } from '../context/CodeRoyaleContext';
import { api } from '../services/api';
import { Difficulty, FunctionSignature, Problem, ProblemType, TestCase } from '../types';
import { getBattleTier } from '../utils/battleTiers';
import { InlineNotice } from './ui/InlineNotice';
import {
  FunctionSignatureBuilder,
  getDefaultSignatureForType,
  ProblemStructureSelector,
  TestCaseSection,
} from './admin/ProblemStructureControls';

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
  const [complexityConstraint, setComplexityConstraint] = useState('');
  const [problemRating, setProblemRating] = useState<number>(1000);
  const [autoRatingBusy, setAutoRatingBusy] = useState(false);
  const [problemType, setProblemType] = useState<ProblemType>('function');
  const [functionSignature, setFunctionSignature] = useState<FunctionSignature>(
    getDefaultSignatureForType('function')!
  );
  const [description, setDescription] = useState('');
  const [inputFormat, setInputFormat] = useState('');
  const [outputFormat, setOutputFormat] = useState('');
  const [constraints, setConstraints] = useState('1 <= n <= 10^5');
  const [contestPoints, setContestPoints] = useState(100);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [sampleCases, setSampleCases] = useState<TestCase[]>([
    { id: 'stc-1', input: '1 2 3', expectedOutput: '6', explanation: 'Sum is 6', matchAnyLine: false },
  ]);

  const [hiddenCases, setHiddenCases] = useState<TestCase[]>([
    { id: 'htc-1', input: '10 20', expectedOutput: '30', isHidden: true, matchAnyLine: false },
  ]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleTypeChange = (nextType: ProblemType) => {
    setProblemType(nextType);
    const sig = getDefaultSignatureForType(nextType);
    if (sig) setFunctionSignature(sig);
    if (nextType === 'linked_list') {
      setCategory('Data Structures');
      setTags('Linked List');
      setSampleCases([{ id: `stc-${Date.now()}`, input: '5\n1 2 3 4 5', expectedOutput: '[5,4,3,2,1]', matchAnyLine: false }]);
      setHiddenCases([{ id: `htc-${Date.now()}`, input: '0', expectedOutput: '[]', isHidden: true, matchAnyLine: false }]);
    } else if (nextType === 'binary_tree') {
      setCategory('Data Structures');
      setTags('Tree, Binary Tree');
      setSampleCases([{ id: `stc-${Date.now()}`, input: '3\n1 null 2 3', expectedOutput: '[1,3,2]', matchAnyLine: false }]);
      setHiddenCases([{ id: `htc-${Date.now()}`, input: '0', expectedOutput: '[]', isHidden: true, matchAnyLine: false }]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    setFormError(null);
    try {
      const tplRes = await api
        .generateProblemTemplates({
          problemType,
          functionSignature: problemType === 'stdio' ? null : functionSignature,
        })
        .catch(() => null);

      const problemData: Partial<Problem> = {
        title: title.trim(),
        difficulty,
        category,
        tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
        timeLimitMs,
        memoryLimitMb,
        complexityConstraint: complexityConstraint.trim() || undefined,
        problemRating,
        battleTier: getBattleTier(problemRating).name,
        problemType,
        functionSignature: problemType === 'stdio' ? null : functionSignature,
        description: description || 'Complete the required function to solve this problem.',
        inputFormat,
        outputFormat,
        constraints: constraints.split('\n').map((c) => c.trim()).filter(Boolean),
        hints: [],
        boilerplate: tplRes?.boilerplate,
        sampleTestCases: sampleCases,
        hiddenTestCases: hiddenCases,
      };

      const newProb = contestId
        ? await addProblemToContest(contestId, problemData, contestPoints)
        : await addProblem(problemData);

      if (onProblemCreated) onProblemCreated(newProb);
      onClose();
    } catch (err) {
      setFormError((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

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
        zIndex: 2500,
        padding: '16px',
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={contestId ? 'Create and attach custom problem to contest' : 'Create custom problem'}
        className="cr-modal-panel"
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border-medium)',
          borderRadius: '12px',
          width: '100%',
          maxWidth: '940px',
          maxHeight: '92vh',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: 'var(--shadow-lg)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            padding: '14px 20px',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            background: 'var(--bg-tertiary)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
            <Code size={18} color="var(--accent-amber)" style={{ flexShrink: 0 }} />
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
              {contestId ? 'Create & Attach Custom Problem to Contest' : 'Create Custom Problem'}
            </h3>
          </div>

          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', padding: '4px' }}
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ flex: 1, overflowY: 'auto', padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {formError && (
            <InlineNotice variant="error" onDismiss={() => setFormError(null)}>
              <strong>Could not save problem:</strong> {formError}
            </InlineNotice>
          )}
          <ProblemStructureSelector value={problemType} onChange={handleTypeChange} />

          <div className="cr-grid-bento">
            <div>
              <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
                PROBLEM TITLE *
              </label>
              <input
                type="text"
                placeholder="e.g. Prime Finder or Reverse Linked List"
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
                  max={1000}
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

          <FunctionSignatureBuilder
            problemType={problemType}
            signature={functionSignature}
            onChange={setFunctionSignature}
            onGenerateTemplates={() => {}}
          />

          <div className="cr-grid-bento">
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

          <div className="cr-grid-2" style={{ background: 'var(--bg-tertiary)', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
            <div>
              <label style={{ fontSize: '10.5px', color: 'var(--accent-purple)', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
                COMPLEXITY THRESHOLD (OPTIONAL)
              </label>
              <input
                type="text"
                placeholder="e.g. lesser than O(n^2)"
                value={complexityConstraint}
                onChange={(e) => setComplexityConstraint(e.target.value)}
                style={{ width: '100%', fontFamily: 'var(--font-mono)', fontSize: '12px' }}
              />
            </div>
            <div>
              <label style={{ fontSize: '10.5px', color: 'var(--accent-amber)', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
                BATTLE RATING ({getBattleTier(problemRating).label})
              </label>
              <div style={{ display: 'flex', gap: '6px' }}>
                <input
                  type="number"
                  min={800}
                  max={3500}
                  step={50}
                  value={problemRating}
                  onChange={(e) => setProblemRating(Number(e.target.value))}
                  style={{ width: '90px', fontWeight: 700, fontFamily: 'var(--font-mono)' }}
                />
                <button
                  type="button"
                  disabled={autoRatingBusy}
                  className="btn-secondary"
                  style={{ fontSize: '11.5px', padding: '4px 9px' }}
                  onClick={async () => {
                    setAutoRatingBusy(true);
                    try {
                      const r = await api.autoRateProblem({
                        title,
                        description,
                        tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
                        constraints: constraints.split('\n').filter(Boolean),
                        problemType,
                        complexityConstraint: complexityConstraint.trim() || undefined,
                      });
                      setProblemRating(r.rating);
                      setDifficulty(r.difficulty);
                    } finally {
                      setAutoRatingBusy(false);
                    }
                  }}
                >
                  <Sparkles size={12} /> {autoRatingBusy ? '...' : 'Auto-Rate'}
                </button>
              </div>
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
              placeholder="Describe the task, constraints, and expected return value..."
              style={{ width: '100%' }}
              required
            />
          </div>

          <div className="cr-grid-2">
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

          <div className="cr-grid-2">
            <TestCaseSection
              title="Sample Test Cases"
              subtitle="Shown in examples & Run Code."
              isHidden={false}
              problemType={problemType}
              cases={sampleCases}
              onChange={setSampleCases}
            />
            <TestCaseSection
              title="Hidden Test Cases"
              subtitle="Used during Submit grading."
              isHidden={true}
              problemType={problemType}
              cases={hiddenCases}
              onChange={setHiddenCases}
            />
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

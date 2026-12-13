import React, { useRef, useState } from 'react';
import { Save, Sparkles, X } from 'lucide-react';
import { useCodeRoyale } from '../context/CodeRoyaleContext';
import { api } from '../services/api';
import { Difficulty, FunctionSignature, Problem, ProblemType, TestCase } from '../types';
import { getBattleTier } from '../utils/battleTiers';
import {
  FunctionSignatureBuilder,
  getDefaultSignatureForType,
  ProblemStructureSelector,
  TestCaseWorkbench,
} from './admin/ProblemStructureControls';
import { InlineNotice } from './ui/InlineNotice';
import { useDialogFocusTrap } from './warfare/warfareUtils';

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
  const modalRef = useRef<HTMLDivElement | null>(null);
  const titleInputRef = useRef<HTMLInputElement | null>(null);

  useDialogFocusTrap(isOpen, modalRef, onClose, titleInputRef);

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
    {
      id: 'stc-1',
      input: '1 2 3',
      expectedOutput: '6',
      explanation: 'Sum is 6',
      matchAnyLine: false,
    },
  ]);

  const [hiddenCases, setHiddenCases] = useState<TestCase[]>([
    {
      id: 'htc-1',
      input: '10 20',
      expectedOutput: '30',
      isHidden: true,
      matchAnyLine: false,
    },
  ]);

  if (!isOpen) return null;

  const handleTypeChange = (nextType: ProblemType) => {
    setProblemType(nextType);
    const sig = getDefaultSignatureForType(nextType);
    if (sig) setFunctionSignature(sig);
    if (nextType === 'linked_list') {
      setCategory('Data Structures');
      setTags('Linked List');
      setSampleCases([
        {
          id: `stc-${Date.now()}`,
          input: '5\n1 2 3 4 5',
          expectedOutput: '[5,4,3,2,1]',
          matchAnyLine: false,
        },
      ]);
      setHiddenCases([
        {
          id: `htc-${Date.now()}`,
          input: '0',
          expectedOutput: '[]',
          isHidden: true,
          matchAnyLine: false,
        },
      ]);
    } else if (nextType === 'binary_tree') {
      setCategory('Data Structures');
      setTags('Tree, Binary Tree');
      setSampleCases([
        {
          id: `stc-${Date.now()}`,
          input: '3\n1 null 2 3',
          expectedOutput: '[1,3,2]',
          matchAnyLine: false,
        },
      ]);
      setHiddenCases([
        {
          id: `htc-${Date.now()}`,
          input: '0',
          expectedOutput: '[]',
          isHidden: true,
          matchAnyLine: false,
        },
      ]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError('Please enter a problem title.');
      return;
    }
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
        tags: tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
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
        constraints: constraints
          .split('\n')
          .map((c) => c.trim())
          .filter(Boolean),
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
    <div className="cr-rk-modal-overlay" onClick={onClose}>
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-prob-modal-title"
        tabIndex={-1}
        className="cr-rk-modal"
        style={{ maxWidth: '940px', maxHeight: '92vh' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="cr-rk-modal-head">
          <div>
            <h2
              id="add-prob-modal-title"
              style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}
            >
              {contestId ? 'Create & Attach Custom Problem' : 'Create Custom Problem'}
            </h2>
            <p style={{ margin: '2px 0 0', fontSize: '12px', color: 'var(--text-secondary)' }}>
              Configure structure, limits, statement, and sample/hidden test cases.
            </p>
          </div>

          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="cr-modal-close"
          >
            <X size={16} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}
        >
          <div className="cr-rk-modal-body" style={{ flex: 1, gap: '14px' }}>
            {formError && (
              <InlineNotice variant="error" onDismiss={() => setFormError(null)}>
                <strong>Could not save problem:</strong> {formError}
              </InlineNotice>
            )}

            <ProblemStructureSelector value={problemType} onChange={handleTypeChange} />

            <div className="cr-adm-form-grid-title">
              <div className="cr-adm-field">
                <label htmlFor="modal-prob-title" className="cr-adm-label">
                  Problem Title *
                </label>
                <input
                  ref={titleInputRef}
                  id="modal-prob-title"
                  type="text"
                  placeholder="e.g. Prime Finder or Reverse Linked List"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  style={{ width: '100%' }}
                  required
                />
              </div>

              <div className="cr-adm-field">
                <label htmlFor="modal-prob-diff" className="cr-adm-label">
                  Difficulty
                </label>
                <select
                  id="modal-prob-diff"
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as Difficulty)}
                  style={{ width: '100%' }}
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>

              {contestId ? (
                <div className="cr-adm-field">
                  <label htmlFor="modal-prob-points" className="cr-adm-label">
                    Contest Points
                  </label>
                  <input
                    id="modal-prob-points"
                    type="number"
                    min={1}
                    max={1000}
                    value={contestPoints}
                    onChange={(e) => setContestPoints(Number(e.target.value))}
                    className="cr-mono cr-tabular"
                    style={{ width: '100%', fontWeight: 700 }}
                  />
                </div>
              ) : (
                <div className="cr-adm-field">
                  <label htmlFor="modal-prob-cat" className="cr-adm-label">
                    Category
                  </label>
                  <select
                    id="modal-prob-cat"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    style={{ width: '100%' }}
                  >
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
            />

            <div className="cr-adm-divider-row cr-adm-form-grid-3">
              <div className="cr-adm-field">
                <label htmlFor="modal-prob-tags" className="cr-adm-label">
                  Tags
                </label>
                <input
                  id="modal-prob-tags"
                  type="text"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  style={{ width: '100%' }}
                />
              </div>
              <div className="cr-adm-field">
                <label htmlFor="modal-prob-time" className="cr-adm-label">
                  Time Limit (ms)
                </label>
                <input
                  id="modal-prob-time"
                  type="number"
                  min={250}
                  max={15000}
                  value={timeLimitMs}
                  onChange={(e) => setTimeLimitMs(Number(e.target.value))}
                  className="cr-mono cr-tabular"
                  style={{ width: '100%' }}
                />
              </div>
              <div className="cr-adm-field">
                <label htmlFor="modal-prob-mem" className="cr-adm-label">
                  Memory Limit (MB)
                </label>
                <input
                  id="modal-prob-mem"
                  type="number"
                  min={32}
                  max={2048}
                  value={memoryLimitMb}
                  onChange={(e) => setMemoryLimitMb(Number(e.target.value))}
                  className="cr-mono cr-tabular"
                  style={{ width: '100%' }}
                />
              </div>
            </div>

            <div className="cr-adm-divider-row cr-adm-form-grid-2">
              <div className="cr-adm-field">
                <label htmlFor="modal-prob-complexity" className="cr-adm-label">
                  Complexity Threshold (Optional)
                </label>
                <input
                  id="modal-prob-complexity"
                  type="text"
                  placeholder="e.g. <= O(n log n)"
                  value={complexityConstraint}
                  onChange={(e) => setComplexityConstraint(e.target.value)}
                  className="cr-mono"
                  style={{ width: '100%', fontSize: '12.5px' }}
                />
              </div>
              <div className="cr-adm-field">
                <label htmlFor="modal-prob-rating" className="cr-adm-label">
                  Battle Rating ({getBattleTier(problemRating).label})
                </label>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <input
                    id="modal-prob-rating"
                    type="number"
                    min={800}
                    max={3500}
                    step={50}
                    value={problemRating}
                    onChange={(e) => setProblemRating(Number(e.target.value))}
                    className="cr-mono cr-tabular"
                    style={{ width: '96px', fontWeight: 700 }}
                  />
                  <button
                    type="button"
                    disabled={autoRatingBusy}
                    className="btn-secondary"
                    style={{ fontSize: '12px', padding: '5px 10px' }}
                    onClick={async () => {
                      setAutoRatingBusy(true);
                      try {
                        const r = await api.autoRateProblem({
                          title,
                          description,
                          tags: tags
                            .split(',')
                            .map((t) => t.trim())
                            .filter(Boolean),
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
                    <Sparkles size={12} strokeWidth={1.5} color="var(--accent-amber-text)" aria-hidden="true" />
                    {autoRatingBusy ? 'Rating...' : 'Auto-Rate'}
                  </button>
                </div>
              </div>
            </div>

            <div className="cr-adm-divider-row cr-adm-field">
              <label htmlFor="modal-prob-desc" className="cr-adm-label">
                Description (Markdown) *
              </label>
              <textarea
                id="modal-prob-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the task, constraints, and expected return value..."
                style={{ width: '100%' }}
                required
              />
            </div>

            <div className="cr-adm-form-grid-2">
              <div className="cr-adm-field">
                <label htmlFor="modal-prob-in" className="cr-adm-label">
                  Input Format
                </label>
                <textarea
                  id="modal-prob-in"
                  rows={2}
                  value={inputFormat}
                  onChange={(e) => setInputFormat(e.target.value)}
                  style={{ width: '100%', fontSize: '12.5px' }}
                />
              </div>
              <div className="cr-adm-field">
                <label htmlFor="modal-prob-out" className="cr-adm-label">
                  Output Format
                </label>
                <textarea
                  id="modal-prob-out"
                  rows={2}
                  value={outputFormat}
                  onChange={(e) => setOutputFormat(e.target.value)}
                  style={{ width: '100%', fontSize: '12.5px' }}
                />
              </div>
            </div>

            <div className="cr-adm-field">
              <label htmlFor="modal-prob-constraints" className="cr-adm-label">
                Constraints (one per line)
              </label>
              <textarea
                id="modal-prob-constraints"
                rows={2}
                value={constraints}
                onChange={(e) => setConstraints(e.target.value)}
                className="cr-mono"
                style={{ width: '100%', fontSize: '12px' }}
              />
            </div>

            <TestCaseWorkbench
              problemType={problemType}
              sampleCases={sampleCases}
              hiddenCases={hiddenCases}
              onSampleChange={setSampleCases}
              onHiddenChange={setHiddenCases}
            />
          </div>

          <div className="cr-sn-modal-foot">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              <Save size={14} strokeWidth={1.5} aria-hidden="true" />
              {saving ? 'Saving...' : contestId ? 'Create & Attach' : 'Publish Problem'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

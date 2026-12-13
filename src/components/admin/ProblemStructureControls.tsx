import React, { useRef, useState } from 'react';
import {
  Code2,
  Edit3,
  FileArchive,
  GitBranch,
  ListOrdered,
  Lock,
  Plus,
  Terminal,
  Trash2,
  Unlock,
  Upload,
  Wand2,
} from 'lucide-react';
import { api } from '../../services/api';
import {
  FunctionParam,
  FunctionSignature,
  ParamType,
  ProblemType,
  ReturnType,
  TestCase,
} from '../../types';
import {
  formatBinaryTreeInput,
  formatLinkedListInput,
  parseBinaryTreePreview,
  parseLinkedListPreview,
} from '../../utils/structurePreview';
import { InlineNotice } from '../ui/InlineNotice';

const PARAM_TYPES: ParamType[] = [
  'int',
  'long',
  'float',
  'boolean',
  'string',
  'int[]',
  'string[]',
  'int[][]',
  'ListNode',
  'TreeNode',
];

const RETURN_TYPES: ReturnType[] = [...PARAM_TYPES, 'void'];

export function getDefaultSignatureForType(type: ProblemType): FunctionSignature | null {
  if (type === 'stdio') return null;
  if (type === 'linked_list') {
    return {
      functionName: 'solveList',
      params: [{ name: 'head', type: 'ListNode' }],
      returnType: 'ListNode',
    };
  }
  if (type === 'binary_tree') {
    return {
      functionName: 'solveTree',
      params: [{ name: 'root', type: 'TreeNode' }],
      returnType: 'int[]',
    };
  }
  return {
    functionName: 'solve',
    params: [{ name: 'nums', type: 'int[]' }],
    returnType: 'int',
  };
}

function formatByteSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 1024) return `${Math.max(0, Math.round(bytes))} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const ProblemStructureSelector: React.FC<{
  value: ProblemType;
  onChange: (next: ProblemType) => void;
}> = ({ value, onChange }) => {
  const options: Array<{
    id: ProblemType;
    label: string;
    desc: string;
    Icon: React.FC<{ size?: number; strokeWidth?: number; color?: string }>;
  }> = [
    {
      id: 'function',
      label: 'Function Mode',
      desc: 'Hidden I/O driver; contestant completes one function',
      Icon: Code2,
    },
    {
      id: 'linked_list',
      label: 'Linked List (ListNode)',
      desc: 'Count + values auto-parsed into ListNode*',
      Icon: ListOrdered,
    },
    {
      id: 'binary_tree',
      label: 'Binary Tree (TreeNode)',
      desc: 'Levels + level-order tokens (null supported)',
      Icon: GitBranch,
    },
    {
      id: 'stdio',
      label: 'Stdin / Stdout',
      desc: 'Raw standard input and standard output',
      Icon: Terminal,
    },
  ];

  return (
    <div className="cr-adm-field">
      <span className="cr-adm-label">Execution Harness Structure</span>
      <div
        className="cr-adm-struct-rail"
        role="radiogroup"
        aria-label="Problem execution structure"
      >
        {options.map((opt) => {
          const active = value === opt.id;
          const { Icon } = opt;
          return (
            <button
              key={opt.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(opt.id)}
              className="cr-adm-struct-opt"
            >
              <span className="cr-adm-struct-opt-title">
                <Icon
                  size={14}
                  strokeWidth={1.6}
                  color={active ? 'var(--accent-amber)' : 'var(--text-secondary)'}
                />
                <span>{opt.label}</span>
              </span>
              <span className="cr-adm-struct-opt-desc">{opt.desc}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export const FunctionSignatureBuilder: React.FC<{
  problemType: ProblemType;
  signature: FunctionSignature;
  onChange: (next: FunctionSignature) => void;
  onGenerateTemplates: () => void;
  generating?: boolean;
}> = ({ problemType, signature, onChange, onGenerateTemplates, generating }) => {
  if (problemType === 'stdio') return null;

  const updateParam = (idx: number, patch: Partial<FunctionParam>) => {
    onChange({
      ...signature,
      params: signature.params.map((p, i) => (i === idx ? { ...p, ...patch } : p)),
    });
  };

  return (
    <div className="cr-adm-sig-band">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '8px',
        }}
      >
        <div>
          <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
            Function Signature (Hidden I/O Harness)
          </div>
          <div className="cr-adm-help">
            Defines generated driver wrappers and starter templates across all four languages.
          </div>
        </div>

        <button
          type="button"
          onClick={onGenerateTemplates}
          disabled={generating}
          className="btn-secondary"
          style={{
            padding: '5px 11px',
            fontSize: '12px',
            borderColor: 'var(--accent-amber-border)',
          }}
        >
          <Wand2 size={13} strokeWidth={1.5} color="var(--accent-amber)" aria-hidden="true" />
          {generating ? 'Generating...' : 'Regenerate Starter Templates'}
        </button>
      </div>

      <div className="cr-adm-form-grid-2">
        <div className="cr-adm-field">
          <label htmlFor="adm-fn-name" className="cr-adm-label">
            Function Name
          </label>
          <input
            id="adm-fn-name"
            type="text"
            value={signature.functionName}
            onChange={(e) =>
              onChange({ ...signature, functionName: e.target.value.replace(/[^a-zA-Z0-9_]/g, '') })
            }
            placeholder="e.g. reverseList"
            className="cr-mono"
            style={{ width: '100%', fontSize: '13px' }}
          />
        </div>

        <div className="cr-adm-field">
          <label htmlFor="adm-fn-return" className="cr-adm-label">
            Return Type
          </label>
          <select
            id="adm-fn-return"
            value={signature.returnType}
            onChange={(e) => onChange({ ...signature, returnType: e.target.value as ReturnType })}
            className="cr-mono"
            style={{ width: '100%', fontSize: '13px' }}
          >
            {RETURN_TYPES.map((rt) => (
              <option key={rt} value={rt}>
                {rt}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="cr-adm-field">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <span className="cr-adm-label">Parameters (1 line per argument in testcase input)</span>
          <button
            type="button"
            onClick={() =>
              onChange({
                ...signature,
                params: [
                  ...signature.params,
                  { name: `arg${signature.params.length + 1}`, type: 'int' },
                ],
              })
            }
            className="btn-secondary"
            style={{ padding: '4px 9px', fontSize: '11.5px' }}
          >
            <Plus size={12} strokeWidth={1.6} aria-hidden="true" />
            Add Param
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {signature.params.map((p, idx) => (
            <div key={idx} className="cr-adm-param-row">
              <input
                type="text"
                aria-label={`Parameter ${idx + 1} name`}
                value={p.name}
                onChange={(e) =>
                  updateParam(idx, { name: e.target.value.replace(/[^a-zA-Z0-9_]/g, '') })
                }
                placeholder="paramName"
                className="cr-mono"
                style={{ width: '100%', fontSize: '12.5px' }}
              />
              <select
                aria-label={`Parameter ${idx + 1} type`}
                value={p.type}
                onChange={(e) => updateParam(idx, { type: e.target.value as ParamType })}
                className="cr-mono"
                style={{ width: '100%', fontSize: '12.5px' }}
              >
                {PARAM_TYPES.map((pt) => (
                  <option key={pt} value={pt}>
                    {pt}
                  </option>
                ))}
              </select>
              {signature.params.length > 1 ? (
                <button
                  type="button"
                  aria-label={`Remove parameter ${p.name || idx + 1}`}
                  onClick={() =>
                    onChange({
                      ...signature,
                      params: signature.params.filter((_, i) => i !== idx),
                    })
                  }
                  className="btn-ghost"
                  style={{ padding: '6px', color: 'var(--verdict-wa)' }}
                >
                  <Trash2 size={14} strokeWidth={1.5} aria-hidden="true" />
                </button>
              ) : (
                <span aria-hidden="true" />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

interface TestCaseRowEditorProps {
  tc: TestCase;
  index: number;
  isHidden: boolean;
  problemType: ProblemType;
  canRemove: boolean;
  onUpdate: (patch: Partial<TestCase>) => void;
  onRemove: () => void;
}

const TestCaseRowEditor: React.FC<TestCaseRowEditorProps> = ({
  tc,
  index,
  isHidden,
  problemType,
  canRemove,
  onUpdate,
  onRemove,
}) => {
  const [rawListValues, setRawListValues] = useState('');
  const [treeLevels, setTreeLevels] = useState(3);
  const [rawTreeTokens, setRawTreeTokens] = useState('');

  const llPreview = problemType === 'linked_list' ? parseLinkedListPreview(tc.input) : null;
  const btPreview = problemType === 'binary_tree' ? parseBinaryTreePreview(tc.input) : null;
  const caseNumber = String(index + 1).padStart(2, '0');

  return (
    <div className="cr-adm-tc-row">
      <div className="cr-adm-tc-head">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <span
            className="cr-mono cr-tabular"
            style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-primary)' }}
          >
            {isHidden ? `Hidden #${caseNumber}` : `Sample #${caseNumber}`}
          </span>
          {tc.matchAnyLine && (
            <span className="cr-adm-badge is-info">
              <span className="cr-adm-dot" aria-hidden="true" />
              MATCH-ANY-LINE
            </span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <label
            title="Allow solution to pass if its output matches ANY line in Expected Output"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '12px',
              fontWeight: 600,
              color: tc.matchAnyLine ? 'var(--text-primary)' : 'var(--text-secondary)',
              cursor: 'pointer',
            }}
          >
            <input
              type="checkbox"
              checked={!!tc.matchAnyLine}
              onChange={(e) => onUpdate({ matchAnyLine: e.target.checked })}
              style={{ width: '14px', height: '14px' }}
            />
            Match-any-testcase
          </label>

          {canRemove && (
            <button
              type="button"
              onClick={onRemove}
              className="btn-ghost"
              style={{ padding: '4px 8px', fontSize: '12px', color: 'var(--verdict-wa)' }}
            >
              <Trash2 size={13} strokeWidth={1.5} aria-hidden="true" />
              Remove
            </button>
          )}
        </div>
      </div>

      {/* Linked List Quick Converter */}
      {problemType === 'linked_list' && (
        <div className="cr-adm-converter-strip">
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
                color: 'var(--accent-amber)',
              }}
            >
              List Converter
            </span>
            <input
              type="text"
              aria-label="Linked list values"
              value={rawListValues}
              onChange={(e) => setRawListValues(e.target.value)}
              placeholder="Space-separated values e.g. 1 2 3 4 5"
              className="cr-mono"
              style={{ flex: '1 1 160px', minWidth: 0, height: '28px', fontSize: '12px' }}
            />
            <button
              type="button"
              className="btn-secondary"
              style={{ padding: '4px 9px', fontSize: '11.5px' }}
              onClick={() => onUpdate({ input: formatLinkedListInput(rawListValues) })}
            >
              Convert
            </button>
            <button
              type="button"
              className="btn-secondary"
              style={{ padding: '4px 9px', fontSize: '11.5px' }}
              onClick={() => {
                setRawListValues('');
                onUpdate({ input: '0' });
              }}
            >
              Empty (0)
            </button>
          </div>
          {llPreview && (
            <div
              className="cr-mono cr-tabular"
              style={{
                fontSize: '11.5px',
                color: llPreview.isValid ? 'var(--text-secondary)' : 'var(--verdict-wa)',
              }}
            >
              {llPreview.isValid
                ? llPreview.isEmpty
                  ? 'Preview: head -> null'
                  : `Preview (${llPreview.count} nodes): ${llPreview.values.join(' -> ')} -> null`
                : llPreview.warning}
            </div>
          )}
        </div>
      )}

      {/* Binary Tree Quick Converter */}
      {problemType === 'binary_tree' && (
        <div className="cr-adm-converter-strip">
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
                color: 'var(--accent-blue)',
              }}
            >
              Tree Converter
            </span>
            <input
              type="number"
              aria-label="Tree levels"
              min={0}
              max={10}
              value={treeLevels}
              onChange={(e) => setTreeLevels(Number(e.target.value))}
              title="Levels"
              className="cr-mono cr-tabular"
              style={{ width: '56px', height: '28px', fontSize: '12px', textAlign: 'center' }}
            />
            <input
              type="text"
              aria-label="Level-order tree tokens"
              value={rawTreeTokens}
              onChange={(e) => setRawTreeTokens(e.target.value)}
              placeholder="Level-order tokens e.g. 1 null 2 3"
              className="cr-mono"
              style={{ flex: '1 1 160px', minWidth: 0, height: '28px', fontSize: '12px' }}
            />
            <button
              type="button"
              className="btn-secondary"
              style={{ padding: '4px 9px', fontSize: '11.5px' }}
              onClick={() => onUpdate({ input: formatBinaryTreeInput(treeLevels, rawTreeTokens) })}
            >
              Convert
            </button>
            <button
              type="button"
              className="btn-secondary"
              style={{ padding: '4px 9px', fontSize: '11.5px' }}
              onClick={() => {
                setTreeLevels(0);
                setRawTreeTokens('');
                onUpdate({ input: '0' });
              }}
            >
              Empty (Lv 0)
            </button>
          </div>
          {btPreview && (
            <div
              className="cr-mono cr-tabular"
              style={{
                fontSize: '11.5px',
                color: btPreview.isValid ? 'var(--text-secondary)' : 'var(--verdict-wa)',
              }}
            >
              {btPreview.isValid
                ? btPreview.isEmpty
                  ? 'Preview: Empty Tree (Level 0, root = null)'
                  : `Preview (${btPreview.levels} levels): ${btPreview.nodesByLevel
                      .map((lvl, idx) => `L${idx + 1}[${lvl.map((v) => v ?? 'null').join(',')}]`)
                      .join(' ')}`
                : btPreview.warning}
            </div>
          )}
        </div>
      )}

      <div className="cr-adm-tc-grid">
        <div className="cr-adm-field">
          <label className="cr-adm-label">
            {problemType === 'linked_list'
              ? 'Input (Line 1: count, Line 2: values)'
              : problemType === 'binary_tree'
              ? 'Input (Line 1: levels, Line 2: level-order)'
              : problemType === 'stdio'
              ? 'Standard Input (stdin)'
              : 'Input (1 line per parameter)'}
          </label>
          <textarea
            rows={3}
            value={tc.input}
            onChange={(e) => onUpdate({ input: e.target.value })}
            placeholder={
              problemType === 'linked_list'
                ? '5\n1 2 3 4 5'
                : problemType === 'binary_tree'
                ? '3\n1 null 2 3'
                : '2 7 11 15\n9'
            }
            className="cr-mono"
            style={{ width: '100%', fontSize: '12px' }}
          />
        </div>

        <div className="cr-adm-field">
          <label
            className="cr-adm-label"
            style={{ color: tc.matchAnyLine ? 'var(--accent-blue)' : undefined }}
          >
            {tc.matchAnyLine ? 'Accepted Answers (1 valid answer per line)' : 'Expected Output'}
          </label>
          <textarea
            rows={3}
            value={tc.expectedOutput}
            onChange={(e) => onUpdate({ expectedOutput: e.target.value })}
            placeholder={
              tc.matchAnyLine
                ? '2\n3\n5\n7\n11'
                : problemType === 'linked_list'
                ? '[5,4,3,2,1]'
                : '[0,1]'
            }
            className="cr-mono"
            style={{ width: '100%', fontSize: '12px' }}
          />
        </div>
      </div>

      {!isHidden && (
        <div className="cr-adm-field">
          <label className="cr-adm-label">Example Explanation (Optional)</label>
          <input
            type="text"
            value={tc.explanation || ''}
            onChange={(e) => onUpdate({ explanation: e.target.value })}
            placeholder="Shown below the example block in the Problem Workspace..."
            style={{ width: '100%', fontSize: '12.5px' }}
          />
        </div>
      )}
    </div>
  );
};

interface TestCaseDropzoneProps {
  isHidden: boolean;
  existingCount: number;
  problemType: ProblemType;
  cases: TestCase[];
  onChange: (next: TestCase[]) => void;
  onImportDone: () => void;
}

const TestCaseDropzonePanel: React.FC<TestCaseDropzoneProps> = ({
  isHidden,
  existingCount,
  problemType,
  cases,
  onChange,
  onImportDone,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [replaceOnUpload, setReplaceOnUpload] = useState(false);
  const [uploadState, setUploadState] = useState<'idle' | 'parsing' | 'done' | 'error'>('idle');
  const [lastFiles, setLastFiles] = useState<Array<{ name: string; size: number }>>([]);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [notice, setNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleFilesSelected = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    setLastFiles(files.map((f) => ({ name: f.name, size: f.size })));
    setUploadState('parsing');
    setWarnings([]);
    setNotice('');
    setErrorMsg('');

    try {
      const res = await api.parseTestCaseFiles(files);
      setWarnings(res.warnings);
      if (res.testCases.length === 0) {
        setUploadState('error');
        setErrorMsg('No valid paired test cases were found in the uploaded files.');
        return;
      }
      const mapped: TestCase[] = res.testCases.map((tc, idx) => ({
        id: `${isHidden ? 'htc' : 'stc'}-${Date.now()}-${idx}`,
        input: tc.input,
        expectedOutput: tc.expectedOutput,
        isHidden,
        matchAnyLine: false,
      }));
      onChange(replaceOnUpload ? mapped : [...cases, ...mapped]);
      setUploadState('done');
      setNotice(
        `${replaceOnUpload ? 'Replaced existing cases with' : 'Imported'} ${mapped.length} ${
          isHidden ? 'hidden' : 'sample'
        } test case(s).`
      );
      if (res.warnings.length === 0) {
        onImportDone();
      }
    } catch (err) {
      setUploadState('error');
      setErrorMsg((err as Error).message || 'Failed to parse uploaded test case files.');
    }
  };

  const totalBytes = lastFiles.reduce((acc, f) => acc + f.size, 0);

  return (
    <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {notice && (
        <InlineNotice variant="success" onDismiss={() => setNotice('')}>
          {notice}
        </InlineNotice>
      )}

      {errorMsg && (
        <InlineNotice variant="error" onDismiss={() => setErrorMsg('')}>
          {errorMsg}
        </InlineNotice>
      )}

      {warnings.length > 0 && (
        <InlineNotice variant="warning" onDismiss={() => setWarnings([])}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
            <strong>Parser notes ({warnings.length})</strong>
            {warnings.map((w, idx) => (
              <span key={idx} style={{ fontSize: '12px' }}>
                {w}
              </span>
            ))}
          </div>
        </InlineNotice>
      )}

      <div
        className={`cr-adm-dropzone${dragOver ? ' is-dragover' : ''}`}
        onDragEnter={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setDragOver(true);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (!dragOver) setDragOver(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setDragOver(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setDragOver(false);
          handleFilesSelected(e.dataTransfer.files);
        }}
      >
        <FileArchive size={22} strokeWidth={1.5} color="var(--accent-amber)" aria-hidden="true" />
        <div>
          <div style={{ fontWeight: 700, fontSize: '13.5px', color: 'var(--text-primary)' }}>
            {dragOver
              ? `Drop files to import ${isHidden ? 'hidden' : 'sample'} cases`
              : `Drop paired files or a .zip archive here`}
          </div>
          <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Accepts <code>.in</code> / <code>.out</code> / <code>.ans</code>,{' '}
            <code>input*.txt</code> / <code>output*.txt</code>, or a <code>.zip</code> with{' '}
            <code>input/</code> &amp; <code>output/</code> folders. Max 100 files, 10 MB per file.
          </p>
        </div>

        <label
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '12px',
            color: 'var(--text-secondary)',
            cursor: 'pointer',
          }}
        >
          <input
            type="checkbox"
            checked={replaceOnUpload}
            onChange={(e) => setReplaceOnUpload(e.target.checked)}
            style={{ width: '14px', height: '14px' }}
          />
          Replace existing {existingCount} {isHidden ? 'hidden' : 'sample'} case(s) on import
        </label>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <button
            type="button"
            disabled={uploadState === 'parsing'}
            onClick={() => inputRef.current?.click()}
            className="btn-primary"
          >
            <Upload size={14} strokeWidth={1.5} aria-hidden="true" />
            {uploadState === 'parsing' ? 'Parsing Files...' : 'Choose Files or .ZIP'}
          </button>

          {problemType !== 'stdio' && (
            <span className="cr-adm-help">
              Files map directly to testcase Input / Expected Output.
            </span>
          )}
        </div>

        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".zip,.in,.out,.txt,.ans"
          onChange={(e) => {
            handleFilesSelected(e.target.files);
            e.target.value = '';
          }}
          style={{ display: 'none' }}
          disabled={uploadState === 'parsing'}
        />

        {lastFiles.length > 0 && (
          <div className="cr-adm-file-list" aria-live="polite">
            <div
              style={{
                padding: '7px 12px',
                background: 'var(--bg-secondary)',
                borderBottom: '1px solid var(--border-subtle)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: '11px',
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
                color: 'var(--text-secondary)',
              }}
            >
              <span>
                Batch: {lastFiles.length} file(s) ·{' '}
                <span className="cr-mono cr-tabular">{formatByteSize(totalBytes)}</span>
              </span>
              <span
                className="cr-mono"
                style={{
                  color:
                    uploadState === 'done'
                      ? 'var(--verdict-ac)'
                      : uploadState === 'error'
                      ? 'var(--verdict-wa)'
                      : 'var(--accent-amber)',
                }}
              >
                {uploadState === 'parsing'
                  ? 'PARSING'
                  : uploadState === 'done'
                  ? 'IMPORTED'
                  : uploadState === 'error'
                  ? 'FAILED'
                  : 'READY'}
              </span>
            </div>
            {lastFiles.slice(0, 6).map((f, idx) => (
              <div key={`${f.name}-${idx}`} className="cr-adm-file-row">
                <span
                  className="cr-mono"
                  style={{
                    color: 'var(--text-primary)',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {f.name}
                </span>
                <span
                  className="cr-mono cr-tabular"
                  style={{ color: 'var(--text-secondary)', flexShrink: 0 }}
                >
                  {formatByteSize(f.size)}
                </span>
              </div>
            ))}
            {lastFiles.length > 6 && (
              <div
                className="cr-adm-file-row cr-mono"
                style={{ color: 'var(--text-secondary)', fontSize: '11.5px' }}
              >
                +{lastFiles.length - 6} more file(s) in batch
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

interface TestCaseManagerProps {
  title: string;
  subtitle: string;
  isHidden: boolean;
  problemType: ProblemType;
  cases: TestCase[];
  onChange: (next: TestCase[]) => void;
}

export const TestCaseSection: React.FC<TestCaseManagerProps> = ({
  title,
  subtitle,
  isHidden,
  problemType,
  cases,
  onChange,
}) => {
  const [mode, setMode] = useState<'manual' | 'upload'>('manual');

  const addDefaultCase = () => {
    const defaultInput =
      problemType === 'linked_list'
        ? '4\n1 2 3 4'
        : problemType === 'binary_tree'
        ? '2\n1 2 3'
        : '';
    onChange([
      ...cases,
      {
        id: `${isHidden ? 'htc' : 'stc'}-${Date.now()}`,
        input: defaultInput,
        expectedOutput: '',
        isHidden,
        matchAnyLine: false,
      },
    ]);
  };

  return (
    <div className="cr-adm-section">
      <div className="cr-adm-section-head">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {isHidden ? (
              <Lock size={14} strokeWidth={1.6} color="var(--text-secondary)" aria-hidden="true" />
            ) : (
              <Unlock size={14} strokeWidth={1.6} color="var(--accent-amber)" aria-hidden="true" />
            )}
            <h4 className="cr-adm-section-title">
              {title} <span className="cr-mono cr-tabular">({cases.length})</span>
            </h4>
          </div>
          <p className="cr-adm-section-subtitle">{subtitle}</p>
        </div>

        <div className="cr-adm-seg" role="group" aria-label={`${title} input mode`}>
          <button
            type="button"
            aria-pressed={mode === 'manual'}
            onClick={() => setMode('manual')}
            className="cr-adm-seg-btn"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}
          >
            <Edit3 size={12} strokeWidth={1.5} aria-hidden="true" />
            Direct Input
          </button>
          <button
            type="button"
            aria-pressed={mode === 'upload'}
            onClick={() => setMode('upload')}
            className="cr-adm-seg-btn"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}
          >
            <Upload size={12} strokeWidth={1.5} aria-hidden="true" />
            Upload Files / ZIP
          </button>
        </div>
      </div>

      {mode === 'upload' ? (
        <TestCaseDropzonePanel
          isHidden={isHidden}
          existingCount={cases.length}
          problemType={problemType}
          cases={cases}
          onChange={onChange}
          onImportDone={() => setMode('manual')}
        />
      ) : (
        <div>
          {cases.length === 0 ? (
            <div style={{ padding: '20px 16px', fontSize: '12.5px', color: 'var(--text-secondary)' }}>
              No {isHidden ? 'hidden' : 'sample'} test cases added yet.
            </div>
          ) : (
            <div className="cr-adm-tc-list">
              {cases.map((tc, idx) => (
                <TestCaseRowEditor
                  key={tc.id}
                  tc={tc}
                  index={idx}
                  isHidden={isHidden}
                  problemType={problemType}
                  canRemove={cases.length > 0}
                  onUpdate={(patch) =>
                    onChange(cases.map((c, i) => (i === idx ? { ...c, ...patch } : c)))
                  }
                  onRemove={() => onChange(cases.filter((_, i) => i !== idx))}
                />
              ))}
            </div>
          )}

          <div
            style={{
              padding: '10px 16px',
              borderTop: '1px solid var(--border-subtle)',
              background: 'var(--bg-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
              flexWrap: 'wrap',
            }}
          >
            <button
              type="button"
              onClick={addDefaultCase}
              className="btn-secondary"
              style={{ fontSize: '12px', padding: '5px 11px' }}
            >
              <Plus size={13} strokeWidth={1.6} aria-hidden="true" />
              Add {isHidden ? 'Hidden' : 'Sample'} Test Case
            </button>

            <span className="cr-mono cr-tabular" style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>
              {cases.length} case(s)
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

interface TestCaseWorkbenchProps {
  id?: string;
  problemType: ProblemType;
  sampleCases: TestCase[];
  hiddenCases: TestCase[];
  onSampleChange: (next: TestCase[]) => void;
  onHiddenChange: (next: TestCase[]) => void;
}

export const TestCaseWorkbench: React.FC<TestCaseWorkbenchProps> = ({
  id,
  problemType,
  sampleCases,
  hiddenCases,
  onSampleChange,
  onHiddenChange,
}) => {
  const [activePool, setActivePool] = useState<'sample' | 'hidden'>('sample');
  const [inputMode, setInputMode] = useState<'manual' | 'upload'>('manual');

  const isHidden = activePool === 'hidden';
  const activeCases = isHidden ? hiddenCases : sampleCases;
  const setActiveCases = isHidden ? onHiddenChange : onSampleChange;
  const matchAnyCount = [...sampleCases, ...hiddenCases].filter((c) => c.matchAnyLine).length;

  const addDefaultCase = () => {
    const defaultInput =
      problemType === 'linked_list'
        ? '4\n1 2 3 4'
        : problemType === 'binary_tree'
        ? '2\n1 2 3'
        : '';
    setActiveCases([
      ...activeCases,
      {
        id: `${isHidden ? 'htc' : 'stc'}-${Date.now()}`,
        input: defaultInput,
        expectedOutput: '',
        isHidden,
        matchAnyLine: false,
      },
    ]);
  };

  return (
    <section id={id} className="cr-adm-section" aria-label="Test cases workbench">
      <div className="cr-adm-section-head">
        <div>
          <h3 className="cr-adm-section-title">Test Cases &amp; Batch Upload</h3>
          <p className="cr-adm-section-subtitle">
            {isHidden
              ? 'Hidden cases run exclusively during Submit grading and are never exposed to contestants.'
              : 'Sample cases render in the problem statement and execute on Run Code.'}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <span
            className="cr-mono cr-tabular"
            style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}
          >
            {sampleCases.length} sample · {hiddenCases.length} hidden
            {matchAnyCount > 0 ? ` · ${matchAnyCount} match-any` : ''}
          </span>
        </div>
      </div>

      <div
        style={{
          padding: '10px 16px',
          borderBottom: '1px solid var(--border-subtle)',
          background: 'var(--bg-secondary)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
          flexWrap: 'wrap',
        }}
      >
        <div className="cr-adm-tabs" role="tablist" aria-label="Test case pool">
          <button
            type="button"
            role="tab"
            aria-selected={activePool === 'sample'}
            onClick={() => setActivePool('sample')}
            className="cr-adm-tab"
          >
            <Unlock size={13} strokeWidth={1.6} aria-hidden="true" />
            <span>Sample Cases</span>
            <span className="cr-adm-tab-count">{sampleCases.length}</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activePool === 'hidden'}
            onClick={() => setActivePool('hidden')}
            className="cr-adm-tab"
          >
            <Lock size={13} strokeWidth={1.6} aria-hidden="true" />
            <span>Hidden Cases</span>
            <span className="cr-adm-tab-count">{hiddenCases.length}</span>
          </button>
        </div>

        <div className="cr-adm-seg" role="group" aria-label="Test case entry mode">
          <button
            type="button"
            aria-pressed={inputMode === 'manual'}
            onClick={() => setInputMode('manual')}
            className="cr-adm-seg-btn"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}
          >
            <Edit3 size={12} strokeWidth={1.5} aria-hidden="true" />
            Direct Input
          </button>
          <button
            type="button"
            aria-pressed={inputMode === 'upload'}
            onClick={() => setInputMode('upload')}
            className="cr-adm-seg-btn"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}
          >
            <Upload size={12} strokeWidth={1.5} aria-hidden="true" />
            Upload Files / ZIP
          </button>
        </div>
      </div>

      {inputMode === 'upload' ? (
        <TestCaseDropzonePanel
          key={activePool}
          isHidden={isHidden}
          existingCount={activeCases.length}
          problemType={problemType}
          cases={activeCases}
          onChange={setActiveCases}
          onImportDone={() => setInputMode('manual')}
        />
      ) : (
        <div>
          {activeCases.length === 0 ? (
            <div
              style={{
                padding: '24px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                flexWrap: 'wrap',
              }}
            >
              <span style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                No {isHidden ? 'hidden' : 'sample'} test cases configured yet.
              </span>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => setInputMode('upload')}
                  className="btn-secondary"
                  style={{ fontSize: '12px', padding: '5px 11px' }}
                >
                  <Upload size={13} strokeWidth={1.5} aria-hidden="true" />
                  Import .ZIP / .IN
                </button>
                <button
                  type="button"
                  onClick={addDefaultCase}
                  className="btn-primary"
                  style={{ fontSize: '12px', padding: '5px 11px' }}
                >
                  <Plus size={13} strokeWidth={1.6} aria-hidden="true" />
                  Add {isHidden ? 'Hidden' : 'Sample'} Case
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="cr-adm-tc-list">
                {activeCases.map((tc, idx) => (
                  <TestCaseRowEditor
                    key={tc.id}
                    tc={tc}
                    index={idx}
                    isHidden={isHidden}
                    problemType={problemType}
                    canRemove={activeCases.length > 0}
                    onUpdate={(patch) =>
                      setActiveCases(
                        activeCases.map((c, i) => (i === idx ? { ...c, ...patch } : c))
                      )
                    }
                    onRemove={() => setActiveCases(activeCases.filter((_, i) => i !== idx))}
                  />
                ))}
              </div>

              <div
                style={{
                  padding: '10px 16px',
                  borderTop: '1px solid var(--border-subtle)',
                  background: 'var(--bg-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                  flexWrap: 'wrap',
                }}
              >
                <button
                  type="button"
                  onClick={addDefaultCase}
                  className="btn-secondary"
                  style={{ fontSize: '12px', padding: '5px 11px' }}
                >
                  <Plus size={13} strokeWidth={1.6} aria-hidden="true" />
                  Add {isHidden ? 'Hidden' : 'Sample'} Test Case
                </button>

                <span
                  className="cr-mono cr-tabular"
                  style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}
                >
                  Showing {activeCases.length} {isHidden ? 'hidden' : 'sample'} case(s)
                </span>
              </div>
            </>
          )}
        </div>
      )}
    </section>
  );
};

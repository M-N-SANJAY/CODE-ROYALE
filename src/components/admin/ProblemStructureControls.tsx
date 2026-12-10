import React, { useState } from 'react';
import {
  Code2,
  ListOrdered,
  GitBranch,
  Terminal,
  Plus,
  Trash2,
  Wand2,
  Upload,
  FileArchive,
  Edit3,
  CheckCircle2,
  Lock,
  Unlock,
  Sparkles,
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

export const ProblemStructureSelector: React.FC<{
  value: ProblemType;
  onChange: (next: ProblemType) => void;
}> = ({ value, onChange }) => {
  const options: Array<{
    id: ProblemType;
    label: string;
    desc: string;
    Icon: React.FC<{ size?: number; color?: string }>;
  }> = [
    {
      id: 'function',
      label: 'LeetCode Function',
      desc: 'Hidden I/O driver; user completes a single function',
      Icon: Code2,
    },
    {
      id: 'linked_list',
      label: 'Linked List (ListNode)',
      desc: 'Input: count + elements → auto-built ListNode*',
      Icon: ListOrdered,
    },
    {
      id: 'binary_tree',
      label: 'Binary Tree (TreeNode)',
      desc: 'Input: levels + level-order (null/0 supported)',
      Icon: GitBranch,
    },
    {
      id: 'stdio',
      label: 'Stdin / Stdout',
      desc: 'Classic ICPC/HackerRank raw stdin & stdout',
      Icon: Terminal,
    },
  ];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px' }}>
      {options.map((opt) => {
        const active = value === opt.id;
        const { Icon } = opt;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            style={{
              textAlign: 'left',
              padding: '11px 12px',
              borderRadius: '10px',
              cursor: 'pointer',
              background: active ? 'var(--accent-amber-bg)' : 'var(--bg-tertiary)',
              border: active ? '1px solid var(--accent-amber-border)' : '1px solid var(--border-subtle)',
              display: 'flex',
              flexDirection: 'column',
              gap: '4px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '7px', fontWeight: 800, fontSize: '12.5px', color: active ? 'var(--accent-amber)' : 'var(--text-primary)' }}>
              <Icon size={15} color={active ? 'var(--accent-amber)' : 'var(--text-secondary)'} />
              {opt.label}
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', lineHeight: 1.35 }}>
              {opt.desc}
            </div>
          </button>
        );
      })}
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
    <div
      style={{
        background: 'var(--bg-tertiary)',
        border: '1px solid var(--border-subtle)',
        borderRadius: '10px',
        padding: '14px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
        <div style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Sparkles size={14} color="var(--accent-amber)" />
          Function Signature (Hidden I/O Harness)
        </div>

        <button
          type="button"
          onClick={onGenerateTemplates}
          disabled={generating}
          className="btn-secondary"
          style={{ padding: '5px 11px', fontSize: '12px', borderColor: 'var(--accent-amber-border)', color: 'var(--accent-amber)' }}
        >
          <Wand2 size={13} />
          {generating ? 'Generating...' : 'Generate Starter Templates'}
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        <div>
          <label style={{ fontSize: '10.5px', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
            FUNCTION NAME
          </label>
          <input
            type="text"
            value={signature.functionName}
            onChange={(e) => onChange({ ...signature, functionName: e.target.value.replace(/[^a-zA-Z0-9_]/g, '') })}
            placeholder="e.g. reverseList"
            style={{ width: '100%', fontFamily: 'var(--font-mono)', fontSize: '13px' }}
          />
        </div>

        <div>
          <label style={{ fontSize: '10.5px', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
            RETURN TYPE
          </label>
          <select
            value={signature.returnType}
            onChange={(e) => onChange({ ...signature, returnType: e.target.value as ReturnType })}
            style={{ width: '100%', fontFamily: 'var(--font-mono)', fontSize: '13px' }}
          >
            {RETURN_TYPES.map((rt) => (
              <option key={rt} value={rt}>
                {rt}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
          <label style={{ fontSize: '10.5px', color: 'var(--text-muted)', fontWeight: 700 }}>
            PARAMETERS (1 LINE PER ARGUMENT IN TESTCASE INPUT)
          </label>
          <button
            type="button"
            onClick={() =>
              onChange({
                ...signature,
                params: [...signature.params, { name: `arg${signature.params.length + 1}`, type: 'int' }],
              })
            }
            className="btn-secondary"
            style={{ padding: '3px 8px', fontSize: '11px' }}
          >
            <Plus size={11} /> Add Param
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {signature.params.map((p, idx) => (
            <div key={idx} style={{ display: 'grid', gridTemplateColumns: '1fr 160px auto', gap: '8px', alignItems: 'center' }}>
              <input
                type="text"
                value={p.name}
                onChange={(e) => updateParam(idx, { name: e.target.value.replace(/[^a-zA-Z0-9_]/g, '') })}
                placeholder="paramName"
                style={{ fontFamily: 'var(--font-mono)', fontSize: '12.5px' }}
              />
              <select
                value={p.type}
                onChange={(e) => updateParam(idx, { type: e.target.value as ParamType })}
                style={{ fontFamily: 'var(--font-mono)', fontSize: '12.5px' }}
              >
                {PARAM_TYPES.map((pt) => (
                  <option key={pt} value={pt}>
                    {pt}
                  </option>
                ))}
              </select>
              {signature.params.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...signature,
                      params: signature.params.filter((_, i) => i !== idx),
                    })
                  }
                  style={{ background: 'transparent', border: 'none', color: 'var(--verdict-wa)', cursor: 'pointer', padding: '4px' }}
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

interface TestCaseCardEditorProps {
  tc: TestCase;
  index: number;
  isHidden: boolean;
  problemType: ProblemType;
  canRemove: boolean;
  onUpdate: (patch: Partial<TestCase>) => void;
  onRemove: () => void;
}

const TestCaseCardEditor: React.FC<TestCaseCardEditorProps> = ({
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

  return (
    <div
      style={{
        background: 'var(--bg-tertiary)',
        border: tc.matchAnyLine ? '1px solid var(--accent-purple-border)' : '1px solid var(--border-subtle)',
        borderRadius: '10px',
        padding: '12px',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)' }}>
            {isHidden ? `Hidden Case #${index + 1}` : `Sample Case #${index + 1}`}
          </span>
          {tc.matchAnyLine && (
            <span
              style={{
                fontSize: '10px',
                fontWeight: 800,
                background: 'var(--accent-purple-bg)',
                color: 'var(--accent-purple)',
                border: '1px solid var(--accent-purple-border)',
                padding: '1px 7px',
                borderRadius: '999px',
              }}
            >
              MATCH-ANY-LINE
            </span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <label
            title="Allow solution to pass if its output matches ANY line in Expected Output"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              fontSize: '11.5px',
              fontWeight: 600,
              color: tc.matchAnyLine ? 'var(--accent-purple)' : 'var(--text-secondary)',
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
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--verdict-wa)',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '11.5px',
              }}
            >
              <Trash2 size={13} /> Remove
            </button>
          )}
        </div>
      </div>

      {/* Linked List Quick Converter */}
      {problemType === 'linked_list' && (
        <div
          style={{
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '8px',
            padding: '8px 10px',
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--accent-amber)' }}>
              Linked List Converter:
            </span>
            <input
              type="text"
              value={rawListValues}
              onChange={(e) => setRawListValues(e.target.value)}
              placeholder="Enter elements e.g. 1 2 3 4 5"
              style={{ flex: 1, minWidth: '140px', height: '28px', fontSize: '12px', fontFamily: 'var(--font-mono)' }}
            />
            <button
              type="button"
              className="btn-secondary"
              style={{ padding: '3px 9px', fontSize: '11px' }}
              onClick={() => onUpdate({ input: formatLinkedListInput(rawListValues) })}
            >
              Convert
            </button>
            <button
              type="button"
              className="btn-secondary"
              style={{ padding: '3px 9px', fontSize: '11px' }}
              onClick={() => {
                setRawListValues('');
                onUpdate({ input: '0' });
              }}
            >
              Empty (0)
            </button>
          </div>
          {llPreview && (
            <div style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: llPreview.isValid ? 'var(--text-muted)' : 'var(--verdict-wa)' }}>
              {llPreview.isValid
                ? llPreview.isEmpty
                  ? 'Preview: head → null'
                  : `Preview (${llPreview.count} nodes): ${llPreview.values.join(' → ')} → null`
                : llPreview.warning}
            </div>
          )}
        </div>
      )}

      {/* Binary Tree Quick Converter */}
      {problemType === 'binary_tree' && (
        <div
          style={{
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '8px',
            padding: '8px 10px',
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--accent-purple)' }}>
              Tree Converter:
            </span>
            <input
              type="number"
              min={0}
              max={10}
              value={treeLevels}
              onChange={(e) => setTreeLevels(Number(e.target.value))}
              title="Levels"
              style={{ width: '54px', height: '28px', fontSize: '12px', textAlign: 'center' }}
            />
            <input
              type="text"
              value={rawTreeTokens}
              onChange={(e) => setRawTreeTokens(e.target.value)}
              placeholder="Level order e.g. 1 null 2 3"
              style={{ flex: 1, minWidth: '140px', height: '28px', fontSize: '12px', fontFamily: 'var(--font-mono)' }}
            />
            <button
              type="button"
              className="btn-secondary"
              style={{ padding: '3px 9px', fontSize: '11px' }}
              onClick={() => onUpdate({ input: formatBinaryTreeInput(treeLevels, rawTreeTokens) })}
            >
              Convert
            </button>
            <button
              type="button"
              className="btn-secondary"
              style={{ padding: '3px 9px', fontSize: '11px' }}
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
            <div style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: btPreview.isValid ? 'var(--text-muted)' : 'var(--verdict-wa)' }}>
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

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
        <div>
          <label style={{ fontSize: '10.5px', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '3px' }}>
            {problemType === 'linked_list'
              ? 'INPUT (Line 1: count, Line 2: values)'
              : problemType === 'binary_tree'
              ? 'INPUT (Line 1: levels, Line 2: level-order)'
              : 'INPUT (1 line per parameter)'}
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
            style={{ width: '100%', fontFamily: 'var(--font-mono)', fontSize: '12px' }}
          />
        </div>

        <div>
          <label style={{ fontSize: '10.5px', color: tc.matchAnyLine ? 'var(--accent-purple)' : 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '3px' }}>
            {tc.matchAnyLine
              ? 'ACCEPTED ANSWERS (1 valid answer per line)'
              : 'EXPECTED OUTPUT'}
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
            style={{ width: '100%', fontFamily: 'var(--font-mono)', fontSize: '12px' }}
          />
        </div>
      </div>

      {!isHidden && (
        <input
          type="text"
          value={tc.explanation || ''}
          onChange={(e) => onUpdate({ explanation: e.target.value })}
          placeholder="Optional explanation shown in Example block..."
          style={{ width: '100%', fontSize: '12px' }}
        />
      )}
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
        matchAnyLine: false,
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
            <TestCaseCardEditor
              key={tc.id}
              tc={tc}
              index={idx}
              isHidden={isHidden}
              problemType={problemType}
              canRemove={cases.length > 0}
              onUpdate={(patch) => onChange(cases.map((c, i) => (i === idx ? { ...c, ...patch } : c)))}
              onRemove={() => onChange(cases.filter((_, i) => i !== idx))}
            />
          ))}

          <button
            type="button"
            onClick={addDefaultCase}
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

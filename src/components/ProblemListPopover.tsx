import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Plus, X } from 'lucide-react';
import { ProblemListCollection } from '../types';
import { InlineNotice } from './ui/InlineNotice';

interface ProblemListPopoverProps {
  problemId: string;
  anchorRef: React.RefObject<HTMLElement | null>;
  isOpen: boolean;
  onClose: () => void;
  problemLists: ProblemListCollection[];
  onToggleProblemInList: (listId: string, problemId: string) => Promise<void>;
  onCreateProblemList: (name: string) => Promise<ProblemListCollection>;
}

export const ProblemListPopover: React.FC<ProblemListPopoverProps> = ({
  problemId,
  anchorRef,
  isOpen,
  onClose,
  problemLists,
  onToggleProblemInList,
  onCreateProblemList,
}) => {
  const popoverRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [quickListName, setQuickListName] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [pos, setPos] = useState<{ top: number; left: number }>({ top: -9999, left: -9999 });

  const updatePosition = useCallback(() => {
    const anchor = anchorRef.current;
    if (!anchor) return;
    const rect = anchor.getBoundingClientRect();
    const popWidth = Math.min(248, window.innerWidth - 24);
    const popHeight = popoverRef.current?.offsetHeight ?? 260;

    let left = rect.right - popWidth;
    if (left < 12) left = 12;
    if (left + popWidth > window.innerWidth - 12) {
      left = window.innerWidth - popWidth - 12;
    }

    const spaceBelow = window.innerHeight - rect.bottom - 12;
    let top = rect.bottom + 6;
    if (spaceBelow < popHeight && rect.top - popHeight - 6 >= 12) {
      top = rect.top - popHeight - 6;
    } else if (top + popHeight > window.innerHeight - 12) {
      top = Math.max(12, window.innerHeight - popHeight - 12);
    }

    setPos({ top, left });
  }, [anchorRef]);

  useLayoutEffect(() => {
    if (!isOpen) return;
    updatePosition();
    const raf = requestAnimationFrame(updatePosition);
    return () => cancelAnimationFrame(raf);
  }, [isOpen, problemLists.length, errorMsg, updatePosition]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
        anchorRef.current?.focus();
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (popoverRef.current?.contains(target)) return;
      if (anchorRef.current?.contains(target)) return;
      onClose();
    };

    const handleResizeOrScroll = () => updatePosition();

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('resize', handleResizeOrScroll);
    window.addEventListener('scroll', handleResizeOrScroll, true);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('resize', handleResizeOrScroll);
      window.removeEventListener('scroll', handleResizeOrScroll, true);
    };
  }, [isOpen, onClose, anchorRef, updatePosition]);

  if (!isOpen) return null;

  const handleToggle = async (listId: string) => {
    if (busyId) return;
    setErrorMsg(null);
    setBusyId(listId);
    try {
      await onToggleProblemInList(listId, problemId);
    } catch (err) {
      setErrorMsg((err as Error).message || 'Failed to update list.');
    } finally {
      setBusyId(null);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = quickListName.trim();
    if (!title || creating) return;
    setErrorMsg(null);
    setCreating(true);
    try {
      const created = await onCreateProblemList(title);
      await onToggleProblemInList(created.id, problemId);
      setQuickListName('');
      inputRef.current?.focus();
    } catch (err) {
      setErrorMsg((err as Error).message || 'Failed to create list.');
    } finally {
      setCreating(false);
    }
  };

  return createPortal(
    <div
      ref={popoverRef}
      role="dialog"
      aria-label="Save problem to list"
      className="cr-popover-portal"
      style={{ top: `${pos.top}px`, left: `${pos.left}px` }}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="cr-popover-portal-head">
        <span className="cr-popover-portal-title">Save to list</span>
        <button
          type="button"
          aria-label="Close list menu"
          onClick={() => {
            onClose();
            anchorRef.current?.focus();
          }}
          className="cr-modal-close"
          style={{ width: '28px', height: '28px', minWidth: '28px', minHeight: '28px' }}
        >
          <X size={13} strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>

      {errorMsg && (
        <div style={{ marginBottom: '8px' }}>
          <InlineNotice variant="error" onDismiss={() => setErrorMsg(null)} style={{ padding: '6px 8px', fontSize: '11.5px' }}>
            {errorMsg}
          </InlineNotice>
        </div>
      )}

      <div className="cr-popover-list">
        {problemLists.length === 0 ? (
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)', padding: '6px 2px' }}>
            No lists yet. Create one below.
          </div>
        ) : (
          problemLists.map((list) => {
            const checked = list.problemIds.includes(problemId);
            const isBusy = busyId === list.id;
            return (
              <button
                key={list.id}
                type="button"
                aria-pressed={checked}
                disabled={isBusy || creating}
                onClick={() => handleToggle(list.id)}
                className="cr-popover-list-item"
              >
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {list.name}
                </span>
                <span
                  aria-hidden="true"
                  style={{
                    color: checked ? 'var(--accent-amber-text)' : 'var(--text-muted)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    flexShrink: 0,
                  }}
                >
                  {checked ? <Check size={13} strokeWidth={1.5} aria-hidden="true" /> : <Plus size={13} strokeWidth={1.5} aria-hidden="true" />}
                </span>
              </button>
            );
          })
        )}
      </div>

      <form onSubmit={handleCreate} style={{ display: 'flex', gap: '6px' }}>
        <input
          ref={inputRef}
          type="text"
          aria-label="New list name"
          value={quickListName}
          onChange={(e) => setQuickListName(e.target.value)}
          placeholder="New list..."
          disabled={creating}
          style={{
            flex: 1,
            minWidth: 0,
            height: '30px',
            fontSize: '12px',
            padding: '4px 8px',
          }}
        />
        <button
          type="submit"
          className="btn-primary"
          disabled={creating || !quickListName.trim()}
          style={{ height: '30px', padding: '0 10px', fontSize: '11.5px' }}
        >
          {creating ? '...' : 'Add'}
        </button>
      </form>
    </div>,
    document.body
  );
};

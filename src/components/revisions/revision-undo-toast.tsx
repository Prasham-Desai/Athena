'use client';

import { useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw, X } from '@/components/ui/icons';

export interface UndoEntry {
  topicId: string;
  topicName: string;
  subjectName: string;
  chapterId: string;
  subjectId: string;
  timestamp: number;
}

interface RevisionUndoToastProps {
  entries: UndoEntry[];
  onUndo: (entry: UndoEntry) => void;
  onUndoAll: () => void;
  onDismiss: () => void;
  undoWindowSeconds?: number;
}

const DEFAULT_UNDO_WINDOW_SECONDS = 15;

export function RevisionUndoToast({
  entries,
  onUndo,
  onUndoAll,
  onDismiss,
  undoWindowSeconds = DEFAULT_UNDO_WINDOW_SECONDS,
}: RevisionUndoToastProps) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isVisible = entries.length > 0;
  const isBatch = entries.length > 1;

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!isVisible) {
      clearTimer();
      return;
    }

    clearTimer();
    timerRef.current = setTimeout(() => {
      onDismiss();
    }, undoWindowSeconds * 1000);

    return () => {
      clearTimer();
    };
  }, [isVisible, undoWindowSeconds, onDismiss, clearTimer, entries]);

  const handleUndo = useCallback(() => {
    clearTimer();
    if (isBatch) {
      onUndoAll();
    } else if (entries.length === 1) {
      onUndo(entries[0]);
    }
  }, [clearTimer, isBatch, onUndoAll, onUndo, entries]);

  const handleDismiss = useCallback(() => {
    clearTimer();
    onDismiss();
  }, [clearTimer, onDismiss]);

  const getMessage = () => {
    if (isBatch) {
      return (
        <>
          <p className="truncate text-sm font-semibold text-ink">
            <span className="num">{entries.length}</span> topics
          </p>
          <p className="truncate text-sm text-ink-soft">marked as revised</p>
        </>
      );
    }

    const entry = entries[0];
    const name = `${entry.subjectName} – ${entry.topicName}`;
    return (
      <>
        <p className="truncate text-sm font-semibold text-ink" title={name}>
          {name}
        </p>
        <p className="truncate text-sm text-ink-soft">marked as revised</p>
      </>
    );
  };

  return (
    <AnimatePresence mode="wait">
      {isVisible && (
        <motion.div
          key={entries.map((e) => e.topicId).join('-')}
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="popover fixed inset-x-4 above-bottom-nav z-[var(--z-toast)] mx-auto flex max-w-md items-center gap-3 rounded-full py-2 pl-2 pr-2"
        >
          {/* Icon */}
          <span className="orb orb-sm tone-gold max-[359px]:hidden" aria-hidden="true">
            <RotateCcw weight="fill" />
          </span>

          {/* Message, with the undo window draining underneath */}
          <div className="min-w-0 flex-1 max-[359px]:pl-3">
            {getMessage()}
            <div className="meter mt-1.5" aria-hidden="true">
              <motion.div
                key={entries.map((e) => e.topicId).join('-') + '-bar'}
                initial={{ width: '100%' }}
                animate={{ width: '0%' }}
                transition={{
                  duration: undoWindowSeconds,
                  ease: 'linear',
                }}
                className="meter-fill transition-none"
              />
            </div>
          </div>

          {/* Undo */}
          <button type="button" onClick={handleUndo} className="btn btn-outline btn-sm shrink-0">
            {isBatch ? 'Undo All' : 'Undo'}
          </button>

          {/* Dismiss */}
          <button
            type="button"
            onClick={handleDismiss}
            className="btn btn-ghost btn-icon btn-sm shrink-0"
            aria-label="Dismiss"
          >
            <X className="h-4 w-4" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

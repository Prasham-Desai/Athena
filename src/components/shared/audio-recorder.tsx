'use client';

import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mic,
  Stop,
  Trash2,
  Loader2,
  Play,
  Headphones,
  ChevronDown,
  Check,
  X,
} from '@/components/ui/icons';
import { useAudioStore } from '@/store/audio-store';
import { ConfirmModal } from '@/components/shared/confirm-modal';
import { cn } from '@/lib/utils';

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export interface AudioRecorderProps {
  topicId: string;
  topicName: string;
  compact?: boolean;
  onPlayGlobal?: (audioId?: string) => void;
  showList?: boolean;
  onToggleList?: (next?: boolean) => void;
  hideList?: boolean;
}

const MAX_DURATION = 300; // 5 minutes in seconds
const CHECKPOINT_INTERVAL = 20; // seconds

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function formatTotalDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  if (m === 0) return `${s}s`;
  if (s === 0) return `${m}m`;
  return `${m}m ${s}s`;
}

// ─────────────────────────────────────────────────────────────────────────────
// AudioNotesList: Dedicated full-width tray for 1 or multiple audio notes
// ─────────────────────────────────────────────────────────────────────────────
export function AudioNotesList({
  topicId,
  topicName,
  onPlayGlobal,
  onClose,
}: {
  topicId: string;
  topicName?: string;
  onPlayGlobal?: (audioId?: string) => void;
  onClose?: () => void;
}) {
  const { audioNotes, deleteAudioNote } = useAudioStore();
  const notes = audioNotes[topicId] || [];
  const [confirmState, setConfirmState] = useState<{ title: string; message: string; onConfirm: () => void } | null>(null);

  // Preserve previous notes during exit animation so deleting a note shrinks smoothly
  const prevNotesRef = useRef(notes);
  if (notes.length > 0) {
    prevNotesRef.current = notes;
  }
  const displayNotes = notes.length > 0 ? notes : prevNotesRef.current;

  const totalDuration = useMemo(() => {
    return displayNotes.reduce((acc, curr) => acc + (curr.duration_seconds || 0), 0);
  }, [displayNotes]);

  // Keep the question on screen while the confirmation closes.
  const [lastMessage, setLastMessage] = useState('');
  if (confirmState && confirmState.message !== lastMessage) setLastMessage(confirmState.message);

  if (displayNotes.length === 0) return null;

  const single = displayNotes.length === 1;

  return (
    <motion.div
      layout="position"
      initial={{ opacity: 0, height: 0, y: -4 }}
      animate={{ opacity: 1, height: 'auto', y: 0 }}
      exit={{ opacity: 0, height: 0, y: -4 }}
      transition={{ duration: 0.35, ease: EASE }}
      className="w-full overflow-hidden"
    >
      <section
        aria-label={topicName ? `Audio notes for ${topicName}` : 'Audio notes'}
        className="well mt-3 px-4 pb-1.5 pt-4"
      >
        {/* ── Header ─────────────────────────────────────────── */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <span className="orb orb-sm" aria-hidden="true">
            <Headphones weight="fill" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-ink">Audio Notes</p>
            <p className="num text-xs text-ink-soft">
              {displayNotes.length} {single ? 'part' : 'parts'}
              {totalDuration > 0 && <> · {formatTotalDuration(totalDuration)} total</>}
            </p>
          </div>

          {onPlayGlobal && displayNotes.length > 1 && (
            <button
              type="button"
              onClick={() => onPlayGlobal()}
              className="btn btn-ink btn-sm shrink-0"
              title="Play all parts in sequence"
            >
              <Play className="h-3.5 w-3.5" weight="fill" aria-hidden="true" />
              <span>Play All</span>
            </button>
          )}

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="btn btn-ghost btn-icon btn-sm shrink-0"
              title="Hide audio notes"
              aria-label="Hide audio notes"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* ── Parts ──────────────────────────────────────────── */}
        <ul className="ledger mt-3 border-t border-line">
          {displayNotes.map((note, idx) => (
            <li key={note.id} className="ledger-row gap-3 px-0 py-2.5">
              {onPlayGlobal && (
                <button
                  type="button"
                  onClick={() => onPlayGlobal(note.id)}
                  className="btn btn-outline btn-icon btn-sm shrink-0"
                  title={single ? 'Play audio note' : `Play Part ${idx + 1}`}
                  aria-label={single ? 'Play audio note' : `Play Part ${idx + 1}`}
                >
                  <Play className="h-3.5 w-3.5" weight="fill" aria-hidden="true" />
                </button>
              )}

              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-baseline gap-x-2 text-sm font-bold text-ink">
                  <span>Part {idx + 1}</span>
                  <span className="num text-xs font-semibold text-ink-soft">{formatTime(note.duration_seconds)}</span>
                </p>
                <p className="text-xs text-ink-soft">
                  {single ? 'Recorded audio note' : `Audio segment #${idx + 1}`}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setConfirmState({
                    title: 'Delete Audio Note',
                    message: single
                      ? 'Are you sure you want to delete this audio note?'
                      : `Are you sure you want to delete Part ${idx + 1}?`,
                    onConfirm: () => deleteAudioNote(topicId, note.id),
                  });
                }}
                className="btn btn-ghost btn-icon btn-sm shrink-0 hover:bg-berry-soft hover:text-berry-ink"
                title={single ? 'Delete audio note' : `Delete Part ${idx + 1}`}
                aria-label={single ? 'Delete audio note' : `Delete Part ${idx + 1}`}
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      </section>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={!!confirmState}
        onClose={() => setConfirmState(null)}
        onConfirm={confirmState?.onConfirm || (() => {})}
        title={confirmState?.title || 'Delete Audio Note'}
        message={confirmState?.message || lastMessage}
        confirmText="Delete"
      />
    </motion.div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// AudioRecorder: Controls (Record, Live Status, Play All, Toggle Pill)
// ─────────────────────────────────────────────────────────────────────────────
export function AudioRecorder({
  topicId,
  topicName,
  compact = true,
  onPlayGlobal,
  showList: controlledShowList,
  onToggleList,
  hideList = false,
}: AudioRecorderProps) {
  const { audioNotes, loadingTopics, createAudioNote, appendAudioChunk, addFinalizedAudioNote } = useAudioStore();

  const notes = audioNotes[topicId] || [];
  const hasAudio = notes.length > 0;
  const isLoading = loadingTopics.includes(topicId);

  // State
  const [isRecording, setIsRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [internalShowList, setInternalShowList] = useState(!compact);
  const [checkpointCount, setCheckpointCount] = useState(0);

  const isListOpen = controlledShowList !== undefined ? controlledShowList : internalShowList;

  const toggleList = (next?: boolean) => {
    if (onToggleList) {
      onToggleList(next);
    } else {
      setInternalShowList(typeof next === 'boolean' ? next : !internalShowList);
    }
  };

  // Refs
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const checkpointTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const autoStopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const recordingStartRef = useRef<number>(0);
  const lastCheckpointRef = useRef<number>(0);
  const activeNoteIdRef = useRef<string | null>(null);
  const mimeTypeRef = useRef<string>('audio/webm;codecs=opus');
  const isSavingRef = useRef(false);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (checkpointTimerRef.current) clearInterval(checkpointTimerRef.current);
      if (autoStopTimerRef.current) clearTimeout(autoStopTimerRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  // ── Flush accumulated chunks as a checkpoint ──────────────
  const flushChunks = useCallback(async () => {
    if (isSavingRef.current) return;
    if (!activeNoteIdRef.current) return;
    if (chunksRef.current.length === 0) return;

    isSavingRef.current = true;
    const chunksCopy = [...chunksRef.current];
    chunksRef.current = [];

    const now = Date.now();
    const chunkDuration = (now - lastCheckpointRef.current) / 1000;
    lastCheckpointRef.current = now;

    try {
      const blob = new Blob(chunksCopy, { type: mimeTypeRef.current });
      await appendAudioChunk(topicId, activeNoteIdRef.current, blob, chunkDuration);
      setCheckpointCount((c) => c + 1);
    } catch (err) {
      console.error('Checkpoint save failed', err);
    } finally {
      isSavingRef.current = false;
    }
  }, [topicId, appendAudioChunk]);

  // ── Stop + final save ─────────────────────────────────────
  const stopAndSave = useCallback(async () => {
    // Clear all timers
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (checkpointTimerRef.current) {
      clearInterval(checkpointTimerRef.current);
      checkpointTimerRef.current = null;
    }
    if (autoStopTimerRef.current) {
      clearTimeout(autoStopTimerRef.current);
      autoStopTimerRef.current = null;
    }

    // Stop the MediaRecorder
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }

    // Stop mic
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }

    await new Promise((resolve) => setTimeout(resolve, 100));

    // Flush remaining chunks
    if (activeNoteIdRef.current) {
      const remainingChunks = [...chunksRef.current];
      chunksRef.current = [];
      const chunkDuration = (Date.now() - lastCheckpointRef.current) / 1000;

      try {
        const blob = new Blob(remainingChunks, { type: mimeTypeRef.current });
        const finalNote = await appendAudioChunk(topicId, activeNoteIdRef.current, blob, chunkDuration);
        if (finalNote) {
          addFinalizedAudioNote(topicId, finalNote);
        }
      } catch (err) {
        console.error('Final chunk save failed', err);
      }
    }

    activeNoteIdRef.current = null;
    setIsRecording(false);
    setCheckpointCount(0);
    toggleList(true); // Open the list automatically so the user sees their new recording

    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('toast', {
          detail: { message: 'Audio note saved', type: 'success' },
        })
      );
    }
  }, [topicId, appendAudioChunk, addFinalizedAudioNote]);

  // ── Start Recording ───────────────────────────────────────
  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : 'audio/mp4';

      mimeTypeRef.current = mimeType;

      const noteId = await createAudioNote(topicId, mimeType);
      activeNoteIdRef.current = noteId;

      const mediaRecorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = () => {};

      mediaRecorder.start(250);
      setElapsed(0);
      setCheckpointCount(0);
      setIsRecording(true);

      recordingStartRef.current = Date.now();
      lastCheckpointRef.current = Date.now();

      timerRef.current = setInterval(() => {
        const currentElapsed = Math.floor((Date.now() - recordingStartRef.current) / 1000);
        setElapsed(currentElapsed);
      }, 250);

      checkpointTimerRef.current = setInterval(() => {
        flushChunks();
      }, CHECKPOINT_INTERVAL * 1000);

      autoStopTimerRef.current = setTimeout(() => {
        stopAndSave();
      }, MAX_DURATION * 1000);
    } catch (err) {
      console.error('Microphone access denied', err);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('toast', { detail: { message: 'Microphone access denied', type: 'error' } })
        );
      }
    }
  }, [topicId, createAudioNote, flushChunks, stopAndSave]);

  const progressPercent = (elapsed / MAX_DURATION) * 100;

  return (
    <div className="flex w-fit min-w-0 max-w-full flex-col gap-2">
      {/* ── Action Bar ──────────────────────────────────────── */}
      {/* Live controls are rendered in place, never inside a presence animation. */}
      <div className="flex w-fit min-w-0 max-w-full flex-wrap items-center gap-2">
        {isLoading && (
          <div role="status" className="flex animate-fade items-center gap-2 text-ink-soft">
            <Loader2 className="h-4 w-4 animate-spin text-rose" aria-hidden="true" />
            <span className="text-xs font-semibold">Saving…</span>
          </div>
        )}

        {!isLoading && !isRecording && (
          <button
            type="button"
            onClick={startRecording}
            className="btn btn-outline btn-sm shrink-0"
            title={`Record audio for ${topicName}`}
          >
            <Mic className="h-4 w-4" aria-hidden="true" />
            <span>Record</span>
          </button>
        )}

        {/* ── Recording State ────────────────────────────── */}
        {!isLoading && isRecording && (
          <div
            role="group"
            aria-label={`Recording audio for ${topicName}`}
            className="flex min-w-0 max-w-full flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl bg-berry-soft py-1.5 pl-3.5 pr-1.5 text-berry-ink"
          >
            <span className="live-dot text-berry" aria-hidden="true" />

            <span className="num text-sm font-bold">
              {formatTime(elapsed)} / {formatTime(MAX_DURATION)}
            </span>

            <span className="flex h-4 items-end gap-0.5" aria-hidden="true">
              {[0, 1, 2, 3].map((bar) => (
                <span
                  key={bar}
                  className="audio-wave-bar h-full w-0.5 rounded-full bg-berry"
                  style={{ animationDelay: `${bar * 0.16}s` }}
                />
              ))}
            </span>

            <div
              className="meter tone-berry w-14"
              role="progressbar"
              aria-label="Recording length used"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(Math.min(progressPercent, 100))}
            >
              <div
                className="meter-fill meter-fill-tone transition-[width] duration-300 ease-linear"
                style={{ width: `${Math.min(progressPercent, 100)}%` }}
              />
            </div>

            {checkpointCount > 0 && (
              <span className="tag tag-sage num" title={`${checkpointCount} checkpoint(s) saved`}>
                <Check weight="bold" aria-hidden="true" />
                {checkpointCount}
                <span className="sr-only"> checkpoint(s) saved</span>
              </span>
            )}

            <button
              type="button"
              onClick={stopAndSave}
              className="hit record-pulse ml-auto flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-danger text-on-danger transition-transform duration-300 ease-out hover:scale-105 active:scale-95"
              title="End recording & save"
              aria-label="End recording and save"
            >
              <Stop className="h-4 w-4" weight="fill" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Global Play Button if has audio */}
        {hasAudio && !isRecording && (
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            {onPlayGlobal && (
              <button
                type="button"
                onClick={() => onPlayGlobal()}
                className="btn btn-ghost btn-sm shrink-0"
                title="Play all audio notes for this topic"
              >
                <Play className="h-3.5 w-3.5" weight="fill" aria-hidden="true" />
                <span>Play All</span>
              </button>
            )}

            {/* Audio Notes Toggle Button */}
            <button
              type="button"
              onClick={() => toggleList()}
              aria-expanded={isListOpen}
              className={cn('btn btn-sm shrink-0', isListOpen ? 'btn-ink' : 'btn-outline')}
              title={isListOpen ? 'Hide audio notes' : `Show ${notes.length} audio note${notes.length === 1 ? '' : 's'}`}
            >
              <Headphones className="h-4 w-4" aria-hidden="true" />
              <span>{isListOpen ? 'Hide Audio' : `Audio (${notes.length})`}</span>
              <ChevronDown
                className={cn('h-3.5 w-3.5 transition-transform duration-300 ease-out', isListOpen && 'rotate-180')}
                weight="bold"
                aria-hidden="true"
              />
            </button>
          </div>
        )}
      </div>

      {/* Standalone fallback list (only when hideList is false) */}
      {!hideList && (
        <AnimatePresence>
          {hasAudio && isListOpen && (
            <AudioNotesList
              topicId={topicId}
              topicName={topicName}
              onPlayGlobal={onPlayGlobal}
              onClose={() => toggleList(false)}
            />
          )}
        </AnimatePresence>
      )}
    </div>
  );
}

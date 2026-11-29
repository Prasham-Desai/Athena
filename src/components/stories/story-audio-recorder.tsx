'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Mic, Stop, Check, Loader2 } from '@/components/ui/icons';
import { useStoriesStore } from '@/store/stories-store';

interface StoryAudioRecorderProps {
  storyId: string;
  compact?: boolean;
  onSuccess?: () => void;
}

const MAX_DURATION = 300; // 5 minutes in seconds
const CHECKPOINT_INTERVAL = 20; // seconds

/** Resting heights (percent) of the bars in the live waveform. */
const WAVE_BARS = [45, 80, 60, 100, 70, 40, 90, 55, 75, 35, 85, 50];

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function StoryAudioRecorder({ storyId, compact = true, onSuccess }: StoryAudioRecorderProps) {
  const { loadingStoryIds, createStoryAudioNote, appendStoryAudioChunk, addFinalizedStoryAudio } = useStoriesStore();

  const isLoading = loadingStoryIds.includes(storyId);

  // State
  const [isRecording, setIsRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [checkpointCount, setCheckpointCount] = useState(0);

  // Refs
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const checkpointTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const autoStopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const recordingStartRef = useRef<number>(0);
  const lastCheckpointRef = useRef<number>(0);
  const activeAudioIdRef = useRef<string | null>(null);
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
    if (!activeAudioIdRef.current) return;
    if (chunksRef.current.length === 0) return;

    isSavingRef.current = true;
    const chunksCopy = [...chunksRef.current];
    chunksRef.current = [];

    const now = Date.now();
    const chunkDuration = (now - lastCheckpointRef.current) / 1000;
    lastCheckpointRef.current = now;

    try {
      const blob = new Blob(chunksCopy, { type: mimeTypeRef.current });
      await appendStoryAudioChunk(storyId, activeAudioIdRef.current, blob, chunkDuration);
      setCheckpointCount((c) => c + 1);
    } catch (err) {
      console.error('Checkpoint save failed', err);
    } finally {
      isSavingRef.current = false;
    }
  }, [storyId, appendStoryAudioChunk]);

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

    // Wait a tick for final ondataavailable to fire
    await new Promise((resolve) => setTimeout(resolve, 100));

    // Flush remaining chunks (even if empty, to get the final metadata)
    if (activeAudioIdRef.current) {
      const remainingChunks = [...chunksRef.current];
      chunksRef.current = [];

      const chunkDuration = (Date.now() - lastCheckpointRef.current) / 1000;

      try {
        const blob = new Blob(remainingChunks, { type: mimeTypeRef.current });
        const finalStory = await appendStoryAudioChunk(storyId, activeAudioIdRef.current, blob, chunkDuration);
        
        if (finalStory) {
          addFinalizedStoryAudio(finalStory);
        }
      } catch (err) {
        console.error('Final chunk save failed', err);
      }
    }

    activeAudioIdRef.current = null;
    setIsRecording(false);
    setCheckpointCount(0);

    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('toast', {
          detail: { message: 'Story audio saved', type: 'success' },
        })
      );
    }

    if (onSuccess) onSuccess();
  }, [storyId, appendStoryAudioChunk, onSuccess]);

  // ── Start Recording ───────────────────────────────────────
  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : 'audio/mp4';

      mimeTypeRef.current = mimeType;

      // Reserve a DB row immediately
      const audioId = await createStoryAudioNote(storyId, mimeType);
      activeAudioIdRef.current = audioId;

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

      // Elapsed timer (UI update)
      timerRef.current = setInterval(() => {
        const currentElapsed = Math.floor((Date.now() - recordingStartRef.current) / 1000);
        setElapsed(currentElapsed);
      }, 250);

      // 20-second checkpoint timer
      checkpointTimerRef.current = setInterval(() => {
        flushChunks();
      }, CHECKPOINT_INTERVAL * 1000);

      // 5-minute auto-stop
      autoStopTimerRef.current = setTimeout(() => {
        stopAndSave();
      }, MAX_DURATION * 1000);
    } catch (err) {
      console.error('Microphone access denied', err);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('toast', {
            detail: { message: 'Microphone access denied', type: 'error' },
          })
        );
      }
    }
  }, [storyId, createStoryAudioNote, flushChunks, stopAndSave]);

  // ── Render ─────────────────────────────────────────────────
  const progressPercent = (elapsed / MAX_DURATION) * 100;

  // No presence or entrance wrapper around these states: the recorder must
  // never be remounted while the microphone is live.
  return (
    <div className={compact ? 'mt-1' : 'mt-2'}>
      {/* ── Loading ──────────────────────────────────────── */}
      {isLoading && (
        <p role="status" className="flex items-center gap-2 text-sm text-ink-soft">
          <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
          Saving…
        </p>
      )}

      {/* ── Idle: Mic button ─────────────────────────────── */}
      {!isLoading && !isRecording && (
        <div className="well flex flex-wrap items-center gap-x-4 gap-y-3 p-4">
          <p className="min-w-0 flex-1 basis-40 text-sm text-ink-soft">
            Up to <span className="num font-semibold text-ink">{formatTime(MAX_DURATION)}</span> per recording.
            Audio is saved every <span className="num">{CHECKPOINT_INTERVAL}</span> seconds as you go.
          </p>
          <button
            type="button"
            onClick={startRecording}
            className="btn btn-danger-outline btn-sm shrink-0"
            title="Record Story Audio"
          >
            <Mic className="h-4 w-4" weight="fill" aria-hidden="true" />
            Record Audio
          </button>
        </div>
      )}

      {/* ── Recording ────────────────────────────────────── */}
      {!isLoading && isRecording && (
        <div className="card-jewel rounded-2xl p-4" role="group" aria-label="Recording in progress">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <div className="flex min-w-0 items-center gap-2.5">
              {/* Pulsing mic */}
              <span
                className="record-pulse flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15"
                aria-hidden="true"
              >
                <Mic className="h-4 w-4" weight="fill" />
              </span>
              <p className="eyebrow flex min-w-0 items-center gap-2 text-white/80">
                <span className="live-dot text-white" aria-hidden="true" />
                Recording
              </p>
            </div>

            {/* Checkpoint indicator */}
            {checkpointCount > 0 && (
              <span className="tag num bg-white/15 text-white" title={`${checkpointCount} checkpoint(s) saved`}>
                <Check weight="bold" aria-hidden="true" />
                {checkpointCount} saved
              </span>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
            {/* Time display: elapsed / max */}
            <p className="num min-w-0 text-sm text-white/80">
              <span className="figure text-3xl text-white">{formatTime(elapsed)}</span>
              <span className="ml-1.5">/ {formatTime(MAX_DURATION)}</span>
            </p>

            {/* Waveform bars */}
            <div className="flex h-8 shrink-0 items-end gap-1" aria-hidden="true">
              {WAVE_BARS.map((height, i) => (
                <span
                  key={i}
                  className="audio-wave-bar block w-1 rounded-full bg-white/80"
                  style={{ height: `${height}%`, animationDelay: `${i * 0.09}s` }}
                />
              ))}
            </div>
          </div>

          {/* Progress towards the recording limit */}
          <div
            role="progressbar"
            aria-label="Recording time used"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(Math.min(progressPercent, 100))}
            className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/20"
          >
            <div
              className="h-full rounded-full bg-white transition-[width] duration-300 ease-out"
              style={{ width: `${Math.min(progressPercent, 100)}%` }}
            />
          </div>

          {/* Stop button */}
          <button
            type="button"
            onClick={stopAndSave}
            className="btn btn-white btn-block mt-4"
            title="End recording & save"
          >
            <Stop className="h-4 w-4" weight="fill" aria-hidden="true" />
            Stop &amp; save
          </button>
        </div>
      )}
    </div>
  );
}

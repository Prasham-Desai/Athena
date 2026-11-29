'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, SkipBack, SkipForward, X, Repeat, CheckCircle2 } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

interface PlaylistItem {
  topicId: string;
  topicName: string;
  noteId: string;
  duration?: number;
}

interface AudioAutoplayBarProps {
  playlist: PlaylistItem[];
  isActive: boolean;
  onClose: () => void;
  startIndex?: number;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const PLAYBACK_SPEEDS = [1, 1.5, 2, 0.5] as const;
type PlaybackSpeed = (typeof PLAYBACK_SPEEDS)[number];

function formatSpeed(speed: number): string {
  return `${speed}x`;
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function AudioAutoplayBar({ playlist, isActive, onClose, startIndex = 0 }: AudioAutoplayBarProps) {
  const [currentIndex, setCurrentIndex] = useState(startIndex);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showComplete, setShowComplete] = useState(false);
  const [isAutoPlayEnabled, setIsAutoPlayEnabled] = useState(true);

  // Playback speed state (1x -> 1.5x -> 2x -> 0.5x -> 1x)
  const [playbackSpeed, setPlaybackSpeed] = useState<PlaybackSpeed>(1);
  const playbackSpeedRef = useRef<PlaybackSpeed>(1);

  // We need a ref for isAutoPlayEnabled to use inside the closure
  const isAutoPlayRef = useRef(isAutoPlayEnabled);
  useEffect(() => {
    isAutoPlayRef.current = isAutoPlayEnabled;
  }, [isAutoPlayEnabled]);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const completeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const currentTrack = playlist[currentIndex] ?? null;

  // ── Audio element setup ────────────────────────────────────
  const loadTrack = useCallback(
    (index: number, autoplay = true) => {
      if (index < 0 || index >= playlist.length) return;

      const track = playlist[index];
      let audio = audioRef.current;
      
      if (!audio) {
        audio = new Audio();
        audioRef.current = audio;
      } else {
        audio.pause();
      }

      // Reset playback speed to 1x for a new note
      setPlaybackSpeed(1);
      playbackSpeedRef.current = 1;
      audio.playbackRate = 1;

      audio.src = `/api/audio-notes/${track.noteId}`;
      audio.load();

      audio.onplay = () => {
        if (audio) {
          audio.playbackRate = playbackSpeedRef.current;
        }
      };

      audio.onloadedmetadata = () => {
        // Only update if duration is actually valid and track.duration is missing
        if (audio && audio.duration && isFinite(audio.duration) && !track.duration) {
          setDuration(audio.duration);
        }
      };

      audio.ontimeupdate = () => {
        if (audio) setCurrentTime(audio.currentTime);
      };

      audio.onended = () => {
        if (isAutoPlayRef.current) {
          if (index < playlist.length - 1) {
            loadTrack(index + 1, true);
          } else {
            setIsPlaying(false);
            setShowComplete(true);
            completeTimerRef.current = setTimeout(() => {
              setShowComplete(false);
              onClose();
            }, 2000);
          }
        } else {
          setIsPlaying(false);
          setCurrentTime(0);
        }
      };

      audio.onerror = () => {
        console.error('Failed to load audio for topic:', track.topicName);
        if (isAutoPlayRef.current) {
          if (index < playlist.length - 1) {
            loadTrack(index + 1, true);
          } else {
            setIsPlaying(false);
          }
        } else {
          setIsPlaying(false);
        }
      };

      setCurrentIndex(index);
      setCurrentTime(0);
      setDuration(track.duration || 0);

      if (autoplay) {
        audio.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [playlist]
  );

  // Start playback when bar becomes active or startIndex changes
  useEffect(() => {
    if (isActive && playlist.length > 0) {
      setShowComplete(false);
      setCurrentIndex(startIndex);
      loadTrack(startIndex, true);
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      if (completeTimerRef.current) {
        clearTimeout(completeTimerRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActive, startIndex]);

  // ── Controls ───────────────────────────────────────────────
  const togglePlay = useCallback(() => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.playbackRate = playbackSpeedRef.current;
      audioRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  }, [isPlaying]);

  // Instagram-style speed cycle: 1x -> 1.5x -> 2x -> 0.5x -> 1x
  const handleToggleSpeed = useCallback(() => {
    const currIndex = PLAYBACK_SPEEDS.indexOf(playbackSpeedRef.current);
    const nextIndex = (currIndex + 1) % PLAYBACK_SPEEDS.length;
    const nextSpeed = PLAYBACK_SPEEDS[nextIndex];

    setPlaybackSpeed(nextSpeed);
    playbackSpeedRef.current = nextSpeed;

    if (audioRef.current) {
      audioRef.current.playbackRate = nextSpeed;
    }
  }, []);

  const handlePrev = useCallback(() => {
    if (currentIndex > 0) {
      loadTrack(currentIndex - 1);
    } else if (audioRef.current) {
      // Restart current track
      audioRef.current.currentTime = 0;
    }
  }, [currentIndex, loadTrack]);

  const handleNext = useCallback(() => {
    if (currentIndex < playlist.length - 1) {
      loadTrack(currentIndex + 1);
    } else {
      if (isAutoPlayRef.current) {
        setIsPlaying(false);
        setShowComplete(true);
        completeTimerRef.current = setTimeout(() => {
          setShowComplete(false);
          onClose();
        }, 2000);
      } else {
        setIsPlaying(false);
        setCurrentTime(0);
      }
    }
  }, [currentIndex, playlist.length, loadTrack, onClose]);

  const handleClose = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.playbackRate = 1;
    }
    setPlaybackSpeed(1);
    playbackSpeedRef.current = 1;
    setIsPlaying(false);
    onClose();
  }, [onClose]);

  // ── Progress click ─────────────────────────────────────────
  const handleProgressClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!audioRef.current || !duration) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      audioRef.current.currentTime = ratio * duration;
      setCurrentTime(audioRef.current.currentTime);
    },
    [duration]
  );

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  // ── Render ─────────────────────────────────────────────────
  return (
    <AnimatePresence>
      {isActive && (
        <motion.div
          initial={{ y: 48, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 48, opacity: 0 }}
          transition={{ duration: 0.5, ease: EASE }}
          role="region"
          aria-label="Audio notes player"
          className="above-bottom-nav pointer-events-none fixed inset-x-3 z-[var(--z-popover)] flex justify-center sm:inset-x-6 nav:bottom-6"
        >
          <div className="popover pointer-events-auto flex w-full max-w-2xl flex-col gap-2 rounded-3xl px-4 py-3 sm:flex-row sm:items-center sm:gap-4 sm:rounded-full sm:py-2 sm:pl-7 sm:pr-3">
            {/* Track info and seek bar */}
            <div className="min-w-0 flex-1">
              <AnimatePresence mode="wait">
                {showComplete ? (
                  <motion.p
                    key="complete"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.25, ease: EASE }}
                    className="flex items-center gap-2 text-sm font-bold text-sage-ink"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0" weight="fill" aria-hidden="true" />
                    Playlist complete
                  </motion.p>
                ) : currentTrack ? (
                  <motion.div
                    key={currentTrack.topicId}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.25, ease: EASE }}
                    className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5"
                  >
                    <p
                      className="line-clamp-2 min-w-0 grow basis-40 text-sm font-bold text-ink wrap-anywhere sm:line-clamp-1"
                      title={currentTrack.topicName}
                    >
                      {currentTrack.topicName}
                    </p>
                    <p className="num shrink-0 text-xs font-semibold text-ink-soft">
                      <span>
                        {formatTime(currentTime)} / {formatTime(duration)}
                      </span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span>
                        {currentIndex + 1} / {playlist.length}
                      </span>
                    </p>
                  </motion.div>
                ) : null}
              </AnimatePresence>

              {/* The whole strip is the seek target; the meter is its visible part. */}
              <div className="cursor-pointer py-2" onClick={handleProgressClick} title="Seek">
                <div className="meter">
                  <div
                    className="meter-fill transition-[width] duration-200 ease-linear"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Controls */}
            <div className="flex shrink-0 flex-wrap items-center justify-center gap-1 sm:gap-1.5">
              {/* Auto Play Toggle */}
              <button
                type="button"
                onClick={() => setIsAutoPlayEnabled(!isAutoPlayEnabled)}
                aria-pressed={isAutoPlayEnabled}
                aria-label="Auto-play"
                className={cn('btn btn-ghost btn-icon btn-sm', isAutoPlayEnabled && 'bg-rose-soft text-rose-ink')}
                title={isAutoPlayEnabled ? "Auto-play: ON" : "Auto-play: OFF"}
              >
                <Repeat className="h-4 w-4" weight={isAutoPlayEnabled ? 'bold' : 'regular'} aria-hidden="true" />
              </button>

              {/* Previous */}
              <button
                type="button"
                onClick={handlePrev}
                disabled={currentIndex === 0}
                aria-label="Previous audio note"
                title="Previous"
                className="btn btn-ghost btn-icon btn-sm"
              >
                <SkipBack className="h-4 w-4" weight="fill" aria-hidden="true" />
              </button>

              {/* Play / Pause */}
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                title={isPlaying ? 'Pause' : 'Play'}
                className="btn btn-primary btn-icon"
              >
                {isPlaying ? (
                  <Pause className="h-5 w-5" weight="fill" aria-hidden="true" />
                ) : (
                  <Play className="h-5 w-5" weight="fill" aria-hidden="true" />
                )}
              </button>

              {/* Next */}
              <button
                type="button"
                onClick={handleNext}
                disabled={currentIndex >= playlist.length - 1}
                aria-label="Next audio note"
                title="Next"
                className="btn btn-ghost btn-icon btn-sm"
              >
                <SkipForward className="h-4 w-4" weight="fill" aria-hidden="true" />
              </button>

              {/* Instagram-Style Audio Playback Speed Control */}
              <button
                type="button"
                onClick={handleToggleSpeed}
                className={cn(
                  'btn btn-ghost btn-sm num min-w-11 select-none px-2.5',
                  playbackSpeed !== 1 && 'bg-rose-soft text-rose-ink',
                )}
                title={`Playback speed: ${formatSpeed(playbackSpeed)} (click to cycle: 1x → 1.5x → 2x → 0.5x)`}
                aria-label={`Playback speed: ${formatSpeed(playbackSpeed)}`}
              >
                <span>{formatSpeed(playbackSpeed)}</span>
              </button>

              {/* Close */}
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close audio player"
                title="Close"
                className="btn btn-ghost btn-icon btn-sm"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

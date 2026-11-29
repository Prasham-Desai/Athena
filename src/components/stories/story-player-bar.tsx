'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, SkipBack, SkipForward, Headphones, X } from '@/components/ui/icons';
import { Story } from '@/types';
import { useStoriesStore } from '@/store/stories-store';

interface StoryPlayerBarProps {
  playlist: Story[];
  isActive: boolean;
  onClose: () => void;
  startIndex?: number;
  startAudioIndex?: number;
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function StoryPlayerBar({ playlist, isActive, onClose, startIndex = 0, startAudioIndex = 0 }: StoryPlayerBarProps) {
  const [currentStoryIndex, setCurrentStoryIndex] = useState(startIndex);
  const [currentAudioIndex, setCurrentAudioIndex] = useState(startAudioIndex);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  
  const { getStoryAudioUrl } = useStoriesStore();
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const currentStory = playlist[currentStoryIndex] ?? null;
  const currentAudio = currentStory?.audios?.[currentAudioIndex] ?? null;

  // ── Audio element setup ────────────────────────────────────
  const loadTrack = useCallback(
    (storyIdx: number, audioIdx: number, autoplay = true) => {
      if (storyIdx < 0 || storyIdx >= playlist.length) return;
      const story = playlist[storyIdx];
      
      if (!story.audios || story.audios.length === 0) {
        setIsPlaying(false);
        return; // No audio for this story
      }
      
      if (audioIdx < 0 || audioIdx >= story.audios.length) return;
      const audioSegment = story.audios[audioIdx];

      let audio = audioRef.current;
      
      if (!audio) {
        audio = new Audio();
        audioRef.current = audio;
      } else {
        audio.pause();
      }

      audio.src = getStoryAudioUrl(story.id, audioSegment.id);
      audio.load();

      audio.onloadedmetadata = () => {
        if (audio && audio.duration && isFinite(audio.duration)) {
          setDuration(audio.duration);
        }
      };

      audio.ontimeupdate = () => {
        if (audio) setCurrentTime(audio.currentTime);
      };

      audio.onended = () => {
        // Auto-play next segment or story
        if (audioIdx < story.audios!.length - 1) {
          loadTrack(storyIdx, audioIdx + 1, true);
        } else if (storyIdx < playlist.length - 1) {
          loadTrack(storyIdx + 1, 0, true);
        } else {
          setIsPlaying(false);
          setCurrentTime(0);
        }
      };

      audio.onerror = () => {
        console.error('Failed to load audio segment for story:', story.title);
        setIsPlaying(false);
      };

      setCurrentStoryIndex(storyIdx);
      setCurrentAudioIndex(audioIdx);
      setCurrentTime(0);
      setDuration(audioSegment.duration_seconds || 0);

      if (autoplay) {
        audio.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [playlist, getStoryAudioUrl]
  );

  // Start playback when bar becomes active or startIndex changes
  useEffect(() => {
    if (isActive && playlist.length > 0) {
      setCurrentStoryIndex(startIndex);
      setCurrentAudioIndex(startAudioIndex);
      loadTrack(startIndex, startAudioIndex, true);
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActive, startIndex, startAudioIndex]);

  // ── Controls ───────────────────────────────────────────────
  const togglePlay = useCallback(() => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  }, [isPlaying]);

  const handlePrev = useCallback(() => {
    if (currentAudioIndex > 0) {
      loadTrack(currentStoryIndex, currentAudioIndex - 1);
    } else if (currentStoryIndex > 0) {
      const prevStory = playlist[currentStoryIndex - 1];
      const prevAudioCount = prevStory.audios?.length || 1;
      loadTrack(currentStoryIndex - 1, prevAudioCount - 1);
    } else if (audioRef.current) {
      audioRef.current.currentTime = 0;
    }
  }, [currentStoryIndex, currentAudioIndex, loadTrack, playlist]);

  const handleNext = useCallback(() => {
    if (currentStory && currentAudioIndex < (currentStory.audios?.length || 0) - 1) {
      loadTrack(currentStoryIndex, currentAudioIndex + 1);
    } else if (currentStoryIndex < playlist.length - 1) {
      loadTrack(currentStoryIndex + 1, 0);
    } else {
      setIsPlaying(false);
      setCurrentTime(0);
    }
  }, [currentStoryIndex, currentAudioIndex, playlist.length, loadTrack, currentStory]);

  const handleClose = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setIsPlaying(false);
    onClose();
  }, [onClose]);

  // ── Seek ───────────────────────────────────────────────────
  // The progress bar is a range input (0–100), so it can be dragged and
  // driven from the keyboard; the seek maths is unchanged.
  const handleSeek = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (!audioRef.current || !duration) return;
      const ratio = Math.max(0, Math.min(1, Number(e.target.value) / 100));
      audioRef.current.currentTime = ratio * duration;
      setCurrentTime(audioRef.current.currentTime);
    },
    [duration]
  );

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;
  const seekPercent = Math.max(0, Math.min(100, progressPercent));

  // ── Render ─────────────────────────────────────────────────
  // The audio element lives in a ref on this component, outside the animated
  // bar, so showing or hiding the bar never remounts playback.
  return (
    <AnimatePresence>
      {isActive && currentStory && currentAudio && (
        <motion.div
          role="region"
          aria-label="Story player"
          initial={{ y: 32, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 32, opacity: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="above-bottom-nav pointer-events-none fixed inset-x-0 z-[var(--z-popover)] flex justify-center px-3 sm:px-6 nav:bottom-6"
        >
          <div className="popover pointer-events-auto w-full min-w-0 max-w-2xl rounded-3xl px-3.5 py-3 sm:px-5 sm:py-3.5">
            {/* Progress */}
            <div className="flex items-center gap-2.5">
              <span className="num shrink-0 text-xs text-ink-soft">{formatTime(currentTime)}</span>
              <input
                type="range"
                min={0}
                max={100}
                step={0.1}
                value={seekPercent}
                onChange={handleSeek}
                aria-label="Seek"
                aria-valuetext={`${formatTime(currentTime)} of ${formatTime(duration)}`}
                className="range min-w-0 flex-1 bg-no-repeat"
                style={{
                  backgroundImage: 'linear-gradient(90deg, var(--plum), var(--rose))',
                  backgroundSize: `${seekPercent}% 100%`,
                }}
              />
              <span className="num shrink-0 text-xs text-ink-soft">{formatTime(duration)}</span>
            </div>

            <div className="mt-2 flex items-center gap-2 sm:gap-3">
              {/* Playing indicator */}
              <span className="orb orb-sm tone-rose hidden sm:inline-flex" aria-hidden="true">
                {isPlaying ? (
                  <span className="flex h-4 items-end gap-0.5">
                    {[0, 1, 2, 3].map((i) => (
                      <span
                        key={i}
                        className="audio-wave-bar block h-full w-0.5 rounded-full bg-rose"
                        style={{ animationDelay: `${i * 0.16}s` }}
                      />
                    ))}
                  </span>
                ) : (
                  <Headphones weight="fill" />
                )}
              </span>

              {/* Track info */}
              <div className="min-w-0 flex-1">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentAudio.id}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                    className="min-w-0"
                  >
                    <p className="truncate text-sm font-semibold text-ink sm:text-base">
                      {currentStory.title}
                    </p>
                    <p className="num mt-0.5 truncate text-xs text-ink-soft">
                      Part {currentAudioIndex + 1}
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      Story {currentStoryIndex + 1} / {playlist.length}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Controls */}
              <div className="flex shrink-0 items-center gap-0.5 sm:gap-1.5">
                {/* Previous (the narrowest phones keep play, next and close) */}
                <button
                  type="button"
                  onClick={handlePrev}
                  disabled={currentStoryIndex === 0 && currentAudioIndex === 0}
                  aria-label="Previous part"
                  className="btn btn-ghost btn-icon btn-sm hidden min-[23.5rem]:inline-flex"
                >
                  <SkipBack className="h-4 w-4" weight="fill" />
                </button>

                {/* Play / Pause */}
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={isPlaying ? 'Pause' : 'Play'}
                  className="btn btn-primary btn-icon"
                >
                  {isPlaying ? (
                    <Pause className="h-5 w-5" weight="fill" />
                  ) : (
                    <Play className="h-5 w-5" weight="fill" />
                  )}
                </button>

                {/* Next */}
                <button
                  type="button"
                  onClick={handleNext}
                  disabled={currentStoryIndex >= playlist.length - 1 && currentAudioIndex >= ((currentStory.audios?.length || 1) - 1)}
                  aria-label="Next part"
                  className="btn btn-ghost btn-icon btn-sm"
                >
                  <SkipForward className="h-4 w-4" weight="fill" />
                </button>

                {/* Close */}
                <button
                  type="button"
                  onClick={handleClose}
                  aria-label="Close player"
                  className="btn btn-ghost btn-icon btn-sm"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

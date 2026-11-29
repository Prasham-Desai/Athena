'use client';

import { Story } from '@/types';
import { Headphones, Edit2, Trash2, Play, Plus, Clock } from '@/components/ui/icons';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { useStoriesStore } from '@/store/stories-store';
import { StoryAudioRecorder } from './story-audio-recorder';
import { ConfirmModal } from '@/components/shared/confirm-modal';

interface StoryCardProps {
  story: Story;
  onEdit: (story: Story) => void;
  onPlay: (story: Story, audioIndex?: number) => void;
  isActive?: boolean;
}

function formatTime(seconds: number | null): string {
  if (!seconds) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function StoryCard({ story, onEdit, onPlay, isActive }: StoryCardProps) {
  const { deleteStory, deleteStoryAudio } = useStoriesStore();
  const [isRecording, setIsRecording] = useState(false);
  const [confirmState, setConfirmState] = useState<{ title: string; message: string; onConfirm: () => void } | null>(null);

  const handleDelete = () => {
    setConfirmState({
      title: 'Delete Story',
      message: 'Are you sure you want to delete this story? This action cannot be undone.',
      onConfirm: async () => {
        await deleteStory(story.id);
      }
    });
  };

  const totalDuration = story.audios?.reduce((sum, a) => sum + a.duration_seconds, 0) || 0;
  const hasAudio = story.audios && story.audios.length > 0;
  const partCount = story.audios?.length || 0;
  const titleId = `story-${story.id}-title`;

  return (
    <article
      aria-labelledby={titleId}
      className={cn(
        'card card-lift group flex h-full min-w-0 flex-col p-5 sm:p-6',
        isActive && 'border-rose/50',
      )}
    >
      {/* Header: badge and actions (always visible, so they work on touch) */}
      <div className="flex items-start justify-between gap-3">
        <span className="orb tone-rose" aria-hidden="true">
          <Headphones weight="fill" />
        </span>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => onEdit(story)}
            className="btn btn-ghost btn-icon btn-sm"
            aria-label={`Edit ${story.title}`}
            title="Edit"
          >
            <Edit2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="btn btn-ghost btn-icon btn-sm"
            aria-label={`Delete ${story.title}`}
            title="Delete"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="mt-4 min-w-0">
        {isActive && (
          <p className="eyebrow mb-2 flex items-center gap-2 text-rose-ink">
            <span className="live-dot" aria-hidden="true" />
            Now playing
          </p>
        )}
        <h2 id={titleId} className="display text-xl text-ink wrap-anywhere">
          {story.title}
        </h2>
        <p className="mt-2 line-clamp-3 text-sm text-ink-soft wrap-anywhere">
          {story.description || 'No description provided.'}
        </p>
      </div>

      {/* Audio count and total duration */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="tag tag-rose num">
          <Headphones weight="fill" aria-hidden="true" />
          {partCount} {partCount === 1 ? 'part' : 'parts'}
        </span>
        <span className="tag tag-neutral num">
          <Clock aria-hidden="true" />
          <span className="sr-only">Total Duration: </span>
          {formatTime(totalDuration)}
        </span>
      </div>

      {/* Audio List Area (scrolls inside itself when a story has many parts) */}
      <div className="mt-4 min-w-0 flex-1">
        {hasAudio ? (
          <ul className="ledger max-h-64 overflow-y-auto border-t border-line">
            {story.audios.map((audio, index) => (
              <li key={audio.id} className="flex min-w-0 items-center gap-3 py-2.5">
                <button
                  type="button"
                  onClick={() => onPlay(story, index)}
                  className="btn btn-outline btn-icon btn-sm shrink-0"
                  aria-label={`Play part ${index + 1} of ${story.title}`}
                  title="Play from this part"
                >
                  <Play className="h-3.5 w-3.5" weight="fill" />
                </button>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-ink">Part <span className="num">{index + 1}</span></p>
                  <p className="text-xs text-ink-soft">Audio Segment</p>
                </div>
                <span className="num shrink-0 text-sm font-semibold text-ink-soft">{formatTime(audio.duration_seconds)}</span>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmState({
                      title: 'Delete Audio Segment',
                      message: 'Are you sure you want to delete this audio segment?',
                      onConfirm: () => deleteStoryAudio(story.id, audio.id)
                    });
                  }}
                  className="btn btn-ghost btn-icon btn-sm shrink-0"
                  aria-label={`Delete part ${index + 1} of ${story.title}`}
                  title="Delete segment"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="well px-4 py-6 text-center text-sm text-ink-soft">
            No audio recorded yet.
          </p>
        )}
      </div>

      {/* Add Audio Recorder */}
      {isRecording && (
        <div className="mt-4 min-w-0">
          <StoryAudioRecorder
            storyId={story.id}
            compact={true}
            onSuccess={() => setIsRecording(false)}
          />
        </div>
      )}

      {/* Footer / Controls */}
      <div className="mt-4 flex items-center gap-3 border-t border-line pt-4">
        {!isRecording && (
          <button
            type="button"
            onClick={() => setIsRecording(true)}
            className="btn btn-outline btn-sm"
            title="Add Audio Segment"
          >
            <Plus className="h-4 w-4" weight="bold" aria-hidden="true" />
            Add audio
          </button>
        )}

        <button
          type="button"
          onClick={() => onPlay(story)}
          disabled={!hasAudio}
          className="btn btn-primary btn-icon ml-auto shrink-0"
          aria-label={`Play ${story.title}`}
          title="Play"
        >
          <Play className="h-5 w-5" weight="fill" />
        </button>
      </div>

      <ConfirmModal
        isOpen={!!confirmState}
        onClose={() => setConfirmState(null)}
        onConfirm={confirmState?.onConfirm || (() => {})}
        title={confirmState?.title || ''}
        message={confirmState?.message || ''}
        confirmText="Delete"
      />
    </article>
  );
}

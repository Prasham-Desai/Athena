'use client';

import { useState, useEffect } from 'react';
import { Save, Loader2 } from '@/components/ui/icons';
import { Story } from '@/types';
import { useStoriesStore } from '@/store/stories-store';
import { Modal } from '@/components/ui/modal';

interface StoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingStory?: Story | null;
  defaultType?: 'story' | 'imagination';
}

export function StoryModal({ isOpen, onClose, editingStory, defaultType = 'story' }: StoryModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const { createStory, updateStory } = useStoriesStore();

  useEffect(() => {
    if (isOpen) {
      if (editingStory) {
        setTitle(editingStory.title);
        setDescription(editingStory.description || '');
      } else {
        setTitle('');
        setDescription('');
      }
    }
  }, [isOpen, editingStory]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setIsSaving(true);
    try {
      if (editingStory) {
        await updateStory(editingStory.id, title.trim(), description.trim());
      } else {
        await createStory(title.trim(), description.trim(), defaultType);
      }
      onClose(); // Close the modal upon success
    } catch (error) {
      console.error('Failed to save story details', error);
    } finally {
      setIsSaving(false);
    }
  };

  // Which shelf this entry belongs to: an existing story keeps its own type.
  const type = editingStory ? editingStory.type || 'story' : defaultType;

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      size="sm"
      eyebrow={type === 'imagination' ? 'Imagination' : 'Sleep story'}
      title={editingStory ? 'Edit Story' : 'New Story'}
      footer={
        <>
          <button type="button" onClick={onClose} className="btn btn-outline">
            Cancel
          </button>

          <button
            form="story-form"
            type="submit"
            disabled={!title.trim() || isSaving}
            className="btn btn-primary"
          >
            {isSaving ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="h-4 w-4" aria-hidden="true" />
            )}
            Save Details
          </button>
        </>
      }
    >
      <form id="story-form" onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="story-title" className="field-label">
            Title
          </label>
          <input
            id="story-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., The Calm Forest"
            className="field"
            autoFocus
          />
        </div>

        <div>
          <label htmlFor="story-description" className="field-label">
            Description (Optional)
          </label>
          <textarea
            id="story-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="A brief description of this story..."
            rows={3}
            className="field resize-none"
          />
        </div>
      </form>
    </Modal>
  );
}

'use client';

import React, { useState } from 'react';
import { AlertTriangle, Loader2 } from '@/components/ui/icons';
import { Modal } from '@/components/ui/modal';
import type { NoteDocument } from '@/types';

interface DeleteNoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  note: NoteDocument | null;
  onConfirm: (noteId: string) => Promise<void>;
}

export function DeleteNoteModal({
  isOpen,
  onClose,
  note,
  onConfirm,
}: DeleteNoteModalProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  if (!isOpen || !note) return null;

  const handleDelete = async () => {
    if (isDeleting) return;
    setIsDeleting(true);
    try {
      await onConfirm(note.id);
      onClose();
    } catch (err) {
      alert('Failed to delete note.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      size="sm"
      eyebrow="Please confirm"
      title="Delete Study Note?"
      footer={
        <>
          <button type="button" onClick={onClose} disabled={isDeleting} className="btn btn-outline">
            Cancel
          </button>
          <button type="button" onClick={handleDelete} disabled={isDeleting} className="btn btn-danger">
            {isDeleting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            <span>Delete Permanently</span>
          </button>
        </>
      }
    >
      <div className="flex items-start gap-4">
        <span aria-hidden="true" className="orb orb-sm tone-berry">
          <AlertTriangle weight="fill" />
        </span>
        <p className="min-w-0 flex-1 text-sm text-ink-soft">
          Are you sure you want to permanently delete{' '}
          <span className="font-semibold text-ink wrap-anywhere">&quot;{note.title}&quot;</span>? This action cannot be
          undone, and all associated canvas annotations and highlights will be permanently removed.
        </p>
      </div>
    </Modal>
  );
}

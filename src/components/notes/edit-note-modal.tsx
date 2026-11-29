'use client';

import React, { useState, useEffect } from 'react';
import { Loader2 } from '@/components/ui/icons';
import { Modal } from '@/components/ui/modal';
import { NoteSubjectPill } from '@/components/notes/note-card';
import type { NoteDocument, Subject } from '@/types';

interface EditNoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  note: NoteDocument | null;
  subjects: Subject[];
  onSave: (
    noteId: string,
    data: {
      title: string;
      subtitle?: string;
      chapter_id?: string | null;
      topic_id?: string | null;
    }
  ) => Promise<void>;
}

const FORM_ID = 'edit-note-form';

export function EditNoteModal({
  isOpen,
  onClose,
  note,
  subjects,
  onSave,
}: EditNoteModalProps) {
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [chapterId, setChapterId] = useState('');
  const [topicId, setTopicId] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (note && isOpen) {
      setTitle(note.title);
      setSubtitle(note.subtitle || '');
      setChapterId(note.chapter_id || '');
      setTopicId(note.topic_id || '');
    }
  }, [note, isOpen]);

  if (!isOpen || !note) return null;

  const currentSubject = subjects.find((s) => s.id === note.subject_id);
  const chapters = currentSubject?.chapters || [];
  const selectedChapter = chapters.find((c) => c.id === chapterId);
  const topics = selectedChapter?.topics || [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || isSaving) return;

    setIsSaving(true);
    try {
      await onSave(note.id, {
        title: title.trim(),
        subtitle: subtitle.trim() || undefined,
        chapter_id: chapterId || null,
        topic_id: topicId || null,
      });
      onClose();
    } catch (err) {
      alert('Failed to save document details.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      title="Edit Note Details"
      description="Update document title, description, and linked curriculum."
      footer={
        <>
          <button type="button" onClick={onClose} disabled={isSaving} className="btn btn-outline">
            Cancel
          </button>
          <button
            type="submit"
            form={FORM_ID}
            disabled={isSaving || !title.trim()}
            className="btn btn-primary"
          >
            {isSaving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            <span>Save Changes</span>
          </button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={handleSubmit} className="space-y-5">
        {/* Title */}
        <div>
          <label htmlFor="edit-note-title" className="field-label">
            Document Title <span aria-hidden="true" className="text-berry-ink">*</span>
          </label>
          <input
            id="edit-note-title"
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Chapter 4 Histology Lecture Notes"
            className="field"
          />
        </div>

        {/* Subtitle */}
        <div>
          <label htmlFor="edit-note-subtitle" className="field-label">
            Subtitle / Description
          </label>
          <input
            id="edit-note-subtitle"
            type="text"
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            placeholder="e.g. Microscopic diagrams and key takeaways"
            className="field"
          />
        </div>

        {/* Curriculum Linking Section */}
        <div role="group" aria-labelledby="edit-note-curriculum-label" className="well space-y-4 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <p id="edit-note-curriculum-label" className="eyebrow">
              Curriculum Association
            </p>
            {currentSubject && <NoteSubjectPill subject={currentSubject} />}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {/* Chapter Select */}
            <div className="min-w-0">
              <label htmlFor="edit-note-chapter" className="field-label">
                Chapter
              </label>
              <select
                id="edit-note-chapter"
                value={chapterId}
                onChange={(e) => {
                  setChapterId(e.target.value);
                  setTopicId('');
                }}
                className="field"
              >
                <option value="">None / Entire Subject</option>
                {chapters.map((ch) => (
                  <option key={ch.id} value={ch.id}>
                    {ch.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Topic Select */}
            <div className="min-w-0">
              <label htmlFor="edit-note-topic" className="field-label">
                Topic
              </label>
              <select
                id="edit-note-topic"
                value={topicId}
                onChange={(e) => setTopicId(e.target.value)}
                disabled={!chapterId || topics.length === 0}
                className="field"
              >
                <option value="">
                  {!chapterId
                    ? 'Select chapter first'
                    : topics.length === 0
                    ? 'No topics in chapter'
                    : 'None / General Chapter Note'}
                </option>
                {topics.map((top) => (
                  <option key={top.id} value={top.id}>
                    {top.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </form>
    </Modal>
  );
}

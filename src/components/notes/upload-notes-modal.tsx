'use client';

import { useState, useRef, useEffect, useMemo, DragEvent, ChangeEvent } from 'react';
import {
  Upload,
  CloudArrowUp,
  FilePdf,
  Image as ImageIcon,
  AlertCircle,
  Loader2,
  FileCheck,
} from '@/components/ui/icons';
import { Modal } from '@/components/ui/modal';
import { useNotesStore } from '@/store/notes-store';
import { useSubjectsStore } from '@/store/subjects-store';
import { useAcademicYearStore } from '@/store/academic-year-store';
import { getSubjectDisplayName } from '@/lib/subject-display';
import { cn } from '@/lib/utils';

interface UploadNotesModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultSubjectId?: string | null;
  defaultChapterId?: string | null;
  defaultTopicId?: string | null;
  onSuccess?: (noteId: string) => void;
}

const FORM_ID = 'upload-note-form';

/** Brings a freshly shown message into view inside the dialog's scrolling body. */
function revealOnMount(element: HTMLElement | null) {
  element?.scrollIntoView({ block: 'nearest' });
}

export function UploadNotesModal({
  isOpen,
  onClose,
  defaultSubjectId,
  defaultChapterId,
  defaultTopicId,
  onSuccess,
}: UploadNotesModalProps) {
  const { uploadNote, isUploading } = useNotesStore();
  const subjects = useSubjectsStore((s) => s.subjects);
  const activeYearId = useAcademicYearStore((s) => s.activeYearId);
  const activeYear = useAcademicYearStore((s) => s.activeYear);

  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [subjectId, setSubjectId] = useState(defaultSubjectId || (subjects[0]?.id ?? ''));
  const [chapterId, setChapterId] = useState(defaultChapterId || '');
  const [topicId, setTopicId] = useState(defaultTopicId || '');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync state whenever modal is opened
  useEffect(() => {
    if (isOpen) {
      const initialSubId = defaultSubjectId || (subjects[0]?.id ?? '');
      setSubjectId(initialSubId);
      setChapterId(defaultChapterId || '');
      setTopicId(defaultTopicId || '');
      setTitle('');
      setSubtitle('');
      setSelectedFile(null);
      setErrorMessage(null);
    }
  }, [isOpen, defaultSubjectId, defaultChapterId, defaultTopicId, subjects]);

  // Available chapters & topics
  const selectedSubject = useMemo(
    () => subjects.find((s) => s.id === subjectId),
    [subjects, subjectId]
  );
  const availableChapters = useMemo(
    () => selectedSubject?.chapters || [],
    [selectedSubject]
  );
  const selectedChapter = useMemo(
    () => availableChapters.find((c) => c.id === chapterId),
    [availableChapters, chapterId]
  );
  const availableTopics = useMemo(
    () => selectedChapter?.topics || [],
    [selectedChapter]
  );

  // Handle subject change: reset chapter/topic if invalid
  const handleSubjectChange = (newSubId: string) => {
    setSubjectId(newSubId);
    setChapterId('');
    setTopicId('');
  };

  // Handle chapter change: reset topic if invalid
  const handleChapterChange = (newChapId: string) => {
    setChapterId(newChapId);
    setTopicId('');
  };

  if (!isOpen) return null;

  const validateAndSetFile = (file: File) => {
    setErrorMessage(null);
    const MAX_SIZE = 25 * 1024 * 1024; // 25MB
    if (file.size > MAX_SIZE) {
      setErrorMessage('File exceeds the 25MB maximum size limit.');
      return;
    }

    const ext = file.name.split('.').pop()?.toLowerCase();
    const allowed = ['pdf', 'jpg', 'jpeg', 'png'];
    if (!ext || !allowed.includes(ext)) {
      setErrorMessage(`Unsupported file format (.${ext}). Please select a PDF, JPG, or PNG document.`);
      return;
    }

    setSelectedFile(file);

    // Auto-populate title if empty
    if (!title.trim()) {
      const baseName = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
      const prettyName = baseName.replace(/\b\w/g, (c) => c.toUpperCase());
      setTitle(prettyName);
    }
  };

  const handleDrag = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setErrorMessage('Please select a PDF or image file to upload.');
      return;
    }

    if (!title.trim()) {
      setErrorMessage('Please provide a title for this note.');
      return;
    }

    if (!subjectId) {
      setErrorMessage('Please select a subject for this note.');
      return;
    }

    try {
      setErrorMessage(null);
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('title', title.trim());
      if (subtitle.trim()) {
        formData.append('subtitle', subtitle.trim());
      }
      formData.append('subject_id', subjectId);
      formData.append('academic_year_id', activeYearId);

      if (chapterId) {
        formData.append('chapter_id', chapterId);
      }
      if (topicId) {
        formData.append('topic_id', topicId);
      }

      const createdNote = await uploadNote(formData);
      onClose();
      if (onSuccess) {
        onSuccess(createdNote.id);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to upload document');
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const selectedIsPdf = selectedFile ? selectedFile.type.includes('pdf') : false;
  const SelectedFileIcon = selectedIsPdf ? FilePdf : ImageIcon;

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      title="Upload Study Notes"
      description={`${selectedSubject?.name ? `${selectedSubject.name} · ` : ''}${activeYear?.name || 'Academic Year'} Library`}
      footer={
        <>
          <button type="button" onClick={onClose} disabled={isUploading} className="btn btn-outline">
            Cancel
          </button>
          <button
            type="submit"
            form={FORM_ID}
            disabled={isUploading || !selectedFile || !title.trim()}
            className="btn btn-primary"
          >
            {isUploading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Uploading Document…</span>
              </>
            ) : (
              <>
                <FileCheck className="h-4 w-4" aria-hidden="true" />
                <span>Upload &amp; Save Note</span>
              </>
            )}
          </button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={handleSubmit} className="space-y-5">
        {/* Error Alert */}
        {errorMessage && (
          <div
            key={errorMessage}
            ref={revealOnMount}
            role="alert"
            className="flex items-start gap-3 rounded-2xl bg-berry-soft px-4 py-3 text-sm font-semibold text-berry-ink"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" weight="fill" aria-hidden="true" />
            <span className="min-w-0 wrap-anywhere">{errorMessage}</span>
          </div>
        )}

        {/* File Dropzone */}
        <div>
          <p id="upload-note-file-label" className="field-label">
            Document File (PDF or Image) <span aria-hidden="true" className="text-berry-ink">*</span>
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
            onChange={handleFileChange}
            className="hidden"
            tabIndex={-1}
            aria-hidden="true"
          />
          <div
            role="group"
            aria-labelledby="upload-note-file-label"
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={cn(
              'group flex cursor-pointer flex-col items-center gap-3 rounded-2xl border border-dashed px-5 py-7 text-center transition-colors duration-300',
              dragActive
                ? 'border-rose bg-rose-soft [&>*]:pointer-events-none'
                : 'border-line-strong bg-well hover:border-rose',
            )}
          >
            <span aria-hidden="true" className="orb">
              <CloudArrowUp weight="fill" />
            </span>
            <div className="min-w-0 max-w-full">
              <p className="text-sm font-semibold text-ink">
                {selectedFile ? 'Click or drop new file to replace' : 'Click to browse or drag and drop document'}
              </p>
              <p className="mt-1 text-sm text-ink-soft">Supports PDF, JPG, JPEG, PNG (up to 25MB)</p>
            </div>
            {/* A real button for keyboard users; its click reaches the drop zone's handler */}
            <button type="button" className="btn btn-outline btn-sm">
              {selectedFile ? 'Replace file' : 'Browse files'}
            </button>
          </div>

          {selectedFile && (
            <ul className="ledger mt-2" aria-label="Selected file">
              <li className="ledger-row items-start">
                <span aria-hidden="true" className={cn('orb orb-sm orb-square', selectedIsPdf ? 'tone-rose' : 'tone-iris')}>
                  <SelectedFileIcon weight="fill" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-ink wrap-anywhere">{selectedFile.name}</p>
                  <p className="num mt-0.5 text-sm text-ink-soft">
                    {formatFileSize(selectedFile.size)} · {isUploading ? 'Uploading…' : 'Ready to upload'}
                  </p>
                  {isUploading && (
                    <div className="meter mt-2.5" role="progressbar" aria-label="Uploading document">
                      <div className="meter-fill w-full animate-pulse" />
                    </div>
                  )}
                </div>
                <span className={cn('tag shrink-0', selectedIsPdf ? 'tag-rose' : 'tag-iris')}>
                  {selectedIsPdf ? 'PDF' : 'Image'}
                </span>
              </li>
            </ul>
          )}
        </div>

        {/* Title & Subtitle */}
        <div>
          <label htmlFor="upload-note-title" className="field-label">
            Document Title <span aria-hidden="true" className="text-berry-ink">*</span>
          </label>
          <input
            id="upload-note-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Charaka Samhita Sutrasthana Notes"
            required
            className="field"
          />
        </div>

        <div>
          <label htmlFor="upload-note-subtitle" className="field-label">
            Subtitle / Description <span className="font-medium text-ink-soft">(optional)</span>
          </label>
          <input
            id="upload-note-subtitle"
            type="text"
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            placeholder="e.g. Chapter 1-4 Slokas & Diagrammatic Explanations"
            className="field"
          />
        </div>

        {/* Subject Selector */}
        <div>
          <label htmlFor="upload-note-subject" className="field-label">
            Subject <span aria-hidden="true" className="text-berry-ink">*</span>
          </label>
          <select
            id="upload-note-subject"
            value={subjectId}
            onChange={(e) => handleSubjectChange(e.target.value)}
            required
            className="field"
          >
            {subjects.map((sub) => (
              <option key={sub.id} value={sub.id}>
                {getSubjectDisplayName(sub)}
              </option>
            ))}
          </select>
          {selectedSubject && (
            <p className="field-hint">
              <span className="num">{availableChapters.length}</span> chapters available
            </p>
          )}
        </div>

        {/* Optional Chapter & Topic Linking */}
        <div role="group" aria-labelledby="upload-note-link-label" className="well space-y-4 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
            <p id="upload-note-link-label" className="eyebrow">
              Link to Chapter / Topic
            </p>
            <span className="tag tag-iris">Optional</span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {/* Chapter Select */}
            <div className="min-w-0">
              <label htmlFor="upload-note-chapter" className="field-label">
                Chapter
              </label>
              <select
                id="upload-note-chapter"
                value={chapterId}
                onChange={(e) => handleChapterChange(e.target.value)}
                className="field"
              >
                <option value="">None / Entire Subject</option>
                {availableChapters.map((chap) => (
                  <option key={chap.id} value={chap.id}>
                    {chap.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Topic Select */}
            <div className="min-w-0">
              <label htmlFor="upload-note-topic" className="field-label">
                Topic
              </label>
              <select
                id="upload-note-topic"
                value={topicId}
                onChange={(e) => setTopicId(e.target.value)}
                disabled={!chapterId || availableTopics.length === 0}
                className="field"
              >
                <option value="">
                  {!chapterId
                    ? 'Select chapter first'
                    : availableTopics.length === 0
                    ? 'No topics in chapter'
                    : 'None / General Chapter Note'}
                </option>
                {availableTopics.map((top) => (
                  <option key={top.id} value={top.id}>
                    {top.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <p className="text-sm text-ink-soft">
            Linking allows quick filtering of notes directly when studying chapters and topics.
          </p>
        </div>
      </form>
    </Modal>
  );
}

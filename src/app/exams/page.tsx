'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  Plus,
  Calendar,
  Trash2,
  CheckCircle2,
  Clock,
  AlertCircle,
  Edit2,
  Check,
  Hourglass,
  Exam as ExamIcon,
} from '@/components/ui/icons';
import { format } from 'date-fns';

import { useExamsStore } from '@/store/exams-store';
import { useSubjectsStore } from '@/store/subjects-store';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { SubjectSeal } from '@/components/shared/subject-glyph';
import { Modal } from '@/components/ui/modal';
import { Reveal } from '@/components/ui/reveal';
import { SectionHeading } from '@/components/ui/section-heading';
import { cn, getToday } from '@/lib/utils';
import type { Exam, ExamType, ExamSubject } from '@/types';
import { SectionLoader } from '@/components/ui/loading';
import { getSubjectDisplayName } from '@/lib/subject-display';

const DAY_MS = 1000 * 60 * 60 * 24;

/** Whole days from today to a YYYY-MM-DD date; negative once the date has passed. */
function daysUntil(date: string): number {
  return Math.round((new Date(date).getTime() - new Date(getToday()).getTime()) / DAY_MS);
}

function countdownLabel(days: number): string {
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  if (days === -1) return 'Yesterday';
  return days > 0 ? `In ${days} days` : `${Math.abs(days)} days ago`;
}

/** The exam's day on a quiet tile: month over a serif day number. */
function DateTile({ date, muted = false }: { date: string; muted?: boolean }) {
  if (!date) {
    return (
      <div aria-hidden="true" className="flex h-18 w-18 shrink-0 items-center justify-center rounded-2xl bg-well text-ink-soft">
        <Calendar className="h-6 w-6" weight="duotone" />
      </div>
    );
  }

  const day = new Date(date);
  return (
    <div aria-hidden="true" className="flex h-18 w-18 shrink-0 flex-col items-center justify-center gap-0.5 rounded-2xl bg-well text-center">
      <span className={cn('eyebrow', !muted && 'text-gold-ink')}>{format(day, 'MMM')}</span>
      <span className={cn('figure text-3xl', muted ? 'text-ink-soft' : 'text-ink')}>{format(day, 'd')}</span>
    </div>
  );
}

export default function ExamsPage() {
  const { exams, fetchExams, addExam, updateExam, deleteExam, isLoading } = useExamsStore();
  const subjects = useSubjectsStore((s) => s.subjects);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingExamId, setEditingExamId] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [type, setType] = useState<ExamType>('test');
  const [date, setDate] = useState('');
  const [selectedSubjects, setSelectedSubjects] = useState<ExamSubject[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchExams();
  }, [fetchExams]);

  const openModal = (examId?: string) => {
    if (examId) {
      const exam = exams.find(e => e.id === examId);
      if (exam) {
        setEditingExamId(examId);
        setTitle(exam.title);
        setType(exam.type);
        setDate(exam.date || '');
        setSelectedSubjects(exam.subjects || []);
      }
    } else {
      setEditingExamId(null);
      setTitle('');
      setType('test');
      setDate('');
      setSelectedSubjects([]);
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingExamId(null);
  };

  const handleToggleSubject = (id: string) => {
    setSelectedSubjects(prev => {
      const exists = prev.find(s => s.id === id);
      if (exists) {
        return prev.filter(s => s.id !== id);
      } else {
        return [...prev, { id, date: '' }];
      }
    });
  };

  const handleSubjectDateChange = (id: string, newDate: string) => {
    setSelectedSubjects(prev =>
      prev.map(s => s.id === id ? { ...s, date: newDate } : s)
    );
  };

  const handleSubjectDescriptionChange = (id: string, newDesc: string) => {
    setSelectedSubjects(prev =>
      prev.map(s => s.id === id ? { ...s, description: newDesc } : s)
    );
  };

  const handleSelectAll = () => {
    if (selectedSubjects.length === subjects.length) {
      setSelectedSubjects([]);
    } else {
      setSelectedSubjects(subjects.map(s => {
        const existing = selectedSubjects.find(es => es.id === s.id);
        return existing ? existing : { id: s.id, date: '' };
      }));
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || selectedSubjects.length === 0) return;

    try {
      setIsSubmitting(true);
      const payload = {
        title: title.trim(),
        type,
        date,
        subjects: selectedSubjects,
      };

      if (editingExamId) {
        await updateExam(editingExamId, payload);
      } else {
        await addExam(payload);
      }
      closeModal();
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const upcomingExams = useMemo(() => exams.filter(e => !e.completed).sort((a, b) => a.date > b.date ? 1 : -1), [exams]);
  const pastExams = useMemo(() => exams.filter(e => e.completed).sort((a, b) => a.date < b.date ? 1 : -1), [exams]);

  // The nearest dated exam still ahead is the page's jewel; the rest follow as cards.
  const featuredExam = upcomingExams.find((exam) => exam.date && daysUntil(exam.date) >= 0);
  const featuredDays = featuredExam ? daysUntil(featuredExam.date) : 0;
  const otherUpcoming = featuredExam ? upcomingExams.filter((exam) => exam.id !== featuredExam.id) : upcomingExams;

  const renderSubjects = (exam: Exam) =>
    !exam.subjects || exam.subjects.length === 0 ? (
      <p className="py-3 text-sm text-ink-soft">No subjects selected</p>
    ) : (
      <ul className="ledger">
        {exam.subjects.map((s) => {
          const subjectData = subjects.find((sub) => sub.id === s.id);
          if (!subjectData) return null;
          return (
            <li key={s.id} className="ledger-row group items-start">
              <SubjectSeal icon={subjectData.icon} color={subjectData.color} name={subjectData.name} size="sm" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
                  <p className="min-w-0 text-base font-semibold text-ink wrap-anywhere">
                    {getSubjectDisplayName(subjectData)}
                  </p>
                  <p className="num shrink-0 text-sm text-ink-soft">
                    {s.date ? format(new Date(s.date), 'MMM d, yyyy') : <span className="italic">Tentative</span>}
                  </p>
                </div>
                {s.description && (
                  <p className="mt-1 whitespace-pre-wrap text-sm text-ink-soft wrap-anywhere">{s.description}</p>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    );

  const renderExamCard = (exam: Exam, isPast: boolean) => {
    const days = !isPast && exam.date ? daysUntil(exam.date) : null;
    const titleId = `exam-${exam.id}-title`;

    return (
      <article aria-labelledby={titleId} className="card p-5 sm:p-7">
        <div className="flex flex-wrap items-start gap-x-4 gap-y-3 sm:gap-x-5">
          <DateTile date={exam.date} muted={isPast} />

          <div className="order-3 w-full min-w-0 sm:order-2 sm:w-auto sm:flex-1">
            <h3 id={titleId} className={cn('display text-xl wrap-anywhere', isPast ? 'text-ink-soft' : 'text-ink')}>
              {exam.title}
            </h3>
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <span className={cn('tag capitalize', exam.type === 'exam' ? 'tag-rose' : 'tag-iris')}>{exam.type}</span>
              {isPast ? (
                <span className="tag tag-sage">
                  <CheckCircle2 weight="fill" aria-hidden="true" />
                  Completed
                </span>
              ) : days !== null ? (
                <span className={cn('tag', days <= 7 ? 'tag-berry' : 'tag-gold')}>
                  <Clock weight="fill" aria-hidden="true" />
                  {countdownLabel(days)}
                </span>
              ) : null}
            </div>
            <p className="mt-2.5 flex items-center gap-2 text-sm text-ink-soft">
              <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="num min-w-0">{exam.date ? format(new Date(exam.date), 'MMMM d, yyyy') : 'No date set'}</span>
            </p>
          </div>

          <div className="order-2 ml-auto flex shrink-0 items-center gap-1 sm:order-3">
            <button
              type="button"
              onClick={() => openModal(exam.id)}
              className="btn btn-ghost btn-icon btn-sm"
              title="Edit Exam"
              aria-label={`Edit ${exam.title}`}
            >
              <Edit2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => deleteExam(exam.id)}
              className="btn btn-ghost btn-icon btn-sm hover:text-berry-ink"
              title="Delete Exam"
              aria-label={`Delete ${exam.title}`}
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-5 border-t border-line pt-4">
          <h4 className="eyebrow">Syllabus Subjects</h4>
          {renderSubjects(exam)}
        </div>
      </article>
    );
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      <PageHeader
        title="Exams & Tests"
        description="Manage your upcoming university exams and unit tests"
        art="exams"
      >
        <button type="button" onClick={() => openModal()} className="btn btn-primary">
          <Plus className="h-4 w-4" weight="bold" />
          Add Exam
        </button>
      </PageHeader>

      {isLoading && exams.length === 0 ? (
        <div className="card p-5 sm:p-7">
          <SectionLoader rows={4} />
        </div>
      ) : (
        <div className="space-y-10 sm:space-y-12">
          <section aria-labelledby="upcoming-exams-heading">
            <Reveal>
              <SectionHeading id="upcoming-exams-heading" title="Upcoming" />
            </Reveal>

            {upcomingExams.length === 0 ? (
              <EmptyState
                icon={ExamIcon}
                title="No upcoming exams found"
                description="Schedule a university exam or a unit test to keep its date and syllabus in view."
                actionLabel="Add Exam"
                onAction={() => openModal()}
              />
            ) : (
              <div className="space-y-4 sm:space-y-5">
                {featuredExam && (
                  <Reveal delay={0.08}>
                    <article
                      aria-labelledby={`exam-${featuredExam.id}-title`}
                      className="grid gap-4 sm:gap-5 lg:grid-cols-12"
                    >
                      {/* The countdown */}
                      <div className="card-jewel flex min-w-0 flex-col p-6 sm:p-8 lg:col-span-5">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <p className="eyebrow flex items-center gap-2 text-white/80">
                            <Hourglass className="h-4 w-4 shrink-0" weight="fill" aria-hidden="true" />
                            Next up
                          </p>
                          <span className="tag bg-white/15 capitalize text-white">{featuredExam.type}</span>
                        </div>

                        <p className="mt-7 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                          {featuredDays > 1 ? (
                            <>
                              <span className="figure text-5xl text-white lg:text-hero">{featuredDays}</span>
                              <span className="text-lg font-semibold text-white/80">days to go</span>
                            </>
                          ) : (
                            <span className="figure text-5xl text-white wrap-anywhere lg:text-hero">
                              {featuredDays === 0 ? 'Today' : 'Tomorrow'}
                            </span>
                          )}
                        </p>

                        <h3
                          id={`exam-${featuredExam.id}-title`}
                          className="display mt-5 text-2xl text-white wrap-anywhere sm:text-3xl"
                        >
                          {featuredExam.title}
                        </h3>
                        <p className="mt-2.5 flex items-center gap-2 text-base text-white/80">
                          <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span className="num min-w-0">{format(new Date(featuredExam.date), 'EEEE, MMMM d, yyyy')}</span>
                        </p>

                        <div className="mt-auto flex flex-wrap gap-2.5 pt-8">
                          <button
                            type="button"
                            onClick={() => openModal(featuredExam.id)}
                            className="btn btn-white"
                            title="Edit Exam"
                            aria-label={`Edit ${featuredExam.title}`}
                          >
                            <Edit2 className="h-4 w-4" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteExam(featuredExam.id)}
                            className="btn btn-glass"
                            title="Delete Exam"
                            aria-label={`Delete ${featuredExam.title}`}
                          >
                            <Trash2 className="h-4 w-4" />
                            Delete
                          </button>
                        </div>
                      </div>

                      {/* Its papers */}
                      <div className="card min-w-0 p-5 sm:p-7 lg:col-span-7">
                        <h4 className="display text-xl text-ink">Syllabus Subjects</h4>
                        <div className="mt-2">{renderSubjects(featuredExam)}</div>
                      </div>
                    </article>
                  </Reveal>
                )}

                {otherUpcoming.map((exam, index) => (
                  <Reveal key={exam.id} delay={Math.min(index + (featuredExam ? 2 : 1), 6) * 0.08}>
                    {renderExamCard(exam, false)}
                  </Reveal>
                ))}
              </div>
            )}
          </section>

          <section aria-labelledby="completed-exams-heading">
            <Reveal>
              <SectionHeading id="completed-exams-heading" title="Completed" />
            </Reveal>

            {pastExams.length === 0 ? (
              <Reveal delay={0.08}>
                <p className="rounded-[var(--radius-3xl)] border border-dashed border-line-strong px-6 py-8 text-center text-sm text-ink-soft">
                  No past exams found.
                </p>
              </Reveal>
            ) : (
              <div className="space-y-4 sm:space-y-5">
                {pastExams.map((exam, index) => (
                  <Reveal key={exam.id} delay={Math.min(index + 1, 6) * 0.08}>
                    {renderExamCard(exam, true)}
                  </Reveal>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* Add/Edit Exam Modal */}
      <Modal
        open={isModalOpen}
        onClose={closeModal}
        title={editingExamId ? 'Edit Exam' : 'Schedule Exam'}
        size="lg"
        footer={
          <>
            <button type="button" onClick={closeModal} className="btn btn-outline">
              Cancel
            </button>
            <button
              type="submit"
              form="exam-form"
              disabled={isSubmitting || !title.trim() || selectedSubjects.length === 0}
              className="btn btn-primary"
            >
              {isSubmitting ? 'Saving...' : (editingExamId ? 'Update Exam' : 'Save Exam')}
            </button>
          </>
        }
      >
        <form id="exam-form" onSubmit={handleSave} className="space-y-5">
          <div>
            <label htmlFor="exam-title" className="field-label">Title</label>
            <input
              id="exam-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Unit Test 1, Final University Exam"
              className="field"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="min-w-0">
              <label htmlFor="exam-type" className="field-label">Type</label>
              <select
                id="exam-type"
                value={type}
                onChange={(e) => setType(e.target.value as ExamType)}
                className="field"
              >
                <option value="exam">Exam</option>
                <option value="test">Test</option>
              </select>
            </div>
            <div className="min-w-0">
              <label htmlFor="exam-date" className="field-label">
                Tentative Start Date <span className="font-normal text-ink-soft">(Optional)</span>
              </label>
              <input
                id="exam-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="field"
              />
            </div>
          </div>

          <div role="group" aria-labelledby="exam-subjects-label" className="space-y-3 border-t border-line pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p id="exam-subjects-label" className="field-label mb-0">Syllabus Subjects</p>
              <button type="button" onClick={handleSelectAll} className="btn btn-ghost btn-sm">
                {selectedSubjects.length === subjects.length ? 'Deselect All' : 'Select All'}
              </button>
            </div>

            <ul className="grid grid-cols-1 items-start gap-2 sm:grid-cols-2">
              {subjects.map((subject) => {
                const selectedState = selectedSubjects.find(s => s.id === subject.id);
                const isSelected = !!selectedState;
                const subjectName = getSubjectDisplayName(subject);

                return (
                  <li
                    key={subject.id}
                    className={cn(
                      'min-w-0 rounded-2xl transition-colors duration-300',
                      isSelected ? 'bg-well' : 'hover:bg-well',
                    )}
                  >
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={isSelected}
                      onClick={() => handleToggleSubject(subject.id)}
                      className="group flex w-full items-center gap-3 rounded-2xl p-3 text-left"
                    >
                      <span className="check" data-checked={isSelected} aria-hidden="true">
                        <Check weight="bold" />
                      </span>
                      <SubjectSeal icon={subject.icon} color={subject.color} name={subject.name} size="sm" />
                      <span
                        className={cn(
                          'min-w-0 flex-1 text-sm font-semibold wrap-anywhere transition-colors duration-300',
                          isSelected ? 'text-ink' : 'text-ink-soft',
                        )}
                      >
                        {subjectName}
                      </span>
                    </button>

                    {selectedState && (
                      <div className="space-y-2 px-3 pb-3">
                        <input
                          type="date"
                          value={selectedState.date || ''}
                          onChange={(e) => handleSubjectDateChange(subject.id, e.target.value)}
                          className="field"
                          placeholder="Tentative date"
                          title="Specific exam date for this subject"
                          aria-label={`Exam date for ${subjectName}`}
                        />
                        <textarea
                          value={selectedState.description || ''}
                          onChange={(e) => handleSubjectDescriptionChange(subject.id, e.target.value)}
                          placeholder="Description for this subject (optional)..."
                          className="field"
                          aria-label={`Description for ${subjectName}`}
                        />
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>

            {selectedSubjects.length === 0 && (
              <p className="field-error flex items-center gap-1.5">
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                Please select at least one subject.
              </p>
            )}
          </div>
        </form>
      </Modal>
    </div>
  );
}

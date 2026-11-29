'use client';

import { useMemo } from 'react';
import { FileText, BookOpen, FilePdf, Image as ImageIcon, type IconType } from '@/components/ui/icons';
import { StatCard } from '@/components/shared/stat-card';
import { Reveal } from '@/components/ui/reveal';
import type { Tone } from '@/lib/utils';
import type { NoteDocument, Subject } from '@/types';

interface NotesStatsHeaderProps {
  notes: NoteDocument[];
  subjects: Subject[];
  isLoading?: boolean;
}

interface NotesStat {
  title: string;
  value: string | number;
  subtitle: string;
  icon: IconType;
  tone: Tone;
}

export function NotesStatsHeader({ notes, subjects, isLoading = false }: NotesStatsHeaderProps) {
  const stats = useMemo(() => {
    const totalNotes = notes.length;
    const pdfNotes = notes.filter((n) => n.file_type === 'pdf');
    const imageNotes = notes.filter((n) => n.file_type !== 'pdf');

    const subjectsWithNotes = new Set(notes.map((n) => n.subject_id)).size;
    const totalPages = notes.reduce((acc, n) => acc + (n.page_count || 1), 0);
    const linkedToCurriculum = notes.filter((n) => n.chapter_id || n.topic_id).length;

    return {
      totalNotes,
      subjectsWithNotes,
      totalSubjects: subjects.length,
      pdfCount: pdfNotes.length,
      imageCount: imageNotes.length,
      totalPages,
      linkedToCurriculum,
    };
  }, [notes, subjects]);

  const cards: NotesStat[] = [
    {
      title: 'Total Documents',
      value: stats.totalNotes,
      subtitle: `${stats.totalPages} pages indexed`,
      icon: FileText,
      tone: 'gold',
    },
    {
      title: 'Subjects Covered',
      value: `${stats.subjectsWithNotes} / ${stats.totalSubjects}`,
      subtitle: `${stats.totalSubjects > 0 ? Math.round((stats.subjectsWithNotes / stats.totalSubjects) * 100) : 0}% curriculum coverage`,
      icon: BookOpen,
      tone: 'sage',
    },
    {
      title: 'PDF Documents',
      value: stats.pdfCount,
      subtitle: 'Lecture slides & textbooks',
      icon: FilePdf,
      tone: 'rose',
    },
    {
      title: 'Diagrams & Visuals',
      value: stats.imageCount,
      subtitle: 'Handwritten & anatomy diagrams',
      icon: ImageIcon,
      tone: 'iris',
    },
  ];

  return (
    <section aria-label="Notes library summary" className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
      {cards.map((card, index) => (
        <Reveal key={card.title} delay={index * 0.08} className="flex min-w-0">
          {/* On phones the badge sits above the figure so two cards fit side by side at 320px */}
          <StatCard
            title={card.title}
            value={card.value}
            subtitle={card.subtitle}
            icon={card.icon}
            tone={card.tone}
            isLoading={isLoading}
            className="w-full max-sm:flex-col max-sm:items-start max-sm:gap-3 max-sm:p-4"
          />
        </Reveal>
      ))}
    </section>
  );
}

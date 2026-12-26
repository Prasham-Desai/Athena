import type { Overview } from '@/types/insights';
import { formatDurationHuman } from '@/lib/study-analytics';
import { formatCount } from '@/lib/utils';
import { SectionHeading } from '@/components/ui/section-heading';

/** How much of everything Athena holds. */
export function LibraryCard({ library }: { library: Overview['library'] }) {
  const items: { label: string; value: number; note?: string }[] = [
    { label: 'Subjects', value: library.subjects },
    { label: 'Chapters', value: library.chapters },
    { label: 'Topics', value: library.topics },
    { label: 'Subtopics', value: library.subtopics },
    { label: 'Study sessions', value: library.sessions },
    { label: 'Study blocks', value: library.studyBlocks },
    { label: 'Tasks', value: library.tasks },
    { label: 'Exams', value: library.exams },
    { label: 'Deadlines', value: library.deadlines },
    {
      label: 'Audio notes',
      value: library.audioNotes,
      note: library.audioNotes > 0 ? `${formatDurationHuman(Math.round(library.audioSeconds / 60))} of listening` : undefined,
    },
    { label: 'Stories', value: library.stories },
  ];

  return (
    <section className="card flex h-full flex-col p-5 sm:p-7" aria-labelledby="analytics-library-title">
      <SectionHeading id="analytics-library-title" title="Everything in Athena" description="All the records you have saved, from every year" />
      <dl className="grid flex-1 auto-rows-fr grid-cols-2 gap-x-5">
        {items.map((item) => (
          <div key={item.label} className="flex min-w-0 flex-col-reverse justify-end border-t border-line py-3.5 last:odd:col-span-2">
            <dt className="text-sm font-semibold text-ink-soft">
              {item.label}
              {item.note && <span className="block text-xs font-normal">{item.note}</span>}
            </dt>
            <dd className="figure text-2xl text-ink">{formatCount(item.value)}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

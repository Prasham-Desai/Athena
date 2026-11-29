import Link from 'next/link';
import { ArrowRight } from '@/components/ui/icons';
import { SubjectBanner } from '@/components/brand/subject-art';
import { Reveal } from '@/components/ui/reveal';
import { subjectStyle } from '@/lib/subject-display';
import { cn } from '@/lib/utils';
import { GALLERY_SUBJECTS, SECTION, SHELL } from './content';

/**
 * Every subject has its own page: twelve of the syllabus's subjects, each
 * with its banner on a tint of its own colour. The text stays beside the
 * gallery while it scrolls past on wide screens.
 */
export function SubjectGallery() {
  return (
    <section id="subjects" tabIndex={-1} aria-labelledby="subjects-title" className={SECTION}>
      <div className={cn(SHELL, 'grid gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] xl:grid-cols-[minmax(0,23rem)_minmax(0,1fr)] xl:gap-x-16')}>
        <Reveal className="min-w-0 lg:sticky lg:top-28 lg:self-start">
          <p className="eyebrow text-gold-ink">The BAMS syllabus</p>
          <h2 id="subjects-title" className="display mt-3 text-title text-ink">
            Every subject has <span className="display-italic text-brand inline-block">its own page.</span>
          </h2>
          <p className="mt-5 max-w-xl text-lg text-ink-soft">
            Athena is built around the BAMS syllabus, year by year. Each subject opens under its own banner, in its
            own colour, with its chapters and topics beneath.
          </p>
          <Link href="/subjects" className="link-quiet mt-6 min-h-10 text-base">
            Browse the syllabus
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Reveal>

        {/* On wide screens the middle column sits a step lower, like bricks. */}
        <ul className="grid min-w-0 grid-cols-2 gap-x-3.5 gap-y-5 sm:gap-x-5 sm:gap-y-7 md:grid-cols-3 md:pb-10">
          {GALLERY_SUBJECTS.map((subject, index) => (
            <Reveal
              as="li"
              key={subject.name}
              delay={(index % 3) * 0.07}
              className="min-w-0 md:[&:nth-child(3n+2)>div]:translate-y-10"
            >
              <div style={subjectStyle(subject.color)} className="subject-art card group h-full p-2 sm:p-2.5">
                <div className="overflow-hidden rounded-2xl bg-[var(--sa-soft)] px-1.5 pt-1.5 sm:px-3 sm:pt-3">
                  <SubjectBanner
                    name={subject.name}
                    color={subject.color}
                    className="transition-transform duration-700 ease-out group-hover:-translate-y-1 group-hover:scale-[1.04]"
                  />
                </div>
                <div className="px-1.5 pb-1.5 pt-3 sm:px-2.5 sm:pb-2 sm:pt-3.5">
                  <p className="display flex items-baseline gap-2 text-base text-ink wrap-anywhere sm:text-lg">
                    <span aria-hidden="true" className="h-2 w-2 shrink-0 -translate-y-0.5 rounded-full bg-subject" />
                    {subject.name}
                  </p>
                  <p className="mt-1 text-sm text-ink-soft">{subject.gloss}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

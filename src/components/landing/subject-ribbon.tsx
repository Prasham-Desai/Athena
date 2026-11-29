import { Sparkles } from '@/components/ui/icons';
import { SubjectSeal } from '@/components/shared/subject-glyph';
import { RIBBON_SUBJECTS } from './content';

/**
 * A slow band of the syllabus's subject names under the hero. Decoration: the
 * names are listed properly in the subjects section, so the band is hidden
 * from assistive technology. It pauses under the pointer and stands still
 * with reduced motion (see the landing rules in globals.css).
 */
export function SubjectRibbon() {
  return (
    <div aria-hidden="true" className="landing-marquee border-y border-line bg-surface/50 py-3.5">
      <div className="landing-marquee-track">
        {[0, 1].map((copy) => (
          <ul key={copy} className="flex shrink-0 items-center">
            {RIBBON_SUBJECTS.map((subject) => (
              <li key={subject.name} className="flex shrink-0 items-center gap-3 pr-6 sm:pr-8">
                <SubjectSeal icon={null} color={subject.color} name={subject.name} size="sm" />
                <span className="display-italic whitespace-nowrap text-xl text-ink sm:text-2xl">{subject.name}</span>
                <Sparkles className="ml-3 h-3 w-3 shrink-0 text-gold sm:ml-5" weight="fill" />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

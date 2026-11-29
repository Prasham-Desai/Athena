'use client';

import { motion } from 'framer-motion';
import { CalendarDays, CheckCircle, RotateCcw, Timer, type IconType } from '@/components/ui/icons';
import { Reveal } from '@/components/ui/reveal';
import { cn, type Tone } from '@/lib/utils';
import { SHELL } from './content';

const EASE = [0.22, 1, 0.36, 1] as const;
const IN_VIEW = { once: true, margin: '0px 0px -12% 0px' } as const;

const STEPS: { icon: IconType; tone: Tone; title: string; body: string }[] = [
  {
    icon: CalendarDays,
    tone: 'iris',
    title: 'Plan the day',
    body: "Write down today's tasks, give each a priority and set how many hours you mean to study.",
  },
  {
    icon: Timer,
    tone: 'berry',
    title: 'Focus with the timer',
    body: 'Start a session on one task. The timer keeps the time and adds it to your study log.',
  },
  {
    icon: CheckCircle,
    tone: 'sage',
    title: 'Mark what you finished',
    body: 'Tick the task off, and move the topics you covered to completed in the syllabus.',
  },
  {
    icon: RotateCcw,
    tone: 'gold',
    title: 'Revise what is due',
    body: 'Open Revisions, see what is waiting, and count each topic as you go over it again.',
  },
];

/** The thread runs through the brand colours from the first step to the last, one stretch at a time. */
const THREAD_STOPS = [
  'var(--plum)',
  'color-mix(in srgb, var(--plum), var(--rose) 70%)',
  'color-mix(in srgb, var(--rose), var(--coral) 45%)',
  'var(--coral)',
];

/**
 * The stretch of thread from one step to the next. It runs down the left on
 * phones and across the top on wide screens, and draws itself as it scrolls
 * into view.
 */
function Thread({ index }: { index: number }) {
  const transition = { duration: 0.9, delay: 0.35 + index * 0.3, ease: EASE };
  return (
    <span
      aria-hidden="true"
      style={{ '--thread-from': THREAD_STOPS[index], '--thread-to': THREAD_STOPS[index + 1] } as React.CSSProperties}
      className="absolute left-8 top-8 h-[calc(100%+2.75rem)] w-0.5 -translate-x-1/2 rounded-full bg-line lg:left-1/2 lg:top-10 lg:h-0.5 lg:w-[calc(100%+1.5rem)] lg:translate-x-0 lg:-translate-y-1/2"
    >
      <motion.span
        initial={{ scaleY: 0 }}
        whileInView={{ scaleY: 1 }}
        viewport={IN_VIEW}
        transition={transition}
        className="absolute inset-0 origin-top rounded-full bg-[linear-gradient(180deg,var(--thread-from),var(--thread-to))] lg:hidden"
      />
      <motion.span
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={IN_VIEW}
        transition={transition}
        className="absolute inset-0 hidden origin-left rounded-full bg-[linear-gradient(90deg,var(--thread-from),var(--thread-to))] lg:block"
      />
    </span>
  );
}

/**
 * A day with Athena: four steps joined by one thread. The section is a band
 * across the whole page, like the subject ribbon, to break the run of cards.
 */
export function DayTimeline() {
  return (
    // The space above is padding, as for every section; the scroll margin also skips the band's own padding.
    <section
      id="day"
      tabIndex={-1}
      aria-labelledby="day-title"
      className="-scroll-mt-40 pt-24 outline-none sm:-scroll-mt-56 sm:pt-32"
    >
      <div className="border-y border-line bg-surface/50 py-16 sm:py-24">
        <div className={SHELL}>
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="eyebrow text-gold-ink">The routine</p>
            <h2 id="day-title" className="display mt-3 text-title text-ink">
              A day <span className="display-italic text-brand inline-block">with Athena.</span>
            </h2>
            <p className="mt-4 text-lg text-ink-soft">
              Four small steps, repeated. Athena keeps the count, so your attention can stay on the page.
            </p>
          </Reveal>

          <ol className="mx-auto mt-12 grid max-w-xl gap-11 lg:mt-16 lg:max-w-none lg:grid-cols-4 lg:gap-6">
            {STEPS.map(({ icon: Icon, tone, title, body }, index) => (
              <li key={title} className="relative">
                {index < STEPS.length - 1 && <Thread index={index} />}

                <motion.div
                  initial={{ opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={IN_VIEW}
                  transition={{ duration: 0.8, delay: 0.1 + index * 0.3, ease: EASE }}
                  className="group relative flex gap-5 lg:block lg:text-center"
                >
                  {/* a solid disc under the badge, so the thread never shows through it */}
                  <span className="inline-flex h-16 w-16 shrink-0 rounded-full bg-surface-solid shadow-[var(--shadow-card)] lg:h-20 lg:w-20">
                    <span className={cn('orb h-full w-full [&>svg]:h-7 [&>svg]:w-7 lg:[&>svg]:h-9 lg:[&>svg]:w-9', `tone-${tone}`)}>
                      <Icon weight="duotone" aria-hidden="true" />
                    </span>
                  </span>

                  <div className="min-w-0 pt-1 lg:mx-auto lg:max-w-[17rem] lg:pt-6">
                    <p className="eyebrow num text-gold-ink">Step {index + 1}</p>
                    <h3 className="display mt-1.5 text-xl text-ink sm:text-2xl">{title}</h3>
                    <p className="mt-2 text-base text-ink-soft">{body}</p>
                  </div>
                </motion.div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

import Link from 'next/link';
import { ArrowRight, Clock, ListTodo, Target, Timer, type IconType } from '@/components/ui/icons';
import { PageArt, type ArtName } from '@/components/brand/art';
import { Reveal } from '@/components/ui/reveal';
import { cn, PRIORITY_CONFIG, STATUS_CONFIG, type Tone } from '@/lib/utils';
import { FEATURE_FLAGS } from '@/lib/feature-flags';
import { SECTION, SHELL, STRETCHED_LINK } from './content';

interface Feature {
  href: string;
  art: ArtName;
  tone: Tone;
  title: string;
  body: string;
  /** Where the tile sits in the grid. */
  span: string;
  /** The tile that stands two rows tall on wide screens: its illustration takes up the extra height. */
  tall?: boolean;
  /** When the tile is wide enough to lie flat, the illustration goes on the right (tiles alternate). */
  artLast?: boolean;
  extra?: React.ReactNode;
}

/** The four states a topic moves through, with the app's own labels and colours. */
function TopicStatuses() {
  return (
    <ul aria-label="Topic statuses" className="mt-4 flex flex-wrap gap-1.5">
      {Object.values(STATUS_CONFIG).map((status) => (
        <li key={status.label} className={cn('tag', `tag-${status.tone}`)}>
          {status.label}
        </li>
      ))}
    </ul>
  );
}

const ANALYTICS_VIEWS = ['Study hours', 'Year heatmap', 'Streaks', 'Subject completion'];

function AnalyticsViews() {
  return (
    <ul aria-label="What Analytics shows" className="mt-4 flex flex-wrap gap-1.5">
      {ANALYTICS_VIEWS.map((view) => (
        <li key={view} className="tag tag-neutral">
          {view}
        </li>
      ))}
    </ul>
  );
}

const PLANNER_PARTS: { icon: IconType; text: string }[] = [
  { icon: ListTodo, text: "Today's tasks, each with a priority" },
  { icon: Timer, text: 'A focus timer for study sessions' },
  { icon: Clock, text: 'Study logs of the time you put in' },
  { icon: Target, text: 'A daily goal, set in hours' },
];

function PlannerParts() {
  return (
    <>
      <ul className="ledger mt-4">
        {PLANNER_PARTS.map(({ icon: Icon, text }) => (
          <li key={text} className="flex items-center gap-3 py-2.5">
            <Icon className="h-[1.2rem] w-[1.2rem] shrink-0 text-tone-ink" weight="duotone" aria-hidden="true" />
            <span className="min-w-0 text-sm font-semibold text-ink">{text}</span>
          </li>
        ))}
      </ul>
      {/* the planner's own priority labels */}
      <ul aria-label="Task priorities" className="mt-3 flex flex-wrap gap-1.5">
        {Object.values(PRIORITY_CONFIG).map((priority) => (
          <li key={priority.label} className={cn('tag', `tag-${priority.tone}`)}>
            {priority.label}
          </li>
        ))}
      </ul>
    </>
  );
}

const FEATURES: Feature[] = [
  {
    href: '/subjects',
    art: 'subjects',
    tone: 'rose',
    title: 'Subjects',
    body: 'The syllabus laid out by academic year, then chapter, then topic. Mark each topic as it moves from not started to revised, tag its importance from must know to nice to know, and record audio notes on it.',
    span: 'md:col-span-2 lg:col-span-8',
    artLast: true,
    extra: <TopicStatuses />,
  },
  {
    href: '/planner',
    art: 'planner',
    tone: 'iris',
    title: 'Daily Planner',
    body: 'Lay the day out before it starts, then work through it one session at a time.',
    span: 'md:col-span-2 lg:col-span-4 lg:row-span-2',
    tall: true,
    extra: <PlannerParts />,
  },
  {
    href: '/revisions',
    art: 'revisions',
    tone: 'gold',
    title: 'Revisions',
    body: 'Every revision is counted, chapter by chapter and topic by topic. See what is due and how much of each subject you have covered.',
    span: 'lg:col-span-4',
    artLast: true,
  },
  {
    href: '/notes',
    art: 'notes',
    tone: 'sage',
    title: 'Notes',
    body: 'Upload PDFs and images for each subject, then read and mark them up with a pen, a highlighter, text and shapes.',
    span: 'lg:col-span-4',
  },
  {
    href: '/exams',
    art: 'exams',
    tone: 'berry',
    title: 'Exams',
    body: 'Schedule each exam and watch the countdown to the day.',
    span: 'lg:col-span-4',
    artLast: true,
  },
  {
    href: '/deadlines',
    art: 'deadlines',
    tone: 'gold',
    title: 'Deadlines',
    body: 'Choose the subjects, chapters and topics to finish by a date and time, then tick them off as you go.',
    span: FEATURE_FLAGS.notes ? 'lg:col-span-8' : 'md:col-span-2 lg:col-span-4',
  },
  {
    href: '/analytics',
    art: 'analytics',
    tone: 'iris',
    title: 'Analytics',
    body: 'The record of the work: study hours, a heatmap of the year, streaks and how far along each subject is.',
    // Closes the grid: beside Deadlines, or on a row of its own when there is a Notes tile.
    span: FEATURE_FLAGS.notes ? 'md:col-span-2 lg:col-span-12' : 'md:col-span-2 lg:col-span-8',
    extra: <AnalyticsViews />,
  },
];

/**
 * One tile of the bento. The tile measures itself: narrow, the illustration
 * sits on top; from 36rem wide it lies flat with the illustration beside the
 * text. The link at the bottom is stretched over the whole card.
 */
function FeatureTile({ feature, index }: { feature: Feature; index: number }) {
  const { href, art, tone, title, body, span, tall, artLast, extra } = feature;
  return (
    <Reveal as="li" delay={(index % 3) * 0.07} className={cn('@container min-w-0', span)}>
      <article
        className={cn(
          'card card-lift group flex h-full flex-col gap-4 p-3.5 sm:p-4 @xl:gap-7',
          artLast ? '@xl:flex-row-reverse' : '@xl:flex-row',
          `tone-${tone}`,
        )}
      >
        <div
          aria-hidden="true"
          className={cn(
            'flex items-center justify-center overflow-hidden rounded-2xl bg-tone-soft px-4 py-3 @xl:w-[46%] @xl:flex-none',
            tall && 'flex-1',
          )}
        >
          <PageArt
            name={art}
            className={cn(
              'max-w-[24rem] transition-transform duration-700 ease-out group-hover:-translate-y-1',
              // the tall tile has room for a larger drawing
              tall ? 'scale-[1.1] group-hover:scale-[1.13] @xl:scale-100 @xl:group-hover:scale-[1.03]' : 'group-hover:scale-[1.03]',
            )}
          />
        </div>

        <div className={cn('flex min-w-0 flex-col px-2 pb-2.5 sm:px-2.5 @xl:flex-1 @xl:justify-center @xl:py-4', !tall && 'flex-1')}>
          <h3 className="display text-2xl text-ink">{title}</h3>
          <p className="mt-2.5 text-base text-ink-soft">{body}</p>
          {extra}
          <p className="mt-auto pt-5 @xl:mt-0">
            <Link href={href} className={cn('link-quiet', STRETCHED_LINK)}>
              Open {title}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </p>
        </div>
      </article>
    </Reveal>
  );
}

/** Sections switched off in lib/feature-flags.ts are left out of the bento. */
const VISIBLE_FEATURES = FEATURES.filter((feature) => feature.href !== '/notes' || FEATURE_FLAGS.notes);

const COUNT_WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'];

/** What's inside: the sections of the app as a bento, each tile a way in. */
export function Features() {
  return (
    <section id="features" tabIndex={-1} aria-labelledby="features-title" className={SECTION}>
      <div className={SHELL}>
        <Reveal className="grid items-end gap-x-12 gap-y-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,27rem)]">
          <div className="min-w-0">
            <p className="eyebrow text-gold-ink">What&apos;s inside</p>
            <h2 id="features-title" className="display mt-3 text-title text-ink">
              {COUNT_WORDS[VISIBLE_FEATURES.length] ?? VISIBLE_FEATURES.length} sections, <span className="display-italic text-brand inline-block">one study routine.</span>
            </h2>
          </div>
          <p className="max-w-xl text-lg text-ink-soft">
            Each part of Athena has one job. Together they carry a topic from its first reading to its last revision.
          </p>
        </Reveal>

        <ul className="mt-9 grid gap-4 sm:mt-11 sm:gap-5 md:grid-cols-2 lg:grid-cols-12">
          {VISIBLE_FEATURES.map((feature, index) => (
            <FeatureTile key={feature.href} feature={feature} index={index} />
          ))}
        </ul>
      </div>
    </section>
  );
}

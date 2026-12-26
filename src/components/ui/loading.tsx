'use client';

import { useEffect, useState } from 'react';
import { PageArt, ReadingOwlArt, Lotus, Sprig, Frame, type ArtName } from '@/components/brand/art';
import { OwlMark } from '@/components/brand/logo';
import { SubjectBanner } from '@/components/brand/subject-art';
import { PageHeader } from '@/components/shared/page-header';
import { SubjectSeal } from '@/components/shared/subject-glyph';
import { SharedElement } from '@/components/ui/shared-element';
import { announceLoader, isLoaderShowing } from '@/lib/loader-presence';
import { getSubjectDisplayName, getSubjectEnglishTitle } from '@/lib/subject-display';
import { cn } from '@/lib/utils';
import { useSubjectsStore } from '@/store/subjects-store';

/* -------------------------------------------------------------------------- */
/* Pieces                                                                      */
/* -------------------------------------------------------------------------- */

/** A tinted stand-in for text or a control. Add a `tone-*` class to tint it with that tone. */
export function Skeleton({ className }: { className?: string }) {
  return <span aria-hidden="true" className={cn('skeleton block', className)} />;
}

/** One band of light that crosses everything inside the nearest positioned parent. */
function Sheen() {
  return <span aria-hidden="true" className="sheen"><i /></span>;
}

/** The owl, blinking, beside what is being loaded. */
function LoadingLine({ children }: { children: React.ReactNode }) {
  return (
    <span className="flex items-center gap-2.5">
      <OwlMark blink className="h-7 w-7" />
      <span>{children}</span>
    </span>
  );
}

const TONES = ['tone-rose', 'tone-gold', 'tone-iris', 'tone-sage'];

/** A search field with nothing in it yet. */
function Field() {
  return (
    <span className="flex h-11 w-full items-center gap-3 rounded-full border border-line px-4">
      <Skeleton className="h-4 w-4 shrink-0 rounded-full" />
      <Skeleton className="h-3 w-36" />
    </span>
  );
}

/** Placeholder rows in the shape of a list inside a card. */
function Rows({ rows, className }: { rows: number; className?: string }) {
  return (
    <div className={cn('ledger', className)}>
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="flex items-center gap-4 py-4">
          <Skeleton className={cn('h-7 w-7 shrink-0 rounded-full', TONES[index % 4])} />
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className={cn('h-4', ['w-2/5', 'w-1/2', 'w-1/3'][index % 3])} />
            <Skeleton className={cn('h-3', ['w-3/5', 'w-2/5', 'w-1/2'][index % 3])} />
          </div>
          <Skeleton className="hidden h-8 w-20 rounded-full sm:block" />
        </div>
      ))}
    </div>
  );
}

/** Title and description of a card, above whatever it holds. */
function CardHeading() {
  return (
    <div className="mb-5 space-y-2.5">
      <Skeleton className="h-6 w-44" />
      <Skeleton className="h-3.5 w-64" />
    </div>
  );
}

/** Same shape as StatCard: badge over figure on phones, side by side from `sm`. */
function StatRow({ count }: { count: number }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className={cn('card flex min-w-0 flex-col items-start gap-3 overflow-hidden p-4 sm:flex-row sm:items-center sm:gap-4 sm:p-5', TONES[index % 4])}>
          <Skeleton className="h-12 w-12 shrink-0 rounded-full" />
          <div className="w-full min-w-0 flex-1 space-y-2.5">
            <Skeleton className="h-7 w-16" />
            <Skeleton className="h-3.5 w-24" />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Subject cards before their illustrations are drawn: the tint and a sprig, waiting. */
function CardGrid({ cards, className }: { cards: number; className?: string }) {
  return (
    <div className={cn('grid gap-5 sm:grid-cols-2 xl:grid-cols-3', className)}>
      {Array.from({ length: cards }, (_, index) => (
        <div key={index} className={cn('card overflow-hidden', TONES[index % 4])}>
          <div className="relative flex h-34 items-start overflow-hidden bg-tone-soft p-4">
            <span className="h-12 w-12 rounded-2xl bg-surface-solid shadow-sm" />
            <Frame viewBox="0 0 160 100" className="absolute bottom-0 right-0 h-full w-auto opacity-45">
              <Lotus x={104} y={92} s={0.95} />
              <Sprig x={146} y={96} s={0.95} flip />
              <Sprig x={58} y={96} s={0.8} />
            </Frame>
          </div>
          <div className="space-y-4 p-5 sm:p-6">
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-3.5 w-1/2" />
            <Skeleton className="h-2 w-full rounded-full" />
            <Skeleton className="h-3.5 w-2/3" />
          </div>
        </div>
      ))}
    </div>
  );
}

const BARS = [38, 62, 48, 80, 56, 92, 70, 44, 76, 60, 88, 52];

/** A chart whose bars are still finding their height. */
function ChartCard({ className }: { className?: string }) {
  return (
    <div className={cn('card min-w-0 p-5 sm:p-7', className)}>
      <CardHeading />
      <div className="flex h-56 items-end gap-2 border-b border-line sm:h-64 sm:gap-3.5">
        {BARS.map((height, index) => (
          <span key={index} className={cn('h-full min-w-0 flex-1 items-end', index > 7 ? 'hidden sm:flex' : 'flex')}>
            <span
              className={cn('skeleton chart-bar block w-full rounded-b-none', index % 3 === 1 && 'tone-iris', index % 3 === 2 && 'tone-gold')}
              style={{ height: `${height}%`, animationDelay: `${index * -170}ms` }}
            />
          </span>
        ))}
      </div>
    </div>
  );
}

/** Stands in for the plum card that leads a page (the timer, the next exam). */
function JewelCard({ className }: { className?: string }) {
  return (
    <div className={cn('card-jewel flex min-h-72 flex-col justify-between gap-6 p-6 sm:p-7', className)}>
      <div className="space-y-3">
        <Skeleton className="h-3.5 w-28" />
        <Skeleton className="h-8 w-52" />
      </div>
      <Skeleton className="h-16 w-40" />
      <div className="flex gap-3">
        <Skeleton className="h-11 w-32 rounded-full" />
        <Skeleton className="h-11 w-24 rounded-full" />
      </div>
    </div>
  );
}

/** The next exam beside its details: the shape of the exams list. */
function Feature() {
  return (
    <div className="space-y-5">
      <Skeleton className="h-7 w-36" />
      <div className="grid gap-4 sm:gap-5 lg:grid-cols-12">
        <JewelCard className="lg:col-span-5" />
        <div className="card p-5 sm:p-7 lg:col-span-7"><Rows rows={3} /></div>
      </div>
    </div>
  );
}

/** Same frame as ChapterAccordion on the subject page. */
function Chapters({ count }: { count: number }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="card flex flex-wrap items-center gap-x-4 gap-y-3 p-4 md:flex-nowrap md:p-5">
          <Skeleton className="tone-gold h-9 w-9 shrink-0 rounded-full" />
          <div className="flex min-w-0 flex-1 flex-col-reverse gap-3 md:flex-col">
            <Skeleton className={cn('h-5 max-md:w-4/5', ['md:w-2/5', 'md:w-1/3', 'md:w-1/2'][index % 3])} />
            <div className="flex gap-1.5">
              <Skeleton className="tone-iris h-6.5 w-12 rounded-full" />
              <Skeleton className="tone-gold h-6.5 w-11 rounded-full" />
            </div>
          </div>
          <div className="flex w-full items-center gap-4 border-t border-line pt-3 md:w-auto md:border-l md:border-t-0 md:pl-5 md:pt-0">
            <div className="min-w-0 flex-1 space-y-2.5 md:w-40 md:flex-none">
              <Skeleton className="h-3.5 w-20" />
              <Skeleton className="h-1.5 w-full rounded-full" />
            </div>
            <Skeleton className="tone-sage h-6.5 w-6.5 shrink-0 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Whole pages                                                                 */
/* -------------------------------------------------------------------------- */

/** The pages that have a loading screen: what each says, and the banner it opens with. */
const PAGE_BANNERS = {
  dashboard: { label: 'Getting your day ready', title: 'Dashboard' },
  subjects: { label: 'Loading your subjects', title: 'Subjects', art: 'subjects', hasAction: true },
  subject: { label: 'Opening the syllabus' },
  planner: { label: 'Laying out your day', title: 'Daily Planner', art: 'planner', hasAction: true },
  notes: { label: 'Loading your notes', title: 'Notes', art: 'notes' },
  revisions: { label: 'Loading your revisions', title: 'Revisions', art: 'revisions' },
  revision: { label: 'Loading your revisions' },
  deadlines: { label: 'Checking what is due', title: 'Deadlines', art: 'deadlines', hasAction: true },
  exams: { label: 'Loading your exams', title: 'Exams & Tests', art: 'exams', hasAction: true },
  analytics: { label: 'Adding up your progress', title: 'Analytics', art: 'analytics', hasAction: true },
  settings: { label: 'Loading your settings', title: 'Settings', art: 'settings' },
  stories: { label: 'Loading your stories', title: 'Sleep Stories', art: 'stories' },
  anatomy: { label: 'Setting up the lab', title: 'Human Anatomy Lab' },
} satisfies Record<string, { label: string; title?: string; art?: ArtName; hasAction?: boolean }>;

export type PageLoaderName = keyof typeof PAGE_BANNERS;

/** The real page banner. Only what depends on data is missing from it. */
function Banner({ page }: { page: PageLoaderName }) {
  const { label, title, art, hasAction }: { label: string; title?: string; art?: ArtName; hasAction?: boolean } = PAGE_BANNERS[page];
  return (
    <PageHeader
      title={title}
      art={art}
      // The planner's label is today's date, which is not known here
      eyebrow={page === 'planner' ? <Skeleton className="h-3.5 w-32" /> : undefined}
      description={<LoadingLine>{label}</LoadingLine>}
    >
      {hasAction && <Skeleton className="h-11 w-36 rounded-full" />}
    </PageHeader>
  );
}

/** A subject's banner. Coming from its card the subject is already known, so it shows at once. */
function SubjectPageBanner({ subjectId, isRevision }: { subjectId?: string; isRevision: boolean }) {
  const subject = useSubjectsStore((state) => state.subjects.find((item) => item.id === subjectId));
  const englishTitle = subject && getSubjectEnglishTitle(subject);
  return (
    <PageHeader
      back={isRevision ? { href: '/revisions', label: 'Back to Revisions' } : { href: '/subjects', label: 'Back to Subjects' }}
      eyebrow={isRevision ? 'Revise' : undefined}
      artSlot={subject ? (
        <SharedElement name={`art:${subject.id}`} className="block"><SubjectBanner name={subject.name} color={subject.color} /></SharedElement>
      ) : (
        <Skeleton className="aspect-[7/4] w-full rounded-[var(--radius-2xl)]" />
      )}
      title={
        <span className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
          {subject ? (
            <>
              <SharedElement name={`seal:${subject.id}`} className="block w-fit shrink-0">
                <SubjectSeal icon={subject.icon} color={subject.color} name={subject.name} size={isRevision ? 'md' : 'lg'} />
              </SharedElement>
              <span className="min-w-0">{getSubjectDisplayName(subject)}</span>
            </>
          ) : (
            <>
              <Skeleton className="h-14 w-14 shrink-0 rounded-2xl" />
              <Skeleton className="h-11 w-72" />
            </>
          )}
        </span>
      }
      description={
        <>
          {englishTitle && <span className="display-italic mb-2 block text-xl text-ink sm:text-2xl">{englishTitle}</span>}
          <LoadingLine>{PAGE_BANNERS[isRevision ? 'revision' : 'subject'].label}</LoadingLine>
        </>
      }
    />
  );
}

function PageShape({ page, subjectId }: { page: PageLoaderName; subjectId?: string }) {
  switch (page) {
    case 'dashboard':
      return (
        <>
          <div className="grid items-center gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-10">
            <div className="space-y-5 px-1 py-2">
              <p className="text-lg text-ink-soft"><LoadingLine>{PAGE_BANNERS.dashboard.label}</LoadingLine></p>
              <Skeleton className="h-12 w-72 lg:h-16" />
              <Skeleton className="h-12 w-96 lg:h-16" />
              <Skeleton className="h-4 w-80" />
              <div className="flex gap-3">
                <Skeleton className="h-12 w-48 rounded-full" />
                <Skeleton className="h-12 w-32 rounded-full" />
              </div>
            </div>
            <div className="card grid items-center gap-6 p-6 sm:grid-cols-[auto_minmax(0,1fr)] sm:p-7">
              <span className="ring-loader justify-self-center" />
              <div className="space-y-3">
                <Skeleton className="h-3.5 w-28" />
                <Skeleton className="h-8 w-44" />
                <Skeleton className="h-20 w-full" />
              </div>
            </div>
          </div>
          <StatRow count={4} />
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="card p-5 sm:p-7 lg:col-span-7"><CardHeading /><Rows rows={3} /></div>
            <JewelCard className="lg:col-span-5" />
          </div>
        </>
      );
    case 'planner':
      return (
        <>
          <Banner page={page} />
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="card min-w-0 p-5 sm:p-7 lg:col-span-7"><CardHeading /><Rows rows={5} /></div>
            <div className="order-first grid min-w-0 content-start gap-6 md:grid-cols-2 lg:order-none lg:col-span-5 lg:grid-cols-1">
              <JewelCard />
              <div className="card p-5 sm:p-7"><CardHeading /><Skeleton className="h-32 w-full" /></div>
            </div>
          </div>
        </>
      );
    case 'analytics':
      return (
        <>
          <Banner page={page} />
          <div className="card flex gap-2 p-3 sm:p-4">{['w-20', 'w-24', 'w-16', 'w-24 max-sm:hidden'].map((width) => <Skeleton key={width} className={cn('h-10 rounded-full', width)} />)}</div>
          <StatRow count={4} />
          <ChartCard />
        </>
      );
    case 'settings':
      return (
        <>
          <Banner page={page} />
          {Array.from({ length: 3 }, (_, index) => (
            <div key={index} className="card grid gap-5 p-5 sm:p-7 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-x-10 xl:grid-cols-[20rem_minmax(0,1fr)]">
              <CardHeading />
              <Skeleton className={cn('h-20 w-full max-w-3xl', TONES[index])} />
            </div>
          ))}
        </>
      );
    case 'deadlines':
    case 'exams':
      return (
        <>
          <Banner page={page} />
          <Feature />
        </>
      );
    case 'subject':
    case 'revision':
      return (
        <>
          <SubjectPageBanner subjectId={subjectId} isRevision={page === 'revision'} />
          {page === 'subject' && <StatRow count={4} />}
          <div className="card p-4 sm:p-5"><Field /></div>
          <Chapters count={4} />
        </>
      );
    default:
      return (
        <>
          <Banner page={page} />
          <div className="card space-y-5 p-5 sm:p-7">
            <Skeleton className="h-10 w-64" />
            <Skeleton className="h-2.5 w-full rounded-full" />
            <Field />
          </div>
          <CardGrid cards={3} />
        </>
      );
  }
}

/**
 * A whole page while it loads: the page's own banner, then tinted stand-ins in the shape of
 * what is coming. `subjectId` names the subject on its two detail pages.
 */
export function PageLoader({ page, subjectId, className }: { page: PageLoaderName; subjectId?: string; className?: string }) {
  // A second loader takes over from the first without a new entrance.
  const [isInPlace] = useState(isLoaderShowing);
  useEffect(announceLoader, []);
  return (
    // Never shorter than the screen, so the footer does not jump up while a page loads.
    <div role="status" aria-busy="true" className={cn('relative min-h-dvh w-full', className)}>
      <span className="sr-only">{PAGE_BANNERS[page].label}</span>
      <div aria-hidden="true" inert className={cn('loader space-y-6 sm:space-y-8', !isInPlace && 'loader-parts')}>
        <PageShape page={page} subjectId={subjectId} />
      </div>
      <Sheen />
    </div>
  );
}

/** What the cover between two pages shows: the page it is opening. */
export function CoverScreen({ page, subjectId }: { page: PageLoaderName; subjectId?: string }) {
  const subject = useSubjectsStore((state) => state.subjects.find((item) => item.id === subjectId));
  const { label, title, art }: { label: string; title?: string; art?: ArtName } = PAGE_BANNERS[page];
  return (
    <div role="status" className="flex w-full max-w-xl flex-col items-center px-6 text-center">
      <div aria-hidden="true" className="cover-part w-64 sm:w-80">
        {subject ? (
          <SubjectBanner name={subject.name} color={subject.color} />
        ) : art ? (
          <PageArt name={art} className="w-full" />
        ) : (
          <ReadingOwlArt className="mx-auto w-52 sm:w-60" />
        )}
      </div>
      <p className="cover-part display mt-6 text-4xl text-ink wrap-anywhere sm:text-5xl">
        <span className="sr-only">Opening </span>
        {subject ? getSubjectDisplayName(subject) : title}
      </p>
      <p aria-hidden="true" className="cover-part display-italic mt-2.5 text-lg text-ink-soft">{label}</p>
      <span aria-hidden="true" className="cover-part boot-line mt-7" />
    </div>
  );
}

/** The first thing on screen while Athena itself starts: the owl, reading. */
export function BootScreen() {
  return (
    <div role="status" className="grid min-h-dvh place-items-center p-6">
      <div className="wash" aria-hidden="true"><i /><i /><i /></div>
      <div className="boot flex flex-col items-center text-center">
        <ReadingOwlArt className="w-60 sm:w-72" />
        <p aria-hidden="true" className="display mt-5 text-4xl text-ink">Athena</p>
        <p aria-hidden="true" className="display-italic mt-2 text-lg text-ink-soft">Wisdom in every session</p>
        <span aria-hidden="true" className="boot-line mt-6" />
        <span className="sr-only">Opening Athena</span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Parts of a page                                                             */
/* -------------------------------------------------------------------------- */

/** A loader for one part of a page; the rest of the page stays usable. */
function PartLoader({ label, className, children }: { label: string; className?: string; children: React.ReactNode }) {
  return (
    <div role="status" aria-busy="true" className={cn('relative animate-fade', className)}>
      <span className="sr-only">{label}</span>
      {children}
      <Sheen />
    </div>
  );
}

export function SectionLoader({ rows = 3, className }: { rows?: number; className?: string }) {
  return <PartLoader label="Loading content" className={className}><Rows rows={rows} /></PartLoader>;
}

export function CardGridLoader({ cards = 6, className }: { cards?: number; className?: string }) {
  return <PartLoader label="Loading cards"><CardGrid cards={cards} className={className} /></PartLoader>;
}

export function StatRowLoader({ count = 4 }: { count?: number }) {
  return <PartLoader label="Loading figures"><StatRow count={count} /></PartLoader>;
}

export function ChartLoader() {
  return <PartLoader label="Loading chart"><ChartCard /></PartLoader>;
}

/** Also the shape of the Deadlines page: a jewel countdown with its list beside it. */
export function DeadlinesLoader() {
  return <PartLoader label="Loading deadlines"><Feature /></PartLoader>;
}

export function ExamsLoader() {
  return <PartLoader label="Loading exams"><Feature /></PartLoader>;
}

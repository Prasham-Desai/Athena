'use client';

import Link from 'next/link';
import { Logo } from '@/components/brand/logo';
import { FooterArt } from '@/components/brand/art';
import { Reveal } from '@/components/ui/reveal';
import { useActiveYearLabel } from './academic-year-selector';
import { FEATURE_FLAGS } from '@/lib/feature-flags';

const GROUPS: { title: string; links: { href: string; label: string }[] }[] = [
  {
    title: 'Study',
    links: [
      { href: '/dashboard', label: 'Dashboard' },
      { href: '/subjects', label: 'Subjects' },
      { href: '/planner', label: 'Daily Planner' },
    ],
  },
  {
    title: 'Review',
    links: [
      ...(FEATURE_FLAGS.notes ? [{ href: '/notes', label: 'Notes' }] : []),
      { href: '/revisions', label: 'Revisions' },
      { href: '/deadlines', label: 'Deadlines' },
      { href: '/exams', label: 'Exams' },
    ],
  },
  {
    title: 'Record',
    links: [
      { href: '/analytics', label: 'Analytics' },
      { href: '/settings', label: 'Settings' },
    ],
  },
];

/**
 * Footer banner: the brand, where to go next, and a dusk landscape of
 * herb-covered hills with the owl on its branch.
 */
export function SiteFooter() {
  const yearLabel = useActiveYearLabel();

  return (
    <Reveal as="div" className="mt-16 sm:mt-24">
      <footer className="card relative overflow-hidden" aria-label="Site footer">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_30%,color-mix(in_srgb,var(--rose)_10%,transparent))]"
        />

        <div className="relative grid gap-x-10 gap-y-10 px-6 pt-8 sm:grid-cols-3 sm:px-9 sm:pt-10 lg:grid-cols-[minmax(0,1.8fr)_repeat(3,minmax(0,1fr))] lg:px-12 lg:pt-12">
          <div className="sm:col-span-3 lg:col-span-1">
            <Logo size="md" />
            <p className="display-italic mt-5 max-w-sm text-2xl leading-snug text-ink sm:text-3xl">
              Wisdom in <span className="text-brand">every session</span>.
            </p>
            <p className="mt-3 max-w-sm text-sm text-ink-soft">
              Subjects, revisions, daily planning and analytics — your whole syllabus kept in one place.
            </p>
          </div>

          {GROUPS.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <p className="eyebrow text-gold-ink">{group.title}</p>
              <ul className="mt-3.5 space-y-1">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-flex min-h-9 items-center bg-[linear-gradient(var(--rose),var(--rose))] bg-[length:0_2px] bg-[position:0_85%] bg-no-repeat text-sm font-semibold text-ink-soft transition-[background-size,color] duration-500 ease-out hover:bg-[length:100%_2px] hover:text-ink"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        {/* landscape */}
        <div className="relative mt-8 h-32 sm:h-44 lg:h-56 xl:h-64">
          <FooterArt />
        </div>

        <div className="relative flex flex-col gap-1.5 border-t border-line bg-surface-solid/70 px-6 py-4 text-xs font-semibold text-ink-soft sm:flex-row sm:items-center sm:justify-between sm:px-9 lg:px-12">
          <span>{yearLabel || 'Athena'}</span>
          <span>Set in Playfair Display &amp; DM Sans</span>
          <span>Athena · MIT License</span>
        </div>
      </footer>
    </Reveal>
  );
}

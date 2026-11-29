'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowLeft } from '@/components/ui/icons';
import { PageArt, type ArtName } from '@/components/brand/art';
import { useActiveYearLabel } from '@/components/layout/academic-year-selector';
import { cn } from '@/lib/utils';

interface PageHeaderProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Page actions; they sit under the description and wrap on small screens. */
  children?: React.ReactNode;
  className?: string;
  /** Small label above the title. Defaults to the active academic year. */
  eyebrow?: React.ReactNode;
  /** Back link shown above the eyebrow on detail pages. */
  back?: { href: string; label: string };
  /** Banner illustration for the page (shown from tablet width up). */
  art?: ArtName;
  /** A custom illustration in place of `art`, e.g. a subject's own banner. */
  artSlot?: React.ReactNode;
}

/**
 * Page banner: every page opens with the same card — a gold eyebrow, a serif
 * title, a short description, the page's actions, and its illustration.
 */
export function PageHeader({ title, description, children, className, eyebrow, back, art, artSlot }: PageHeaderProps) {
  const yearLabel = useActiveYearLabel();
  const label = eyebrow === undefined ? yearLabel : eyebrow;
  const hasArt = Boolean(art || artSlot);

  return (
    <motion.header
      initial={{ opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className={cn('card relative mb-6 overflow-hidden sm:mb-8', className)}
    >
      {/* a wash of brand light from the art side */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_120%_at_100%_0%,color-mix(in_srgb,var(--rose)_13%,transparent),transparent_70%)]"
      />

      <div className={cn('relative grid items-center gap-x-8 gap-y-6 p-6 sm:p-8 lg:p-10', hasArt && 'md:grid-cols-[minmax(0,1fr)_minmax(0,17rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,21rem)]')}>
        <div className="min-w-0">
          {back && (
            <Link href={back.href} className="group/back mb-4 inline-flex min-h-9 items-center gap-1.5 text-sm font-bold text-ink-soft transition-colors hover:text-ink">
              <ArrowLeft className="h-4 w-4 transition-transform duration-300 ease-out group-hover/back:-translate-x-1" />
              {back.label}
            </Link>
          )}
          {label && <p className="eyebrow mb-3 text-gold-ink">{label}</p>}
          <h1 className="display text-title text-ink wrap-anywhere">{title}</h1>
          {description && <p className="mt-3 max-w-2xl text-base text-ink-soft wrap-anywhere sm:text-lg">{description}</p>}
          {children && <div className="mt-6 flex flex-wrap items-center gap-2.5">{children}</div>}
        </div>

        {hasArt && (
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="hidden min-w-0 md:block"
          >
            {artSlot ?? (art && <PageArt name={art} />)}
          </motion.div>
        )}
      </div>
    </motion.header>
  );
}

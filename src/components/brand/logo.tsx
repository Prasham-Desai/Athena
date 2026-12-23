import { useId } from 'react';
import { cn } from '@/lib/utils';

/**
 * Athena's mark: the owl of Athena as one solid emblem — ear tufts, two wide
 * eyes under a single sweeping brow, and a leaf on its chest for the herbs of
 * the syllabus. Built from filled shapes so it holds from a 16px favicon to a
 * splash screen.
 *
 * `tone="color"` fills the owl with the plum-to-coral brand gradient (for light
 * and dark surfaces); `tone="white"` is the white owl that sits on the gradient
 * tile (see `LogoBadge`). `blink` is for loaders.
 */
export function OwlMark({ className, tone = 'color', blink = false }: { className?: string; tone?: 'color' | 'white'; blink?: boolean }) {
  const id = useId();
  const color = tone === 'color';
  const body = color ? `url(#${id})` : '#ffffff';
  const eye = color ? '#ffffff' : '#6a2452';
  const pupil = color ? '#3a1838' : '#ffffff';
  const glint = color ? '#ffffff' : '#6a2452';
  const leaf = color ? '#ffffff' : '#d0457b';
  const vein = color ? 'var(--rose)' : '#ffffff';

  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false" className={cn('h-10 w-10 shrink-0', className)}>
      {color && (
        <defs>
          <linearGradient id={id} x1="6" y1="3" x2="42" y2="46" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="var(--plum)" />
            <stop offset="0.55" stopColor="var(--rose)" />
            <stop offset="1" stopColor="var(--coral)" />
          </linearGradient>
        </defs>
      )}
      {/* Head and body, with the ear tufts */}
      <path
        fill={body}
        d="M7.5 5C12.5 8.9 18 10.8 24 10.8C30 10.8 35.5 8.9 40.5 5C42.3 11.6 43 17.8 43 24.3C43 35.7 34.8 44 24 44C13.2 44 5 35.7 5 24.3C5 17.8 5.7 11.6 7.5 5Z"
      />
      {/* Eyes */}
      <circle cx="15.7" cy="22.6" r="7.9" fill={eye} />
      <circle cx="32.3" cy="22.6" r="7.9" fill={eye} />
      <circle cx="17.1" cy="23.3" r="3.6" fill={pupil} />
      <circle cx="30.9" cy="23.3" r="3.6" fill={pupil} />
      <circle cx="18.3" cy="22" r="1.05" fill={glint} />
      <circle cx="32.1" cy="22" r="1.05" fill={glint} />
      {blink && [15.7, 32.3].map((cx) => <circle key={cx} className="owl-lid" cx={cx} cy={22.6} r={8.1} fill={body} />)}
      {/* One brow sweeping from tuft to tuft */}
      <path
        d="M9.5 9.5C15.2 12.6 20.2 15.6 24 20.4C27.8 15.6 32.8 12.6 38.5 9.5"
        fill="none"
        stroke={body}
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Beak */}
      <path d="M24 24.4L27.1 29C25.7 31.1 24.7 32.5 24 33.5C23.3 32.5 22.3 31.1 20.9 29Z" fill="#ffc58f" />
      {/* Leaf on the chest */}
      <path d="M24 34.6C27.4 36.6 27.4 40.4 24 42.4C20.6 40.4 20.6 36.6 24 34.6Z" fill={leaf} />
      <path d="M24 36.4V40.8" stroke={vein} strokeWidth="0.9" strokeLinecap="round" />
    </svg>
  );
}

const BADGE_SIZES = {
  sm: 'h-9 w-9',
  md: 'h-11 w-11',
  lg: 'h-16 w-16',
  xl: 'h-24 w-24',
};

/** The app-icon form of the logo: the white owl on a brand-gradient tile. */
export function LogoBadge({ size = 'md', className, title }: { size?: keyof typeof BADGE_SIZES; className?: string; title?: string }) {
  return (
    <span
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center rounded-[30%] bg-[image:var(--grad-brand)] shadow-[var(--shadow-brand)]',
        BADGE_SIZES[size],
        className,
      )}
    >
      {/* soft top light, so the tile reads as a polished object */}
      <span className="pointer-events-none absolute inset-0 rounded-[30%] bg-[radial-gradient(circle_at_28%_18%,rgba(255,255,255,0.34),transparent_58%)]" />
      <OwlMark tone="white" className="relative h-[72%] w-[72%]" />
    </span>
  );
}

const LOGO_SIZES = {
  sm: { mark: 'h-10 w-10', word: 'text-[1.45rem]', gap: 'gap-2.5' },
  md: { mark: 'h-12 w-12', word: 'text-[1.75rem]', gap: 'gap-3' },
  lg: { mark: 'h-16 w-16', word: 'text-[2.2rem]', gap: 'gap-3.5' },
};

/** Mark plus wordmark, for the header, login and footer. */
export function Logo({ size = 'md', tagline = false, className }: { size?: keyof typeof LOGO_SIZES; tagline?: boolean; className?: string }) {
  const dims = LOGO_SIZES[size];
  return (
    <span className={cn('flex min-w-0 items-center', dims.gap, className)}>
      <OwlMark className={cn(dims.mark, 'drop-shadow-[0_6px_10px_rgba(var(--shadow-rgb),0.28)]')} />
      <span className="flex min-w-0 flex-col leading-none">
        <span className={cn('display leading-none tracking-[-0.015em] text-ink', dims.word)}>Athena</span>
        {tagline && <span className="display-italic mt-1.5 truncate text-sm text-ink-soft">Wisdom in every session</span>}
      </span>
    </span>
  );
}

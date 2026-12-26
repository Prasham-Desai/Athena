'use client';

import { useId } from 'react';
import { cn } from '@/lib/utils';

/**
 * Athena's illustration set.
 *
 * One hand-drawn vector language for every banner: soft pastel shapes, a thin
 * plum outline, and the plum-to-coral brand gradient on the object that
 * matters. Each scene shows what its page is about — the syllabus as a stack
 * of texts with a mortar of herbs, revision as cards inside a returning cycle,
 * the planner as a calendar and a stopwatch — with the owl and the lotus
 * recurring as the brand's own motifs.
 *
 * Colours come from the `--art-*` custom properties, so the art follows the
 * light and dark themes. All illustrations are decorative (`aria-hidden`).
 */

export const LINE = 'var(--art-line)';
export const PAPER = 'var(--art-paper)';
export const BLUSH = 'var(--art-blush)';
export const PEACH = 'var(--art-peach)';
export const LILAC = 'var(--art-lilac)';
export const SAGE = 'var(--art-sage)';
export const GOLD = 'var(--art-gold)';
export const EYE = '#ffffff';
export const PUPIL = '#2b1a2e';

export const STROKE = { stroke: LINE, strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

export type ArtName = 'subjects' | 'revisions' | 'planner' | 'notes' | 'deadlines' | 'exams' | 'analytics' | 'settings' | 'stories';

export interface ArtProps {
  className?: string;
}

/* -------------------------------------------------------------------------- */
/* Shared defs and motifs                                                      */
/* -------------------------------------------------------------------------- */

export function Defs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}-brand`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="var(--plum)" />
        <stop offset="0.52" stopColor="var(--rose)" />
        <stop offset="1" stopColor="var(--coral)" />
      </linearGradient>
      <linearGradient id={`${id}-sun`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="var(--coral)" />
        <stop offset="1" stopColor="var(--rose)" />
      </linearGradient>
    </defs>
  );
}

export function Shadow({ cx, cy, rx, ry = 10 }: { cx: number; cy: number; rx: number; ry?: number }) {
  return <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={LINE} opacity={0.09} />;
}

/** Four-point sparkle. */
export function Sparkle({ x, y, s = 8, fill = 'var(--gold)' }: { x: number; y: number; s?: number; fill?: string }) {
  const k = s * 0.2;
  return (
    <path
      d={`M${x} ${y - s}Q${x + k} ${y - k} ${x + s} ${y}Q${x + k} ${y + k} ${x} ${y + s}Q${x - k} ${y + k} ${x - s} ${y}Q${x - k} ${y - k} ${x} ${y - s}Z`}
      fill={fill}
    />
  );
}

/** A single leaf with its vein; `r` rotates it around its base. */
export function Leaf({ x, y, r = 0, l = 28, fill = SAGE }: { x: number; y: number; r?: number; l?: number; fill?: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r})`}>
      <path
        d={`M0 0C${l * 0.32} ${-l * 0.36} ${l * 0.8} ${-l * 0.26} ${l} 0C${l * 0.8} ${l * 0.26} ${l * 0.32} ${l * 0.36} 0 0Z`}
        fill={fill}
        {...STROKE}
        strokeWidth={1.6}
      />
      <path d={`M${l * 0.12} 0H${l * 0.82}`} stroke={LINE} strokeWidth={1.2} strokeLinecap="round" opacity={0.55} />
    </g>
  );
}

/** A herb sprig: a curved stem with paired leaves. Origin is the base of the stem. */
export function Sprig({ x, y, s = 1, flip = false }: { x: number; y: number; s?: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <path d="M0 0C2 -22 8 -44 22 -66" fill="none" {...STROKE} strokeWidth={1.8} />
      <Leaf x={2} y={-14} r={-150} l={22} />
      <Leaf x={4} y={-22} r={-24} l={24} />
      <Leaf x={9} y={-38} r={-158} l={20} />
      <Leaf x={12} y={-45} r={-34} l={22} />
      <Leaf x={22} y={-66} r={-72} l={20} />
    </g>
  );
}

/** A lotus: five petals over a pair of resting leaves. Origin is the base. */
export function Lotus({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  const petal = 'M0 0C-11 -13 -9 -30 0 -42C9 -30 11 -13 0 0Z';
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-34 0C-22 -9 -8 -8 0 0C8 -8 22 -9 34 0C22 7 8 6 0 0C-8 6 -22 7 -34 0Z" fill={SAGE} {...STROKE} strokeWidth={1.6} />
      <path d={petal} fill={BLUSH} {...STROKE} strokeWidth={1.6} transform="rotate(-58) scale(0.78)" />
      <path d={petal} fill={BLUSH} {...STROKE} strokeWidth={1.6} transform="rotate(58) scale(0.78)" />
      <path d={petal} fill={PAPER} {...STROKE} strokeWidth={1.6} transform="rotate(-28) scale(0.92)" />
      <path d={petal} fill={PAPER} {...STROKE} strokeWidth={1.6} transform="rotate(28) scale(0.92)" />
      <path d={petal} fill={BLUSH} {...STROKE} strokeWidth={1.6} />
    </g>
  );
}

/** The owl, sitting. Origin is the point between its feet; about 68 × 90 at s = 1. */
export function Owl({ x, y, s = 1, blink = false }: { x: number; y: number; s?: number; blink?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* ear tufts */}
      <path d="M-27 -68-32 -91-11 -80Z" fill={PAPER} {...STROKE} />
      <path d="M27 -68 32 -91 11 -80Z" fill={PAPER} {...STROKE} />
      {/* wings */}
      <path d="M-31 -48c-10 16-8 32 3 42 6-14 6-28-3-42Z" fill={LILAC} {...STROKE} />
      <path d="M31 -48c10 16 8 32-3 42-6-14-6-28 3-42Z" fill={LILAC} {...STROKE} />
      {/* body */}
      <path d="M0 -85C22 -85 34 -67 34 -45C34 -19 20 -3 0 -3C-20 -3 -34 -19 -34 -45C-34 -67 -22 -85 0 -85Z" fill={PAPER} {...STROKE} strokeWidth={2.2} />
      {/* belly with the letter A */}
      <path d="M0 -50C13 -50 19 -39 19 -28C19 -15 11 -7 0 -7C-11 -7 -19 -15 -19 -28C-19 -39 -13 -50 0 -50Z" fill={BLUSH} />
      <path d="M0 -41-8 -17M0 -41 8 -17M-5 -25H5" fill="none" stroke="var(--rose)" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
      {/* eyes */}
      <circle cx={-13} cy={-61} r={11.5} fill={EYE} {...STROKE} />
      <circle cx={13} cy={-61} r={11.5} fill={EYE} {...STROKE} />
      <circle cx={-11.5} cy={-60} r={4.8} fill={PUPIL} />
      <circle cx={11.5} cy={-60} r={4.8} fill={PUPIL} />
      <circle cx={-10} cy={-62} r={1.6} fill={EYE} />
      <circle cx={13} cy={-62} r={1.6} fill={EYE} />
      {blink && [-13, 13].map((cx) => <circle key={cx} className="owl-lid" cx={cx} cy={-61} r={11.5} fill={LILAC} {...STROKE} />)}
      {/* brow and beak */}
      <path d="M-27 -75Q-13 -77 0 -65Q13 -77 27 -75" fill="none" {...STROKE} strokeWidth={2.4} />
      <path d="M0 -57-4.6 -49.5h9.2Z" fill="var(--gold)" {...STROKE} strokeWidth={1.5} />
      {/* feet */}
      <path d="M-13 -2q4.5 -7 9 0M4 -2q4.5 -7 9 0" fill="none" stroke="var(--gold)" strokeWidth={3} strokeLinecap="round" />
    </g>
  );
}

/** A closed book lying flat, seen from its spine side. */
export function Book({ x, y, w, h = 28, fill, spine }: { x: number; y: number; w: number; h?: number; fill: string; spine: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={7} fill={fill} {...STROKE} />
      <path d={`M${x + 20} ${y + 6}h${w - 28}v${h - 12}h-${w - 28}z`} fill={PAPER} />
      <path d={`M${x + 28} ${y + 11}h${w - 44}M${x + 28} ${y + h - 11}h${w - 44}`} stroke={LINE} strokeWidth={1.2} strokeLinecap="round" opacity={0.28} />
      <path d={`M${x} ${y + 7}a7 7 0 0 1 7-7h13v${h}h-13a7 7 0 0 1-7-7z`} fill={spine} />
      <path d={`M${x + 20} ${y}v${h}`} stroke={LINE} strokeWidth={1.4} opacity={0.5} />
    </g>
  );
}

export function Frame({ viewBox, className, children }: { viewBox: string; className?: string; children: React.ReactNode }) {
  return (
    <svg viewBox={viewBox} fill="none" aria-hidden="true" focusable="false" className={cn('h-auto w-full', className)}>
      {children}
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* Page banners (420 × 240)                                                    */
/* -------------------------------------------------------------------------- */

/** Subjects — the syllabus: classical texts, a mortar of herbs, the owl keeping watch. */
export function SubjectsArt({ className }: ArtProps) {
  const id = useId();
  const brand = `url(#${id}-brand)`;
  return (
    <Frame viewBox="0 0 420 240" className={className}>
      <Defs id={id} />
      <circle cx={282} cy={104} r={92} fill={brand} opacity={0.1} />
      <Shadow cx={214} cy={216} rx={182} />

      {/* herbs and mortar */}
      <Sprig x={26} y={210} s={1.1} />
      <ellipse cx={84} cy={152} rx={46} ry={9} fill={PAPER} {...STROKE} />
      <Leaf x={74} y={152} r={-112} l={30} />
      <Leaf x={86} y={152} r={-84} l={36} />
      <Leaf x={96} y={152} r={-58} l={28} />
      <path d="M100 150 128 100" stroke={LINE} strokeWidth={14} strokeLinecap="round" />
      <path d="M100 150 128 100" stroke={GOLD} strokeWidth={10} strokeLinecap="round" />
      <path d="M38 152q46 13 92 0c0 32-20 54-46 54s-46-22-46-54Z" fill={SAGE} {...STROKE} />
      <path d="M52 172q32 9 64 0" stroke={LINE} strokeWidth={1.4} strokeLinecap="round" opacity={0.4} />

      <Lotus x={154} y={211} s={0.5} />

      {/* the texts */}
      <Book x={176} y={180} w={206} fill={BLUSH} spine={brand} />
      <Book x={190} y={152} w={180} fill={LILAC} spine="var(--iris)" />
      <Book x={180} y={124} w={196} fill={PEACH} spine="var(--coral)" />
      <path d="M338 152v24l8-6.5 8 6.5v-24z" fill="var(--rose)" {...STROKE} strokeWidth={1.4} />

      {/* a rolled manuscript resting on the stack */}
      <rect x={308} y={104} width={62} height={20} rx={10} fill={PAPER} {...STROKE} />
      <rect x={330} y={104} width={11} height={20} fill={brand} />
      <circle cx={370} cy={114} r={10} fill={GOLD} {...STROKE} />
      <circle cx={370} cy={114} r={4} fill={PAPER} {...STROKE} strokeWidth={1.4} />

      <Owl x={254} y={124} s={0.98} />

      <Sparkle x={166} y={62} s={9} />
      <Sparkle x={398} y={74} s={6} fill="var(--rose)" />
      <Sparkle x={20} y={112} s={5} fill="var(--rose)" />
    </Frame>
  );
}

/** Revisions — spaced repetition: cards inside a returning cycle, time in the glass, widening intervals. */
export function RevisionsArt({ className }: ArtProps) {
  const id = useId();
  const brand = `url(#${id}-brand)`;
  return (
    <Frame viewBox="0 0 420 240" className={className}>
      <Defs id={id} />
      <circle cx={250} cy={118} r={96} fill={brand} opacity={0.08} />

      {/* the cycle */}
      <path d="M250 34A84 84 0 0 1 332 136" stroke={brand} strokeWidth={9} strokeLinecap="round" />
      <path d="M317 128 334 142 340 120Z" fill="var(--coral)" stroke="var(--coral)" strokeWidth={3} strokeLinejoin="round" />
      <path d="M250 202A84 84 0 0 1 168 100" stroke={brand} strokeWidth={9} strokeLinecap="round" />
      <path d="M183 108 166 94 160 116Z" fill="var(--plum)" stroke="var(--plum)" strokeWidth={3} strokeLinejoin="round" />

      {/* flashcards */}
      <g transform="translate(250 120) rotate(-13)"><rect x={-62} y={-42} width={124} height={84} rx={12} fill={LILAC} {...STROKE} /></g>
      <g transform="translate(250 120) rotate(11)"><rect x={-62} y={-42} width={124} height={84} rx={12} fill={PEACH} {...STROKE} /></g>
      <rect x={188} y={78} width={124} height={84} rx={12} fill={PAPER} {...STROKE} />
      <rect x={203} y={93} width={56} height={8} rx={4} fill={brand} />
      <path d="M203 114h94M203 126h94M203 138h58" stroke={LINE} strokeWidth={4} strokeLinecap="round" opacity={0.22} />
      <circle cx={298} cy={150} r={16} fill="var(--sage)" stroke={PAPER} strokeWidth={3} />
      <path d="M290.5 150l5 5 9.5-10.5" stroke="#fff" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />

      {/* hourglass */}
      <path d="M66 100h40c0 22-14 28-20 38 6 10 20 16 20 38H66c0-22 14-28 20-38-6-10-20-16-20-38Z" fill={PAPER} {...STROKE} />
      <path d="M73 112h26c-2 9-9 14-13 19-4-5-11-10-13-19Z" fill="var(--rose)" opacity={0.85} />
      <path d="M70 176c2-10 9-14 16-14s14 4 16 14Z" fill="var(--rose)" />
      <path d="M86 134v26" stroke="var(--rose)" strokeWidth={2} strokeLinecap="round" strokeDasharray="2 5" />
      <rect x={56} y={91} width={60} height={10} rx={5} fill={GOLD} {...STROKE} />
      <rect x={56} y={175} width={60} height={10} rx={5} fill={GOLD} {...STROKE} />

      {/* intervals that widen: 1, 3, 7, 14, 30 days */}
      <path d="M58 222H376" stroke={LINE} strokeWidth={1.6} strokeLinecap="round" strokeDasharray="1 7" opacity={0.5} />
      {[62, 84, 122, 186, 300].map((cx, index) => (
        <circle key={cx} cx={cx} cy={222} r={4 + index * 0.9} fill={index === 4 ? brand : PAPER} {...STROKE} strokeWidth={1.8} />
      ))}

      <Sparkle x={356} y={52} s={9} />
      <Sparkle x={132} y={56} s={6} fill="var(--rose)" />
      <Sparkle x={378} y={176} s={5} fill="var(--rose)" />
    </Frame>
  );
}

/** Daily Planner — the day laid out: a calendar with days ticked off and a stopwatch mid-session. */
export function PlannerArt({ className }: ArtProps) {
  const id = useId();
  const brand = `url(#${id}-brand)`;
  const cols = [206, 239, 272, 305, 338];
  const rows = [120, 150, 180];
  return (
    <Frame viewBox="0 0 420 240" className={className}>
      <Defs id={id} />
      <circle cx={280} cy={120} r={98} fill={brand} opacity={0.08} />
      <Shadow cx={224} cy={218} rx={170} />

      {/* calendar */}
      <rect x={178} y={48} width={190} height={164} rx={18} fill={PAPER} {...STROKE} />
      <path d="M178 66a18 18 0 0 1 18-18h154a18 18 0 0 1 18 18v26H178Z" fill={brand} />
      <path d="M178 92h190" stroke={LINE} strokeWidth={2} />
      <path d="M204 72h54" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.92} />
      <path d="M316 72h26" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.55} />
      <rect x={220} y={34} width={11} height={28} rx={5.5} fill={PAPER} {...STROKE} />
      <rect x={315} y={34} width={11} height={28} rx={5.5} fill={PAPER} {...STROKE} />
      {rows.map((cy, r) =>
        cols.map((cx, c) => {
          const index = r * 5 + c;
          const done = index < 6;
          const today = index === 6;
          return (
            <g key={`${cx}-${cy}`}>
              <circle
                cx={cx}
                cy={cy}
                r={10.5}
                fill={today ? 'var(--rose)' : done ? SAGE : 'none'}
                stroke={today ? 'var(--rose)' : LINE}
                strokeWidth={today ? 2 : 1.6}
                strokeDasharray={!done && !today ? '2.5 4' : undefined}
                opacity={!done && !today ? 0.55 : 1}
              />
              {done && <path d={`M${cx - 4.5} ${cy}l3.2 3.2 5.8-6.4`} stroke={LINE} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />}
              {today && <circle cx={cx} cy={cy} r={3.4} fill="#fff" />}
            </g>
          );
        }),
      )}

      {/* stopwatch */}
      <rect x={97} y={76} width={14} height={16} rx={4} fill={GOLD} {...STROKE} />
      <path d="M140 104l9-9" {...STROKE} strokeWidth={5} />
      <circle cx={104} cy={144} r={52} fill={PAPER} {...STROKE} strokeWidth={2.2} />
      <circle cx={104} cy={144} r={41} fill={BLUSH} />
      <path d="M104 103A41 41 0 1 1 68.5 164.5" stroke={brand} strokeWidth={8} strokeLinecap="round" />
      <path d="M104 144V118" {...STROKE} strokeWidth={3} />
      <path d="M104 144l19 11" stroke="var(--rose)" strokeWidth={3} strokeLinecap="round" />
      <circle cx={104} cy={144} r={4.5} fill={LINE} />

      <Sprig x={392} y={212} s={0.75} flip />
      <Sparkle x={150} y={48} s={8} />
      <Sparkle x={394} y={60} s={6} fill="var(--rose)" />
      <Sparkle x={36} y={92} s={5} fill="var(--rose)" />
    </Frame>
  );
}

/** Notes — a notebook, a marked-up page, and the pen that did it. */
export function NotesArt({ className }: ArtProps) {
  const id = useId();
  const brand = `url(#${id}-brand)`;
  return (
    <Frame viewBox="0 0 420 240" className={className}>
      <Defs id={id} />
      <circle cx={268} cy={122} r={98} fill={brand} opacity={0.08} />
      <Shadow cx={228} cy={218} rx={166} />

      {/* a loose page with a highlighted line */}
      <g transform="rotate(-9 150 132)">
        <rect x={88} y={58} width={132} height={154} rx={12} fill={PAPER} {...STROKE} />
        <rect x={104} y={74} width={38} height={17} rx={8.5} fill={BLUSH} />
        <text x={123} y={86.5} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="var(--rose-ink)" style={{ fontFamily: 'var(--font-dm-sans), sans-serif', letterSpacing: '0.06em' }}>PDF</text>
        <rect x={102} y={108} width={84} height={13} rx={6.5} fill={GOLD} />
        <path d="M104 114.5h80M104 134h100M104 152h100M104 170h64" stroke={LINE} strokeWidth={3.5} strokeLinecap="round" opacity={0.24} />
      </g>

      {/* notebook */}
      <rect x={206} y={44} width={152} height={170} rx={14} fill={BLUSH} {...STROKE} />
      <path d="M206 58a14 14 0 0 1 14-14h16v170h-16a14 14 0 0 1-14-14Z" fill={brand} />
      <path d="M236 44v170" stroke={LINE} strokeWidth={1.6} opacity={0.5} />
      {[64, 88, 112, 136, 160, 184].map((y) => (
        <rect key={y} x={197} y={y} width={20} height={8} rx={4} fill={PAPER} {...STROKE} strokeWidth={1.6} />
      ))}
      <rect x={254} y={66} width={86} height={48} rx={9} fill={PAPER} {...STROKE} />
      <path d="M266 82h44M266 96h62" stroke={LINE} strokeWidth={3.5} strokeLinecap="round" opacity={0.24} />
      <path d="M344 44v170" stroke={LINE} strokeWidth={3} opacity={0.3} />
      <Lotus x={296} y={186} s={0.62} />

      {/* pen */}
      <g transform="rotate(-36 352 176)">
        <rect x={300} y={170} width={112} height={13} rx={6.5} fill={LILAC} {...STROKE} />
        <rect x={384} y={170} width={11} height={13} fill={brand} />
        <path d="M300 170l-19 6.5 19 6.5Z" fill={GOLD} {...STROKE} />
        <path d="M287 174.5l-6 2 6 2Z" fill={LINE} />
      </g>

      <Sparkle x={62} y={64} s={8} />
      <Sparkle x={388} y={58} s={6} fill="var(--rose)" />
      <Sparkle x={48} y={190} s={5} fill="var(--rose)" />
    </Frame>
  );
}

/** Exams — the paper answered, the cap earned, the medal waiting. */
export function DeadlinesArt({ className }: ArtProps) {
  const id = useId();
  const brand = `url(#${id}-brand)`;
  return (
    <Frame viewBox="0 0 420 240" className={className}>
      <Defs id={id} />
      <circle cx={262} cy={120} r={98} fill={brand} opacity={0.08} />
      <Shadow cx={216} cy={220} rx={168} />

      {/* the list: what is done has moved to the bottom */}
      <rect x={34} y={62} width={176} height={154} rx={14} fill={PAPER} {...STROKE} />
      <rect x={52} y={80} width={70} height={9} rx={4.5} fill={brand} />
      {[110, 136, 162, 188].map((y, index) => {
        const isDone = index > 1;
        return (
          <g key={y}>
            <circle cx={60} cy={y} r={8} fill={isDone ? SAGE : 'none'} stroke={LINE} strokeWidth={1.8} />
            {isDone && <path d={`M56 ${y}l3 3 5.2-5.8`} fill="none" stroke={LINE} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" />}
            <path d={`M80 ${y}h${[104, 84, 96, 72][index]}`} stroke={LINE} strokeWidth={3.5} strokeLinecap="round" opacity={isDone ? 0.14 : 0.34} />
          </g>
        );
      })}

      {/* the hourglass */}
      <path d="M248 52h108v14c0 30-34 40-34 58s34 28 34 58v14H248v-14c0-30 34-40 34-58s-34-28-34-58Z" fill={LILAC} {...STROKE} />
      <path d="M264 78h76c-5 20-28 28-33 44h-10c-5-16-28-24-33-44Z" fill={brand} />
      <path d="M302 122v52" stroke="var(--rose)" strokeWidth={3} strokeLinecap="round" strokeDasharray="1 7" />
      <path d="M260 194c4-16 24-26 42-26s38 10 42 26Z" fill={brand} />
      <rect x={236} y={38} width={132} height={16} rx={8} fill={GOLD} {...STROKE} />
      <rect x={236} y={194} width={132} height={16} rx={8} fill={GOLD} {...STROKE} />

      <Sprig x={392} y={214} s={0.8} />
      <Sparkle x={222} y={44} s={8} />
      <Sparkle x={390} y={84} s={6} fill="var(--rose)" />
      <Sparkle x={26} y={48} s={5} fill="var(--rose)" />
    </Frame>
  );
}

export function ExamsArt({ className }: ArtProps) {
  const id = useId();
  const brand = `url(#${id}-brand)`;
  return (
    <Frame viewBox="0 0 420 240" className={className}>
      <Defs id={id} />
      <circle cx={272} cy={122} r={98} fill={brand} opacity={0.08} />
      <Shadow cx={226} cy={218} rx={166} />

      {/* answer sheet */}
      <rect x={196} y={38} width={160} height={178} rx={14} fill={PAPER} {...STROKE} />
      <rect x={214} y={56} width={64} height={9} rx={4.5} fill={brand} />
      <path d="M214 76h42" stroke={LINE} strokeWidth={3.5} strokeLinecap="round" opacity={0.24} />
      {[104, 130, 156, 182].map((y, index) => (
        <g key={y}>
          <circle cx={222} cy={y} r={8} fill={index < 2 ? SAGE : index === 2 ? 'var(--rose)' : 'none'} stroke={index === 2 ? 'var(--rose)' : LINE} strokeWidth={1.8} />
          {index < 2 && <path d={`M218 ${y}l3 3 5.2-5.8`} stroke={LINE} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" />}
          {index === 2 && <circle cx={222} cy={y} r={2.8} fill="#fff" />}
          <path d={`M240 ${y}h${index % 2 ? 78 : 96}`} stroke={LINE} strokeWidth={3.5} strokeLinecap="round" opacity={0.24} />
        </g>
      ))}
      <g transform="rotate(-12 328 70)">
        <circle cx={328} cy={70} r={27} fill={BLUSH} stroke="var(--rose)" strokeWidth={2.5} />
        <circle cx={328} cy={70} r={21} fill="none" stroke="var(--rose)" strokeWidth={1.2} strokeDasharray="2 3.5" />
        <text x={328} y={79} textAnchor="middle" fontSize={25} fontWeight={700} fill="var(--rose-ink)" style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}>A+</text>
      </g>

      {/* graduation cap */}
      <path d="M66 116v26c0 11 17 19 38 19s38-8 38-19v-26l-38 15Z" fill="var(--plum)" {...STROKE} />
      <path d="M104 76 172 103 104 130 36 103Z" fill="var(--plum)" {...STROKE} />
      <path d="M104 90 138 103 104 116 70 103Z" fill="none" stroke="#fff" strokeWidth={1.2} opacity={0.35} />
      <circle cx={104} cy={103} r={5} fill="var(--gold)" {...STROKE} strokeWidth={1.4} />
      <path d="M172 103v36" stroke="var(--gold)" strokeWidth={3} strokeLinecap="round" />
      <path d="M166 139h12l-2 14h-8Z" fill="var(--gold)" {...STROKE} strokeWidth={1.4} />

      {/* medal */}
      <path d="M78 178l-9 30 13-6 7 12 7-30Z" fill="var(--rose)" {...STROKE} strokeWidth={1.6} />
      <path d="M100 178l9 30-13-6-7 12-7-30Z" fill="var(--coral)" {...STROKE} strokeWidth={1.6} />
      <circle cx={89} cy={180} r={19} fill={GOLD} {...STROKE} />
      <path d="M89 169l3.3 6.8 7.5 1-5.4 5.2 1.3 7.4-6.7-3.6-6.7 3.6 1.3-7.4-5.4-5.2 7.5-1Z" fill={PAPER} {...STROKE} strokeWidth={1.4} />

      <Sparkle x={160} y={50} s={8} />
      <Sparkle x={392} y={96} s={6} fill="var(--rose)" />
      <Sparkle x={30} y={158} s={5} fill="var(--rose)" />
    </Frame>
  );
}

/** Analytics — the record of work: bars for hours, a line for the trend, a heatmap of days. */
export function AnalyticsArt({ className }: ArtProps) {
  const id = useId();
  const brand = `url(#${id}-brand)`;
  const bars = [
    { x: 188, h: 52, o: 0.5 },
    { x: 220, h: 84, o: 0.68 },
    { x: 252, h: 60, o: 0.58 },
    { x: 284, h: 108, o: 1 },
    { x: 316, h: 78, o: 0.8 },
  ];
  const points = [[198, 128], [230, 98], [262, 118], [294, 68], [326, 96], [352, 60]];
  const heat = [0.25, 0.6, 0.15, 0.9, 0.4, 0.75, 0.3, 1, 0.5, 0.2, 0.55, 0.85, 0.35, 0.7, 0.95];
  return (
    <Frame viewBox="0 0 420 240" className={className}>
      <Defs id={id} />
      <circle cx={276} cy={122} r={98} fill={brand} opacity={0.08} />
      <Shadow cx={232} cy={218} rx={166} />

      {/* chart panel */}
      <rect x={162} y={38} width={216} height={176} rx={18} fill={PAPER} {...STROKE} />
      <path d="M182 84h176M182 118h176M182 152h176" stroke={LINE} strokeWidth={1.2} strokeDasharray="2 5" opacity={0.3} />
      {bars.map((bar) => (
        <rect key={bar.x} x={bar.x} y={190 - bar.h} width={22} height={bar.h} rx={7} fill={brand} opacity={bar.o} />
      ))}
      <path d="M182 190h176" {...STROKE} />
      <path d={`M${points.map((p) => p.join(' ')).join('L')}`} stroke={LINE} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
      {points.map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={4.4} fill={PAPER} {...STROKE} />
      ))}

      {/* donut: share of study time */}
      <g transform="translate(92 100) rotate(-90)">
        <circle r={36} stroke={BLUSH} strokeWidth={17} />
        <circle r={36} stroke={brand} strokeWidth={17} strokeDasharray="124 226.2" strokeLinecap="round" />
        <circle r={36} stroke="var(--iris)" strokeWidth={17} strokeDasharray="52 226.2" strokeDashoffset={-134} strokeLinecap="round" />
        <circle r={36} stroke="var(--gold)" strokeWidth={17} strokeDasharray="22 226.2" strokeDashoffset={-196} strokeLinecap="round" />
      </g>

      {/* heatmap of active days */}
      {heat.map((opacity, index) => (
        <rect
          key={index}
          x={48 + (index % 5) * 18}
          y={160 + Math.floor(index / 5) * 18}
          width={14}
          height={14}
          rx={4}
          fill="var(--rose)"
          opacity={opacity}
        />
      ))}

      <Sparkle x={152} y={34} s={8} />
      <Sparkle x={396} y={70} s={6} fill="var(--rose)" />
      <Sparkle x={26} y={84} s={5} fill="var(--rose)" />
    </Frame>
  );
}

/** Settings — the controls: sliders, a switch, day and night. */
export function SettingsArt({ className }: ArtProps) {
  const id = useId();
  const brand = `url(#${id}-brand)`;
  const sliders = [
    { y: 84, knob: 262 },
    { y: 126, knob: 318 },
    { y: 168, knob: 230 },
  ];
  return (
    <Frame viewBox="0 0 420 240" className={className}>
      <Defs id={id} />
      <circle cx={270} cy={122} r={98} fill={brand} opacity={0.08} />
      <Shadow cx={226} cy={218} rx={166} />

      <rect x={170} y={42} width={206} height={172} rx={18} fill={PAPER} {...STROKE} />
      {sliders.map(({ y, knob }) => (
        <g key={y}>
          <path d={`M196 ${y}H350`} stroke={LINE} strokeWidth={7} strokeLinecap="round" opacity={0.16} />
          <path d={`M196 ${y}H${knob}`} stroke={brand} strokeWidth={7} strokeLinecap="round" />
          <circle cx={knob} cy={y} r={11.5} fill={PAPER} {...STROKE} strokeWidth={2.2} />
          <circle cx={knob} cy={y} r={3.6} fill="var(--rose)" />
        </g>
      ))}

      {/* switch */}
      <rect x={52} y={62} width={84} height={44} rx={22} fill={brand} {...STROKE} />
      <circle cx={114} cy={84} r={16} fill="#fff" {...STROKE} />

      {/* day and night */}
      <circle cx={70} cy={160} r={17} fill={GOLD} {...STROKE} />
      <path d="M70 132v6M70 182v6M42 160h6M92 160h6M50 140l4.5 4.5M85.500 175.500 90 180M50 180l4.500-4.500M85.500 144.500 90 140" stroke={LINE} strokeWidth={2} strokeLinecap="round" />
      <path d="M134 142a20 20 0 1 0 14 34 16 16 0 0 1-14-34Z" fill={LILAC} {...STROKE} />

      <Sparkle x={154} y={38} s={8} />
      <Sparkle x={396} y={84} s={6} fill="var(--rose)" />
      <Sparkle x={150} y={200} s={5} fill="var(--rose)" />
    </Frame>
  );
}

/** Stories — recorded aloud: a microphone and the shape of a voice. */
export function StoriesArt({ className }: ArtProps) {
  const id = useId();
  const brand = `url(#${id}-brand)`;
  const wave = [18, 34, 58, 86, 46, 104, 66, 38, 78, 52, 28, 46, 20];
  return (
    <Frame viewBox="0 0 420 240" className={className}>
      <Defs id={id} />
      <circle cx={270} cy={120} r={98} fill={brand} opacity={0.08} />
      <Shadow cx={214} cy={218} rx={170} />

      {/* microphone */}
      <path d="M82 114a38 38 0 0 0 76 0" fill="none" {...STROKE} strokeWidth={3} />
      <path d="M120 152v34M94 190h52" {...STROKE} strokeWidth={3} />
      <rect x={97} y={50} width={46} height={92} rx={23} fill={BLUSH} {...STROKE} />
      <path d="M97 84h46M97 100h46M97 116h46" stroke={LINE} strokeWidth={1.6} opacity={0.4} />
      <rect x={97} y={50} width={46} height={22} rx={11} fill={brand} opacity={0.9} />

      {/* the voice */}
      {wave.map((height, index) => (
        <rect key={index} x={190 + index * 14} y={120 - height / 2} width={8} height={height} rx={4} fill={brand} opacity={0.45 + (index % 4) * 0.18} />
      ))}

      {/* play */}
      <circle cx={350} cy={186} r={21} fill={PAPER} {...STROKE} />
      <path d="M344 176v20l16-10Z" fill="var(--rose)" {...STROKE} strokeWidth={1.6} />

      <Sprig x={40} y={212} s={0.8} />
      <Sparkle x={176} y={46} s={8} />
      <Sparkle x={394} y={64} s={6} fill="var(--rose)" />
    </Frame>
  );
}

const PAGE_ART: Record<ArtName, (props: ArtProps) => React.ReactElement> = {
  subjects: SubjectsArt,
  revisions: RevisionsArt,
  planner: PlannerArt,
  notes: NotesArt,
  deadlines: DeadlinesArt,
  exams: ExamsArt,
  analytics: AnalyticsArt,
  settings: SettingsArt,
  stories: StoriesArt,
};

/** The start-up screen: the owl on its books, reading. It blinks and turns the pages (globals.css). */
export function ReadingOwlArt({ className }: ArtProps) {
  const id = useId();
  const brand = `url(#${id}-brand)`;
  const page = 'M162 125Q141 114 120 126V159Q141 147 162 157Z';
  return (
    <Frame viewBox="0 0 240 222" className={className}>
      <Defs id={id} />
      <circle cx={120} cy={104} r={92} fill={brand} opacity={0.1} />
      <g className="boot-orbit">
        <circle cx={120} cy={104} r={92} stroke={brand} strokeWidth={3} strokeLinecap="round" strokeDasharray="190 388" />
        <Sparkle x={212} y={104} s={11} />
      </g>

      <Shadow cx={120} cy={213} rx={92} ry={7} />
      <g className="boot-sway"><Sprig x={42} y={212} s={0.95} /></g>
      <g className="boot-sway" style={{ animationDelay: '-1.4s' }}><Sprig x={198} y={212} s={0.95} flip /></g>
      <Book x={60} y={184} w={120} fill={BLUSH} spine={brand} />
      <Book x={71} y={156} w={100} fill={LILAC} spine="var(--iris)" />
      <Owl x={120} y={158} s={1.08} blink />

      {/* the open book, and the page being turned */}
      <path d="M72 131Q97 119 120 132Q143 119 168 131V165Q143 153 120 166Q97 153 72 165Z" fill={brand} {...STROKE} />
      <path d={page} fill={PAPER} {...STROKE} strokeWidth={1.8} transform="translate(240 0) scale(-1 1)" />
      <path d={page} fill={PAPER} {...STROKE} strokeWidth={1.8} />
      <path d="M80 131Q97 125 112 132M80 139Q97 133 112 140M80 147Q93 142 104 145M128 132Q143 125 160 131M128 140Q143 133 160 139M128 148Q140 143 150 145" stroke={LINE} strokeWidth={1.5} strokeLinecap="round" opacity={0.32} />
      <path className="boot-page" d={page} fill={PAPER} {...STROKE} strokeWidth={1.8} />

      <g className="twinkle"><Sparkle x={34} y={62} s={9} fill="var(--rose)" /></g>
      <g className="twinkle" style={{ animationDelay: '-0.8s' }}><Sparkle x={204} y={42} s={8} /></g>
      <g className="twinkle" style={{ animationDelay: '-1.5s' }}><Sparkle x={56} y={26} s={5.5} /></g>
    </Frame>
  );
}

/** Renders the banner illustration for a page by name. */
export function PageArt({ name, className }: { name: ArtName; className?: string }) {
  const Art = PAGE_ART[name];
  return <Art className={className} />;
}

/* -------------------------------------------------------------------------- */
/* Footer banner (1200 × 240)                                                  */
/* -------------------------------------------------------------------------- */

/** A dusk landscape of herb-covered hills, with the owl on its branch. */
export function FooterArt({ className }: ArtProps) {
  const id = useId();
  return (
    <svg
      viewBox="0 0 1200 240"
      preserveAspectRatio="xMaxYMax slice"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={cn('h-full w-full', className)}
    >
      <Defs id={id} />
      {/* sun */}
      <circle cx={900} cy={170} r={78} fill={`url(#${id}-sun)`} opacity={0.9} />
      <circle cx={900} cy={170} r={104} fill={`url(#${id}-sun)`} opacity={0.14} />

      {/* far, middle and near hills */}
      <path d="M0 162C150 106 300 118 430 150C580 186 700 104 880 130C1010 148 1110 108 1200 124V240H0Z" fill={LILAC} opacity={0.75} />
      <path d="M0 190C140 152 270 180 410 184C570 188 670 142 830 160C970 176 1090 160 1200 172V240H0Z" fill={BLUSH} />
      <path d="M0 214C180 190 340 210 530 210C730 210 870 190 1050 202C1120 206 1166 205 1200 203V240H0Z" fill={PEACH} />

      {/* herbs along the near hill */}
      <Sprig x={70} y={214} s={1.25} />
      <Sprig x={150} y={212} s={0.85} flip />
      <Sprig x={300} y={214} s={1} />
      <Lotus x={430} y={214} s={0.78} />
      <Sprig x={600} y={212} s={1.1} flip />
      <Sprig x={690} y={212} s={0.8} />
      <Lotus x={800} y={208} s={0.6} />
      <Sprig x={980} y={206} s={0.95} />

      {/* the owl on its branch */}
      <path d="M1200 118C1150 122 1106 132 1050 126" stroke={LINE} strokeWidth={6} strokeLinecap="round" />
      <Leaf x={1070} y={126} r={-150} l={24} />
      <Leaf x={1146} y={120} r={-30} l={24} />
      <Owl x={1108} y={126} s={0.86} />

      {/* birds and stars */}
      <path d="M250 70q8-9 16 0q8-9 16 0M330 46q6-7 12 0q6-7 12 0" stroke={LINE} strokeWidth={2} strokeLinecap="round" opacity={0.5} />
      <Sparkle x={560} y={56} s={8} />
      <Sparkle x={720} y={92} s={5} fill="var(--rose)" />
      <Sparkle x={1010} y={48} s={6} fill="var(--rose)" />
      <Sparkle x={140} y={104} s={5} fill="var(--rose)" />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* Login frontispiece (520 × 520)                                              */
/* -------------------------------------------------------------------------- */

/** The owl on the collected texts, a lotus pond at its feet, the sun behind. */
export function FrontispieceArt({ className }: ArtProps) {
  const id = useId();
  const brand = `url(#${id}-brand)`;
  return (
    <Frame viewBox="0 0 520 520" className={className}>
      <Defs id={id} />
      <circle cx={260} cy={236} r={196} fill={`url(#${id}-sun)`} opacity={0.2} />
      <circle cx={260} cy={236} r={148} fill={`url(#${id}-sun)`} opacity={0.26} />
      <Shadow cx={260} cy={446} rx={214} ry={16} />

      <Sprig x={64} y={440} s={1.9} />
      <Sprig x={456} y={440} s={1.7} flip />

      {/* mortar */}
      <ellipse cx={126} cy={372} rx={52} ry={10} fill={PAPER} {...STROKE} />
      <Leaf x={114} y={372} r={-112} l={36} />
      <Leaf x={128} y={372} r={-84} l={42} />
      <Leaf x={140} y={372} r={-58} l={34} />
      <path d="M144 370 176 312" stroke={LINE} strokeWidth={16} strokeLinecap="round" />
      <path d="M144 370 176 312" stroke={GOLD} strokeWidth={12} strokeLinecap="round" />
      <path d="M74 372q52 14 104 0c0 36-22 62-52 62s-52-26-52-62Z" fill={SAGE} {...STROKE} />

      {/* texts */}
      <Book x={170} y={402} w={250} h={36} fill={BLUSH} spine={brand} />
      <Book x={188} y={366} w={216} h={36} fill={LILAC} spine="var(--iris)" />
      <Book x={174} y={330} w={236} h={36} fill={PEACH} spine="var(--coral)" />
      <path d="M366 366v30l10-8 10 8v-30z" fill="var(--rose)" {...STROKE} strokeWidth={1.6} />

      <Owl x={292} y={330} s={2.05} />

      <Lotus x={440} y={440} s={0.95} />
      <Lotus x={236} y={452} s={0.7} />

      <Sparkle x={96} y={150} s={14} />
      <Sparkle x={432} y={104} s={10} fill="var(--rose)" />
      <Sparkle x={452} y={262} s={8} />
      <Sparkle x={62} y={272} s={7} fill="var(--rose)" />
    </Frame>
  );
}

/** A small owl on its own, for empty and error states. */
export function OwlArt({ className }: ArtProps) {
  const id = useId();
  return (
    <Frame viewBox="0 0 140 140" className={className}>
      <Defs id={id} />
      <circle cx={70} cy={66} r={56} fill={`url(#${id}-sun)`} opacity={0.18} />
      <Shadow cx={70} cy={124} rx={44} ry={6} />
      <Owl x={70} y={122} s={1.12} />
      <Sparkle x={18} y={38} s={7} />
      <Sparkle x={122} y={30} s={5} fill="var(--rose)" />
    </Frame>
  );
}

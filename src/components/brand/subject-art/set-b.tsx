'use client';

import { useId } from 'react';
import {
  Frame,
  Defs,
  Shadow,
  Sparkle,
  Leaf,
  Sprig,
  Lotus,
  STROKE,
  LINE,
  PAPER,
  BLUSH,
  PEACH,
  LILAC,
  SAGE,
  GOLD,
  type ArtProps,
} from '@/components/brand/art';
import { HUE, HUE_INK, HUE_MID, HUE_SOFT } from '@/components/brand/subject-art/palette';

/**
 * Subject banners, set B: the clinical and pharmaceutical subjects.
 *
 * Same vector language as the page banners in `art.tsx`; the colour of each
 * scene comes from the subject's own hue (see `palette.ts`).
 */

const WHITE = '#ffffff';
const PUPIL = '#2b1a2e';

/** A rod drawn as a fat outlined stroke: poles, handles, streams. */
function Rod({ d, w, fill }: { d: string; w: number; fill: string }) {
  return (
    <>
      <path d={d} stroke={LINE} strokeWidth={w + 4} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} stroke={fill} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
}

/** A broad herb leaf with a midrib and side veins; `r` rotates it around its base. */
function HerbLeaf({ x, y, r, l, fill }: { x: number; y: number; r: number; l: number; fill: string }) {
  const w = l * 0.38;
  return (
    <g transform={`translate(${x} ${y}) rotate(${r})`}>
      <path d={`M0 0C${l * 0.2} ${-w} ${l * 0.66} ${-w} ${l} 0C${l * 0.66} ${w} ${l * 0.2} ${w} 0 0Z`} fill={fill} {...STROKE} />
      <path
        d={`M${l * 0.1} 0H${l * 0.84}M${l * 0.3} 0l${l * 0.14} ${-w * 0.46}M${l * 0.3} 0l${l * 0.14} ${w * 0.46}M${l * 0.54} 0l${l * 0.12} ${-w * 0.36}M${l * 0.54} 0l${l * 0.12} ${w * 0.36}`}
        stroke={LINE}
        strokeWidth={1.4}
        strokeLinecap="round"
        opacity={0.5}
      />
    </g>
  );
}

/* -------------------------------------------------------------------------- */
/* Panchakarma                                                                 */
/* -------------------------------------------------------------------------- */

/** Panchakarma — shirodhara: warm oil poured from a hanging vessel onto a resting forehead. */
export function PanchakarmaArt({ className }: ArtProps) {
  const id = useId();
  const brand = `url(#${id}-brand)`;
  const bottle = 'M65.5 158v6c0 4-7.5 5-7.5 12v28a6 6 0 0 0 6 6h12a6 6 0 0 0 6-6v-28c0-7-7.5-8-7.5-12v-6Z';
  return (
    <Frame viewBox="0 0 420 240" className={className}>
      <Defs id={id} />
      <circle cx={286} cy={108} r={92} fill={HUE_SOFT} />
      <Shadow cx={212} cy={215} rx={188} />

      {/* the stand */}
      <Rod d="M378 60 348 24" w={4} fill={GOLD} />
      <rect x={374} y={18} width={10} height={188} rx={4} fill={GOLD} {...STROKE} />
      <rect x={298} y={16} width={88} height={10} rx={5} fill={GOLD} {...STROKE} />
      <rect x={358} y={202} width={42} height={9} rx={4.5} fill={GOLD} {...STROKE} />

      {/* folded towels, a lotus and the oil bottle */}
      <rect x={14} y={195} width={62} height={15} rx={7} fill={HUE_MID} {...STROKE} />
      <rect x={17} y={180} width={56} height={15} rx={7} fill={PAPER} {...STROKE} />
      <rect x={15} y={165} width={60} height={15} rx={7} fill={BLUSH} {...STROKE} />
      <path d="M23 202.5h30M26 187.5h26M24 172.5h28" stroke={LINE} strokeWidth={1.4} strokeLinecap="round" opacity={0.4} />
      <Lotus x={40} y={165} s={0.56} />
      <rect x={64.5} y={148} width={11} height={12} rx={2.5} fill={GOLD} {...STROKE} strokeWidth={1.6} />
      <path d={bottle} fill={PAPER} />
      <path d="M58 186h24v18a6 6 0 0 1-6 6h-12a6 6 0 0 1-6-6Z" fill="var(--gold)" />
      <path d={bottle} {...STROKE} />

      {/* the treatment table */}
      <rect x={98} y={184} width={10} height={26} fill={PEACH} {...STROKE} />
      <rect x={320} y={184} width={10} height={26} fill={PEACH} {...STROKE} />
      <path d="M108 198H320" {...STROKE} />
      <rect x={86} y={172} width={258} height={13} rx={5} fill={PEACH} {...STROKE} />
      <rect x={92} y={163} width={246} height={10} rx={5} fill={PAPER} {...STROKE} />

      {/* the patient at rest: face, hair spilling over the table's end, blanket */}
      <path
        d="M254 163 258 137C268 143 276 146.5 283 146Q285 140 283.5 133.5Q282.5 127.5 287 126.5Q293 129.5 298 126.5L302.5 126.5 304 120.5Q305.5 117.5 308 120L313.5 127Q319 124.5 326 126.5Q338 131 337 145Q336 158 322 163Z"
        fill={PEACH}
        {...STROKE}
      />
      <path d="M308.5 132.5q3.5 2.6 7 0M297.5 127.5l2.5 3" {...STROKE} strokeWidth={1.6} />
      <path
        d="M326 126.5Q336 130 341 138C349 146 352 158 352 172C352 186 349 197 344 205C343 192 340 178 331 166L322 163H300C306 157 312 151 316 144C320 138 323 132 326 126.5Z"
        fill="var(--plum)"
        {...STROKE}
      />
      <path d="M274 163C274 150 270 138 256 136C230 135 200 143 160 146C136 148 122 147 114 144C110 137 104 134 99 136C94 139 94 153 94 163Z" fill={HUE_MID} {...STROKE} />
      <path d="M274 163C274 150 270 138 256 136L243 137C257 139 261 150 261 163Z" fill={brand} {...STROKE} />
      <path d="M218 163c0-6 4-11 12-14M150 163c0-5 3-9 9-11" stroke={LINE} strokeWidth={1.4} strokeLinecap="round" opacity={0.4} />

      {/* the dhara vessel and its stream of oil */}
      <path d="M321 26v7M321 41 297 57M321 41 345 57M321 41V56" {...STROKE} strokeWidth={1.6} />
      <circle cx={321} cy={37} r={4} fill={PAPER} {...STROKE} strokeWidth={1.6} />
      <Rod d="M321 108V124" w={2.4} fill="var(--gold)" />
      <path d="M316 99h10l-2 8h-6Z" fill={GOLD} {...STROKE} strokeWidth={1.6} />
      <path d="M293 65C291 87 303 101 321 101C339 101 351 87 349 65Z" fill={HUE} {...STROKE} />
      <path d="M301 72C301 83 306 90 313 94" stroke={WHITE} strokeWidth={3.5} strokeLinecap="round" opacity={0.5} />
      <path d="M294.5 76Q321 85 347.5 76" stroke={LINE} strokeWidth={1.4} strokeLinecap="round" opacity={0.4} />
      <rect x={289} y={56} width={64} height={9} rx={4.5} fill={GOLD} {...STROKE} />

      <Sparkle x={184} y={58} s={9} />
      <Sparkle x={240} y={100} s={5} fill="var(--rose)" />
      <Sparkle x={36} y={116} s={6} fill="var(--rose)" />
      <Sparkle x={122} y={102} s={5} />
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* Atyaika Chikitsa                                                            */
/* -------------------------------------------------------------------------- */

/** Atyaika Chikitsa — emergency care: a heart with its pulse, a first-aid case, a drip and a beacon. */
export function AtyaikArt({ className }: ArtProps) {
  const id = useId();
  const pulse = 'M176 126H222L231 112 241 142 256 96 272 158 283 126H348';
  return (
    <Frame viewBox="0 0 420 240" className={className}>
      <Defs id={id} />
      <circle cx={262} cy={112} r={94} fill={HUE_SOFT} />
      <Shadow cx={212} cy={215} rx={188} />

      {/* drip stand */}
      <path d="M40 208V44q0-12 12-12h10q8 0 8 8v8M27 209h26" {...STROKE} strokeWidth={3} />
      <path d="M70 114V150" {...STROKE} />
      <rect x={66} y={93} width={8} height={9} fill={GOLD} {...STROKE} strokeWidth={1.6} />
      <rect x={64.5} y={101} width={11} height={15} rx={3} fill={PAPER} {...STROKE} strokeWidth={1.6} />
      <rect x={54} y={48} width={32} height={46} rx={8} fill={PAPER} />
      <path d="M54 68h32v18a8 8 0 0 1-8 8H62a8 8 0 0 1-8-8Z" fill={HUE_MID} />
      <path d="M54 68h32" stroke={LINE} strokeWidth={1.4} opacity={0.5} />
      <rect x={54} y={48} width={32} height={46} rx={8} {...STROKE} />

      {/* first-aid case */}
      <Rod d="M88 148v-9a8 8 0 0 1 8-8h20a8 8 0 0 1 8 8v9" w={5} fill={PAPER} />
      <rect x={56} y={148} width={100} height={62} rx={11} fill={HUE_MID} {...STROKE} />
      <path d="M56 167H156" stroke={LINE} strokeWidth={1.6} opacity={0.45} />
      <rect x={71} y={160} width={11} height={13} rx={3} fill={GOLD} {...STROKE} strokeWidth={1.6} />
      <rect x={130} y={160} width={11} height={13} rx={3} fill={GOLD} {...STROKE} strokeWidth={1.6} />
      <circle cx={106} cy={188} r={17} fill={PAPER} {...STROKE} strokeWidth={1.8} />
      <path d="M101.5 176h9v7.5h7.5v9h-7.5v7.5h-9v-7.5h-7.5v-9h7.5Z" fill={HUE} />

      {/* the heart and its pulse */}
      <path
        d="M262 178C242 164 198 134 198 96C198 74 214 60 232 60C246 60 256 68 262 80C268 68 278 60 292 60C310 60 326 74 326 96C326 134 282 164 262 178Z"
        fill={HUE}
        {...STROKE}
      />
      <path d="M214 97C214 83 222 75 233 74" stroke={WHITE} strokeWidth={4} strokeLinecap="round" opacity={0.5} />
      <path d="M314 104C310 130 288 152 268 166" stroke={HUE_INK} strokeWidth={5} strokeLinecap="round" opacity={0.22} />
      <path d={pulse} stroke={LINE} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
      <path d={pulse} stroke={WHITE} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />

      {/* beacon */}
      <path d="M369 142v-10M343 156l-8-7M395 156l8-7" stroke={HUE_INK} strokeWidth={3} strokeLinecap="round" />
      <path d="M346 196V176a23 23 0 0 1 46 0V196Z" fill={HUE} {...STROKE} />
      <path d="M355 177a14 14 0 0 1 8-12.5" stroke={WHITE} strokeWidth={3.5} strokeLinecap="round" opacity={0.6} />
      <rect x={338} y={195} width={62} height={15} rx={5} fill={LILAC} {...STROKE} />

      <Sparkle x={140} y={68} s={8} />
      <Sparkle x={388} y={62} s={6} fill="var(--rose)" />
      <Sparkle x={20} y={120} s={5} fill="var(--rose)" />
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* Agad Tantra                                                                 */
/* -------------------------------------------------------------------------- */

/** Agad Tantra — poisons and their antidotes: a hooded cobra, the antidote bottle, toadstools. */
export function AgadArt({ className }: ArtProps) {
  const id = useId();
  const brand = `url(#${id}-brand)`;
  const bottle = 'M109 124V134C109 142 90 144 90 160V202a8 8 0 0 0 8 8H142a8 8 0 0 0 8-8V160C150 144 131 142 131 134V124Z';
  return (
    <Frame viewBox="0 0 420 240" className={className}>
      <Defs id={id} />
      <path d="M166 211V112a92 92 0 0 1 184 0V211Z" fill={HUE_SOFT} />
      <Shadow cx={212} cy={215} rx={188} />

      <Sprig x={34} y={210} s={1} />

      {/* antidote bottle */}
      <rect x={110} y={103} width={20} height={16} rx={3} fill={GOLD} {...STROKE} />
      <path d={bottle} fill={LILAC} />
      <path d="M90 162H150V202a8 8 0 0 1-8 8H98a8 8 0 0 1-8-8Z" fill={HUE_MID} />
      <path d={bottle} {...STROKE} />
      <rect x={105} y={116} width={30} height={9} rx={4.5} fill={PAPER} {...STROKE} />
      <rect x={102} y={167} width={36} height={36} rx={7} fill={PAPER} {...STROKE} strokeWidth={1.6} />
      <path d="M120 173C126 181 129.5 185.5 129.5 189.5a9.5 9.5 0 0 1-19 0C110.5 185.5 114 181 120 173Z" fill={brand} {...STROKE} strokeWidth={1.6} />

      {/* the cobra: coils, raised hood, belly scales */}
      <path d="M212 195C196 199 184 195 176 185C182 199 196 209 216 208Z" fill={HUE_MID} {...STROKE} />
      <ellipse cx={258} cy={197} rx={62} ry={13} fill={HUE_MID} {...STROKE} />
      <ellipse cx={258} cy={184} rx={47} ry={12} fill={HUE_MID} {...STROKE} />
      <ellipse cx={258} cy={171} rx={31} ry={10} fill={HUE_MID} {...STROKE} />
      <g transform="translate(258 100)">
        <path
          d="M-12 74C-12 62 -18 54 -30 42C-48 24 -52 0 -40 -18C-33 -28 -22 -30 -17 -40C-15 -51 -11 -59 0 -59C11 -59 15 -51 17 -40C22 -30 33 -28 40 -18C52 0 48 24 30 42C18 54 12 62 12 74Z"
          fill={HUE_MID}
          {...STROKE}
        />
        <path d="M-38 -2C-41 13 -36 28 -25 40M38 -2C41 13 36 28 25 40" stroke={LINE} strokeWidth={1.4} strokeLinecap="round" opacity={0.4} />
        <path d="M-9 -24C-16 -8 -17 22 -12 44C-9 56 -8 64 -8 74H8C8 64 9 56 12 44C17 22 16 -8 9 -24Q0 -29 -9 -24Z" fill={PAPER} {...STROKE} strokeWidth={1.6} />
        <path d="M-13 -9q13 4 26 0M-15.5 6q15.5 4 31 0M-15.5 21q15.5 4 31 0M-13.5 36q13.5 4 27 0M-10.5 50q10.5 3 21 0M-8 63q8 2.5 16 0" stroke={LINE} strokeWidth={1.4} strokeLinecap="round" opacity={0.5} />
        <path d="M0 -33v14l-4.5 6M0 -19l4.5 6" stroke="var(--coral)" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M-10 -32Q0 -35.5 10 -32" {...STROKE} strokeWidth={1.6} />
        <path d="M-13.5 -47Q-8 -49.5 -3.5 -42.5Q-9.5 -40.5 -13.5 -47Z" fill={WHITE} {...STROKE} strokeWidth={1.4} />
        <path d="M13.5 -47Q8 -49.5 3.5 -42.5Q9.5 -40.5 13.5 -47Z" fill={WHITE} {...STROKE} strokeWidth={1.4} />
        <ellipse cx={-8.2} cy={-45} rx={1.4} ry={2.4} fill={PUPIL} />
        <ellipse cx={8.2} cy={-45} rx={1.4} ry={2.4} fill={PUPIL} />
      </g>
      <path d="M227 171A31 10 0 0 0 289 171Z" fill={HUE_MID} />
      <path d="M227 171A31 10 0 0 0 289 171" {...STROKE} />

      {/* toadstools */}
      <path d="M352 184C353 196 352 204 350 210H374C372 204 371 196 372 184Z" fill={PAPER} {...STROKE} />
      <path d="M334 186C334 166 347 154 362 154C377 154 390 166 390 186Q362 193 334 186Z" fill={HUE} {...STROKE} />
      <circle cx={350} cy={173} r={4.5} fill={PAPER} />
      <circle cx={366} cy={164} r={3.6} fill={PAPER} />
      <circle cx={378} cy={177} r={4} fill={PAPER} />
      <path d="M387 199V210h9V199Z" fill={PAPER} {...STROKE} />
      <path d="M379 200C379 191 385 186 391.5 186C398 186 404 191 404 200Q391.5 204 379 200Z" fill={HUE} {...STROKE} />
      <circle cx={391.5} cy={193} r={2.8} fill={PAPER} />

      <Sparkle x={156} y={52} s={8} />
      <Sparkle x={386} y={100} s={6} fill="var(--rose)" />
      <Sparkle x={70} y={92} s={5} fill="var(--rose)" />
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* Dravyaguna Vigyan                                                           */
/* -------------------------------------------------------------------------- */

/** Dravyaguna — the study of herbs: a flowering plant under the lens, a pressed root, a seed pod. */
export function DravyagunaArt({ className }: ArtProps) {
  const id = useId();
  const brand = `url(#${id}-brand)`;
  const pot = 'M225 167 233 204a7 7 0 0 0 7 6H284a7 7 0 0 0 7-6L299 167Z';
  const buds: Array<[number, number, number]> = [
    [256, 66, 5.5], [268, 66, 5.5], [256.5, 56.5, 5], [267.5, 56.5, 5], [257, 47.5, 4.6], [267, 47.5, 4.6],
    [257.8, 39, 4.2], [266.2, 39, 4.2], [262, 31, 4.6], [262, 23.5, 4],
  ];
  return (
    <Frame viewBox="0 0 420 240" className={className}>
      <Defs id={id} />
      <circle cx={262} cy={110} r={94} fill={HUE_SOFT} />
      <Shadow cx={212} cy={215} rx={188} />

      {/* pressed specimen: a root on its card */}
      <g transform="rotate(-7 96 130)">
        <rect x={44} y={58} width={104} height={146} rx={10} fill={PAPER} {...STROKE} />
        <rect x={82} y={50} width={28} height={15} rx={2} fill={GOLD} {...STROKE} strokeWidth={1.6} />
        <path d="M87 118C78 122 72 130 68 138M89.5 142C83 147 79 153 77 161M105 114C114 118 120 126 124 134M102.5 138C109 143 113 149 115 157" {...STROKE} strokeWidth={1.8} />
        <path d="M96 92V80" {...STROKE} />
        <Leaf x={96} y={82} r={-142} l={20} />
        <Leaf x={96} y={82} r={-38} l={20} />
        <path d="M85 93C85 88 107 88 107 93C110 118 104 138 101 156C100 166 98 176 96 185C94 176 92 166 91 156C88 138 82 118 85 93Z" fill={GOLD} {...STROKE} />
        <path d="M88 105q8 3.5 16 0M89 123q7 3 13.5 0" stroke={LINE} strokeWidth={1.4} strokeLinecap="round" opacity={0.45} />
        <path d="M58 192h30" stroke={LINE} strokeWidth={3.5} strokeLinecap="round" opacity={0.24} />
      </g>

      {/* a seed pod */}
      <g transform="translate(188 200) rotate(-14)">
        <path d="M24 0l7-3" {...STROKE} />
        <path d="M-24 0C-14 -12 14 -12 24 0C14 10 -14 10 -24 0Z" fill={HUE_MID} {...STROKE} />
        <circle cx={-11} cy={-0.5} r={4.4} fill={GOLD} {...STROKE} strokeWidth={1.4} />
        <circle cx={0} cy={-1} r={4.4} fill={GOLD} {...STROKE} strokeWidth={1.4} />
        <circle cx={11} cy={-0.5} r={4.4} fill={GOLD} {...STROKE} strokeWidth={1.4} />
      </g>

      {/* the plant in its pot */}
      <path d="M262 156V30" {...STROKE} strokeWidth={2.4} />
      <HerbLeaf x={262} y={146} r={-156} l={50} fill={HUE_MID} />
      <HerbLeaf x={262} y={146} r={-24} l={50} fill={HUE_MID} />
      <HerbLeaf x={262} y={114} r={-150} l={44} fill={SAGE} />
      <HerbLeaf x={262} y={114} r={-30} l={44} fill={SAGE} />
      <HerbLeaf x={262} y={86} r={-144} l={36} fill={HUE_MID} />
      <HerbLeaf x={262} y={86} r={-36} l={36} fill={HUE_MID} />
      {buds.map(([cx, cy, r]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill={brand} {...STROKE} strokeWidth={1.4} />
      ))}
      <path d={pot} fill={PEACH} {...STROKE} />
      <path d="M227.8 180H296.2L294 190H230Z" fill={HUE} />
      <path d={pot} {...STROKE} />
      <rect x={218} y={152} width={88} height={15} rx={6} fill={PEACH} {...STROKE} />

      {/* the lens */}
      <Rod d="M339 149 362 198" w={9} fill={HUE} />
      <circle cx={322} cy={112} r={36} fill={GOLD} {...STROKE} />
      <circle cx={322} cy={112} r={29} fill={PAPER} {...STROKE} strokeWidth={1.8} />
      <HerbLeaf x={300} y={128} r={-32} l={48} fill={HUE_MID} />
      <path d="M303 102a22 22 0 0 1 10-11" stroke={LINE} strokeWidth={2} strokeLinecap="round" opacity={0.3} />

      <Leaf x={378} y={207} r={-22} l={24} />
      <Sparkle x={190} y={44} s={8} />
      <Sparkle x={392} y={70} s={6} fill="var(--rose)" />
      <Sparkle x={20} y={112} s={5} fill="var(--rose)" />
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* Rasashastra & Bhaishajya Kalpana                                            */
/* -------------------------------------------------------------------------- */

/** Rasashastra — minerals into medicine: a stone mortar, a crucible on the flame, crystals and pills. */
export function RasashastraArt({ className }: ArtProps) {
  const id = useId();
  const sun = `url(#${id}-sun)`;
  return (
    <Frame viewBox="0 0 420 240" className={className}>
      <Defs id={id} />
      <circle cx={268} cy={108} r={92} fill={HUE_SOFT} />
      <Shadow cx={212} cy={215} rx={188} />

      {/* crucible on its tripod, over a spirit lamp */}
      <path d="M88 96c-4-6 4-10 0-16M108 96c-4-6 4-10 0-16" stroke={LINE} strokeWidth={1.6} strokeLinecap="round" opacity={0.5} />
      <path d="M80 210C76 200 80 190 90 188H106C116 190 120 200 116 210Z" fill={LILAC} {...STROKE} />
      <rect x={92} y={181} width={12} height={8} rx={2} fill={GOLD} {...STROKE} strokeWidth={1.6} />
      <path d="M98 151C107 162 111 169 110 175C109 181 104 184 98 184C92 184 87 181 86 175C85 169 89 162 98 151Z" fill={sun} {...STROKE} />
      <path d="M98 167C102 172 103 175 102 178C101 180.5 100 182 98 182C96 182 95 180.5 94 178C93 175 94 172 98 167Z" fill={GOLD} />
      <path d="M66 146 54 210M130 146 142 210" {...STROKE} strokeWidth={3.2} />
      <rect x={60} y={141} width={76} height={7} rx={3.5} fill={LINE} />
      <path d="M72 112 79 135a8 8 0 0 0 8 6H109a8 8 0 0 0 8-6L124 112Z" fill={PAPER} {...STROKE} />
      <path d="M77 124H119" stroke={LINE} strokeWidth={1.4} strokeLinecap="round" opacity={0.4} />
      <rect x={67} y={103} width={62} height={10} rx={5} fill={PAPER} {...STROKE} />

      {/* pills */}
      <ellipse cx={163} cy={204} rx={11} ry={6} fill={PAPER} {...STROKE} />
      <ellipse cx={163} cy={200} rx={11} ry={6} fill={PAPER} {...STROKE} />
      <path d="M156 200h14" stroke={LINE} strokeWidth={1.4} strokeLinecap="round" opacity={0.5} />
      <g transform="translate(196 199) rotate(-18)">
        <rect x={-18} y={-7} width={36} height={14} rx={7} fill={PAPER} />
        <path d="M0 -7h11a7 7 0 0 1 0 14h-11Z" fill={HUE} />
        <rect x={-18} y={-7} width={36} height={14} rx={7} {...STROKE} />
        <path d="M0 -7v14" {...STROKE} strokeWidth={1.6} />
      </g>

      {/* the mortar and pestle */}
      <ellipse cx={272} cy={112} rx={62} ry={12} fill={HUE_MID} {...STROKE} />
      <ellipse cx={272} cy={112.5} rx={51} ry={8} fill={PAPER} {...STROKE} strokeWidth={1.6} />
      <ellipse cx={272} cy={115} rx={44} ry={5} fill={HUE} />
      <g transform="translate(266 118) rotate(-54.5)">
        <path d="M0 -8.5 70 -5.5C75 -11.5 94 -10.5 94 0C94 10.5 75 11.5 70 5.5L0 8.5Z" fill={GOLD} {...STROKE} />
      </g>
      <ellipse cx={266} cy={118} rx={15} ry={3.6} fill={HUE} />
      <path d="M256 184h32l5 14h-42Z" fill={HUE_MID} {...STROKE} />
      <rect x={236} y={196} width={72} height={14} rx={6} fill={HUE_MID} {...STROKE} />
      <path d="M210 112A62 12 0 0 0 334 112C334 150 312 178 290 185H254C232 178 210 150 210 112Z" fill={HUE_MID} {...STROKE} />
      <path d="M217 139Q272 157 327 139" stroke={LINE} strokeWidth={1.4} strokeLinecap="round" opacity={0.4} />
      <path d="M224 134C228 150 238 164 250 172" stroke={WHITE} strokeWidth={3.5} strokeLinecap="round" opacity={0.5} />

      {/* mineral crystals */}
      <g transform="rotate(-18 352 210)">
        <path d="M344 210V182L352 170 360 182V210Z" fill={PAPER} {...STROKE} />
        <path d="M352 170V210" stroke={LINE} strokeWidth={1.4} opacity={0.5} />
      </g>
      <g transform="rotate(14 386 210)">
        <path d="M379 210V180L386 168 393 180V210Z" fill={HUE_MID} {...STROKE} />
        <path d="M386 168V210" stroke={LINE} strokeWidth={1.4} opacity={0.5} />
      </g>
      <path d="M358 210V160L371 142V210Z" fill={HUE_MID} />
      <path d="M371 142 384 160V210H371Z" fill={HUE} />
      <path d="M358 210V160L371 142 384 160V210Z" {...STROKE} />
      <path d="M371 142V210" stroke={LINE} strokeWidth={1.4} opacity={0.5} />

      <Sparkle x={190} y={56} s={8} />
      <Sparkle x={394} y={126} s={6} />
      <Sparkle x={356} y={62} s={5} fill="var(--rose)" />
      <Sparkle x={34} y={92} s={5} fill="var(--rose)" />
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* Roga Nidan & Vikriti Vigyan                                                 */
/* -------------------------------------------------------------------------- */

/** Roga Nidan — diagnosis: the microscope, a slide on its stage, samples in a rack, cells in view. */
export function RogaNidanArt({ className }: ArtProps) {
  const id = useId();
  const brand = `url(#${id}-brand)`;
  const tubes: Array<{ c: number; level: number; fill: string }> = [
    { c: 68, level: 152, fill: HUE },
    { c: 96, level: 168, fill: PEACH },
    { c: 124, level: 158, fill: HUE_MID },
  ];
  return (
    <Frame viewBox="0 0 420 240" className={className}>
      <Defs id={id} />
      <circle cx={266} cy={112} r={94} fill={HUE_SOFT} />
      <Shadow cx={212} cy={215} rx={188} />

      {/* test tubes in their rack */}
      <rect x={42} y={138} width={9} height={64} fill={GOLD} {...STROKE} />
      <rect x={141} y={138} width={9} height={64} fill={GOLD} {...STROKE} />
      {tubes.map(({ c, level, fill }) => (
        <g key={c}>
          <path d={`M${c - 9} 100V189a9 9 0 0 0 18 0V100Z`} fill={PAPER} />
          <path d={`M${c - 9} ${level}V189a9 9 0 0 0 18 0V${level}Z`} fill={fill} />
          <path d={`M${c - 9} 100V189a9 9 0 0 0 18 0V100`} {...STROKE} />
          <rect x={c - 11.5} y={95} width={23} height={7} rx={3.5} fill={PAPER} {...STROKE} />
        </g>
      ))}
      <rect x={36} y={134} width={120} height={11} rx={5} fill={GOLD} {...STROKE} />
      <rect x={36} y={198} width={120} height={12} rx={5} fill={GOLD} {...STROKE} />

      {/* the microscope */}
      <path d="M244 68C296 58 332 88 332 130C332 160 320 182 308 197L284 197C298 178 310 158 310 130C310 104 290 90 250 92Z" fill={HUE_MID} {...STROKE} />
      <rect x={208} y={194} width={120} height={16} rx={8} fill={HUE_MID} {...STROKE} />
      <path d="M246 194a12 9 0 0 1 24 0Z" fill={GOLD} {...STROKE} />
      <rect x={250} y={158} width={16} height={10} rx={2} fill={GOLD} {...STROKE} strokeWidth={1.6} />
      <rect x={218} y={150} width={92} height={9} rx={3} fill={HUE_INK} {...STROKE} />
      <rect x={234} y={144.5} width={48} height={5.5} rx={1.5} fill={PAPER} {...STROKE} strokeWidth={1.6} />
      <g transform="translate(258 141) rotate(-20)">
        <rect x={-8} y={-118} width={16} height={20} rx={4} fill={GOLD} {...STROKE} />
        <rect x={-11} y={-94} width={22} height={68} rx={4} fill={PAPER} {...STROKE} />
        <rect x={-14} y={-102} width={28} height={11} rx={4} fill={HUE} {...STROKE} />
        <rect x={-6} y={-17} width={12} height={17} rx={2} fill={GOLD} {...STROKE} />
        <rect x={-13} y={-31} width={26} height={15} rx={5} fill={brand} {...STROKE} />
      </g>
      <circle cx={320} cy={138} r={10} fill={GOLD} {...STROKE} />
      <circle cx={320} cy={138} r={3.5} fill={LINE} />

      {/* cells in view */}
      <circle cx={368} cy={82} r={30} fill={PAPER} {...STROKE} />
      <circle cx={357} cy={76} r={9} fill={HUE_MID} {...STROKE} strokeWidth={1.6} />
      <circle cx={357} cy={76} r={3.2} fill={HUE_INK} />
      <circle cx={378} cy={70} r={7} fill={BLUSH} {...STROKE} strokeWidth={1.6} />
      <circle cx={378} cy={70} r={2.6} fill="var(--rose)" />
      <circle cx={374} cy={95} r={8} fill={HUE_MID} {...STROKE} strokeWidth={1.6} />
      <circle cx={374} cy={95} r={3} fill={HUE_INK} />
      <path d="M352 96l6 5M388 82l3 7" stroke="var(--rose)" strokeWidth={3.5} strokeLinecap="round" />

      {/* petri dish */}
      <path d="M338 195v5a32 10 0 0 0 64 0v-5Z" fill={PAPER} {...STROKE} />
      <ellipse cx={370} cy={195} rx={32} ry={10} fill={PAPER} {...STROKE} />
      <ellipse cx={370} cy={195} rx={26} ry={7} fill={HUE_MID} />
      <ellipse cx={360} cy={194} rx={5} ry={3} fill={HUE} />
      <ellipse cx={376} cy={197} rx={4.5} ry={2.6} fill="var(--rose)" />
      <ellipse cx={381} cy={191.5} rx={4} ry={2.4} fill={HUE} />

      <Sparkle x={178} y={42} s={8} />
      <Sparkle x={400} y={140} s={5} fill="var(--rose)" />
      <Sparkle x={24} y={98} s={5} fill="var(--rose)" />
    </Frame>
  );
}

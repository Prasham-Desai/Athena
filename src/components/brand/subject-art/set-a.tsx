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
 * Subject banners, set A: the classical texts and the clinical branches.
 * Same language as the page banners in `art.tsx`; the subject's own colour
 * (the `HUE_*` tints) takes the place the brand gradient has there.
 */

const WHITE = '#ffffff';
const PUPIL = '#2b1a2e';

/** A rod or tube: a coloured core inside the outline, round at both ends. */
function Rod({ d, w, fill }: { d: string; w: number; fill: string }) {
  return (
    <>
      <path d={d} stroke={LINE} strokeWidth={w + 4} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} stroke={fill} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
}

/** A lotus petal of length `l` and half-width `w`, pointing up from the origin. */
function petal(l: number, w: number) {
  return `M0 0C${-w} ${-l * 0.3} ${-w * 0.9} ${-l * 0.72} 0 ${-l}C${w * 0.9} ${-l * 0.72} ${w} ${-l * 0.3} 0 0Z`;
}

/* -------------------------------------------------------------------------- */
/* Samhita                                                                     */
/* -------------------------------------------------------------------------- */

/** Samhita — the classical texts: tied palm-leaf pothis, a lit diya, a scroll and the pen that wrote it. */
export function SamhitaArt({ className }: ArtProps) {
  const id = useId();
  const brand = `url(#${id}-brand)`;
  const sun = `url(#${id}-sun)`;
  return (
    <Frame viewBox="0 0 420 240" className={className}>
      <Defs id={id} />
      <circle cx={292} cy={108} r={92} fill={HUE_SOFT} />
      <Shadow cx={216} cy={215} rx={186} />

      {/* an unrolled scroll */}
      <g transform="rotate(-4 84 210)">
        <rect x={46} y={66} width={76} height={136} fill={PAPER} {...STROKE} />
        <rect x={60} y={88} width={34} height={8} rx={4} fill={HUE} />
        {/* lines of script hanging from their headstroke */}
        <path
          d="M60 112h48M65 112v6M72 112v5q3 3 6 0v-5M86 112v6M93 112v6M100 112v4q-3 3-5 0M105 112v5M60 130h48M64 130v6M70 130v6M77 130v4q3 4 6 0v-4M91 130v6M97 130v5q3 3 6 0v-5M60 148h34M65 148v6M72 148v5q3 3 6 0v-5M86 148v6M91 148v5"
          stroke={LINE}
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={0.5}
        />
        <Leaf x={70} y={184} r={-150} l={20} />
        <Leaf x={72} y={184} r={-30} l={26} />
        <rect x={30} y={60} width={108} height={10} rx={4} fill={GOLD} {...STROKE} />
        <rect x={38} y={56} width={92} height={18} rx={9} fill={HUE_MID} {...STROKE} />
        <rect x={30} y={198} width={108} height={10} rx={4} fill={GOLD} {...STROKE} />
        <rect x={38} y={194} width={92} height={18} rx={9} fill={HUE_MID} {...STROKE} />
      </g>

      {/* peacock-feather pen in its inkpot */}
      <g transform="translate(152 168) rotate(16)">
        <path d="M0 6V-88" {...STROKE} />
        <path d="M0 -26C-13 -38 -14 -66 0 -90C14 -66 13 -38 0 -26Z" fill={SAGE} {...STROKE} />
        <ellipse cx={0} cy={-64} rx={7.5} ry={10} fill={HUE_MID} {...STROKE} strokeWidth={1.6} />
        <circle cx={0} cy={-62} r={4} fill={HUE_INK} />
      </g>
      <rect x={144} y={164} width={16} height={14} rx={3} fill={HUE} {...STROKE} />
      <path d="M136 191C136 181 143 175 152 175C161 175 168 181 168 191C168 200 164 206 160 211H144C140 206 136 200 136 191Z" fill={HUE} {...STROKE} />
      <rect x={140} y={159} width={24} height={8} rx={4} fill={GOLD} {...STROKE} />
      <path d="M142 190q1-7 7-9" stroke={WHITE} strokeWidth={2} strokeLinecap="round" opacity={0.6} />

      {/* lower pothi: palm leaves between two boards, tied */}
      <rect x={188} y={180} width={202} height={24} fill={PAPER} {...STROKE} />
      <path d="M190 187h198M190 192.500h198M190 198h198" stroke={LINE} strokeWidth={1.4} opacity={0.3} />
      <rect x={180} y={172} width={218} height={11} rx={4} fill={HUE_MID} {...STROKE} />
      <rect x={180} y={201} width={218} height={11} rx={4} fill={HUE_MID} {...STROKE} />
      <rect x={236} y={172} width={14} height={40} fill={brand} {...STROKE} strokeWidth={1.6} />
      <rect x={328} y={172} width={14} height={40} fill={brand} {...STROKE} strokeWidth={1.6} />

      {/* upper pothi */}
      <rect x={208} y={142} width={164} height={22} fill={PAPER} {...STROKE} />
      <path d="M210 148h160M210 153h160M210 158h160" stroke={LINE} strokeWidth={1.4} opacity={0.3} />
      <rect x={200} y={134} width={180} height={10} rx={4} fill={LILAC} {...STROKE} />
      <rect x={200} y={162} width={180} height={10} rx={4} fill={LILAC} {...STROKE} />
      <rect x={216} y={134} width={7} height={38} fill={HUE} {...STROKE} strokeWidth={1.6} />
      <rect x={357} y={134} width={7} height={38} fill={HUE} {...STROKE} strokeWidth={1.6} />
      <path d="M360 156c-4 8-6 14-5 22M361 156c4 7 7 12 7 20" stroke={HUE_INK} strokeWidth={2} strokeLinecap="round" />
      <circle cx={360.5} cy={153} r={4.5} fill={HUE} {...STROKE} strokeWidth={1.6} />

      {/* diya */}
      <circle cx={336} cy={76} r={30} fill={GOLD} opacity={0.5} />
      <circle cx={231} cy={111} r={7} {...STROKE} strokeWidth={3} />
      <path d="M256 134h36l-7-9h-22z" fill={HUE_MID} {...STROKE} />
      <path d="M234 104C234 119 252 127 274 127C293 127 308 122 316 112L336 95Q320 96 310 104Z" fill={HUE_MID} {...STROKE} />
      <ellipse cx={272} cy={104} rx={38} ry={7} fill={GOLD} {...STROKE} />
      <path d="M336 98C326 98 321 89 325 79C328 71 334 66 336 53C340 64 348 72 348 82C348 91 344 98 336 98Z" fill={sun} {...STROKE} />
      <path d="M336 94C332 94 330 90 331 86C332 82 335 80 336 75C338 80 341 83 341 87C341 91 339 94 336 94Z" fill={WHITE} opacity={0.75} />

      <Sparkle x={188} y={54} s={9} />
      <Sparkle x={384} y={50} s={6} fill={HUE} />
      <Sparkle x={398} y={130} s={5} fill={HUE} />
      <Sparkle x={20} y={128} s={5} fill={HUE} />
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* Kayachikitsa                                                                */
/* -------------------------------------------------------------------------- */

/** Kayachikitsa — internal medicine: a stethoscope curled round a steaming bowl of decoction. */
export function KayachikitsaArt({ className }: ArtProps) {
  const id = useId();
  const brand = `url(#${id}-brand)`;
  return (
    <Frame viewBox="0 0 420 240" className={className}>
      <Defs id={id} />
      <circle cx={292} cy={110} r={92} fill={HUE_SOFT} />
      <Shadow cx={214} cy={215} rx={186} />

      {/* prescription pad */}
      <g transform="rotate(-6 53 212)">
        <rect x={24} y={138} width={58} height={74} rx={8} fill={HUE_MID} {...STROKE} />
        <rect x={30} y={148} width={46} height={58} rx={4} fill={PAPER} {...STROKE} strokeWidth={1.6} />
        <rect x={41} y={131} width={24} height={13} rx={4} fill={GOLD} {...STROKE} />
        <Leaf x={37} y={166} r={-28} l={18} />
        <path d="M38 177h30M38 187h30M38 197h18" stroke={LINE} strokeWidth={3.5} strokeLinecap="round" opacity={0.24} />
      </g>

      {/* the decoction bowl */}
      <path d="M254 122c-9-11 9-19 0-30M276 114c-9-12 9-22 0-36" stroke={LINE} strokeWidth={2} strokeLinecap="round" opacity={0.45} />
      <path d="M258 200h56l8 12h-72z" fill={HUE} {...STROKE} />
      <ellipse cx={286} cy={140} rx={70} ry={12.5} fill={PAPER} {...STROKE} />
      <ellipse cx={286} cy={142} rx={58} ry={8} fill={HUE} />
      <Leaf x={304} y={141} r={-106} l={32} />
      <Leaf x={315} y={141} r={-78} l={38} />
      <Leaf x={326} y={141} r={-50} l={30} />
      <path d="M216 140A70 12.500 0 0 0 356 140C356 178 331 204 286 204C241 204 216 178 216 140Z" fill={HUE_MID} {...STROKE} />
      <path d="M236 174h22l7-14 11 30 10-23 5 7h40" stroke={WHITE} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />

      {/* stethoscope */}
      <Rod d="M76 52C58 90 72 124 110 148" w={3} fill={PAPER} />
      <Rod d="M144 52C162 90 148 124 110 148" w={3} fill={PAPER} />
      <ellipse cx={74} cy={46} rx={7} ry={9.5} transform="rotate(22 74 46)" fill={HUE_INK} {...STROKE} />
      <ellipse cx={146} cy={46} rx={7} ry={9.5} transform="rotate(-22 146 46)" fill={HUE_INK} {...STROKE} />
      <Rod d="M110 150C104 190 126 214 186 216C252 218 322 228 366 200" w={5} fill={HUE} />
      <rect x={102} y={140} width={16} height={17} rx={5} fill={GOLD} {...STROKE} />
      <circle cx={376} cy={188} r={22} fill={PAPER} {...STROKE} />
      <circle cx={376} cy={188} r={14} fill={brand} />
      <path d="M367 183a10 10 0 0 1 7-6" stroke={WHITE} strokeWidth={2.4} strokeLinecap="round" opacity={0.7} />

      <Sparkle x={190} y={62} s={9} />
      <Sparkle x={394} y={76} s={6} fill={HUE} />
      <Sparkle x={24} y={112} s={5} fill={HUE} />
      <Sparkle x={178} y={150} s={5} fill={HUE} />
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* Shalya Tantra                                                               */
/* -------------------------------------------------------------------------- */

function ScissorHalf({ flip = false }: { flip?: boolean }) {
  return (
    <g transform={flip ? 'scale(-1 1)' : undefined}>
      <Rod d="M-1 4C-4 22 -15 30 -17 42" w={4} fill={PAPER} />
      <circle cx={-18} cy={54} r={10} stroke={LINE} strokeWidth={9} />
      <circle cx={-18} cy={54} r={10} stroke={LILAC} strokeWidth={5} />
      <path d="M-5 3L7 -56Q8.500 -62 10 -56L6 6Z" fill={PAPER} {...STROKE} />
    </g>
  );
}

/** Shalya Tantra — surgery: scalpel, forceps, scissors and a threaded needle on the tray; drapes and a bandage beside it. */
export function ShalyaArt({ className }: ArtProps) {
  const id = useId();
  const brand = `url(#${id}-brand)`;
  return (
    <Frame viewBox="0 0 420 240" className={className}>
      <Defs id={id} />
      <circle cx={118} cy={110} r={94} fill={HUE_SOFT} />
      <Shadow cx={212} cy={217} rx={186} />

      {/* folded drapes, and the bandage roll resting on them */}
      <rect x={22} y={197} width={92} height={15} rx={7.5} fill={SAGE} {...STROKE} />
      <rect x={28} y={182} width={80} height={15} rx={7.5} fill={SAGE} {...STROKE} />
      <path d="M34 204.500h66M40 189.500h54" stroke={LINE} strokeWidth={1.4} strokeLinecap="round" opacity={0.35} />
      <path d="M100 140C116 142 124 156 124 176C124 196 132 203 152 203V213C122 213 111 200 111 178C111 164 108 156 100 154Z" fill={PAPER} {...STROKE} />
      <path d="M33 128V172A34 10 0 0 0 101 172V128Z" fill={PAPER} {...STROKE} />
      <path d="M33 149A34 10 0 0 0 101 149" stroke={LINE} strokeWidth={1.4} opacity={0.3} />
      <ellipse cx={67} cy={128} rx={34} ry={10} fill={PAPER} {...STROKE} />
      <ellipse cx={67} cy={128} rx={21} ry={6} stroke={LINE} strokeWidth={1.4} opacity={0.5} />
      <ellipse cx={67} cy={128} rx={9} ry={2.8} fill={HUE_MID} {...STROKE} strokeWidth={1.6} />
      <path d="M67 153v18M58 162h18" stroke={HUE} strokeWidth={5} strokeLinecap="round" />

      {/* instrument tray */}
      <g transform="rotate(-4 255 124)">
        <rect x={118} y={40} width={274} height={168} rx={24} fill={PAPER} {...STROKE} />
        <rect x={131} y={53} width={248} height={142} rx={14} fill={HUE_MID} {...STROKE} strokeWidth={1.6} />

        {/* scalpel */}
        <path d="M154 116V63C154 60 156 59 158 61C166 70 168 86 165 102H162V116Z" fill={PAPER} {...STROKE} />
        <rect x={151.5} y={112} width={13} height={76} rx={6.5} fill={brand} {...STROKE} />

        {/* forceps */}
        <path d="M206 190C201 190 198 186 198 181L193 68C193 62 200 62 200 68L206 164L212 68C212 62 219 62 219 68L214 181C214 186 211 190 206 190Z" fill={PAPER} {...STROKE} />

        {/* scissors */}
        <g transform="translate(268 118)">
          <ScissorHalf flip />
          <ScissorHalf />
          <circle cx={0} cy={3} r={3.5} fill={GOLD} {...STROKE} strokeWidth={1.4} />
        </g>

        {/* curved suture needle and its thread */}
        <path d="M360 145C365 133 362 123 355 116C349 108 337 105 332 111C326 117 332 128 342 126C352 124 356 110 350 98C346 88 338 80 330 74" stroke={HUE_INK} strokeWidth={2.6} strokeLinecap="round" />
        <g transform="translate(340 150) rotate(-12)">
          <path d="M26 0A26 26 0 0 1 -26 0A22 22 0 0 0 18 0Z" fill={PAPER} {...STROKE} />
        </g>
      </g>

      <Sparkle x={96} y={36} s={8} />
      <Sparkle x={34} y={66} s={6} fill={HUE} />
      <Sparkle x={66} y={96} s={5} fill={HUE} />
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* Shalakya Tantra                                                             */
/* -------------------------------------------------------------------------- */

const EYE_LID = 'M178 116C206 74 242 58 274 58C308 58 342 76 366 114';
const EYE_SHAPE = `${EYE_LID}C340 146 308 162 272 162C238 162 206 148 178 116Z`;
const IRIS_RAYS = Array.from({ length: 12 }, (_, index) => {
  const angle = (index * Math.PI) / 6 + 0.26;
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return `M${(272 + c * 24).toFixed(1)} ${(100 + s * 24).toFixed(1)}L${(272 + c * 32).toFixed(1)} ${(100 + s * 32).toFixed(1)}`;
}).join('');

/** Shalakya Tantra — eye, ear, nose and throat: the eye above its lotus, the ear, and the dropper for all three. */
export function ShalakyaArt({ className }: ArtProps) {
  const id = useId();
  const clip = `${id}-eye`;
  return (
    <Frame viewBox="0 0 420 240" className={className}>
      <Defs id={id} />
      <defs>
        <clipPath id={clip}>
          <path d={EYE_SHAPE} />
        </clipPath>
      </defs>
      <circle cx={274} cy={108} r={96} fill={HUE_SOFT} />
      <Shadow cx={206} cy={216} rx={164} />
      <Sprig x={36} y={212} s={0.85} />
      <Lotus x={274} y={215} s={1.05} />

      {/* the eye */}
      <path d={EYE_SHAPE} fill={WHITE} />
      <g clipPath={`url(#${clip})`}>
        <circle cx={272} cy={100} r={48} fill={HUE_MID} {...STROKE} />
        <circle cx={272} cy={100} r={35} fill={HUE} />
        <path d={IRIS_RAYS} stroke={WHITE} strokeWidth={1.6} strokeLinecap="round" opacity={0.45} />
        <circle cx={272} cy={100} r={18} fill={PUPIL} />
        <circle cx={258} cy={86} r={8} fill={WHITE} />
        <circle cx={286} cy={114} r={3.5} fill={WHITE} opacity={0.8} />
        <path d={`${EYE_LID}C340 86 308 68 274 67C242 67 206 84 178 116Z`} fill={LINE} opacity={0.14} />
      </g>
      <path d={EYE_SHAPE} {...STROKE} />
      <path d={EYE_LID} {...STROKE} strokeWidth={4} />
      <path d="M205 85L194 72M234 66L228 50M264 59L263 42M294 60L298 43M324 72L332 57M350 94L362 82" {...STROKE} strokeWidth={2.8} />

      {/* the ear */}
      <circle cx={82} cy={90} r={46} fill={PAPER} {...STROKE} />
      <g transform="translate(79 90) scale(1.1)">
        <path
          d="M10 -20C10 -32 0 -37 -8 -36C-20 -35 -26 -22 -25 -8C-24 6 -18 12 -15 20C-13 29 -8 36 0 36C8 36 12 30 11 22C10 16 8 13 11 8C15 4 16 -2 13 -6C11 -10 10 -14 10 -20Z"
          fill={PEACH}
          {...STROKE}
          strokeWidth={1.8}
        />
        <path d="M3 -22C-6 -28 -16 -20 -16 -8C-16 2 -9 8 -6 16M4 -8C-2 -14 -9 -8 -7 0C-6 6 -1 6 1 11" {...STROKE} strokeWidth={1.8} />
      </g>
      <path d="M103 80A14 14 0 0 1 103 100M110 72A24 24 0 0 1 110 108" stroke={HUE} strokeWidth={3} strokeLinecap="round" />

      {/* dropper bottle */}
      <path d="M125 150C120 138 124 120 134 120C144 120 148 138 143 150Z" fill={HUE_INK} {...STROKE} />
      <path d="M114 176C114 166 120 160 128 160H140C148 160 154 166 154 176V202A9 9 0 0 1 145 211H123A9 9 0 0 1 114 202Z" fill={HUE_MID} {...STROKE} />
      <rect x={122} y={148} width={24} height={13} rx={3} fill={PAPER} {...STROKE} />
      <rect x={120} y={177} width={28} height={22} rx={5} fill={PAPER} {...STROKE} strokeWidth={1.6} />
      <path d="M134 181C137 185.500 139 188 139 190.500A5 5 0 0 1 129 190.500C129 188 131 185.500 134 181Z" fill={HUE} />

      <Sparkle x={166} y={44} s={8} />
      <Sparkle x={396} y={62} s={6} fill={HUE} />
      <Sparkle x={388} y={178} s={5} fill={HUE} />
      <Sparkle x={178} y={150} s={5} fill={HUE} />
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* Prasuti Tantra & Stree Roga                                                 */
/* -------------------------------------------------------------------------- */

const CLOAK = 'M267 44C287 44 301 60 301 84C301 98 292 104 294 112C296 120 312 124 320 138C326 152 328 178 328 206H206C206 178 208 152 214 138C222 124 238 120 240 112C242 104 233 98 233 84C233 60 247 44 267 44Z';

/** Prasuti Tantra & Stree Roga — a mother and her newborn, seated in a lotus under a sheltering arch. */
export function PrasutiArt({ className }: ArtProps) {
  const id = useId();
  return (
    <Frame viewBox="0 0 420 240" className={className}>
      <Defs id={id} />
      <path d="M178 214V112C178 62 222 30 270 14C318 30 362 62 362 112V214Z" fill={HUE_SOFT} />
      <path d="M192 206V114C192 72 230 44 270 30C310 44 348 72 348 114V206" stroke={HUE} strokeWidth={1.8} strokeLinecap="round" strokeDasharray="1 7" opacity={0.6} />
      <Shadow cx={226} cy={216} rx={176} />

      {/* a lotus in bloom, a bud beside it */}
      <path d="M98 214C94 190 100 168 104 150M52 214C48 204 44 196 46 188" {...STROKE} />
      <g transform="translate(46 188) rotate(-6)">
        <path d={petal(30, 11)} fill={BLUSH} {...STROKE} strokeWidth={1.6} />
      </g>
      <ellipse cx={80} cy={213} rx={36} ry={7} fill={SAGE} {...STROKE} strokeWidth={1.6} />
      <Lotus x={104} y={150} s={1.2} />
      <Sprig x={388} y={214} s={0.85} flip />

      {/* mother */}
      <path d={CLOAK} fill={HUE_MID} {...STROKE} />
      <path d="M267 53C281 53 292 66 292 86C292 98 285 105 287 113C290 122 304 128 310 140L316 202H222L224 140C230 128 244 122 247 113C249 105 242 98 242 86C242 66 253 53 267 53Z" fill={HUE} stroke={GOLD} strokeWidth={3.5} strokeLinejoin="round" />
      <path d="M258 100V122C262 127 272 127 276 122V100Z" fill={PEACH} {...STROKE} />
      <g transform="rotate(12 267 86)">
        <ellipse cx={267} cy={86} rx={21} ry={24} fill={PEACH} {...STROKE} />
        <path d="M246 86C245 68 255 61 267 61C279 61 289 68 288 86C284 76 277 70 267 70C257 70 250 76 246 86Z" fill={HUE_INK} {...STROKE} strokeWidth={1.6} />
        <circle cx={267} cy={77} r={2.4} fill={HUE} />
        <path d="M255 90q4.500 3.500 9 0M271 90q4.500 3.500 9 0" {...STROKE} />
        <path d="M262 100q5 3.500 10 0" {...STROKE} strokeWidth={1.8} />
      </g>

      {/* her arm, the fall of the sari over it, and the swaddled child */}
      <Rod d="M228 170C242 196 294 196 314 166" w={12} fill={PEACH} />
      <path d="M246 114C240 130 229 150 229 182L230 206H206C206 178 208 152 214 138C222 124 238 120 240 112Z" fill={HUE_MID} />
      <path d={CLOAK} {...STROKE} />
      <path d="M246 114C240 130 229 150 229 182" {...STROKE} />
      <g transform="translate(268 150) rotate(-20)">
        <circle cx={34} cy={-3} r={15} fill={PEACH} {...STROKE} />
        <path d="M33 -18c1 -6 8 -7 9 -2" {...STROKE} strokeWidth={1.8} />
        <path d="M36 -2q4 3 8 0" {...STROKE} strokeWidth={1.8} />
        <path d="M19 -17C30 -8 31 9 20 19C4 25 -26 21 -44 7C-48 3 -47 -4 -41 -6C-22 -14 0 -21 19 -17Z" fill={PAPER} {...STROKE} />
        <path d="M19 -17C30 -8 31 9 20 19C13 9 12 -6 19 -17Z" fill={BLUSH} {...STROKE} strokeWidth={1.6} />
        <path d="M11 -12C2 -2 -10 6 -28 11" stroke={LINE} strokeWidth={1.6} strokeLinecap="round" opacity={0.4} />
      </g>
      <ellipse cx={309} cy={163} rx={10} ry={8} transform="rotate(-30 309 163)" fill={PEACH} {...STROKE} />

      {/* the lotus she sits in */}
      <g transform="translate(270 214)">
        <path d="M-90 0C-62 -11 -28 -9 0 0C28 -9 62 -11 90 0C62 8 28 7 0 0C-28 7 -62 8 -90 0Z" fill={SAGE} {...STROKE} />
        {[-78, 78].map((r) => (
          <path key={r} d={petal(84, 16)} transform={`rotate(${r})`} fill={PAPER} {...STROKE} />
        ))}
        {[-54, 54].map((r) => (
          <path key={r} d={petal(64, 17)} transform={`rotate(${r})`} fill={BLUSH} {...STROKE} />
        ))}
        {[-27, 27].map((r) => (
          <path key={r} d={petal(46, 15)} transform={`rotate(${r})`} fill={PAPER} {...STROKE} />
        ))}
        <path d={petal(38, 14)} fill={BLUSH} {...STROKE} />
      </g>

      <Sparkle x={152} y={40} s={8} />
      <Sparkle x={392} y={96} s={6} fill={HUE} />
      <Sparkle x={28} y={112} s={5} fill={HUE} />
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* Kaumarbhritya                                                               */
/* -------------------------------------------------------------------------- */

/** Kaumarbhritya — paediatrics: a baby asleep in a hanging cradle under its mobile, with the bottle and the growth chart. */
export function KaumarArt({ className }: ArtProps) {
  const id = useId();
  const brand = `url(#${id}-brand)`;
  const ticks = [62, 76, 90, 104, 118, 132, 146, 160, 174, 188, 202];
  return (
    <Frame viewBox="0 0 420 240" className={className}>
      <Defs id={id} />
      <circle cx={280} cy={112} r={96} fill={HUE_SOFT} />
      <Shadow cx={212} cy={216} rx={182} />

      {/* growth chart */}
      <rect x={42} y={46} width={30} height={166} rx={8} fill={PAPER} {...STROKE} />
      {ticks.map((y, index) => (
        <path key={y} d={`M42 ${y}h${index % 2 ? 9 : 16}`} stroke={LINE} strokeWidth={1.8} strokeLinecap="round" opacity={0.55} />
      ))}
      <path d="M72 104l18-10v20z" fill={HUE} {...STROKE} strokeWidth={1.6} />

      {/* feeding bottle */}
      <path d="M113 146C113 136 120 135 122 128C123 121 124 117 126 117C128 117 129 121 130 128C132 135 139 136 139 146Z" fill={PEACH} {...STROKE} />
      <rect x={106} y={154} width={40} height={58} rx={11} fill={PAPER} {...STROKE} />
      <path d="M108 180h36v21a9 9 0 0 1-9 9h-18a9 9 0 0 1-9-9z" fill={HUE_SOFT} />
      <path d="M134 170h10M137 183h7M134 196h10" stroke={LINE} strokeWidth={1.6} strokeLinecap="round" opacity={0.5} />
      <rect x={104} y={143} width={44} height={14} rx={5} fill={HUE} {...STROKE} />

      {/* ropes and the mobile, hung from the arched beam */}
      <path d="M226 56V138M334 56V138" {...STROKE} />
      <path d="M250 50V68M282 48V78M314 50V66" {...STROKE} strokeWidth={1.6} />
      <path d="M250 68l3.300 6.800 7.500 1-5.400 5.200 1.300 7.400-6.700-3.600-6.700 3.600 1.300-7.400-5.400-5.200 7.500-1Z" fill={GOLD} {...STROKE} strokeWidth={1.6} />
      <path d="M282 78a12 12 0 1 0 8.400 20.400 9.600 9.600 0 0 1-8.400-20.400Z" fill={HUE} {...STROKE} strokeWidth={1.6} />
      <Leaf x={314} y={66} r={90} l={24} />
      <Rod d="M200 66Q280 34 360 66" w={8} fill={GOLD} />

      {/* cradle stand */}
      <rect x={195} y={38} width={11} height={168} rx={3} fill={GOLD} {...STROKE} />
      <rect x={354} y={38} width={11} height={168} rx={3} fill={GOLD} {...STROKE} />
      <rect x={179} y={202} width={43} height={11} rx={5.5} fill={GOLD} {...STROKE} />
      <rect x={338} y={202} width={43} height={11} rx={5.5} fill={GOLD} {...STROKE} />
      <circle cx={200.5} cy={33} r={8.5} fill={HUE} {...STROKE} />
      <circle cx={359.5} cy={33} r={8.5} fill={HUE} {...STROKE} />

      {/* the baby, asleep */}
      <ellipse cx={246} cy={133} rx={26} ry={10} fill={PAPER} {...STROKE} />
      <circle cx={251} cy={120} r={18} fill={PEACH} {...STROKE} />
      <path d="M250 102c-1-6 6-8 8-3" {...STROKE} strokeWidth={1.8} />
      <path d="M242 122q4 3.500 8 0M255 122q4 3.500 8 0" {...STROKE} strokeWidth={1.8} />
      <circle cx={240} cy={129} r={3} fill={HUE} opacity={0.3} />
      <circle cx={264} cy={129} r={3} fill={HUE} opacity={0.3} />
      <path d="M264 142C270 118 320 110 342 142Z" fill={brand} {...STROKE} />

      {/* the cradle */}
      <path d="M218 140H342L334 182Q332 192 322 192H238Q228 192 226 182Z" fill={HUE_MID} {...STROKE} />
      <path d="M246 152v32M263 152v32M280 152v32M297 152v32M314 152v32" stroke={LINE} strokeWidth={1.4} strokeLinecap="round" opacity={0.3} />
      <rect x={212} y={133} width={136} height={13} rx={6.5} fill={PAPER} {...STROKE} />

      <Sparkle x={150} y={56} s={8} />
      <Sparkle x={396} y={90} s={6} fill={HUE} />
      <Sparkle x={166} y={126} s={5} fill={HUE} />
      <Sparkle x={394} y={170} s={5} fill={HUE} />
      <Sparkle x={20} y={84} s={5} fill={HUE} />
    </Frame>
  );
}

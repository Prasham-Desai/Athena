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
 * Subject banners, set C (420 × 240): Swasthavritta & Yoga, Rachana Sharir,
 * Kriya Sharir, Padartha Vigyan, Sanskrit, Research & Statistics, and the
 * general fallback. Same vector language as the page banners in `art.tsx`;
 * the colour of each scene comes from the subject's own hue (`palette.ts`).
 */

const WHITE = '#ffffff';

/* -------------------------------------------------------------------------- */
/* Swasthavritta & Yoga                                                        */
/* -------------------------------------------------------------------------- */

/** Swasthavritta & Yoga — a figure seated at ease before the rising sun, water and fresh leaves at hand. */
export function SwasthavrittaArt({ className }: ArtProps) {
  const id = useId();
  const arms = 'M241 113C227 128 217 150 213 178M283 113C297 128 307 150 311 178';
  return (
    <Frame viewBox="0 0 420 240" className={className}>
      <Defs id={id} />
      <circle cx={262} cy={112} r={96} fill={HUE_SOFT} />

      {/* the rising sun */}
      <circle cx={262} cy={110} r={68} fill={`url(#${id}-sun)`} opacity={0.92} />
      <path
        d="M262 32V20M229 39.3 224 28.4M295 39.3 300 28.4M202.3 59.9 193.1 52.1M321.7 59.9 330.9 52.1M186.7 89.8 175.1 86.7M337.3 89.8 348.9 86.7"
        stroke={HUE}
        strokeWidth={3}
        strokeLinecap="round"
      />
      <Shadow cx={226} cy={215} rx={184} />

      {/* water pot with fresh leaves */}
      <path
        d="M89 140C89 148 95 151 95 156C78 162 70 180 76 194C80 203 94 206 108 206C122 206 136 203 140 194C146 180 138 162 121 156C121 151 127 148 127 140Z"
        fill={GOLD}
        {...STROKE}
      />
      <ellipse cx={108} cy={140} rx={19} ry={5.5} fill={LILAC} {...STROKE} />
      <Leaf x={103} y={141} r={-120} l={32} />
      <Leaf x={113} y={141} r={-58} l={30} />
      <Leaf x={108} y={142} r={-88} l={40} />
      <path d="M89 140A19 5.5 0 0 0 127 140" {...STROKE} />
      <path d="M80 181Q108 191 136 181" stroke={HUE} strokeWidth={4} strokeLinecap="round" />
      <path d="M84 168q-4 11 0 22" stroke={WHITE} strokeWidth={2.5} strokeLinecap="round" opacity={0.6} />

      {/* mat */}
      <rect x={174} y={198} width={176} height={13} rx={6.5} fill={HUE} {...STROKE} />
      <path d="M190 199v11M334 199v11" stroke={PAPER} strokeWidth={3} opacity={0.75} />

      {/* crossed legs */}
      <path
        d="M240 165C224 167 204 177 198 189C194 198 201 204 213 204H311C323 204 330 198 326 189C320 177 300 167 284 165Z"
        fill={HUE_MID}
        {...STROKE}
      />
      <path d="M216 186Q250 186 284 198M308 186Q274 186 240 198" {...STROKE} strokeWidth={1.8} />
      <ellipse cx={236} cy={199} rx={11} ry={5.5} fill={PEACH} {...STROKE} strokeWidth={1.8} />
      <ellipse cx={288} cy={199} rx={11} ry={5.5} fill={PEACH} {...STROKE} strokeWidth={1.8} />

      {/* arms resting on the knees */}
      <path d={arms} stroke={LINE} strokeWidth={14} strokeLinecap="round" />
      <path d={arms} stroke={PAPER} strokeWidth={10} strokeLinecap="round" />
      <circle cx={212} cy={182} r={7} fill={PEACH} {...STROKE} strokeWidth={1.8} />
      <circle cx={312} cy={182} r={7} fill={PEACH} {...STROKE} strokeWidth={1.8} />

      {/* torso with a draped cloth, neck and head */}
      <path
        d="M255 100C245 101 238 105 237 114C238 134 240 152 242 170H282C284 152 286 134 287 114C286 105 279 101 269 100Z"
        fill={PAPER}
        {...STROKE}
      />
      <path d="M240 106C244 103 249 101 254 100L279 148L277 170H266Z" fill={HUE_MID} {...STROKE} strokeWidth={1.8} />
      <path d="M255 91h14v10l-7 11-7-11Z" fill={PEACH} {...STROKE} strokeWidth={1.8} />
      <circle cx={262} cy={59} r={8} fill={HUE_INK} {...STROKE} />
      <circle cx={262} cy={80} r={16} fill={PEACH} {...STROKE} />
      <path d="M246 81A16 16 0 0 1 278 81Q274 73 262 73Q250 73 246 81Z" fill={HUE_INK} {...STROKE} strokeWidth={1.8} />
      <path d="M253 84q3 3 6 0M265 84q3 3 6 0M258.5 90q3.5 2.5 7 0" {...STROKE} strokeWidth={1.6} />

      <Lotus x={382} y={212} s={0.52} />
      <Sparkle x={166} y={40} s={8} />
      <Sparkle x={394} y={66} s={6} fill={HUE} />
      <Sparkle x={34} y={108} s={5} fill={HUE} />
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* Rachana Sharir                                                              */
/* -------------------------------------------------------------------------- */

/** Rachana Sharir — the study skeleton: skull, rib cage and spine on a stand, a femur, and the labels of a chart. */
export function RachanaArt({ className }: ArtProps) {
  const id = useId();
  const cx = 268;
  const ribs = [
    { y: 110, w: 40, d: 9 },
    { y: 127, w: 48, d: 10 },
    { y: 144, w: 50, d: 10 },
  ];
  const rib = ({ y, w, d }: { y: number; w: number; d: number }) =>
    `M${cx - w} ${y + d}C${cx - w - 1} ${y - 4} ${cx - w * 0.45} ${y - 6} ${cx} ${y}C${cx + w * 0.45} ${y - 6} ${cx + w + 1} ${y - 4} ${cx + w} ${y + d}`;
  const floating = 'M224 170C223 160 238 157 251 163M312 170C313 160 298 157 285 163';
  const clavicles = 'M262 102C250 101 238 91 219 94M274 102C286 101 298 91 317 94';
  return (
    <Frame viewBox="0 0 420 240" className={className}>
      <Defs id={id} />
      <path d="M178 112a90 90 0 0 1 180 0V198a14 14 0 0 1-14 14H192a14 14 0 0 1-14-14Z" fill={HUE_SOFT} />
      <Shadow cx={220} cy={216} rx={178} ry={9} />

      {/* femur */}
      <g transform="translate(98 207) rotate(-9)">
        <path
          d="M-9 -42C-10 -30 -25 -28 -25 -14C-25 -4 -17 0 -10 0C-5 0 -2 -5 0 -6C2 -5 5 0 10 0C17 0 25 -4 25 -14C25 -28 10 -30 9 -42C8 -60 8 -80 9 -98C10 -108 12 -113 17 -118L23 -126L15 -137C9 -133 6 -131 2 -135C-1 -141 -7 -145 -12 -143C-18 -141 -17 -129 -14 -120C-11 -111 -10 -106 -9 -98C-8 -80 -8 -60 -9 -42Z"
          fill={PAPER}
          {...STROKE}
        />
        <circle cx={25} cy={-135} r={13} fill={PAPER} {...STROKE} />
        <path d="M-2 -50V-96" stroke={LINE} strokeWidth={1.4} strokeLinecap="round" opacity={0.3} />
      </g>

      {/* stand and spine */}
      <rect x={236} y={198} width={64} height={11} rx={5.5} fill={HUE_MID} {...STROKE} />
      {[76, 85].map((y) => (
        <rect key={y} x={261} y={y} width={14} height={8} rx={3} fill={PAPER} {...STROKE} strokeWidth={1.8} />
      ))}
      {[169, 179, 189].map((y) => (
        <rect key={y} x={259} y={y} width={18} height={8.5} rx={3.5} fill={PAPER} {...STROKE} strokeWidth={1.8} />
      ))}

      {/* rib cage */}
      <path
        d="M268 110C248 110 233 122 229 143C227 156 233 164 244 166H292C303 164 309 156 307 143C303 122 288 110 268 110Z"
        fill={HUE_MID}
        opacity={0.55}
      />
      <path d={clavicles} stroke={LINE} strokeWidth={10} strokeLinecap="round" />
      <path d={clavicles} stroke={PAPER} strokeWidth={6} strokeLinecap="round" />
      {ribs.map((r) => (
        <g key={r.y}>
          <path d={rib(r)} stroke={LINE} strokeWidth={12} strokeLinecap="round" />
          <path d={rib(r)} stroke={PAPER} strokeWidth={8} strokeLinecap="round" />
        </g>
      ))}
      <path d={floating} stroke={LINE} strokeWidth={12} strokeLinecap="round" />
      <path d={floating} stroke={PAPER} strokeWidth={8} strokeLinecap="round" />
      <path d="M258 98h20l-3 13v32q-7 13-14 0v-32Z" fill={PAPER} {...STROKE} />

      {/* skull */}
      <path
        d="M268 22C283 22 293 32 293 45C293 52 289 57 286 60L284 69C283 73 280 75 276 75H260C256 75 253 73 252 69L250 60C247 57 243 52 243 45C243 32 253 22 268 22Z"
        fill={PAPER}
        {...STROKE}
      />
      <circle cx={258} cy={48} r={6.8} fill={HUE_INK} />
      <circle cx={278} cy={48} r={6.8} fill={HUE_INK} />
      <circle cx={260.2} cy={45.8} r={1.9} fill={WHITE} />
      <circle cx={280.2} cy={45.8} r={1.9} fill={WHITE} />
      <path d="M268 54l-3.5 7h7Z" fill={HUE_INK} stroke={HUE_INK} strokeWidth={1.4} strokeLinejoin="round" />
      <path d="M259 68h18M265 65v6M271 65v6" {...STROKE} strokeWidth={1.6} />

      {/* chart labels */}
      <path d="M291 38H330M317 140H340M104 132H126" {...STROKE} strokeWidth={1.6} />
      <circle cx={291} cy={38} r={3.2} fill={HUE} />
      <circle cx={316} cy={140} r={3.2} fill={HUE} />
      <circle cx={104} cy={132} r={3.2} fill={HUE} />
      <rect x={330} y={31} width={44} height={14} rx={7} fill={PAPER} {...STROKE} strokeWidth={1.8} />
      <rect x={340} y={133} width={48} height={14} rx={7} fill={PAPER} {...STROKE} strokeWidth={1.8} />
      <rect x={126} y={125} width={40} height={14} rx={7} fill={PAPER} {...STROKE} strokeWidth={1.8} />
      <path d="M339 38h26M349 140h30M135 132h22" stroke={HUE} strokeWidth={4} strokeLinecap="round" />

      <Sprig x={392} y={212} s={0.68} flip />
      <Sparkle x={160} y={46} s={8} />
      <Sparkle x={396} y={92} s={6} fill={HUE} />
      <Sparkle x={32} y={150} s={5} fill={HUE} />
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* Kriya Sharir                                                                */
/* -------------------------------------------------------------------------- */

/** Kriya Sharir — the body at work: heart and lungs, the pulse they keep, and the three doshas in balance. */
export function KriyaArt({ className }: ArtProps) {
  const id = useId();
  const brand = `url(#${id}-brand)`;
  const aorta = 'M279 130V103C279 92 291 87 305 90';
  const pulmonary = 'M268 132C268 113 260 104 245 101';
  return (
    <Frame viewBox="0 0 420 240" className={className}>
      <Defs id={id} />
      <circle cx={276} cy={118} r={98} fill={HUE_SOFT} />
      <Shadow cx={226} cy={217} rx={172} ry={9} />

      {/* the pulse */}
      <path
        d="M22 104H108q6-10 12 0H130l4 5 8-45 9 62 6-22H170q8-12 16 0H206M344 104H364l5-14 7 26 5-12H404"
        stroke={HUE}
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* the three doshas */}
      <circle cx={88} cy={150} r={21} fill={LILAC} opacity={0.9} />
      <circle cx={74} cy={174} r={21} fill={PEACH} opacity={0.9} />
      <circle cx={102} cy={174} r={21} fill={SAGE} opacity={0.9} />
      <circle cx={88} cy={150} r={21} {...STROKE} />
      <circle cx={74} cy={174} r={21} {...STROKE} />
      <circle cx={102} cy={174} r={21} {...STROKE} />
      {/* vata moves, pitta burns, kapha holds */}
      <path d="M80 143h10a3.6 3.6 0 1 0-3.6-3.6" {...STROKE} strokeWidth={1.8} />
      <path d="M63 172C67.5 177 69 181 67 184.5C65.5 187 60.5 187 59 184.5C57 181 58.5 177 63 172Z" fill="var(--coral)" {...STROKE} strokeWidth={1.4} />
      <path d="M113 172C116.5 177 119 180.5 119 183.5A6 6 0 0 1 107 183.5C107 180.5 109.5 177 113 172Z" fill={PAPER} {...STROKE} strokeWidth={1.4} />

      {/* lungs and windpipe */}
      <path
        d="M250 52C238 50 224 66 214 90C202 118 196 152 200 176C202 188 214 192 230 188C246 184 258 176 262 166L262 70C262 60 258 54 250 52Z"
        fill={HUE_MID}
        {...STROKE}
      />
      <path
        d="M302 52C314 50 328 66 338 90C350 118 356 152 352 176C350 188 338 192 322 188C306 184 294 176 290 166L290 70C290 60 294 54 302 52Z"
        fill={HUE_MID}
        {...STROKE}
      />
      <path d="M208 152Q226 140 244 114M206 124Q222 118 238 120M344 152Q326 140 308 114" stroke={LINE} strokeWidth={1.6} strokeLinecap="round" opacity={0.45} />
      <path d="M226 74c-7 9-12 20-15 32M326 74c7 9 12 20 15 32" stroke={WHITE} strokeWidth={3} strokeLinecap="round" opacity={0.45} />
      <path d="M269 22Q269 18 273 18H279Q283 18 283 22V46L297 62L290 70L276 56L262 70L255 62L269 46Z" fill={PAPER} {...STROKE} />
      <path d="M271.5 27h9M271.5 35h9M271.5 43h9" stroke={LINE} strokeWidth={1.6} strokeLinecap="round" opacity={0.5} />

      {/* heart */}
      <path d={aorta} stroke={LINE} strokeWidth={14} strokeLinecap="round" />
      <path d={aorta} stroke={HUE} strokeWidth={10} strokeLinecap="round" />
      <path d={pulmonary} stroke={LINE} strokeWidth={14} strokeLinecap="round" />
      <path d={pulmonary} stroke={LILAC} strokeWidth={10} strokeLinecap="round" />
      <path
        d="M250 122C240 130 237 148 245 165C253 181 271 193 289 192C299 191 306 182 310 168C315 150 314 133 304 121C292 111 264 113 250 122Z"
        fill={brand}
        {...STROKE}
        strokeWidth={2.2}
      />
      <path d="M256 118C246 113 235 119 235 131C235 141 244 147 253 143C260 139 262 125 256 118Z" fill={brand} {...STROKE} />
      <path d="M298 127C288 142 278 156 274 182M285 147c8 4 13 10 16 19" stroke={LINE} strokeWidth={1.6} strokeLinecap="round" opacity={0.5} />
      <path d="M252 153c0 9 4 17 10 23" stroke={WHITE} strokeWidth={3} strokeLinecap="round" opacity={0.45} />

      <Sprig x={392} y={213} s={0.68} flip />
      <Sparkle x={168} y={42} s={8} />
      <Sparkle x={386} y={50} s={6} fill={HUE} />
      <Sparkle x={38} y={58} s={5} fill={HUE} />
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* Padartha Vigyan                                                             */
/* -------------------------------------------------------------------------- */

/** Padartha Vigyan — the five great elements held in one ring around the lotus, by the light of a lamp. */
export function PadarthaArt({ className }: ArtProps) {
  const id = useId();
  // Space, air, fire, water, earth — subtle to gross, clockwise from the top.
  const seats = [
    [272, 42],
    [346.2, 95.9],
    [317.8, 183.1],
    [226.2, 183.1],
    [197.8, 95.9],
  ];
  return (
    <Frame viewBox="0 0 420 240" className={className}>
      <Defs id={id} />
      <circle cx={272} cy={120} r={97} fill={HUE_SOFT} />
      <Shadow cx={222} cy={217} rx={176} ry={9} />

      {/* lamp */}
      <path d="M64 207C64 199 76 197 86 195V188H98V195C108 197 120 199 120 207Z" fill={GOLD} {...STROKE} />
      <rect x={87} y={150} width={10} height={39} fill={GOLD} {...STROKE} />
      <ellipse cx={92} cy={170} rx={11} ry={6} fill={GOLD} {...STROKE} />
      <path d="M62 136Q92 170 122 136Z" fill={GOLD} {...STROKE} />
      <ellipse cx={92} cy={136} rx={30} ry={6} fill={HUE_MID} {...STROKE} />
      <path d="M92 94C104 110 107 122 102 130C98 137 86 137 82 130C77 122 80 110 92 94Z" fill={`url(#${id}-sun)`} {...STROKE} />
      <path d="M92 113C96 119 97 124 95 128C94 131 90 131 89 128C87 124 88 119 92 113Z" fill={WHITE} opacity={0.75} />

      {/* the ring */}
      <circle cx={272} cy={120} r={78} stroke={HUE} strokeWidth={2.5} />
      {[36, 108, 180, 252, 324].map((a) => (
        <path
          key={a}
          d="M272 78C281 69 281 60 272 49C263 60 263 69 272 78Z"
          transform={`rotate(${a} 272 120)`}
          fill={PAPER}
          {...STROKE}
          strokeWidth={1.6}
        />
      ))}
      <circle cx={272} cy={120} r={47} fill={HUE_MID} {...STROKE} />
      <Lotus x={272} y={144} s={1.08} />

      {/* the five elements */}
      {seats.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={23} fill={PAPER} {...STROKE} />
      ))}
      {/* space */}
      <ellipse cx={272} cy={42} rx={17} ry={7} transform="rotate(-24 272 42)" stroke={LINE} strokeWidth={1.8} />
      <Sparkle x={272} y={42} s={8} fill={HUE} />
      {/* air */}
      <path d="M333 91h17a5 5 0 1 0-5-5M333 100h23a5 5 0 1 1-5 5" {...STROKE} strokeWidth={2.2} />
      {/* fire */}
      <path d="M318 165C328 175 331 185 327 193C324 199 312 199 309 193C305 185 308 175 318 165Z" fill="var(--coral)" {...STROKE} strokeWidth={1.8} />
      <path d="M318 180C322 185 323 189 321 193C320 195 316 195 315 193C313 189 314 185 318 180Z" fill={WHITE} opacity={0.75} />
      {/* water */}
      <path d="M226 166C233 176 238 183 238 189A12 12 0 0 1 214 189C214 183 219 176 226 166Z" fill={LILAC} {...STROKE} strokeWidth={1.8} />
      <path d="M220 188a6 6 0 0 0 4 6" stroke={WHITE} strokeWidth={2} strokeLinecap="round" opacity={0.75} />
      {/* earth */}
      <path d="M182 106L194 85L201 97L205 91L214 106Z" fill={SAGE} {...STROKE} strokeWidth={1.8} />

      <Sprig x={393} y={213} s={0.68} flip />
      <Sparkle x={150} y={60} s={8} />
      <Sparkle x={390} y={42} s={6} fill={HUE} />
      <Sparkle x={30} y={158} s={5} fill={HUE} />
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* Sanskrit                                                                    */
/* -------------------------------------------------------------------------- */

interface Verse {
  head: string;
  strokes: string;
  danda: string;
}

/** Abstract script: strokes hanging from a headline bar, the way Devanagari is written. */
const verseA = (y: number): Verse => ({
  head: `M9 ${y}H38M45 ${y}H78`,
  strokes: `M15 ${y}v10M25 ${y}v5q0 5-5 5M25 ${y}q1-6 8-6M32 ${y}v3.5a3.2 3.2 0 1 1-.1 0M52 ${y}v10M52 ${y + 5}h-5M60 ${y}v4q0 6 6 6M73 ${y}v10`,
  danda: '',
});
const verseB = (y: number): Verse => ({
  head: `M9 ${y}H31M38 ${y}H64`,
  strokes: `M14 ${y}v10M22 ${y}v4q0 6 6 6M44 ${y}v10M44 ${y + 4}h6v6M59 ${y}v5q0 5-5 5M59 ${y}q-1-6-8-6`,
  danda: `M70 ${y - 2}v12M75 ${y - 2}v12`,
});

function Script({ transform, lines }: { transform: string; lines: Verse[] }) {
  return (
    <g transform={transform}>
      {lines.map((line) => (
        <g key={line.head}>
          <path d={line.head} stroke={LINE} strokeWidth={2.6} strokeLinecap="round" />
          <path d={line.strokes} stroke={LINE} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" />
          {line.danda && <path d={line.danda} stroke={HUE} strokeWidth={2.2} strokeLinecap="round" />}
        </g>
      ))}
    </g>
  );
}

/** Sanskrit — a manuscript open on its book rest, a peacock-feather quill standing in the ink. */
export function SanskritArt({ className }: ArtProps) {
  const id = useId();
  return (
    <Frame viewBox="0 0 420 240" className={className}>
      <Defs id={id} />
      <circle cx={262} cy={114} r={98} fill={HUE_SOFT} />
      <Shadow cx={226} cy={217} rx={176} ry={9} />

      {/* peacock-feather quill */}
      <g transform="translate(97 162) rotate(-22)">
        <path d="M0 -40C-8 -56 -22 -84 -19 -110C-17 -126 -8 -136 0 -142C8 -136 17 -126 19 -110C22 -84 8 -56 0 -40Z" fill={SAGE} {...STROKE} />
        <path d="M0 -84C-9 -92 -13 -108 -10 -118C-8 -126 -4 -130 0 -133C4 -130 8 -126 10 -118C13 -108 9 -92 0 -84Z" fill={GOLD} {...STROKE} strokeWidth={1.6} />
        <ellipse cx={0} cy={-112} rx={7} ry={9} fill={HUE} />
        <ellipse cx={0} cy={-110} rx={3.8} ry={5} fill={HUE_INK} />
        <path d="M0 2V-84" {...STROKE} strokeWidth={2.4} />
        <path d="M-14 -78l7 6M14 -78l-7 6M-10 -63l6 5M10 -63l-6 5" stroke={LINE} strokeWidth={1.4} strokeLinecap="round" opacity={0.55} />
      </g>

      {/* inkpot */}
      <rect x={85} y={160} width={24} height={16} fill={PAPER} {...STROKE} />
      <path d="M72 186C72 178 80 173 87 173H107C114 173 122 178 122 186V198C122 203 118 207 113 207H81C76 207 72 203 72 198Z" fill={HUE_MID} {...STROKE} />
      <rect x={81} y={154} width={32} height={9} rx={4.5} fill={GOLD} {...STROKE} />
      <path d="M80 184v13" stroke={WHITE} strokeWidth={2.5} strokeLinecap="round" opacity={0.6} />

      {/* book rest */}
      <path d="M306 140h26L218 208h-26Z" fill={HUE_MID} {...STROKE} />
      <path d="M192 140h26L332 208h-26Z" fill={HUE_MID} {...STROKE} />
      <circle cx={262} cy={174} r={4.5} fill={HUE_INK} />

      {/* manuscript */}
      <path d="M262 166L168 142V68L262 92L356 68V142Z" fill={HUE} {...STROKE} />
      <path d="M262 160L175 138V74L262 96Z" fill={PAPER} {...STROKE} strokeWidth={1.6} />
      <path d="M262 160L349 138V74L262 96Z" fill={PAPER} {...STROKE} strokeWidth={1.6} />
      <path d="M262 156L175 134V70L262 92Z" fill={PAPER} {...STROKE} />
      <path d="M262 156L349 134V70L262 92Z" fill={PAPER} {...STROKE} />
      <Script transform="matrix(1 0.2529 0 1 175 70)" lines={[verseA(14), verseB(31), verseA(48)]} />
      <Script transform="matrix(1 -0.2529 0 1 262 92)" lines={[verseB(14), verseA(31), verseB(48)]} />

      <Lotus x={384} y={212} s={0.52} />
      <Sparkle x={150} y={44} s={8} />
      <Sparkle x={392} y={72} s={6} fill={HUE} />
      <Sparkle x={24} y={132} s={5} fill={HUE} />
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* Research & Statistics                                                       */
/* -------------------------------------------------------------------------- */

/** Research & Statistics — findings on a clipboard: the normal curve, bars and a trend, under the lens; a flask alongside. */
export function ResearchArt({ className }: ArtProps) {
  const id = useId();
  const bars = [
    { x: 226, h: 22, o: 0.45 },
    { x: 248, h: 34, o: 0.62 },
    { x: 270, h: 30, o: 0.8 },
    { x: 292, h: 48, o: 1 },
  ];
  const flask = 'M92 98V132L60 194C56 202 60 208 70 208H134C144 208 148 202 144 194L112 132V98Z';
  return (
    <Frame viewBox="0 0 420 240" className={className}>
      <Defs id={id} />
      <circle cx={272} cy={120} r={98} fill={HUE_SOFT} />
      <Shadow cx={224} cy={218} rx={176} ry={9} />

      {/* flask */}
      <Sprig x={34} y={211} s={0.9} />
      <path d={flask} fill={PAPER} />
      <path d="M76 164L61 194C57.5 202 61 207 70 207H134C143 207 146.5 202 143 194L128 164Z" fill={HUE_MID} />
      <path d="M76 164H128" stroke={LINE} strokeWidth={1.6} strokeLinecap="round" />
      <circle cx={92} cy={185} r={5} fill={WHITE} opacity={0.7} />
      <circle cx={113} cy={191} r={3.5} fill={WHITE} opacity={0.7} />
      <path d={flask} {...STROKE} />
      <rect x={87} y={92} width={30} height={9} rx={4.5} fill={PAPER} {...STROKE} />
      <circle cx={105} cy={76} r={5} fill={PAPER} stroke={HUE} strokeWidth={2} />
      <circle cx={96} cy={60} r={3.5} fill={PAPER} stroke={HUE} strokeWidth={2} />

      {/* clipboard */}
      <rect x={196} y={42} width={148} height={172} rx={14} fill={HUE_MID} {...STROKE} />
      <rect x={208} y={56} width={124} height={146} rx={7} fill={PAPER} {...STROKE} strokeWidth={1.8} />
      <circle cx={270} cy={34} r={9} fill={GOLD} {...STROKE} />
      <rect x={244} y={34} width={52} height={24} rx={7} fill={GOLD} {...STROKE} />
      <circle cx={270} cy={33} r={3.4} fill={PAPER} {...STROKE} strokeWidth={1.6} />

      {/* the normal curve */}
      <path d="M220 116C246 116 250 70 270 70C290 70 294 116 320 116Z" fill={`url(#${id}-brand)`} {...STROKE} />
      <path d="M270 72V116" stroke={WHITE} strokeWidth={1.8} strokeLinecap="round" strokeDasharray="3 4" opacity={0.85} />
      <path d="M245 116v5M270 116v5M295 116v5" {...STROKE} strokeWidth={1.6} />

      {/* bars and trend */}
      {bars.map((bar) => (
        <rect key={bar.x} x={bar.x} y={192 - bar.h} width={15} height={bar.h} rx={4} fill={HUE} opacity={bar.o} />
      ))}
      <path d="M220 192H322" {...STROKE} />
      <path d="M224 166L318 128" {...STROKE} strokeWidth={2.2} strokeDasharray="5 5" />

      {/* magnifying glass */}
      <path d="M352 182L378 208" stroke={LINE} strokeWidth={13} strokeLinecap="round" />
      <path d="M352 182L378 208" stroke={HUE_INK} strokeWidth={9} strokeLinecap="round" />
      <circle cx={332} cy={162} r={27} fill={PAPER} opacity={0.8} />
      <circle cx={332} cy={162} r={27} stroke={LINE} strokeWidth={9} />
      <circle cx={332} cy={162} r={27} stroke={GOLD} strokeWidth={5} />
      <path d="M317 154a17 17 0 0 1 11-9" stroke={HUE} strokeWidth={2.5} strokeLinecap="round" opacity={0.7} />

      <Sparkle x={166} y={40} s={8} />
      <Sparkle x={392} y={94} s={6} fill={HUE} />
      <Sparkle x={30} y={112} s={5} fill={HUE} />
    </Frame>
  );
}

/* -------------------------------------------------------------------------- */
/* General                                                                     */
/* -------------------------------------------------------------------------- */

/** Any other subject — an open book with its ribbon, a pencil, and herbs growing up behind the pages. */
export function GeneralArt({ className }: ArtProps) {
  const id = useId();
  return (
    <Frame viewBox="0 0 420 240" className={className}>
      <Defs id={id} />
      <circle cx={266} cy={116} r={98} fill={HUE_SOFT} />
      <Shadow cx={228} cy={217} rx={172} ry={9} />

      {/* herbs behind the book */}
      <Sprig x={202} y={125} s={1.2} flip />
      <Sprig x={334} y={123} s={1.05} />
      <Leaf x={262} y={106} r={-128} l={30} />
      <Leaf x={270} y={106} r={-52} l={30} />
      <Leaf x={266} y={106} r={-90} l={40} />

      {/* book */}
      <path
        d="M266 110C243 96 212 94 174 102V200C212 192 243 194 266 208C289 194 320 192 358 200V102C320 94 289 96 266 110Z"
        fill={HUE_MID}
        {...STROKE}
      />
      <path d="M266 108C244 94 212 92 180 100V194C212 186 244 188 266 202Z" fill={PAPER} {...STROKE} strokeWidth={1.6} />
      <path d="M266 108C288 94 320 92 352 100V194C320 186 288 188 266 202Z" fill={PAPER} {...STROKE} strokeWidth={1.6} />
      <path d="M266 104C244 90 212 88 182 96V190C212 182 244 184 266 198Z" fill={PAPER} {...STROKE} />
      <path d="M266 104C288 90 320 88 350 96V190C320 182 288 184 266 198Z" fill={PAPER} {...STROKE} />

      {/* left page: a heading and lines */}
      <path d="M196 111C206 108.5 216 108 226 109" stroke={HUE} strokeWidth={5.5} strokeLinecap="round" />
      {[128, 144, 160].map((y) => (
        <path key={y} d={`M196 ${y}C214 ${y - 5} 236 ${y - 3} 252 ${y + 6}`} stroke={LINE} strokeWidth={3.5} strokeLinecap="round" opacity={0.24} />
      ))}
      <path d="M196 176C208 172.5 220 172 230 173.5" stroke={LINE} strokeWidth={3.5} strokeLinecap="round" opacity={0.24} />

      {/* right page: a herb drawn in the margin, and lines */}
      <path d="M312 150V128" {...STROKE} strokeWidth={1.8} />
      <Leaf x={312} y={140} r={-142} l={24} />
      <Leaf x={312} y={134} r={-38} l={24} />
      <Leaf x={312} y={128} r={-90} l={22} />
      {[160, 176].map((y) => (
        <path key={y} d={`M288 ${y + 5}C302 ${y - 2} 320 ${y - 4} 336 ${y}`} stroke={LINE} strokeWidth={3.5} strokeLinecap="round" opacity={0.24} />
      ))}

      {/* ribbon */}
      <path d="M270 102h12v120l-6-7-6 7Z" fill={`url(#${id}-brand)`} {...STROKE} strokeWidth={1.6} />

      {/* pencil */}
      <g transform="translate(54 205) rotate(-36)">
        <rect x={20} y={-6.5} width={78} height={13} fill={HUE_MID} {...STROKE} />
        <path d="M22 -2.2h74" stroke={LINE} strokeWidth={1.4} opacity={0.35} />
        <path d="M108 -6.5h8a5 5 0 0 1 5 5v3a5 5 0 0 1-5 5h-8Z" fill={BLUSH} {...STROKE} />
        <rect x={98} y={-6.5} width={10} height={13} fill={LILAC} {...STROKE} />
        <path d="M20 -6.5L0 0l20 6.5Z" fill={PEACH} {...STROKE} />
        <path d="M7.5 -2.4L0 0l7.5 2.4Z" fill={LINE} stroke={LINE} strokeWidth={1.4} strokeLinejoin="round" />
      </g>

      <Lotus x={388} y={213} s={0.5} />
      <Sparkle x={126} y={58} s={8} />
      <Sparkle x={398} y={92} s={6} fill={HUE} />
      <Sparkle x={30} y={140} s={5} fill={HUE} />
    </Frame>
  );
}

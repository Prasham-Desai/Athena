import { SUBJECT_COLORS } from '@/lib/utils';

/** Page gutters and measure: the same as the app shell, so the header pill lines up with the page. */
export const SHELL = 'mx-auto w-full max-w-[87.5rem] px-4 sm:px-6 lg:px-9';

/**
 * Space above a section. The space is padding (so sections meet without gaps
 * and the header can tell which one is being read); the negative scroll margin
 * makes an anchor link land on the section's heading instead of that padding.
 */
export const SECTION = 'outline-none pt-24 -scroll-mt-24 sm:pt-32 sm:-scroll-mt-32';

/** The whole card is one link: the link's hit area is stretched over its (positioned) card. */
export const STRETCHED_LINK =
  'outline-none after:absolute after:inset-0 after:rounded-[var(--radius-3xl)] focus-visible:after:[outline:2px_solid_var(--rose-ink)] focus-visible:after:[outline-offset:3px]';

/** Sections of this page, in order. `label` is the short name used in the header. */
export const SECTION_LINKS = [
  { id: 'features', label: "What's inside", title: "What's inside" },
  { id: 'subjects', label: 'Subjects', title: 'Every subject' },
  { id: 'day', label: 'A day', title: 'A day with Athena' },
  { id: 'comforts', label: 'Comforts', title: 'Small comforts' },
] as const;

/** The sections of the app itself. */
export const APP_LINKS = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/subjects', label: 'Subjects' },
  { href: '/planner', label: 'Daily Planner' },
  { href: '/revisions', label: 'Revisions' },
  { href: '/deadlines', label: 'Deadlines' },
  { href: '/exams', label: 'Exams' },
  { href: '/analytics', label: 'Analytics' },
] as const;

export interface LandingSubject {
  /** The syllabus name; it also picks the subject's glyph and banner. */
  name: string;
  /** What the subject covers, in plain English. */
  gloss: string;
  color: string;
}

const [rose, mulberry, iris, periwinkle, lake, teal, sage, olive, gold, persimmon, coral, dusk] = SUBJECT_COLORS;

/** Twelve subjects of the syllabus for the gallery, one per colour of the subject palette. */
export const GALLERY_SUBJECTS: LandingSubject[] = [
  { name: 'Charak Samhita', gloss: 'The classical text', color: gold },
  { name: 'Kayachikitsa', gloss: 'Internal medicine', color: rose },
  { name: 'Shalya Tantra', gloss: 'Surgery', color: lake },
  { name: 'Dravyaguna', gloss: 'Medicinal plants', color: sage },
  { name: 'Panchakarma', gloss: 'Purification therapies', color: teal },
  { name: 'Prasuti Tantra', gloss: 'Obstetrics', color: mulberry },
  { name: 'Kaumarabhritya', gloss: 'Paediatrics', color: persimmon },
  { name: 'Rasashastra', gloss: 'Pharmaceutics', color: iris },
  { name: 'Shalakya Tantra', gloss: 'Eye, ear, nose and throat', color: periwinkle },
  { name: 'Agad Tantra', gloss: 'Toxicology', color: olive },
  { name: 'Swasthavritta', gloss: 'Preventive medicine and yoga', color: coral },
  { name: 'Rachana Sharira', gloss: 'Anatomy', color: dusk },
];

/** Every subject name the ribbon carries: the gallery's twelve and the rest of the syllabus. */
export const RIBBON_SUBJECTS: Pick<LandingSubject, 'name' | 'color'>[] = [
  ...GALLERY_SUBJECTS.slice(0, 4),
  { name: 'Roga Nidan', color: iris },
  ...GALLERY_SUBJECTS.slice(4, 7),
  { name: 'Kriya Sharira', color: rose },
  ...GALLERY_SUBJECTS.slice(7, 10),
  { name: 'Padartha Vijnanam', color: gold },
  { name: 'Sanskrit', color: lake },
  ...GALLERY_SUBJECTS.slice(10),
  { name: 'Research Methodology', color: teal },
];

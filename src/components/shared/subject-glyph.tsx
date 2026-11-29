'use client';

import { createElement } from 'react';
import {
  Atom, Baby, BookOpen, Bone, Brain, Calculator, ChartLine, Code, Compass, Drop, Ear,
  FirstAidKit, FlaskConical, FlowerLotus, GenderFemale, Globe, GraduationCap, Heartbeat,
  Languages, Lightbulb, Microscope, Music, Palette, PenTool, PersonSimpleTaiChi, Pill,
  Plant, Scale, Scroll, Siren, Skull, Stethoscope,
  type IconType, type IconWeight,
} from '@/components/ui/icons';
import { subjectStyle } from '@/lib/subject-display';
import { cn } from '@/lib/utils';

/** Icon names stored with each subject. */
const STORED_ICONS: Record<string, IconType> = {
  BookOpen, Calculator, Atom, Globe, Code, Palette, Music, FlaskConical,
  Scale, Languages, Brain, Lightbulb, GraduationCap, Microscope, Compass, PenTool,
};

/**
 * The syllabus subjects have well-known names; each gets a glyph that says what
 * it is about. Matched on the subject name, most specific first.
 */
const NAME_ICONS: [RegExp, IconType][] = [
  [/samhita|charak|sushrut|ashtang/i, Scroll],                 // classical texts
  [/kaya\s*chikitsa|kayachikitsa/i, Stethoscope],              // internal medicine
  [/shalya/i, FirstAidKit],                                    // surgery
  [/shalakya/i, Ear],                                          // ENT, ophthalmology
  [/prasuti|stree/i, GenderFemale],                            // obstetrics, gynaecology
  [/kaumar|bala\s*roga/i, Baby],                               // paediatrics
  [/panchakarma|upakarma/i, Drop],                             // detox therapies
  [/atyaik|emergency/i, Siren],                                // emergency medicine
  [/agad|visha|toxic/i, Skull],                                // toxicology
  [/dravya/i, Plant],                                          // pharmacology of herbs
  [/rasa\s*shastra|rasashastra|bhaishajya/i, Pill],            // pharmaceutics
  [/roga\s*nidan|vikriti|patholog/i, Microscope],              // pathology, diagnosis
  [/swastha|yoga/i, PersonSimpleTaiChi],                       // preventive medicine, yoga
  [/rachana|anatomy/i, Bone],                                  // anatomy
  [/kriya|physiolog/i, Heartbeat],                             // physiology
  [/padartha|darshan|philosoph/i, FlowerLotus],                // fundamental principles
  [/sanskrit|language/i, Languages],
  [/research|statistic/i, ChartLine],
];

/** Resolves a subject to its glyph: by name when recognised, else the stored icon. */
export function getSubjectIcon(iconName: string | null | undefined, subjectName?: string | null): IconType {
  if (subjectName) {
    const match = NAME_ICONS.find(([pattern]) => pattern.test(subjectName));
    if (match) return match[1];
  }
  return (iconName && STORED_ICONS[iconName]) || BookOpen;
}

interface SubjectGlyphProps {
  /** Stored icon name, e.g. "Microscope". */
  name: string | null | undefined;
  /** Subject name; when recognised it picks a more specific glyph. */
  subjectName?: string | null;
  className?: string;
  weight?: IconWeight;
}

/** The bare subject icon, in the current text colour. */
export function SubjectGlyph({ name, subjectName, className, weight = 'regular' }: SubjectGlyphProps) {
  return createElement(getSubjectIcon(name, subjectName), {
    className: cn('h-4 w-4 shrink-0', className),
    weight,
    'aria-hidden': true,
  });
}

interface SubjectSealProps {
  icon: string | null | undefined;
  color: string | null | undefined;
  /** Subject name, used to pick a matching glyph. */
  name?: string | null;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SEAL_SIZES = {
  sm: { box: 'h-9 w-9 rounded-xl', icon: 'h-[1.05rem] w-[1.05rem]' },
  md: { box: 'h-12 w-12 rounded-2xl', icon: 'h-[1.4rem] w-[1.4rem]' },
  lg: { box: 'h-16 w-16 rounded-2xl', icon: 'h-8 w-8' },
};

/**
 * A subject's badge: its glyph on a soft tint of its colour. Rotates a touch
 * when its row or card (a `group`) is hovered.
 */
export function SubjectSeal({ icon, color, name, size = 'md', className }: SubjectSealProps) {
  const dims = SEAL_SIZES[size];
  return (
    <span
      style={subjectStyle(color)}
      aria-hidden="true"
      className={cn(
        'flex shrink-0 items-center justify-center bg-subject-soft text-subject-ink transition-transform duration-500 ease-out group-hover:-rotate-6 group-hover:scale-105',
        dims.box,
        className,
      )}
    >
      <SubjectGlyph name={icon} subjectName={name} className={dims.icon} />
    </span>
  );
}

'use client';

import { createElement, type ComponentType } from 'react';
import type { ArtProps } from '@/components/brand/art';
import { subjectStyle } from '@/lib/subject-display';
import { cn } from '@/lib/utils';
import { KaumarArt, KayachikitsaArt, PrasutiArt, SamhitaArt, ShalakyaArt, ShalyaArt } from './set-a';
import { AgadArt, AtyaikArt, DravyagunaArt, PanchakarmaArt, RasashastraArt, RogaNidanArt } from './set-b';
import { GeneralArt, KriyaArt, PadarthaArt, RachanaArt, ResearchArt, SanskritArt, SwasthavrittaArt } from './set-c';

type Art = ComponentType<ArtProps>;

/**
 * Each syllabus subject has its own banner illustration, matched on the
 * subject's name (most specific first). The patterns mirror the glyphs in
 * `shared/subject-glyph.tsx`, so a subject's icon and banner always agree.
 */
const NAME_ART: [RegExp, Art][] = [
  [/samhita|charak|sushrut|ashtang/i, SamhitaArt],              // classical texts
  [/kaya\s*chikitsa|kayachikitsa/i, KayachikitsaArt],           // internal medicine
  [/shalya/i, ShalyaArt],                                       // surgery
  [/shalakya/i, ShalakyaArt],                                   // eye, ear, nose, throat
  [/prasuti|stree/i, PrasutiArt],                               // obstetrics, gynaecology
  [/kaumar|bala\s*roga/i, KaumarArt],                           // paediatrics
  [/panchakarma|upakarma/i, PanchakarmaArt],                    // detox therapies
  [/atyaik|emergency/i, AtyaikArt],                             // emergency medicine
  [/agad|visha|toxic/i, AgadArt],                               // toxicology
  [/dravya/i, DravyagunaArt],                                   // pharmacology of herbs
  [/rasa\s*shastra|rasashastra|bhaishajya/i, RasashastraArt],   // pharmaceutics
  [/roga\s*nidan|vikriti|patholog/i, RogaNidanArt],             // pathology, diagnosis
  [/swastha|yoga/i, SwasthavrittaArt],                          // preventive medicine, yoga
  [/rachana|anatomy/i, RachanaArt],                             // anatomy
  [/kriya|physiolog/i, KriyaArt],                               // physiology
  [/padartha|darshan|philosoph/i, PadarthaArt],                 // fundamental principles
  [/sanskrit|language/i, SanskritArt],
  [/research|statistic/i, ResearchArt],
];

export function getSubjectArt(subjectName?: string | null): Art {
  if (subjectName) {
    const match = NAME_ART.find(([pattern]) => pattern.test(subjectName));
    if (match) return match[1];
  }
  return GeneralArt;
}

interface SubjectBannerProps {
  /** Subject name; picks the illustration. */
  name?: string | null;
  /** The subject's stored colour; tints the illustration. */
  color?: string | null;
  /** Size and position the banner here (it is a block that fills its width, 7:4). */
  className?: string;
}

/**
 * A subject's banner illustration, tinted with the subject's own colour.
 * Decorative: always paired with the subject's name as text.
 */
export function SubjectBanner({ name, color, className }: SubjectBannerProps) {
  return (
    <span aria-hidden="true" style={subjectStyle(color)} className={cn('subject-art block aspect-[7/4]', className)}>
      {createElement(getSubjectArt(name))}
    </span>
  );
}

import type { Chapter, Subject } from '@/types';

/**
 * Theory exam marks for the third-year subjects, from Table 6F of each NCISM syllabus. Same
 * figures as `third_year_weightage.csv`. The syllabus gives marks to a chapter or to a group
 * of chapters, as the most that group can carry, and never splits a group's marks further.
 *
 * One line per paper. `22 = 3MLS 4MS 5MLS` reads: chapters 3 to 5 share 22 marks, and chapter 4
 * is asked as MCQ and SAQ but not LAQ. Emergency Medicine has no theory exam, so it isn't here.
 */
const THEORY_MARKS: Record<string, string[]> = {
  // Kaumarabhritya
  'AyUG-KB': [
    '1 = 1M | 7 = 2MS | 11 = 3MLS | 11 = 4MLS 5MLS | 7 = 6MS 7MS | 5 = 8MS | 8 = 9MS | 10 = 10MLS 11MLS | 10 = 12MLS 13MLS | 5 = 14MS 15MS | 13 = 16MLS 17MLS 18MLS | 12 = 19MLS 20MLS 21M 22M',
  ],
  // Kayachikitsa including Manasa Roga, Rasayana and Vajikarana
  'AyUG-KC': [
    '3 = 1M | 7 = 2MS | 22 = 3MLS 4MS 5MLS | 18 = 6MLS | 24 = 7MLS | 5 = 8MS | 16 = 9MLS | 5 = 10MS',
    '24 = 11MLS | 14 = 12MLS | 24 = 13MLS | 10 = 14MLS | 12 = 15MLS | 16 = 16MLS',
    '16 = 17MLS | 10 = 18MLS | 10 = 19MLS | 8 = 20MS | 8 = 21MS | 8 = 22MS | 12 = 23MLS | 20 = 24MLS | 8 = 25MS',
  ],
  // Panchakarma & Upakarma
  'AyUG-PK': [
    '8 = 1MS | 12 = 2MLS | 12 = 3MLS | 10 = 4MLS | 5 = 5S | 10 = 6MLS | 10 = 7MLS | 18 = 8MLS | 10 = 9MLS | 5 = 10S',
  ],
  // Prasuti Tantra evam Stree Roga
  'AyUG-PS': [
    '30 = 1MLS 2MLS 3MLS 4MLS | 40 = 5MLS 6MLS 7MLS | 30 = 8MLS 9MLS 10MLS 11MS',
    '30 = 12MLS 13MS 14S 15MLS 16MLS | 40 = 17MLS 18MLS 19MS 20MLS | 30 = 21MLS 22MS 23MLS 24MLS 25MLS 26MS 27MS 28S',
  ],
  // Research Methodology and Medical-statistics
  'AyUG-RM': [
    '30 = 1S 2S 3MLS 4MS 5ML 6ML 7MS 8MS 9M 10M | 20 = 11M 12M 13M 14MLS 15L 16L 17S 18M 19MS 20M 21M',
  ],
  // Samhita Adhyayan-3
  'AyUG-SA3': [
    '40 = 1MLS 2MS 3MLS 4MS 5MS 6MLS 7MLS 8MS 9MLS 10MLS 11MS 12MS 13MLS 14MS 15MLS 16MLS 17 | 30 = 18MLS 19MLS 20MS 21MS 22MS 23MS 24MS 25MS 26MS 27MS 28MS 29MLS 30MLS 31MS | 10 = 32MS 33MS 34MS 35M 36MS 37 | 20 = 38MLS 39MS 40MS 41MS 42MLS 43MLS 44MLS 45MS 46MS 47MS 48M 49MLS 50',
  ],
  // Shalakya Tantra
  'AyUG-SL': [
    '30 = 1MS 2MLS 3S 4M 5MLS 6MS 7MS | 34 = 8MS 9M 10MS 11MS 12MS 13MLS 14MS 15MS 16MS 17MLS 18MLS 19MS 20S | 18 = 21MLS 22MS 23MLS | 18 = 24MLS 25MS 26MLS 27MS 28M 29MS',
    '10 = 30MS 31MLS | 25 = 32MS 33MLS 34MS 35MLS 36MS | 10 = 37MS 38MS 39MS | 10 = 40MS 41MS 42MLS | 5 = 43MS 44MS 45MS 46MS | 10 = 47MLS 48MS 49MS 50MLS 51M | 10 = 52MS 53MS 54MS | 10 = 55MS 56MLS 57MLS 58MS | 10 = 59MS 60MS 61MLS 62MLS 63MS',
  ],
  // Shalya Tantra
  'AyUG-ST': [
    '15 = 1MLS 2MLS 3MS 4MS 5MLS 6MLS 7MLS | 5 = 8MS | 15 = 9MLS 10MLS 11MLS | 6 = 12MS 13MS | 5 = 14M 15M | 4 = 16M 17M | 5 = 18MS | 10 = 19MLS | 10 = 20MLS | 3 = 21M | 5 = 22MS | 10 = 23MLS 24MLS | 5 = 25M | 2 = 26M',
    '10 = 27MLS | 5 = 28MS | 6 = 29MS 30M | 5 = 31M | 3 = 32M | 2 = 33M | 2 = 34M 35M | 5 = 36MS | 12 = 37MLS 38MLS 39MLS 40MLS 41M | 15 = 42MLS 43MLS | 5 = 44MS 45MS | 15 = 46MLS 47MLS 48MLS 49MLS 50MLS | 15 = 51MLS 52MLS 53MLS 54MLS',
  ],
};

export interface ChapterWeightage {
  /** Marks shared by every chapter in the group. */
  marks: number;
  /** Syllabus numbers of the chapters that share the marks. */
  chapters: number[];
  mcq: boolean;
  laq: boolean;
  saq: boolean;
}

function parseSubject(papers: string[]): Map<number, ChapterWeightage> {
  const byChapter = new Map<number, ChapterWeightage>();
  for (const group of papers.flatMap((paper) => paper.split(' | '))) {
    const [marks, list] = group.split(' = ');
    const entries = list.split(' ').map((entry) => ({ number: parseInt(entry, 10), types: entry }));
    const chapters = entries.map((entry) => entry.number);
    for (const { number, types } of entries) {
      byChapter.set(number, {
        marks: Number(marks),
        chapters,
        mcq: types.includes('M'),
        laq: types.includes('L'),
        saq: types.includes('S'),
      });
    }
  }
  return byChapter;
}

const WEIGHTAGE = new Map(Object.entries(THEORY_MARKS).map(([code, papers]) => [code, parseSubject(papers)]));

/** Marks and question types for a chapter, or null where the syllabus gives none. */
export function getChapterWeightage(subject: Pick<Subject, 'details'>, chapter: Pick<Chapter, 'name'>): ChapterWeightage | null {
  const bySubject = WEIGHTAGE.get(subject.details?.['Subject Code']?.trim() ?? '');
  // Third-year chapters are named "Chapter 12: …" with their syllabus number.
  const number = /^\s*chapter\s+(\d+)\b/i.exec(chapter.name)?.[1];
  return (number && bySubject?.get(Number(number))) || null;
}

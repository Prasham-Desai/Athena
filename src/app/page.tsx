import type { Metadata } from 'next';
import { LandingPage } from '@/components/landing/landing-page';

const TITLE = 'Athena — Wisdom in every session';
const DESCRIPTION =
  'Athena is a private study tracker built around the BAMS (Ayurveda) syllabus: subjects, chapters and topics, a daily planner with a focus timer, counted revisions, annotated notes, exams and analytics.';

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  openGraph: { title: TITLE, description: DESCRIPTION, type: 'website' },
};

/** The public landing page: the first thing anyone sees at the site root. */
export default function Page() {
  return <LandingPage />;
}

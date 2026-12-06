import { redirect } from 'next/navigation';
import { FEATURE_FLAGS } from '@/lib/feature-flags';

/** Notes is switched off (see lib/feature-flags.ts): the page is never shown. */
export default function NotesLayout({ children }: { children: React.ReactNode }) {
  if (!FEATURE_FLAGS.notes) redirect('/dashboard');
  return children;
}

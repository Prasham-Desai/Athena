import type { PageLoaderName } from '@/components/ui/loading';
import type { VisitDevice } from '@/types/insights';

/** The pages whose visits are counted. A visit stores one of these names, never the address. */
export const VISIT_PAGES: Record<PageLoaderName, string> = {
  dashboard: 'Dashboard',
  subjects: 'Subjects',
  subject: 'Inside a subject',
  planner: 'Daily Planner',
  notes: 'Notes',
  revisions: 'Revisions',
  revision: 'Revising a subject',
  deadlines: 'Deadlines',
  exams: 'Exams',
  analytics: 'Analytics',
  settings: 'Settings',
  stories: 'Stories',
  anatomy: 'Anatomy',
};

export const VISIT_DEVICES: Record<VisitDevice, string> = {
  phone: 'Phone',
  tablet: 'Tablet',
  computer: 'Computer',
};

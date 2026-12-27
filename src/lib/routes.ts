/** Sent on `window` when a navigation starts, with the new path as its detail. */
export const ROUTE_START_EVENT = 'athena:route-start';

export const subjectListHref = () => '/subjects';

export const subjectDetailHref = (subjectId: string) => `/subjects/${encodeURIComponent(subjectId)}`;

export const revisionSubjectHref = (subjectId: string) => `/revisions/${encodeURIComponent(subjectId)}`;

export function subjectNotesHref(subjectId: string, yearId?: string) {
  const params = new URLSearchParams({ subjectId });
  if (yearId) params.set('yearId', yearId);
  return `/notes?${params.toString()}`;
}

/** The planner's task list with every unfinished task in it, whatever filters were last chosen there. */
export const plannerTasksHref = () => '/planner?tasks=all#tasks';

export const plannerDateHref = (date: string) => `/planner?date=${encodeURIComponent(date)}`;

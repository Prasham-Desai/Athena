import { ROUTE_START_EVENT } from '@/lib/routes';

/** Next calls this as soon as a navigation starts; the app shell listens (see route-loader.tsx). */
export function onRouterTransitionStart(url: string) {
  const { pathname } = new URL(url, window.location.href);
  window.dispatchEvent(new CustomEvent(ROUTE_START_EVENT, { detail: pathname }));
}

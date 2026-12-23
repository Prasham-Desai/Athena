/**
 * Whether a page's loading screen is up. It already shows the page's banner, so the real
 * banner checks this and takes over in place instead of making its entrance a second time.
 */
let showing = 0;

export const isLoaderShowing = () => showing > 0;

export function announceLoader() {
  showing += 1;
  return () => {
    showing -= 1;
  };
}

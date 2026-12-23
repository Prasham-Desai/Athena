/**
 * Carries a subject's illustration and seal from its card to its page, and back.
 *
 * When a navigation starts, `liftSharedElements` puts a copy of each one on top of the page,
 * exactly where it is. When the same element mounts on the next page, the copy flies to its
 * new place and hands over. Elements register through `<SharedElement>`.
 */
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
const FLIGHT_MS = 620;
/** A copy with nowhere to land (the next page never showed it) fades out after this. */
const STRANDED_MS = 2500;

interface Copy {
  element: HTMLElement;
  from: DOMRect;
  timer: ReturnType<typeof setTimeout>;
  landing: boolean;
}

const mounted = new Map<string, Set<HTMLElement>>();
const copies = new Map<string, Copy>();

function remove(name: string, fadeMs: number) {
  const copy = copies.get(name);
  if (!copy) return;
  copies.delete(name);
  clearTimeout(copy.timer);
  for (const element of mounted.get(name) ?? []) element.style.opacity = '';
  copy.element
    .animate([{ opacity: 1 }, { opacity: 0 }], { duration: fadeMs, fill: 'forwards' })
    .finished.catch(() => undefined)
    .then(() => copy.element.remove());
}

/** Where an element will rest, leaving out any entrance its page is still playing. */
function restingPlace(element: HTMLElement) {
  let left = 0;
  let top = 0;
  let node: HTMLElement | null = element;
  let isFixed = false;
  while (node) {
    left += node.offsetLeft;
    top += node.offsetTop;
    if (node !== element) {
      left += node.clientLeft;
      top += node.clientTop;
    }
    isFixed = getComputedStyle(node).position === 'fixed';
    node = node.offsetParent as HTMLElement | null;
  }
  return { left: left - (isFixed ? 0 : window.scrollX), top: top - (isFixed ? 0 : window.scrollY), width: element.offsetWidth };
}

function land(name: string, element: HTMLElement) {
  const copy = copies.get(name);
  if (!copy || copy.landing || !element.isConnected) return;
  copy.landing = true;
  clearTimeout(copy.timer);

  const to = restingPlace(element);
  // Not shown on this page at this width, or off screen.
  if (to.width === 0 || to.top > window.innerHeight || to.top < -copy.from.height) {
    remove(name, 160);
    return;
  }
  const { from } = copy;
  const flight = copy.element.animate(
    [
      { transform: 'none' },
      { transform: `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${to.width / from.width})` },
    ],
    { duration: FLIGHT_MS, easing: EASE, fill: 'forwards' },
  );
  // The copy is fixed to the screen, so it hands over early if the page scrolls under it.
  const finish = () => flight.finish();
  window.addEventListener('wheel', finish, { passive: true, once: true });
  window.addEventListener('touchmove', finish, { passive: true, once: true });
  flight.finished.catch(() => undefined).then(() => {
    window.removeEventListener('wheel', finish);
    window.removeEventListener('touchmove', finish);
    remove(name, 140);
  });
}

export function registerSharedElement(name: string, element: HTMLElement) {
  const elements = mounted.get(name) ?? new Set();
  mounted.set(name, elements.add(element));

  let frame = 0;
  if (copies.has(name)) {
    // Not `visibility`: the copy draws with gradients and clips that live in the original
    element.style.opacity = '0';
    // Two frames: the new page has been laid out and scrolled into place by then.
    frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => land(name, element));
    });
  }
  return () => {
    cancelAnimationFrame(frame);
    elements.delete(element);
    if (elements.size === 0) mounted.delete(name);
  };
}

/** Lifts everything registered for this id off the page that is about to go. */
export function liftSharedElements(id: string) {
  for (const name of [...copies.keys()]) remove(name, 0);
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  for (const [name, elements] of mounted) {
    if (!name.endsWith(`:${id}`)) continue;
    const source = [...elements].find((element) => {
      const box = element.getBoundingClientRect();
      return box.width > 0 && box.bottom > 0 && box.top < window.innerHeight;
    });
    if (!source) continue;

    const from = source.getBoundingClientRect();
    const element = source.cloneNode(true) as HTMLElement;
    element.setAttribute('aria-hidden', 'true');
    element.setAttribute('data-shared-copy', '');
    Object.assign(element.style, {
      position: 'fixed', left: `${from.left}px`, top: `${from.top}px`, right: 'auto', bottom: 'auto',
      width: `${from.width}px`, height: `${from.height}px`, maxWidth: 'none', margin: '0', zIndex: '35',
      translate: 'none', transition: 'none', animation: 'none', transformOrigin: '0 0', pointerEvents: 'none',
    });
    document.body.appendChild(element);
    source.style.opacity = '0';
    copies.set(name, { element, from, landing: false, timer: setTimeout(() => remove(name, 200), STRANDED_MS) });
  }
}

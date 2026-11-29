import { Lock, Monitor, Sun, Type, type IconType } from '@/components/ui/icons';
import { Reveal } from '@/components/ui/reveal';
import { cn, type Tone } from '@/lib/utils';
import { SECTION, SHELL } from './content';

const FACTS: { icon: IconType; tone: Tone; title: string; body: string }[] = [
  {
    icon: Sun,
    tone: 'gold',
    title: 'Light and dark',
    body: 'A blush morning or a plum evening. Both themes are drawn with the same care.',
  },
  {
    icon: Type,
    tone: 'iris',
    title: 'Text at your size',
    body: 'Four text sizes, from small to extra large. Pick one in Settings and every page follows.',
  },
  {
    icon: Monitor,
    tone: 'sage',
    title: 'Phone, tablet, laptop',
    body: 'One layout that fits each screen, and it installs to open like an app.',
  },
  {
    icon: Lock,
    tone: 'rose',
    title: 'Behind a lock',
    body: 'A private space. One password opens it, and you can lock it again at any time.',
  },
];

/** Made for long study years: four plain facts about living with the app. */
export function Comforts() {
  return (
    <section id="comforts" tabIndex={-1} aria-labelledby="comforts-title" className={SECTION}>
      <div className={SHELL}>
        <Reveal className="card overflow-hidden p-6 sm:p-9 lg:p-12">
          {/* a wash of brand light from one corner */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[radial-gradient(55%_110%_at_100%_0%,color-mix(in_srgb,var(--rose)_13%,transparent),transparent_70%)]"
          />

          <div className="relative grid items-end gap-x-12 gap-y-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)]">
            <div className="min-w-0">
              <p className="eyebrow text-gold-ink">Small comforts</p>
              <h2 id="comforts-title" className="display mt-3 text-title text-ink">
                Made for <span className="display-italic text-brand inline-block">long study years.</span>
              </h2>
            </div>
            <p className="max-w-xl text-lg text-ink-soft">
              A syllabus this size takes years. The app should be easy to live with for all of them.
            </p>
          </div>

          <ul className="relative mt-9 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:mt-12 xl:grid-cols-4 xl:gap-x-0">
            {FACTS.map(({ icon: Icon, tone, title, body }) => (
              <li
                key={title}
                className={cn(
                  'group flex min-w-0 gap-4 xl:block xl:border-l xl:border-line xl:px-7 xl:first:border-l-0 xl:first:pl-0 xl:last:pr-0',
                  `tone-${tone}`,
                )}
              >
                <span className="orb" aria-hidden="true">
                  <Icon weight="duotone" />
                </span>
                <div className="min-w-0 xl:mt-5">
                  <h3 className="display text-xl text-ink">{title}</h3>
                  <p className="mt-1.5 text-base text-ink-soft">{body}</p>
                </div>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}

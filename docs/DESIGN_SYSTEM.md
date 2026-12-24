# Athena design system — "Rosé"

Athena is a personal study tracker for a medical (Ayurveda, BAMS) student:
a large syllabus (subjects → papers → chapters → topics → sub-topics), a daily
planner with a focus timer, spaced revisions, annotated notes, exams, analytics.

**The look.** Light and elegant. A blush page washed with soft light; white
cards on deep, soft, plum-tinted shadows; a serif (Playfair Display) for what
you read first and a soft sans (DM Sans) for everything you use; one
plum → rose → coral gradient as the accent; pastel pills for status; gentle
motion everywhere. The dark theme is the same language as a plum evening.

**Look at these before writing anything — match them:**
- `src/app/globals.css` — every token and component class.
- `src/components/layout/app-shell.tsx`, `src/components/ui/*`,
  `src/components/shared/{page-header,empty-state,stat-card,progress-ring}.tsx`.

The owner's hard requirements: **readable text, no overlaps, no horizontal
overflow at any width, perfectly responsive, and no functionality broken.**

---

## 1. Principles

1. **Cards on light.** Content lives in `.card`s with generous padding
   (`p-5 sm:p-7`). Inside a card, separate items with hairlines (`.ledger`) —
   do not nest bordered boxes inside boxes.
2. **One accent.** The brand gradient (`btn-primary`, `bg-brand`, `text-brand`,
   meters, rings) marks the main action and progress. Status uses the four
   tones only: `sage` done / on track · `gold` revision, streak, caution ·
   `berry` urgent, overdue, recording · `iris` in progress, information.
3. **Serif for what you read first.** Page titles, card titles and large
   numbers are `display` / `figure`. Everything interactive is the sans.
4. **Soft, never flat.** Depth comes from the card shadow, not from borders.
   Pills for controls. No hard outlines, no dotted patterns, no neon.
5. **One jewel per page.** `.card-jewel` (dark plum gradient, white text) is
   for the single most alive thing on a page (the running timer, a recorder,
   a countdown). Never more than one or two per page.
6. **Truthful.** Keep the existing copy, terminology, features and data.

## 2. Tokens (Tailwind utilities)

| Utility root | Meaning |
| --- | --- |
| `paper` | page background (rarely needed: the shell paints it) |
| `surface` / `surface-solid` | card fill (translucent) / solid fill for inputs, menus, sticky bars |
| `well` | quiet tinted fill: tracks, hover, selected rows, inset groups |
| `ink` · `ink-soft` · `ink-faint` | primary text · secondary text · placeholder/disabled only |
| `line` · `line-strong` | hairline · emphasised border |
| `plum` · `rose` · `coral` | the brand colours (solid). `rose-ink` = brand as text, `rose-soft` = tint |
| `sage` · `gold` · `berry` · `iris` | status colours. Each has `-ink` (text) and `-soft` (tint): `bg-sage-soft text-sage-ink` |
| `danger` / `on-danger` | destructive buttons |
| `tone`, `tone-ink`, `tone-soft` | the tone set by a `tone-*` class on the element or an ancestor (`.orb` and `.meter-fill-tone` inherit it; a `.tag` needs its own `tag-*` class) |
| `subject`, `subject-ink`, `subject-soft` | a subject's own colour, see §6 |

Gradient helpers: `bg-brand` (gradient fill + white text), `text-brand`
(gradient text — large display text only). Two gradients exist on purpose:
`--grad-brand` (plum → rose → peach-coral) is decorative — meters, the tab
rule, gradient text, the logo tile; `--grad-action` is the same family with a
deeper coral end and is what `btn-primary`, `bg-brand` and the active nav pill
use, so white labels keep their contrast along the whole surface. Never put
text on `--grad-brand`.

Opacity modifiers work (`bg-rose/10`, `border-berry/40`). Both themes are
driven by the same utilities.

**Banned in class names:** Tailwind palette colours (`indigo-500`, `purple-*`,
`emerald-*`, `red-*`, `amber-*`, `blue-*`, `gray-*`, `slate-*`, `white`,
`black` …), `hsl(var(--…))` arbitrary values, `dark:` colour overrides,
hard-coded hexes, `bg-gradient-*` / `from-*` / `to-*` (use `bg-brand`),
`backdrop-blur*` on content, coloured shadows (`shadow-indigo-500/25`).
Exception: inside `.card-jewel` use `text-white`, `text-white/80`,
`bg-white/15`, `border-white/30`, and the `btn-white` / `btn-glass` buttons.

### Type
| Class | Use |
| --- | --- |
| `display` | serif role: `display text-title` (page title, via `PageHeader`), `display text-2xl` (card / section title), `display text-xl` / `text-lg` (row titles) |
| `display-italic` | the italic second voice — one emphasised phrase |
| `figure` | large serif numbers: `figure text-3xl` |
| `eyebrow` | small caps label above titles and groups (add `text-gold-ink` for the gold eyebrow) |
| `num` | tabular numerals for counts, durations, dates, percentages |
| `text-2xs` | 0.72rem — smallest size allowed, labels and pills only |
| `text-xs` / `text-sm` / `text-base` / `text-lg` | body scale. Body copy is `text-sm` or `text-base` |

Readability rules: no arbitrary pixel sizes (`text-[10px]`, `text-[11px]`) —
the floor is `text-2xs`, and body text is never below `text-sm`. Secondary
text is `text-ink-soft` (never lower-contrast). No bold on the serif (it is
600). Sans emphasis is `font-semibold` / `font-bold`. Uppercase only through
`eyebrow`. Long syllabus names must wrap: add `wrap-anywhere`, never truncate
a title that carries meaning (truncate only single-line metadata, with
`min-w-0` on the flex parent).

### Shape, depth, space
- Radius: pills (`rounded-full`) for buttons, tags, search, segmented
  controls; `rounded-2xl` for inputs and inner tiles; cards use `.card`
  (28px). Do not add your own borders/shadows to cards.
- Layering: `z-[var(--z-sticky)]` 20 · `--z-navigation` 40 · `--z-popover` 50 ·
  `--z-modal` 70 · `--z-toast` 100. No ad-hoc `z-[9999]`.
- The header is sticky and a floating dock sits at the bottom below 1280px.
  The header slides out of view while the page scrolls down and returns as
  soon as it scrolls up (the shell sets `data-header="hidden"` on `<html>`).
  Its height never changes. Sticky toolbars use the `top-header` utility (not
  `top-0`) so they follow it. Anything fixed to the bottom
  (players, undo bars, floating actions) uses `above-bottom-nav` instead of
  `bottom-*`.
- Routes: `/` is the public landing page (its own header and footer, in
  `src/components/landing/`), `/login` is the lock screen (one screen, never
  scrolled), and the app itself starts at `/dashboard`.
- Notifications (`Toaster`) are small notes that size to their message: a pill
  for one line, a soft rounded note when the text wraps, at most three at once.
  Fire them with the `add-toast` window event; never build a second toast.
- Scale: every size is rem based. The root is 16px on tablet and desktop and
  15.5px on phones at the default "medium" text size; Settings moves it a step
  either way. The saved size is applied before first paint
  (`src/lib/font-size.ts`), so pages never resize after loading. Entrances are
  opacity plus a short translate — never scale a page or a card in on load.

## 3. Component classes

```html
<!-- Buttons: `btn` + one variant (+ size). All are pills. -->
<button class="btn btn-primary">Save</button>           <!-- the main action: brand gradient -->
<button class="btn btn-ink">Active</button>             <!-- selected state / strong secondary -->
<button class="btn btn-outline">Cancel</button>         <!-- secondary: white pill -->
<button class="btn btn-ghost">Skip</button>             <!-- tertiary / toolbar -->
<button class="btn btn-danger">Delete</button>          <!-- destructive confirm -->
<button class="btn btn-danger-outline">Reset…</button>  <!-- destructive entry point -->
<button class="btn btn-outline btn-sm">Start</button>   <!-- sizes: btn-sm, (default), btn-lg -->
<button class="btn btn-ghost btn-icon btn-sm" aria-label="Edit"><Pencil class="h-4 w-4" /></button>
<button class="btn btn-primary btn-block">…</button>
<button class="btn btn-white">Pause</button> <button class="btn btn-glass">Finish</button>  <!-- only on .card-jewel -->

<!-- Fields -->
<label class="field-label" for="x">Title</label>
<input id="x" class="field" />             <!-- also textarea.field, select.field; field-sm (pill) for toolbars -->
<p class="field-hint">…</p> <p class="field-error">…</p>
<div class="search"><Search /><input class="field" placeholder="Search…" /></div>

<!-- Surfaces -->
<section class="card p-5 sm:p-7">…</section>
<a class="card card-lift group block p-5">…</a>        <!-- whole card is a link: lifts on hover -->
<section class="card-jewel p-6 sm:p-7">…</section>     <!-- the dark plum jewel; white text inside -->
<div class="well p-4">…</div>                          <!-- quiet inset group inside a card -->
<ul class="ledger"><li class="ledger-row ledger-row-hover">…</li></ul>   <!-- hairline-divided rows -->

<!-- Icons in pastel badges -->
<span class="orb tone-sage"><CheckCircle weight="fill" /></span>   <!-- sizes orb-sm / orb / orb-lg; orb-square -->

<!-- Status -->
<span class="tag tag-sage|tag-gold|tag-berry|tag-iris|tag-rose|tag-neutral">High</span>
<span class="tag tag-berry tag-solid">Due</span>
<span class="count">12</span>
<div class="meter"><div class="meter-fill" style="width:40%"></div></div>             <!-- brand gradient -->
<div class="meter"><div class="meter-fill meter-fill-subject" style="width:40%"></div></div>
<div class="meter tone-sage"><div class="meter-fill meter-fill-tone" style="width:40%"></div></div>
<button role="checkbox" aria-checked="true" class="check"><Check weight="bold" /></button>
<span class="live-dot text-berry"></span>               <!-- pulsing dot for running / recording -->

<!-- Choices -->
<div class="seg"><button class="seg-item seg-item-static" aria-pressed="true">Grid</button>…</div>
<div class="tabs"><button class="tab" aria-selected="true">Paper 1<span class="tab-indicator" /></button>…</div>

<!-- Links -->
<a class="link">inline text link</a>
<a class="link-quiet">All tasks <ArrowRight class="h-3.5 w-3.5" /></a>

<!-- Floating -->
<div class="popover p-1.5"><button class="menu-item">Edit</button><button class="menu-item menu-item-danger">Delete</button></div>

<!-- Misc -->
<div class="skeleton h-4 w-32" />   <input type="range" class="range" />
<span class="audio-wave-bar" />     <span class="record-pulse" />
```

`PRIORITY_CONFIG`, `STATUS_CONFIG`, `IMPORTANCE_TAG_CONFIG` (`src/lib/utils.ts`)
each carry a `tone`: render ``<span className={cn('tag', `tag-${cfg.tone}`)}>``.

## 4. React primitives

| Import | What it is |
| --- | --- |
| `Modal` from `@/components/ui/modal` | **Every dialog.** Props: `open`, `onClose`, `title`, `description?`, `eyebrow?`, `footer?`, `size?: 'sm'|'md'|'lg'|'xl'`, `dismissible?`, `bodyClassName?`. Centred on desktop, bottom sheet on phones; handles focus trap, Escape, backdrop, scroll lock, and scrolls its own body. Put actions in `footer` (cancel first, primary last). Replace hand-rolled `fixed inset-0` + `motion.div` dialogs with it; keep all their state, validation and handlers. |
| `PageHeader` from `@/components/shared/page-header` | The banner card that opens every page. `title`, `description?`, `eyebrow?` (defaults to the academic year), `back?: {href,label}`, `art?: 'subjects'|'revisions'|'planner'|'notes'|'exams'|'analytics'|'settings'|'stories'` (the page's illustration), children = action buttons. Use `art` on top-level pages, not on detail pages. |
| `SectionHeading` from `@/components/ui/section-heading` | Title row of a card/section: `title`, `description?`, `eyebrow?`, `action?`, `as?: 'h2'|'h3'`, `id?`. |
| `SegmentedControl`, `UnderlineTabs` from `@/components/ui/segmented-control` | `value`, `onChange`, `options: {value,label,icon?,count?,ariaLabel?}[]`, `layoutId` (unique per control), `ariaLabel`, `iconOnly?`. Use instead of hand-rolled pill tabs with `layoutId`. `SegmentedControl` = filters / view switches; `UnderlineTabs` = page-level sections (papers, story types). |
| `StatCard` from `@/components/shared/stat-card` | A statistic card: `title`, `value`, `subtitle?`, `icon`, `tone?`, `isLoading?`. Lay out in `grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5`. |
| `EmptyState` from `@/components/shared/empty-state` | `icon`, `title`, `description`, `actionLabel?`, `onAction?`. |
| `ProgressRing` from `@/components/shared/progress-ring` | `value`, `size?`, `strokeWidth?`, `color?` (omit for the brand gradient), `label?`, `sublabel?`. |
| `ConfirmModal` from `@/components/shared/confirm-modal` | unchanged API. |
| `SubjectSeal`, `SubjectGlyph`, `getSubjectIcon` from `@/components/shared/subject-glyph` | Subject icon rendering: `<SubjectSeal icon={subject.icon} color={subject.color} name={subject.name} size="sm|md|lg" />`. **Delete local icon maps** and use these; always pass the subject `name` so the glyph matches the subject. |
| `Reveal` from `@/components/ui/reveal` | Scroll reveal for whole cards/sections: `<Reveal delay={0.08}>`. |
| `Skeleton`, `PageLoader`, `SectionLoader`, `CardGridLoader` from `@/components/ui/loading` | unchanged API. |
| `OwlMark`, `LogoBadge`, `Logo` (`@/components/brand/logo`), `OwlArt`, `PageArt` (`@/components/brand/art`) | Brand graphics. The mark is the solid owl emblem: `OwlMark` in the brand gradient on any surface, `LogoBadge` as the white owl on a gradient tile (app icon), `Logo` as mark plus wordmark. `OwlArt` suits a celebratory or empty moment. |
| `SubjectBanner` from `@/components/brand/subject-art` | A subject's own banner illustration (`name`, `color`, `className`), tinted with the subject's colour. One per syllabus subject, matched by name like `SubjectSeal`'s glyph; decorative. Use it on subject cards and subject page headers, or pass it to `PageHeader` as `artSlot`. |
| `CHART_COLORS` from `@/lib/utils` | Theme-aware colours for Recharts / SVG attributes. |
| `pigment(color)`, `pigmentWash(color)`, `subjectStyle(color)` from `@/lib/subject-display` | Subject colour handling, see §6. |

## 5. Layout patterns

**Page skeleton**
```tsx
<div className="space-y-6 sm:space-y-8">
  <PageHeader title="Subjects" description="…" art="subjects">{actions}</PageHeader>
  {/* toolbar */}
  <section className="card p-5 sm:p-7" aria-labelledby="…"> <SectionHeading … /> … </section>
</div>
```
The shell provides page padding, max width, the header, dock and footer. Do
not add page-level `max-w-*` or horizontal padding (readable-measure limits
such as `max-w-2xl` on prose or forms are fine).

**Stat row**: `grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5` of `StatCard`.

**Split**: `grid gap-6 lg:grid-cols-12`, main `lg:col-span-7` (or 8), aside
`lg:col-span-5`. Every grid child gets `min-w-0`.

**List in a card**: `ul.ledger` + `li.ledger-row` — leading mark (`check`,
`SubjectSeal`, `orb orb-sm`), a flexible text block (`min-w-0 flex-1`; title
`text-base font-semibold text-ink`, meta `text-sm text-ink-soft`), then
trailing tags / figures / actions. On phones, trailing actions that do not fit
drop under the text (`flex-wrap`) — never clip, never overlap.

**Toolbars**: `flex flex-wrap items-center gap-2.5`; search grows
(`min-w-[13rem] flex-1`), selects are `field field-sm w-auto`, the view switch
is a `SegmentedControl`. A toolbar may sit in its own `card p-3 sm:p-4`.

**Tables**: a real `<table>` inside `overflow-x-auto` inside a card; header
cells `eyebrow` with `border-b border-line`; rows `border-b border-line`;
numbers `num text-right`. Below `md`, switch to stacked ledger rows instead
of shrinking text.

**Accordions** (chapters): a ledger row with the title in `display text-lg`,
meta, progress and a caret that rotates; the expanded body is indented with
`border-l-2 border-line pl-4`. Keep existing open/close logic.

**Responsive — check 320, 375, 430, 768, 1024, 1440, 1920:**
- no horizontal overflow: every flex/grid child holding text gets `min-w-0`;
  wide content (tables, tab rows, chip rows) scrolls inside its own
  `overflow-x-auto` container;
- nothing overlaps: no negative margins, no absolute positioning for layout,
  no fixed heights on containers whose content can grow;
- headings wrap (`wrap-anywhere`), buttons wrap to the next line (`flex-wrap`);
- multi-column grids collapse: `grid-cols-1 sm:grid-cols-2 xl:grid-cols-3`;
- touch targets ≥ 40px (`btn` handles it; icon-only controls use
  `btn btn-ghost btn-icon btn-sm`);
- at 320px a card has ~288px of width: test your densest row against that.

## 6. Subject colours

Subject colours are stored data. Set `style={subjectStyle(subject.color)}` on
a row/card and use `bg-subject-soft text-subject-ink` (badges), `bg-subject`
(dots), `.meter-fill-subject` (progress). Prefer `SubjectSeal`. Never build
gradient headers, glows or large fills from a subject colour. The one large
use is the subject banner: inside a `.subject-art` element the tints
`--sa-soft` / `--sa-mid` / `--sa-ink` are derived from `--subject`, for the
banner strip background (`bg-[var(--sa-soft)]`) and the illustration itself.
Chapter names are plain display text: no underline.
`activity.color` goes through `pigment()`.

## 7. Icons

All icons come from `@/components/ui/icons` (Phosphor). Size with classes
(`h-4 w-4`). Regular weight by default; `weight="fill"` inside `orb`s and for
active states; `weight="duotone"` for large feature icons; `weight="bold"` for
tiny glyphs in controls. No emoji in the UI or in toast messages. Decorative
icons get `aria-hidden="true"`; icon-only buttons get `aria-label`. If an icon
you want is not exported, use the closest exported one and list it in your
report — do not edit `icons.tsx` or import from another package.

## 8. Motion

The owner wants visible, premium motion: entrances, scroll reveals, hover
transitions.
- Ease `[0.22, 1, 0.36, 1]` for hover, colour and fades (≈ 250–400ms; lifts ≈
  600ms). Things that travel use `--ease-glide` (entrances ≈ 760–900ms, but
  readable after ≈ 200ms, because the fade is shorter than the movement).
- **Another section** (`usePageCover` in `ui/route-loader.tsx`): from any link, a
  cover comes up over the old page, shows the new page's illustration and name,
  and lifts once that page is ready, however fast it was. The page swaps only
  while it is fully covered, and nothing else moves under it.
- **Within a section, and Back** (`useRouteMotion`, same file): the shell sets
  `data-phase` and `data-move`, and globals.css does the moving. Into a detail
  page, up; going back, pages only fade in, at the old scroll position.
  A subject's illustration and seal fly between its card and its page: wrap both
  ends in `<SharedElement name="art:ID">`. Never swap an entrance's
  `animation-name` when `data-move` clears; it would play twice.
- **Tab highlights**: render `<SlidingHighlight>` inside the current item and put
  `data-highlight-track` on the row. It only ever slides sideways. Don't use
  Framer's `layoutId` for this: it counts the page's scroll as movement, so the
  highlight flies in from above or below.
- **Entrance**: one per element, never nested (a card inside `Reveal` has none of
  its own). The page banner and anything above the fold use `animate-rise` with
  `[animation-delay:80ms]` steps; every other card or section goes in
  `<Reveal delay={…}>` (stagger siblings by 0.05–0.08; it caps long delays).
- **Scroll**: `Reveal` lifts a card in once it is properly in view, and shows it
  at once when it is scrolled past quickly. Meters (`animate-grow`) and drawn
  lines (`draw-line`, `draw-end`) inside it wait for the same moment.
  Illustrations drift against the scroll where the browser supports it.
- **Loading**: `BootScreen` (the owl, reading) while Athena starts. A page that is
  slow to open is covered by its `PageLoader`: the real banner at once, then
  stand-ins tinted with `tone-*` and one band of light over all of them, never
  grey blocks. Add new pages to `PAGES` (route-loader) and `PAGE_BANNERS`
  (loading). Each part of a page shows a loader in its own shape while its data
  loads, never zeros or an empty state, and the content that replaces it takes
  the class from `useSettle`.
- **Hover**: link cards `card-lift`; rows `ledger-row-hover`; `orb`s turn when
  their `group` is hovered; `link-quiet` grows an underline; buttons lift.
- **Progress**: meters and rings draw themselves (`meter-fill` transitions
  width; `ProgressRing` animates). Numbers may fade in; do not scramble them.
- **State changes**: keep existing `AnimatePresence`/`layout` behaviour for
  filtering, expanding and tab changes; retune to the ease above; remove
  bounce/scale-pop (`scale: 0.5`, `bounce: 0.5`).
- `prefers-reduced-motion` is handled globally. Never wrap live stateful UI
  (recording, playback, a running timer, an open editor, a canvas) in an
  entrance / reveal / presence animation that could remount it.

## 9. Old → new cheatsheet

| Old | New |
| --- | --- |
| `bg-[hsl(var(--background))]` | (nothing) or `bg-well` for an inset |
| `bg-[hsl(var(--card))]` + `border` + `rounded-2xl` | `card` |
| `bg-[hsl(var(--muted))]`, `bg-[hsl(var(--accent))]` | `bg-well` |
| `text-[hsl(var(--foreground))]` | `text-ink` |
| `text-[hsl(var(--muted-foreground))]` | `text-ink-soft` |
| `border-[hsl(var(--border))]` | `border-line` |
| indigo/purple gradient buttons, `bg-[hsl(var(--primary))]` | `btn btn-primary` |
| indigo/purple text links and "active" tints | `link-quiet` / `text-rose-ink` / `btn-ink` for selected |
| emerald/green (done) | `text-sage-ink`, `tag-sage`, `bg-sage-soft` |
| red/rose (overdue, delete, recording) | `text-berry-ink`, `tag-berry`, `btn-danger` |
| amber/orange/yellow (warning, streak, revision) | `text-gold-ink`, `tag-gold`, `bg-gold-soft` |
| blue/sky/cyan/violet (info, in progress) | `text-iris-ink`, `tag-iris`, `bg-iris-soft` |
| icon in a tinted rounded square | `orb` (+ `tone-*`) or `SubjectSeal` |
| stat tile with icon + number | `StatCard` |
| pill tabs with `motion.div layoutId` | `SegmentedControl` / `UnderlineTabs` |
| `fixed inset-0 bg-black/60` + centred `motion.div` | `Modal` |
| inputs with long utility strings | `field` (+ `field-label`) |
| `text-[10px] uppercase tracking-wider font-bold` | `eyebrow` |
| `tabular-nums font-bold` numbers | `num` (small) / `figure` (large) |
| `glow`, `card-hover`, `gradient-bg`, `glass`, `shadow-lg shadow-indigo-500/25` | remove |

## 10. Non-negotiables

- **Do not change behaviour.** Keep every store call, API call, handler,
  effect, hook order, route, query param, id, `aria-*`, keyboard handler, ref
  and prop contract. Restructure JSX and classes; leave logic alone. When a
  dialog moves to `Modal`, its Escape/backdrop/scroll-lock handling is
  replaced by `Modal`'s — remove the now-duplicate listeners only if they did
  nothing else.
- Keep exported component names and props unless every call site is inside
  your own file set.
- Only edit the files you were assigned. Shared files (`src/components/ui/*`,
  `src/components/shared/{page-header,empty-state,stat-card,progress-ring,confirm-modal,subject-glyph}.tsx`,
  `src/components/brand/*`, `src/components/layout/*`,
  `src/app/{layout,page,error,loading}.tsx`, `src/app/globals.css`,
  `src/lib/*`, `src/store/*`, `src/app/api/**`) are read-only for you; if you
  need something added there, say so in your report.
- No new dependencies. No inline `<style>` blocks.
- Accessibility: semantic elements (`button` for actions, `a`/`Link` for
  navigation, `ul/ol/dl/table` where it is one), visible labels for form
  fields, `aria-label` on icon-only controls, `aria-pressed` /
  `aria-selected` / `aria-expanded` on toggles, status never by colour alone.
- Do not run the dev server, a build, the browser, or anything that calls the
  app's API — the local app is wired to the live database. A dev server is
  already running for the owner; your saved files hot-reload into it, so
  never leave a file in a state that does not compile.

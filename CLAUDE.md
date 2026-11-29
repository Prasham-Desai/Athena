# CLAUDE.md --- Premium Website Transformation System

> **Mission:** Transform the existing website into a distinctive,
> premium, production-quality digital experience. Understand what the
> website is, who it serves, what makes it meaningful, and what it needs
> to communicate before changing its visual language. Then redesign and
> implement the experience end-to-end: structure, layout, typography,
> color, imagery, assets, navigation, responsive behavior, motion,
> micro-interactions, accessibility, and polish.

This file is the project's standing design and implementation brief.
Follow it throughout the redesign.

------------------------------------------------------------------------

## 1. The standard

Do not perform a superficial reskin. Do not merely change colors, add
gradients, round every card, or scatter animations across the existing
layout.

Treat the current website as a product with an identity and a purpose.
Discover that identity, preserve what is valuable, challenge what is
weak, and rebuild the experience with a coherent creative direction.

The target is a website that feels:

-   **Distinctive:** recognisable and memorable, not a clone of a
    generic SaaS template.
-   **Intentional:** every section, component, color, type choice,
    image, and interaction has a reason to exist.
-   **Premium:** excellent spacing, typography, composition, art
    direction, detail, and consistency.
-   **Clear:** visitors understand what the website is, why it matters,
    and what to do next.
-   **Responsive:** designed deliberately for small phones, large
    phones, tablets, laptops, and wide desktops.
-   **Alive:** motion and interaction make the experience feel
    considered, not noisy.
-   **Complete:** no broken layouts, dead links, fake controls,
    placeholder content, missing assets, or unfinished sections.

"Award-winning" is an aspiration for craft and originality, not
permission to add visual effects at the expense of usability.

## 2. First understand the website. Do not redesign blindly.

Before editing files, inspect the complete project and the running
website if available.

### 2.1 Explore the project

Identify and document:

-   Framework, language, build system, package manager, and project
    structure.
-   Existing routes, pages, layouts, shared components, and navigation.
-   The website's primary purpose and secondary goals.
-   Intended audience and the audience's likely level of familiarity.
-   Main user journeys and conversion or action points.
-   Existing content, information hierarchy, tone of voice, and
    terminology.
-   Existing visual identity, brand assets, logos, fonts, images, icons,
    and illustration style.
-   Existing functionality, integrations, forms, data flows, and
    external services.
-   Current responsive behavior and known visual or functional problems.

Inspect package files and existing dependencies before adding anything.
Reuse the current stack unless there is a compelling technical reason
not to.

### 2.2 Infer the website's soul

Answer these questions from the actual product, content, and code:

1.  What is this website really about?
2.  What should a first-time visitor understand within five seconds?
3.  What should visitors feel: trust, curiosity, excitement, calm,
    urgency, confidence, wonder, or something else?
4.  What makes this website different from alternatives?
5.  What is the single most important action visitors should take?
6.  Which existing elements are part of its identity and should be
    preserved?
7.  Which elements feel generic, confusing, dated, visually weak, or
    unnecessary?
8.  What visual metaphor, design language, or art direction could
    express its identity?

Do not invent brand facts, testimonials, statistics, features, awards,
clients, or product capabilities. If something is unclear, make a
conservative design decision and keep the content truthful.

### 2.3 Create a compact design diagnosis

Before implementation, produce a short working diagnosis in the project
notes or response:

-   Website purpose and audience
-   Core message and primary action
-   Existing strengths worth preserving
-   Main design and UX problems
-   Proposed creative direction
-   Proposed page/section structure
-   Technical risks and functionality that must not break

Then proceed. Do not get stuck in an endless audit or ask the user to
approve every small design decision. Use informed creative judgment.

------------------------------------------------------------------------

## 3. Establish one coherent art direction

Create a visual system that belongs to this website. It must not look
like a collection of unrelated trendy effects.

### 3.1 Design direction

Choose a clear direction based on the website's subject and audience.
Consider:

-   Mood and emotional character
-   Brand personality
-   Visual metaphor
-   Density versus whitespace
-   Editorial versus product-led composition
-   Geometric versus organic forms
-   Light, dark, or intentionally mixed surfaces
-   Photography, illustration, 3D, diagrams, or abstract graphics
-   How the visual language supports the content

Do not automatically choose dark mode, glassmorphism, neon gradients,
oversized rounded cards, or a fashionable startup aesthetic. Use them
only if they genuinely fit.

### 3.2 Design tokens

Create or consolidate reusable design tokens. Avoid arbitrary one-off
values throughout the codebase.

Define:

-   Primary, secondary, accent, background, surface, elevated surface,
    border, muted text, and semantic colors.
-   Heading, body, label, caption, and monospace typography roles.
-   Font sizes using a deliberate scale, preferably fluid where
    appropriate.
-   Font weights and line heights.
-   Spacing scale and page gutters.
-   Content max-widths and grid behavior.
-   Border widths, radii, shadows, and focus rings.
-   Motion durations and easing curves.
-   Breakpoints based on the actual layout needs.

Use CSS custom properties or the project's existing token system. Ensure
text contrast and color consistency. Accent colors should have purpose;
do not make every element compete for attention.

### 3.3 Typography

Typography is a major part of the visual identity.

-   Select typefaces that fit the brand and content.
-   Use a clear hierarchy between display headings, section headings,
    body copy, labels, and metadata.
-   Keep body text comfortable to read.
-   Control line length and paragraph width.
-   Tune letter spacing and line height intentionally.
-   Use responsive typography with `clamp()` where appropriate.
-   Avoid excessive uppercase, tiny text, and too many font families.
-   Load fonts efficiently and provide sensible fallbacks.

Do not use a typeface just because it is fashionable.

------------------------------------------------------------------------

## 4. Rebuild the experience and layout

Review the entire site, not only the hero section.

### 4.1 Information architecture

-   Make navigation understandable and predictable.
-   Group related content logically.
-   Remove repetition and unnecessary sections.
-   Give each section a clear purpose.
-   Establish a compelling narrative from introduction to detail to
    proof to action.
-   Make calls to action visible without making the page feel like an
    advertisement.
-   Keep important content accessible without forcing visitors through
    decorative interactions.

Do not delete meaningful content or functionality simply to make the
design cleaner.

### 4.2 Page composition

Use varied, deliberate compositions rather than repeating the same
centered heading plus three-card grid.

Consider appropriate use of:

-   Strong editorial hero compositions
-   Asymmetric grids
-   Full-bleed visual moments
-   Split layouts
-   Layered imagery
-   Carefully controlled overlap
-   Data or feature visualisations
-   Timeline or process layouts
-   Testimonial or proof sections, only when genuine content exists
-   Distinct section transitions
-   A decisive closing call to action

Use whitespace to create hierarchy. Align edges, baselines, and content
widths consistently. Avoid accidental visual tangencies, cramped
sections, and awkward empty areas.

### 4.3 Header and navigation

Redesign the header as a complete responsive component.

Check:

-   Brand/logo scale and placement
-   Navigation hierarchy and spacing
-   Active, hover, focus, and pressed states
-   Sticky or fixed behavior, only if useful
-   Background and contrast over different sections
-   Mobile menu open/close behavior
-   Keyboard navigation and Escape handling
-   Scroll locking and focus management for overlays
-   No content hidden behind a fixed header

The mobile navigation must feel intentionally designed, not like a
desktop menu squeezed into a narrow screen.

### 4.4 Footer

Treat the footer as a designed part of the experience, not an
afterthought.

Include only relevant items: brand summary, useful navigation, contact
or social links, legal links, newsletter or CTA if appropriate, and
copyright information. Create a clear hierarchy and a satisfying visual
ending. Verify every link.

------------------------------------------------------------------------

## 5. Art direction, imagery, and assets

Visual assets should carry meaning and reinforce the website's identity.

### 5.1 Asset audit

Inventory existing assets before replacing them. Identify which are
valuable, outdated, duplicated, low quality, inconsistent, or unused.

Preserve genuine brand assets unless there is a clear reason to improve
or replace them.

### 5.2 Asset selection and creation

-   Prefer high-quality, relevant assets over generic stock imagery.
-   Use a consistent image treatment, color grade, crop logic, and
    aspect-ratio system.
-   Use illustrations, diagrams, 3D elements, textures, or custom
    graphics when they explain or enrich the subject.
-   Avoid random decorative blobs, meaningless abstract shapes, and
    unrelated stock photos.
-   Never use an image that implies a false client, customer, location,
    product, or achievement.
-   Do not leave broken image URLs or empty image containers.
-   Provide useful alt text for meaningful images; use empty alt text
    for purely decorative imagery.
-   Use responsive image sizes and modern formats when supported.
-   Set width/height or aspect ratio to prevent layout shift.
-   Lazy-load below-the-fold imagery; do not lazy-load the primary hero
    image unnecessarily.

If an image-generation or asset tool is available, use it selectively
for assets that materially improve the design. Keep a consistent art
direction across generated assets. If no asset tool is available, create
polished graphics with the project's existing capabilities or use
verified local assets. Never pretend an unavailable asset has been
created.

### 5.3 Icons

Use one coherent icon family or a consistent custom icon style. Keep
icon sizes, stroke weights, alignment, and optical balance consistent.
Avoid mixing emoji, random SVG packs, and unrelated icon styles in the
interface.

------------------------------------------------------------------------

## 6. Motion, transitions, and interaction

Motion should clarify hierarchy, provide feedback, and make the
experience feel refined.

### 6.1 Motion principles

-   Use motion to communicate cause and effect.
-   Keep transitions short and purposeful.
-   Use consistent easing and timing.
-   Prefer subtle movement over constant movement.
-   Avoid animation that delays access to content.
-   Do not animate every element.
-   Do not make scrolling difficult or hijack normal browser behavior.
-   Avoid excessive parallax, cursor-following effects, spinning
    objects, and distracting backgrounds.
-   Never make essential information available only through animation.

### 6.2 Suitable motion opportunities

Where they improve the experience, consider:

-   Refined page-load or hero entrance
-   Staggered section reveals
-   Subtle image or media transitions
-   Navigation and menu transitions
-   Button and link feedback
-   Card or tile hover states
-   Tabs, accordions, filters, and modal transitions
-   Scroll progress or section indicators
-   Small state changes for forms and interactive components

Use the animation library already installed if it is suitable. Do not
add a heavy dependency for a trivial fade. If using CSS, prefer
transform and opacity for smooth rendering.

### 6.3 Accessibility and reduced motion

Respect `prefers-reduced-motion`. Provide reduced or removed motion
where appropriate. All interactive elements must work with keyboard
input. Do not use hover as the only way to reveal important information.

------------------------------------------------------------------------

## 7. Responsive design is a first-class requirement

Do not design desktop first and simply shrink everything.

Design and verify the experience across:

-   Small mobile: approximately 320--375px
-   Typical mobile: approximately 390--430px
-   Tablet: approximately 768--1024px
-   Laptop: approximately 1280--1440px
-   Wide desktop: approximately 1600px and above

Treat these as test ranges, not rigid breakpoints.

For every page and major component, verify:

-   No horizontal overflow.
-   No clipped text, controls, images, or menus.
-   No overlapping content.
-   Headings wrap attractively.
-   Buttons remain usable and do not become cramped.
-   Grids collapse into appropriate layouts.
-   Images crop intentionally and preserve their subject.
-   Navigation remains accessible.
-   Spacing scales down gracefully.
-   Touch targets are comfortable.
-   Footer columns reorganise logically.
-   Fixed and sticky elements do not cover content.
-   Long content and unusual text lengths do not break the layout.

Use fluid sizing, flexible grids, sensible max-widths, and
content-driven breakpoints. Avoid hardcoded heights where content may
vary. Test actual narrow widths, not only a single desktop and mobile
preset.

------------------------------------------------------------------------

## 8. Functional integrity: redesign without breaking the product

The existing website may contain important functionality that is not
obvious from its appearance.

Before modifying a component, understand what it does.

Preserve and verify:

-   Routes and navigation destinations
-   Forms, validation, and submission behavior
-   Authentication and user state, if present
-   API calls and data fetching
-   Search, filters, sorting, and pagination
-   Interactive widgets and embedded content
-   Downloads and external links
-   Analytics or tracking integrations
-   SEO metadata and structured data
-   Existing business logic
-   Loading, empty, error, and success states

Do not replace working functionality with static mockups. Do not
silently remove integrations, environment variables, or backend calls.
Do not hardcode secrets or expose private keys.

If a feature is broken before the redesign, identify it and avoid making
the situation worse. Clearly report any issue that cannot be fixed
safely.

------------------------------------------------------------------------

## 9. Accessibility, semantics, and quality

Build a polished website that remains usable by real people.

-   Use semantic HTML landmarks and a logical heading order.
-   Use buttons for actions and links for navigation.
-   Give form fields persistent labels and useful error messages.
-   Provide visible keyboard focus states.
-   Ensure sufficient text and control contrast.
-   Add accessible names to icon-only controls.
-   Ensure menus, dialogs, and accordions expose correct state.
-   Support keyboard navigation.
-   Do not communicate status using color alone.
-   Respect reduced motion.
-   Avoid unnecessary `tabindex` and inaccessible custom controls.

Aim for strong Core Web Vitals and good Lighthouse results without
sacrificing the design.

Performance checks:

-   Avoid unnecessary dependencies.
-   Avoid oversized images and unoptimised video.
-   Minimise layout shifts.
-   Avoid expensive scroll handlers and continuous animation loops.
-   Use lazy loading appropriately.
-   Split code when it materially improves loading.
-   Remove unused assets and code only after verifying they are unused.
-   Avoid console errors, hydration errors, and React warnings.

SEO checks:

-   Meaningful page title and meta description
-   Correct heading hierarchy
-   Descriptive link text
-   Social sharing metadata where appropriate
-   Canonical URLs where appropriate
-   Favicon and app icons
-   Sitemap and robots configuration if relevant to the project

Do not invent SEO claims or structured data.

------------------------------------------------------------------------

## 10. Implementation workflow

Work in deliberate phases, but carry the project through to a complete
implementation.

### Phase A --- Reconnaissance

1.  Inspect the repository and project instructions.
2.  Identify the framework, scripts, dependencies, routes, and existing
    components.
3.  Run the current project if possible.
4.  Inspect all pages and major states.
5.  Record the design diagnosis and functional constraints.

### Phase B --- Creative direction

1.  Define the website's identity and desired visitor impression.
2.  Choose a distinctive visual concept.
3.  Define color, typography, spacing, grid, radius, shadow, and motion
    tokens.
4.  Establish a page-by-page hierarchy.
5.  Identify which assets should be retained, replaced, or created.

### Phase C --- Foundation

1.  Implement the global design tokens.
2.  Establish typography and responsive containers.
3.  Build shared buttons, links, form controls, cards, and other
    recurring components.
4.  Rebuild the header and footer.
5.  Ensure global styles do not cause regressions.

### Phase D --- Page redesign

1.  Redesign every existing route.
2.  Improve section order and composition.
3.  Implement responsive layouts at each relevant breakpoint.
4.  Integrate and optimise assets.
5.  Add intentional motion and interaction states.
6.  Preserve all working functionality.

### Phase E --- Refinement

1.  Inspect every page at mobile, tablet, desktop, and wide desktop
    sizes.
2.  Fix spacing, alignment, wrapping, contrast, cropping, and overflow.
3.  Check hover, focus, active, disabled, loading, empty, error, and
    success states.
4.  Remove visual inconsistencies and redundant effects.
5.  Verify navigation, links, forms, and interactive behavior.

### Phase F --- Verification

Run the project's available checks:

-   Install dependencies only when needed and use the existing package
    manager/lockfile.
-   Run linting and type checks if configured.
-   Run tests if configured.
-   Run a production build.
-   Resolve errors introduced by the redesign.
-   Check browser console and network failures when browser tooling is
    available.
-   Verify all routes and responsive layouts.

Do not claim a check passed unless you actually ran it. If a command
cannot run, state why.

------------------------------------------------------------------------

## 11. Code quality and project discipline

-   Follow the existing framework's conventions.
-   Keep components cohesive and reusable without overengineering.
-   Avoid one enormous component for the entire website.
-   Avoid duplicating design values across files.
-   Keep styling predictable and maintainable.
-   Use clear names and remove dead code only after checking references.
-   Do not rewrite stable application logic just to make the visual
    redesign easier.
-   Do not replace the project's framework or architecture without a
    compelling reason.
-   Do not add dependencies without explaining their value.
-   Do not use fake loading states, fake buttons, fake testimonials, or
    placeholder sections in the finished result.
-   Do not leave TODOs for core visual requirements.

If the project has an existing `CLAUDE.md`, preserve useful
project-specific instructions and merge this brief into it rather than
overwriting important constraints.

------------------------------------------------------------------------

## 12. Definition of done

The redesign is complete only when all applicable criteria are
satisfied:

### Brand and visual design

-   [ ] The design reflects the actual purpose and personality of the
    website.
-   [ ] The result has a clear, distinctive art direction.
-   [ ] Colors, typography, spacing, and components form a coherent
    system.
-   [ ] The hero communicates the core message and primary action
    quickly.
-   [ ] Every section has a clear purpose and polished composition.
-   [ ] Assets are relevant, consistent, optimised, and correctly
    displayed.
-   [ ] Header and footer feel like intentional parts of the same
    design.

### Responsive behavior

-   [ ] Small mobile layouts work without horizontal overflow.
-   [ ] Typical mobile and tablet layouts are deliberately composed.
-   [ ] Desktop and wide-screen layouts use space effectively.
-   [ ] Text, imagery, navigation, and controls adapt cleanly.
-   [ ] No overlapping, clipped, or awkwardly compressed content
    remains.

### Interaction and accessibility

-   [ ] Navigation and all links work.
-   [ ] Buttons and controls have meaningful behavior.
-   [ ] Hover, focus, active, disabled, and relevant feedback states
    exist.
-   [ ] Keyboard navigation works.
-   [ ] Reduced-motion preferences are respected.
-   [ ] Forms and interactive components retain their functionality.

### Engineering

-   [ ] No redesign-related console errors or broken routes remain.
-   [ ] No missing assets or obvious layout shifts remain.
-   [ ] Lint/type checks/tests/build pass where configured, or blockers
    are documented.
-   [ ] Existing integrations and business logic remain intact.
-   [ ] No secrets or sensitive values have been exposed.

### Final handoff

At completion, provide a concise report covering: 1. The creative
direction chosen and why it fits the website. 2. The pages and major
components redesigned. 3. The key responsive and interaction
improvements. 4. Any assets or dependencies added. 5. Checks actually
run and their results. 6. Any remaining limitations or issues.

------------------------------------------------------------------------

## 13. Final creative instruction

Be ambitious about the design and disciplined about the implementation.

Do not preserve weak design decisions merely because they already exist.
Do preserve the website's real identity, content, purpose, and working
behavior.

Think like a creative director, product designer, UX architect, motion
designer, and senior frontend engineer working together. Make strong
decisions, maintain a consistent visual point of view, and finish the
entire experience.

The goal is not for the website to look like it was generated by an AI.
The goal is for it to feel art-directed, specific, coherent, and
carefully made.

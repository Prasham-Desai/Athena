/**
 * Tints of a subject's own colour for its banner illustration.
 * They resolve inside a `.subject-art` wrapper (see globals.css), which reads
 * the `--subject` custom property; outside one they fall back to the brand.
 */
export const HUE = 'var(--sa, var(--rose))';
/** The hue deepened toward the outline colour: small solid details. */
export const HUE_INK = 'var(--sa-ink, var(--art-line))';
/** A mid tint: the main coloured surfaces. */
export const HUE_MID = 'var(--sa-mid, var(--art-peach))';
/** A pale tint: backdrops and large quiet areas. */
export const HUE_SOFT = 'var(--sa-soft, var(--art-blush))';

/**
 * Sections that can be switched off without deleting their code.
 *
 * `notes` — uploaded PDFs and images with annotations. While false, /notes
 * redirects to the dashboard, every link to it is hidden, and /api/notes/*
 * answers 404. Set it to true to bring the whole section back.
 */
export const FEATURE_FLAGS = {
  notes: false,
} as const;

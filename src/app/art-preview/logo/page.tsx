'use client';

// Temporary logo lab. Removed before hand-off.
import { useId } from 'react';

type Mode = 'color' | 'white';

function Grad({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={id} x1="6" y1="3" x2="42" y2="46" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#7a2a5e" />
        <stop offset="0.55" stopColor="#d0457b" />
        <stop offset="1" stopColor="#f6916e" />
      </linearGradient>
    </defs>
  );
}

/** A — round owl emblem. */
function MarkA({ size, mode = 'color' }: { size: number; mode?: Mode }) {
  const id = useId();
  const body = mode === 'color' ? `url(#${id})` : '#ffffff';
  const eye = mode === 'color' ? '#ffffff' : '#6a2452';
  const pupil = mode === 'color' ? '#3a1838' : '#ffffff';
  const leaf = mode === 'color' ? 'rgba(255,255,255,0.9)' : '#d0457b';
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
      <Grad id={id} />
      <path fill={body} d="M7.5 5C12.5 8.9 18 10.8 24 10.8C30 10.8 35.5 8.9 40.5 5C42.3 11.6 43 17.8 43 24.3C43 35.7 34.8 44 24 44C13.2 44 5 35.7 5 24.3C5 17.8 5.7 11.6 7.5 5Z" />
      <circle cx="15.7" cy="22.6" r="7.9" fill={eye} />
      <circle cx="32.3" cy="22.6" r="7.9" fill={eye} />
      <circle cx="17.2" cy="23.3" r="3.5" fill={pupil} />
      <circle cx="30.8" cy="23.3" r="3.5" fill={pupil} />
      {/* brow */}
      <path d="M9.5 9.5C15.2 12.6 20.2 15.6 24 20.4C27.8 15.6 32.8 12.6 38.5 9.5" fill="none" stroke={body} strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
      {/* beak */}
      <path d="M24 24.6L27 29.2C25.6 31.4 24.6 32.8 24 33.8C23.4 32.8 22.4 31.4 21 29.2Z" fill="#ffc58f" />
      {/* leaf on the chest */}
      <path d="M24 35.2C26.7 36.9 26.7 40 24 41.8C21.3 40 21.3 36.9 24 35.2Z" fill={leaf} />
    </svg>
  );
}

/** B — the letter A that is also an owl. */
function MarkB({ size, mode = 'color' }: { size: number; mode?: Mode }) {
  const id = useId();
  const body = mode === 'color' ? `url(#${id})` : '#ffffff';
  const eye = mode === 'color' ? '#ffffff' : '#6a2452';
  const pupil = mode === 'color' ? '#3a1838' : '#ffffff';
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
      <Grad id={id} />
      <path
        d="M13.4 5.2C16.6 8.6 20 10.4 24 10.4C28 10.4 31.4 8.6 34.6 5.2L44 43.4H33.2L24 31.6L14.8 43.4H4Z"
        fill={body}
        stroke={body}
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <circle cx="17.5" cy="20.6" r="6.2" fill={eye} />
      <circle cx="30.5" cy="20.6" r="6.2" fill={eye} />
      <circle cx="18.7" cy="21.2" r="2.8" fill={pupil} />
      <circle cx="29.3" cy="21.2" r="2.8" fill={pupil} />
      <path d="M11.6 9.6C16.4 11.6 20.8 14.4 24 18.4C27.2 14.4 31.6 11.6 36.4 9.6" fill="none" stroke={body} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M24 22.2L26.5 26L24 29.6L21.5 26Z" fill="#ffc58f" />
    </svg>
  );
}

/** C — owl with an open book for wings. */
function MarkC({ size, mode = 'color' }: { size: number; mode?: Mode }) {
  const id = useId();
  const body = mode === 'color' ? `url(#${id})` : '#ffffff';
  const eye = mode === 'color' ? '#ffffff' : '#6a2452';
  const pupil = mode === 'color' ? '#3a1838' : '#ffffff';
  const page = mode === 'color' ? '#ffffff' : '#f8c9d9';
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
      <Grad id={id} />
      {/* head */}
      <path fill={body} d="M9.5 4.5C14 7.6 18.8 9.2 24 9.2C29.2 9.2 34 7.6 38.5 4.5C40.2 9.6 40.8 14 40.8 18.6C40.8 27.4 33.6 33.4 24 33.4C14.4 33.4 7.2 27.4 7.2 18.6C7.2 14 7.8 9.6 9.5 4.5Z" />
      <circle cx="16.6" cy="19.2" r="6.6" fill={eye} />
      <circle cx="31.4" cy="19.2" r="6.6" fill={eye} />
      <circle cx="17.9" cy="19.8" r="3" fill={pupil} />
      <circle cx="30.1" cy="19.8" r="3" fill={pupil} />
      <path d="M11 8.4C16 10.8 20.6 13.4 24 17.4C27.4 13.4 32 10.8 37 8.4" fill="none" stroke={body} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M24 21L26.6 24.8L24 28.4L21.4 24.8Z" fill="#ffc58f" />
      {/* open book */}
      <path d="M24 37.2C19.4 34.2 12.6 33.6 5 35.4V43.6C12.6 41.8 19.4 42.4 24 45.4C28.6 42.4 35.4 41.8 43 43.6V35.4C35.4 33.6 28.6 34.2 24 37.2Z" fill={page} stroke={body} strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M24 37.2V45.4" stroke={body} strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

const MARKS = [
  { key: 'A · Owl emblem', Mark: MarkA },
  { key: 'B · The A that is an owl', Mark: MarkB },
  { key: 'C · Owl over an open book', Mark: MarkC },
];

function Tile({ size, radius, children }: { size: number; radius: string; children: React.ReactNode }) {
  return (
    <span
      style={{
        width: size, height: size, borderRadius: radius, display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        backgroundImage: 'linear-gradient(135deg, #7a2a5e 0%, #d0457b 55%, #f6916e 100%)',
        boxShadow: '0 14px 26px -12px rgba(208,69,123,0.7), inset 0 1px 0 rgba(255,255,255,0.35)',
      }}
    >
      {children}
    </span>
  );
}

function Row({ dark }: { dark?: boolean }) {
  return (
    <section className={dark ? 'dark' : undefined} style={{ background: 'var(--paper)', color: 'var(--ink)', padding: 28, display: 'grid', gap: 28 }}>
      {MARKS.map(({ key, Mark }) => (
        <div key={key} className="card" style={{ padding: 24 }}>
          <p className="eyebrow" style={{ marginBottom: 16 }}>{key}</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 30, flexWrap: 'wrap' }}>
            <Mark size={120} />
            <Mark size={64} />
            <Mark size={40} />
            <Mark size={28} />
            <Mark size={18} />
            <Tile size={120} radius="30%"><Mark size={86} mode="white" /></Tile>
            <Tile size={64} radius="30%"><Mark size={46} mode="white" /></Tile>
            <Tile size={40} radius="50%"><Mark size={28} mode="white" /></Tile>
            <Tile size={28} radius="50%"><Mark size={20} mode="white" /></Tile>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 12 }}>
              <Mark size={44} />
              <span className="display" style={{ fontSize: 30, lineHeight: 1 }}>Athena</span>
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
              <Tile size={38} radius="50%"><Mark size={27} mode="white" /></Tile>
              <span className="display" style={{ fontSize: 22, lineHeight: 1 }}>Athena</span>
            </span>
          </div>
        </div>
      ))}
    </section>
  );
}

export default function Page() {
  return (
    <main>
      <Row />
      <Row dark />
    </main>
  );
}

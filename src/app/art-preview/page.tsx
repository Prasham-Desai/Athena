'use client';

// Temporary review page for the illustration set. Removed before hand-off.
import { PageArt, FooterArt, FrontispieceArt, OwlArt, type ArtName } from '@/components/brand/art';
import { Logo, LogoBadge } from '@/components/brand/logo';

const NAMES: ArtName[] = ['subjects', 'revisions', 'planner', 'notes', 'exams', 'analytics', 'settings', 'stories'];

export default function ArtPreview() {
  return (
    <div className="space-y-6">
      <div className="card flex flex-wrap items-center gap-8 p-6">
        <LogoBadge size="xl" /><LogoBadge size="lg" /><LogoBadge size="md" /><LogoBadge size="sm" /><Logo size="lg" tagline /><Logo size="md" /><Logo size="sm" /><img src="/logo.svg" alt="" width={64} height={64} /><img src="/logo.svg" alt="" width={24} height={24} /><img src="/pwa-icon.svg" alt="" width={96} height={96} />
      </div>
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {NAMES.map((name) => (
          <div key={name} className="card p-4"><p className="eyebrow">{name}</p><PageArt name={name} /></div>
        ))}
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <div className="card p-4"><FrontispieceArt /></div>
        <div className="card p-4"><OwlArt className="w-48" /></div>
      </div>
      <div className="card h-48 overflow-hidden"><FooterArt /></div>
    </div>
  );
}

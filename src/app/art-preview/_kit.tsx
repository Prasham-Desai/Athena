'use client';

// Temporary review kit for the subject banners. Removed before hand-off.
import type { ComponentType } from 'react';
import { subjectStyle } from '@/lib/subject-display';

export interface ArtItem {
  name: string;
  color: string;
  Art: ComponentType<{ className?: string }>;
}

function Panel({ items, dark }: { items: ArtItem[]; dark?: boolean }) {
  return (
    <section className={dark ? 'dark' : undefined} style={{ background: 'var(--paper)', color: 'var(--ink)', padding: 24 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 24 }}>
        {items.map(({ name, color, Art }) => (
          <div key={name} className="subject-art" style={subjectStyle(color)}>
            {/* Large: the subject page header */}
            <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '12px 20px', overflow: 'hidden' }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p className="eyebrow">Large · {color}</p>
                <p className="display text-2xl">{name}</p>
              </div>
              <div style={{ width: 380, flexShrink: 0 }}><Art /></div>
            </div>
            {/* Small: the subject card banner */}
            <div className="card" style={{ marginTop: 12, overflow: 'hidden', padding: 0, width: 340 }}>
              <div style={{ height: 132, background: 'var(--sa-soft)', display: 'flex', justifyContent: 'flex-end' }}>
                <div style={{ width: 231, flexShrink: 0 }}><Art /></div>
              </div>
              <div style={{ padding: '10px 14px' }} className="text-sm font-semibold">Small · {name}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function ArtSheet({ items }: { items: ArtItem[] }) {
  return (
    <main>
      <Panel items={items} />
      <Panel items={items} dark />
    </main>
  );
}

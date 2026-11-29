'use client';

import { useState } from 'react';
import {
  Layers,
  ExternalLink,
  BookOpen,
  CheckCircle2,
} from '@/components/ui/icons';
import { PageHeader } from '@/components/shared/page-header';
import { SegmentedControl, type SegmentOption } from '@/components/ui/segmented-control';
import { Reveal } from '@/components/ui/reveal';
import { AnatomyViewer } from '@/components/anatomy/anatomy-viewer';
import {
  ANATOMY_GENDER_CONFIGS,
  type AnatomyGender,
} from '@/components/anatomy/anatomy-config';
import { cn } from '@/lib/utils';

/** Male / Female choices: a short name on phones, the full label from tablet up. */
const GENDER_OPTIONS: SegmentOption<AnatomyGender>[] = (['male', 'female'] as AnatomyGender[]).map((gender) => {
  const config = ANATOMY_GENDER_CONFIGS[gender];
  return {
    value: gender,
    ariaLabel: config.label,
    label: (
      <span className="flex items-center gap-1.5">
        <span className="capitalize sm:hidden">{config.gender}</span>
        <span className="hidden sm:inline">{config.label}</span>
        <span className="count" aria-hidden="true">{config.badge}</span>
      </span>
    ),
  };
});

export default function AnatomyPage() {
  const [selectedGender, setSelectedGender] = useState<AnatomyGender>('male');
  const genderConfig = ANATOMY_GENDER_CONFIGS[selectedGender];

  // Active system selection
  const [activeSystemId, setActiveSystemId] = useState<string>(
    genderConfig.systems[0]?.id || ''
  );

  const activeSystem =
    genderConfig.systems.find((s) => s.id === activeSystemId) ||
    genderConfig.systems[0];

  /**
   * Handle switching between Male and Female anatomy intelligently
   */
  const handleGenderSwitch = (targetGender: AnatomyGender) => {
    if (targetGender === selectedGender) return;

    const targetConfig = ANATOMY_GENDER_CONFIGS[targetGender];
    const currentSystemKey = activeSystem?.systemKey;
    const matchedSystem = targetConfig.systems.find(
      (s) => s.systemKey === currentSystemKey
    );

    setSelectedGender(targetGender);
    if (matchedSystem) {
      setActiveSystemId(matchedSystem.id);
    } else {
      setActiveSystemId(targetConfig.systems[0].id);
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Page Header */}
      <PageHeader
        title="Human Anatomy Lab"
        description="Explore the human body through interactive 3D anatomy."
      >
        <a
          href="https://www.biodigital.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-outline btn-sm"
        >
          <span>Powered by BioDigital Human™</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </PageHeader>

      {/* Controls and the viewer share one card. It only fades in: a transform on
          an ancestor would re-anchor the viewer's fullscreen dialogs, and the
          live 3D frame must never be remounted by an entrance wrapper. */}
      <section className="card animate-fade overflow-hidden [animation-delay:120ms]" aria-label="3D anatomy viewer">
        {/* Top Controls: Male/Female Selector + Regional Systems */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-3 sm:p-4">
          {/* Male vs Female Anatomy */}
          <SegmentedControl
            value={selectedGender}
            onChange={handleGenderSwitch}
            options={GENDER_OPTIONS}
            layoutId="anatomy-gender-active"
            ariaLabel="Anatomy Gender Selection"
          />

          {/* Regional Systems for the active gender (scrolls inside itself on phones) */}
          {genderConfig.systems.length > 1 && (
            <div className="flex min-w-0 max-w-full items-center gap-2.5">
              <span className="eyebrow hidden shrink-0 md:inline">System</span>
              <SegmentedControl
                value={activeSystem.id}
                onChange={setActiveSystemId}
                options={genderConfig.systems.map((sys) => ({ value: sys.id, label: sys.name }))}
                layoutId="anatomy-system-active"
                ariaLabel="Body system"
                className="min-w-0"
              />
            </div>
          )}
        </div>

        {/* Interactive 3D Anatomy Viewer */}
        {activeSystem && (
          <AnatomyViewer
            system={activeSystem}
            genderLabel={genderConfig.label}
          />
        )}
      </section>

      {/* Anatomical Structures & Rachana Sharir Clinical Guide */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Active System Focus + Major Structures Explorable */}
        <Reveal className="min-w-0 lg:col-span-7">
          <section className="card group h-full p-5 sm:p-7" aria-labelledby="anatomy-system-heading">
            <div className="flex items-start gap-4">
              <span className={cn('orb', `tone-${genderConfig.tone}`)} aria-hidden="true">
                <Layers weight="fill" />
              </span>
              <div className="min-w-0">
                <p className="eyebrow mb-1.5 text-gold-ink">{genderConfig.label}</p>
                <h2 id="anatomy-system-heading" className="display text-2xl text-ink wrap-anywhere">
                  {activeSystem?.name}
                </h2>
                <p className="mt-2 text-sm text-ink-soft">
                  {activeSystem?.description}
                </p>
              </div>
            </div>

            <div className="mt-6 border-t border-line pt-5">
              <h3 className="display text-lg text-ink">Key Structures</h3>
              <p className="mt-1 text-sm text-ink-soft">Available in this 3D model</p>
              <ul className="mt-4 grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
                {activeSystem?.structures.map((struct, idx) => (
                  <li key={idx} className="flex min-w-0 items-start gap-2.5 text-sm text-ink">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sage" weight="fill" aria-hidden="true" />
                    <span className="min-w-0 wrap-anywhere">{struct}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </Reveal>

        {/* BAMS / Rachana Sharir Correlation Guide */}
        <Reveal delay={0.08} className="min-w-0 lg:col-span-5">
          <section className="card group h-full p-5 sm:p-7" aria-labelledby="anatomy-rachana-heading">
            <div className="flex items-start gap-4">
              <span className="orb tone-gold" aria-hidden="true">
                <BookOpen weight="fill" />
              </span>
              <div className="min-w-0">
                <p className="eyebrow mb-1.5 text-gold-ink">Ayurvedic Anatomy Correlation</p>
                <h2 id="anatomy-rachana-heading" className="display text-2xl text-ink">
                  Rachana Sharir Focus
                </h2>
              </div>
            </div>
            <p className="mt-5 text-sm text-ink-soft">
              Use 3D anatomical exploration to correlate Asthi Sharir (osteology), Sandhi Sharir (arthrology), Peshi Sharir (myology), Sira/Dhamani (angio/neurology), and Marma locations with modern anatomical structures.
            </p>
          </section>
        </Reveal>
      </div>
    </div>
  );
}

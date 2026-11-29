'use client';
// Temporary review page. Removed before hand-off.
import { ArtSheet } from '../_kit';
import { SwasthavrittaArt, RachanaArt, KriyaArt, PadarthaArt, SanskritArt, ResearchArt, GeneralArt } from '@/components/brand/subject-art/set-c';

export default function Page() {
  return (
    <ArtSheet
      items={[
        { name: 'Swasthavritta & Yoga', color: '#e8743b', Art: SwasthavrittaArt },
        { name: 'Rachana Sharir', color: '#8a6a7a', Art: RachanaArt },
        { name: 'Kriya Sharir', color: '#d0457b', Art: KriyaArt },
        { name: 'Padartha Vigyan', color: '#8c5ad6', Art: PadarthaArt },
        { name: 'Sanskrit', color: '#3f8fb8', Art: SanskritArt },
        { name: 'Research & Statistics', color: '#2f9c8f', Art: ResearchArt },
        { name: 'Any other subject', color: '#b23a7a', Art: GeneralArt },
      ]}
    />
  );
}

'use client';
// Temporary review page. Removed before hand-off.
import { ArtSheet } from '../_kit';
import { SamhitaArt, KayachikitsaArt, ShalyaArt, ShalakyaArt, PrasutiArt, KaumarArt } from '@/components/brand/subject-art/set-a';

export default function Page() {
  return (
    <ArtSheet
      items={[
        { name: 'Charak Samhita', color: '#c9982f', Art: SamhitaArt },
        { name: 'Kayachikitsa', color: '#2f9c8f', Art: KayachikitsaArt },
        { name: 'Shalya Tantra', color: '#d9553f', Art: ShalyaArt },
        { name: 'Shalakya Tantra', color: '#5b6fd6', Art: ShalakyaArt },
        { name: 'Prasuti Tantra & Stree Roga', color: '#d0457b', Art: PrasutiArt },
        { name: 'Kaumarbhritya', color: '#8c5ad6', Art: KaumarArt },
      ]}
    />
  );
}

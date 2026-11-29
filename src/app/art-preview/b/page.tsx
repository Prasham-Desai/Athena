'use client';
// Temporary review page. Removed before hand-off.
import { ArtSheet } from '../_kit';
import { PanchakarmaArt, AtyaikArt, AgadArt, DravyagunaArt, RasashastraArt, RogaNidanArt } from '@/components/brand/subject-art/set-b';

export default function Page() {
  return (
    <ArtSheet
      items={[
        { name: 'Panchakarma', color: '#c9982f', Art: PanchakarmaArt },
        { name: 'Atyaik Chikitsa', color: '#d9553f', Art: AtyaikArt },
        { name: 'Agad Tantra', color: '#7a9a3f', Art: AgadArt },
        { name: 'Dravyaguna Vigyan', color: '#4c8c74', Art: DravyagunaArt },
        { name: 'Rasashastra', color: '#e8743b', Art: RasashastraArt },
        { name: 'Roga Nidan', color: '#5b6fd6', Art: RogaNidanArt },
      ]}
    />
  );
}

import { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Athena',
    short_name: 'Athena',
    description: 'A premium study management dashboard for tracking subjects, revisions, daily planning, and analytics.',
    start_url: '/dashboard',
    display: 'standalone',
    background_color: '#FBF4F0',
    theme_color: '#7A2A5E',
    icons: [
      {
        src: '/pwa-icon.svg',
        sizes: '192x192 512x512',
        type: 'image/svg+xml',
      },
      {
        src: '/pwa-icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'maskable'
      }
    ],
  };
}

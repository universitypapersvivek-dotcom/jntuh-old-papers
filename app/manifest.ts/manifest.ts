import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'JNTUH OLD PAPERS',
    short_name: 'JNTUH Papers',
    description: 'Gateway to Excellence - Previous JNTUH University Question Papers',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#1b365d',
    icons: [
      {
        src: '/logo.png',
        sizes: 'any',
        type: 'image/png',
      },
    ],
  };
}
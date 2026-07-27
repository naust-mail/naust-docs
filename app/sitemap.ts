import type { MetadataRoute } from 'next';
import { source, jmapSource } from '@/app/source';
import { baseUrl } from '@/app/site';

// Required so the route is emitted as a static file under `output: 'export'`.
export const dynamic = 'force-static';

// Emits sitemap.xml at build time. Compatible with `output: 'export'` because it
// reads only static content (the homepage plus every fumadocs page).
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [...source.getPages(), ...jmapSource.getPages()].map((page) => ({
    url: `${baseUrl}${page.url}`,
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }));

  return [
    {
      url: baseUrl,
      changeFrequency: 'monthly',
      priority: 1,
    },
    ...pages,
  ];
}

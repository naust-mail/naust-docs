import type { MetadataRoute } from 'next';
import { baseUrl } from '@/app/site';

// Required so the route is emitted as a static file under `output: 'export'`.
export const dynamic = 'force-static';

// Emits robots.txt at build time: allow all crawlers, point them at the sitemap.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}

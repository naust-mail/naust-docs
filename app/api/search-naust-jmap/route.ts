import { jmapSource } from '../../source';
import { createFromSource } from 'fumadocs-core/search/server';

export const revalidate = false;

export const { staticGET: GET } = createFromSource(jmapSource, {
  buildIndex: (page) => ({
    id: page.url,
    title: page.data.title,
    url: page.url,
    // Strip paragraph content, keep headings only - much smaller index
    structuredData: {
      headings: page.data.structuredData.headings,
      contents: page.data.structuredData.headings.map((h: { id: string; content: string }) => ({
        heading: h.id,
        content: '',
      })),
    },
  }),
});

import { docs, jmapDocs } from '@/.source/server';
import { loader } from 'fumadocs-core/source';

export const source = loader({
  baseUrl: '/docs',
  source: docs.toFumadocsSource(),
});

export const jmapSource = loader({
  baseUrl: '/naust-jmap',
  source: jmapDocs.toFumadocsSource(),
});

import { createMDX } from 'fumadocs-mdx/next';

const withMDX = createMDX();

/** @type {import('next').NextConfig} */
const isProd = process.env.NODE_ENV === 'production';

const config = {
  output: isProd ? 'export' : undefined,
  images: { unoptimized: true },
  reactStrictMode: true,
  turbopack: {
    resolveAlias: {
      'fumadocs-ui/components/callout': './app/components/Callout.tsx',
    },
  },
};

export default withMDX(config);

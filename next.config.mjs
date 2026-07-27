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
      fs: './lib/empty-node-shim.js',
      path: './lib/empty-node-shim.js',
    },
  },
};

export default withMDX(config);

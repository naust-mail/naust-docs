import { createMDX } from 'fumadocs-mdx/next';

const withMDX = createMDX();

/** @type {import('next').NextConfig} */
const isProd = process.env.NODE_ENV === 'production';

const config = {
  output: isProd ? 'export' : undefined,
  // basePath only applies on GitHub Pages - in dev the site is at localhost:3000/
  basePath: isProd ? '' : '',
  images: { unoptimized: true },
  reactStrictMode: true,
  webpack(webpackConfig) {
    webpackConfig.resolve.alias['fumadocs-ui/components/callout'] =
      new URL('./app/components/Callout.tsx', import.meta.url).pathname;
    return webpackConfig;
  },
};

export default withMDX(config);

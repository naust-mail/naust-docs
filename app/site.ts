// Canonical production origin the site is served from. Single source of truth
// for sitemap.ts, robots.ts, and any absolute-URL construction. Intentionally
// hardcoded to the production domain so preview deploys never advertise their
// own URL to crawlers.
export const baseUrl = 'https://naust.email';

// Product name, used as the SEO site name and title-template suffix.
export const siteName = 'Naust';

// Default meta description for pages that do not set their own.
export const siteDescription =
  'Naust is a self-hosted email server: sending, receiving, spam filtering, DNS, TLS, calendars, contacts, and webmail, all under one admin panel.';

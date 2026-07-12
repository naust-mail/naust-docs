import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Geist, JetBrains_Mono } from 'next/font/google';
import { RootProvider } from 'fumadocs-ui/provider/next';
import './globals.css';
import { baseUrl, siteName, siteDescription } from '@/app/site';

const geist = Geist({ subsets: ['latin'], variable: '--font-geist-sans' });
const jetbrainsMono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-geist-mono' });

// Site-wide SEO defaults. metadataBase resolves any relative URLs (e.g. OG tags)
// against the canonical origin; the title template suffixes every child page's
// title with the site name, while the homepage supplies its own absolute title.
export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: siteName,
    template: `%s | ${siteName}`,
  },
  description: siteDescription,
  openGraph: {
    type: 'website',
    siteName,
    url: baseUrl,
    title: siteName,
    description: siteDescription,
    locale: 'en_US',
  },
  twitter: {
    card: 'summary',
    title: siteName,
    description: siteDescription,
  },
};

type Props = {
  children: ReactNode;
};

export default function RootLayout({ children }: Props) {
  return (
    <html lang="en" suppressHydrationWarning className={`${geist.variable} ${jetbrainsMono.variable}`}>
      <body className="font-sans">
        <RootProvider
          theme={{ defaultTheme: 'dark' }}
          search={{ options: { type: 'static' } }}
        >
            {children}
        </RootProvider>
      </body>
    </html>
  );
}

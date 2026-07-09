import type { ReactNode } from 'react';
import { Geist, JetBrains_Mono } from 'next/font/google';
import { RootProvider } from 'fumadocs-ui/provider';
import 'fumadocs-ui/style.css';
import './globals.css';

const geist = Geist({ subsets: ['latin'], variable: '--font-sans' });
const jetbrainsMono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono' });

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

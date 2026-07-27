'use client';

import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { RootProvider } from 'fumadocs-ui/provider/next';

type Props = {
  children: ReactNode;
};

// Scopes the search index to whichever doc set the reader is currently in,
// instead of searching across both. /naust-jmap gets its own index; everything
// else (including /docs) uses the default one.
export function AppSearchProvider({ children }: Props) {
  const pathname = usePathname();
  const api = pathname.startsWith('/naust-jmap') ? '/api/search-naust-jmap' : '/api/search';

  return (
    <RootProvider theme={{ defaultTheme: 'dark' }} search={{ options: { type: 'static', api } }}>
      {children}
    </RootProvider>
  );
}

import type { LayoutTab } from 'fumadocs-ui/layouts/shared';
import { Mail, Terminal } from 'lucide-react';

// Root toggle shown in the sidebar for switching between the site's doc sets.
// Shared by app/docs/layout.tsx and app/naust-jmap/layout.tsx so both render
// the same switcher.
export const docTabs: LayoutTab[] = [
  {
    title: 'Naust',
    description: 'Self-hosted email server',
    url: '/docs',
    icon: <Mail className="size-full" />,
  },
  {
    title: 'Naust JMAP',
    description: 'JMAP server runtime',
    url: '/naust-jmap',
    icon: <Terminal className="size-full" />,
  },
];

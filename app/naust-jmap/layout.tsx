import type { ReactNode } from 'react';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { jmapSource } from '@/app/source';
import { docTabs } from '@/app/doc-tabs';

type Props = {
  children: ReactNode;
};

export default function Layout({ children }: Props) {
  return (
    <DocsLayout
      tree={jmapSource.pageTree}
      tabs={docTabs}
      nav={{
        title: 'Naust',
        url: '/',
      }}
      githubUrl="https://github.com/naust-mail/naust-jmap"
    >
      {children}
    </DocsLayout>
  );
}

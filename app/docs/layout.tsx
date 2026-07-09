import type { ReactNode } from 'react';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { source } from '@/app/source';

type Props = {
  children: ReactNode;
};

export default function Layout({ children }: Props) {
  return (
    <DocsLayout
      tree={source.pageTree}
      nav={{
        title: 'Naust',
        url: '/',
      }}
      githubUrl="https://github.com/naust-mail/naust"
    >
      {children}
    </DocsLayout>
  );
}

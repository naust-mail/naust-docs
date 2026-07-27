import Link from 'next/link';
import { DocsPage, DocsBody, DocsTitle, DocsDescription } from 'fumadocs-ui/page';
import { jmapSource } from '@/app/source';

export default function NotFound() {
  // Use the first page of each top-level folder as the section entry point
  const sections = jmapSource.pageTree.children.flatMap((node) => {
    if (node.type === 'folder' && node.children.length > 0) {
      const first = node.children.find((c) => c.type === 'page');
      if (first && first.type === 'page') {
        const page = jmapSource.getPage(first.url.replace(/^\/docs\/?/, '').split('/').filter(Boolean));
        return [{ name: node.name, url: first.url, description: page?.data.description }];
      }
    }
    if (node.type === 'page') {
      const page = jmapSource.getPage(node.url.replace(/^\/docs\/?/, '').split('/').filter(Boolean));
      return [{ name: node.name, url: node.url, description: page?.data.description }];
    }
    return [];
  });

  return (
    <DocsPage>
      <div className="pb-6 mb-6 border-b border-fd-border">
        <DocsTitle className="text-4xl font-bold tracking-tight mb-3">
          Page not found
        </DocsTitle>
        <DocsDescription className="text-base mb-0">
          This page doesn't exist or may have moved.
        </DocsDescription>
      </div>
      <DocsBody>
        <p className="text-fd-muted-foreground text-sm leading-relaxed">
          Try the search bar above, or browse one of these sections:
        </p>
        <ul className="mt-4 space-y-2 not-prose">
          {sections.map(({ name, url, description }) => (
            <li key={url}>
              <Link
                href={url}
                className="flex flex-col gap-0.5 rounded-lg border border-fd-border bg-fd-card px-4 py-3 text-sm transition-colors hover:bg-fd-accent"
              >
                <span className="font-medium text-fd-foreground">{name}</span>
                {description ? (
                  <span className="text-fd-muted-foreground text-xs">{description}</span>
                ) : null}
              </Link>
            </li>
          ))}
        </ul>
      </DocsBody>
    </DocsPage>
  );
}

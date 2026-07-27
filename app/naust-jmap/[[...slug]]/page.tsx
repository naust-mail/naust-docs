import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { DocsPage, DocsBody, DocsTitle, DocsDescription } from 'fumadocs-ui/page';
import defaultMdxComponents from 'fumadocs-ui/mdx';
import { jmapSource } from '@/app/source';
import { baseUrl } from '@/app/site';

type Props = {
  params: Promise<{ slug?: string[] }>;
};

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const page = jmapSource.getPage(slug);
  if (!page) notFound();

  const MDX = page.data.body;

  return (
    <DocsPage toc={page.data.toc} full={page.data.full}>
      <div className="pb-6 mb-6 border-b border-fd-border">
        <DocsTitle className="text-4xl font-bold tracking-tight mb-3">
          {page.data.title}
        </DocsTitle>
        <DocsDescription className="text-base mb-0">
          {page.data.description}
        </DocsDescription>
      </div>
      <DocsBody>
        <MDX components={defaultMdxComponents} />
      </DocsBody>
    </DocsPage>
  );
}

export async function generateStaticParams() {
  return jmapSource.generateParams();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = jmapSource.getPage(slug);
  if (!page) notFound();

  const url = `${baseUrl}${page.url}`;
  return {
    title: page.data.title,
    description: page.data.description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      url,
      title: page.data.title,
      description: page.data.description,
    },
  };
}

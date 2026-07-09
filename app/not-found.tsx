import Link from 'next/link';
import { DocsIcon, GitHubIcon } from './components/icons';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col">
      <nav className="sticky top-0 z-50 border-b border-white/5 bg-[#09090b]/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
          <span className="text-sm font-semibold tracking-tight">Naust</span>
          <div className="flex items-center gap-5 text-sm text-zinc-400">
            <Link href="/docs" className="hover:text-zinc-100 transition-colors" aria-label="Docs">
              <DocsIcon className="h-4 w-4" />
            </Link>
            <a href="https://github.com/naust-mail/naust" className="hover:text-zinc-100 transition-colors" target="_blank" rel="noopener noreferrer" aria-label="GitHub">
              <GitHubIcon className="h-[18px] w-[18px]" />
            </a>
          </div>
        </div>
      </nav>

      <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-indigo-400">404</p>
        <h1 className="mb-4 text-5xl font-bold tracking-tight leading-[1.1] md:text-6xl">
          Page{' '}
          <span className="bg-gradient-to-r from-indigo-300 to-violet-300 bg-clip-text text-transparent">
            not found.
          </span>
        </h1>
        <p className="mb-10 max-w-sm text-base text-zinc-500 leading-relaxed">
          This page doesn't exist or was moved.
        </p>
        <div className="flex gap-3">
          <Link
            href="/"
            className="rounded-full border border-white/20 bg-black/30 px-5 py-2 text-sm font-semibold text-zinc-200 transition-colors hover:bg-black/50"
          >
            Home
          </Link>
          <Link
            href="/docs"
            className="rounded-full bg-indigo-500 px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-900/50 transition-colors hover:bg-indigo-400"
          >
            Docs
          </Link>
        </div>
      </div>

      <footer className="border-t border-white/5 bg-[#07070a]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
          <span className="text-xs text-zinc-600">&copy; {new Date().getFullYear()} boomboompower. MIT licensed.</span>
          <div className="flex items-center gap-4">
            <Link href="/docs" className="text-zinc-600 transition-colors hover:text-zinc-400" aria-label="Docs">
              <DocsIcon className="h-4 w-4" />
            </Link>
            <a href="https://github.com/naust-mail/naust" className="text-zinc-600 transition-colors hover:text-zinc-400" target="_blank" rel="noopener noreferrer" aria-label="GitHub">
              <GitHubIcon className="h-4 w-4" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

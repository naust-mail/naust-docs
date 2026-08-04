import type { Metadata } from 'next';
import Link from 'next/link';
import { ParticleBackground } from './components/ParticleBackground';
import { AdminPreview } from './components/AdminPreview';
import { DocsIcon, GitHubIcon } from './components/icons';
import { baseUrl, siteName } from './site';

// Homepage gets its own descriptive title (absolute, so it is not suffixed by
// the layout template) and a canonical URL pointing at the site root.
export const metadata: Metadata = {
  title: {
    absolute: `${siteName} - Self-hosted email server`,
  },
  alternates: {
    canonical: baseUrl,
  },
};

const FEATURES = [
  { title: 'PHP-free by default',   desc: 'Rav is Rust, FileBrowser is Go, Radicale is Python. The whole non-mail stack, rebuilt without it.' },
  { title: 'Auth your way',          desc: 'Password, TOTP, or hardware passkeys - your choice. All supported natively, nothing extra to configure.' },
  { title: 'Flexible deployment',    desc: 'Docker or bare metal - your call. Isolated containers when you want them, a single machine when you don\'t.' },
  { title: 'Rebuilt admin panel',   desc: 'Built from scratch with Vue 3 and TypeScript. Dark mode, full REST API, no legacy baggage.' },
  { title: 'Auto-configured DNS',   desc: 'SPF, DKIM, DMARC, DNSSEC, DANE, and MTA-STS set automatically on first run. No manual zone editing.' },
  { title: 'Modern IMAP stack',     desc: 'Full Dovecot 2.4 support with correct plugin config, sieve scripting, and updated TLS defaults.' },
];

export default function HomePage() {
  return (
      <div className="min-h-screen bg-[#09090b] text-zinc-100">

        {/* Navbar */}
        <nav className="sticky top-0 z-50 border-b border-white/5 bg-[#09090b]/80 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold tracking-tight">Naust</span>
            </div>
            <div className="flex items-center gap-5 text-sm text-zinc-400">
              <Link href="/docs" className="hover:text-zinc-100 transition-colors" aria-label="Docs">
                <DocsIcon className="h-4 w-4 -mt-px" />
              </Link>
              <a
                  href="https://github.com/naust-mail/naust"
                  className="hover:text-zinc-100 transition-colors"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub"
              >
                <GitHubIcon className="h-[18px] w-[18px]" />
              </a>
            </div>
          </div>
        </nav>

        <main>
          {/* Hero */}
          <section className="relative overflow-hidden">
            <ParticleBackground />
            <div className="pointer-events-none absolute bottom-0 inset-x-0 h-40 z-10" style={{ background: 'linear-gradient(to bottom, transparent, #09090b)' }} />

            <div className="relative z-10 mx-auto max-w-6xl px-6 pt-28 pb-24">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/30 px-3 py-1 text-xs text-zinc-400 backdrop-blur-sm">
                Own your inbox.
              </div>

              <h1 className="mb-5 max-w-2xl text-5xl font-bold tracking-tight leading-[1.1] drop-shadow-lg md:text-6xl lg:text-7xl">
                Your email stack,{' '}
                <span className="bg-gradient-to-r from-indigo-300 to-violet-300 bg-clip-text text-transparent">
              your choices.
            </span>
              </h1>

              <p className="mb-10 max-w-lg text-lg text-zinc-300 leading-relaxed drop-shadow">
                Pick what runs on your box. Docker or bare metal.
                The rest configures itself.
              </p>

              <div className="flex flex-wrap gap-3">
                <Link
                    href="/docs/getting-started/introduction"
                    className="rounded-full bg-indigo-500 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-900/50 transition-colors hover:bg-indigo-400"
                >
                  Get Started
                </Link>
                <Link
                    href="/docs"
                    className="rounded-full border border-white/20 bg-black/30 px-6 py-2.5 text-sm font-semibold text-zinc-200 backdrop-blur-sm transition-colors hover:bg-black/50"
                >
                  Browse Docs
                </Link>
              </div>
            </div>
          </section>

          {/* Bento sections */}
          <div className="mx-auto max-w-6xl px-6 pb-20 flex flex-col gap-0">

            {/* Intro text + admin preview */}
            <div className="flex flex-col gap-10">
              <p className="text-balance px-2 py-2 text-center text-base text-zinc-400 md:text-lg">
                A modern fork of Mail-in-a-Box.{' '}
                <span className="text-zinc-300">One command to start</span>.{' '}
                No cloud dependency. No vendor lock-in.{' '}
                <span className="text-zinc-300">No PHP unless you want it.</span>{' '}
                Works however you need it to.
              </p>

              <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0d0d10]">
                <AdminPreview />
              </div>
            </div>

            <hr className="border-white/[0.06] my-6" />

            {/* Feature bento grid */}
            <h2 className="sr-only">Features</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map(f => (
                  <div
                      key={f.title}
                      className="rounded-2xl border border-white/[0.07] bg-[#0d0d10] p-5 transition-colors hover:bg-[#111115]"
                  >
                    <h3 className="mb-2 font-semibold text-zinc-100">{f.title}</h3>
                    <p className="text-sm text-zinc-400 leading-relaxed">{f.desc}</p>
                  </div>
              ))}
            </div>

            <hr className="border-white/[0.06] my-6" />

            {/* Install section */}
            <div className="grid gap-4 lg:grid-cols-2">

              <div className="rounded-2xl border border-white/[0.07] bg-[#0d0d10] p-8 flex flex-col justify-between">
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-indigo-400">Deploy</p>
                  <h2 className="mb-3 text-2xl font-bold tracking-tight">Full stack. One script.</h2>
                  <p className="text-sm text-zinc-400 leading-relaxed">
                    Fresh Ubuntu LTS, a domain you control, and five minutes.
                    Everything validated before going live. Safe to re-run at any time.
                  </p>
                </div>
                <div className="mt-8">
                  <Link
                      href="/docs/getting-started/introduction"
                      className="rounded-full bg-indigo-500 px-5 py-2 text-sm font-semibold text-white shadow-md transition-colors hover:bg-indigo-400"
                  >
                    Read the guide
                  </Link>
                </div>
              </div>

              <div className="rounded-2xl border border-white/[0.07] bg-[#0d0d10] overflow-hidden font-mono text-sm">
                <div className="flex items-center gap-1.5 border-b border-white/[0.07] px-4 py-3">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: '#fca5a5' }} />
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: '#fcd34d' }} />
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: '#86efac' }} />
                  <span className="ml-3 text-xs text-zinc-600">setup/install.sh</span>
                </div>
                <div className="p-6 flex flex-col gap-2.5 text-[13px]">
                  <p>
                    <span className="text-zinc-600">$</span>{' '}
                    <span className="text-emerald-400">sudo</span>{' '}
                    <span className="text-zinc-300">setup/install.sh</span>
                  </p>
                  <p className="text-zinc-600">[+] Checking system requirements...</p>
                  <p className="text-zinc-600">[+] Configuring mail services...</p>
                  <p className="text-zinc-600">[+] Generating TLS certificates...</p>
                  <p className="text-zinc-600">[+] Configuring DKIM &amp; DMARC...</p>
                  <p>
                    <span className="text-emerald-500">[&#10003;]</span>{' '}
                    <span className="text-zinc-400">Admin panel ready at </span>
                    <span className="text-indigo-400">https://box.example.com/admin</span>
                  </p>
                </div>
              </div>

            </div>

            <hr className="border-white/[0.06] my-6" />

            {/* Open source CTA */}
            <div className="relative overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0d0d10] px-8 py-12 text-center">
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-indigo-500/5 to-transparent" />
              <div className="relative">
                <h2 className="mb-3 text-2xl font-bold tracking-tight">Open Source Forever.</h2>
                <p className="mx-auto mb-6 max-w-sm text-sm text-zinc-400 leading-relaxed">
                  Built on the shoulders of Mail-in-a-Box. MIT licensed.
                  Contributions welcome.
                </p>
                <div className="flex flex-wrap justify-center gap-3">
                  <a
                      href="https://github.com/naust-mail/naust"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-5 py-2 text-sm font-semibold text-zinc-200 transition-colors hover:bg-white/10"
                  >
                    <GitHubIcon className="h-4 w-4" />
                    View on GitHub
                  </a>
                  <Link
                      href="/docs"
                      className="rounded-full bg-indigo-500 px-5 py-2 text-sm font-semibold text-white shadow-md transition-colors hover:bg-indigo-400"
                  >
                    Read the Docs
                  </Link>
                </div>
              </div>
            </div>

          </div>
        </main>

        {/* Footer */}
        <footer className="border-t border-white/5 bg-[#07070a]">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
            <span className="text-xs text-zinc-600">&copy; {new Date().getFullYear()} boomboompower. MIT licensed.</span>
            <div className="flex items-center gap-4">
              <Link href="/docs" className="text-zinc-600 transition-colors hover:text-zinc-400" aria-label="Docs">
                <DocsIcon className="h-4 w-4 -mt-px" />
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

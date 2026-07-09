'use client';

import { useState } from 'react';

type WebmailChoice = 'rav' | 'roundcube' | 'snappymail' | 'cypht' | 'none';
type SpamChoice    = 'rspamd' | 'spamassassin';
type OptionalKey   = 'radicale' | 'filebrowser' | 'clamav';

// ── Descriptions (what it is, then the tradeoff) ──────────────────────────────

type Info = { label: string; what: string; tradeoff: string };

const INFO: Record<string, Info> = {
  rav:         { label: 'Rav',          what: 'A webmail client - lets users read and send email in a browser.',         tradeoff: 'Built in Rust. Fast, zero PHP, ships as a single binary. Recommended for new setups.' },
  roundcube:   { label: 'Roundcube',    what: 'A webmail client - lets users read and send email in a browser.',         tradeoff: 'PHP-based. The long-standing standard with a large plugin ecosystem.' },
  snappymail:  { label: 'SnappyMail',   what: 'A webmail client - lets users read and send email in a browser.',         tradeoff: 'PHP-based. Lightweight fork of RainLoop, modern interface.' },
  cypht:       { label: 'Cypht',        what: 'A webmail client - lets users read and send email in a browser.',         tradeoff: 'PHP-based. Modular by design - only loads what you enable.' },
  none:        { label: 'No webmail',   what: 'Skip the browser-based email client entirely.',                           tradeoff: 'Users connect via a desktop client (Thunderbird, Apple Mail) using IMAP instead.' },
  rspamd:      { label: 'rspamd',       what: 'A spam filter - scans incoming mail and blocks junk before it reaches your inbox.', tradeoff: 'Modern, fast, actively developed. The recommended default for new installs.' },
  spamassassin:{ label: 'SpamAssassin', what: 'A spam filter - scans incoming mail and blocks junk before it reaches your inbox.', tradeoff: 'The older, battle-tested standard. Heavier on resources but very well documented.' },
  radicale:    { label: 'Radicale',     what: 'A contacts and calendar server - syncs your address book and calendar across devices.', tradeoff: 'Lightweight Python server. Works with any CalDAV/CardDAV client.' },
  filebrowser: { label: 'FileBrowser',  what: 'A web-based file manager - lets you browse and manage files on your server through a browser.', tradeoff: 'Written in Go. Simple, fast, no dependencies.' },
  clamav:      { label: 'ClamAV',       what: 'An antivirus scanner - checks email attachments for malware before delivery.', tradeoff: 'Open source and widely used. Memory-heavy - expect ~500MB RAM overhead.' },
};

// ── Chip ──────────────────────────────────────────────────────────────────────

function Chip({ label, active, onClick, activeClass }: {
  label: string; active: boolean; onClick?: () => void; activeClass: string;
}) {
  const base = 'rounded-lg px-2.5 py-1 text-xs font-medium transition-all duration-150';
  if (!onClick) {
    return <span className={`${base} border border-white/6 bg-white/[0.025] text-zinc-600`}>{label}</span>;
  }
  return (
    <button
      onClick={onClick}
      className={[
        base,
        active
          ? activeClass
          : 'border border-transparent text-zinc-600 hover:text-zinc-300 hover:bg-white/[0.03] hover:border-white/8',
      ].join(' ')}
    >
      {label}
    </button>
  );
}

// ── Layer row ─────────────────────────────────────────────────────────────────

function Layer({ label, bar, labelColor = '', fixed = false, children }: {
  label: string; bar: string; labelColor?: string;
  fixed?: boolean; children: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-5 px-5 py-3.5">
      <div className={`w-0.5 self-stretch rounded-full ${bar}`} style={{ opacity: fixed ? 0.2 : 0.5 }} />
      <p className={`text-[9px] font-bold uppercase tracking-[0.15em] w-[72px] shrink-0 ${fixed ? 'text-zinc-600' : labelColor}`}>
        {label}
      </p>
      <div className="flex flex-wrap gap-1.5">
        {children}
      </div>
    </div>
  );
}

// ── Info panel ────────────────────────────────────────────────────────────────

function InfoPanel({ keys }: { keys: string[] }) {
  const items = keys.map(k => INFO[k]).filter(Boolean);
  if (!items.length) return null;
  return (
    <div className="flex flex-col gap-3 px-5 py-4 border-t border-white/5 bg-white/[0.01]">
      {items.map(info => (
        <div key={info.label} className="flex gap-3">
          <span className="text-xs font-semibold text-zinc-300 shrink-0 w-28">{info.label}</span>
          <p className="text-xs text-zinc-500 leading-relaxed">
            {info.what} <span className="text-zinc-600">{info.tradeoff}</span>
          </p>
        </div>
      ))}
    </div>
  );
}

// ── LayeredStack ──────────────────────────────────────────────────────────────

export function LayeredStack() {
  const [webmail,   setWebmail]   = useState<WebmailChoice>('rav');
  const [spam,      setSpam]      = useState<SpamChoice>('rspamd');
  const [optionals, setOptionals] = useState<Set<OptionalKey>>(new Set());

  function toggle(key: OptionalKey) {
    setOptionals(prev => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  }

  const EA = 'border border-emerald-500/35 bg-emerald-500/10 text-emerald-200';
  const AA = 'border border-amber-500/35   bg-amber-500/10   text-amber-200';
  const VA = 'border border-violet-500/35  bg-violet-500/10  text-violet-200';

  // All currently active selection keys for the info panel
  const activeKeys = [
    webmail,
    spam,
    ...(['radicale', 'filebrowser', 'clamav'] as OptionalKey[]).filter(k => optionals.has(k)),
  ];

  return (
    <div className="rounded-2xl border border-white/8 overflow-hidden divide-y divide-white/5 max-w-2xl">

      <Layer label="Webmail" bar="bg-emerald-400" labelColor="text-emerald-400">
        {([
          ['rav',        'Rav'        ],
          ['roundcube',  'Roundcube'  ],
          ['snappymail', 'SnappyMail' ],
          ['cypht',      'Cypht'      ],
          ['none',       'None'       ],
        ] as [WebmailChoice, string][]).map(([v, l]) => (
          <Chip key={v} label={l} active={webmail === v} activeClass={EA} onClick={() => setWebmail(v)} />
        ))}
      </Layer>

      <Layer label="Add-ons" bar="bg-violet-400" labelColor="text-violet-400">
        {([
          ['radicale',    'Radicale'   ],
          ['filebrowser', 'FileBrowser'],
          ['clamav',      'ClamAV'     ],
        ] as [OptionalKey, string][]).map(([k, l]) => (
          <Chip key={k} label={l} active={optionals.has(k)} activeClass={VA} onClick={() => toggle(k)} />
        ))}
      </Layer>

      <Layer label="Spam Filter" bar="bg-amber-400" labelColor="text-amber-400">
        {([
          ['rspamd',       'rspamd'      ],
          ['spamassassin', 'SpamAssassin'],
        ] as [SpamChoice, string][]).map(([v, l]) => (
          <Chip key={v} label={l} active={spam === v} activeClass={AA} onClick={() => setSpam(v)} />
        ))}
      </Layer>

      <Layer label="Core Mail" bar="bg-indigo-400" fixed>
        {['Postfix', 'Dovecot'].map(s => (
          <Chip key={s} label={s} active={false} activeClass="" />
        ))}
      </Layer>

      <Layer label="Network" bar="bg-zinc-500" fixed>
        {['nginx', 'NSD', 'Unbound', 'fail2ban', "Let's Encrypt"].map(s => (
          <Chip key={s} label={s} active={false} activeClass="" />
        ))}
      </Layer>

      {/* Info panel - updates on every selection change */}
      <InfoPanel keys={activeKeys} />

    </div>
  );
}

'use client';

import { useState } from 'react';
import { NetworkDiagram } from './NetworkDiagram';

type WebmailChoice = 'rav' | 'roundcube' | 'snappymail' | 'cypht' | 'none';
type SpamChoice    = 'rspamd' | 'spamassassin';
type OptionalKey   = 'radicale' | 'filebrowser' | 'clamav';

// ── Selector ──────────────────────────────────────────────────────────────────

type ChipColor = 'emerald' | 'amber' | 'violet';

const ACTIVE: Record<ChipColor, string> = {
  emerald: 'bg-emerald-500/12 text-emerald-300',
  amber:   'bg-amber-500/12   text-amber-300',
  violet:  'bg-violet-500/12  text-violet-300',
};

type Option<T extends string> = { value: T; label: string };

type SelectorProps<T extends string> = {
  label: string;
  options: Option<T>[];
  color: ChipColor;
} & (
  | { multi: false; value: T;       onChange: (v: T) => void }
  | { multi: true;  value: Set<T>;  onChange: (v: T) => void }
);

function Selector<T extends string>({ label, options, color, multi, value, onChange }: SelectorProps<T>) {
  const isActive = (v: T) => multi ? (value as Set<T>).has(v) : value === v;

  return (
    <div className="flex items-baseline gap-4">
      <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-zinc-600 shrink-0 w-20 text-right">{label}</p>
      <div className="flex flex-wrap gap-1">
        {options.map(opt => (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            className={[
              'rounded-lg px-2.5 py-1 text-sm font-medium transition-all duration-150',
              isActive(opt.value) ? ACTIVE[color] : 'text-zinc-500 hover:text-zinc-200',
            ].join(' ')}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}

// ── Data ──────────────────────────────────────────────────────────────────────

const WEBMAIL_OPTS: Option<WebmailChoice>[] = [
  { value: 'rav',        label: 'Rav'         },
  { value: 'roundcube',  label: 'Roundcube'   },
  { value: 'snappymail', label: 'SnappyMail'  },
  { value: 'cypht',      label: 'Cypht'       },
  { value: 'none',       label: 'None'        },
];

const SPAM_OPTS: Option<SpamChoice>[] = [
  { value: 'rspamd',       label: 'rspamd'       },
  { value: 'spamassassin', label: 'SpamAssassin' },
];

const ADDON_OPTS: Option<OptionalKey>[] = [
  { value: 'radicale',    label: 'Radicale'    },
  { value: 'filebrowser', label: 'FileBrowser' },
  { value: 'clamav',      label: 'ClamAV'      },
];

// ── StackBuilder ──────────────────────────────────────────────────────────────

export function StackBuilder() {
  const [webmail,   setWebmail]   = useState<WebmailChoice>('rav');
  const [spam,      setSpam]      = useState<SpamChoice>('rspamd');
  const [optionals, setOptionals] = useState<Set<OptionalKey>>(new Set());

  function toggleOptional(key: OptionalKey) {
    setOptionals(prev => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2.5">
        <Selector label="Webmail"      options={WEBMAIL_OPTS} color="emerald" multi={false} value={webmail}   onChange={setWebmail} />
        <Selector label="Spam"         options={SPAM_OPTS}    color="amber"   multi={false} value={spam}      onChange={setSpam} />
        <Selector label="Add-ons"      options={ADDON_OPTS}   color="violet"  multi={true}  value={optionals} onChange={toggleOptional} />
      </div>

      <NetworkDiagram webmail={webmail} spam={spam} optionals={optionals} />
    </div>
  );
}

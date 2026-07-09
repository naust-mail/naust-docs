'use client';

import { useState } from 'react';

type WebmailChoice = 'rav' | 'roundcube' | 'snappymail' | 'cypht' | 'none';
type SpamChoice    = 'rspamd' | 'spamassassin';
type OptionalKey   = 'radicale' | 'filebrowser' | 'clamav';

// -- Card ----------------------------------------------------------------------

function Card({ label, desc, active, color, onClick }: {
  label: string; desc: string; active: boolean;
  color: { active: string }; onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={[
        'w-full rounded-xl border px-3 py-2.5 text-left transition-all duration-150',
        active
          ? `${color.active} shadow-sm`
          : 'border-white/6 text-zinc-600 hover:border-white/12 hover:text-zinc-400',
      ].join(' ')}
    >
      <p className={`text-sm font-medium leading-none mb-1 ${active ? '' : 'text-zinc-500'}`}>{label}</p>
      <p className="text-[11px] leading-none text-zinc-600">{desc}</p>
    </button>
  );
}

// -- Slot ----------------------------------------------------------------------

function Slot({ title, color, children }: {
  title: string; color: string; children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2" style={{ width: 148 }}>
      <p className={`text-[10px] font-bold uppercase tracking-[0.14em] ${color}`}>{title}</p>
      {children}
    </div>
  );
}

// -- Colors --------------------------------------------------------------------

const EMERALD = { active: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-100' };
const AMBER   = { active: 'bg-amber-500/10   border-amber-500/30   text-amber-100'   };
const VIOLET  = { active: 'bg-violet-500/10  border-violet-500/30  text-violet-100'  };

// -- SlotGrid ------------------------------------------------------------------

const CORE = ['nginx', 'Postfix', 'Dovecot', 'fail2ban', "Let's Encrypt", 'NSD', 'Unbound'];

export function SlotGrid() {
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

  // Build "your stack" summary
  const summary: string[] = [];
  if (webmail !== 'none') summary.push({ rav: 'Rav', roundcube: 'Roundcube', snappymail: 'SnappyMail', cypht: 'Cypht', none: '' }[webmail]);
  summary.push(spam === 'rspamd' ? 'rspamd' : 'SpamAssassin');
  if (optionals.has('radicale'))    summary.push('Radicale');
  if (optionals.has('filebrowser')) summary.push('FileBrowser');
  if (optionals.has('clamav'))      summary.push('ClamAV');

  return (
    <div className="flex flex-col gap-8">

      {/* Always-included strip */}
      <div className="flex flex-wrap gap-1.5">
        <span className="text-[10px] font-semibold uppercase tracking-widest text-zinc-600 self-center mr-1">Always included</span>
        {CORE.map(s => (
          <span key={s} className="rounded-md border border-white/6 bg-white/[0.02] px-2 py-0.5 text-[11px] font-medium text-zinc-600">
            {s}
          </span>
        ))}
      </div>

      {/* Slot columns */}
      <div className="flex gap-4 overflow-x-auto pb-1">

        <Slot title="Webmail" color="text-emerald-500">
          {([
            ['rav',        'Rav',         'Rust · fast'],
            ['roundcube',  'Roundcube',   'PHP · classic'],
            ['snappymail', 'SnappyMail',  'PHP · light'],
            ['cypht',      'Cypht',       'PHP · modular'],
            ['none',       'None',        'Skip webmail'],
          ] as [WebmailChoice, string, string][]).map(([v, label, desc]) => (
            <Card key={v} label={label} desc={desc} active={webmail === v} color={EMERALD} onClick={() => setWebmail(v)} />
          ))}
        </Slot>

        <Slot title="Spam Filter" color="text-amber-500">
          {([
            ['rspamd',       'rspamd',       'Modern · fast'],
            ['spamassassin', 'SpamAssassin', 'Mature · heavy'],
          ] as [SpamChoice, string, string][]).map(([v, label, desc]) => (
            <Card key={v} label={label} desc={desc} active={spam === v} color={AMBER} onClick={() => setSpam(v)} />
          ))}
        </Slot>

        <Slot title="Contacts / Cal" color="text-violet-400">
          <Card label="Radicale" desc="CardDAV · CalDAV" active={optionals.has('radicale')} color={VIOLET} onClick={() => toggleOptional('radicale')} />
        </Slot>

        <Slot title="File Manager" color="text-violet-400">
          <Card label="FileBrowser" desc="Web UI · Go" active={optionals.has('filebrowser')} color={VIOLET} onClick={() => toggleOptional('filebrowser')} />
        </Slot>

        <Slot title="Antivirus" color="text-violet-400">
          <Card label="ClamAV" desc="Open source · AV" active={optionals.has('clamav')} color={VIOLET} onClick={() => toggleOptional('clamav')} />
        </Slot>

      </div>

      {/* Your stack summary */}
      <div className="flex items-baseline gap-3">
        <span className="text-[10px] font-semibold uppercase tracking-widest text-zinc-600 shrink-0">Your stack</span>
        <p className="text-sm text-zinc-300 font-medium">
          {summary.join(' · ')}
        </p>
      </div>

    </div>
  );
}

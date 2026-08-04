'use client';

import { useState, useEffect } from 'react';

// Exact hex values from the real admin's tailwind.config (neutral, no blue cast)
const C = {
  bg950:  '#09090b',  // sidebar bg
  bg900:  '#111113',  // page bg / active nav item
  bg850:  '#1c1c1f',  // cards
  border: 'rgba(255,255,255,0.1)',  // card/table borders
  borderFaint: 'rgba(255,255,255,0.07)', // outer shell border
  text:   '#f4f4f5',  // zinc-100
  muted:  '#71717a',  // zinc-500
  faint:  '#52525b',  // zinc-600
  emerald: '#10b981', // emerald-500 - status ok
  red:     '#f87171', // red-400 - status error
  yellow:  '#fbbf24', // yellow-400 - status warning
  indigo:  '#6366f1', // indigo-500 - type badge, primary button
  indigoBg: 'rgba(99,102,241,0.15)',
  badgeBg:  '#1c1c1f', // matches bg850
  badgeText: '#b4b4b4', // gray-400 - "admin" badge in dark
  greenMuted: 'rgba(34,197,94,0.4)',
  redMuted:   'rgba(239,68,68,0.4)',
  yellowMuted: 'rgba(234,179,8,0.4)',
} as const;

// Interactive pages that show real content when clicked
type Page = 'status' | 'users' | 'aliases' | 'dns' | 'backup' | 'tls' | 'relay' | 'mfa' | 'external-dns' | 'api';

// Nav item id is either an interactive Page or a no-op string
type NavItemId = Page | 'web' | 'mail-guide' | 'sync-guide' | 'monitoring' | 'encryption';

type NavItem = { id: NavItemId; label: string; icon: string };
type NavGroup = { label: string; items: NavItem[] };

// Lucide SVG path strings (stroke-based, viewBox 0 0 24 24)
const ICONS = {
  // Users
  users: 'M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z',
  // AtSign
  atSign: 'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm0 0v1.5a2.5 2.5 0 0 0 5 0V12a9 9 0 1 0-5.93 8.477',
  // Activity
  activity: 'M22 12h-4l-3 9L9 3l-3 9H2',
  // Database
  database: 'M12 2C6.48 2 2 4.24 2 7s4.48 5 10 5 10-2.24 10-5-4.48-5-10-5zM2 17c0 2.76 4.48 5 10 5s10-2.24 10-5M2 12c0 2.76 4.48 5 10 5s10-2.24 10-5',
  // Shield (TLS)
  shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
  // Paper Plane (Relay)
  plane: 'M22 2L11 13M22 2L15 22L11 13L2 9L22 2',
  // Globe (Custom DNS)
  globe: 'M12 21a9.004 9.004 0 0 0 8.716-6.747M12 21a9.004 9.004 0 0 1-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 0 1 7.843 4.582M12 3a8.997 8.997 0 0 0-7.843 4.582m15.686 0A11.953 11.953 0 0 1 12 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0 1 21 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0 1 12 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 0 1 3 12c0-1.605.42-3.113 1.157-4.418',
  // ExternalLink (External DNS)
  externalLink: 'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14 21 3',
  // Lock (Two-Factor Auth)
  lock: 'M19 11H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2zM7 11V7a5 5 0 0 1 10 0v4',
  // Key (API Tokens)
  key: 'M21 2l-2 2M7.61 14.39 2 20l2 2 5.61-5.61A7 7 0 1 0 7.61 14.39z',
  // KeyRound (Encryption)
  keyRound: 'M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z',
  // Layout (Web)
  layout: 'M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zM3 9h18M9 21V9',
  // BookOpen (Mail Guide)
  bookOpen: 'M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2zM22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z',
  // RefreshCw (Sync Guide)
  refreshCw: 'M23 4v6h-6M1 20v-6h6M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15',
  // BarChart2 (Monitoring)
  barChart2: 'M18 20V10M12 20V4M6 20v-6',
  // Settings
  settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2.004 2A2 2 0 0 1 10 21v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2.004A2 2 0 0 1 3 10h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1Z',
} as const;

// Nav groups mirror AppSidebar.vue's navGroups exactly (label, items, adminOnly items included)
const NAV: NavGroup[] = [
  {
    label: 'Mail',
    items: [
      { id: 'users',    label: 'Users',   icon: ICONS.users },
      { id: 'aliases',  label: 'Aliases', icon: ICONS.atSign },
    ],
  },
  {
    label: 'System',
    items: [
      { id: 'status',  label: 'Status',  icon: ICONS.activity },
      { id: 'backup',  label: 'Backup',  icon: ICONS.database },
      { id: 'tls',     label: 'TLS',     icon: ICONS.shield },
      { id: 'relay',   label: 'Relay',   icon: ICONS.plane },
    ],
  },
  {
    label: 'DNS',
    items: [
      { id: 'dns',          label: 'Custom DNS',   icon: ICONS.globe },
      { id: 'external-dns', label: 'External DNS', icon: ICONS.externalLink },
    ],
  },
  {
    label: 'Settings',
    items: [
      { id: 'mfa',        label: 'Two-Factor Auth', icon: ICONS.lock },
      { id: 'encryption', label: 'Encryption',      icon: ICONS.keyRound },
      { id: 'api',        label: 'API Tokens',      icon: ICONS.key },
      { id: 'web',        label: 'Web',             icon: ICONS.layout },
    ],
  },
  {
    label: 'Guides',
    items: [
      { id: 'mail-guide',  label: 'Mail',  icon: ICONS.bookOpen },
      { id: 'sync-guide',  label: 'Sync',  icon: ICONS.refreshCw },
      { id: 'monitoring',  label: 'Monitoring', icon: ICONS.barChart2 },
    ],
  },
];

// Pages that have interactive content
const INTERACTIVE_PAGES = new Set<NavItemId>(['status', 'users', 'aliases', 'dns', 'backup', 'tls', 'relay', 'mfa', 'external-dns', 'api']);

function isInteractive(id: NavItemId): id is Page {
  return INTERACTIVE_PAGES.has(id);
}

// ── Shared primitives ─────────────────────────────────────────────────────────

function Icon({ d, size = 16 }: { d: string; size?: number }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" style={{ width: size, height: size, flexShrink: 0 }}>
      <path d={d} />
    </svg>
  );
}

function PageHeading({ title, action }: { title: string; action?: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
      <h1 style={{ fontSize: 20, fontWeight: 600, color: C.text, margin: 0 }}>{title}</h1>
      {action}
    </div>
  );
}

function PrimaryButton({ children }: { children: React.ReactNode }) {
  return (
    <span style={{ padding: '5px 12px', borderRadius: 8, background: C.indigo, color: '#fff', fontSize: 12, fontWeight: 500, cursor: 'default', whiteSpace: 'nowrap' }}>
      {children}
    </span>
  );
}

function SecondaryButton({ children }: { children: React.ReactNode }) {
  return (
    <span style={{ padding: '5px 12px', borderRadius: 8, border: `1px solid ${C.border}`, background: 'transparent', color: C.text, fontSize: 12, fontWeight: 500, cursor: 'default', whiteSpace: 'nowrap' }}>
      {children}
    </span>
  );
}

function TableCard({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ borderRadius: 16, border: `1px solid ${C.border}`, background: C.bg850, overflow: 'hidden' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
        {children}
      </table>
    </div>
  );
}

function THead({ cols }: { cols: string[] }) {
  return (
    <thead>
      <tr style={{ borderBottom: `1px solid ${C.border}` }}>
        {cols.map(h => (
          <th key={h} style={{ textAlign: 'left', padding: '8px 14px', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: C.faint }}>
            {h}
          </th>
        ))}
      </tr>
    </thead>
  );
}

function SectionLabel({ label }: { label: string }) {
  return (
    <p style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', color: C.muted, marginBottom: 6, paddingLeft: 2 }}>
      {label}
    </p>
  );
}

// ── Page: Status ──────────────────────────────────────────────────────────────

// Realistic status check data matching what Naust actually reports.
// Tab structure mirrors SystemStatusPage.vue's category tabs (System/Services/DNS/Mail/Web).
type StatusEntry = { type: 'ok' | 'error' | 'warning'; text: string };
type StatusTabId = 'system' | 'services' | 'dns' | 'mail' | 'web';

const STATUS_TABS: Array<{ id: StatusTabId; label: string; items: StatusEntry[] }> = [
  {
    id: 'system', label: 'System',
    items: [
      { type: 'ok', text: 'System software is up to date.' },
      { type: 'ok', text: 'Password-based SSH login is disabled.' },
      { type: 'ok', text: 'Disk has more than 30% free space.' },
      { type: 'ok', text: 'System has enough free memory.' },
      { type: 'ok', text: 'No reboot is pending.' },
    ],
  },
  {
    id: 'services', label: 'Services',
    items: [
      { type: 'ok', text: 'All system services are running.' },
      { type: 'ok', text: 'Firewall is active.' },
      { type: 'ok', text: 'Local DNS resolver (unbound) is running.' },
      { type: 'ok', text: 'fail2ban is running.' },
      { type: 'ok', text: 'Mail queue is not backing up.' },
    ],
  },
  {
    id: 'dns', label: 'DNS',
    items: [
      { type: 'ok', text: 'Reverse DNS (PTR) is set correctly.' },
      { type: 'ok', text: 'box.example.com resolves to this machine.' },
      { type: 'ok', text: 'Nameserver delegation points at this box.' },
      { type: 'ok', text: 'DNSSEC chain of trust is valid.' },
      { type: 'ok', text: 'Zone signatures are fresh.' },
    ],
  },
  {
    id: 'mail', label: 'Mail',
    items: [
      { type: 'ok', text: 'TLS certificate is valid (Let\'s Encrypt).' },
      { type: 'ok', text: 'DKIM signing key is configured.' },
      { type: 'ok', text: 'DMARC policy is set (p=quarantine).' },
      { type: 'ok', text: 'MTA-STS policy is active.' },
      { type: 'ok', text: 'SPF record is correct.' },
    ],
  },
  {
    id: 'web', label: 'Web',
    items: [
      { type: 'ok', text: 'nginx is serving the correct certificate.' },
      { type: 'ok', text: 'Static sites are reachable over HTTPS.' },
      { type: 'ok', text: 'HTTP requests redirect to HTTPS.' },
    ],
  },
];

function StatusDot({ type }: { type: 'ok' | 'error' | 'warning' }) {
  // Matches StatusIcon.vue: CheckCircle / XCircle / AlertTriangle in emerald/red/yellow
  const color = type === 'ok' ? C.emerald : type === 'error' ? C.red : C.yellow;
  if (type === 'ok') {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{ width: 14, height: 14, flexShrink: 0 }}>
        <circle cx="12" cy="12" r="10" />
        <path d="M9 12l2 2 4-4" />
      </svg>
    );
  }
  if (type === 'warning') {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{ width: 14, height: 14, flexShrink: 0 }}>
        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
        <line x1="12" y1="9" x2="12" y2="13" />
        <line x1="12" y1="17" x2="12.01" y2="17" />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{ width: 14, height: 14, flexShrink: 0 }}>
      <circle cx="12" cy="12" r="10" />
      <line x1="15" y1="9" x2="9" y2="15" />
      <line x1="9" y1="9" x2="15" y2="15" />
    </svg>
  );
}

function StatusPage() {
  const [tab, setTab] = useState<StatusTabId>('mail');
  const active = STATUS_TABS.find(t => t.id === tab)!;

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 600, color: C.text, margin: 0 }}>System Status</h1>
          <p style={{ fontSize: 12, color: C.muted, marginTop: 3 }}>
            Last checked just now <span style={{ color: C.faint }}>(nightly)</span>
          </p>
        </div>
        <SecondaryButton>Run checks</SecondaryButton>
      </div>

      {/* Tab bar - matches SystemStatusPage.vue's per-category tabs */}
      <div style={{ display: 'flex', gap: 2, borderBottom: `1px solid ${C.border}`, marginBottom: 14 }}>
        {STATUS_TABS.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '7px 12px', marginBottom: -1,
              border: 'none', borderBottom: `2px solid ${tab === t.id ? C.text : 'transparent'}`,
              background: 'transparent', color: tab === t.id ? C.text : C.muted,
              fontSize: 12, fontWeight: 500, cursor: 'pointer',
            }}
          >
            {t.label}
            <span style={{ width: 6, height: 6, borderRadius: 99, background: C.emerald, display: 'inline-block' }} />
          </button>
        ))}
      </div>

      <div style={{ borderRadius: 16, border: `1px solid ${C.border}`, background: C.bg850, overflow: 'hidden' }}>
        {active.items.map((item, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 14px', borderTop: i > 0 ? `1px solid ${C.border}` : 'none' }}>
            <StatusDot type={item.type} />
            <span style={{ fontSize: 13, color: C.text }}>{item.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Page: Users ───────────────────────────────────────────────────────────────

// Real columns: Email, Privileges (admin badge), Quota (matches UsersPage.vue's formatQuota - no usage percent)
const USERS = [
  { email: 'admin@example.com',   admin: true,  quota: 'unlimited' },
  { email: 'ops@example.com',     admin: false, quota: '10G'       },
  { email: 'noreply@example.com', admin: false, quota: '500M'      },
  { email: 'hello@example.com',   admin: false, quota: 'unlimited' },
];

function AdminBadge() {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', borderRadius: 99, padding: '1px 7px', fontSize: 11, fontWeight: 500, background: C.bg850, border: `1px solid ${C.border}`, color: C.muted }}>
      admin
    </span>
  );
}

function UsersPage() {
  return (
    <div>
      <PageHeading title="Users" action={<PrimaryButton>Add User</PrimaryButton>} />

      {/* Search input - matches the real "Search users..." input */}
      <div style={{ marginBottom: 12 }}>
        <div style={{ position: 'relative', maxWidth: 200 }}>
          <input
            readOnly
            placeholder="Search users..."
            style={{ width: '100%', padding: '6px 10px', borderRadius: 8, border: `1px solid ${C.border}`, background: C.bg850, color: C.muted, fontSize: 12, outline: 'none', boxSizing: 'border-box' }}
          />
        </div>
      </div>

      <TableCard>
        <THead cols={['Email', 'Privileges', 'Quota']} />
        <tbody>
          {USERS.map((u, i) => (
            <tr key={u.email} style={{ borderTop: i > 0 ? `1px solid ${C.border}` : 'none', cursor: 'default' }}>
              <td style={{ padding: '9px 14px', fontFamily: 'monospace', color: C.text }}>{u.email}</td>
              <td style={{ padding: '9px 14px' }}>
                {u.admin && <AdminBadge />}
              </td>
              <td style={{ padding: '9px 14px', color: C.muted }}>{u.quota}</td>
            </tr>
          ))}
        </tbody>
      </TableCard>
    </div>
  );
}

// ── Page: Aliases ─────────────────────────────────────────────────────────────

// Real columns: Address, Forwards To, Type (auto badge), Edit button
const ALIASES = [
  { address: 'postmaster@example.com', forwardsTo: 'admin@example.com',   auto: true  },
  { address: 'abuse@example.com',      forwardsTo: 'admin@example.com',   auto: true  },
  { address: 'hello@example.com',      forwardsTo: 'ops@example.com',     auto: false },
  { address: 'info@example.com',       forwardsTo: 'admin@example.com',   auto: false },
];

function AutoBadge() {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', borderRadius: 99, padding: '1px 7px', fontSize: 11, fontWeight: 500, background: C.bg850, border: `1px solid ${C.border}`, color: C.faint }}>
      auto
    </span>
  );
}

function AliasesPage() {
  return (
    <div>
      <PageHeading title="Aliases" action={<PrimaryButton>Add Alias</PrimaryButton>} />

      <div style={{ marginBottom: 12 }}>
        <input
          readOnly
          placeholder="Search aliases..."
          style={{ width: 200, padding: '6px 10px', borderRadius: 8, border: `1px solid ${C.border}`, background: C.bg850, color: C.muted, fontSize: 12, outline: 'none' }}
        />
      </div>

      <TableCard>
        <THead cols={['Address', 'Forwards To', 'Type']} />
        <tbody>
          {ALIASES.map((a, i) => (
            <tr key={a.address} style={{ borderTop: i > 0 ? `1px solid ${C.border}` : 'none' }}>
              <td style={{ padding: '9px 14px', fontFamily: 'monospace', color: C.text }}>{a.address}</td>
              <td style={{ padding: '9px 14px', color: C.muted }}>{a.forwardsTo}</td>
              <td style={{ padding: '9px 14px' }}>
                {a.auto && <AutoBadge />}
              </td>
            </tr>
          ))}
        </tbody>
      </TableCard>
    </div>
  );
}

// ── Page: System Backup ───────────────────────────────────────────────────────

// Recent Runs columns: Started, Result, Added (matches SystemBackupPage.vue's first table)
const BACKUP_RUNS = [
  { started: '2026-06-18 04:00', result: 'Completed successfully.', added: '+180 MB' },
  { started: '2026-06-17 04:00', result: 'Completed successfully.', added: '+95 MB'  },
  { started: '2026-06-16 04:00', result: 'Completed successfully.', added: '-'       },
];

// Restore Points columns: Date, Snapshot, Size, Files (matches SystemBackupPage.vue's second table)
const BACKUP_SNAPSHOTS = [
  { date: '2026-06-18 04:00', snapshot: 'a1b2c3d', full: true,  size: '4.2 GB', files: '38,412' },
  { date: '2026-06-17 04:00', snapshot: '9f8e7d6', full: false, size: '180 MB', files: '1,204'  },
  { date: '2026-06-16 04:00', snapshot: '5c4b3a2', full: false, size: '95 MB',  files: '640'    },
];

function BackupPage() {
  return (
    <div>
      <PageHeading title="System Backup" action={<SecondaryButton>Configure</SecondaryButton>} />

      {/* Restore sheet reminder - matches the real page's encrypted-backup notice */}
      <div style={{ display: 'flex', gap: 10, borderRadius: 16, border: `1px solid ${C.yellowMuted}`, background: 'rgba(234,179,8,0.08)', padding: '12px 14px', marginBottom: 16 }}>
        <div>
          <p style={{ fontSize: 13, fontWeight: 600, color: C.text, margin: '0 0 3px' }}>Save your restore sheet</p>
          <p style={{ fontSize: 12, color: C.muted, margin: 0 }}>
            Backups are encrypted. Without the key on the restore sheet they cannot be restored if this server is lost.
          </p>
        </div>
      </div>

      <SectionLabel label="Recent Runs" />
      <TableCard>
        <THead cols={['Started', 'Result', 'Added']} />
        <tbody>
          {BACKUP_RUNS.map((r, i) => (
            <tr key={i} style={{ borderTop: i > 0 ? `1px solid ${C.border}` : 'none' }}>
              <td style={{ padding: '9px 14px', fontFamily: 'monospace', color: C.text, whiteSpace: 'nowrap' }}>{r.started}</td>
              <td style={{ padding: '9px 14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <StatusDot type="ok" />
                  <span style={{ fontSize: 13, color: C.muted }}>{r.result}</span>
                </div>
              </td>
              <td style={{ padding: '9px 14px', color: C.muted, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{r.added}</td>
            </tr>
          ))}
        </tbody>
      </TableCard>

      <div style={{ marginTop: 18 }}>
        <SectionLabel label="Restore Points" />
        <TableCard>
          <THead cols={['Date', 'Snapshot', 'Size', 'Files']} />
          <tbody>
            {BACKUP_SNAPSHOTS.map((s, i) => (
              <tr key={i} style={{ borderTop: i > 0 ? `1px solid ${C.border}` : 'none' }}>
                <td style={{ padding: '9px 14px', fontFamily: 'monospace', color: C.text, whiteSpace: 'nowrap' }}>{s.date}</td>
                <td style={{ padding: '9px 14px', fontFamily: 'monospace', color: C.muted }}>
                  {s.snapshot}
                  {!s.full && <span style={{ fontSize: 11, marginLeft: 8, color: C.faint }}>increment</span>}
                </td>
                <td style={{ padding: '9px 14px', color: C.muted, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{s.size}</td>
                <td style={{ padding: '9px 14px', color: C.muted, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{s.files}</td>
              </tr>
            ))}
          </tbody>
        </TableCard>
      </div>
    </div>
  );
}

// ── Page: TLS Certificates ────────────────────────────────────────────────────

// Real columns: Domain, Status, action button (matches SslPage.vue)
const TLS_DOMAINS = [
  { domain: 'box.example.com',      status: 'ok',      text: 'Let\'s Encrypt - expires in 72 days.' },
  { domain: 'example.com',          status: 'ok',      text: 'Let\'s Encrypt - expires in 72 days.' },
  { domain: 'mail.example.com',     status: 'ok',      text: 'Let\'s Encrypt - expires in 72 days.' },
  { domain: 'autoconfig.example.com', status: 'ok',    text: 'Let\'s Encrypt - expires in 72 days.' },
];

function TlsPage() {
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <h1 style={{ fontSize: 20, fontWeight: 600, color: C.text, margin: 0 }}>TLS Certificates</h1>
        <SecondaryButton>Install Certificate</SecondaryButton>
      </div>

      <p style={{ fontSize: 13, fontWeight: 600, color: C.text, marginBottom: 10 }}>Certificates</p>

      <TableCard>
        <THead cols={['Domain', 'Status']} />
        <tbody>
          {TLS_DOMAINS.map((d, i) => (
            <tr key={d.domain} style={{ borderTop: i > 0 ? `1px solid ${C.border}` : 'none' }}>
              <td style={{ padding: '9px 14px', fontFamily: 'monospace', color: C.text }}>{d.domain}</td>
              <td style={{ padding: '9px 14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <StatusDot type="ok" />
                  <span style={{ fontSize: 13, color: C.muted }}>{d.text}</span>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </TableCard>
    </div>
  );
}

// ── Page: Custom DNS ──────────────────────────────────────────────────────────

// Real columns: Name (qname, monospace), Type (rtype), Value, Delete button
const DNS_RECORDS = [
  { qname: 'example.com',           rtype: 'MX',    value: '10 box.example.com.'    },
  { qname: 'example.com',           rtype: 'TXT',   value: 'v=spf1 mx -all'         },
  { qname: '_dmarc.example.com',    rtype: 'TXT',   value: 'v=DMARC1; p=quarantine' },
  { qname: 'mail._domainkey',       rtype: 'TXT',   value: 'v=DKIM1; k=rsa; p=...'  },
  { qname: 'box.example.com',       rtype: 'A',     value: '127.0.113.42'            },
];

function RtypeBadge({ type }: { type: string }) {
  return (
    <span style={{ borderRadius: 6, padding: '2px 6px', fontSize: 11, fontFamily: 'monospace', fontWeight: 600, background: C.indigoBg, color: C.indigo }}>
      {type}
    </span>
  );
}

function DnsPage() {
  return (
    <div>
      <PageHeading title="Custom DNS" action={<PrimaryButton>Add Record</PrimaryButton>} />

      {/* "Current Records" sub-heading, matching the real page */}
      <p style={{ fontSize: 13, fontWeight: 600, color: C.text, marginBottom: 10 }}>Current Records</p>

      <TableCard>
        <THead cols={['Name', 'Type', 'Value']} />
        <tbody>
          {DNS_RECORDS.map((r, i) => (
            <tr key={i} style={{ borderTop: i > 0 ? `1px solid ${C.border}` : 'none' }}>
              <td style={{ padding: '9px 14px', fontFamily: 'monospace', color: C.text }}>{r.qname}</td>
              <td style={{ padding: '9px 14px' }}>
                <RtypeBadge type={r.rtype} />
              </td>
              <td style={{ padding: '9px 14px', fontFamily: 'monospace', color: C.muted, maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {r.value}
              </td>
            </tr>
          ))}
        </tbody>
      </TableCard>

      {/* Secondary nameserver card - matches the real "Secondary Nameserver" Card */}
      <div style={{ marginTop: 14, borderRadius: 16, border: `1px solid ${C.border}`, background: C.bg850, padding: '14px 16px' }}>
        <p style={{ fontSize: 13, fontWeight: 600, color: C.text, marginBottom: 6 }}>Secondary Nameserver</p>
        <p style={{ fontSize: 12, color: C.muted, marginBottom: 8 }}>Space-separated list of secondary nameserver hostnames.</p>
        <input
          readOnly
          placeholder="ns2.yourdomain.com"
          style={{ width: 180, padding: '5px 9px', borderRadius: 8, border: `1px solid ${C.border}`, background: C.bg900, color: C.muted, fontSize: 12, outline: 'none' }}
        />
      </div>
    </div>
  );
}

// ── Page: Relay ───────────────────────────────────────────────────────────────

// Active-relay layout (matches SmtpRelayPage.vue's isActive branch - the more
// commonly relevant state for a configured server, and previously not shown at all)
const RELAY_DETAILS = [
  { label: 'Host',        value: 'smtp.postmarkapp.com:587' },
  { label: 'Username',    value: '2c19a4f0-****-****-****' },
  { label: 'SPF include', value: 'spf.mtasv.net' },
  { label: 'Password',    value: 'Stored' },
];

function RelayPage() {
  return (
    <div>
      <PageHeading title="Outbound Mail Relay" />

      <div style={{ borderRadius: 16, border: `1px solid ${C.border}`, background: C.bg850, padding: '14px 16px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 12 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: C.text }}>Postmark</span>
              <span style={{ borderRadius: 99, padding: '1px 7px', fontSize: 11, fontWeight: 500, background: 'rgba(16,185,129,0.15)', color: C.emerald }}>Active</span>
            </div>
            <p style={{ fontSize: 12, color: C.muted, margin: 0 }}>Outbound mail is routed through this relay.</p>
          </div>
          <SecondaryButton>Send test</SecondaryButton>
        </div>

        <div style={{ borderRadius: 10, border: `1px solid ${C.border}` }}>
          {RELAY_DETAILS.map((d, i) => (
            <div key={d.label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', borderTop: i > 0 ? `1px solid ${C.border}` : 'none' }}>
              <span style={{ fontSize: 12, color: C.muted }}>{d.label}</span>
              <span style={{ fontSize: 12, fontFamily: 'monospace', color: C.text }}>{d.value}</span>
            </div>
          ))}
        </div>

        <p style={{ fontSize: 11, color: C.faint, marginTop: 10, lineHeight: 1.5 }}>
          DANE verification is disabled when using a relay. Deliverability depends on your provider's IP reputation and correct SPF/DKIM configuration.
        </p>
      </div>
    </div>
  );
}

// ── Page: External DNS ────────────────────────────────────────────────────────

type DnsNote = 'required' | 'recommended';
type ExtDnsRecord = { qname: string; rtype: string; description: string; note: DnsNote };

// Matches ExternalDnsPage.vue: Name/Description/Type columns, value shown on expand (omitted here)
const EXT_DNS_RECORDS: ExtDnsRecord[] = [
  { qname: 'example.com',                 rtype: 'NS',  description: 'Primary nameserver.',   note: 'required'    },
  { qname: 'example.com',                 rtype: 'NS',  description: 'Secondary nameserver.', note: 'required'    },
  { qname: 'box.example.com',             rtype: 'A',   description: 'Mail server address.',  note: 'required'    },
  { qname: 'example.com',                 rtype: 'MX',  description: 'Incoming mail server.', note: 'required'    },
  { qname: 'example.com',                 rtype: 'TXT', description: 'SPF record.',            note: 'required'    },
  { qname: 'mail._domainkey.example.com', rtype: 'TXT', description: 'DKIM signing key.',      note: 'recommended' },
  { qname: '_dmarc.example.com',          rtype: 'TXT', description: 'DMARC policy.',          note: 'recommended' },
];

const EXT_DNS_TABS: Array<{ id: 'required' | 'recommended' | 'all'; label: string }> = [
  { id: 'required',    label: 'Required'    },
  { id: 'recommended', label: 'Recommended' },
  { id: 'all',         label: 'All'         },
];

function ExternalDnsPage() {
  const [tab, setTab] = useState<'required' | 'recommended' | 'all'>('required');
  const rows = EXT_DNS_RECORDS.filter(r => tab === 'all' || r.note === tab);
  const counts = {
    required: EXT_DNS_RECORDS.filter(r => r.note === 'required').length,
    recommended: EXT_DNS_RECORDS.filter(r => r.note === 'recommended').length,
    all: EXT_DNS_RECORDS.length,
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <h1 style={{ fontSize: 20, fontWeight: 600, color: C.text, margin: 0 }}>External DNS</h1>
        <SecondaryButton>Download zone file</SecondaryButton>
      </div>
      <p style={{ fontSize: 12, color: C.muted, marginBottom: 14 }}>
        If this box's DNS is managed by an external provider, set the following records.
      </p>

      <div style={{ display: 'flex', gap: 2, borderBottom: `1px solid ${C.border}`, marginBottom: 14 }}>
        {EXT_DNS_TABS.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '7px 12px', marginBottom: -1,
              border: 'none', borderBottom: `2px solid ${tab === t.id ? C.text : 'transparent'}`,
              background: 'transparent', color: tab === t.id ? C.text : C.muted,
              fontSize: 12, fontWeight: 500, cursor: 'pointer',
            }}
          >
            {t.label}
            <span style={{ borderRadius: 99, padding: '0 5px', fontSize: 10, background: C.bg900, color: C.faint }}>{counts[t.id]}</span>
          </button>
        ))}
      </div>

      <SectionLabel label="example.com" />
      <TableCard>
        <THead cols={['Name', 'Description', 'Type']} />
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} style={{ borderTop: i > 0 ? `1px solid ${C.border}` : 'none' }}>
              <td style={{ padding: '8px 14px', fontFamily: 'monospace', fontSize: 12, color: C.text, whiteSpace: 'nowrap' }}>{r.qname}</td>
              <td style={{ padding: '8px 14px', fontSize: 12, color: C.muted }}>{r.description}</td>
              <td style={{ padding: '8px 14px' }}><RtypeBadge type={r.rtype} /></td>
            </tr>
          ))}
        </tbody>
      </TableCard>

      {tab === 'recommended' && (
        <p style={{ fontSize: 11, color: C.faint, marginTop: 8, paddingLeft: 2 }}>
          Subdomain hardening (3 records)
        </p>
      )}
    </div>
  );
}

// ── Page: MFA ─────────────────────────────────────────────────────────────────

function MfaPage() {
  return (
    <div>
      <h1 style={{ fontSize: 20, fontWeight: 600, color: C.text, margin: '0 0 6px' }}>Two-Factor Authentication</h1>
      <p style={{ fontSize: 12, color: C.muted, marginBottom: 18 }}>
        Adds an extra layer of security to this control panel. Does not protect email access.
      </p>

      <SectionLabel label="Passkeys" />
      <div style={{ borderRadius: 16, border: `1px solid ${C.border}`, background: C.bg850, padding: '14px 16px', marginBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 12, marginBottom: 12, borderBottom: `1px solid ${C.border}` }}>
          <div>
            <p style={{ fontSize: 13, fontWeight: 500, color: C.text, margin: '0 0 2px' }}>MacBook Pro</p>
            <p style={{ fontSize: 11, color: C.muted, margin: 0 }}>Last used 2 days ago</p>
          </div>
          <SecondaryButton>Remove</SecondaryButton>
        </div>
        <SecondaryButton>Add a passkey</SecondaryButton>
      </div>

      <SectionLabel label="Authenticator App (TOTP)" />
      <div style={{ borderRadius: 16, border: `1px solid ${C.border}`, background: C.bg850, padding: '14px 16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ borderRadius: 99, padding: '1px 7px', fontSize: 11, fontWeight: 500, background: 'rgba(16,185,129,0.15)', color: C.emerald }}>Active</span>
            <div>
              <p style={{ fontSize: 13, fontWeight: 500, color: C.text, margin: '0 0 2px' }}>Authenticator app</p>
              <p style={{ fontSize: 11, color: C.muted, margin: 0 }}>A 6-digit code is required at login.</p>
            </div>
          </div>
          <span style={{ padding: '5px 12px', borderRadius: 8, border: `1px solid rgba(239,68,68,0.4)`, color: C.red, fontSize: 12, fontWeight: 500, cursor: 'default' }}>Disable</span>
        </div>
      </div>
    </div>
  );
}

// ── Page: API Tokens ──────────────────────────────────────────────────────────

type TokenRow = { name: string; scope: 'read' | 'write'; created: string; lastUsed: string | null };

const API_TOKENS: TokenRow[] = [
  { name: 'CI deploy',    scope: 'write', created: 'Jun 10, 2026', lastUsed: '3 hours ago' },
  { name: 'Monitoring',  scope: 'read',  created: 'May 1, 2026',  lastUsed: '1 day ago'   },
  { name: 'Backup check',scope: 'read',  created: 'Apr 15, 2026', lastUsed: null           },
];

function ScopeBadge({ scope }: { scope: 'read' | 'write' }) {
  const isWrite = scope === 'write';
  return (
    <span style={{ borderRadius: 99, padding: '1px 7px', fontSize: 11, fontWeight: 500, background: isWrite ? 'rgba(16,185,129,0.15)' : C.indigoBg, color: isWrite ? C.emerald : C.indigo }}>
      {scope}
    </span>
  );
}

function ApiTokensPage() {
  return (
    <div>
      <PageHeading title="API Tokens" action={<PrimaryButton>New token</PrimaryButton>} />
      <p style={{ fontSize: 12, color: C.muted, marginBottom: 14 }}>
        Tokens let scripts authenticate to the admin API without using your password.
      </p>

      <TableCard>
        <THead cols={['Name', 'Scope', 'Created', 'Last used']} />
        <tbody>
          {API_TOKENS.map((t, i) => (
            <tr key={t.name} style={{ borderTop: i > 0 ? `1px solid ${C.border}` : 'none' }}>
              <td style={{ padding: '9px 14px', fontSize: 13, fontWeight: 500, color: C.text }}>{t.name}</td>
              <td style={{ padding: '9px 14px' }}><ScopeBadge scope={t.scope} /></td>
              <td style={{ padding: '9px 14px', fontSize: 12, color: C.muted }}>{t.created}</td>
              <td style={{ padding: '9px 14px', fontSize: 12, color: t.lastUsed ? C.muted : C.faint }}>{t.lastUsed ?? 'Never'}</td>
            </tr>
          ))}
        </tbody>
      </TableCard>
    </div>
  );
}

const PAGES: Record<Page, React.ReactNode> = {
  status:  <StatusPage />,
  users:   <UsersPage />,
  aliases: <AliasesPage />,
  backup:  <BackupPage />,
  tls:     <TlsPage />,
  dns:     <DnsPage />,
  relay:        <RelayPage />,
  'external-dns': <ExternalDnsPage />,
  mfa:          <MfaPage />,
  api:          <ApiTokensPage />,
};

// ── Shell ─────────────────────────────────────────────────────────────────────

export function AdminPreview() {
  const [page, setPage] = useState<Page>('status');
  const [isMobile, setIsMobile] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 640);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  function navigate(id: NavItemId) {
    if (isInteractive(id)) {
      setPage(id);
      if (isMobile) setSidebarOpen(false);
    }
  }

  return (
    <div style={{ overflow: 'hidden', boxShadow: '0 25px 60px rgba(0,0,0,0.7)' }}>
      {/* Browser chrome */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '9px 14px', background: C.bg950, borderBottom: `1px solid ${C.border}` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {isMobile ? (
            <button
              onClick={() => setSidebarOpen(o => !o)}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 28, height: 28, borderRadius: 8, border: 'none', background: 'transparent', color: C.muted, cursor: 'pointer', padding: 0 }}
              aria-label="Toggle navigation"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" style={{ width: 16, height: 16 }}>
                {sidebarOpen
                  ? <><path d="M18 6 6 18" /><path d="m6 6 12 12" /></>
                  : <><path d="M4 6h16" /><path d="M4 12h16" /><path d="M4 18h16" /></>
                }
              </svg>
            </button>
          ) : (
            <>
              <span style={{ width: 10, height: 10, borderRadius: 99, background: C.redMuted, display: 'inline-block' }} />
              <span style={{ width: 10, height: 10, borderRadius: 99, background: C.yellowMuted, display: 'inline-block' }} />
              <span style={{ width: 10, height: 10, borderRadius: 99, background: C.greenMuted, display: 'inline-block' }} />
            </>
          )}
          <span style={{ marginLeft: isMobile ? 4 : 8, fontSize: 12, color: C.faint, fontFamily: 'monospace' }}>box.example.com/admin</span>
        </div>
        <span style={{ fontSize: 11, color: C.faint }}>{isMobile ? 'Tap menu to explore' : 'Redesigned from scratch - click the tabs to explore'}</span>
      </div>

      {/* App shell */}
      <div style={{ display: 'flex', height: 480, background: C.bg900, position: 'relative' }}>

        {/* Sidebar */}
        <div style={{
          width: 188,
          flexShrink: 0,
          background: C.bg950,
          borderRight: `1px solid ${C.border}`,
          display: 'flex',
          flexDirection: 'column',
          padding: '0 8px',
          overflowY: 'auto',
          ...(isMobile ? {
            position: 'absolute',
            top: 0,
            left: 0,
            height: '100%',
            zIndex: 10,
            transform: sidebarOpen ? 'translateX(0)' : 'translateX(-100%)',
            transition: 'transform 0.2s ease',
          } : {}),
        }}>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 52, padding: '0 6px', borderBottom: `1px solid ${C.border}`, marginBottom: 8, flexShrink: 0 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: C.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>box.example.com</span>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke={C.faint} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" style={{ width: 14, height: 14, flexShrink: 0 }}>
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </div>

          <nav style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
            {NAV.map(group => (
              <div key={group.label}>
                <p style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', color: C.faint, padding: '0 10px', marginBottom: 2 }}>
                  {group.label}
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  {group.items.map(item => {
                    const active = isInteractive(item.id) && page === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => navigate(item.id)}
                        style={{
                          width: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          padding: '0 10px',
                          height: 32,
                          borderRadius: 12,
                          border: 'none',
                          background: active ? C.bg900 : 'transparent',
                          color: active ? C.text : C.muted,
                          fontSize: 13,
                          textAlign: 'left',
                          cursor: isInteractive(item.id) ? 'pointer' : 'default',
                          transition: 'background 0.15s',
                        }}
                      >
                        <Icon d={item.icon} />
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          <div style={{ padding: '10px 0', borderTop: `1px solid ${C.border}`, flexShrink: 0 }}>
            <button style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '0 10px', height: 32, borderRadius: 12, border: 'none', background: 'transparent', color: C.muted, fontSize: 13, textAlign: 'left', cursor: 'default' }}>
              <Icon d={ICONS.settings} />
              Settings
            </button>
          </div>
        </div>

        {/* Backdrop for mobile sidebar */}
        {isMobile && sidebarOpen && (
          <div
            onClick={() => setSidebarOpen(false)}
            style={{ position: 'absolute', inset: 0, zIndex: 9, background: 'rgba(0,0,0,0.5)' }}
          />
        )}

        {/* Main content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 20 }}>
          {PAGES[page]}
        </div>
      </div>
    </div>
  );
}

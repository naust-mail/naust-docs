import type { Config } from 'tailwindcss';
import { createPreset, type Preset } from 'fumadocs-ui/tailwind-plugin';

const indigoPreset: Preset = {
  light: {
    background: '0 0% 100%',
    foreground: '240 10% 3.9%',
    muted: '240 4.8% 95.9%',
    'muted-foreground': '240 3.8% 46.1%',
    popover: '0 0% 100%',
    'popover-foreground': '240 10% 3.9%',
    card: '0 0% 100%',
    'card-foreground': '240 10% 3.9%',
    border: '240 5.9% 90%',
    primary: '239 84% 67%',
    'primary-foreground': '0 0% 100%',
    secondary: '240 4.8% 95.9%',
    'secondary-foreground': '240 5.9% 10%',
    accent: '239 84% 95%',
    'accent-foreground': '239 84% 30%',
    ring: '239 84% 67%',
  },
  dark: {
    background: '240 5% 8%',
    foreground: '240 5% 96%',
    muted: '240 5% 12%',
    'muted-foreground': '240 5% 58%',
    popover: '240 5% 10%',
    'popover-foreground': '240 5% 88%',
    card: '240 5% 10%',
    'card-foreground': '240 5% 96%',
    border: '240 4% 16%',
    primary: '239 84% 67%',
    'primary-foreground': '0 0% 100%',
    secondary: '240 5% 14%',
    'secondary-foreground': '240 5% 95%',
    accent: '239 12% 16%',
    'accent-foreground': '0 0% 93%',
    ring: '239 84% 67%',
  },
};

const config: Config = {
  presets: [createPreset({ preset: indigoPreset })],
  content: [
    './node_modules/fumadocs-ui/dist/**/*.js',
    './app/**/*.{ts,tsx}',
    './content/**/*.{md,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-sans)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
    },
  },
};

export default config;

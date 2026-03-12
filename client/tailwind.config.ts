import type { Config } from 'tailwindcss';

export default {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        base:     'var(--bg-base)',
        surface:  'var(--bg-surface)',
        elevated: 'var(--bg-elevated)',
        border:   'var(--border)',
        primary:  'var(--text-primary)',
        secondary:'var(--text-secondary)',
        blue:     'var(--blue)',
        green:    'var(--green)',
        amber:    'var(--amber)',
        red:      'var(--red)',
        purple:   'var(--purple)',
        'brand-hover': 'var(--bg-hover)',
        'blue-muted': 'var(--blue-muted)',
        'green-bg':  'var(--green-bg)',
        'amber-bg':  'var(--amber-bg)',
        'red-bg':    'var(--red-bg)',
        'purple-bg': 'var(--purple-bg)',
      },
      fontFamily: {
        display: ['IBM Plex Mono', 'monospace'],
        body:    ['DM Sans', 'sans-serif'],
        data:    ['JetBrains Mono', 'monospace'],
      },
    },
  },
  safelist: [
    'bg-brand-hover',
    'bg-blue-muted',
    'bg-green-bg',
    'bg-amber-bg',
    'bg-red-bg',
    'bg-purple-bg',
  ],
  plugins: [],
} satisfies Config;

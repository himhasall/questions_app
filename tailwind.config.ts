import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './index.html',
    './src/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        'bg-app': '#0F172A',
        'bg-card': '#FFFDF7',
        'text-on-card': '#0F172A',
        'text-on-dark': '#F8FAFC',
        'text-muted': '#94A3B8',
        'border-ink': '#0F172A',
        'shadow-ink': '#000000',
        casual: {
          primary: '#F59E0B',
          surface: '#FEF3C7',
          glow: 'rgba(245,158,11,0.15)',
        },
        catching: {
          primary: '#E11D48',
          surface: '#FFF1F2',
          glow: 'rgba(225,29,72,0.15)',
        },
        exposed: {
          primary: '#9333EA',
          surface: '#F3E8FF',
          glow: 'rgba(147,51,234,0.15)',
        },
      },
      fontFamily: {
        fredoka: ['Fredoka', 'sans-serif'],
        nunito: ['Nunito', 'sans-serif'],
      },
      boxShadow: {
        'neubrutalism': '6px 6px 0 #0F172A',
        'neubrutalism-sm': '4px 4px 0 #0F172A',
        'neubrutalism-pressed': '2px 2px 0 #0F172A',
      },
    },
  },
  plugins: [],
}

export default config

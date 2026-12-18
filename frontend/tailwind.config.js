/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: '#17232A', deep: '#111B20', mid: '#24352E', royal: '#52685C' },
        gold: { DEFAULT: '#E8795B', soft: '#D9F078', pale: '#F1F3E5' },
        wine: { DEFAULT: '#64748B', dark: '#475569' },
        mist: '#F2F0E7',
        line: '#D8D8CB',
        parchment: '#FFFEF9',
        moss: '#52685C',
        clay: '#E8795B',
        ink: '#17232A',
      },
      fontFamily: {
        display: ['Space Grotesk', 'DM Sans', 'Segoe UI', 'sans-serif'],
        sans: ['DM Sans', 'Segoe UI', 'sans-serif'],
        mono: ['IBM Plex Mono', 'Consolas', 'monospace'],
      },
      boxShadow: {
        card: '0 8px 28px rgba(15, 32, 51, 0.06), 0 2px 6px rgba(15, 32, 51, 0.04)',
        lift: '0 24px 64px -34px rgba(9, 22, 37, 0.32)',
        glow: '0 12px 28px -14px rgba(232, 121, 91, 0.32)',
        warm: '0 12px 36px -22px rgba(82, 117, 106, 0.24)',
      },
      keyframes: {
        shimmer: { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
        'pulse-ring': {
          '0%': { boxShadow: '0 0 0 0 rgba(217, 154, 93, 0.38)' },
          '70%': { boxShadow: '0 0 0 8px rgba(217, 154, 93, 0)' },
          '100%': { boxShadow: '0 0 0 0 rgba(217, 154, 93, 0)' },
        },
      },
      animation: {
        shimmer: 'shimmer 1.6s linear infinite',
        'pulse-ring': 'pulse-ring 2s ease-out infinite',
      },
    },
  },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: '#14243A', deep: '#0B1523', mid: '#1D3552', royal: '#2D5F83' },
        gold: { DEFAULT: '#B9783D', soft: '#D99A5D', pale: '#F3E7D8' },
        wine: { DEFAULT: '#64748B', dark: '#475569' },
        mist: '#F3F5F7',
        line: '#DCE2E8',
        parchment: '#FFFFFF',
        moss: '#52756A',
        clay: '#B9783D',
        ink: '#172536',
      },
      fontFamily: {
        display: ['Manrope', 'Inter', 'Segoe UI', 'sans-serif'],
        sans: ['Manrope', 'Inter', 'Segoe UI', 'sans-serif'],
        mono: ['IBM Plex Mono', 'Consolas', 'monospace'],
      },
      boxShadow: {
        card: '0 8px 28px rgba(15, 32, 51, 0.06), 0 2px 6px rgba(15, 32, 51, 0.04)',
        lift: '0 24px 64px -34px rgba(9, 22, 37, 0.32)',
        glow: '0 12px 28px -14px rgba(185, 120, 61, 0.4)',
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

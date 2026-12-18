/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#30252B',
          deep: '#21191E',
          mid: '#49363E',
          royal: '#86566A',
        },
        gold: {
          DEFAULT: '#C45D43',
          soft: '#E28A68',
          pale: '#F5E5DC',
        },
        wine: {
          DEFAULT: '#77805B',
          dark: '#5D6746',
        },
        mist: '#F5F0E8',
        line: '#E6DED3',
        parchment: '#FBF8F2',
        moss: '#77805B',
        clay: '#C45D43',
        ink: '#30252B',
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['DM Sans', 'sans-serif'],
        mono: ['Space Mono', 'monospace'],
      },
      boxShadow: {
        card: '0 2px 8px rgba(48, 37, 43, 0.04), 0 18px 44px -28px rgba(48, 37, 43, 0.22)',
        lift: '0 28px 68px -34px rgba(33, 25, 30, 0.42)',
        glow: '0 10px 28px -12px rgba(196, 93, 67, 0.34)',
        warm: '0 12px 36px -22px rgba(119, 128, 91, 0.32)',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'pulse-ring': {
          '0%': { boxShadow: '0 0 0 0 rgba(226, 138, 104, 0.42)' },
          '70%': { boxShadow: '0 0 0 8px rgba(226, 138, 104, 0)' },
          '100%': { boxShadow: '0 0 0 0 rgba(226, 138, 104, 0)' },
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

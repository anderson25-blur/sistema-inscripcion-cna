/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#15364A',
          deep: '#0C2636',
          mid: '#1D5065',
          royal: '#287C83',
        },
        gold: {
          DEFAULT: '#B9853B',
          soft: '#D9AD65',
          pale: '#F7EEDC',
        },
        wine: {
          DEFAULT: '#A94343',
          dark: '#873535',
        },
        mist: '#F3F7F6',
        line: '#DCE7E3',
      },
      fontFamily: {
        display: ['Montserrat', 'sans-serif'],
        sans: ['Nunito Sans', 'sans-serif'],
        mono: ['IBM Plex Mono', 'monospace'],
      },
      boxShadow: {
        card: '0 2px 8px rgba(21, 54, 74, 0.045), 0 18px 44px -28px rgba(21, 54, 74, 0.28)',
        lift: '0 28px 68px -34px rgba(12, 38, 54, 0.48)',
        glow: '0 10px 28px -12px rgba(185, 133, 59, 0.38)',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'pulse-ring': {
          '0%': { boxShadow: '0 0 0 0 rgba(217, 173, 101, 0.48)' },
          '70%': { boxShadow: '0 0 0 8px rgba(217, 173, 101, 0)' },
          '100%': { boxShadow: '0 0 0 0 rgba(217, 173, 101, 0)' },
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

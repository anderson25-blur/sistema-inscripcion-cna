/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#0F172A',
          deep: '#020617',
          soft: '#1E293B',
          muted: '#334155',
        },
        indigo: {
          50: '#EEF2FF',
          100: '#E0E7FF',
          500: '#6366F1',
          600: '#4F46E5',
          700: '#4338CA',
          950: '#1E1B4B',
        },
        cyanx: {
          DEFAULT: '#06B6D4',
          light: '#22D3EE',
          pale: '#ECFEFF',
          dark: '#0891B2',
        },
        iris: {
          DEFAULT: '#8B5CF6',
          light: '#A78BFA',
          pale: '#F5F3FF',
          dark: '#7C3AED',
        },
        surface: '#F4F7FB',
        line: '#E2E8F0',
      },
      fontFamily: {
        display: ['Space Grotesk', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(15, 23, 42, 0.05), 0 10px 30px -15px rgba(15, 23, 42, 0.14)',
        elevated: '0 24px 60px -24px rgba(15, 23, 42, 0.38)',
        cyanGlow: '0 10px 28px -8px rgba(6, 182, 212, 0.5)',
        irisGlow: '0 10px 28px -8px rgba(139, 92, 246, 0.45)',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
      },
      animation: {
        shimmer: 'shimmer 1.6s linear infinite',
        floatSlow: 'floatSlow 5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

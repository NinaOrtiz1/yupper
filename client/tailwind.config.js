/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          yellow: 'rgb(var(--brand-yellow-rgb) / <alpha-value>)',
          white: 'rgb(var(--brand-white-rgb) / <alpha-value>)',
          black: 'rgb(var(--brand-black-rgb) / <alpha-value>)',
          surface: 'rgb(var(--brand-surface-rgb) / <alpha-value>)',
          gray: 'rgb(var(--brand-gray-rgb) / <alpha-value>)',
          text: 'rgb(var(--brand-text-rgb) / <alpha-value>)',
        },
        navy: {
          50: 'rgb(var(--brand-white-rgb) / <alpha-value>)',
          100: 'rgb(var(--brand-surface-rgb) / <alpha-value>)',
          200: '#e5e5e5',
          300: '#d4d4d4',
          400: 'rgb(var(--brand-gray-rgb) / <alpha-value>)',
          500: '#737373',
          600: '#525252',
          700: '#404040',
          800: 'rgb(var(--brand-text-rgb) / <alpha-value>)',
          900: 'rgb(var(--brand-text-rgb) / <alpha-value>)',
          950: 'rgb(var(--brand-black-rgb) / <alpha-value>)',
        },
        ink: {
          900: 'rgb(var(--theme-page-rgb) / <alpha-value>)',
          800: 'rgb(var(--theme-surface-rgb) / <alpha-value>)',
          700: 'rgb(var(--theme-raised-rgb) / <alpha-value>)',
        },
        coral: {
          50: '#fff9e6',
          100: '#fff1c2',
          200: '#ffe599',
          300: '#ffda70',
          400: '#ffcf47',
          500: 'rgb(var(--brand-yellow-rgb) / <alpha-value>)',
          600: '#8a6700',
          700: '#6f5200',
          800: '#594300',
          900: '#403000',
        },
        cyan: {
          300: 'rgb(var(--brand-gray-rgb) / <alpha-value>)',
          400: '#858585',
          500: '#666666',
          600: '#4d4d4d',
        },
        gold: {
          300: '#ffe599',
          400: 'rgb(var(--brand-yellow-rgb) / <alpha-value>)',
          500: '#e5ad12',
          600: '#bf8e00',
        },
        mist: 'rgb(var(--brand-surface-rgb) / <alpha-value>)',
      },
      fontFamily: {
        display: ['Sora', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['Manrope', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        card: 'var(--radius-card)',
        control: 'var(--radius-control)',
      },
      boxShadow: {
        soft: '0 18px 50px -30px rgba(37, 37, 37, 0.22)',
        card: '0 24px 70px -38px rgba(0, 0, 0, 0.3)',
        glow: '0 0 0 1px rgba(255,199,44,.2), 0 25px 70px -30px rgba(255,199,44,.3)',
      },
      backgroundImage: {
        'grid-soft':
          'linear-gradient(to right, rgba(148,163,184,.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,.12) 1px, transparent 1px)',
      },
      animation: {
        float: 'float 7s ease-in-out infinite',
        'float-slow': 'float 11s ease-in-out infinite',
        shimmer: 'shimmer 2.2s linear infinite',
        'fade-up': 'fadeUp .7s cubic-bezier(.22,1,.36,1) both',
        'pulse-ring': 'pulseRing 2.8s ease-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-14px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-700px 0' },
          '100%': { backgroundPosition: '700px 0' },
        },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseRing: {
          '0%': { transform: 'scale(.8)', opacity: '.55' },
          '70%': { transform: 'scale(1.6)', opacity: '0' },
          '100%': { opacity: '0' },
        },
      },
    },
  },
  plugins: [],
};

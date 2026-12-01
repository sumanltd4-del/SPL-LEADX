/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#080D18',
          900: '#0C1320',
          850: '#111827',
          800: '#141D2C',
          700: '#1E293B'
        },
        gold: {
          300: '#FFE585',
          400: '#FFD95A',
          500: '#F4C542',
          600: '#DDAE22'
        }
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif']
      },
      boxShadow: {
        card: '0 18px 48px rgba(0,0,0,.22)',
        gold: '0 0 0 1px rgba(244,197,66,.18), 0 12px 36px rgba(244,197,66,.08)'
      },
      keyframes: {
        shimmer: { '100%': { transform: 'translateX(100%)' } },
        'logo-glow': { '0%,100%': { opacity: '.35', transform: 'scale(.94)' }, '50%': { opacity: '.75', transform: 'scale(1.08)' } },
        shake: { '0%,100%': { transform: 'translateX(0)' }, '25%': { transform: 'translateX(-3px)' }, '75%': { transform: 'translateX(3px)' } }
      },
      animation: {
        shimmer: 'shimmer 1.8s infinite',
        'logo-glow': 'logo-glow 2.4s ease-in-out infinite',
        shake: 'shake .25s ease-in-out'
      }
    }
  },
  plugins: []
}

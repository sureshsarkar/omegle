/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'] },
      colors: {
        // Semantic tokens driven by CSS variables (see index.css) so light/dark share one palette
        bg: 'rgb(var(--bg) / <alpha-value>)',
        surface: 'rgb(var(--surface) / <alpha-value>)',
        surface2: 'rgb(var(--surface2) / <alpha-value>)',
        line: 'rgb(var(--line) / <alpha-value>)',
        ink: 'rgb(var(--ink) / <alpha-value>)',
        muted: 'rgb(var(--muted) / <alpha-value>)',
        brand: { DEFAULT: '#7c5cff', 400: '#9b82ff', 500: '#7c5cff', 600: '#6a45f5' },
        accent: '#22d3ee',
      },
      boxShadow: {
        glow: '0 0 40px -8px rgba(124,92,255,.55)',
        card: '0 10px 40px -12px rgba(0,0,0,.45)',
      },
      keyframes: {
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-18px)' } },
        ping2: { '0%': { transform: 'scale(.6)', opacity: '.7' }, '100%': { transform: 'scale(2.2)', opacity: '0' } },
        fadeUp: { from: { opacity: 0, transform: 'translateY(14px)' }, to: { opacity: 1, transform: 'none' } },
        pop: { from: { opacity: 0, transform: 'scale(.92)' }, to: { opacity: 1, transform: 'none' } },
      },
      animation: {
        float: 'float 9s ease-in-out infinite',
        ping2: 'ping2 2.4s cubic-bezier(0,0,.2,1) infinite',
        fadeUp: 'fadeUp .5s ease both',
        pop: 'pop .25s ease both',
      },
    },
  },
  plugins: [],
};

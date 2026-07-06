/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        graphite: '#0B0B0C',
        charcoal: '#151517',
        'charcoal-2': '#1C1C1F',
        gold: '#D4AF37',
        'gold-soft': '#E9DBA6',
        'gold-deep': '#A9821F',
        champagne: '#F5EFE0',
        muted: '#8E8C86',
        line: 'rgba(245,239,224,0.09)',
        'line-strong': 'rgba(245,239,224,0.18)',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'serif'],
        sans: ['"Jost"', 'sans-serif'],
      },
      letterSpacing: {
        luxury: '0.18em',
      },
    },
  },
  plugins: [],
};

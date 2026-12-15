/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#FAF8F4',
        'ivory-soft': '#F3EFE6',
        surface: '#FFFFFF',
        ink: '#171717',
        'ink-soft': '#2D2C29',
        muted: '#5C5A55',
        'muted-light': '#8A867E',
        hairline: '#E6E1D6',
        accent: '#5C6488',
        'accent-deep': '#454C6B',
        'lavender-tint': '#EAE7F2',
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'Cambria', 'serif'],
        sans: ['"Inter"', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
      },
      boxShadow: {
        editorial: '0 10px 30px -15px rgba(23, 23, 23, 0.08)',
        card: '0 4px 20px -8px rgba(23, 23, 23, 0.06)',
      },
      letterSpacing: {
        editorial: '0.18em',
      },
    },
  },
  plugins: [],
};

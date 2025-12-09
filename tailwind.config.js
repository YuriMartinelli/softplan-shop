/** @type {import('tailwindcss').Config} */
const colors = require('tailwindcss/colors');

module.exports = {
  content: ['./src/**/*.{html,ts}', './index.html'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0fdfc',
          100: '#ccfbf6',
          200: '#99f6e9',
          300: '#5eead7',
          400: '#2dd4bf',
          500: '#14b8a6',
          600: '#0d9488',
          700: '#0f766e',
          800: '#115e59',
          900: '#134e4a'
        },
        ink: '#0f172a',
        muted: '#1f2937',
        border: '#e5e7eb',
        surface: '#f8fafc'
      },
      fontFamily: {
        sans: ['Inter', 'Segoe UI', 'system-ui', 'sans-serif']
      },
      boxShadow: {
        soft: '0 10px 30px rgba(15, 23, 42, 0.08)'
      },
      borderRadius: {
        xl: '14px'
      }
    }
  },
  plugins: [],
};


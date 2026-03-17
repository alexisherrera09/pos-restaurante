import forms from '@tailwindcss/forms'

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: { 50: '#fff7ed', 500: '#f97316', 600: '#ea580c', 700: '#c2410c' },
        secondary: { 500: '#1e293b', 600: '#0f172a' },
      },
    },
  },
  plugins: [forms],
}


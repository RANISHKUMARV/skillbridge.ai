/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          light: '#2DD4BF',
          DEFAULT: '#0D9488',
          dark: '#0F766E',
          glow: 'rgba(45, 212, 191, 0.15)'
        },
        darkbg: {
          DEFAULT: '#0B1329',
          card: '#1C2541',
          border: '#3A506B'
        }
      }
    },
  },
  plugins: [],
}

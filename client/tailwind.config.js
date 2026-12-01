/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        background: {
          DEFAULT: '#090a0d',
          surface: '#111317',
          card: '#16181f',
          elevated: '#1e212b',
        },
        charcoal: {
          900: '#121316',
          800: '#191b20',
          700: '#23262d',
          600: '#323640',
          500: '#484d5b',
          400: '#6b7280',
        },
        brand: {
          orange: '#ff6200',
          orangeHover: '#ff771f',
          orangeMuted: '#ff620020',
          orangeBorder: '#ff620040',
          lightOrange: '#ff9248',
          darkOrange: '#cc4e00',
        },
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        'glow-orange': '0 0 25px -5px rgba(255, 98, 0, 0.25)',
        'glow-orange-sm': '0 0 12px -2px rgba(255, 98, 0, 0.20)',
        'card-dark': '0 4px 20px -2px rgba(0, 0, 0, 0.5)',
      },
    },
  },
  plugins: [],
}

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        surface: {
          0: '#0a0a0b',
          1: '#111113',
          2: '#18181b',
          3: '#1f1f23',
          4: '#26262c',
        },
        border: {
          DEFAULT: '#2a2a30',
          subtle: '#1e1e24',
          strong: '#3a3a44',
        },
        txt: {
          primary: '#f0f0f3',
          secondary: '#9898a8',
          muted: '#5a5a68',
        },
        accent: {
          DEFAULT: '#6366f1',
          hover: '#7c7ff3',
          muted: 'rgba(99,102,241,0.12)',
          border: 'rgba(99,102,241,0.25)',
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease-out',
        'slide-up': 'slideUp 0.2s ease-out',
      },
      keyframes: {
        fadeIn: { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp: { from: { opacity: 0, transform: 'translateY(8px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
      },
    },
  },
  plugins: [],
}


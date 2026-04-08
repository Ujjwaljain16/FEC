import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: 'rgb(var(--calendar-primary) / <alpha-value>)',
          50: '#eef9f4',
          100: '#d6f2e2',
          500: '#1f8f5f',
          700: '#166746',
        },
        accent: {
          DEFAULT: 'rgb(var(--calendar-accent) / <alpha-value>)',
          100: '#fff1dd',
          500: '#f2994a',
          700: '#b3661a',
        },
        surface: {
          DEFAULT: '#ffffff',
          elevated: '#f8faf9',
          inverse: '#10221a',
        },
        muted: {
          DEFAULT: '#5d6964',
          100: '#f3f5f4',
          300: '#d8dddb',
          600: '#5d6964',
        },
      },
      spacing: {
        18: '4.5rem',
        88: '22rem',
      },
      borderRadius: {
        card: '0.875rem',
        panel: '1.25rem',
      },
      boxShadow: {
        soft: '0 12px 30px -18px rgba(15, 46, 34, 0.35)',
      },
      fontFamily: {
        sans: ['Manrope', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Sora', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        serif: ['Cormorant Garamond', 'ui-serif', 'Georgia', 'serif'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
    },
  },
  plugins: [],
}

export default config

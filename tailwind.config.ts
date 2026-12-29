import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#eef3f9',
          100: '#d7e3f1',
          200: '#b3c9e4',
          300: '#81a5d2',
          400: '#4f7ebd',
          500: '#2d5ea0',
          600: '#1f4782',
          700: '#163462',
          800: '#0f2344',
          900: '#0b192e',
          950: '#040d1c',
        },
        teal: {
          50: '#f0fdfa',
          100: '#ccfbf1',
          200: '#99f6e4',
          300: '#5eead4',
          400: '#2dd4bf',
          500: '#14b8a6',
          600: '#0d9488',
          700: '#0f766e',
          800: '#115e59',
          900: '#134e4a',
        },
        signal: {
          50: '#fff7ed',
          100: '#ffedd5',
          200: '#fed7aa',
          300: '#fdba74',
          400: '#fb923c',
          500: '#f97316',
          600: '#ea580c',
          700: '#c2410c',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'SFMono-Regular', 'Consolas', 'monospace'],
      },
      boxShadow: {
        soft: '0 2px 12px -2px rgba(11, 25, 46, 0.06), 0 1px 3px rgba(11, 25, 46, 0.04)',
        elevated: '0 10px 30px -8px rgba(11, 25, 46, 0.14), 0 4px 10px -2px rgba(11, 25, 46, 0.06)',
        glow: '0 0 0 1px rgba(13, 148, 136, 0.28), 0 8px 24px -6px rgba(13, 148, 136, 0.22)',
      },
    },
  },
  plugins: [],
};

export default config;

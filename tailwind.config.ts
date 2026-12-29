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
        ink: {
          950: '#060d17',
          900: '#0a1628',
          800: '#0c1726',
          700: '#112035',
          600: '#1c2f4a',
        },
        canvas: {
          light: '#f6f7f4',
          inset: '#eff2f5',
          dark: '#060d17',
        },
        petrol: {
          50: '#ecfeff',
          100: '#cffafe',
          200: '#a5f3fc',
          300: '#67e8f9',
          400: '#22d3ee',
          500: '#06b6d4',
          600: '#0e7490',
          700: '#0d657d',
          800: '#155e75',
          900: '#164e63',
        },
        navy: {
          50: '#eef2f6',
          100: '#d8e1ec',
          200: '#b3c4d8',
          300: '#819cb9',
          400: '#4e7399',
          500: '#2d5179',
          600: '#1f3e63',
          700: '#142d4c',
          800: '#0e2038',
          900: '#0a1628',
          950: '#060d17',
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
          50: '#fffbeb',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#fbbf24',
          500: '#d97706',
          600: '#b45309',
          700: '#92400e',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'SFMono-Regular', 'Consolas', 'monospace'],
      },
      boxShadow: {
        soft: '0 1px 2px 0 rgba(10, 22, 40, 0.04)',
        elevated: '0 4px 16px -4px rgba(10, 22, 40, 0.10), 0 1px 3px rgba(10, 22, 40, 0.05)',
        glow: '0 0 0 1px rgba(14, 116, 144, 0.35), 0 4px 14px -4px rgba(14, 116, 144, 0.18)',
      },
    },
  },
  plugins: [],
};

export default config;

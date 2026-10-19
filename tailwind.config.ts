import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: 'class',
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        slate: {
          50: '#f9fafb',
          100: '#f4f4f5',
          200: '#e4e4e7',
          300: '#d4d4d8',
          400: '#a1a1aa',
          500: '#71717a',
          600: '#52525b',
          700: '#3f3f46',
          800: '#27272a',
          850: '#1f1f23',
          900: '#18181b',
          950: '#09090b',
        },
        brand: {
          blue: {
            50: '#f0f5fa',
            100: '#dbeafe',
            200: '#b3d4f0',
            300: '#80b7e3',
            400: '#4d99d6',
            500: '#004A83', // DepEd Institutional Blue
            600: '#004275',
            700: '#003762',
            800: '#002d4f',
            900: '#002038',
            950: '#00111e',
          },
          gold: {
            50: '#fbfaf3',
            100: '#f5f2d9',
            200: '#ebe5b5',
            300: '#dfd78e',
            400: '#d3c868',
            500: '#BCB47C', // DepEd Institutional Gold
            600: '#a9a066',
            700: '#8e8655',
            800: '#716a44',
            900: '#5c5738',
          },
        },
        deped: {
          blue: '#004A83',
          navy: '#003762',
          dark: '#002038',
          gold: '#BCB47C',
          goldDark: '#8e8655',
          goldLight: '#fbfaf3',
        },
      }
    },
  },
  plugins: [],
};
export default config;

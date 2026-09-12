import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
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
          gold: '#BCB47C',
        },
        emerald: {
          50: '#f0f5fa',
          100: '#dbeafe',
          200: '#b3d4f0',
          300: '#80b7e3',
          400: '#4d99d6',
          500: '#004A83', // Brand Blue
          600: '#004275',
          700: '#003762',
          800: '#002d4f',
          850: '#002643',
          900: '#002038',
          950: '#00111e',
        },
        amber: {
          50: '#fbfaf3',
          100: '#f5f2d9',
          200: '#ebe5b5',
          300: '#dfd78e',
          400: '#d3c868',
          500: '#BCB47C', // Brand Gold
          600: '#a9a066',
          700: '#8e8655',
          800: '#716a44',
          900: '#5c5738',
        }
      }
    },
  },
  plugins: [],
};
export default config;

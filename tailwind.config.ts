import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        parchment: {
          50: "#fbf8f3",
          100: "#f5eee0",
          200: "#e8dabd",
          300: "#d6bd8c",
          400: "#c19c5e",
          500: "#a87f43",
          600: "#8a6532",
          700: "#6a4c25",
          800: "#4a341a",
          900: "#2d1f10",
        },
        forest: {
          50: "#f3f7f3",
          100: "#dceadc",
          200: "#b8d4b6",
          300: "#8bb589",
          400: "#5e955b",
          500: "#3f7740",
          600: "#2f5d31",
          700: "#244828",
          800: "#1a3320",
          900: "#101f14",
        },
      },
      fontFamily: {
        sans: ["system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
        serif: ["Georgia", "Cambria", "Times New Roman", "serif"],
      },
    },
  },
  plugins: [],
};

export default config;

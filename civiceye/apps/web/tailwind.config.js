/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eff8ff",
          100: "#dbefff",
          200: "#bfe3ff",
          300: "#93d1ff",
          400: "#60b7ff",
          500: "#2f97ff",
          600: "#1477f3",
          700: "#0f60c8",
          800: "#124fa3",
          900: "#144382",
        },
        mint: {
          50: "#ecfdf5",
          100: "#d1fae5",
          200: "#a7f3d0",
          300: "#6ee7b7",
          400: "#34d399",
          500: "#10b981",
          600: "#059669",
          700: "#047857",
          800: "#065f46",
          900: "#064e3b",
        },
      },
      boxShadow: {
        soft: "0 10px 25px -12px rgba(16, 24, 40, 0.25)",
      },
    },
  },
  plugins: [],
};


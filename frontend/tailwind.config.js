/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "sans-serif"],
      },
      colors: {
        darkBg: "#0f172a", // Slate 900
        cardBg: "#1e293b", // Slate 800
        borderBg: "#334155", // Slate 700
      },
    },
  },
  plugins: [],
};

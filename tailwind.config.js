/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        asphalt: "#2C2C2C",
        olive: "#5C6B3A",
        gold: "#B8972E",
        cream: "#F5F3EE",
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Bebas Neue"', 'Impact', 'sans-serif'],
      },
      boxShadow: {
        card: "0 4px 18px -8px rgba(0,0,0,0.25)",
      },
    },
  },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        dark: "#101820",
        accent: "#FEE715",
        "dark-gray": "#1E272E",
      },
      boxShadow: {
        'glow': '0 0 15px rgba(254, 231, 21, 0.4)',
      }
    },
  },
  plugins: [],
}

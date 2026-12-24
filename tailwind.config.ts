import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ivory: "#f7efe3",
        cream: "#fbf7ef",
        champagne: "#e9dcc4",
        sand: "#d9c2ab",
        gold: "#b98a44",
        brass: "#c9974f",
        terracotta: "#a85a32",
        espresso: "#2b1a10",
        cocoa: "#4a2c1c",
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;

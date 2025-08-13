import type { Config } from "tailwindcss";

export default {
  darkMode: 'class',
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0b0f16",
      },
      boxShadow: { glass: "0 10px 30px rgba(0,0,0,0.35)" },
    },
  },
  plugins: [],
} satisfies Config;

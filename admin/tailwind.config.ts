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
          cream: "#faf8f4",
          warm: "#fdfbf8",
          sand: "#fff7ec",
          ink: "#28221c",
          text: "#35302b",
          muted: "#79736d",
          coffee: "#56371f",
          "coffee-dark": "#3d2614",
          forest: "#233c2a",
          "forest-light": "#31533a",
          gold: "#b77d37",
          "gold-dark": "#98602a",
          "gold-light": "#d0a15f",
          line: "#eee8e0",
          border: "#d9b58b",
          dark: "#191714",
        },
      },
      fontFamily: {
        sans: ["var(--font-dm-sans)", "DM Sans", "Arial", "sans-serif"],
        display: ["var(--font-oswald)", "Oswald", "Impact", "sans-serif"],
        serif: ["Georgia", "serif"],
      },
      backgroundImage: {
        "gold-gradient": "linear-gradient(135deg, #bd873f 0%, #a96b2e 100%)",
        "gold-gradient-light": "linear-gradient(135deg, #d0a15f 0%, #bc813d 100%)",
      },
      boxShadow: {
        card: "0 2px 10px rgba(40, 34, 28, 0.04)",
        "card-hover": "0 12px 28px rgba(40, 34, 28, 0.09)",
        popover: "0 14px 40px rgba(40, 34, 28, 0.14)",
      },
    },
  },
  plugins: [],
};

export default config;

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
        obsidian: "#0A0B0F",
        void: "#12141A",
        iron: "#1E2130",
        slate: "#4A5270",
        ash: "#7A7F94",
        parchment: "#EDE8DC",
        gold: "#C9A84C",
        amber: "#E8B94F",
        molten: "#F5D07A",
        prophecy: "#2ECC8F",
        omen: "#E84545",
      },
      fontFamily: {
        cinzel: ["var(--font-cinzel)", "serif"],
        mono: ["var(--font-mono)", "monospace"],
        sans: ["var(--font-sans)", "sans-serif"],
      },
      animation: {
        "pulse-gold": "pulse-gold 2s ease-in-out infinite",
        ticker: "ticker 40s linear infinite",
        "fade-in-right": "fade-in-right 0.4s ease-out",
        "fade-in-up": "fade-in-up 0.5s ease-out",
        glow: "glow 2s ease-in-out infinite alternate",
        blink: "blink 1s step-end infinite",
        "spin-slow": "spin 8s linear infinite",
      },
      keyframes: {
        "pulse-gold": {
          "0%, 100%": { opacity: "1", boxShadow: "0 0 8px #C9A84C" },
          "50%": { opacity: "0.6", boxShadow: "0 0 24px #C9A84C" },
        },
        ticker: {
          "0%": { transform: "translateX(100%)" },
          "100%": { transform: "translateX(-200%)" },
        },
        "fade-in-right": {
          "0%": { opacity: "0", transform: "translateX(20px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        "fade-in-up": {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        glow: {
          "0%": { textShadow: "0 0 4px #C9A84C, 0 0 8px #C9A84C" },
          "100%": { textShadow: "0 0 8px #E8B94F, 0 0 20px #E8B94F, 0 0 40px #C9A84C" },
        },
        blink: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0" },
        },
      },
    },
  },
  plugins: [],
};
export default config;

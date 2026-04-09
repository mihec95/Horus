import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#071018",
        panel: "#0c1622",
        panelAlt: "#101f30",
        line: "rgba(148, 197, 255, 0.16)",
        glow: "#63d7ff",
        aircraft: "#67e8f9",
        ship: "#f59e0b",
        satellite: "#a78bfa",
        success: "#4ade80",
        warning: "#fbbf24",
        danger: "#fb7185"
      },
      fontFamily: {
        sans: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"]
      },
      boxShadow: {
        hud: "0 0 0 1px rgba(148, 197, 255, 0.12), 0 0 24px rgba(34, 211, 238, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;

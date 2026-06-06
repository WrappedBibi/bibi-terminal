import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Bibi Desk palette: refined quant-desk look, not neon.
        ink: "#0B0C0F",
        panel: "#121419",
        "panel-2": "#171A21",
        line: "#23262F",
        gold: "#D8A84B",
        "gold-dim": "#9C7C39",
        cream: "#ECE6D7",
        "cream-dim": "#9A9588",
        long: "#5FB58A",
        short: "#D2715E",
      },
      fontFamily: {
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        panel: "0 1px 0 0 rgba(255,255,255,0.02) inset, 0 8px 24px -12px rgba(0,0,0,0.6)",
      },
      keyframes: {
        pulse_ring: {
          "0%": { transform: "scale(0.8)", opacity: "0.7" },
          "70%": { transform: "scale(2.4)", opacity: "0" },
          "100%": { transform: "scale(2.4)", opacity: "0" },
        },
        flash: {
          "0%": { backgroundColor: "rgba(216,168,75,0.14)" },
          "100%": { backgroundColor: "transparent" },
        },
      },
      animation: {
        "pulse-ring": "pulse_ring 2s ease-out infinite",
        flash: "flash 1.1s ease-out 1",
      },
    },
  },
  plugins: [],
};

export default config;

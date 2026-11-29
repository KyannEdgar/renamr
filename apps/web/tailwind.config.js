/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class", '[data-theme="dark"]'],
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        text: "var(--text)",
        muted: "var(--muted)",
        surface: "var(--surface)",
        base: "var(--bg)",
        primary: {
          DEFAULT: "#990011",
          hover: "#7d000e",
          neon: "#E6001A",
          glow: "rgba(230, 0, 26, 0.4)",
        },
        void: {
          DEFAULT: "#09090b",
          deep: "#050507",
          elevated: "#0d0d11",
        },
        porcelain: {
          DEFAULT: "#FCF6F5",
          muted: "#F3ECEB",
        },
      },
      fontFamily: {
        display: ["Coolvetica", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
        body: ["Plus Jakarta Sans", "Inter", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "Monaco", "Consolas", "monospace"],
      },
      letterSpacing: {
        display: "-0.024em",
      },
      boxShadow: {
        glass: "0 8px 32px 0 rgba(0, 0, 0, 0.37)",
        "glass-light": "0 8px 32px 0 rgba(153, 0, 17, 0.06)",
        "liquid-glow": "0 0 30px rgba(153, 0, 17, 0.35)",
        "neon-glow": "0 0 25px rgba(230, 0, 26, 0.5)",
      },
      keyframes: {
        "liquid-drift": {
          "0%, 100%": { transform: "translate(0px, 0px) scale(1)" },
          "33%": { transform: "translate(30px, -40px) scale(1.1)" },
          "66%": { transform: "translate(-25px, 20px) scale(0.95)" },
        },
        "liquid-drift-reverse": {
          "0%, 100%": { transform: "translate(0px, 0px) scale(1)" },
          "33%": { transform: "translate(-40px, 35px) scale(1.08)" },
          "66%": { transform: "translate(20px, -30px) scale(0.92)" },
        },
        "laser-scan": {
          "0%": { top: "0%", opacity: "0" },
          "15%": { opacity: "1" },
          "85%": { opacity: "1" },
          "100%": { top: "100%", opacity: "0" },
        },
        "radar-pulse": {
          "0%": { transform: "scale(0.95)", opacity: "0.8" },
          "50%": { transform: "scale(1.05)", opacity: "0.4" },
          "100%": { transform: "scale(0.95)", opacity: "0.8" },
        },
        "molten-pulse": {
          "0%, 100%": { transform: "scale(1) rotate(0deg)" },
          "50%": { transform: "scale(1.05) rotate(180deg)" },
        },
        "float-gentle": {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-12px)" },
        },
      },
      animation: {
        "liquid-drift": "liquid-drift 14s ease-in-out infinite",
        "liquid-drift-slow": "liquid-drift-reverse 18s ease-in-out infinite",
        "laser-scan": "laser-scan 2.4s ease-in-out infinite",
        "radar-pulse": "radar-pulse 3s ease-in-out infinite",
        "molten-pulse": "molten-pulse 24s ease-in-out infinite",
        "float-gentle": "float-gentle 6s ease-in-out infinite",
      },
      backdropBlur: {
        xs: "2px",
      },
    },
  },
  plugins: [],
};

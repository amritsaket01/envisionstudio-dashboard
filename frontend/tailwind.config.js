/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#0B0E14",
        surface: "#131722",
        elevated: "#1A1F2E",
        line: "#232838",
        ink: "#E7E9EE",
        muted: "#8B93A7",
        faint: "#5B6478",
        violet: "#6C5CE7",
        blue: "#4C7DF0",
        status: {
          active: "#34C77B",
          completed: "#4C7DF0",
          onhold: "#E0A73E",
          pending: "#6B7280",
          inprogress: "#8B7CF6",
        },
        danger: "#EF5A6F",
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        sans: ["'Inter'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      backgroundImage: {
        "brand-gradient": "linear-gradient(135deg, #6C5CE7 0%, #4C7DF0 100%)",
      },
      clipPath: {
        hex: "polygon(25% 5%, 75% 5%, 100% 50%, 75% 95%, 25% 95%, 0% 50%)",
      },
      boxShadow: {
        card: "0 1px 0 0 rgba(255,255,255,0.03) inset, 0 8px 24px -12px rgba(0,0,0,0.5)",
        glow: "0 0 0 1px rgba(108,92,231,0.4), 0 0 24px -4px rgba(108,92,231,0.35)",
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: 0, transform: "translateY(6px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
      },
      animation: {
        fadeUp: "fadeUp 0.35s ease-out both",
      },
    },
  },
  plugins: [],
};

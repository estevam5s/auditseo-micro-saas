import type { Config } from "tailwindcss"

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        bg: "#070b14",
        bg2: "#0b1120",
        card: "rgba(17,24,39,0.6)",
        bd: "rgba(148,163,184,0.14)",
        txt: "#e2e8f0",
        mut: "#94a3b8",
        acc: "#22d3ee",
        acc2: "#818cf8",
        good: "#34d399",
        warn: "#fbbf24",
        bad: "#f87171",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      backgroundImage: {
        "grid-glow": "radial-gradient(60% 60% at 50% 0%, rgba(34,211,238,0.12), transparent 70%)",
      },
      keyframes: {
        float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-8px)" } },
        shimmer: { "100%": { transform: "translateX(100%)" } },
      },
      animation: {
        float: "float 6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
}
export default config

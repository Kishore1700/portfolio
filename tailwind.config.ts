import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/components/**/*.{js,ts,jsx,tsx,mdx}", "./src/app/**/*.{js,ts,jsx,tsx,mdx}", "./src/content/**/*.ts"],
  theme: {
    extend: {
      colors: {
        sky: { top: "#5FB7F2", low: "#CDEEFF", ink: "#14263A" },
        moss: { DEFAULT: "#5DAA3E", dark: "#3F7F2A", light: "#86CC5E" },
        soil: { DEFAULT: "#7A5235", dark: "#5E3E27" },
        stone: { DEFAULT: "#6E737C", dark: "#4E525A" },
        deep: { DEFAULT: "#2C2F36", dark: "#202228" },
        bedrock: "#141518",
        panel: { DEFAULT: "#1E2026", 2: "#272A31", edge: "#454953", hi: "#5C616C" },
        gold: { DEFAULT: "#F2C94C", dark: "#B8902A" },
        gem: "#4FD1C5",
        ember: "#FF8A3D",
        cream: "#F4EFE6",
        dust: "#B9BCC4",
      },
      fontFamily: {
        pixel: ["var(--font-pixel)", "monospace"],
        label: ["var(--font-label)", "monospace"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      fontSize: {
        "fl-hero": ["clamp(2.75rem, 9vw, 8rem)", { lineHeight: "0.95", letterSpacing: "-0.01em" }],
        "fl-h2": ["clamp(2rem, 5vw, 4rem)", { lineHeight: "1.05" }],
        "fl-h3": ["clamp(1.375rem, 2.4vw, 2rem)", { lineHeight: "1.15" }],
        "fl-lead": ["clamp(1.0625rem, 1.4vw, 1.25rem)", { lineHeight: "1.6" }],
      },
      keyframes: {
        bob: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-6px)" } },
        spin3d: { from: { transform: "rotateX(-24deg) rotateY(0deg)" }, to: { transform: "rotateX(-24deg) rotateY(360deg)" } },
      },
      animation: { bob: "bob 2.4s steps(6) infinite", spin3d: "spin3d 9s linear infinite" },
    },
  },
  plugins: [],
};

export default config;

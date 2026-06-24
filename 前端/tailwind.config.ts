import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // 站点主色：洋红 / 紫罗兰 / 酒红 / 暗蓝
        cosmic: {
          bg: "#030008",
          magenta: "#ff2ed8",
          violet: "#9922cc",
          deepViolet: "#441166",
          wine: "#7a1a3a",
          inkBlue: "#1a1340",
          starlight: "#e8e0ff",
        },
      },
      fontFamily: {
        sans: [
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "PingFang SC",
          "Hiragino Sans GB",
          "Microsoft YaHei",
          "sans-serif",
        ],
        mono: [
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Monaco",
          "Consolas",
          "monospace",
        ],
      },
      keyframes: {
        "fade-in": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "twinkle": {
          "0%, 100%": { opacity: "0.4" },
          "50%": { opacity: "1" },
        },
        "nebula-drift": {
          "0%, 100%": { transform: "translate3d(0,0,0) scale(1)" },
          "50%": { transform: "translate3d(2%, -1%, 0) scale(1.04)" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.6s ease-out forwards",
        "twinkle-slow": "twinkle 3s ease-in-out infinite",
        "twinkle-fast": "twinkle 2s ease-in-out infinite",
        "nebula-drift": "nebula-drift 24s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;

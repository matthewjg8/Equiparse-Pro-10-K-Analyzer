import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        "ep-bg": "#141824",
        "ep-card": "#1f2537",
        "ep-border": "#2e3440",
        "ep-text": "#e8eaf0",
        "ep-muted": "#8b93a8",
        "ep-green": "#4a7c2f",
      },
    },
  },
  plugins: [],
};

export default config;

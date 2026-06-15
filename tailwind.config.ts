import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#17201b",
        field: "#f5f7f5",
        mint: "#d9f2e4",
        leaf: "#2f765a",
        amber: "#f5b544",
        coral: "#eb6b59"
      },
      boxShadow: {
        line: "0 1px 0 rgba(23, 32, 27, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;

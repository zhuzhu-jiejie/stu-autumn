import nextCoreWebVitals from "eslint-config-next/core-web-vitals";

const config = [
  ...nextCoreWebVitals,
  {
    ignores: [
      ".next/**",
      ".superpowers/**",
      ".worktrees/**",
      "coverage/**",
      "dist/**",
      "node_modules/**",
      "playwright-report/**",
      "test-results/**",
      "worktrees/**",
      "tsconfig.tsbuildinfo"
    ]
  }
];

export default config;

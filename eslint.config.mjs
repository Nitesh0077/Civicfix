import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

/** @type {import('eslint').Linter.Config[]} */
const eslintConfig = [
  {
    ignores: [
      "**/node_modules/**",
      "**/.next/**",
      "**/out/**",
      "**/build/**",
      "**/next-env.d.ts",
      "**/.system_generated/**",
      "**/.agents/**",
      "**/scratch/**",
      "**/openui-agent/**",
    ],
  },
  ...nextVitals,
  ...nextTs,
];

export default eslintConfig;

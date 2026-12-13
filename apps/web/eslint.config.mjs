import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const keyMessage =
  "The encryption key must never be persisted. It lives only in the share link and in memory.";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      "@typescript-eslint/no-floating-promises": "error",
      "@typescript-eslint/no-misused-promises": "error",

      "no-console": ["warn", { allow: ["warn", "error"] }],
      "react/forbid-dom-props": ["error", { forbid: ["style"] }],

      "no-restricted-globals": [
        "error",
        { name: "localStorage", message: keyMessage },
        { name: "sessionStorage", message: keyMessage },
      ],
    },
  },
]);

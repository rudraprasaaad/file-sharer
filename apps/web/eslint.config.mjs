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
  {
    // These files render JSX to a PNG on the server (next/og ImageResponse / Satori),
    // never to the browser, so the CSP never sees them. Satori requires inline
    // `style` and plain <img>; next/image does not work there.
    files: [
      "src/app/**/icon.tsx",
      "src/app/**/apple-icon.tsx",
      "src/app/**/opengraph-image.tsx",
      "src/app/**/twitter-image.tsx",
    ],
    rules: {
      "react/forbid-dom-props": "off",
      "@next/next/no-img-element": "off",
    },
  },
]);

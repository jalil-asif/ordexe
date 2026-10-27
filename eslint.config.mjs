import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

import unusedImports from "eslint-plugin-unused-imports";

/**
 * Code in `files` may not import the given groups. Flat config replaces a
 * rule's options per block, so each file set lists all of its restrictions.
 */
const forbid = (files, ...patterns) => ({
  files,
  rules: { "no-restricted-imports": ["error", { patterns }] },
});

const appsAndAliases = {
  group: ["@ordexe/dashboard", "@ordexe/dashboard/*", "@ordexe/storefront", "@ordexe/storefront/*", "**/apps/**", "@/*"],
  message: "Packages must not depend on apps or an app's '@/' alias; use @ordexe/<package>/... or a relative path.",
};

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    "**/.next/**",
    "**/out/**",
    "**/build/**",
    "**/next-env.d.ts",
    "**/node_modules/**",
    // Per-app re-exports of this file.
    "apps/*/eslint.config.mjs",
  ]),
  {
    // Next is installed per app, not at the workspace root.
    settings: { next: { rootDir: "apps/*/" } },
    plugins: {
      "unused-imports": unusedImports,
    },
    rules: {
      "unused-imports/no-unused-imports": "error",
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          caughtErrorsIgnorePattern: "^_",
        },
      ],
      // Reach other workspace packages through @ordexe/*, never ../../packages.
      "import/no-relative-packages": "error",
    },
  },

  // Boundaries: apps never import each other; packages never import apps
  // or an app's "@/" alias; layers are shared < ui < commerce.
  forbid(["apps/storefront/**"], {
    group: ["@ordexe/dashboard", "@ordexe/dashboard/*", "**/apps/dashboard/**"],
    message: "The storefront must not import the dashboard; move shared code to packages/*.",
  }),
  forbid(["apps/dashboard/**"], {
    group: ["@ordexe/storefront", "@ordexe/storefront/*", "**/apps/storefront/**"],
    message: "The dashboard must not import the storefront; move shared code to packages/*.",
  }),
  forbid(["packages/commerce/**"], appsAndAliases),
  forbid(["packages/ui/**"], appsAndAliases, {
    group: ["@ordexe/commerce", "@ordexe/commerce/*"],
    message: "packages/ui must not depend on packages/commerce.",
  }),
  forbid(["packages/shared/**"], appsAndAliases, {
    group: ["@ordexe/ui", "@ordexe/ui/*", "@ordexe/commerce", "@ordexe/commerce/*"],
    message: "packages/shared is the lowest layer.",
  }),
]);

export default eslintConfig;

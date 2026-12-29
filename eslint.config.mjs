import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // New React Compiler rules added in eslint-config-next@16; downgrade to warn
      // so existing verified components keep working without unrelated refactors.
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/refs": "warn",
    },
  },
  globalIgnores([".next/**", ".next-dev/**", "out/**", "build/**", "node_modules/**", "next-env.d.ts", "test-results/**", "playwright-report/**", "tests/e2e/screenshots/**"]),
]);

export default eslintConfig;

import nextVitals from "eslint-config-next/core-web-vitals";

const config = [
  ...nextVitals,
  {
    // These React Compiler checks were newly promoted by the Next 16 preset.
    // Keep the existing project lint contract while the components migrate.
    rules: {
      "react-hooks/preserve-manual-memoization": "off",
      "react-hooks/purity": "off",
      "react-hooks/refs": "off",
      "react-hooks/set-state-in-effect": "off",
      "react-hooks/static-components": "off",
    },
  },
  {
    files: ["scripts/filedrops-php-selftest.mjs"],
    rules: {
      // This Node self-test's filesystem adapter is named useHostFilesystem; it is not a React hook.
      "react-hooks/rules-of-hooks": "off",
    },
  },
  {
    ignores: [".next-dev/**", "coverage/**", "node_modules/**"],
  },
];

export default config;

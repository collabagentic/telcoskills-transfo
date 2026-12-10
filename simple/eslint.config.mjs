import next from "eslint-config-next";

// Même configuration que le site existant (règles react-hooks strictes comprises).
const config = [
  ...next,
  { ignores: [".next/**", "out/**", "node_modules/**", "next-env.d.ts"] },
  { rules: { "react/no-unescaped-entities": "off" } },
];

export default config;

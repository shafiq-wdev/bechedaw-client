import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
    // Stale Express scaffold files tracked in this nested repo; not part of the Next.js client.
    'src/app.ts',
    'src/index.ts',
    'src/config/database.ts',
    'src/config/env.ts',
    'src/lib/app-error.ts',
    'src/lib/logger.ts',
    'src/middleware/**',
    'src/modules/**',
    'src/routes/**',
    'vitest.config.ts',
    'tests/**',
  ]),
]);

export default eslintConfig;

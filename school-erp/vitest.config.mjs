import { defineConfig } from 'vitest/config';
import path from 'node:path';

export default defineConfig({
  resolve: {
    alias: {
      '@school-erp/auth': path.resolve(__dirname, 'packages/auth/src/index.ts'),
      '@school-erp/design-system': path.resolve(__dirname, 'packages/design-system/src/index.ts'),
    },
  },
  test: {
    environment: 'node',
    include: ['tests/unit/**/*.test.ts', 'tests/integration/**/*.test.ts'],
  },
});

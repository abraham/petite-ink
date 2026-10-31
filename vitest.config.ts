import { defineConfig } from 'vitest/config';

// Separate from vite.config.ts, whose `root: 'src'` would hide tests/ from discovery.
export default defineConfig({
  test: {
    include: ['tests/unit/**/*.test.ts'],
    environment: 'node',
  },
});

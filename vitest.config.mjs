import path from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    // Match webpack's resolve.modules, so imports like 'js/lib/utils' work.
    alias: { js: path.resolve(import.meta.dirname, 'src/js') },
  },
  test: {
    include: ['tests/unit/**/*.test.js'],
  },
});

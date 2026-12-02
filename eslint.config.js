const js = require('@eslint/js');
const globals = require('globals');
const prettierRecommended = require('eslint-plugin-prettier/recommended');

module.exports = [
  {
    ignores: ['dist/'],
  },
  js.configs.recommended,
  {
    // Browser code, bundled by webpack (which provides require()).
    files: ['src/**/*.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.browser,
        ...globals.commonjs,
      },
    },
  },
  {
    // Node-side config files.
    files: ['*.config.js'],
    languageOptions: {
      sourceType: 'commonjs',
      globals: globals.node,
    },
  },
  // Last, so it can switch off any rules that conflict with Prettier.
  prettierRecommended,
];

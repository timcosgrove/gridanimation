const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const ESLintPlugin = require('eslint-webpack-plugin');

module.exports = (env, argv) => ({
  entry: './src/js/index.js',
  output: {
    filename: 'js/bundle.js',
    path: path.resolve(__dirname, 'dist'),
    clean: true,
  },
  resolve: {
    modules: [path.resolve(__dirname, 'src'), 'node_modules'],
  },
  devServer: {
    static: path.join(__dirname, 'dist'),
    compress: true,
    port: 9876,
  },
  plugins: [
    new HtmlWebpackPlugin({
      title: 'Grid glass backdrop',
    }),
    new ESLintPlugin({
      context: path.resolve(__dirname, 'src'),
      // Auto-fix locally; never rewrite files in CI, where problems must fail the build.
      fix: !process.env.CI,
    }),
  ],
  module: {
    rules: [
      {
        test: /\.css$/,
        use: ['style-loader', 'css-loader'],
      },
      {
        test: /\.(png|jpg|gif|woff|woff2|eot|ttf|otf)$/,
        type: 'asset/resource',
      },
      {
        // Inline the SVG markup as a string so index.js can inject it.
        test: /\.svg$/,
        type: 'asset/source',
      },
    ],
  },
  devtool: argv.mode === 'production' ? false : 'eval-cheap-source-map',
  // Runs locally behind the glass, so bundle size warnings aren't useful.
  performance: { hints: false },
});

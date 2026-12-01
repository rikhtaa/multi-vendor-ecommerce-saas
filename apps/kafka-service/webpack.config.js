const { NxAppWebpackPlugin } = require('@nx/webpack/app-plugin');
const { join, resolve } = require('path');

module.exports = {
  // This file exports a plain object, so Nx does not pass its `watch` flag
  // through. Without this, `nx serve` builds once and then restarts the app
  // in an endless loop. Watch only when running under `serve`.
  watch: process.env.NX_TASK_TARGET_TARGET === "serve",
  watchOptions: {
    ignored: ["**/node_modules/**", "**/out-tsc/**", "**/dist/**", "**/.nx/**", "**/tmp/**"],
  },
  resolve: {
    alias:{
      "@packages": resolve(__dirname, "../../packages")
    },
    extensions: [".ts", ".js"]
  },
  plugins: [
    new NxAppWebpackPlugin({
      target: 'node',
      compiler: 'tsc',
      main: './src/main.ts',
      tsConfig: './tsconfig.app.json',
      assets: ["./src/assets"],
      optimization: false,
      outputHashing: 'none',
      generatePackageJson: false,
      sourceMap: true,
    })
  ],
};

import { defineConfig } from 'vite'
export default defineConfig({
  base: './',
  esbuild: { jsx: 'automatic', jsxImportSource: 'preact' },
  build: { target: 'safari17', chunkSizeWarningLimit: 2500, assetsInlineLimit: 0, modulePreload: false, cssMinify: false },
})

import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { defineConfig } from 'vite'
const hecha = new Date().toISOString()
/** En pantallas táctiles, «:hover» se queda pegado después de tocar: esas reglas solo valen con ratón. */
const soloRaton = { postcssPlugin: 'solo-raton', Rule(r, { AtRule }) {
  if (r.parent.type === 'atrule' && r.parent.params === '(hover:hover)' || !r.selectors.every(s => s.includes(':hover'))) return
  const m = new AtRule({ name: 'media', params: '(hover:hover)' }); r.replaceWith(m); m.append(r) } }
/** Al compilar, apunta la versión y la lista de archivos para que el juego funcione sin conexión y se actualice solo. */
const enLinea = { name: 'en-linea', apply: 'build', closeBundle() {
  const V = Object.fromEntries(readdirSync('dist', { recursive: true, withFileTypes: true }).filter(f => f.isFile()).map(f => `${f.parentPath}/${f.name}`.replace(/^dist\//, '')).filter(r => !/^(index\.html|sw\.js|version\.json|\.)/.test(r)).sort().map(r => [r, createHash('sha256').update(readFileSync('dist/' + r)).digest('hex').slice(0, 10)]))
  const ya = Object.keys(V).filter(r => /^(ciudad\/|assets\/index|assets\/[a-z-]+-latin-(wdth|opsz)|textura\/|luz\/|manifest|icono)/.test(r))
  writeFileSync('dist/sw.js', readFileSync('herramientas/sw.js', 'utf8').replace('__ARCHIVOS__', JSON.stringify(V)).replace('__PRIMERO__', JSON.stringify(ya))); writeFileSync('dist/version.json', JSON.stringify({ hecha })) } }
export default defineConfig({
  base: './',
  define: { __HECHA__: JSON.stringify(hecha) },
  plugins: [enLinea],
  css: { postcss: { plugins: [soloRaton] } },
  esbuild: { jsx: 'automatic', jsxImportSource: 'preact' },
  build: { target: 'safari17', chunkSizeWarningLimit: 2500, assetsInlineLimit: 0, modulePreload: false, cssMinify: false },
})

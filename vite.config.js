import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// The build is one plain script, so dist/ also works when uploaded to any folder on any host.
const plainScript = {
  name: 'plain-script',
  apply: 'build',
  transformIndexHtml: { order: 'post', handler: (html) => html.replace(/<script type="module" crossorigin/g, '<script defer').replace(/<link rel="stylesheet" crossorigin/g, '<link rel="stylesheet"') },
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), plainScript],
  build: { cssCodeSplit: false, assetsInlineLimit: 200000, modulePreload: false, rollupOptions: { onwarn: (w, show) => w.code !== 'EMPTY_IMPORT_META' && show(w), output: { format: 'iife', entryFileNames: 'assets/app.js', assetFileNames: 'assets/[name][extname]' } } },
})

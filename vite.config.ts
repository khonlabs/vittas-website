import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { ADDRESS } from './src/site.ts'

export default defineConfig({
  server: { port: 3100 },
  resolve: { tsconfigPaths: true },
  plugins: [
    // Every page is written to dist/client as HTML, so any file server can host the site
    tanstackStart({
      prerender: { enabled: true, crawlLinks: true, failOnError: true },
      sitemap: { host: ADDRESS },
    }),
    // Must come after TanStack Start
    viteReact({ compiler: { logDiagnostics: true } }),
  ],
})

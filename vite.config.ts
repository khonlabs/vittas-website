import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { markdown } from './src/docs/markdown.ts'
import { PAGES, pathOf } from './src/docs/navigation.ts'
import { ADDRESS } from './src/site.ts'

export default defineConfig({
  server: { port: 3100 },
  resolve: { tsconfigPaths: true },
  plugins: [
    markdown(),
    // Every page is written to dist/client as HTML, so any file server can host the site
    tanstackStart({
      pages: ['/', ...PAGES.map(({ slug }) => pathOf(slug))].map((path) => ({ path })),
      prerender: { enabled: true, crawlLinks: false, failOnError: true },
      sitemap: { host: ADDRESS },
    }),
    // Must come after TanStack Start
    viteReact({ compiler: { logDiagnostics: true } }),
  ],
})

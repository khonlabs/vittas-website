import sans from '@fontsource-variable/hubot-sans/files/hubot-sans-latin-wdth-normal.woff2?url'
import { createRootRoute, HeadContent, Outlet, Scripts } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { PICK_MODE } from '~/scene/stage'
import { ABOUT, ADDRESS, DESCRIPTION, PREVIEW, TITLE } from '~/site'
import css from '~/styles.css?url'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: TITLE },
      { name: 'description', content: DESCRIPTION },
      // Search results may show the picture in full size
      { name: 'robots', content: 'max-image-preview:large' },
      { name: 'theme-color', content: '#050505' },
      { property: 'og:type', content: 'website' },
      { property: 'og:site_name', content: 'Vittas' },
      { property: 'og:locale', content: 'en_US' },
      { property: 'og:url', content: `${ADDRESS}/` },
      { property: 'og:title', content: PREVIEW.title },
      { property: 'og:description', content: PREVIEW.description },
      { property: 'og:image', content: PREVIEW.image },
      { property: 'og:image:type', content: 'image/jpeg' },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { property: 'og:image:alt', content: PREVIEW.alt },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: PREVIEW.title },
      { name: 'twitter:description', content: PREVIEW.description },
      { name: 'twitter:image', content: PREVIEW.image },
      { name: 'twitter:image:alt', content: PREVIEW.alt },
      { 'script:ld+json': ABOUT },
    ],
    links: [
      { rel: 'canonical', href: `${ADDRESS}/` },
      { rel: 'preload', href: sans, as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' },
      { rel: 'stylesheet', href: css },
      { rel: 'icon', type: 'image/png', sizes: '96x96', href: '/favicon.png' },
      { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
      { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
    ],
  }),
  shellComponent: Document,
  component: Outlet,
})

function Document({ children }: { children: ReactNode }) {
  return (
    // The script below picks another mode before React starts
    <html lang="en" data-mode="plain" suppressHydrationWarning>
      <head>
        <HeadContent />
        <script dangerouslySetInnerHTML={{ __html: PICK_MODE }} />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  )
}

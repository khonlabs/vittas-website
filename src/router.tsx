import { createRouter } from '@tanstack/react-router'
import { routeTree } from './routeTree.gen'

export function getRouter() {
  let started = false
  return createRouter({
    routeTree,
    // When the page starts to run, the router scrolls to the top. Whoever has scrolled by then stays where they are
    scrollRestoration: () => {
      const scrolls = started || import.meta.env.SSR || window.scrollY === 0
      started = true
      return scrolls
    },
  })
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}

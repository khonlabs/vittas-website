import { Link } from '@tanstack/react-router'
import type { ComponentProps } from 'react'

/** Goes to another page of the docs without loading the site again. */
export function DocsLink({ href = '', children, ...props }: ComponentProps<'a'>) {
  if (!/^\/docs(?=[/#]|$)/.test(href)) {
    return (
      <a href={href} {...props}>
        {children}
      </a>
    )
  }
  const [path, hash] = href.split('#')
  return (
    <Link
      to="/docs/$"
      params={{ _splat: path.slice('/docs/'.length) }}
      hash={hash}
      // The first page is not the parent of the others
      activeOptions={{ exact: true, includeHash: false }}
      {...props}
    >
      {children}
    </Link>
  )
}

import { use } from 'react'
import { around, pathOf } from '../navigation'
import { type Heading, loadPage } from '../pages'
import { DocsLink } from './docs-link'
import { components } from './index'

export function Article({ slug }: { slug: string }) {
  const { default: Content, frontmatter, headings } = use(loadPage(slug)!)
  const { previous, next } = around(slug)
  return (
    <>
      <main id="content" className="article">
        <article data-pagefind-body>
          <h1>{frontmatter.title}</h1>
          <p className="summary">{frontmatter.description}</p>
          <Content components={components} />
        </article>
        <nav className="around" aria-label="Next pages">
          {previous && (
            <DocsLink href={pathOf(previous.slug)}>
              <span>Previous</span>
              {previous.label}
            </DocsLink>
          )}
          {next && (
            <DocsLink className="next" href={pathOf(next.slug)}>
              <span>Next</span>
              {next.label}
            </DocsLink>
          )}
        </nav>
      </main>
      {headings.length > 0 && (
        <nav className="contents" aria-label="On this page">
          <h2>On this page</h2>
          <Contents headings={headings} />
        </nav>
      )}
    </>
  )
}

function Contents({ headings }: { headings: Heading[] }) {
  return (
    <ul>
      {headings.map(({ id, value, depth, children }) => (
        <li key={id}>
          <a href={`#${id}`}>{value}</a>
          {children && depth < 3 && <Contents headings={children} />}
        </li>
      ))}
    </ul>
  )
}

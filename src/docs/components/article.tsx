import { LINKS } from '~/site'
import { around, pathOf } from '../navigation'
import { usePage } from '../pages'
import { Contents } from './contents'
import { DocsLink } from './docs-link'
import { components } from './index'
import { PageActions } from './page-actions'

export function Article({ slug }: { slug: string }) {
  const { default: Content, frontmatter, headings } = usePage(slug)
  const { previous, next } = around(slug)
  return (
    <>
      <main id="content" className="article">
        <article data-pagefind-body>
          <h1>{frontmatter.title}</h1>
          <p className="summary">{frontmatter.description}</p>
          <PageActions slug={slug} />
          <Content components={components} />
        </article>
        <p className="improve">
          Is something wrong or missing?{' '}
          <a href={`${LINKS.docsSource}/${slug}.mdx`}>Edit this page on GitHub</a>
        </p>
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
      {headings.length > 0 && <Contents headings={headings} />}
    </>
  )
}

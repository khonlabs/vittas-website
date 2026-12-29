import { createFileRoute, notFound } from '@tanstack/react-router'
import { Article } from '~/docs/components/article'
import { HOME, pathOf } from '~/docs/navigation'
import { loadPage } from '~/docs/pages'
import { pageHead } from '~/site'

export const Route = createFileRoute('/docs/$')({
  loader: async ({ params }) => {
    const slug = params._splat || HOME
    const page = await loadPage(slug)
    if (!page) throw notFound()
    return { slug, frontmatter: page.frontmatter }
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {}
    const { slug, frontmatter } = loaderData
    return pageHead({
      path: pathOf(slug),
      title: `${frontmatter.title} | Vittas docs`,
      description: frontmatter.description,
    })
  },
  component: Page,
})

function Page() {
  const { slug } = Route.useLoaderData()
  return <Article key={slug} slug={slug} />
}

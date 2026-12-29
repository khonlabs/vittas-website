/** Turns the pages of the docs into components while the site is built. */
import mdx from '@mdx-js/rollup'
import rehypeShiki, { type RehypeShikiOptions } from '@shikijs/rehype'
import { transformerNotationDiff, transformerNotationHighlight } from '@shikijs/transformers'
import extractHeadings from '@stefanprobst/rehype-extract-toc'
import exportHeadings from '@stefanprobst/rehype-extract-toc/mdx'
import rehypeSlug from 'rehype-slug'
import remarkFrontmatter from 'remark-frontmatter'
import remarkGfm from 'remark-gfm'
import remarkMdxFrontmatter from 'remark-mdx-frontmatter'
import { createCssVariablesTheme } from 'shiki/core'
import { commands } from './commands.ts'

const highlight: RehypeShikiOptions = {
  // The colors are in `docs.css`, because the site has only one
  theme: createCssVariablesTheme({ name: 'vittas', variablePrefix: '--code-' }),
  // A comment such as [!code ++] or [!code highlight] marks its line, and isn't shown
  transformers: [transformerNotationDiff(), transformerNotationHighlight()],
  // What follows the language of a block is its title: ```ts src/index.ts
  parseMetaString: (title) => (title ? { title } : {}),
}

export const markdown = () => ({
  // Must see the pages before the plugin of React does
  enforce: 'pre' as const,
  ...mdx({
    remarkPlugins: [remarkGfm, remarkFrontmatter, remarkMdxFrontmatter, commands],
    rehypePlugins: [
      rehypeSlug,
      extractHeadings,
      [exportHeadings, { name: 'headings' }],
      [rehypeShiki, highlight],
    ],
  }),
})

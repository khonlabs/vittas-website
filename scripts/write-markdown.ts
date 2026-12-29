/** Writes every page of the docs as Markdown too, for AI assistants and for the button that copies a page. */
import { mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import type { BlockContent, Paragraph, Root, RootContent } from 'mdast'
import type { MdxJsxFlowElement } from 'mdast-util-mdx-jsx'
import remarkFrontmatter from 'remark-frontmatter'
import remarkGfm from 'remark-gfm'
import remarkMdx from 'remark-mdx'
import remarkParse from 'remark-parse'
import remarkStringify from 'remark-stringify'
import { unified } from 'unified'
import { SKIP, visit } from 'unist-util-visit'
import { commands } from '../src/docs/commands.ts'
import { markdownOf, type Page, pagesOf, SECTIONS } from '../src/docs/navigation.ts'
import { ADDRESS } from '../src/site.ts'

const CONTENT = join(import.meta.dir, '../src/docs/content')
const ROOT = join(import.meta.dir, '../dist/client')

const read = unified().use(remarkParse).use(remarkFrontmatter).use(remarkGfm).use(remarkMdx)
const write = unified().use(remarkGfm).use(remarkStringify, { bullet: '-', rule: '-' })

const strong = (text: string): Paragraph => ({
  type: 'paragraph',
  children: [{ type: 'strong', children: [{ type: 'text', value: text }] }],
})

function attributesOf({ attributes }: MdxJsxFlowElement) {
  const found: Record<string, string> = {}
  for (const one of attributes) {
    if (one.type === 'mdxJsxAttribute' && typeof one.value === 'string') found[one.name] = one.value
  }
  return found
}

/** What a component of the docs says, without how it looks. */
function plain(element: MdxJsxFlowElement): RootContent[] {
  const { title, href, name, type, alt, ...others } = attributesOf(element)
  const children = element.children as BlockContent[]
  switch (element.name) {
    case 'Tabs':
    case 'Steps':
    case 'Cards':
      return children
    case 'Step':
    case 'Tab':
    case 'Accordion':
      return [strong(title), ...children]
    case 'Card':
      return [
        {
          type: 'paragraph',
          children: [{ type: 'link', url: href, children: [{ type: 'text', value: title }] }],
        },
        ...children,
      ]
    case 'Note':
    case 'Tip':
    case 'Warning':
      return [{ type: 'blockquote', children: [strong(element.name), ...children] }]
    case 'Field': {
      const details = [type, others.default && `default ${others.default}`].filter(Boolean).join(', ')
      const head: Paragraph = { type: 'paragraph', children: [{ type: 'inlineCode', value: name }] }
      if (details) head.children.push({ type: 'text', value: ` (${details})` })
      return [head, ...children]
    }
    case 'Screenshot':
      return [{ type: 'paragraph', children: [{ type: 'text', value: `Picture: ${alt}` }] }]
    default:
      // What readers try out has no words of its own
      return []
  }
}

const withoutComponents = (tree: Root) =>
  visit(tree, (node, index, parent) => {
    if (!parent || index === undefined) return
    if (node.type === 'yaml') {
      parent.children.splice(index, 1)
      return [SKIP, index]
    }
    if (node.type === 'mdxJsxTextElement') {
      parent.children.splice(index, 1, ...(node.children as typeof parent.children))
      return [SKIP, index]
    }
    if (node.type === 'mdxJsxFlowElement') {
      parent.children.splice(index, 1, ...(plain(node) as typeof parent.children))
      return [SKIP, index]
    }
    if (node.type === 'code') node.value = node.value.replaceAll(/ *(?:\/\/|#)? *\[!code [^\]]+\]/g, '')
    if (node.type === 'code' && node.meta) {
      const title = strong(node.meta)
      node.meta = null
      parent.children.splice(index, 0, title)
      return [SKIP, index + 2]
    }
    if (node.type === 'link' && node.url.startsWith('/')) node.url = `${ADDRESS}${node.url}`
  })

const frontmatterOf = (tree: Root) => {
  const [first] = tree.children
  if (first?.type !== 'yaml') throw new Error('A page has to start with its title and description')
  return Bun.YAML.parse(first.value) as { title: string; description: string }
}

async function writePage({ slug }: Page) {
  const tree = read.parse(await Bun.file(join(CONTENT, `${slug}.mdx`)).text())
  const { title, description } = frontmatterOf(tree)
  commands()(tree)
  withoutComponents(tree)
  const file = join(ROOT, markdownOf(slug))
  mkdirSync(dirname(file), { recursive: true })
  await Bun.write(file, `# ${title}\n\n${description}\n\n${write.stringify(tree)}`)
  return `- [${title}](${ADDRESS}${markdownOf(slug)}): ${description}`
}

/** The list that AI assistants look for, see https://llmstxt.org */
const list = ['# Vittas', '', '> Open source observability for your backend, built on OpenTelemetry.']
for (const section of SECTIONS) {
  list.push('', `## ${section.title}`, '', ...(await Promise.all(pagesOf(section).map(writePage))))
}
await Bun.write(join(ROOT, 'llms.txt'), `${list.join('\n')}\n`)

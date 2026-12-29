/** Fails when a link of the built site leads to a page, a file or a heading that isn't there. */
import { existsSync } from 'node:fs'
import { join } from 'node:path'

const ROOT = join(import.meta.dir, '../dist/client')

const addressOf = (file: string) => `/${file.replace(/(^|\/)index\.html$/, '')}`
const ids = new Map<string, Set<string>>()
const links: { from: string; href: string }[] = []

for await (const file of new Bun.Glob('**/*.html').scan(ROOT)) {
  const from = addressOf(file)
  const found = new Set<string>()
  ids.set(from, found)
  await new HTMLRewriter()
    .on('[id]', { element: (element) => void found.add(element.getAttribute('id')!) })
    .on('a[href]', { element: (element) => void links.push({ from, href: element.getAttribute('href')! }) })
    .transform(new Response(Bun.file(join(ROOT, file))))
    .text()
}

const broken = links.filter(({ from, href }) => {
  if (!/^[/#]/.test(href)) return false
  const [path, hash] = href.split('#')
  const page = ids.get(path || from)
  if (!page && path.includes('.')) return !existsSync(join(ROOT, path))
  return !page || (hash && !page.has(decodeURIComponent(hash)))
})
for (const { from, href } of broken) console.error(`${from} links to ${href}, which doesn't exist`)
if (broken.length > 0) process.exit(1)
console.log(`${links.length} links on ${ids.size} pages lead somewhere`)

/** Writes the commands in the docs that are the same on every page, while the site is built. */
import type { Code, Root } from 'mdast'
import type { MdxJsxFlowElement } from 'mdast-util-mdx-jsx'
import { SKIP, visit } from 'unist-util-visit'
import { SDK_VERSION } from '../data/sdk.ts'

const RECEIVER = 'http://localhost:4318'

const fileOf = (sdk: string) => `${RECEIVER}/sdk/vittas-${sdk}-${SDK_VERSION}.tgz`

/** Yarn is the only one that wants the name in front of an address. */
const yarnSdk = (sdk: string) => `# Yarn 2 and later refuse an address without HTTPS until you allow it
yarn config set unsafeHttpWhitelist --json '["localhost"]'
yarn add @vittas/${sdk}@${fileOf(sdk)}`

/** How each package manager installs packages, of which an SDK of Vittas comes from the receiver. */
function installs(packages: string): Record<string, string> {
  const [, sdk] = packages.match(/^@vittas\/([\w-]+)$/) ?? []
  const source = sdk ? fileOf(sdk) : packages
  return {
    npm: `npm install ${source}`,
    pnpm: `pnpm add ${source}`,
    yarn: sdk ? yarnSdk(sdk) : `yarn add ${source}`,
    bun: `bun add ${source}`,
  }
}

const block = (title: string, value: string): Code => ({ type: 'code', lang: 'sh', meta: title, value })

const tabs = (children: Code[]): MdxJsxFlowElement => ({
  type: 'mdxJsxFlowElement',
  name: 'Tabs',
  attributes: [],
  children,
})

/**
 * Turns a block of code in the language `install`, which holds the names of packages, into a tab for each package
 * manager, and writes the version in place of `SDK_VERSION`.
 */
export const commands = () => (tree: Root) =>
  visit(tree, (node, index, parent) => {
    if (node.type === 'code' && node.lang === 'install') {
      const blocks = Object.entries(installs(node.value)).map(([title, value]) => block(title, value))
      parent!.children[index!] = tabs(blocks)
      return SKIP
    }
    if (node.type === 'code' || node.type === 'inlineCode') {
      node.value = node.value.replaceAll('SDK_VERSION', SDK_VERSION)
    }
  })

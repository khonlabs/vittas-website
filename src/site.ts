/** Where this site lives. Social networks and search engines only accept a full address. `robots.txt` has it too. */
export const ADDRESS = 'https://vittas.dev'

/** Every address that the site links to, so a move changes one line. */
const REPOSITORY = 'https://github.com/khonlabs/vittas-poc'
const DOCS = '/docs'

export const LINKS = {
  app: 'https://app.vittas.dev',
  github: REPOSITORY,
  evaluation: `${REPOSITORY}/blob/main/docs/wiki/evaluation.md`,
  docs: DOCS,
  /** The files of the docs, in the editor of GitHub. */
  docsSource: 'https://github.com/khonlabs/vittas-website/edit/main/src/docs/content',
  quickstart: `${DOCS}/quickstart`,
  installation: `${DOCS}/self-hosting/installation`,
  /** The start of the address of every SDK. */
  sdks: `${DOCS}/sdks`,
  assistants: `${DOCS}/ai/assistants`,
}

export const INSTALL = `curl -fLO ${REPOSITORY}/releases/latest/download/docker-compose.yml
docker compose up -d`

/** For the browser tab and search results, where people look for a kind of tool. */
const TITLE = 'Vittas: open source observability for your backend'
const DESCRIPTION =
  'Find out why your backend broke: the step that failed, the line of code and the deploy it started with. Built on OpenTelemetry. Host it yourself or use ours.'

/** For link previews, which people read next to the picture. */
export const PREVIEW = {
  title: 'Vittas: find out why your backend broke',
  description:
    'Vittas follows every request through your backend. When one fails, you see which step failed, the line of code behind it, and the deploy it started with. Open source.',
  image: `${ADDRESS}/preview.jpg`,
  alt: 'Find out why your backend broke. Open source observability for your backend. Behind the words stands a 500 made of black bars, with red light behind it.',
}

type PageHead = {
  path: string
  title: string
  description: string
  /** What link previews say, when it isn't the same. */
  preview?: { title: string; description: string }
}

/** What search engines and link previews are told about one page. */
export const pageHead = ({ path, title, description, preview = { title, description } }: PageHead) => ({
  meta: [
    { title },
    { name: 'description', content: description },
    { property: 'og:url', content: `${ADDRESS}${path}` },
    { property: 'og:title', content: preview.title },
    { property: 'og:description', content: preview.description },
    { name: 'twitter:title', content: preview.title },
    { name: 'twitter:description', content: preview.description },
  ],
  links: [{ rel: 'canonical', href: `${ADDRESS}${path}` }],
})

/** Tells search engines what the site and the product are called, and what the product is. */
const ABOUT = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', name: 'Vittas', alternateName: 'vittas.dev', url: `${ADDRESS}/` },
    {
      '@type': 'SoftwareApplication',
      name: 'Vittas',
      url: `${ADDRESS}/`,
      description: DESCRIPTION,
      image: PREVIEW.image,
      applicationCategory: 'DeveloperApplication',
      operatingSystem: 'Linux, macOS, Windows',
      license: 'https://opensource.org/license/mit',
      offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' },
      softwareHelp: { '@type': 'CreativeWork', url: `${ADDRESS}${DOCS}` },
      sameAs: REPOSITORY,
    },
  ],
}

/** The head of the page that opens the site. */
export const START = {
  ...pageHead({ path: '/', title: TITLE, description: DESCRIPTION, preview: PREVIEW }),
  scripts: [{ type: 'application/ld+json', children: JSON.stringify(ABOUT) }],
}

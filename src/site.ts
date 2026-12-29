/** Where this site lives. Social networks and search engines only accept a full address. `robots.txt` has it too. */
export const ADDRESS = 'https://vittas.dev'

/** Every address that the site links to, so a move changes one line. */
const REPOSITORY = 'https://github.com/khonlabs/vittas-poc'
const DOCS = 'https://docs.vittas.dev'

export const LINKS = {
  app: 'https://app.vittas.dev',
  github: REPOSITORY,
  evaluation: `${REPOSITORY}/blob/main/docs/wiki/evaluation.md`,
  docs: DOCS,
  quickstart: `${DOCS}/quickstart`,
  installation: `${DOCS}/self-hosting/installation`,
  sdks: `${DOCS}/sdks`,
  assistants: `${DOCS}/ai/assistants`,
}

export const INSTALL = `curl -fLO ${REPOSITORY}/releases/latest/download/docker-compose.yml
docker compose up -d`

/** For the browser tab and search results, where people look for a kind of tool. */
export const TITLE = 'Vittas: open source observability for your backend'
export const DESCRIPTION =
  'Find out why your backend broke: the step that failed, the line of code and the deploy it started with. Built on OpenTelemetry. Host it yourself or use ours.'

/** For link previews, which people read next to the picture. */
export const PREVIEW = {
  title: 'Vittas: find out why your backend broke',
  description:
    'Vittas follows every request through your backend. When one fails, you see which step failed, the line of code behind it, and the deploy it started with. Open source.',
  image: `${ADDRESS}/preview.jpg`,
  alt: 'Find out why your backend broke. Open source observability for your backend. Behind the words stands a 500 made of black bars, with red light behind it.',
}

/** Tells search engines what the site and the product are called, and what the product is. */
export const ABOUT = {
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
      softwareHelp: { '@type': 'CreativeWork', url: DOCS },
      sameAs: REPOSITORY,
    },
  ],
}

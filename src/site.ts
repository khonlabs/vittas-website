/** Where this site lives. Social networks and search engines only accept a full address. */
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

export const TITLE = 'Vittas: find out why your backend broke'
export const DESCRIPTION =
  'Vittas follows every request through your backend. When one fails, you see which step failed, the line of code behind it, and the deploy it started with. Open source.'

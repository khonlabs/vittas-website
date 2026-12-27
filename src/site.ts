/** Where this site lives. Social networks and search engines only accept a full address. */
export const ADDRESS = 'https://getvitthas.khonlabs.com'

/** Every address that the site links to, so a move changes one line. */
const REPOSITORY = 'https://github.com/khonlabs/vitthas-demo'
const DOCS = 'https://vitthas.mintlify.app'

export const LINKS = {
  github: REPOSITORY,
  docs: DOCS,
  ownDomain: `${DOCS}/self-hosting/https`,
  sdks: `${DOCS}/sdks`,
  license: `${REPOSITORY}/blob/main/LICENSE`,
  releases: `${REPOSITORY}/releases`,
  issues: `${REPOSITORY}/issues`,
  evaluation: `${REPOSITORY}/blob/main/docs/wiki/evaluation.md`,
  sampling: `${REPOSITORY}/blob/main/docs/wiki/sampling.md#load-test-results`,
}

export const INSTALL = [
  `curl -fLO ${REPOSITORY}/releases/latest/download/docker-compose.yml`,
  'docker compose up -d',
]

export const DESCRIPTION =
  'Vitthas receives traces from your backend and says which request broke, in which step, and after which deploy. Open source, on your own server.'

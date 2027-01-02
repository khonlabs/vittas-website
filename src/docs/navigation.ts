/** The path of its file in `content`, which is also the end of its address, and its name in the menu. */
export type Page = { slug: string; label: string }
type List = { title: string; pages: Page[] }
/** Its pages, or lists of them with a divider above each. */
type Group = List | { title: string; lists: List[] }
type Section = { title: string; groups: Group[] }

/** The menu, in the order that people read it. Every page in `content` has one place here. */
export const SECTIONS: Section[] = [
  {
    title: 'Docs',
    groups: [
      {
        title: 'Get started',
        pages: [
          { slug: 'index', label: 'Welcome' },
          { slug: 'quickstart', label: 'Quickstart' },
          { slug: 'features', label: 'Features' },
          { slug: 'concepts', label: 'Concepts' },
        ],
      },
      {
        title: 'Self-hosting',
        pages: [
          { slug: 'self-hosting/installation', label: 'Installation' },
          { slug: 'self-hosting/configuration', label: 'Configuration' },
          { slug: 'self-hosting/accounts', label: 'Accounts' },
          { slug: 'self-hosting/https', label: 'HTTPS and domains' },
          { slug: 'self-hosting/dokploy-coolify', label: 'Dokploy and Coolify' },
          { slug: 'self-hosting/storage', label: 'Storage' },
          { slug: 'self-hosting/update-and-backup', label: 'Update and back up' },
          { slug: 'self-hosting/export-and-import', label: 'Export and import' },
          { slug: 'self-hosting/troubleshooting', label: 'Troubleshooting' },
        ],
      },
      {
        title: 'Find the cause',
        pages: [
          { slug: 'observe/overview', label: 'Overview' },
          { slug: 'observe/issues', label: 'Issues' },
          { slug: 'observe/errors', label: 'Errors' },
          { slug: 'observe/requests', label: 'Requests' },
          { slug: 'observe/traces', label: 'Traces' },
          { slug: 'observe/logs', label: 'Logs' },
          { slug: 'observe/metrics', label: 'Metrics' },
          { slug: 'observe/deploys', label: 'Deploys' },
          { slug: 'observe/uptime', label: 'Uptime' },
          { slug: 'observe/sharing', label: 'Sharing' },
        ],
      },
      {
        title: 'Alerts',
        pages: [
          { slug: 'alerts/rules', label: 'Alert rules' },
          { slug: 'alerts/destinations', label: 'Destinations' },
          { slug: 'alerts/webhooks', label: 'Webhooks' },
          { slug: 'alerts/email', label: 'Email' },
        ],
      },
      {
        title: 'AI',
        pages: [
          { slug: 'ai/explanations', label: 'AI explanations' },
          { slug: 'ai/questions', label: 'Ask AI' },
          { slug: 'ai/assistants', label: 'AI assistants' },
        ],
      },
      {
        title: 'Manage',
        pages: [
          { slug: 'manage/projects', label: 'Projects and API keys' },
          { slug: 'manage/environments', label: 'Environments' },
          { slug: 'manage/members', label: 'Members and roles' },
          { slug: 'manage/sampling', label: 'Sampling' },
          { slug: 'manage/health-checks', label: 'Health checks' },
          { slug: 'manage/usage', label: 'Usage and limits' },
          { slug: 'manage/account', label: 'Views and account' },
        ],
      },
    ],
  },
  {
    title: 'SDKs',
    groups: [
      {
        title: 'Connect',
        pages: [
          { slug: 'sdks/overview', label: 'Overview' },
          { slug: 'sdks/opentelemetry', label: 'OpenTelemetry' },
          { slug: 'sdks/troubleshooting', label: 'Troubleshooting' },
        ],
      },
      {
        title: 'TypeScript',
        lists: [
          {
            title: 'Full stack',
            pages: [
              { slug: 'sdks/nextjs', label: 'Next.js' },
              { slug: 'sdks/tanstack-start', label: 'TanStack Start' },
            ],
          },
          {
            title: 'Backend',
            pages: [
              { slug: 'sdks/express', label: 'Express' },
              { slug: 'sdks/nestjs', label: 'NestJS' },
              { slug: 'sdks/hono', label: 'Hono' },
              { slug: 'sdks/elysia', label: 'Elysia' },
              { slug: 'sdks/fastify', label: 'Fastify' },
              { slug: 'sdks/koa', label: 'Koa' },
            ],
          },
        ],
      },
      {
        title: 'Python',
        pages: [
          { slug: 'sdks/fastapi', label: 'FastAPI' },
          { slug: 'sdks/django', label: 'Django' },
          { slug: 'sdks/flask', label: 'Flask' },
        ],
      },
      {
        title: 'Go',
        pages: [
          { slug: 'sdks/go', label: 'Go SDK' },
          { slug: 'sdks/gin', label: 'Gin' },
          { slug: 'sdks/fiber', label: 'Fiber' },
          { slug: 'sdks/echo', label: 'Echo' },
          { slug: 'sdks/chi', label: 'chi' },
          { slug: 'sdks/gorilla-mux', label: 'Gorilla Mux' },
          { slug: 'sdks/net-http', label: 'net/http' },
        ],
      },
      {
        title: 'PHP',
        pages: [{ slug: 'sdks/laravel', label: 'Laravel' }],
      },
      {
        title: 'Java',
        pages: [{ slug: 'sdks/spring-boot', label: 'Spring Boot' }],
      },
      {
        title: '.NET',
        pages: [{ slug: 'sdks/aspnet-core', label: 'ASP.NET Core' }],
      },
      {
        title: 'Guides',
        pages: [
          { slug: 'sdks/services-and-jobs', label: 'Services and jobs' },
          { slug: 'sdks/logs', label: 'Logs' },
          { slug: 'sdks/metrics', label: 'Metrics' },
          { slug: 'sdks/versions', label: 'Versions and deploys' },
          { slug: 'sdks/databases', label: 'Databases' },
          { slug: 'sdks/privacy', label: 'Privacy and safety' },
        ],
      },
    ],
  },
  {
    title: 'Reference',
    groups: [
      {
        title: 'SDK and API',
        pages: [
          { slug: 'reference/sdk', label: 'TypeScript SDK' },
          { slug: 'reference/sdk-python', label: 'Python SDK' },
          { slug: 'reference/sdk-go', label: 'Go SDK' },
          { slug: 'reference/sdk-php', label: 'PHP SDK' },
          { slug: 'reference/sdk-java', label: 'Java SDK' },
          { slug: 'reference/sdk-dotnet', label: '.NET SDK' },
          { slug: 'reference/http-api', label: 'HTTP API' },
          { slug: 'reference/webhooks', label: 'Webhook payloads' },
          { slug: 'reference/mcp-tools', label: 'MCP tools' },
        ],
      },
      {
        title: 'Rules and limits',
        pages: [
          { slug: 'reference/detection', label: 'Detection rules' },
          { slug: 'reference/limits', label: 'Limits' },
        ],
      },
    ],
  },
]

export const HOME = 'index'

export const pagesOf = ({ groups }: Section) =>
  groups.flatMap((group) => ('lists' in group ? group.lists.flatMap(({ pages }) => pages) : group.pages))
export const PAGES = SECTIONS.flatMap(pagesOf)

export const pathOf = (slug: string) => (slug === HOME ? '/docs' : `/docs/${slug}`)

/** The same page as Markdown. */
export const markdownOf = (slug: string) => `/docs/${slug}.md`

export const firstOf = (section: Section) => pagesOf(section)[0]

/** A page that doesn't exist gets the first section. */
export const sectionOf = (slug: string) =>
  SECTIONS.find((section) => pagesOf(section).some((page) => page.slug === slug)) ?? SECTIONS[0]

/** The pages before and after this one. */
export function around(slug: string) {
  const index = PAGES.findIndex((page) => page.slug === slug)
  return { previous: PAGES[index - 1], next: PAGES[index + 1] }
}

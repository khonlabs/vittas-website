/** What the comparison says, checked against the documentation of each product on these days. */
export const CHECKED_ON = '26 and 27 December 2026'

export const PRODUCTS = [
  { id: 'vitthas', name: 'Vitthas' },
  {
    id: 'sentry',
    name: 'Sentry',
    sources: [
      ['NestJS', 'https://docs.sentry.io/platforms/javascript/guides/nestjs/'],
      ['Go', 'https://docs.sentry.io/platforms/go/tracing/instrumentation/auto-instrumentation/'],
      [
        'Spring Boot',
        'https://docs.sentry.io/platforms/java/guides/spring-boot/tracing/instrumentation/custom-instrumentation/',
      ],
      ['Self-hosted', 'https://develop.sentry.dev/self-hosted/'],
      ['OpenTelemetry', 'https://docs.sentry.io/concepts/otlp/'],
    ],
  },
  {
    id: 'signoz',
    name: 'SigNoz',
    sources: [
      ['Install', 'https://signoz.io/docs/install/docker/'],
      ['Exceptions', 'https://signoz.io/docs/userguide/exceptions/'],
      ['License', 'https://github.com/SigNoz/signoz'],
    ],
  },
  {
    id: 'grafana',
    name: 'Grafana, Loki, Tempo',
    sources: [
      ['License', 'https://grafana.com/licensing/'],
      ['AI tools', 'https://grafana.com/docs/grafana/latest/ai-tools/'],
      ['Faro', 'https://grafana.com/oss/faro/'],
    ],
  },
  {
    id: 'nestjs',
    name: 'NestJS Observe',
    sources: [
      ['Overview', 'https://docs.nestjs.com/observability/overview'],
      ['Dashboard', 'https://docs.nestjs.com/observability/dashboard'],
    ],
  },
] as const satisfies { id: string; name: string; sources?: readonly (readonly [string, string])[] }[]

export type ProductId = (typeof PRODUCTS)[number]['id']

/** A `fact` is neither good nor bad, so it gets no mark. */
export type Answer = 'yes' | 'partly' | 'no' | 'fact'
type Cell = readonly [Answer, string?]

type Row = { feature: string; cells: Record<ProductId, Cell> }

export const COMPARISON: { group: string; rows: Row[] }[] = [
  {
    group: 'Finding the cause',
    rows: [
      {
        feature: 'Guards, pipes and hooks as steps',
        cells: {
          vitthas: ['yes', '11 frameworks in TypeScript, Go and Java'],
          sentry: ['yes', 'In TypeScript. By hand in Go and Java'],
          signoz: ['partly', 'Middleware or controllers, with standard OpenTelemetry'],
          grafana: ['partly', 'Middleware or controllers, with standard OpenTelemetry'],
          nestjs: ['yes', 'NestJS only'],
        },
      },
      {
        feature: 'Methods of your services as steps',
        cells: {
          vitthas: ['yes', 'By itself in NestJS and Spring Boot, one line each elsewhere'],
          sentry: ['partly', 'A decorator or annotation on each'],
          signoz: ['partly', 'Written by hand'],
          grafana: ['partly', 'Written by hand'],
          nestjs: ['yes', 'By itself'],
        },
      },
      {
        feature: 'Compares every route before and after a deploy',
        cells: {
          vitthas: ['yes'],
          sentry: ['partly', 'By release, not as an issue'],
          signoz: ['partly', 'By asking an assistant'],
          grafana: ['partly', 'You build it'],
          nestjs: ['yes'],
        },
      },
      {
        feature: 'Groups the same error into one issue',
        cells: {
          vitthas: ['yes'],
          sentry: ['yes'],
          signoz: ['partly', 'Only when the message is identical'],
          grafana: ['partly', 'With a query'],
          nestjs: ['yes'],
        },
      },
      {
        feature: 'Logs next to the request',
        cells: {
          vitthas: ['yes'],
          sentry: ['yes'],
          signoz: ['yes'],
          grafana: ['yes'],
          nestjs: ['yes', 'Paid'],
        },
      },
    ],
  },
  {
    group: 'AI',
    rows: [
      {
        feature: 'AI explains an issue',
        cells: {
          vitthas: ['yes', 'With your own key or model'],
          sentry: ['partly', 'Cloud only'],
          signoz: ['partly', 'Cloud only'],
          grafana: ['partly', 'Needs Grafana Cloud'],
          nestjs: ['no', 'Copies a prompt for your agent'],
        },
      },
      {
        feature: 'Your assistant can read it over MCP',
        cells: { vitthas: ['yes'], sentry: ['yes'], signoz: ['yes'], grafana: ['yes'], nestjs: ['yes'] },
      },
    ],
  },
  {
    group: 'Running it',
    rows: [
      {
        feature: 'On your own server',
        cells: { vitthas: ['yes'], sentry: ['yes'], signoz: ['yes'], grafana: ['yes'], nestjs: ['no'] },
      },
      {
        feature: 'License',
        cells: {
          vitthas: ['fact', 'MIT'],
          sentry: ['fact', 'FSL, source available'],
          signoz: ['fact', 'MIT, except the enterprise folder'],
          grafana: ['fact', 'AGPLv3'],
          nestjs: ['fact', 'Closed service'],
        },
      },
      {
        feature: 'Memory',
        cells: {
          vitthas: ['fact', 'About 300 MB while idle, as we measured'],
          sentry: ['fact', 'At least 16 GB, and 16 GB of swap'],
          signoz: ['fact', 'At least 4 GB for Docker'],
          grafana: ['fact', 'Depends on the parts'],
          nestjs: ['fact', 'Nothing to host'],
        },
      },
      {
        feature: 'Standard OpenTelemetry',
        cells: {
          vitthas: ['yes', 'Traces, logs, metrics'],
          sentry: ['partly', 'Traces and logs'],
          signoz: ['yes', 'Traces, logs, metrics'],
          grafana: ['yes', 'Traces, logs, metrics'],
          nestjs: ['no', 'Its own agent'],
        },
      },
    ],
  },
  {
    group: 'Where the others are ahead',
    rows: [
      {
        feature: 'Hosted for you',
        cells: {
          vitthas: ['no', 'Not yet'],
          sentry: ['yes'],
          signoz: ['yes'],
          grafana: ['yes'],
          nestjs: ['yes'],
        },
      },
      {
        feature: 'Errors in browsers and phones',
        cells: {
          vitthas: ['no'],
          sentry: ['yes'],
          signoz: ['yes'],
          grafana: ['yes', 'Web, with Faro'],
          nestjs: ['no'],
        },
      },
      {
        feature: 'Session replay',
        cells: {
          vitthas: ['no'],
          sentry: ['yes'],
          signoz: ['no'],
          grafana: ['partly', 'Cloud only'],
          nestjs: ['no'],
        },
      },
      {
        feature: 'Profiling',
        cells: { vitthas: ['no'], sentry: ['yes'], signoz: ['no'], grafana: ['yes'], nestjs: ['yes'] },
      },
      {
        feature: 'Dashboards you build yourself',
        cells: { vitthas: ['no'], sentry: ['yes'], signoz: ['yes'], grafana: ['yes'], nestjs: ['no'] },
      },
    ],
  },
]

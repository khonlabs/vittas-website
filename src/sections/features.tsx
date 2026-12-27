import { type ReactNode, useState } from 'react'
import { CopyButton } from '~/components/command'
import { SampleTag, Section } from '~/components/section'
import { Switch } from '~/components/switch'
import { LINKS } from '~/site'

export function Features() {
  return (
    <Section
      id="features"
      title="Built to end the search."
      lead="Vitthas does the comparing, counting and grouping before you open it."
      aside={<SampleTag />}
    >
      <div className="features border-t">
        <Feature
          className="lg:col-span-4"
          title="It names the deploy"
          text="Every route is compared before and after each deploy. When one gets slower or starts to fail, the issue says which version did it. When a payment provider caused it, no deploy gets the blame."
        >
          <DeployChart />
        </Feature>
        <Feature
          className="lg:col-span-2"
          title="One bug, one issue"
          text="IDs, emails and quoted text are left out of the comparison, so the same error stays one issue however many users hit it."
        >
          <Grouping />
        </Feature>
        <Feature
          className="lg:col-span-3"
          title="Keep fewer traces, lose no numbers"
          text="Every request is counted before Vitthas decides which traces to store. Failed and slow ones are always kept."
        >
          <Sampling />
        </Feature>
        <Feature
          className="lg:col-span-3"
          title="AI that has to show its evidence"
          text="Connect a provider or your own model and ask for an explanation. A sentence with a number or name that its evidence doesn't have is dropped before you see it."
        >
          <Explanation />
        </Feature>
        <Feature
          className="lg:col-span-2"
          title="Logs next to the request"
          text="Lines from console, pino, slog, Logback and the logger of your framework stay with the step that wrote them."
        >
          <Logs />
        </Feature>
        <Feature
          className="lg:col-span-2"
          title="Alerts where your team is"
          text="Failure rate, response time and new errors. Each rule shows how often it would have gone off in the last 24 hours."
        >
          <Alerts />
        </Feature>
        <Feature
          className="lg:col-span-2"
          title="Metrics of every process"
          text="Memory, processor use, garbage collection, event loop delay and database connections, plus any number your app counts."
        >
          <Metrics />
        </Feature>
        <Feature
          className="lg:col-span-2"
          title="Easy to pass on"
          text="A public link opens a copy without an account. It leaves out attributes and the names of people and machines, and it ends after 30 days."
        >
          <Share />
        </Feature>
        <Feature
          className="lg:col-span-4"
          title="Ask from Claude or ChatGPT"
          text="Assistants that support MCP can read your issues, traces, logs and metrics after you sign in and allow it. They can't change anything."
        >
          <Assistant />
        </Feature>
      </div>
    </Section>
  )
}

function Feature({
  title,
  text,
  className,
  children,
}: {
  title: string
  text: string
  className: string
  children: ReactNode
}) {
  return (
    // Two rows of the grid around it, so the pictures of neighbors start at the same height
    <article className={`row-span-2 grid min-w-0 grid-rows-subgrid gap-0 ${className}`}>
      <div className="px-5 pt-7 pb-6 sm:px-7">
        <h3 className="text-lg font-medium tracking-[-0.02em]">{title}</h3>
        <p className="mt-2.5 max-w-[36rem] text-[13px] leading-6">{text}</p>
      </div>
      <div className="min-w-0 border-t bg-card">{children}</div>
    </article>
  )
}

/** Bars around the two medians that the sample shop shows for GET /orders, 58 and 316 ms. */
const BEFORE = [58, 55, 61, 57, 60, 54, 59, 62, 56, 58, 60, 57]
const AFTER = [298, 322, 309, 331, 316, 305, 327, 318, 312, 334, 308, 316]

function DeployChart() {
  const values = [...BEFORE, ...AFTER]
  const width = 100 / values.length
  const heightOf = (value: number) => `${(value / 360) * 100}%`
  return (
    <figure className="px-5 pt-5 pb-4 sm:px-7">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 text-[13px]">
        <span className="font-medium text-foreground">GET /orders slowed from 58 ms to 316 ms</span>
        <span className="text-critical-ink">5.4× slower than before</span>
      </figcaption>
      <div aria-hidden className="relative mt-6 h-40 border-b">
        {values.map((value, index) => (
          <span
            // The order of the bars never changes
            // eslint-disable-next-line react/no-array-index-key
            key={index}
            className={`absolute bottom-0 border-r border-card ${index < BEFORE.length ? 'bg-(--bar)' : 'bg-foreground'}`}
            style={{ left: `${index * width}%`, width: `${width}%`, height: heightOf(value) }}
          />
        ))}
        <span className="absolute -top-2 bottom-0 left-1/2 w-px bg-critical" />
        <span className="absolute -top-2 right-1/2 bg-critical-soft px-2 py-1 text-xs whitespace-nowrap text-critical-ink">
          orders-api v2.14.0
        </span>
      </div>
      <div aria-hidden className="mt-2 flex justify-between text-xs text-muted-foreground">
        <span>Before the deploy</span>
        <span>After</span>
      </div>
    </figure>
  )
}

function Grouping() {
  const users = ['user7757', 'user1204', 'user3391']
  return (
    <div className="px-5 py-5 text-xs leading-5 sm:px-7">
      <ul className="text-muted-foreground">
        {users.map((user) => (
          <li key={user} className="border border-b-0 px-3 py-2 [overflow-wrap:anywhere]">
            550 mailbox unavailable: <span className="text-foreground">{user}@example.com</span>
          </li>
        ))}
        <li className="border px-3 py-2">and 7 more</li>
      </ul>
      <span aria-hidden className="mx-auto block h-5 w-px bg-border-button" />
      <div className="flex gap-3 border border-border-button bg-background px-3 py-2.5">
        <p className="min-w-0 flex-1 text-foreground [overflow-wrap:anywhere]">
          SmtpError: 550 mailbox unavailable: <span className="bg-accent px-1">{'<email>'}</span>
        </p>
        <span className="shrink-0 text-muted-foreground">10 times</span>
      </div>
    </div>
  )
}

/** Results of the load test in the repository: the same 2,000 traces, sent to projects that keep a different share. */
const KEPT = { 100: 30_639, 25: 7_892, 5: 1_887 }

const count = new Intl.NumberFormat('en-US')

function Sampling() {
  const [share, setShare] = useState<keyof typeof KEPT>(100)
  const stored = KEPT[share]
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-4 sm:px-7">
        <span className="text-[13px]">Normal traces to keep</span>
        <Switch
          label="Normal traces to keep"
          value={share}
          onChange={setShare}
          options={[
            { value: 100, label: '100%' },
            { value: 25, label: '25%' },
            { value: 5, label: '5%' },
          ]}
        />
      </div>
      <dl className="grid grid-cols-3 border-t text-[13px]">
        {[
          ['Requests', '3,671'],
          ['Failed', '53'],
          ['Slowest 5%', '296 ms'],
        ].map(([label, value]) => (
          <div key={label} className="px-5 py-4 not-first:border-l sm:first:pl-7">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="mt-1 text-lg font-medium text-foreground tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="border-t px-5 py-4 text-[13px] sm:px-7">
        <p className="flex justify-between gap-4">
          <span>Steps stored</span>
          <output className="font-medium text-foreground tabular-nums">{count.format(stored)}</output>
        </p>
        <div aria-hidden className="mt-3 h-3.5 bg-muted">
          <div
            className="h-full bg-foreground transition-[width] duration-500"
            style={{ width: `${(stored / KEPT[100]) * 100}%` }}
          />
        </div>
        <p className="mt-3 text-xs leading-5 text-muted-foreground">
          The same 2,000 traces each time, from{' '}
          <a href={LINKS.sampling} className="text-link underline-offset-4 hover:underline">
            our load test
          </a>
          . The numbers on top don't move.
        </p>
      </div>
    </div>
  )
}

const EVIDENCE = {
  E1: { name: 'deploy v2.14.0', text: 'orders-api v2.14.0 changed src/orders/orders.repository.ts' },
  E2: { name: 'response time', text: 'GET /orders went from 58 ms to 316 ms after the deploy' },
  E3: { name: 'repeated query', text: 'The same query runs about 21 times in one request' },
}

function Explanation() {
  const [open, setOpen] = useState<keyof typeof EVIDENCE>('E3')
  const cite = (id: keyof typeof EVIDENCE) => (
    <button
      type="button"
      aria-pressed={open === id}
      onClick={() => setOpen(id)}
      className="inline-flex h-6 items-center bg-accent px-2 align-middle text-xs text-foreground hover:ring-1 hover:ring-foreground aria-pressed:ring-1 aria-pressed:ring-foreground"
    >
      {EVIDENCE[id].name}
    </button>
  )
  return (
    <div className="flex h-full flex-col">
      <p className="px-5 py-5 text-[13px] leading-7 text-foreground sm:px-7">
        Since v2.14.0 {cite('E1')} the order list loads the items of each order with its own query{' '}
        {cite('E3')}, which made GET /orders 5.4 times slower {cite('E2')}.
      </p>
      <div aria-live="polite" className="mt-auto border-t px-5 py-4 text-[13px] leading-6 sm:px-7">
        <p className="text-xs text-muted-foreground">Evidence: {EVIDENCE[open].name}</p>
        <p className="mt-1 text-foreground">{EVIDENCE[open].text}</p>
      </div>
    </div>
  )
}

function Logs() {
  const lines = [
    { level: 'Info', step: 'OrdersService.create', message: 'Order created' },
    {
      level: 'Warning',
      step: 'PricingService.applyCoupon',
      message: 'No active campaign for coupon SONGKRAN15',
    },
    {
      level: 'Error',
      step: 'PaymentsClient.charge',
      message: 'Gave up on the payment provider after 3000 ms',
    },
  ]
  return (
    <ul className="text-xs leading-5">
      {lines.map(({ level, step, message }) => (
        <li key={message} className="border-b px-5 py-3 last:border-b-0 sm:px-7">
          <span className="flex justify-between gap-3">
            <span className={level === 'Error' ? 'text-critical-ink' : 'text-foreground'}>{level}</span>
            <span className="truncate text-muted-foreground">{step}</span>
          </span>
          <span className="mt-0.5 block text-foreground">{message}</span>
        </li>
      ))}
    </ul>
  )
}

function Alerts() {
  return (
    <div className="px-5 py-5 sm:px-7">
      <div className="border-l-2 border-critical bg-background px-4 py-3 text-xs leading-5">
        <p className="font-medium text-foreground">Requests are failing</p>
        <p className="mt-1">16% of POST /orders failed in the last 15 minutes. The limit is 5%.</p>
      </div>
      <ul className="mt-4 flex flex-wrap gap-2 text-xs text-foreground">
        {['Slack', 'Discord', 'Google Chat', 'Webhook', 'Email'].map((place) => (
          <li key={place} className="border px-2.5 py-1">
            {place}
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Heights of the bars, in percent. A picture of the kind of chart, with no numbers to read. */
const SHAPES = {
  Memory: [30, 34, 38, 43, 47, 52, 56, 31, 35, 40, 44, 49, 53, 32, 36, 41],
  'Processor use': [22, 28, 24, 40, 62, 58, 44, 30, 26, 24, 34, 48, 72, 66, 41, 29],
  'Database connections': [20, 20, 30, 40, 40, 60, 80, 100, 100, 100, 80, 50, 40, 30, 20, 20],
}

function Metrics() {
  return (
    <ul className="text-xs">
      {Object.entries(SHAPES).map(([name, bars]) => (
        <li key={name} className="flex items-end gap-4 border-b px-5 py-3 last:border-b-0 sm:px-7">
          <span className="flex-1 pb-0.5 text-foreground">{name}</span>
          <span aria-hidden className="flex h-9 w-32 items-end gap-px">
            {bars.map((height, index) => (
              // The order of the bars never changes
              // eslint-disable-next-line react/no-array-index-key
              <span key={index} className="flex-1 bg-(--bar)" style={{ height: `${height}%` }} />
            ))}
          </span>
        </li>
      ))}
    </ul>
  )
}

/** The Share menu of an issue, an error or a request. */
function Share() {
  const ways = [
    ['Copy link', 'For people in your organization'],
    ['Copy as Markdown', 'For an issue tracker or an AI assistant'],
    ['Create a public link', 'Opens this page without signing in'],
  ]
  return (
    <ul className="text-xs leading-5">
      {ways.map(([way, note]) => (
        <li key={way} className="border-b px-5 py-3.5 last:border-b-0 sm:px-7">
          <span className="block font-medium text-foreground">{way}</span>
          <span className="block text-muted-foreground">{note}</span>
        </li>
      ))}
    </ul>
  )
}

const CONNECT = 'claude mcp add --transport http vitthas https://YOUR_DOMAIN/mcp'

function Assistant() {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-stretch border-b">
        <pre className="min-w-0 flex-1 overflow-x-auto px-5 py-3 text-[13px] leading-5 text-foreground sm:px-7">
          <code>{CONNECT}</code>
        </pre>
        <div className="border-l">
          <CopyButton text={CONNECT} label="Copy the command for Claude Code" />
        </div>
      </div>
      <div className="grid flex-1 gap-3 px-5 py-6 text-[13px] leading-6 sm:px-7">
        <p className="ml-auto max-w-[34rem] border bg-accent px-4 py-2.5 text-foreground">
          Why is checkout failing?
        </p>
        <p className="mr-auto max-w-[40rem] border bg-background px-4 py-2.5">
          POST /orders fails 16% of the time since orders-api v2.14.0. PricingService.applyCoupon reads
          discountRate of a coupon that has no active campaign, at src/pricing/pricing.service.ts:48.
        </p>
      </div>
    </div>
  )
}

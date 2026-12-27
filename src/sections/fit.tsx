import { CheckIcon, CloseIcon, type Icon } from '~/components/icons'
import { Section } from '~/components/section'

const GOOD = [
  ['A small team without DevOps', 'Someone writes the backend and also gets the call when it breaks.'],
  [
    'Backends in TypeScript, Go or Java',
    'There is an SDK for 11 frameworks, from NestJS and Express to Gin and Spring Boot. Anything else works through OpenTelemetry, with less detail.',
  ],
  ['Data that has to stay with you', 'Traces, logs and errors stay in databases on your own server.'],
  ['One server, not a cluster', 'The whole system starts with one Docker Compose file.'],
]

const ELSEWHERE = [
  ['You need errors from browsers or phones', 'Vitthas only watches backends. Sentry covers both.'],
  ['You want to watch servers and Kubernetes', 'The Grafana stack and SigNoz are made for that.'],
  ['You want somebody else to run it', 'There is no hosted version yet.'],
  [
    'You need years of production use behind it',
    'Vitthas is new. Try it next to what you have before you rely on it.',
  ],
]

export function Fit() {
  return (
    <Section
      id="fit"
      title="Made for the person who gets the call."
      lead="Vitthas is for people who build the backend and also keep it running. For some needs another tool is the better choice."
    >
      <div className="grid border-t lg:grid-cols-2">
        <List title="A good fit" items={GOOD} Mark={CheckIcon} className="text-foreground" />
        <List
          title="Look elsewhere if"
          items={ELSEWHERE}
          Mark={CloseIcon}
          className="text-muted-foreground max-lg:border-t lg:border-l"
        />
      </div>
    </Section>
  )
}

function List({
  title,
  items,
  Mark,
  className,
}: {
  title: string
  items: string[][]
  Mark: Icon
  className: string
}) {
  return (
    <div className={className}>
      <h3 className="border-b px-5 py-4 text-[15px] font-medium sm:px-7">{title}</h3>
      <ul>
        {items.map(([name, text]) => (
          <li key={name} className="flex gap-4 border-b px-5 py-5 last:border-b-0 sm:px-7 sm:py-6">
            <Mark className="mt-1" />
            <div>
              <p className="text-[15px] leading-6 font-medium text-foreground">{name}</p>
              <p className="mt-1 text-[13px] leading-6 text-body">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

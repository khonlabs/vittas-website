import { Section } from '~/components/section'
import { LINKS } from '~/site'

/** From docs/wiki/evaluation.md and the README of Vitthas. Change them there first. */
const NUMBERS = [
  {
    value: '1.7',
    unit: 'ms',
    text: 'The most that the SDK added to the median response time in NestJS and Elysia, over every kind of request we tried.',
  },
  {
    value: '3,000',
    unit: 'traces/s',
    text: 'What one receiver takes on a single CPU. That is about 10.8 million an hour.',
  },
  {
    value: '36/36',
    unit: '',
    text: 'Faults that we planted in a test shop and Vitthas reported, each within 0.2 to 4.3 minutes. No false alarm in 10.8 hours.',
  },
  {
    value: '300',
    unit: 'MB',
    text: 'About the memory that the whole system uses while it is idle, databases included.',
  },
]

export function Numbers() {
  return (
    <Section
      id="numbers"
      title="Measured, with the method next to it."
      lead={
        <>
          Every number here comes from an experiment in the repository that you can run yourself. The page
          also says what it costs: an app that already runs at full CPU will need more of it.{' '}
          <a href={LINKS.evaluation} className="text-link underline underline-offset-4 hover:no-underline">
            Read how we measured
          </a>
        </>
      }
    >
      <dl className="features features-4 border-t">
        {NUMBERS.map(({ value, unit, text }) => (
          <div key={value} className="flex flex-col px-5 py-7 sm:px-7 lg:py-10">
            <dt className="order-2 mt-5 text-[13px] leading-6 lg:mt-10">{text}</dt>
            <dd className="text-[clamp(2.75rem,4.6vw,4rem)] leading-none font-medium tracking-[-0.06em] whitespace-nowrap text-foreground">
              {value}
              {unit && <span className="ml-2 text-base tracking-normal text-muted-foreground">{unit}</span>}
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  )
}

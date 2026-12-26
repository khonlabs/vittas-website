import { PlusIcon } from '~/components/icons'
import { Section } from '~/components/section'
import { LINKS } from '~/site'

const link = 'text-link underline underline-offset-4 hover:no-underline'

const QUESTIONS = [
  {
    question: 'Is it ready for production?',
    answer: (
      <>
        It works, and it is new. Every release is tested by installing it from scratch and following the
        screens in a browser. Run it next to what you use today and see if it finds things faster.
      </>
    ),
  },
  {
    question: 'What does it cost?',
    answer: (
      <>
        Nothing. Vitthas is open source under the{' '}
        <a href={LINKS.license} className={link}>
          MIT license
        </a>
        , and you run it on a server you already pay for. AI explanations are optional and use your own key.
      </>
    ),
  },
  {
    question: 'Where does my data go?',
    answer: (
      <>
        Into PostgreSQL and ClickHouse on your server. It leaves only when you send it out yourself: with an
        alert, with an AI explanation, or by connecting an assistant.
      </>
    ),
  },
  {
    question: 'Does it work without the SDK?',
    answer: (
      <>
        Yes. Any app that sends OpenTelemetry works, in any language. You see its HTTP calls, queries, logs
        and metrics. The SDK adds the steps in between, such as guards, pipes and your services.
      </>
    ),
  },
  {
    question: 'What happens when Vitthas is down?',
    answer: (
      <>
        Your app keeps working. We measured it with a receiver that never answers, and responses did not get
        slower. The app used 45 to 55 MB more memory while its data waited to be sent.
      </>
    ),
  },
]

export function About() {
  return (
    <Section id="about" title="A graduation project that has to work for real.">
      <div className="grid border-t lg:grid-cols-2">
        <div className="gutter space-y-5 py-9 text-[15px] leading-7 lg:border-r lg:py-14">
          <p>
            Tracing tools are good at showing that a request took 300 ms. They are less good at saying what
            your framework did in that time, because to them a guard, a pipe and a service are all just your
            code.
          </p>
          <p>
            Vitthas started as a graduation project to close that gap for small teams, the ones without a
            person whose job is to read charts. The rule was that it can't stop at a demo: people have to be
            able to install it, connect a real app and find a real problem.
          </p>
          <p>
            The source, the design decisions and the experiments are all in{' '}
            <a href={LINKS.github} className={link}>
              the repository
            </a>
            , including what didn't work the first time.
          </p>
        </div>
        <div className="max-lg:border-t">
          <h3 className="sr-only">Questions</h3>
          {QUESTIONS.map(({ question, answer }) => (
            <details key={question} name="questions" className="group border-b last:border-b-0">
              <summary className="flex items-center justify-between gap-6 px-5 py-5 text-[15px] font-medium text-foreground hover:bg-muted/60 sm:px-7 [&::-webkit-details-marker]:hidden">
                {question}
                <PlusIcon className="text-muted-foreground transition-transform duration-200 group-open:rotate-45" />
              </summary>
              <p className="max-w-[40rem] px-5 pb-6 text-[13px] leading-6 sm:px-7">{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </Section>
  )
}

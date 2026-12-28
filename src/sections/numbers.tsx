import { LINKS } from '~/site'

/** All of them are in `docs/wiki/evaluation.md` or the README of the product. */
const FIGURES = [
  {
    figure: '1.7 ms',
    text: 'The most our SDK added to the median response time of a NestJS or Elysia app, whatever kind of request we tried. Measured with SDK 0.3.0.',
  },
  { figure: '3,000 traces/s', text: 'What one receiver can take in on a single CPU.' },
  {
    figure: '36 of 36',
    text: 'We broke a test shop on purpose, and Vittas reported every fault within 4.3 minutes. There were no false alarms in 10.8 hours.',
  },
  {
    figure: '300 MB',
    text: 'Roughly the memory it all needs while idle, databases included. It can go up to 1.3 GB when your apps send a lot.',
  },
]

export function Numbers() {
  return (
    <section id="numbers" className="inner">
      <div className="head">
        <h2>How it holds up.</h2>
        <p>
          We measured all of this ourselves, and the experiments are in the repository if you want to run
          them. <a href={LINKS.evaluation}>See how we measured</a>
        </p>
      </div>
      <dl className="figures">
        {FIGURES.map(({ figure, text }) => (
          <div key={figure}>
            <dt>{figure}</dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

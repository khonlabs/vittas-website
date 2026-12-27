import { SampleTag, Section } from '~/components/section'
import phone from '~/images/overview-phone.webp'
import small from '~/images/overview-small.webp'
import large from '~/images/overview.webp'

export function Overview() {
  return (
    <Section
      id="overview"
      title="The first line is the answer."
      lead="Open Vitthas and it says what is wrong, how bad it is and which deploy it started with. The charts come after, for when you want to check."
      aside={<SampleTag />}
    >
      <div className="dot-grid border-t px-3 py-8 sm:px-8 lg:px-14 lg:py-14">
        {/* On a phone, the page of a phone. The large one would have tiny letters there */}
        <picture>
          <source media="(max-width: 39.99rem)" srcSet={phone} width={1170} height={2172} />
          <img
            src={large}
            srcSet={`${small} 1280w, ${large} 2560w`}
            sizes="(min-width: 82rem) 74rem, 92vw"
            width={2560}
            height={1600}
            loading="lazy"
            alt="The overview of the sample shop. Its first line says that POST /orders is failing 16% of requests and GET /orders is 5.4 times slower, and the second line that it started after deploying orders-api v2.14.0. Below are the number of requests, the failure rate, the response time and the data transfer, then the issues that need attention."
            className="mx-auto block h-auto w-full border border-border-button max-sm:max-w-sm"
          />
        </picture>
      </div>
    </Section>
  )
}

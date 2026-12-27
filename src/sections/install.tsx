import { type ReactNode, useState } from 'react'
import { Command } from '~/components/command'
import { Section } from '~/components/section'
import { FRAMEWORKS } from '~/data/frameworks'
import { INSTALL, LINKS } from '~/site'

export function Install() {
  const [id, setId] = useState(FRAMEWORKS[0].id)
  const framework = FRAMEWORKS.find((one) => one.id === id) ?? FRAMEWORKS[0]
  return (
    <Section
      id="install"
      title="Three steps, one file."
      lead="One file and Docker. There is nothing to clone or build, and a sample shop to look around in before you connect anything."
    >
      <ol className="border-t">
        <Step number={1} title="Start Vitthas">
          <Command lines={INSTALL} />
          <p className="mt-4 text-[13px] leading-6">
            Open <span className="text-foreground">http://localhost:4319</span> and create your account. It
            needs Docker 25 or later, about 1.6 GB of disk, and about 300 MB of memory while it is idle.
          </p>
        </Step>
        <Step number={2} title="Add it to your app">
          <div role="tablist" aria-label="Your framework" className="flex overflow-x-auto border border-b-0">
            {FRAMEWORKS.map(({ id: value, name }) => (
              <button
                key={value}
                type="button"
                role="tab"
                id={`tab-${value}`}
                aria-selected={value === id}
                aria-controls="framework"
                onClick={() => setId(value)}
                className="h-11 border-r px-4 text-[13px] whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground aria-selected:bg-card aria-selected:text-foreground sm:px-5"
              >
                {name}
              </button>
            ))}
          </div>
          <div role="tabpanel" id="framework" aria-labelledby={`tab-${id}`} className="border bg-card">
            <p className="border-b px-4 py-2 text-xs text-muted-foreground">{framework.file}</p>
            <pre className="min-h-[14.5rem] overflow-x-auto py-3 text-[13px] leading-6">
              <code className="block w-max min-w-full">
                {framework.code.split('\n').map((line, index) => (
                  <span
                    // Lines of a fixed text
                    // eslint-disable-next-line react/no-array-index-key
                    key={index}
                    className={`block border-l-2 px-4 ${framework.added.includes(index + 1) ? 'border-foreground bg-muted text-foreground' : 'border-transparent'}`}
                  >
                    {line || ' '}
                  </span>
                ))}
              </code>
            </pre>
          </div>
          <p className="mt-4 text-[13px] leading-6">
            {framework.note}{' '}
            <a
              href={`${LINKS.sdks}/${framework.guide}`}
              className="text-link underline underline-offset-4 hover:no-underline"
            >
              Read the guide
            </a>
          </p>
        </Step>
        <Step number={3} title="Call your API once">
          <p className="max-w-[38rem] text-[15px] leading-7">
            The page opens your first trace as soon as it arrives. Everything else, such as alerts, AI and
            members, is set up in the web app when you need it.
          </p>
          <a
            href={LINKS.ownDomain}
            className="mt-4 inline-block text-[13px] text-link underline underline-offset-4 hover:no-underline"
          >
            Read how to use your own domain
          </a>
        </Step>
      </ol>
    </Section>
  )
}

function Step({ number, title, children }: { number: number; title: string; children: ReactNode }) {
  return (
    <li className="gutter grid gap-x-10 gap-y-5 border-b py-9 last:border-b-0 lg:grid-cols-[1fr_minmax(0,2fr)] lg:py-12">
      <h3 className="flex items-baseline gap-4 text-lg font-medium tracking-[-0.02em]">
        <span aria-hidden className="text-muted-foreground tabular-nums">
          {number}
        </span>
        {title}
      </h3>
      <div className="min-w-0">{children}</div>
    </li>
  )
}

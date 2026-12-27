import { useState } from 'react'
import {
  ExternalIcon,
  GuardIcon,
  HandlerIcon,
  type Icon,
  IssueIcon,
  MiddlewareIcon,
  PipeIcon,
  ProviderIcon,
  RequestIcon,
} from '~/components/icons'
import { SampleTag, Section } from '~/components/section'
import { Switch } from '~/components/switch'
import { useSeen } from '~/components/use-seen'
import { CALLS, FAILURE, formatMs, hasChildren, type Layer, ownTime, TRACE, TRACE_LENGTH } from '~/data/trace'

const LAYERS: Record<Layer, { Icon: Icon; hint: string }> = {
  request: { Icon: RequestIcon, hint: "The framework's own time around the other steps." },
  middleware: {
    Icon: MiddlewareIcon,
    hint: 'Middleware, interceptors and hooks that run for every request.',
  },
  guard: { Icon: GuardIcon, hint: 'A permission check before the handler.' },
  pipe: { Icon: PipeIcon, hint: 'Validates and converts the input.' },
  handler: { Icon: HandlerIcon, hint: 'The controller or route handler.' },
  provider: { Icon: ProviderIcon, hint: 'Your own business code.' },
  external: { Icon: ExternalIcon, hint: 'A call to another service over the network.' },
}

const FAILED_STEP = TRACE.findIndex((step) => step.failed)

type View = 'sdk' | 'http'

export function Trace() {
  const [view, setView] = useState<View>('sdk')
  const [selected, setSelected] = useState(FAILED_STEP)
  const [rows, seen] = useSeen<HTMLOListElement>()
  const steps = TRACE.map((step, index) => ({ step, index })).filter(
    ({ step }) => view === 'sdk' || step.http,
  )
  const showView = (next: View) => {
    setView(next)
    // The step that threw the error is the first thing to look at, and without the SDK it is not there
    setSelected(next === 'sdk' ? FAILED_STEP : 0)
  }

  return (
    <Section
      id="trace"
      title="It opens on the line that broke."
      lead="One request of a sample shop, through two services. Every middleware, guard, pipe and service has the name it has in your code. Pick a step to see what it did."
      aside={
        <Switch
          label="What is traced"
          value={view}
          onChange={showView}
          options={[
            { value: 'sdk', label: 'With the Vitthas SDK' },
            { value: 'http', label: 'HTTP calls only' },
          ]}
        />
      }
    >
      <div className="border-t lg:grid lg:grid-cols-[minmax(0,1fr)_23rem]">
        <div className="min-w-0 lg:border-r">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b px-4 py-3 text-xs sm:px-5">
            <span className="text-[13px] font-medium text-foreground">POST /orders</span>
            <span className="bg-critical-soft px-2 py-0.5 text-critical-ink">Failed with 500</span>
            <span className="text-muted-foreground">{TRACE_LENGTH} ms</span>
            <span className="ml-auto">
              <SampleTag />
            </span>
          </div>
          <div
            aria-hidden
            className="grid h-9 grid-cols-[minmax(0,46%)_minmax(0,1fr)_4.25rem] items-center border-b text-xs text-muted-foreground max-sm:hidden"
          >
            <span className="pl-5">Step</span>
            <span className="relative h-full">
              {[0, 10, 20].map((tick) => (
                <span
                  key={tick}
                  className="absolute inset-y-0 flex items-center border-l pl-2"
                  style={{ left: `${(tick / TRACE_LENGTH) * 100}%` }}
                >
                  {tick === 0 ? '0' : `${tick} ms`}
                </span>
              ))}
            </span>
            <span className="pr-5 text-right">Time</span>
          </div>
          <ol ref={rows} data-seen={seen} className="trace-rows py-1.5">
            {steps.map(({ step, index }, row) => {
              const { Icon } = LAYERS[step.layer]
              const indent = view === 'sdk' ? step.depth : row
              return (
                <li key={index}>
                  <button
                    type="button"
                    aria-current={index === selected}
                    aria-label={`${step.name}, ${step.layer} in ${step.service}, ${formatMs(step.duration)}${step.failed ? ', error thrown here' : ''}`}
                    onClick={() => setSelected(index)}
                    className="grid w-full grid-cols-[minmax(0,1fr)_4.25rem] text-left text-xs text-foreground outline-offset-[-2px] hover:bg-muted/70 aria-[current=true]:bg-accent sm:grid-cols-[minmax(0,46%)_minmax(0,1fr)_4.25rem]"
                  >
                    <span className="flex h-7 min-w-0 items-center pl-4 sm:h-[2.125rem] sm:pl-5">
                      {Array.from({ length: indent }, (_, level) => (
                        <span key={level} aria-hidden className="h-full w-2 shrink-0 border-l sm:w-3" />
                      ))}
                      <Icon
                        className="mr-2.5 text-muted-foreground"
                        style={{ color: HUED.has(step.layer) ? `var(--l-${step.layer})` : undefined }}
                      />
                      <span className="truncate">{step.name}</span>
                      {step.failed && <IssueIcon className="ml-2 text-critical-ink" />}
                      <span className="ml-auto shrink-0 pr-3 pl-2 text-muted-foreground max-sm:hidden">
                        {step.layer === 'request' ? step.service : step.layer}
                      </span>
                    </span>
                    <span className="relative max-sm:col-span-2 max-sm:row-start-2 max-sm:mx-4 max-sm:mb-1.5 max-sm:h-2.5">
                      <span
                        className={`trace-bar ${step.failed ? 'trace-bar-failed' : view === 'sdk' && hasChildren(index) ? 'trace-bar-hollow' : ''}`}
                        data-layer={step.layer}
                        style={{
                          left: `${(step.start / TRACE_LENGTH) * 100}%`,
                          width: `${(step.duration / TRACE_LENGTH) * 100}%`,
                          transitionDelay: `${row * 45}ms`,
                        }}
                      />
                    </span>
                    <span className="self-center pr-4 text-right tabular-nums sm:pr-5">
                      {formatMs(step.duration)}
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>
          {view === 'http' && (
            <p className="border-t px-4 py-5 text-[13px] leading-6 sm:px-5">
              The gateway called orders-api, and orders-api answered 500 after 17 ms. What happened inside
              those 17 ms is not here.
            </p>
          )}
        </div>
        <Details index={selected} view={view} />
      </div>
      {view === 'sdk' && <Code selected={selected} onSelect={setSelected} />}
    </Section>
  )
}

/** The files behind the last steps. The called lines share one row, so the way to the error reads as a single line. */
function Code({ selected, onSelect }: { selected: number; onSelect: (index: number) => void }) {
  return (
    <div className="border-t">
      <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1 px-4 py-3 text-[13px] sm:px-5">
        <h3 className="font-medium">The same steps in your editor</h3>
        <p className="text-xs text-muted-foreground">
          Vitthas gets the file and the line from the error. Your source code stays with you.
        </p>
      </div>
      <div className="grid border-t lg:grid-cols-3">
        {CALLS.map(({ step, file, firstLine, code }) => {
          const index = TRACE.findIndex(({ name }) => name === step)
          const failed = index === FAILED_STEP
          return (
            <div
              key={step}
              className="min-w-0 not-first:border-t lg:not-first:border-t-0 lg:not-first:border-l"
            >
              <button
                type="button"
                aria-pressed={index === selected}
                aria-label={`Show ${step} in the trace`}
                onClick={() => onSelect(index)}
                className="flex w-full justify-between gap-4 border-b px-4 py-2.5 text-left text-xs text-muted-foreground outline-offset-[-2px] hover:text-foreground aria-pressed:bg-accent aria-pressed:text-foreground sm:px-5"
              >
                <span className="truncate">{file}</span>
                <span className="shrink-0">line {firstLine + 2}</span>
              </button>
              <pre className="overflow-x-auto py-3 text-xs leading-7">
                <code className="block w-max min-w-full">
                  {code.map((line, row) => (
                    <span
                      key={line}
                      className={`block pr-4 ${row !== 2 ? 'text-muted-foreground' : failed ? 'bg-critical-soft text-critical-ink' : 'bg-accent text-foreground'}`}
                    >
                      <span aria-hidden className="inline-block w-12 pr-4 text-right select-none">
                        {firstLine + row}
                      </span>
                      {line}
                    </span>
                  ))}
                </code>
              </pre>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/** Only the app's own work has a hue. */
const HUED = new Set<Layer>(['handler', 'provider'])

function Details({ index, view }: { index: number; view: View }) {
  const step = TRACE[index]
  const facts = [
    ['Starts at', formatMs(step.start)],
    ['Total time', formatMs(step.duration)],
    ...(view === 'sdk' ? [['Own time', formatMs(ownTime(index))]] : []),
  ]
  return (
    <div aria-live="polite" className="bg-card max-lg:border-t">
      <div className="px-5 py-4">
        <h3 className="text-[15px] font-medium [overflow-wrap:anywhere]">{step.name}</h3>
        <p className="mt-1.5 text-[13px] leading-5 text-muted-foreground">
          {LAYERS[step.layer].hint} Runs in {step.service}.
        </p>
      </div>
      <dl className="grid grid-cols-3 border-t">
        {facts.map(([label, value]) => (
          <div key={label} className="px-5 py-3 not-first:border-l">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="mt-1 text-[13px] font-medium text-foreground tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      {step.failed && (
        <>
          <div className="bg-critical-soft px-5 py-4 text-[13px] leading-6 text-critical-ink">
            <p className="font-medium">{FAILURE.type}</p>
            <p>{FAILURE.message}</p>
          </div>
          <ol>
            {FAILURE.stack.map(({ step: name, at }) => (
              <li key={name} className="border-b px-5 py-2.5 text-[13px] leading-5">
                <span className="block font-medium text-foreground">{name}</span>
                <span className="text-xs text-muted-foreground [overflow-wrap:anywhere]">{at}</span>
              </li>
            ))}
          </ol>
          <div className="px-5 py-4 text-[13px] leading-5">
            <h4 className="font-medium text-foreground">Logs of this step</h4>
            {FAILURE.logs.map(({ level, message }) => (
              <p key={level} className="mt-2">
                <span className={level === 'Error' ? 'text-critical-ink' : 'text-foreground'}>{level}</span>{' '}
                {message}
              </p>
            ))}
          </div>
        </>
      )}
      {!step.failed && view === 'sdk' && (
        <p className="border-t px-5 py-4 text-[13px] leading-6">
          Nothing went wrong here.{' '}
          <span className="text-muted-foreground">The step with the red mark threw the error.</span>
        </p>
      )}
    </div>
  )
}

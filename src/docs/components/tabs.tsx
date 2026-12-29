import {
  Children,
  type ComponentProps,
  createContext,
  isValidElement,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  use,
  useId,
  useMemo,
  useState,
} from 'react'

type Choice = {
  /** Every title that the reader has picked, with the last one first. */
  picked: string[]
  pick: (title: string) => void
}
const ChoiceContext = createContext<Choice>({ picked: [], pick: () => {} })

/** Whoever picks their language once sees it in every group of tabs. */
export function TabChoice({ children }: { children: ReactNode }) {
  const [picked, setPicked] = useState<string[]>([])
  const choice = useMemo(
    () => ({
      picked,
      pick: (title: string) => setPicked((before) => [title, ...before.filter((one) => one !== title)]),
    }),
    [picked],
  )
  return <ChoiceContext value={choice}>{children}</ChoiceContext>
}

type Titled = ReactElement<{ title: string; children?: ReactNode }>

const STEPS: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 }

/** Holds `Tab`, or blocks of code that have a title. */
export function Tabs({ children }: { children: ReactNode }) {
  const id = useId()
  const { picked, pick } = use(ChoiceContext)
  const tabs = Children.toArray(children).filter((child): child is Titled => isValidElement(child))
  const titles = tabs.map(({ props }) => props.title)
  const shown = picked.find((title) => titles.includes(title)) ?? titles[0]

  const move = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = STEPS[event.key]
    if (!step) return
    event.preventDefault()
    const next = (titles.indexOf(shown) + step + titles.length) % titles.length
    pick(titles[next])
    event.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]')[next].focus()
  }

  return (
    <div className="tabs">
      <div role="tablist" tabIndex={-1} onKeyDown={move}>
        {titles.map((title, index) => (
          <button
            key={title}
            type="button"
            role="tab"
            id={`${id}-tab-${index}`}
            aria-controls={`${id}-panel-${index}`}
            aria-selected={title === shown}
            tabIndex={title === shown ? 0 : -1}
            onClick={() => pick(title)}
          >
            {title}
          </button>
        ))}
      </div>
      {tabs.map((tab, index) => (
        <div
          key={titles[index]}
          role="tabpanel"
          id={`${id}-panel-${index}`}
          aria-labelledby={`${id}-tab-${index}`}
          hidden={titles[index] !== shown}
        >
          {/* Without scripts every panel is shown, below its name */}
          <p className="tab-name">{titles[index]}</p>
          {tab}
        </div>
      ))}
    </div>
  )
}

export function Tab({ children }: ComponentProps<'div'> & { title: string }) {
  return children
}

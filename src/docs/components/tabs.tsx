import {
  Children,
  type ComponentProps,
  isValidElement,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  useId,
} from 'react'
import { pickTab, usePickedTabs } from '../tab-choice'
import { Code } from './code'

type Titled = ReactElement<{ title: string; children?: ReactNode }>

const STEPS: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 }

/** Holds `Tab`, or blocks of code that have a title. */
export function Tabs({ children }: { children: ReactNode }) {
  const id = useId()
  const picked = usePickedTabs()
  const tabs = Children.toArray(children).filter((child): child is Titled => isValidElement(child))
  const titles = tabs.map(({ props }) => props.title)
  const shown = picked.find((title) => titles.includes(title)) ?? titles[0]

  const move = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = STEPS[event.key]
    if (!step) return
    event.preventDefault()
    const next = (titles.indexOf(shown) + step + titles.length) % titles.length
    pickTab(titles[next])
    event.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]')[next].focus()
  }

  // The tabs of commands and code are a part of the block
  const kind = tabs.every(({ type }) => type === Code) ? 'tabs code-tabs' : 'tabs'

  return (
    <div className={kind}>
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
            onClick={() => pickTab(title)}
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

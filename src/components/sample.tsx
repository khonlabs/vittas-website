import type { ReactNode } from 'react'
import { CopyButton } from './copy-button'

type Props = {
  /** The file or the program that the code goes into. */
  title: string
  label: string
  code: string
  /** The lines to add, counted from 1. The others are only there to show where. */
  added?: number[]
  children?: ReactNode
}

export function Sample({ title, label, code, added, children }: Props) {
  return (
    <div className="sample">
      <div className="bar">
        <span>{title}</span>
        <CopyButton key={code} text={code} />
      </div>
      {/* Long lines scroll sideways, and that has to work with the keyboard too */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
      <pre tabIndex={0} aria-label={label}>
        <code>
          {code.split('\n').map((line, index) => (
            <span
              // The lines of a fixed text never change places
              // eslint-disable-next-line react/no-array-index-key
              key={index}
              className={added && (added.includes(index + 1) ? 'added' : 'around')}
            >
              {line}
            </span>
          ))}
        </code>
      </pre>
      {children && <p>{children}</p>}
    </div>
  )
}

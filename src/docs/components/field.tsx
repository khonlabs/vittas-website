import type { ReactNode } from 'react'

type Props = {
  name: string
  type?: string
  default?: string
  required?: boolean
  children: ReactNode
}

/** An option, a function or a part of a message, with what it is for. */
export function Field({ name, type, default: initial, required, children }: Props) {
  return (
    <div className="field">
      <p className="field-head">
        <code>{name}</code>
        {type && <span>{type}</span>}
        {initial && (
          <span>
            Default <code>{initial}</code>
          </span>
        )}
        {required && <strong>Required</strong>}
      </p>
      {children}
    </div>
  )
}

import type { ReactNode } from 'react'
import { DocsLink } from './docs-link'

type Children = { children: ReactNode }

const callout = (label: string) =>
  function Callout({ children }: Children) {
    return (
      <aside className="callout" aria-label={label}>
        <strong>{label}</strong>
        <div>{children}</div>
      </aside>
    )
  }

export const Note = callout('Note')
export const Tip = callout('Tip')
export const Warning = callout('Warning')

export function Steps({ children }: Children) {
  return <ol className="doc-steps">{children}</ol>
}

export function Step({ title, children }: Children & { title: string }) {
  return (
    <li>
      <p className="step-title">{title}</p>
      {children}
    </li>
  )
}

export function Cards({ children }: Children) {
  return <div className="cards">{children}</div>
}

export function Card({ title, href, children }: Children & { title: string; href: string }) {
  return (
    <DocsLink className="card" href={href}>
      <strong>{title}</strong>
      <span>{children}</span>
    </DocsLink>
  )
}

/** Something that most readers can skip. */
export function Accordion({ title, children }: Children & { title: string }) {
  return (
    <details>
      <summary>{title}</summary>
      {children}
    </details>
  )
}

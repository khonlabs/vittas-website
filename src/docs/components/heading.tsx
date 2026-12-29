import type { ComponentProps } from 'react'

/** A heading that links to itself, so readers can send someone to this part of the page. */
const heading = (Level: 'h2' | 'h3') =>
  function Heading({ id, children }: ComponentProps<'h2'>) {
    return (
      <Level id={id}>
        <a className="to-heading" href={`#${id}`}>
          {children}
        </a>
      </Level>
    )
  }

export const H2 = heading('h2')
export const H3 = heading('h3')

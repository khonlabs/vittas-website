import type { ComponentProps } from 'react'

/** A wide table scrolls by itself, so the page never does. */
export function Table(props: ComponentProps<'table'>) {
  return (
    // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    <div className="table" tabIndex={0} role="region" aria-label="Table">
      <table {...props} />
    </div>
  )
}

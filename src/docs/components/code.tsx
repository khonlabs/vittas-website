import { type ComponentProps, useRef } from 'react'
import { CopyButton } from '~/components/copy-button'

/** A block of code, with the text after its language as the title. */
export function Code({ title, children, ...props }: ComponentProps<'pre'>) {
  const pre = useRef<HTMLPreElement>(null)
  return (
    <figure className="code-block">
      <figcaption>
        {title && <span>{title}</span>}
        <CopyButton text={() => pre.current!.textContent} />
      </figcaption>
      {/* Long lines scroll sideways, and that has to work with the keyboard too */}
      <pre {...props} ref={pre} aria-label={title ?? 'Code'}>
        {children}
      </pre>
    </figure>
  )
}

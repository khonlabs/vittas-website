import type { ComponentProps } from 'react'

const LOOK = {
  /** The one thing to do. Used once per screen. */
  solid: 'bg-primary text-primary-foreground hover:bg-white',
  outline: 'border border-border-button bg-background/60 text-foreground hover:border-foreground',
}

export function LinkButton({
  look = 'outline',
  className = '',
  children,
  ...props
}: ComponentProps<'a'> & { look?: keyof typeof LOOK }) {
  return (
    <a
      className={`inline-flex h-11 items-center justify-center gap-2.5 px-3 text-[13px] font-medium transition-colors sm:px-5 sm:text-sm ${LOOK[look]} ${className}`}
      {...props}
    >
      {children}
    </a>
  )
}

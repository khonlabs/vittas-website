import type { ComponentProps } from 'react'

export const BRAND_PATH = 'M0 2h6l2 4H2zM3 8h6l2 4H5zM6 14h6l6-12h6L14 22h-4z'

/** The logo: a V whose left side is made of the steps of a trace. */
export function BrandMark(props: ComponentProps<'svg'>) {
  return (
    <svg aria-hidden width={24} height={24} viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d={BRAND_PATH} />
    </svg>
  )
}

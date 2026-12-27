import type { ComponentProps, ReactNode } from 'react'

export type Icon = (props: ComponentProps<'svg'>) => ReactNode

type Drawing = {
  /** Strokes. */
  line?: string
  /** Full shapes. A shape inside another one is a hole. */
  solid?: string
  /** Paler shapes behind the others. */
  tone?: string
}

/** The icons of the web app, on the same grid of 16 by 16. Hidden from screen readers, as the text says the same. */
const draw = ({ line, solid, tone }: Drawing): Icon =>
  function DrawnIcon({ className = '', ...props }) {
    return (
      <svg
        aria-hidden
        width={16}
        height={16}
        viewBox="0 0 16 16"
        fill="currentColor"
        fillRule="evenodd"
        className={`shrink-0 ${className}`}
        {...props}
      >
        {tone && <path d={tone} className="icon-tone" />}
        {line && <path d={line} fill="none" stroke="currentColor" strokeWidth={1.5} strokeMiterlimit={10} />}
        {solid && <path d={solid} />}
      </svg>
    )
  }

export const CheckIcon = draw({ line: 'M2 8.5l4 4L14 3.75' })
export const CloseIcon = draw({ line: 'M3 3l10 10M13 3L3 13' })
export const MenuIcon = draw({ line: 'M1.5 3.5h13M1.5 8h13M1.5 12.5h13' })
export const PlusIcon = draw({ line: 'M8 2v12M2 8h12' })
export const CopyIcon = draw({
  line: 'M5.75 5.75h8.5v8.5h-8.5zM10.25 3.5V1.75h-8.5v8.5H3.5',
  tone: 'M5.75 5.75h8.5v8.5h-8.5z',
})
export const IssueIcon = draw({
  line: 'M5 1.75h6L14.25 5v6L11 14.25H5L1.75 11V5z',
  solid: 'M7 4.5h2v4.25H7zM7 10h2v1.75H7z',
  tone: 'M5 1.75h6L14.25 5v6L11 14.25H5L1.75 11V5z',
})
export const GitHubIcon = draw({
  solid:
    'M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8',
})

export const RequestIcon = draw({ line: 'M.5 8h7.75M5 4.5L8.5 8 5 11.5', solid: 'M10.5 2H15v12h-4.5z' })
export const MiddlewareIcon = draw({
  solid: 'M8 .75l7 3.5-7 3.5-7-3.5z',
  tone: 'M1 6.5L8 10l7-3.5v2L8 12 1 8.5zM1 10.25l7 3.5 7-3.5v2l-7 3.5-7-3.5z',
})
export const GuardIcon = draw({
  line: 'M8 1.75l5.75 2V9L8 14.25 2.25 9V3.75z',
  solid: 'M8 1.75v12.5L2.25 9V3.75z',
})
export const PipeIcon = draw({
  solid: 'M4.5 6h7L10 8v4.5L6 15V8z',
  tone: 'M1 1.5h14V3l-1.75 2H2.75L1 3z',
})
export const HandlerIcon = draw({
  line: 'M6 1.75H3.75v4.5L2 8l1.75 1.75v4.5H6M10 1.75h2.25v4.5L14 8l-1.75 1.75v4.5H10',
  solid: 'M7 7h2v2H7z',
})
export const ProviderIcon = draw({
  solid: 'M8 .75l6.5 3L8 6.75l-6.5-3zM1.25 5l6 2.75v7.5l-6-2.75z',
  tone: 'M14.75 5l-6 2.75v7.5l6-2.75z',
})
export const ExternalIcon = draw({
  solid: 'M1 5h4.5v6H1z',
  line: 'M5.5 8h5M8 5.25L10.75 8 8 10.75',
  tone: 'M12 2h3v12h-3z',
})

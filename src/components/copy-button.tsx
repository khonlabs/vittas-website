import { useEffect, useState } from 'react'

const LABELS = { ready: 'Copy', copied: 'Copied', refused: 'Select it to copy' }

type Props = {
  /** A function when the text is only known on the page. */
  text: string | (() => string)
}

export function CopyButton({ text }: Props) {
  const [state, setState] = useState<keyof typeof LABELS>('ready')
  useEffect(() => {
    if (state === 'ready') return
    const timer = setTimeout(() => setState('ready'), 1800)
    return () => clearTimeout(timer)
  }, [state])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(typeof text === 'string' ? text : text())
      setState('copied')
    } catch {
      setState('refused')
    }
  }
  return (
    <button type="button" className="copy" data-pagefind-ignore onClick={copy}>
      <span aria-live="polite">{LABELS[state]}</span>
    </button>
  )
}

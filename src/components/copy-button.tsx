import { useEffect, useState } from 'react'

type Props = {
  /** A function when the text is only known on the page. */
  text: string | (() => string | Promise<string>)
  label?: string
}

export function CopyButton({ text, label = 'Copy' }: Props) {
  const labels = { ready: label, copied: 'Copied', refused: 'Select it to copy' }
  const [state, setState] = useState<keyof typeof labels>('ready')
  useEffect(() => {
    if (state === 'ready') return
    const timer = setTimeout(() => setState('ready'), 1800)
    return () => clearTimeout(timer)
  }, [state])

  const copy = async () => {
    try {
      // Safari only lets a text that is still loading into the clipboard as a promise
      const content = Promise.resolve(typeof text === 'string' ? text : text())
      const blob = content.then((ready) => new Blob([ready], { type: 'text/plain' }))
      await navigator.clipboard.write([new ClipboardItem({ 'text/plain': blob })])
      setState('copied')
    } catch {
      setState('refused')
    }
  }
  return (
    <button type="button" className="copy" data-pagefind-ignore onClick={copy}>
      <span aria-live="polite">{labels[state]}</span>
    </button>
  )
}

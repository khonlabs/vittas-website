import { useEffect, useState } from 'react'

const LABELS = { ready: 'Copy', copied: 'Copied', refused: 'Select it to copy' }

export function CopyButton({ text }: { text: string }) {
  const [state, setState] = useState<keyof typeof LABELS>('ready')
  useEffect(() => {
    if (state === 'ready') return
    const timer = setTimeout(() => setState('ready'), 1800)
    return () => clearTimeout(timer)
  }, [state])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setState('copied')
    } catch {
      setState('refused')
    }
  }
  return (
    <button type="button" className="copy" onClick={copy}>
      <span aria-live="polite">{LABELS[state]}</span>
    </button>
  )
}

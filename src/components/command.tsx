import { useEffect, useState } from 'react'
import { CheckIcon, CopyIcon } from './icons'

/** Copies a text, and says so for two seconds. */
export function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [copied])
  return (
    <button
      type="button"
      aria-label={label}
      onClick={() => void navigator.clipboard.writeText(text).then(() => setCopied(true))}
      className="grid size-11 shrink-0 place-items-center text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
    >
      {copied ? <CheckIcon className="text-foreground" /> : <CopyIcon />}
      <span role="status" className="sr-only">
        {copied && 'Copied'}
      </span>
    </button>
  )
}

/** Commands to run one after the other, with one button that copies them all. */
export function Command({ lines, className = '' }: { lines: string[]; className?: string }) {
  return (
    <div className={`flex items-stretch border bg-card ${className}`}>
      <pre className="min-w-0 flex-1 overflow-x-auto px-4 py-3 text-[13px] leading-6 text-foreground">
        <code>
          {lines.map((line) => (
            <span key={line} className="block">
              <span aria-hidden className="text-muted-foreground select-none">
                ${' '}
              </span>
              {line}
            </span>
          ))}
        </code>
      </pre>
      <div className="border-l">
        <CopyButton text={lines.join('\n')} label="Copy the commands" />
      </div>
    </div>
  )
}

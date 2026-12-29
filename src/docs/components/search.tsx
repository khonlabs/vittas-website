import { useEffect, useRef, useState } from 'react'
import { type Found, search } from '../search-index'
import { DocsLink } from './docs-link'

type Answer = { query: string; found: Found[] } | 'failed'

/** The index knows files, such as `/docs/quickstart/`. */
const addressOf = (url: string) => url.replace(/\/(?=#|$)/, '')

export function Search() {
  const dialog = useRef<HTMLDialogElement>(null)
  const [query, setQuery] = useState('')
  const [answer, setAnswer] = useState<Answer>()

  useEffect(() => {
    const open = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== 'k' || !(event.metaKey || event.ctrlKey)) return
      event.preventDefault()
      if (!dialog.current!.open) dialog.current!.showModal()
    }
    window.addEventListener('keydown', open)
    return () => window.removeEventListener('keydown', open)
  }, [])

  const latest = useRef('')
  const ask = async (text: string) => {
    setQuery(text)
    const wanted = text.trim()
    latest.current = wanted
    if (!wanted) return setAnswer(undefined)
    try {
      const found = await search(wanted)
      if (found && latest.current === wanted) setAnswer({ query: wanted, found })
    } catch {
      setAnswer('failed')
    }
  }
  const close = () => dialog.current!.close()

  return (
    <>
      <button type="button" className="search-open scripted" onClick={() => dialog.current!.showModal()}>
        Search <kbd>Ctrl K</kbd>
      </button>
      {/* A click on the dialog itself is one beside its content */}
      {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions */}
      <dialog
        ref={dialog}
        className="search"
        aria-label="Search the docs"
        onClick={({ target, currentTarget }) => target === currentTarget && close()}
      >
        <div>
          <form method="dialog">
            <input
              type="search"
              value={query}
              onChange={({ target }) => void ask(target.value)}
              onKeyDown={(event) => event.key === 'Enter' && event.preventDefault()}
              placeholder="Search the docs"
              aria-label="Search the docs"
              autoComplete="off"
            />
            <button type="submit">Close</button>
          </form>
          <Results answer={answer} onPick={close} />
        </div>
      </dialog>
    </>
  )
}

function Results({ answer, onPick }: { answer?: Answer; onPick: () => void }) {
  if (!answer) return null
  if (answer === 'failed')
    return <p role="status">Search didn't load. Check your connection and try again.</p>
  if (answer.found.length === 0) return <p role="status">Nothing found for "{answer.query}".</p>
  return (
    <ul>
      {answer.found.map(({ url, page, title, excerpt }) => (
        <li key={url}>
          <DocsLink href={addressOf(url)} onClick={onPick}>
            <strong>{title === page ? page : `${page}: ${title}`}</strong>
            {/* Pagefind escapes the text of our own pages and only adds `mark` */}
            <span dangerouslySetInnerHTML={{ __html: excerpt }} />
          </DocsLink>
        </li>
      ))}
    </ul>
  )
}

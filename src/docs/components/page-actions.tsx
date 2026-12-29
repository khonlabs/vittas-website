import { CopyButton } from '~/components/copy-button'
import { markdownOf } from '../navigation'

/** For readers who give the page to an AI assistant. */
export function PageActions({ slug }: { slug: string }) {
  const markdown = markdownOf(slug)
  return (
    <div className="page-actions" data-pagefind-ignore>
      <CopyButton label="Copy page" text={async () => (await fetch(markdown)).text()} />
      <a href={markdown}>View as Markdown</a>
    </div>
  )
}

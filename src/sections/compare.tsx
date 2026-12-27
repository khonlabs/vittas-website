import { Fragment, useState } from 'react'
import { BrandMark } from '~/components/brand-mark'
import { Section } from '~/components/section'
import { type Answer, CHECKED_ON, COMPARISON, type ProductId, PRODUCTS } from '~/data/compare'
import { LINKS } from '~/site'

const OTHERS = PRODUCTS.filter((product) => product.id !== 'vitthas')

/** A full, half or empty square. */
const MARKS: Record<Exclude<Answer, 'fact'>, { label: string; className: string }> = {
  yes: { label: 'Yes', className: 'bg-foreground' },
  partly: { label: 'Partly', className: 'border border-foreground/70 half' },
  no: { label: 'No', className: 'border border-border-button' },
}

export function Compare() {
  // A phone has room for Vitthas and one other product
  const [shown, setShown] = useState<ProductId>('sentry')
  const only = (id: ProductId) => (id === 'vitthas' || id === shown ? '' : 'max-lg:hidden')
  return (
    <Section
      id="compare"
      title="Compared, losses included."
      lead={`What each product says about itself in its own documentation, read on ${CHECKED_ON}.`}
      aside={
        <dl className="flex gap-5 text-xs">
          {Object.entries(MARKS).map(([answer, mark]) => (
            <div key={answer} className="flex items-center gap-2">
              <dt aria-hidden className={`size-3 ${mark.className}`} />
              <dd>{mark.label}</dd>
            </div>
          ))}
        </dl>
      }
    >
      <div className="border-t">
        <fieldset className="flex min-w-0 overflow-x-auto border-b lg:hidden">
          <legend className="sr-only">Compare Vitthas with</legend>
          {OTHERS.map(({ id, name }) => (
            <button
              key={id}
              type="button"
              aria-pressed={id === shown}
              onClick={() => setShown(id)}
              className="h-12 border-r px-4 text-[13px] whitespace-nowrap text-muted-foreground last:border-r-0 aria-pressed:bg-accent aria-pressed:text-foreground"
            >
              {id === 'grafana' ? 'Grafana' : name}
            </button>
          ))}
        </fieldset>
        <table className="w-full table-fixed border-collapse text-left text-[13px] max-lg:block">
          <caption className="sr-only">Features of Vitthas and four other products</caption>
          <colgroup>
            <col className="max-lg:hidden lg:w-[26%]" />
          </colgroup>
          <thead className="sticky top-(--nav) z-10 max-lg:hidden">
            <tr className="bg-background shadow-[inset_0_-1px_var(--border)]">
              <th scope="col" className="h-14 px-5 font-normal text-muted-foreground">
                Feature
              </th>
              {PRODUCTS.map(({ id, name }) => (
                <th
                  key={id}
                  scope="col"
                  className={`border-l px-5 align-middle font-medium text-foreground ${id === 'vitthas' ? 'bg-card' : ''}`}
                >
                  <span className="flex items-center gap-2">
                    {id === 'vitthas' && <BrandMark className="size-5" />} {name}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="max-lg:block">
            {COMPARISON.map(({ group, rows }) => (
              <Fragment key={group}>
                <tr className="border-b bg-muted/50 max-lg:block">
                  <th
                    colSpan={6}
                    scope="colgroup"
                    className="px-5 py-2.5 text-xs font-normal text-muted-foreground max-lg:block"
                  >
                    {group}
                  </th>
                </tr>
                {rows.map(({ feature, cells }) => (
                  <tr key={feature} className="border-b last:border-b-0 max-lg:grid max-lg:grid-cols-2">
                    <th
                      scope="row"
                      className="px-5 py-4 align-top font-medium text-foreground max-lg:col-span-2 max-lg:pb-0"
                    >
                      {feature}
                    </th>
                    {PRODUCTS.map(({ id, name }) => {
                      const [answer, note] = cells[id]
                      return (
                        <td
                          key={id}
                          className={`px-5 py-4 align-top lg:border-l ${id === 'vitthas' ? 'lg:bg-card' : ''} ${only(id)}`}
                        >
                          <span className="mb-1 block text-xs text-muted-foreground lg:hidden">{name}</span>
                          <Cell answer={answer} note={note} />
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </Fragment>
            ))}
          </tbody>
        </table>
        <div className="gutter border-t py-6 text-xs leading-6 text-muted-foreground">
          <p>
            Sources:{' '}
            {OTHERS.map(({ id, name, sources }, index) => (
              <Fragment key={id}>
                {index > 0 && '. '}
                {name}{' '}
                {sources.map(([label, href], place) => (
                  <Fragment key={href}>
                    {place > 0 && ', '}
                    <a href={href} className="text-link underline-offset-4 hover:underline">
                      {label}
                    </a>
                  </Fragment>
                ))}
              </Fragment>
            ))}
            .
          </p>
          <p className="mt-1">
            All of them change quickly.{' '}
            <a href={LINKS.issues} className="text-link underline-offset-4 hover:underline">
              Tell us when something here is wrong
            </a>
            . Names belong to their owners.
          </p>
        </div>
      </div>
    </Section>
  )
}

function Cell({ answer, note }: { answer: Answer; note?: string }) {
  if (answer === 'fact') return <span className="leading-5">{note}</span>
  const { label, className } = MARKS[answer]
  return (
    <span className={`flex gap-3 leading-5 ${answer === 'no' ? 'text-muted-foreground' : ''}`}>
      <span aria-hidden className={`mt-1 size-3 shrink-0 ${className}`} />
      <span>
        {note ? <span className="sr-only">{label}: </span> : label}
        {note}
      </span>
    </span>
  )
}

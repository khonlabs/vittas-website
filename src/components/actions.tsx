import { LINKS } from '~/site'

/** The two ways to get Vittas. The page opens and ends with them. */
export function Actions() {
  return (
    <p className="actions">
      <a className="button solid" href={LINKS.app}>
        Get started
      </a>
      <a className="button line" href="#install">
        Host it yourself
      </a>
    </p>
  )
}

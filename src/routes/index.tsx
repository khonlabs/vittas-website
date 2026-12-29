import { createFileRoute } from '@tanstack/react-router'
import { After } from '~/sections/after'
import { End } from '~/sections/end'
import { Film } from '~/sections/film'
import { Frameworks } from '~/sections/frameworks'
import { Install } from '~/sections/install'
import { Nav } from '~/sections/nav'
import { Numbers } from '~/sections/numbers'
import { Requests } from '~/sections/requests'
import { START } from '~/site'

export const Route = createFileRoute('/')({
  head: () => START,
  component: Page,
})

function Page() {
  return (
    <>
      <a className="skip" href="#paper">
        Skip the animation
      </a>
      <Nav />
      <main>
        <Film />
        <div id="paper">
          <Requests />
          <After />
          <Frameworks />
          <Numbers />
          <Install />
        </div>
      </main>
      <End />
    </>
  )
}

import { Sample } from '~/components/sample'
import { INSTALL, LINKS } from '~/site'

export function Install() {
  return (
    <section id="install" className="inner">
      <div className="head">
        <h2>Use our hosted version, or run your own.</h2>
        <p>
          Vittas is open source observability for your backend, under the MIT license. It's still a proof of
          concept, so expect things to change from one version to the next.
        </p>
      </div>
      <div className="ways">
        <div>
          <h3>Hosted by us</h3>
          <p>
            Sign up, create a project and pick your framework. You get the code to paste, with your address
            and API key already in it. If you just want to look around first, there's sample data to try.
          </p>
          <p>
            <a className="button ink" href={LINKS.app}>
              Get started
            </a>
          </p>
        </div>
        <div>
          <h3>On your own server</h3>
          <p>
            All it takes is Docker and two commands, on Linux, macOS or Windows. Then open{' '}
            <span className="mono">localhost:4319</span>. Your data stays on your server.
          </p>
          <Sample title="Terminal" label="Commands" code={INSTALL} />
          <p>
            <a href={LINKS.installation}>Read the installation guide</a>
          </p>
        </div>
      </div>
    </section>
  )
}

import { useState } from 'react'
import { Sample } from '~/components/sample'
import { FRAMEWORKS, LANGUAGES } from '~/data/frameworks'
import { LINKS } from '~/site'

export function Frameworks() {
  const [chosen, setChosen] = useState(FRAMEWORKS[0])
  return (
    <section id="frameworks" className="inner">
      <div className="head">
        <h2>Works with the framework you already use.</h2>
        <p>
          There's an SDK for {FRAMEWORKS.length} of them, so every step shows up by name. Using something
          else? Connect it with <a href={`${LINKS.sdks}/opentelemetry`}>standard OpenTelemetry</a>.
        </p>
      </div>
      <div className="connect">
        <div className="names">
          {LANGUAGES.map(({ language, frameworks }) => (
            <section key={language}>
              <h3>{language}</h3>
              <div>
                {frameworks.map((framework) => (
                  <button
                    key={framework.id}
                    type="button"
                    aria-pressed={framework === chosen}
                    onClick={() => setChosen(framework)}
                  >
                    {framework.name}
                  </button>
                ))}
              </div>
            </section>
          ))}
        </div>
        <Sample title={chosen.file} label={`Code for ${chosen.name}`} code={chosen.code} added={chosen.added}>
          <a href={`${LINKS.sdks}/${chosen.id}`}>Read the {chosen.name} guide</a>
        </Sample>
      </div>
    </section>
  )
}

import { useId, useState } from 'react'

const format = (count: number) => Math.round(count).toLocaleString('en-US')

/** Shows how many traces the three rules of sampling keep, for the traffic that the reader enters. */
export function SamplingSimulator() {
  const [perDay, setPerDay] = useState(100_000)
  const [failedShare, setFailedShare] = useState(1)
  const [slowShare, setSlowShare] = useState(3)
  const [sampleShare, setSampleShare] = useState(10)

  const failed = (perDay * failedShare) / 100
  const slow = ((perDay - failed) * slowShare) / 100
  const rest = perDay - failed - slow
  const sampled = (rest * sampleShare) / 100
  const kept = failed + slow + sampled
  const parts = [
    { name: 'failed', label: 'Failed', count: failed },
    { name: 'slow', label: 'Slow', count: slow },
    { name: 'sampled', label: 'Random sample', count: sampled },
    { name: 'counted', label: 'Only counted', count: rest - sampled },
  ]

  return (
    <div className="widget sampling">
      <div className="sampling-inputs">
        <Slider
          label="Requests per day"
          value={perDay}
          onChange={setPerDay}
          min={1_000}
          max={1_000_000}
          step={1_000}
          shown={format(perDay)}
        />
        <Percentage label="Failed" value={failedShare} onChange={setFailedShare} max={20} step={0.5} />
        <Percentage
          label="Slower than the limit"
          value={slowShare}
          onChange={setSlowShare}
          max={20}
          step={0.5}
        />
        <Percentage
          label="Random sample of the rest"
          value={sampleShare}
          onChange={setSampleShare}
          max={100}
          step={1}
        />
      </div>
      <div className="sampling-bar" aria-hidden="true">
        {parts.map(({ name, count }) => (
          <span key={name} data-part={name} style={{ width: `${(count / perDay) * 100}%` }} />
        ))}
      </div>
      <ul>
        {parts.map(({ name, label, count }) => (
          <li key={name}>
            <span data-part={name} />
            {label} {format(count)}
          </li>
        ))}
      </ul>
      <p aria-live="polite">
        Keeps the steps of <strong>{format(kept)}</strong> traces a day, {((kept / perDay) * 100).toFixed(1)}%
        of all. Counts all <strong>{format(perDay)}</strong>.
      </p>
    </div>
  )
}

type SliderProps = {
  label: string
  value: number
  onChange: (value: number) => void
  min: number
  max: number
  step: number
  shown: string
}

function Slider({ label, onChange, shown, ...range }: SliderProps) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id}>{label}</label>
      <output htmlFor={id}>{shown}</output>
      <input
        id={id}
        type="range"
        aria-valuetext={shown}
        onChange={({ target }) => onChange(target.valueAsNumber)}
        {...range}
      />
    </div>
  )
}

const Percentage = (props: Omit<SliderProps, 'min' | 'shown'>) => (
  <Slider {...props} min={0} shown={`${props.value}%`} />
)

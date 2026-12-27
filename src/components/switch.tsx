/** A few choices next to each other, one of which is on. */
export function Switch<T extends string | number>({
  label,
  options,
  value,
  onChange,
  className = '',
}: {
  label: string
  options: { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
  className?: string
}) {
  return (
    <fieldset className={`flex min-w-0 flex-wrap border bg-card p-0.5 ${className}`}>
      <legend className="sr-only">{label}</legend>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className="h-9 flex-1 px-2.5 text-[13px] whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground aria-pressed:bg-accent aria-pressed:text-foreground sm:px-3.5"
        >
          {option.label}
        </button>
      ))}
    </fieldset>
  )
}

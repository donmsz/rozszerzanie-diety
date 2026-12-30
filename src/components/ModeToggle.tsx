import type { Mode } from '../types'

const LABELS: Record<Mode, string> = { blw: 'BLW', spoon: 'Łyżeczka', both: 'Oba' }

export function ModeToggle({ value, onChange, label }: { value: Mode; onChange: (m: Mode) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="inline-flex rounded-lg bg-soft p-0.5">
      {(Object.keys(LABELS) as Mode[]).map((m) => (
        <button
          key={m}
          type="button"
          aria-pressed={value === m}
          onClick={() => onChange(m)}
          className="min-h-9 rounded-md px-3 text-sm text-mute aria-pressed:bg-card aria-pressed:font-semibold aria-pressed:text-accent"
        >
          {LABELS[m]}
        </button>
      ))}
    </div>
  )
}

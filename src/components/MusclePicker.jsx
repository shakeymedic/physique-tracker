/**
 * MusclePicker — chip-based multi-select for muscle groups.
 * Used when creating/editing custom exercises.
 *
 * Props:
 *   label: string
 *   selected: string[]
 *   onChange: (newSelected: string[]) => void
 *   muted: boolean — if true, chips are displayed less prominently (for secondary muscles)
 */
import { MUSCLE_REGIONS } from '../training/exercises.js'

export default function MusclePicker({ label, selected = [], onChange, muted = false }) {
  const toggle = (muscle) => {
    if (selected.includes(muscle)) {
      onChange(selected.filter(m => m !== muscle))
    } else {
      onChange([...selected, muscle])
    }
  }

  return (
    <div>
      {label && <label className="label">{label}</label>}
      <div className="flex flex-wrap gap-1.5">
        {MUSCLE_REGIONS.map(muscle => {
          const isSelected = selected.includes(muscle)
          return (
            <button
              key={muscle}
              type="button"
              onClick={() => toggle(muscle)}
              className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${
                isSelected
                  ? muted
                    ? 'bg-accent/30 text-accent border-accent/40 font-medium'
                    : 'bg-accent text-bg border-accent font-semibold'
                  : 'bg-surfaceAlt text-muted border-border/30 hover:border-accent/30'
              }`}
            >
              {muscle}
            </button>
          )
        })}
      </div>
      {selected.length === 0 && (
        <p className="text-xs text-muted/60 mt-1">Tap to select</p>
      )}
    </div>
  )
}

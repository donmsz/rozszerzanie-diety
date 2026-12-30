import { ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { DayCard } from '../components/DayCard'
import { fmtShort } from '../lib/date'
import { milkText } from '../lib/feeding'
import { useAppState, useHash, useToday } from '../lib/hooks'
import { dayDate, locateDate, novelties, planStart } from '../lib/plan'
import { uid, update } from '../lib/state'
import type { Week } from '../types'

export function PlanView() {
  const state = useAppState()
  const today = useToday()
  const start = planStart(state.settings)
  const nov = useMemo(() => novelties(state.weeks), [state.weeks])
  const last = state.weeks.length - 1
  const here = locateDate(start, state.weeks.length, today)

  const fromHash = useHash().split('/')[1]
  const wanted = fromHash === undefined ? (here?.week ?? (today < start ? 0 : last)) : Number(fromHash) || 0
  const n = Math.max(0, Math.min(last, wanted))
  const week = state.weeks[n]!
  const go = (i: number) => (location.hash = `plan/${i}`)

  const [onlyDay, setOnlyDay] = useState<number | null>(null)
  const meals = week.days.flatMap((d) => d.meals)
  const done = meals.filter((m) => m.done).length

  const addWeek = (copy: boolean) => {
    const i = state.weeks.length
    update((s) => {
      const id = uid()
      const src = s.weeks[i - 1]!
      const next: Week = {
        id,
        title: copy ? `${src.title.replace(/ \(kopia\)$/, '')} (kopia)` : 'Własny tydzień',
        goal: copy ? src.goal : '',
        days: src.days.map((d) => ({
          note: '',
          meals: d.meals
            .filter((m) => copy || m.slot === 'mm')
            .map((m) => ({ ...m, id: uid(), done: false, note: '' })),
        })),
      }
      s.weeks.push(next)
    })
    go(i)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <h1 className="mr-auto text-2xl font-semibold">Tydzień {n}</h1>
        <button className="btn px-3" aria-label="Poprzedni tydzień" disabled={n === 0} onClick={() => go(n - 1)}><ChevronLeft size={20} aria-hidden /></button>
        <button className="btn px-3" aria-label="Następny tydzień" disabled={n === last} onClick={() => go(n + 1)}><ChevronRight size={20} aria-hidden /></button>
      </div>

      <div role="group" aria-label="Wybór tygodnia" className="flex flex-wrap gap-1.5">
        {state.weeks.map((w, i) => {
          const all = w.days.flatMap((d) => d.meals)
          const full = all.length > 0 && all.every((m) => m.done)
          return (
            <button
              key={w.id}
              aria-pressed={i === n}
              aria-label={`Tydzień ${i}: ${w.title}${full ? ', ukończony' : ''}`}
              onClick={() => go(i)}
              className={`size-11 rounded-lg border font-semibold tabular-nums aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-on-accent ${full ? 'border-accent text-accent' : 'border-line bg-card'} ${i === here?.week ? 'underline underline-offset-4' : ''}`}
            >
              {i}
            </button>
          )
        })}
      </div>

      <div>
        <h2 className="text-lg font-semibold">{week.title}</h2>
        <p className="text-mute">
          {fmtShort(dayDate(start, n, 0))} – {fmtShort(dayDate(start, n, 6))}, zrobione {done} z {meals.length}
        </p>
        {week.goal && <p className="mt-1 max-w-prose">{milkText(week.goal, state.settings.feeding)}</p>}
      </div>

      <label className="block sm:max-w-60">
        <span className="sr-only">Pokaż dzień</span>
        <select className="field" value={onlyDay ?? ''} onChange={(e) => setOnlyDay(e.target.value === '' ? null : Number(e.target.value))}>
          <option value="">Wszystkie dni</option>
          {week.days.map((_, d) => <option key={d} value={d}>Dzień {d + 1}, {fmtShort(dayDate(start, n, d))}</option>)}
        </select>
      </label>

      <div className="grid items-start gap-4 xl:grid-cols-2">
        {week.days.map((_, d) => {
          const date = dayDate(start, n, d)
          return (onlyDay === null || onlyDay === d) && (
            <DayCard key={`${week.id}-${d}`} state={state} week={n} day={d} date={date} isToday={date === today} nov={nov} />
          )
        })}
      </div>

      <div className="flex flex-wrap gap-2 border-t border-line pt-4">
        <button className="btn" onClick={() => addWeek(true)}><Plus size={18} aria-hidden /> Dodaj tydzień jak ostatni</button>
        <button className="btn" onClick={() => addWeek(false)}><Plus size={18} aria-hidden /> Dodaj pusty tydzień</button>
        {n === last && n > 0 && (
          <button
            className="btn text-bad"
            onClick={() => {
              if (!confirm(`Usunąć tydzień ${n} razem z notatkami?`)) return
              update((s) => void s.weeks.pop())
              go(n - 1)
            }}
          >
            <Trash2 size={16} aria-hidden /> Usuń tydzień {n}
          </button>
        )}
      </div>
    </div>
  )
}

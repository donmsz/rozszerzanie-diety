import { Plus } from 'lucide-react'
import { useState } from 'react'
import { SLOT_ORDER, SLOTS } from '../data/plan'
import { RECIPES } from '../data/recipes'
import { fmtShort, fmtWeekday } from '../lib/date'
import type { Novelty } from '../lib/plan'
import { uid, update } from '../lib/state'
import type { AppState, Slot } from '../types'
import { MealCard } from './MealCard'

interface Props {
  state: AppState
  week: number
  day: number
  date: string
  isToday: boolean
  nov: Map<string, Novelty>
}

export function DayCard({ state, week, day, date, isToday, nov }: Props) {
  const d = state.weeks[week]!.days[day]!
  const [adding, setAdding] = useState(false)
  const done = d.meals.filter((m) => m.done).length

  return (
    <section className="card">
      <h3 className="flex flex-wrap items-baseline gap-x-2 border-b border-line px-4 py-3">
        <span className="font-semibold first-letter:uppercase">{fmtWeekday(date)}</span>
        <span className="text-mute">{fmtShort(date)}</span>
        {isToday && <span className="tag tag-new">Dziś</span>}
        <span className="ml-auto text-sm text-mute tabular-nums">{done} z {d.meals.length}</span>
      </h3>
      <ul className="divide-y divide-line">
        {d.meals.map((m) => <MealCard key={m.id} meal={m} date={date} state={state} novelty={nov.get(m.id)} />)}
      </ul>
      <div className="space-y-2 border-t border-line px-4 py-3">
        <input
          className="field"
          aria-label={`Notatka do dnia ${fmtShort(date)}`}
          placeholder="Notatka do dnia"
          maxLength={500}
          value={d.note}
          onChange={(e) => update((s) => void (s.weeks[week]!.days[day]!.note = e.target.value))}
        />
        {adding ? (
          <AddMeal week={week} day={day} onClose={() => setAdding(false)} />
        ) : (
          <button className="btn-text" onClick={() => setAdding(true)}><Plus size={16} aria-hidden /> Dodaj posiłek</button>
        )}
      </div>
    </section>
  )
}

function AddMeal({ week, day, onClose }: { week: number; day: number; onClose: () => void }) {
  const [slot, setSlot] = useState<Slot>('obiad')
  const [recipeId, setRecipeId] = useState('')
  const [title, setTitle] = useState('')
  const [note, setNote] = useState('')
  return (
    <form
      className="grid gap-3 sm:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault()
        update((s) => {
          const meals = s.weeks[week]!.days[day]!.meals
          meals.push({ id: uid(), slot, recipeId: recipeId || undefined, title: title.trim() || undefined, note: note.trim(), done: false })
          meals.sort((a, b) => SLOT_ORDER.indexOf(a.slot) - SLOT_ORDER.indexOf(b.slot))
        })
        onClose()
      }}
    >
      <label>
        Pora
        <select className="field mt-1" value={slot} onChange={(e) => setSlot(e.target.value as Slot)}>
          {SLOT_ORDER.map((s) => <option key={s} value={s}>{SLOTS[s]}</option>)}
        </select>
      </label>
      <label>
        Przepis
        <select className="field mt-1" value={recipeId} onChange={(e) => setRecipeId(e.target.value)}>
          <option value="">Bez przepisu</option>
          {RECIPES.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
        </select>
      </label>
      <label className="sm:col-span-2">
        Nazwa {recipeId && '(opcjonalnie)'}
        <input className="field mt-1" required={!recipeId} pattern=".*\S.*" title="Wpisz nazwę posiłku" maxLength={80} value={title} onChange={(e) => setTitle(e.target.value)} />
      </label>
      <label className="sm:col-span-2">
        Notatka
        <input className="field mt-1" maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} />
      </label>
      <div className="flex gap-2 sm:col-span-2">
        <button className="btn btn-main">Dodaj</button>
        <button type="button" className="btn" onClick={onClose}>Anuluj</button>
      </div>
    </form>
  )
}

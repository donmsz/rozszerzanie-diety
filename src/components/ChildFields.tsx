import { ALLERGENS, DEPTS, PRODUCTS } from '../data/products'
import { EQUIPMENT } from '../data/recipes'
import { addDays, defaultStart, fmtLong, isDate, today } from '../lib/date'
import { FEEDING } from '../lib/feeding'
import type { AllergenId, AppState, Dept, Equipment, Feeding } from '../types'
import { ModeToggle } from './ModeToggle'

type Settings = AppState['settings']
export interface FieldsProps { value: Settings; onChange: (patch: Partial<Settings>) => void }

const nextMonday = () => {
  const t = today()
  return addDays(t, 7 - ((new Date(`${t}T00:00:00Z`).getUTCDay() + 6) % 7))
}

export function DateFields({ value, onChange }: FieldsProps) {
  const known = isDate(value.birthDate)
  const start = value.startDate ?? (known ? defaultStart(value.birthDate) : '')
  return (
    <>
      <label className="block">
        Data urodzenia dziecka
        <input
          className="field mt-1" type="date" required max={today()} value={value.birthDate}
          onChange={(e) => { const v = e.target.value; if (isDate(v)) onChange({ birthDate: v }) }}
        />
      </label>
      {known && (
        <div>
          <label className="block">
            Start planu (pierwszy dzień tygodnia 1)
            <input
              className="field mt-1" type="date" required value={start}
              onChange={(e) => { const v = e.target.value; if (isDate(v)) onChange({ startDate: v }) }}
            />
          </label>
          {value.startDate ? (
            <button type="button" className="btn-text" onClick={() => onChange({ startDate: null })}>
              Wróć do wyliczonej daty: {fmtLong(defaultStart(value.birthDate))}
            </button>
          ) : (
            <p className="mt-1 text-sm text-mute">Wyliczony z daty urodzenia: ostatni poniedziałek przed końcem 26. tygodnia życia. Termin startu ustal z pediatrą, zwłaszcza gdy dziecko urodziło się przed terminem.</p>
          )}
          {!value.startDate && start < today() && (
            <p className="mt-2 rounded-lg bg-new-bg p-3 text-new">
              Ta data już minęła. Jeśli dopiero zaczynacie,{' '}
              <button type="button" className="font-semibold underline" onClick={() => onChange({ startDate: nextMonday() })}>ustaw start na {fmtLong(nextMonday())}</button>.
            </p>
          )}
        </div>
      )}
    </>
  )
}

export function HabitFields({ value, onChange }: FieldsProps) {
  return (
    <>
      <fieldset>
        <legend className="mb-1">Karmienie mlekiem</legend>
        <div className="flex flex-wrap gap-x-5">
          {(Object.keys(FEEDING) as Feeding[]).map((f) => (
            <label key={f} className="flex min-h-11 items-center gap-2">
              <input type="radio" name="karmienie" className="size-5 accent-accent" checked={value.feeding === f} onChange={() => onChange({ feeding: f })} />
              {FEEDING[f]}
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <p className="mb-1">Sposób podania</p>
        <ModeToggle label="Sposób podania" value={value.mode} onChange={(mode) => onChange({ mode })} />
        <p className="mt-1 text-sm text-mute">BLW: dziecko je samo, rękami. W planie możesz to zmienić przy każdym posiłku.</p>
      </div>
      <fieldset>
        <legend className="mb-1">Sprzęt w kuchni</legend>
        <div className="flex flex-wrap gap-x-5">
          {(Object.keys(EQUIPMENT) as Equipment[]).map((e) => (
            <label key={e} className="flex min-h-11 items-center gap-2">
              <input type="checkbox" checked={value.equipment[e]} onChange={(x) => onChange({ equipment: { ...value.equipment, [e]: x.target.checked } })} />
              {EQUIPMENT[e]}
            </label>
          ))}
        </div>
        <p className="text-sm text-mute">Przepisy pokażą przygotowanie tylko dla zaznaczonego sprzętu.</p>
      </fieldset>
    </>
  )
}

const FOOD = PRODUCTS.filter((p) => p.dept !== 'inne' && p.id !== 'olej')

export function AvoidFields({ value, onChange }: FieldsProps) {
  const { avoid } = value
  const set = (ids: string[], on: boolean) => {
    const next = { ...avoid }
    for (const id of ids) if (on) next[id] = true; else delete next[id]
    onChange({ avoid: next })
  }
  const group = (label: string, ids: string[]) => {
    const all = ids.every((id) => avoid[id])
    return <button key={label} type="button" aria-pressed={all} className="btn min-h-10! aria-pressed:border-accent aria-pressed:bg-soft aria-pressed:text-accent" onClick={() => set(ids, !all)}>{label}</button>
  }
  const meat = FOOD.filter((p) => p.dept === 'mieso-ryby')
  const names = FOOD.filter((p) => avoid[p.id]).map((p) => p.name)
  return (
    <div className="space-y-3">
      <p className="rounded-lg bg-new-bg p-3 text-new">
        Nie wykluczaj alergenów na zapas. Opóźnianie ich nie chroni przed alergią. Przy stwierdzonej alergii, silnej egzemie albo diecie bez mięsa ustal plan z pediatrą.
      </p>
      <div className="flex flex-wrap gap-2">
        {group('Bez mięsa', meat.filter((p) => !p.allergen).map((p) => p.id))}
        {(Object.keys(ALLERGENS) as AllergenId[]).map((a) => group(ALLERGENS[a].name, FOOD.filter((p) => p.allergen === a).map((p) => p.id)))}
      </div>
      <details>
        <summary className="btn-text">Wybierz pojedyncze produkty</summary>
        <div className="space-y-3 pt-2">
          {(Object.keys(DEPTS) as Dept[]).filter((d) => FOOD.some((p) => p.dept === d)).map((d) => (
            <fieldset key={d}>
              <legend className="font-semibold">{DEPTS[d]}</legend>
              <div className="grid gap-x-4 sm:grid-cols-2">
                {FOOD.filter((p) => p.dept === d).map((p) => (
                  <label key={p.id} className="flex min-h-11 items-center gap-3">
                    <input type="checkbox" checked={!!avoid[p.id]} onChange={(e) => set([p.id], e.target.checked)} />
                    {p.name}
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
        </div>
      </details>
      <p className="text-sm text-mute">{names.length ? `Wykluczone: ${names.join(', ')}.` : 'Nic nie jest wykluczone.'}</p>
    </div>
  )
}

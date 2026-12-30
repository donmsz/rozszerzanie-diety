import { useState } from 'react'
import { AvoidFields, DateFields, HabitFields } from '../components/ChildFields'
import { adaptPlan } from '../lib/adapt'
import { isDate } from '../lib/date'
import { useAppState } from '../lib/hooks'
import { update } from '../lib/state'

/** Pierwsze uruchomienie: bez tych danych plan nie ma dat. */
export function SetupView() {
  const saved = useAppState().settings
  const [draft, setDraft] = useState({ ...saved, birthDate: '' })
  const props = { value: draft, onChange: (p: Partial<typeof draft>) => setDraft((d) => ({ ...d, ...p })) }
  const ready = isDate(draft.birthDate)

  return (
    <main className="mx-auto max-w-xl px-4 pt-6 pb-12">
      <h1 className="text-2xl font-semibold">Ułóż plan dla swojego dziecka</h1>
      <p className="mt-1 text-mute">Wszystko zmienisz później w Ustawieniach.</p>
      <form
        className="mt-5 space-y-5"
        onSubmit={(e) => {
          e.preventDefault()
          if (!ready) return
          update((s) => {
            s.settings = { ...draft, configured: true }
            s.weeks = adaptPlan(s.weeks, s.settings, s.log).weeks
          })
          location.hash = 'start'
        }}
      >
        <section className="card space-y-4 p-4">
          <h2 className="text-lg font-semibold">Dziecko</h2>
          <DateFields {...props} />
        </section>
        <section className="card space-y-4 p-4">
          <h2 className="text-lg font-semibold">Karmienie i kuchnia</h2>
          <HabitFields {...props} />
        </section>
        <section className="card space-y-3 p-4">
          <h2 className="text-lg font-semibold">Czego dziecko nie dostaje</h2>
          <p>Możesz pominąć. Dania z wybranymi produktami plan zamieni na inne.</p>
          <AvoidFields {...props} />
        </section>
        <button className="btn btn-main w-full" disabled={!ready}>Utwórz plan</button>
        {!ready && <p className="text-sm text-mute">Podaj datę urodzenia, żeby utworzyć plan.</p>}
        <p className="text-sm text-mute">Aplikacja pomaga w organizacji i nie jest poradą medyczną. O starcie i alergenach rozmawiaj z pediatrą.</p>
      </form>
    </main>
  )
}

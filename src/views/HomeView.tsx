import { useMemo } from 'react'
import { DayCard } from '../components/DayCard'
import { ALLERGENS } from '../data/products'
import { READINESS } from '../data/safety'
import { age, diffDays, fmtLong, fmtShort, plural, startWindow } from '../lib/date'
import { milkText } from '../lib/feeding'
import { useAppState, useToday } from '../lib/hooks'
import { dayDate, locateDate, mealTitle, novelties, planStart } from '../lib/plan'
import { update } from '../lib/state'

export function HomeView() {
  const state = useAppState()
  const today = useToday()
  const nov = useMemo(() => novelties(state.weeks), [state.weeks])
  const start = planStart(state.settings)
  const here = locateDate(start, state.weeks.length, today)

  // Najbliższe nowe alergeny, licząc od dziś.
  const upcoming = state.weeks
    .flatMap((w, wi) => w.days.flatMap((d, di) => d.meals.flatMap((m) => {
      const n = nov.get(m.id)
      return n?.allergens.length ? [{ date: dayDate(start, wi, di), title: mealTitle(m), allergens: n.allergens, done: m.done }] : []
    })))
    .filter((x) => x.date >= today && !x.done)
    .slice(0, 3)

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Kiedy zacząć</h1>
      <StartBar birth={state.settings.birthDate} start={start} today={today} />

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <section className="card p-4">
          <h2 className="text-lg font-semibold">Oznaki gotowości</h2>
          <p className="text-mute">Zacznijcie, gdy widzisz wszystkie cztery, po rozmowie z pediatrą.</p>
          <ul className="mt-3 space-y-3">
            {READINESS.map((r) => (
              <li key={r.id}>
                <label className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    className="mt-0.5"
                    checked={!!state.readiness[r.id]}
                    onChange={(e) => update((s) => void (s.readiness[r.id] = e.target.checked))}
                  />
                  <span>
                    <span className="block font-medium">{r.label}</span>
                    <span className="block text-sm text-mute">{r.hint}</span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </section>

        <section className="card p-4">
          <h2 className="text-lg font-semibold">Najbliższe nowe alergeny</h2>
          {upcoming.length ? (
            <ul className="mt-2 divide-y divide-line">
              {upcoming.map((x) => (
                <li key={x.date + x.title} className="flex gap-4 py-2.5">
                  <span className="w-16 shrink-0 whitespace-nowrap text-mute">{fmtShort(x.date)}</span>
                  <span>
                    <span className="block font-medium">{x.allergens.map((a) => ALLERGENS[a].name).join(', ')}</span>
                    <span className="block text-sm text-mute">{x.title}</span>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-mute">W planie nie ma już nowych alergenów. Podawaj sprawdzone regularnie.</p>
          )}
          <a href="#bezpieczenstwo" className="btn-text mt-1">Jak wprowadzać alergeny</a>
        </section>
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Dzisiejsze posiłki</h2>
        {here ? (
          <DayCard key={today} state={state} week={here.week} day={here.day} date={today} isToday nov={nov} />
        ) : (
          <div className="card p-4">
            <p>
              {today < start
                ? `${milkText('Teraz tylko mleko mamy.', state.settings.feeding)} Przygotowania zaczynają się ${fmtLong(dayDate(start, 0, 0))}.`
                : 'Plan startowy się skończył, ale rozszerzanie diety trwa dalej. Dodaj kolejny tydzień w zakładce Plan i zajrzyj do „Co po 16 tygodniach” w zakładce Bezpieczeństwo.'}
            </p>
            <a href="#plan" className="btn mt-3">Zobacz plan</a>
          </div>
        )}
      </section>
    </div>
  )
}

function StartBar({ birth, start, today }: { birth: string; start: string; today: string }) {
  const a = age(birth, today)
  const w = startWindow(birth)
  const left = diffDays(today, start)
  // Oś od urodzenia do 8 miesięcy pokazuje okno w proporcji do wieku.
  const span = 244
  const pct = (d: string) => Math.max(0, Math.min(100, (diffDays(birth, d) / span) * 100))

  return (
    <section className="card p-4 sm:p-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <p>
          <span className="block text-sm text-mute">Wiek dziecka</span>
          <span className="block text-xl font-semibold">
            {a.totalDays < 0 ? 'Jeszcze przed narodzinami' : `${plural(a.months, 'miesiąc', 'miesiące', 'miesięcy')} i ${plural(a.days, 'dzień', 'dni', 'dni')}`}
          </span>
          {a.totalDays >= 0 && <span className="text-sm text-mute">{plural(a.weeks, 'ukończony tydzień', 'ukończone tygodnie', 'ukończonych tygodni')}</span>}
        </p>
        <p>
          <span className="block text-sm text-mute">Start planu</span>
          <span className="block text-xl font-semibold">{fmtLong(start)}</span>
          <span className="text-sm text-mute">
            {left > 0 ? `za ${plural(left, 'dzień', 'dni', 'dni')}` : left === 0 ? 'dzisiaj' : `${plural(-left, 'dzień', 'dni', 'dni')} temu`}
            {', '}<a className="text-accent underline" href="#ustawienia">zmień</a>
          </span>
        </p>
        <p>
          <span className="block text-sm text-mute">Skończone 6 miesięcy</span>
          <span className="block text-xl font-semibold">{fmtLong(w.sixMonths)}</span>
        </p>
      </div>

      <div className="mt-6" aria-hidden>
        <div className="relative h-3 rounded-full bg-soft">
          <div className="absolute inset-y-0 rounded-full bg-accent/45" style={{ left: `${pct(w.from)}%`, right: `${100 - pct(w.to)}%` }} />
          <div className="absolute -inset-y-1 w-1 -translate-x-1/2 rounded bg-ink" style={{ left: `${pct(today)}%` }} />
          <div className="absolute top-1/2 size-4 -translate-1/2 rounded-full border-2 border-card bg-accent" style={{ left: `${pct(start)}%` }} />
        </div>
        <div className="mt-2 flex flex-wrap gap-x-5 text-sm text-mute">
          <span><i className="mr-1.5 inline-block h-3 w-1 rounded bg-ink align-[-1px]" />dziś</span>
          <span><i className="mr-1.5 inline-block h-2.5 w-5 rounded-full bg-accent/45" />okno startu</span>
          <span><i className="mr-1.5 inline-block size-3 rounded-full bg-accent align-[-1px]" />start planu</span>
        </div>
      </div>

      <p className="mt-4">
        Zalecane okno na pierwsze posiłki: od {fmtLong(w.from)} do {fmtLong(w.to)} (po 17., a przed końcem 26. tygodnia życia).{' '}
        <strong>O starcie decydują oznaki gotowości dziecka i rozmowa z pediatrą, nie sam kalendarz.</strong>
      </p>
      {(start < w.from || start > w.to) && (
        <p className="mt-3 rounded-lg bg-bad-bg p-3 text-bad">
          {start < w.from
            ? 'Start planu wypada przed ukończeniem 17. tygodnia życia. To za wcześnie na posiłki stałe.'
            : 'Start planu wypada po 26. tygodniu życia. Omów z pediatrą, czy nie zacząć wcześniej.'}
        </p>
      )}
    </section>
  )
}

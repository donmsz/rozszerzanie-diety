import { ReactionForm, VERDICTS } from '../components/ReactionForm'
import { ALLERGENS, productById } from '../data/products'
import { fmtLong, fmtShort, plural } from '../lib/date'
import { useAppState } from '../lib/hooks'
import { update } from '../lib/state'
import type { AllergenId } from '../types'

export function ReactionsView() {
  const { log } = useAppState()
  const sorted = [...log].reverse().sort((a, b) => b.date.localeCompare(a.date))

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Reakcje i alergeny</h1>
      <section className="card p-4">
        <h2 className="mb-3 text-lg font-semibold">Nowy wpis</h2>
        <ReactionForm />
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold">Alergeny</h2>
        <ul className="card divide-y divide-line">
          {(Object.keys(ALLERGENS) as AllergenId[]).map((a) => {
            const entries = sorted.filter((e) => productById.get(e.productId ?? '')?.allergen === a)
            const bad = entries.some((e) => e.verdict !== 'ok' && !e.resolved)
            return (
              <li key={a} className="px-4 py-3">
                <p className="flex flex-wrap items-center gap-x-3">
                  <span className="mr-auto font-medium">{ALLERGENS[a].name}</span>
                  {bad ? (
                    <span className="tag tag-bad">Reakcja, skonsultuj</span>
                  ) : entries.length ? (
                    <span className="text-sm text-accent">{plural(entries.length, 'wpis', 'wpisy', 'wpisów')}, ostatnio {fmtShort(entries[0]!.date)}</span>
                  ) : (
                    <span className="text-sm text-mute">Brak wpisów</span>
                  )}
                </p>
                <p className="text-sm text-mute">{ALLERGENS[a].how}</p>
              </li>
            )
          })}
        </ul>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold">Historia</h2>
        {sorted.length ? (
          <ul className="card divide-y divide-line">
            {sorted.map((e) => (
              <li key={e.id} className="px-4 py-3">
                <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="font-medium">{e.label}</span>
                  <span className={`tag ${e.verdict === 'ok' || e.resolved ? '' : 'tag-bad'}`}>{VERDICTS[e.verdict]}</span>
                  <span className="text-sm text-mute">{fmtLong(e.date)}, {e.form === 'blw' ? 'BLW' : 'łyżeczka'}</span>
                </p>
                {e.note && <p>{e.note}</p>}
                <div className="flex flex-wrap items-center gap-x-5">
                  {e.verdict !== 'ok' && (
                    <label className="flex min-h-11 items-center gap-2">
                      <input
                        type="checkbox"
                        checked={e.resolved}
                        onChange={(ev) => update((s) => s.log.forEach((x) => { if (x.id === e.id) x.resolved = ev.target.checked }))}
                      />
                      Wyjaśnione z lekarzem
                    </label>
                  )}
                  <button
                    className="btn-text"
                    aria-label={`Usuń wpis: ${e.label}, ${fmtLong(e.date)}`}
                    onClick={() => confirm(`Usunąć wpis: ${e.label}, ${fmtLong(e.date)}?`) && update((s) => void (s.log = s.log.filter((x) => x.id !== e.id)))}
                  >
                    Usuń
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-mute">Zapisuj też udane próby. Dzięki temu widać, które alergeny są już sprawdzone.</p>
        )}
      </section>
    </div>
  )
}

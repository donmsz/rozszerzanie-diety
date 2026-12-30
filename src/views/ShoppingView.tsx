import { Copy, Plus, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { DEPTS } from '../data/products'
import { useAppState, useToday } from '../lib/hooks'
import { locateDate, openReactions, planStart } from '../lib/plan'
import { buildList, listAsText } from '../lib/shopping'
import { uid, update } from '../lib/state'
import type { Dept } from '../types'

/** navigator.clipboard działa tylko po HTTPS; w sieci domowej po HTTP potrzebny jest stary sposób. */
async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const t = document.createElement('textarea')
    t.value = text
    t.style.position = 'fixed'
    t.style.opacity = '0'
    document.body.append(t)
    t.select()
    const ok = document.execCommand('copy')
    t.remove()
    return ok
  }
}

export function ShoppingView() {
  const state = useAppState()
  const today = useToday()
  const last = state.weeks.length - 1
  const current = locateDate(planStart(state.settings), state.weeks.length, today)?.week
  const [range, setRange] = useState(() => ({ from: current ?? 1, to: current ?? 1 }))
  const [message, setMessage] = useState('')
  const [name, setName] = useState('')
  const [dept, setDept] = useState<Dept>('inne')
  const from = Math.min(range.from, last)
  const to = Math.min(Math.max(range.to, from), last)

  const { lines, cleared } = buildList(state, from, to)
  const bought = lines.filter((l) => l.bought)
  const heading = from === to ? `Zakupy, tydzień ${from}` : `Zakupy, tygodnie ${from}–${to}`
  const options = state.weeks.map((w, i) => <option key={w.id} value={i}>{i}: {w.title}</option>)

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Zakupy</h1>
      <div className="grid grid-cols-2 gap-2 sm:max-w-lg">
        <label>
          Od tygodnia
          <select className="field mt-1" value={from} onChange={(e) => { const v = Number(e.target.value); setRange({ from: v, to: Math.max(v, to) }) }}>{options}</select>
        </label>
        <label>
          Do tygodnia
          <select className="field mt-1" value={to} onChange={(e) => { const v = Number(e.target.value); setRange({ from: Math.min(from, v), to: v }) }}>{options}</select>
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          className="btn btn-main"
          disabled={lines.length === bought.length}
          onClick={async () => setMessage((await copyText(listAsText(lines, heading))) ? 'Lista skopiowana' : 'Nie udało się skopiować listy')}
        >
          <Copy size={18} aria-hidden /> Kopiuj listę
        </button>
        <button
          className="btn"
          disabled={!bought.length}
          onClick={() => {
            update((s) => bought.forEach((l) => l.keys.forEach((k) => (s.shopping[k] = 'cleared'))))
            setMessage('')
          }}
        >
          Wyczyść kupione
        </button>
        {cleared.length > 0 && (
          <button className="btn-text px-2" onClick={() => update((s) => cleared.forEach((k) => delete s.shopping[k]))}>
            <RotateCcw size={16} aria-hidden /> Przywróć wyczyszczone
          </button>
        )}
        <span role="status" className="text-accent">{message}</span>
      </div>

      <p className="text-mute">Kupione {bought.length} z {lines.length}. Ilości wynikają z porcji dziecka, asortyment sklepu się zmienia.</p>

      <div className="grid items-start gap-4 lg:grid-cols-2">
        {(Object.keys(DEPTS) as Dept[]).map((d) => {
          const rows = lines.filter((l) => l.dept === d)
          return rows.length > 0 && (
            <section key={d} className="card">
              <h2 className="border-b border-line px-4 py-3 font-semibold">{DEPTS[d]}</h2>
              <ul className="divide-y divide-line">
                {rows.map((l) => (
                  <li key={l.key} className="flex items-start">
                    <label className="flex min-h-13 flex-1 items-start gap-3 px-4 py-3">
                      <input
                        type="checkbox"
                        checked={l.bought}
                        onChange={(e) => update((s) => l.keys.forEach((k) => {
                          if (e.target.checked) s.shopping[k] = 'bought'
                          else delete s.shopping[k]
                        }))}
                      />
                      <span className="min-w-0 flex-1">
                        <span className={`block ${l.bought ? 'text-mute line-through' : 'font-medium'}`}>{l.name}</span>
                        {l.qty && <span className="block text-sm text-mute">{l.qty}</span>}
                        {!l.bought && l.season === 'mrozone' && <span className="tag mt-1">Kup mrożone, poza sezonem na świeże</span>}
                        {!l.bought && l.season === 'poza' && <span className="tag tag-bad mt-1">Poza sezonem, zamień przepis</span>}
                        {!l.bought && l.season === 'sezon' && <span className="tag tag-iron mt-1">W sezonie</span>}
                        {!l.bought && l.product?.staple && <span className="block text-sm text-mute">Starcza na długo, sprawdź najpierw w szafce.</span>}
                        {!l.bought && l.product?.hint && <span className="block text-sm text-mute">{l.product.hint}</span>}
                        {l.product && openReactions(state.log, l.product).length > 0 && <span className="tag tag-bad mt-1">Zapisana reakcja</span>}
                      </span>
                    </label>
                    {l.key.startsWith('custom:') && (
                      <button
                        className="btn-text px-4 py-2"
                        aria-label={`Usuń z listy: ${l.name}`}
                        onClick={() => update((s) => {
                          s.customItems = s.customItems.filter((c) => `custom:${c.id}` !== l.key)
                          delete s.shopping[l.key]
                        })}
                      >
                        Usuń
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>
      {!lines.length && <p className="card p-4">Lista jest pusta. Wybierz inny tydzień albo dodaj coś od siebie.</p>}

      <form
        className="grid gap-2 sm:grid-cols-[1fr_12rem_auto]"
        onSubmit={(e) => {
          e.preventDefault()
          if (!name.trim()) return
          update((s) => void s.customItems.push({ id: uid(), name: name.trim(), dept }))
          setName('')
        }}
      >
        <input className="field" aria-label="Własny produkt" placeholder="Dopisz produkt" maxLength={80} value={name} onChange={(e) => setName(e.target.value)} />
        <select className="field" aria-label="Dział" value={dept} onChange={(e) => setDept(e.target.value as Dept)}>
          {Object.entries(DEPTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <button className="btn"><Plus size={18} aria-hidden /> Dodaj</button>
      </form>
    </div>
  )
}

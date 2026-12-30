import { useState } from 'react'
import { PRODUCTS, productById } from '../data/products'
import { useToday } from '../lib/hooks'
import { uid, update } from '../lib/state'
import type { Product, ServingForm, Verdict } from '../types'

export const VERDICTS: Record<Verdict, string> = { ok: 'OK', wysypka: 'Wysypka', brzuszek: 'Brzuszek', inne: 'Inna reakcja' }
const FOODS = PRODUCTS.filter((p) => !p.base).sort((a, b) => a.name.localeCompare(b.name, 'pl'))

export function ReactionForm(props: { suggested?: Product[]; first?: string; date?: string; form?: ServingForm; onSaved?: () => void }) {
  const { suggested = [], onSaved } = props
  const today = useToday()
  // Reakcji nie zapisuje się na przyszłość, nawet gdy posiłek jest z późniejszego dnia planu.
  const [date, setDate] = useState(props.date && props.date < today ? props.date : today)
  const [productId, setProductId] = useState(props.first ?? suggested[0]?.id ?? '')
  const [custom, setCustom] = useState('')
  const [form, setForm] = useState<ServingForm>(props.form ?? 'spoon')
  const [verdict, setVerdict] = useState<Verdict>('ok')
  const [note, setNote] = useState('')
  const [saved, setSaved] = useState(false)
  const other = productId === 'inny'
  const rest = FOODS.filter((p) => !suggested.includes(p))

  return (
    <form
      className="grid gap-3 sm:grid-cols-2"
      onChange={() => setSaved(false)}
      onSubmit={(e) => {
        e.preventDefault()
        const label = other ? custom.trim() : productById.get(productId)?.name
        if (!label) return
        update((s) => {
          s.log.push({ id: uid(), date, productId: other ? undefined : productId, label, form, verdict, note: note.trim(), resolved: false })
        })
        setNote('')
        setVerdict('ok')
        setSaved(true)
        onSaved?.()
      }}
    >
      <label className="block">
        Składnik
        <select className="field mt-1" required value={productId} onChange={(e) => setProductId(e.target.value)}>
          <option value="" disabled>Wybierz</option>
          {suggested.length > 0 && (
            <optgroup label="Z tego posiłku">
              {suggested.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </optgroup>
          )}
          <optgroup label="Wszystkie">
            {rest.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </optgroup>
          <option value="inny">Inny składnik…</option>
        </select>
      </label>
      <label className="block">
        Data
        <input className="field mt-1" type="date" required max={today} value={date} onChange={(e) => setDate(e.target.value)} />
      </label>
      {other && (
        <label className="block sm:col-span-2">
          Nazwa składnika
          <input className="field mt-1" required maxLength={80} value={custom} onChange={(e) => setCustom(e.target.value)} />
        </label>
      )}
      <label className="block">
        Forma
        <select className="field mt-1" value={form} onChange={(e) => setForm(e.target.value as ServingForm)}>
          <option value="blw">BLW</option>
          <option value="spoon">Łyżeczka</option>
        </select>
      </label>
      <label className="block">
        Reakcja
        <select className="field mt-1" value={verdict} onChange={(e) => setVerdict(e.target.value as Verdict)}>
          {(Object.keys(VERDICTS) as Verdict[]).map((v) => <option key={v} value={v}>{VERDICTS[v]}</option>)}
        </select>
      </label>
      {verdict !== 'ok' && (
        <p role="alert" className="rounded-lg bg-bad-bg p-3 text-bad sm:col-span-2">
          Nie podawaj na razie tego składnika i skontaktuj się z pediatrą. Przy trudności z oddychaniem, obrzęku twarzy lub
          wiotczeniu dziecka dzwoń pod 112.
        </p>
      )}
      <label className="block sm:col-span-2">
        Uwagi
        <input className="field mt-1" maxLength={500} placeholder="Ile zjadło, po jakim czasie pojawił się objaw" value={note} onChange={(e) => setNote(e.target.value)} />
      </label>
      <div className="flex items-center gap-3 sm:col-span-2">
        <button className="btn btn-main">Zapisz reakcję</button>
        <span role="status" className="text-accent">{saved && 'Zapisano'}</span>
      </div>
    </form>
  )
}

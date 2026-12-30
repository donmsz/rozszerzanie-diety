import { Download, Upload } from 'lucide-react'
import { useRef, useState } from 'react'
import { AvoidFields, DateFields, HabitFields } from '../components/ChildFields'
import { initialState } from '../data/plan'
import { adaptPlan, countAvoided } from '../lib/adapt'
import { today } from '../lib/date'
import { useAppState } from '../lib/hooks'
import { useSync } from '../lib/sync'
import { getState, parseState, setState, update } from '../lib/state'

function download() {
  const url = URL.createObjectURL(new Blob([JSON.stringify(getState(), null, 2)], { type: 'application/json' }))
  const a = document.createElement('a')
  a.href = url
  a.download = `rozszerzanie-diety-${today()}.json`
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function SettingsView() {
  const { settings, weeks } = useAppState()
  const sync = useSync()
  const file = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState<{ text: string; bad?: boolean } | null>(null)

  const [swapped, setSwapped] = useState('')
  const fields = { value: settings, onChange: (p: Partial<typeof settings>) => update((s) => void Object.assign(s.settings, p)) }
  const toSwap = countAvoided(weeks, settings.avoid)
  const swap = () => {
    const { settings: now, weeks: plan, log } = getState()
    const r = adaptPlan(plan, now, log)
    update((s) => void (s.weeks = r.weeks))
    setSwapped(`Zamienione dania: ${r.changed}.${r.left ? ` Bez zamiennika: ${r.left}, zmień je w planie.` : ''}`)
  }

  const importFile = async (f: File) => {
    try {
      let json: unknown
      try {
        json = JSON.parse(await f.text())
      } catch {
        throw new Error('Ten plik nie jest poprawnym plikiem JSON.')
      }
      const next = parseState(json)
      if (!confirm('Zastąpić obecny plan danymi z pliku, na wszystkich urządzeniach?')) return
      setState(next)
      setMessage({ text: 'Kopia wczytana' })
    } catch (e) {
      setMessage({ text: e instanceof Error ? e.message : 'Nie udało się wczytać pliku.', bad: true })
    }
  }

  return (
    <div className="max-w-xl space-y-6">
      <h1 className="text-2xl font-semibold">Ustawienia</h1>

      <section className="card space-y-4 p-4">
        <h2 className="text-lg font-semibold">Dziecko</h2>
        <DateFields {...fields} />
      </section>

      <section className="card space-y-4 p-4">
        <h2 className="text-lg font-semibold">Karmienie i kuchnia</h2>
        <HabitFields {...fields} />
      </section>

      <section className="card space-y-3 p-4">
        <h2 className="text-lg font-semibold">Czego dziecko nie dostaje</h2>
        <AvoidFields {...fields} />
        {toSwap > 0 && (
          <button className="btn btn-main" onClick={swap}>Zamień dania w planie ({toSwap})</button>
        )}
        <p role="status" className="text-accent">{swapped}</p>
        <p className="text-sm text-mute">Gdy znów pozwolisz na produkt, zamienione dania zostają. Pierwotny układ wraca po użyciu „Przywróć plan startowy”.</p>
      </section>

      <section className="card space-y-3 p-4">
        <h2 className="text-lg font-semibold">Zapis i kopia</h2>
        <p>Plan, zakupy i reakcje są na domowym serwerze, wspólne dla wszystkich urządzeń. Bez sieci zmiany czekają na urządzeniu.</p>
        <p className="font-semibold">{{ connecting: 'Łączę z serwerem', saved: 'Wszystko zapisane na serwerze', offline: 'Brak połączenia z serwerem', login: 'Zaloguj się ponownie', error: 'Serwer nie przyjął danych' }[sync]}</p>
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-main" onClick={download}><Download size={18} aria-hidden /> Pobierz kopię</button>
          <button className="btn" onClick={() => file.current?.click()}><Upload size={18} aria-hidden /> Wczytaj kopię</button>
          <input
            ref={file} type="file" accept="application/json,.json" hidden
            onChange={(e) => {
              const f = e.target.files?.[0]
              e.target.value = ''
              if (f) void importFile(f)
            }}
          />
        </div>
        <p role="status" className={message?.bad ? 'text-bad' : 'text-accent'}>{message?.text}</p>
      </section>

      <section className="card space-y-3 p-4">
        <h2 className="text-lg font-semibold">Zacznij od nowa</h2>
        <p>Przywraca plan startowy i usuwa odhaczenia, notatki oraz reakcje, na wszystkich urządzeniach. Ustawienia dziecka zostają.</p>
        <button
          className="btn text-bad"
          onClick={() => {
            if (!confirm('Usunąć wszystkie dane i przywrócić plan startowy?')) return
            const s = initialState()
            s.settings = settings
            s.weeks = adaptPlan(s.weeks, settings).weeks
            setState(s)
            setMessage(null)
          }}
        >
          Przywróć plan startowy
        </button>
      </section>
      <p className="text-sm text-mute">Aplikacja pomaga w organizacji i nie jest poradą medyczną.</p>
    </div>
  )
}

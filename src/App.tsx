import { BookOpen, CalendarDays, House, NotebookPen, Settings, ShieldCheck, ShoppingBasket } from 'lucide-react'
import { useEffect } from 'react'
import { useAppState, useHash, useSaveFailed } from './lib/hooks'
import { useSync } from './lib/sync'
import { HomeView } from './views/HomeView'
import { PlanView } from './views/PlanView'
import { ReactionsView } from './views/ReactionsView'
import { RecipesView } from './views/RecipesView'
import { SafetyView } from './views/SafetyView'
import { SettingsView } from './views/SettingsView'
import { SetupView } from './views/SetupView'
import { ShoppingView } from './views/ShoppingView'

const VIEWS = [
  { id: 'start', label: 'Start', icon: House, view: HomeView },
  { id: 'plan', label: 'Plan', icon: CalendarDays, view: PlanView },
  { id: 'przepisy', label: 'Przepisy', icon: BookOpen, view: RecipesView },
  { id: 'zakupy', label: 'Zakupy', icon: ShoppingBasket, view: ShoppingView },
  { id: 'reakcje', label: 'Reakcje', icon: NotebookPen, view: ReactionsView },
  { id: 'bezpieczenstwo', label: 'Bezpieczeństwo', icon: ShieldCheck, view: SafetyView, side: true },
  { id: 'ustawienia', label: 'Ustawienia', icon: Settings, view: SettingsView, side: true },
]

export function App() {
  const hash = useHash().split('/')[0]
  const saveFailed = useSaveFailed()
  const sync = useSync()
  const { configured } = useAppState().settings
  const current = VIEWS.find((v) => v.id === hash) ?? VIEWS[0]!
  const View = current.view

  useEffect(() => {
    window.scrollTo(0, 0)
    document.title = `${current.label} – Rozszerzanie diety`
  }, [current])

  const link = (v: (typeof VIEWS)[number]) => ({
    href: `#${v.id}`,
    'aria-current': v === current ? ('page' as const) : undefined,
  })

  // Dopóki serwer nie odpowie, plan może już na nim być.
  if (!configured && sync === 'connecting') return <p role="status" className="p-6 text-mute">Łączę z serwerem…</p>
  if (!configured && sync !== 'login') return <SetupView />

  return (
    <div className="mx-auto max-w-6xl md:grid md:grid-cols-[13rem_minmax(0,1fr)]">
      <header className="flex items-center justify-between gap-2 px-4 pt-3 md:hidden">
        <span className="font-semibold">Rozszerzanie diety</span>
        <span className="flex">
          {VIEWS.filter((v) => v.side).map((v) => (
            <a key={v.id} {...link(v)} aria-label={v.label} className="grid size-11 place-items-center rounded-lg text-mute aria-[current]:text-accent">
              <v.icon size={22} aria-hidden />
            </a>
          ))}
        </span>
      </header>

      <nav aria-label="Główne" className="sticky top-0 hidden h-dvh flex-col gap-1 p-4 pt-8 md:flex">
        <span className="mb-4 px-3 text-lg leading-tight font-semibold">Rozszerzanie diety</span>
        {VIEWS.map((v) => (
          <a key={v.id} {...link(v)} className={`flex min-h-11 items-center gap-2.5 rounded-lg px-3 text-mute hover:text-ink aria-[current]:bg-soft aria-[current]:font-semibold aria-[current]:text-accent ${v.id === 'bezpieczenstwo' ? 'mt-4' : ''}`}>
            <v.icon size={20} className="shrink-0" aria-hidden />
            {v.label}
          </a>
        ))}
      </nav>

      <main className="min-w-0 px-4 pt-3 pb-28 md:px-6 md:pt-8 md:pb-12">
        {saveFailed && (
          <p role="alert" className="mb-4 rounded-lg bg-bad-bg p-3 text-bad">
            Przeglądarka nie pozwala zapisać zmian. Pobierz kopię w Ustawieniach, zanim zamkniesz kartę.
          </p>
        )}
        <div role="status">
          {(sync === 'offline' || sync === 'error' || sync === 'login') && (
            <p className="mb-4 rounded-lg bg-new-bg p-3 text-new">
              {sync === 'offline' && 'Brak połączenia z serwerem. Zmiany zostają na tym urządzeniu i wyślą się same.'}
              {sync === 'error' && 'Serwer nie przyjął danych. Zmiany są na tym urządzeniu; odśwież stronę, a jeśli to nie pomoże, pobierz kopię.'}
              {sync === 'login' && <>Sesja wygasła. Zmiany zostają na tym urządzeniu do ponownego zalogowania. <button className="font-semibold underline" onClick={() => location.reload()}>Zaloguj ponownie</button></>}
            </p>
          )}
        </div>
        <View />
      </main>

      <nav aria-label="Główne" className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-5 border-t border-line bg-card pb-[env(safe-area-inset-bottom)] md:hidden">
        {VIEWS.filter((v) => !v.side).map((v) => (
          <a key={v.id} {...link(v)} className="flex min-h-15 flex-col items-center justify-center gap-0.5 text-xs text-mute aria-[current]:font-semibold aria-[current]:text-accent">
            <v.icon size={22} aria-hidden />
            {v.label}
          </a>
        ))}
      </nav>
    </div>
  )
}

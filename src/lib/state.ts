import { DEPTS, productById } from '../data/products'
import { initialState, LEGACY_PLAN, LEGACY_PLAN_V2, seedWeeks, SLOT_ORDER, SLOTS } from '../data/plan'
import { EQUIPMENT, recipeById } from '../data/recipes'
import type { AppState, CustomItem, Day, Equipment, Ingredient, LogEntry, Meal, Mode, Week } from '../types'
import { isDate } from './date'

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8)

type Obj = Record<string, unknown>
const obj = (v: unknown, what: string): Obj => {
  if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Error(`Nieprawidłowe dane: ${what}.`)
  return v as Obj
}
const arr = (v: unknown, what: string): unknown[] => {
  if (!Array.isArray(v)) throw new Error(`Nieprawidłowe dane: ${what}.`)
  return v
}
const str = (v: unknown, fallback = '') => (typeof v === 'string' ? v : fallback)
const id = (v: unknown) => str(v) || uid()
const has = <T extends object>(o: T, k: unknown): k is keyof T => typeof k === 'string' && Object.hasOwn(o, k)
const mode = (v: unknown): Mode | undefined => (v === 'blw' || v === 'spoon' || v === 'both' ? v : undefined)

function parseMeal(v: unknown): Meal {
  const m = obj(v, 'posiłek')
  const recipeId = recipeById.has(str(m.recipeId)) ? str(m.recipeId) : undefined
  const items = Array.isArray(m.items)
    ? m.items.flatMap((x): Ingredient[] => {
        const o = obj(x, 'składnik')
        return productById.has(str(o.productId)) && typeof o.amount === 'number' && o.amount > 0
          ? [{ productId: str(o.productId), amount: o.amount }]
          : []
      })
    : undefined
  return {
    id: id(m.id),
    slot: has(SLOTS, m.slot) ? m.slot : 'obiad',
    recipeId,
    title: str(m.title) || (recipeId ? undefined : 'Posiłek'),
    hint: str(m.hint) || undefined,
    note: str(m.note),
    mode: mode(m.mode),
    done: m.done === true,
    items,
  }
}

function parseWeek(v: unknown): Week {
  const w = obj(v, 'tydzień')
  const days = arr(w.days, 'dni tygodnia')
  if (days.length !== 7) throw new Error('Nieprawidłowe dane: tydzień musi mieć 7 dni.')
  return {
    id: id(w.id),
    title: str(w.title, 'Tydzień'),
    goal: str(w.goal),
    days: days.map((d): Day => {
      const o = obj(d, 'dzień')
      return { meals: arr(o.meals, 'posiłki').map(parseMeal), note: str(o.note) }
    }),
  }
}

/**
 * Przenosi zapisany plan na nowy plan startowy. Podmienia posiłki, których nikt nie ruszał, i dokłada nowe pory,
 * a zostawia odhaczone, zamienione i własne, razem z notatkami. Usunięte pozostają usunięte.
 * `legacy` to przepisy z wersji, z której przenosimy.
 */
function migrateWeeks(weeks: Week[], legacy: Record<string, string[]>): Week[] {
  const seed = new Map(seedWeeks().map((w) => [w.id, w]))
  return weeks.map((w) => {
    const fresh = seed.get(w.id)
    if (!fresh)
      return {
        ...w,
        days: w.days.map((d) => ({
          ...d,
          meals: d.meals.map((m) => (m.slot === 'mm' && m.title === 'Mleko modyfikowane' ? { ...m, title: 'Karmienie piersią' } : m)),
        })),
      }
    const n = Number(w.id.slice(1))
    const days = w.days.map((old, d): Day => {
      const next = fresh.days[d]!.meals
      const kept = next.flatMap((m): Meal[] => {
        const o = old.meals.find((x) => x.id === m.id)
        const before = legacy[m.slot]?.[n - 1]?.split(' ')[d]
        // Bez wpisu w starym planie to nowa pora posiłku; z wpisem użytkownik ją usunął.
        if (!o) return m.recipeId && !before ? [m] : []
        if (!m.recipeId) return [{ ...m, done: o.done, note: o.note }]
        return o.done || o.recipeId !== before ? [o] : [{ ...m, note: o.note, mode: o.mode }]
      })
      const own = old.meals.filter((o) => !next.some((m) => m.id === o.id))
      const meals = [...kept, ...own].sort((a, b) => SLOT_ORDER.indexOf(a.slot) - SLOT_ORDER.indexOf(b.slot))
      return { note: old.note, meals }
    })
    return { ...fresh, days }
  })
}

/** Dokłada tygodnie planu startowego, których w starszej wersji nie było, przed tygodniami własnymi, i odświeża opisy. */
function extendWeeks(weeks: Week[]): Week[] {
  const seed = seedWeeks()
  const known = weeks.map((w) => {
    const s = seed.find((x) => x.id === w.id)
    return s ? { ...w, title: s.title, goal: s.goal } : w
  })
  const added = seed.slice(9).filter((s) => !weeks.some((w) => w.id === s.id))
  const at = known.findLastIndex((w) => seed.some((s) => s.id === w.id)) + 1
  return [...known.slice(0, at), ...added, ...known.slice(at)]
}

/** Sprawdza dane z importu lub localStorage. Rzuca błąd z opisem po polsku. */
export function parseState(v: unknown): AppState {
  const s = obj(v, 'plik nie zawiera kopii planu')
  if (s.version !== 1 && s.version !== 2 && s.version !== 3 && s.version !== 4) throw new Error('To nie jest kopia z tej aplikacji albo ma nieobsługiwaną wersję.')
  const set = obj(s.settings, 'ustawienia')
  const equipment = obj(set.equipment ?? {}, 'sprzęt')
  if (!isDate(set.birthDate)) throw new Error('Nieprawidłowe dane: data urodzenia.')
  const parsed = arr(s.weeks, 'tygodnie').map(parseWeek)
  const current = s.version === 3 || s.version === 4 ? parsed : migrateWeeks(parsed, s.version === 1 ? LEGACY_PLAN : LEGACY_PLAN_V2)
  const weeks = s.version === 4 || !current.length ? current : extendWeeks(current)
  if (!weeks.length) throw new Error('Nieprawidłowe dane: brak tygodni.')
  return {
    version: 4,
    settings: {
      birthDate: set.birthDate,
      startDate: isDate(set.startDate) ? set.startDate : null,
      mode: mode(set.mode) ?? 'both',
      // Dane sprzed ekranu startowego są już skonfigurowane.
      configured: set.configured !== false,
      feeding: set.feeding === 'formula' || set.feeding === 'mixed' ? set.feeding : 'breast',
      equipment: Object.fromEntries(Object.keys(EQUIPMENT).map((k) => [k, equipment[k] !== false])) as Record<Equipment, boolean>,
      avoid: Object.fromEntries(Object.entries(obj(set.avoid ?? {}, 'wykluczone produkty')).flatMap(([k, x]) => (x === true && productById.has(k) ? [[k, true as const]] : []))),
    },
    readiness: Object.fromEntries(Object.entries(obj(s.readiness ?? {}, 'gotowość')).map(([k, x]) => [k, x === true])),
    weeks,
    log: arr(s.log ?? [], 'reakcje').map((x): LogEntry => {
      const e = obj(x, 'reakcja')
      if (!isDate(e.date)) throw new Error('Nieprawidłowe dane: data reakcji.')
      const productId = productById.has(str(e.productId)) ? str(e.productId) : undefined
      return {
        id: id(e.id),
        date: e.date,
        productId,
        label: str(e.label) || productById.get(productId ?? '')?.name || 'Składnik',
        form: e.form === 'blw' ? 'blw' : 'spoon',
        verdict: e.verdict === 'ok' || e.verdict === 'wysypka' || e.verdict === 'brzuszek' ? e.verdict : 'inne',
        note: str(e.note),
        resolved: e.resolved === true,
      }
    }),
    customItems: arr(s.customItems ?? [], 'własne zakupy').map((x): CustomItem => {
      const c = obj(x, 'własny produkt')
      return { id: id(c.id), name: str(c.name, 'Produkt'), dept: has(DEPTS, c.dept) ? c.dept : 'inne' }
    }),
    shopping: Object.fromEntries(
      Object.entries(obj(s.shopping ?? {}, 'zakupy')).filter(
        (e): e is [string, 'bought' | 'cleared'] => e[1] === 'bought' || e[1] === 'cleared',
      ),
    ),
  }
}

const KEY = 'rozszerzanie-diety'

function load(): AppState {
  let raw: string | null = null
  try {
    raw = localStorage.getItem(KEY)
    if (raw) {
      const json = JSON.parse(raw)
      const next = parseState(json)
      if (json.version !== next.version) localStorage.setItem(`${KEY}-v${json.version}`, raw)
      return next
    }
  } catch {
    // Nie nadpisuj po cichu danych, których nie da się odczytać.
    try {
      if (raw) localStorage.setItem(`${KEY}-uszkodzone`, raw)
    } catch { /* brak miejsca lub zablokowany zapis */ }
  }
  return initialState()
}

let state: AppState | undefined
let saveFailed = false
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

export const getState = () => (state ??= load())
export const getSaveFailed = () => saveFailed

export function setState(next: AppState) {
  state = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
    saveFailed = false
  } catch {
    saveFailed = true
  }
  emit()
}

/** Zmienia kopię stanu, więc komponenty dostają nowe referencje. */
export function update(change: (draft: AppState) => void) {
  const draft = structuredClone(getState())
  change(draft)
  setState(draft)
}

export function subscribe(l: () => void) {
  listeners.add(l)
  return () => void listeners.delete(l)
}

if (typeof window !== 'undefined')
  window.addEventListener('storage', (e) => {
    if (e.key !== KEY && e.key !== null) return
    state = load()
    emit()
  })

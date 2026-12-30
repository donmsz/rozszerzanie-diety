import { DEPTS, productById } from '../data/products'
import { recipeById } from '../data/recipes'
import type { AppState, Dept, Product, Week } from '../types'
import { dayDate, planStart } from './plan'
import { seasonStatus, type SeasonStatus } from './season'

export interface ShopLine {
  key: string
  /** Klucze w state.shopping; dla zakresu tygodni po jednym na tydzień. */
  keys: string[]
  name: string
  dept: Dept
  qty: string
  bought: boolean
  product?: Product
  /** Najgorszy status sezonu w dniach, w których produkt jest jedzony. */
  season?: SeasonStatus
}

export function weekNeeds(week: Week): Map<string, number> {
  const need = new Map<string, number>()
  const add = (id: string, n: number) => need.set(id, (need.get(id) ?? 0) + n)
  for (const d of week.days)
    for (const m of d.meals) {
      const r = recipeById.get(m.recipeId ?? '')
      r?.ingredients.forEach((x) => add(x.productId, x.amount / r.portions))
      m.items?.forEach((x) => add(x.productId, x.amount))
    }
  return need
}

export function formatQty(p: Product, amount: number): string {
  if (p.unit === 'szt.') {
    const n = Math.ceil(amount - 1e-9)
    return p.pack ? `${n} szt. (${Math.ceil(n / p.pack)} opak. po ${p.pack})` : `${n} szt.`
  }
  const step = amount < 50 ? 5 : 50
  const n = Math.ceil(amount / step - 1e-9) * step
  const total = n >= 1000 ? `${(n / 1000).toLocaleString('pl-PL')} ${p.unit === 'g' ? 'kg' : 'l'}` : `${n} ${p.unit}`
  return p.pack ? `ok. ${total} (${Math.ceil(amount / p.pack)} opak.)` : `ok. ${total}`
}

/** Sprawdza sezon na dzień jedzenia, nie na dzień zakupów. */
function weekSeason(state: AppState, weekId: string, p: Product): SeasonStatus | undefined {
  const w = state.weeks.findIndex((x) => x.id === weekId)
  const all = (state.weeks[w]?.days ?? []).flatMap((d, n) =>
    d.meals.some((m) => recipeById.get(m.recipeId ?? '')?.ingredients.some((x) => x.productId === p.id))
      ? [seasonStatus(p, dayDate(planStart(state.settings), w, n))]
      : [],
  )
  return (['poza', 'mrozone', 'sezon'] as const).find((s) => all.includes(s))
}

export function buildList(state: AppState, from: number, to: number): { lines: ShopLine[]; cleared: string[] } {
  const total = new Map<string, { open: number; all: number; keys: string[] }>()
  const cleared: string[] = []
  for (const week of state.weeks.slice(from, to + 1))
    for (const [id, amount] of weekNeeds(week)) {
      if (productById.get(id)?.atHome) continue
      const key = `${week.id}:${id}`
      const status = state.shopping[key]
      if (status === 'cleared') {
        cleared.push(key)
        continue
      }
      const t = total.get(id) ?? { open: 0, all: 0, keys: [] }
      t.all += amount
      if (status !== 'bought') t.open += amount
      t.keys.push(key)
      total.set(id, t)
    }

  const lines: ShopLine[] = []
  for (const [id, t] of total) {
    const product = productById.get(id)
    if (!product) continue
    const bought = t.open === 0
    const seasons = t.keys.map((k) => weekSeason(state, k.slice(0, -id.length - 1), product))
    const season = (['poza', 'mrozone', 'sezon'] as const).find((s) => seasons.includes(s))
    // Tygodnie już kupione nie zawyżają ilości, którą trzeba jeszcze wziąć z półki.
    lines.push({ key: id, keys: t.keys, name: product.name, dept: product.dept, qty: formatQty(product, bought ? t.all : t.open), bought, product, season })
  }
  for (const c of state.customItems) {
    const key = `custom:${c.id}`
    if (state.shopping[key] === 'cleared') cleared.push(key)
    else lines.push({ key, keys: [key], name: c.name, dept: c.dept, qty: '', bought: state.shopping[key] === 'bought' })
  }
  lines.sort((a, b) => a.name.localeCompare(b.name, 'pl'))
  return { lines, cleared }
}

export function listAsText(lines: ShopLine[], heading: string): string {
  const open = lines.filter((l) => !l.bought)
  const parts = (Object.keys(DEPTS) as Dept[]).flatMap((d) => {
    const rows = open.filter((l) => l.dept === d)
    return rows.length
      ? [`${DEPTS[d].toUpperCase()}\n${rows.map((l) => `- ${l.name}${l.season === 'mrozone' ? ' (mrożone)' : ''}${l.qty ? `: ${l.qty}` : ''}`).join('\n')}`]
      : []
  })
  return [heading, ...parts].join('\n\n')
}

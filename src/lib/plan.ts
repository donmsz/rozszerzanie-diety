import { productById } from '../data/products'
import { recipeById } from '../data/recipes'
import type { AllergenId, AppState, LogEntry, Meal, Product, Recipe, Week } from '../types'
import { addDays, defaultStart, diffDays } from './date'

export const planStart = (s: AppState['settings']) => s.startDate ?? defaultStart(s.birthDate)

/** Tydzień 0 kończy się dzień przed startem. */
export const dayDate = (start: string, week: number, day: number) => addDays(start, (week - 1) * 7 + day)

export function locateDate(start: string, weekCount: number, date: string): { week: number; day: number } | null {
  const n = diffDays(start, date) + 7
  if (n < 0 || n >= weekCount * 7) return null
  return { week: Math.floor(n / 7), day: n % 7 }
}

export const mealTitle = (m: Meal) => m.title ?? recipeById.get(m.recipeId ?? '')?.name ?? 'Posiłek'

/** Produkty z przepisu bez dodatków takich jak olej, woda i mleko mamy. */
export function mealProducts(m: Meal): Product[] {
  const r = recipeById.get(m.recipeId ?? '')
  return (r?.ingredients ?? []).flatMap((x) => {
    const p = productById.get(x.productId)
    return p && !p.base ? [p] : []
  })
}

export const hasIron = (r?: Recipe) => !!r?.ingredients.some((x) => productById.get(x.productId)?.iron)

export interface Novelty {
  products: Product[]
  allergens: AllergenId[]
}

/** Co pojawia się w planie po raz pierwszy, w podziale na posiłki. */
export function novelties(weeks: Week[]): Map<string, Novelty> {
  const products = new Set<string>()
  const allergens = new Set<AllergenId>()
  const out = new Map<string, Novelty>()
  for (const w of weeks)
    for (const d of w.days)
      for (const m of d.meals) {
        const n: Novelty = { products: [], allergens: [] }
        for (const p of mealProducts(m)) {
          if (!products.has(p.id)) n.products.push(p)
          products.add(p.id)
          if (p.allergen && !allergens.has(p.allergen)) {
            n.allergens.push(p.allergen)
            allergens.add(p.allergen)
          }
        }
        if (n.products.length) out.set(m.id, n)
      }
  return out
}

/** Niewyjaśnione reakcje dotyczące produktu lub jego alergenu. */
export function openReactions(log: LogEntry[], p: Product): LogEntry[] {
  return log.filter((e) => {
    if (e.verdict === 'ok' || e.resolved || !e.productId) return false
    return e.productId === p.id || (!!p.allergen && productById.get(e.productId)?.allergen === p.allergen)
  })
}

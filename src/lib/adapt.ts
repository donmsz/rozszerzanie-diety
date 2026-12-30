import { RECIPES, recipeById } from '../data/recipes'
import { seedWeeks } from '../data/plan'
import type { AllergenId, AppState, LogEntry, Meal, Product, Recipe, Week } from '../types'
import { productById } from '../data/products'
import { dayDate, hasIron, mealProducts, openReactions, planStart } from './plan'
import { offSeason } from './season'

type Avoid = AppState['settings']['avoid']

/** Produkty z przepisu, których dziecko ma nie dostawać. */
export const avoided = (r: Recipe | undefined, avoid: Avoid): Product[] =>
  (r?.ingredients ?? []).flatMap((x) => (avoid[x.productId] ? (productById.get(x.productId) ?? []) : []))

/** Ile nieodhaczonych posiłków w planie zawiera wykluczone produkty. */
export const countAvoided = (weeks: Week[], avoid: Avoid) =>
  weeks.flatMap((w) => w.days).flatMap((d) => d.meals).filter((m) => !m.done && avoided(recipeById.get(m.recipeId ?? ''), avoid).length).length

const productsOf = (r: Recipe) => mealProducts({ recipeId: r.id } as Meal)

/** Tydzień, od którego danie pasuje do etapu (konsystencja). Dań spoza planu używamy tylko, gdy to jeden produkt. */
const firstWeek = (() => {
  const out = new Map<string, number>()
  seedWeeks().forEach((w, n) => w.days.forEach((d) => d.meals.forEach((m) => {
    if (m.recipeId && !out.has(m.recipeId)) out.set(m.recipeId, n)
  })))
  for (const r of RECIPES) if (!out.has(r.id) && productsOf(r).length === 1) out.set(r.id, 1)
  return out
})()

/**
 * Zamienia dania z wykluczonymi produktami na inne. Pilnuje zasad planu: najwyżej jedna nowość dziennie,
 * nowe alergeny co najmniej 3 dni od siebie, w tygodniu 1 jeden produkt w posiłku. Zamiennik nigdy nie wnosi nowego alergenu.
 * Odhaczonych posiłków nie rusza. `left` to posiłki bez zamiennika.
 */
export function adaptPlan(weeks: Week[], settings: AppState['settings'], log: LogEntry[] = []): { weeks: Week[]; changed: number; left: number } {
  const next = structuredClone(weeks)
  if (!Object.keys(settings.avoid).length) return { weeks: next, changed: 0, left: 0 }
  const start = planStart(settings)
  const seen = new Set<string>()
  const allergens = new Set<AllergenId>()
  const lastUsed = new Map<string, number>()
  let lastAllergen = -99
  let changed = 0
  let left = 0
  const blocked = (r: Recipe) => avoided(r, settings.avoid).length > 0

  next.forEach((w, n) => w.days.forEach((d, k) => {
    const day = n * 7 + k
    let fresh = 0
    const today = new Set(d.meals.map((m) => m.recipeId))
    for (const m of d.meals) {
      let r = recipeById.get(m.recipeId ?? '')
      if (!r) continue
      const news = (x: Recipe) => productsOf(x).filter((p) => !seen.has(p.id))
      const newAllergens = (x: Recipe) => news(x).filter((p) => p.allergen && !allergens.has(p.allergen))
      const fits = !blocked(r) && fresh + news(r).length <= 1 && (!newAllergens(r).length || day - lastAllergen >= 3)
      if (!fits && !m.done) {
        const original = r
        const score = (x: Recipe) =>
          (hasIron(original) && !hasIron(x) ? 1000 : 0) + (offSeason(x, dayDate(start, n, k)).length ? 500 : 0) +
          (today.has(x.id) ? 300 : 0) + news(x).length * 200 + (x.category === original.category ? 0 : 20) - Math.min(60, day - (lastUsed.get(x.id) ?? -99))
        const best = RECIPES
          .filter((x) => !blocked(x) && (firstWeek.get(x.id) ?? 99) <= n && productsOf(x).length > 0
            && (n > 1 || productsOf(x).length === 1) && fresh + news(x).length <= 1 && !newAllergens(x).length
            && !productsOf(x).some((p) => openReactions(log, p).length))
          .sort((a, b) => score(a) - score(b))[0]
        if (best) {
          m.recipeId = best.id
          delete m.title
          today.add(best.id)
          r = best
          changed++
        } else left++
      }
      if (blocked(r) && !m.done) continue
      fresh += news(r).length
      if (newAllergens(r).length) lastAllergen = day
      for (const p of productsOf(r)) {
        seen.add(p.id)
        if (p.allergen) allergens.add(p.allergen)
      }
      lastUsed.set(r.id, day)
    }
  }))
  return { weeks: next, changed, left }
}

import type { Product, Recipe } from '../types'
import { productById } from '../data/products'

/** sezon = świeże krajowe lub z przechowalni, mrozone = lepiej kupić mrożone, poza = tylko import poza sezonem. */
export type SeasonStatus = 'sezon' | 'mrozone' | 'poza'

/** Null, gdy sezon nie dotyczy produktu (kasze, mięso, owoce importowane cały rok). */
export function seasonStatus(p: Product, date: string): SeasonStatus | null {
  if (!p.season) return null
  const [from, to] = p.season
  const m = Number(date.slice(5, 7))
  const inSeason = from <= to ? m >= from && m <= to : m >= from || m <= to
  return inSeason ? 'sezon' : p.frozen ? 'mrozone' : 'poza'
}

export const offSeason = (r: Recipe | undefined, date: string): Product[] =>
  (r?.ingredients ?? []).flatMap((x) => {
    const p = productById.get(x.productId)
    return p && seasonStatus(p, date) === 'poza' ? [p] : []
  })

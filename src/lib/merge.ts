import { SLOT_ORDER } from '../data/plan'
import type { AppState } from '../types'

type Obj = Record<string, unknown>
const isObj = (v: unknown): v is Obj => !!v && typeof v === 'object' && !Array.isArray(v)

/** Równość bez względu na kolejność pól; pole undefined liczy się jak brak. */
export function same(a: unknown, b: unknown): boolean {
  if (a === b) return true
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => same(x, b[i]))
  if (isObj(a) && isObj(b)) return [...new Set([...Object.keys(a), ...Object.keys(b)])].every((k) => same(a[k], b[k]))
  return false
}

const keyed = (v: unknown[]): v is { id: string }[] => v.every((x) => isObj(x) && typeof x.id === 'string')

/** Zmieniła jedna strona: bierzemy zmianę. Zmieniły obie to samo pole: wygrywa to urządzenie. */
function merge3(base: unknown, mine: unknown, theirs: unknown): unknown {
  if (same(mine, base)) return theirs
  if (same(theirs, base) || same(mine, theirs)) return mine
  if (isObj(mine) && isObj(theirs)) {
    const b = isObj(base) ? base : {}
    const out: Obj = {}
    for (const k of new Set([...Object.keys(theirs), ...Object.keys(mine)])) {
      const v = merge3(b[k], mine[k], theirs[k])
      if (v !== undefined) out[k] = v
    }
    return out
  }
  if (Array.isArray(mine) && Array.isArray(theirs)) {
    const b = Array.isArray(base) ? base : []
    // Tygodnie, posiłki, reakcje i zakupy łączymy po id, dni tygodnia po numerze.
    if (keyed(mine) && keyed(theirs) && keyed(b)) {
      const by = (xs: { id: string }[]) => new Map(xs.map((x) => [x.id, x]))
      const [bm, mm, tm] = [by(b), by(mine), by(theirs)]
      return [...new Set([...tm.keys(), ...mm.keys()])]
        .map((id) => merge3(bm.get(id), mm.get(id), tm.get(id)))
        .filter((x) => x !== undefined)
    }
    if (mine.length === theirs.length) return mine.map((x, i) => merge3(b[i], x, theirs[i]))
  }
  return mine
}

export function merge(base: AppState, mine: AppState, theirs: AppState): AppState {
  const next = structuredClone(merge3(base, mine, theirs) as AppState)
  for (const w of next.weeks)
    for (const d of w.days) d.meals.sort((x, y) => SLOT_ORDER.indexOf(x.slot) - SLOT_ORDER.indexOf(y.slot))
  return next
}

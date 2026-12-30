import type { Feeding, Meal } from '../types'
import { SLOTS } from '../data/plan'
import { mealTitle } from './plan'

export const FEEDING: Record<Feeding, string> = { breast: 'Piersią', formula: 'Mlekiem modyfikowanym', mixed: 'Mieszanie' }

/** Plan i przepisy są napisane dla karmienia piersią; dla innego sposobu podmieniamy nazwę mleka. */
export function milkText(text: string, feeding: Feeding): string {
  if (feeding === 'breast') return text
  const formula = feeding === 'formula'
  // [odmiana przy piersi, przy mleku modyfikowanym, przy karmieniu mieszanym]
  const forms: [string, string, string][] = [
    ['ciągnięte mleko mamy', 'przygotowane mleko modyfikowane', 'odciągnięte mleko mamy albo przygotowane modyfikowane'],
    ['ciągniętego mleka mamy', 'przygotowanego mleka modyfikowanego', 'odciągniętego mleka mamy albo przygotowanego modyfikowanego'],
    ['ciągniętym mlekiem mamy', 'przygotowanym mlekiem modyfikowanym', 'odciągniętym mlekiem mamy albo przygotowanym modyfikowanym'],
    ['mleko mamy', 'mleko modyfikowane', 'mleko mamy lub modyfikowane'],
    ['mleka mamy', 'mleka modyfikowanego', 'mleka mamy lub modyfikowanego'],
    ['mlekiem mamy', 'mlekiem modyfikowanym', 'mlekiem mamy lub modyfikowanym'],
    ['mleku mamy', 'mleku modyfikowanym', 'mleku mamy lub modyfikowanym'],
  ]
  // Jedno przejście, dłuższe formy najpierw, żeby nie podmieniać już podmienionego tekstu.
  const pattern = new RegExp(forms.map(([f]) => (f.startsWith('ciąg') ? `od${f}` : f)).join('|'), 'gi')
  return text.replace('czy przy karmieniu piersią potrzebne', 'czy potrzebne').replace(pattern, (hit) => {
    const [, onlyFormula, mixed] = forms.find(([f]) => hit.toLowerCase().endsWith(f))!
    const next = formula ? onlyFormula : mixed
    return hit[0] === hit[0]!.toUpperCase() ? next[0]!.toUpperCase() + next.slice(1) : next
  })
}

export const slotLabel = (m: Meal, feeding: Feeding) => (m.slot === 'mm' && feeding !== 'breast' ? 'Mleko' : SLOTS[m.slot])

export function feedingTitle(m: Meal, feeding: Feeding): string {
  const title = mealTitle(m)
  if (m.slot !== 'mm' || title !== 'Karmienie piersią' || feeding === 'breast') return title
  return feeding === 'formula' ? 'Mleko modyfikowane' : 'Karmienie piersią lub mlekiem modyfikowanym'
}

export function feedingHint(m: Meal, feeding: Feeding): string | undefined {
  if (!m.hint || feeding === 'breast') return m.hint
  if (m.slot !== 'mm') return milkText(m.hint, feeding)
  return feeding === 'formula'
    ? 'Mleko nadal jest podstawą, posiłki stałe je uzupełniają. Liczbę i wielkość porcji ustal z pediatrą.'
    : 'Karmienia jak dotąd. Mleko nadal jest podstawą, posiłki stałe je uzupełniają.'
}

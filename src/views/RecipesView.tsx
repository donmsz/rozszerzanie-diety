import { useState } from 'react'
import { FamilyDish, RecipeDetails, recipeAllergens, Serving } from '../components/Recipe'
import { ALLERGENS, productById } from '../data/products'
import { CATEGORIES, EQUIPMENT, RECIPES } from '../data/recipes'
import { useAppState } from '../lib/hooks'
import { hasIron } from '../lib/plan'
import type { Category, Equipment } from '../types'

const norm = (s: string) => s.toLowerCase().replaceAll('ł', 'l').normalize('NFD').replace(/\p{M}/gu, '')

export function RecipesView() {
  const { settings } = useAppState()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState<Category | ''>('')
  const [eq, setEq] = useState<Equipment | ''>('')

  const [iron, setIron] = useState(false)

  const words = norm(q).split(/\s+/).filter(Boolean)
  const found = RECIPES.filter((r) => {
    const text = norm([r.name, ...r.ingredients.map((i) => productById.get(i.productId)?.name ?? '')].join(' '))
    return (!iron || hasIron(r)) && (!cat || r.category === cat) && (!eq || r.equipment[eq]) && words.every((w) => text.includes(w))
  })

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Przepisy</h1>
      <div className="grid gap-2 sm:grid-cols-3">
        <input className="field" type="search" aria-label="Szukaj przepisu" placeholder="Nazwa lub składnik" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="field" aria-label="Rodzaj" value={cat} onChange={(e) => setCat(e.target.value as Category | '')}>
          <option value="">Wszystkie rodzaje</option>
          {Object.entries(CATEGORIES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select className="field" aria-label="Sprzęt" value={eq} onChange={(e) => setEq(e.target.value as Equipment | '')}>
          <option value="">Dowolny sprzęt</option>
          {Object.entries(EQUIPMENT).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>
      <label className="flex min-h-11 items-center gap-3">
        <input type="checkbox" checked={iron} onChange={(e) => setIron(e.target.checked)} />
        Tylko źródła żelaza
      </label>
      <p role="status" className="text-sm text-mute">Znalezione przepisy: {found.length}</p>
      <ul className="card divide-y divide-line">
        {found.map((r) => (
          <li key={r.id}>
            <details className="group">
              <summary className="flex min-h-14 flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3">
                <span className="mr-auto font-semibold group-open:text-accent">{r.name}</span>
                {hasIron(r) && <span className="tag tag-iron">Żelazo</span>}
                {recipeAllergens(r).map((a) => <span key={a} className="tag">{ALLERGENS[a].name}</span>)}
                <span className="text-sm text-mute tabular-nums">{r.minutes} min</span>
              </summary>
              <div className="space-y-4 px-4 pb-5">
                <Serving recipe={r} mode={settings.mode} />
                <RecipeDetails recipe={r} />
                <FamilyDish recipe={r} />
              </div>
            </details>
          </li>
        ))}
        {!found.length && <li className="p-4 text-mute">Nic nie pasuje. Zmień filtr albo wpisz inny składnik.</li>}
      </ul>
    </div>
  )
}

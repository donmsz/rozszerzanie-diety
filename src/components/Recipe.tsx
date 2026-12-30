import { ALLERGENS, productById } from '../data/products'
import { FAMILY, FAMILY_RULE } from '../data/family'
import { EQUIPMENT } from '../data/recipes'
import { plural } from '../lib/date'
import { milkText } from '../lib/feeding'
import { useAppState } from '../lib/hooks'
import type { AllergenId, Equipment, Mode, Recipe } from '../types'

export function Serving({ recipe, mode }: { recipe: Recipe; mode: Mode }) {
  return (
    <dl className="space-y-1.5">
      {mode !== 'spoon' && (
        <div>
          <dt className="inline font-semibold">BLW: </dt>
          <dd className="inline">{recipe.blw}</dd>
        </div>
      )}
      {mode !== 'blw' && (
        <div>
          <dt className="inline font-semibold">Łyżeczka: </dt>
          <dd className="inline">{recipe.spoon}</dd>
        </div>
      )}
    </dl>
  )
}

const amount = (n: number, unit: string) => `${n === 0.5 ? '½' : n.toLocaleString('pl-PL')} ${unit}`

export function recipeAllergens(r: Recipe): AllergenId[] {
  const own = r.ingredients.flatMap((i) => productById.get(i.productId)?.allergen ?? [])
  return [...new Set(own)]
}

/** Pomysł dla dorosłych na resztę produktów z tego posiłku. */
export function FamilyDish({ recipe }: { recipe: Recipe }) {
  const f = FAMILY[recipe.id]
  return f && (
    <div className="rounded-lg bg-soft p-3">
      <h4 className="font-semibold">Dla Was: {f.name}</h4>
      <p>{f.how}</p>
      <p className="mt-1 text-sm text-mute">{FAMILY_RULE} Dodatków nie ma na liście zakupów.</p>
    </div>
  )
}

/** Składniki i przygotowanie; sposób podania pokazuje Serving. */
export function RecipeDetails({ recipe }: { recipe: Recipe }) {
  const allergens = recipeAllergens(recipe)
  const { feeding, equipment } = useAppState().settings
  const all = (Object.keys(EQUIPMENT) as Equipment[]).filter((e) => recipe.equipment[e])
  const own = all.filter((e) => equipment[e])
  return (
    <div className="space-y-4">
      <div>
        <h4 className="font-semibold">Składniki ({plural(recipe.portions, 'porcja', 'porcje', 'porcji')})</h4>
        <ul className="mt-1 grid gap-x-6 sm:grid-cols-2">
          {recipe.ingredients.map((i) => {
            const p = productById.get(i.productId)!
            return (
              <li key={i.productId} className="flex justify-between gap-3 border-b border-line py-1">
                <span>{milkText(p.name, feeding)}</span>
                <span className="shrink-0 text-mute tabular-nums">{amount(i.amount, p.unit)}</span>
              </li>
            )
          })}
        </ul>
      </div>
      <div>
        <h4 className="font-semibold">Przygotowanie</h4>
        <dl className="mt-1 space-y-2">
          {(own.length ? own : all).map((e) => (
            <div key={e} className="sm:grid sm:grid-cols-[8.5rem_1fr] sm:gap-3">
              <dt className="font-medium text-accent">{EQUIPMENT[e]}</dt>
              <dd>{milkText(recipe.equipment[e]!, feeding)}</dd>
            </div>
          ))}
        </dl>
      </div>
      {recipe.tip && <p className="rounded-lg bg-soft p-3">{milkText(recipe.tip, feeding)}</p>}
      {allergens.length > 0 && (
        <p className="text-sm text-mute">
          Alergeny: {allergens.map((a) => ALLERGENS[a].name.toLowerCase()).join(', ')}
        </p>
      )}
    </div>
  )
}

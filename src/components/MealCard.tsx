import { ChevronDown, NotebookPen, Pencil, Trash2, Utensils } from 'lucide-react'
import { useState } from 'react'
import { FAMILY } from '../data/family'
import { ALLERGENS } from '../data/products'
import { RECIPES, recipeById } from '../data/recipes'
import { avoided } from '../lib/adapt'
import { feedingHint, feedingTitle, slotLabel } from '../lib/feeding'
import { hasIron, mealProducts, openReactions, type Novelty } from '../lib/plan'
import { offSeason, seasonStatus } from '../lib/season'
import { update } from '../lib/state'
import type { AppState, Meal } from '../types'
import { ModeToggle } from './ModeToggle'
import { ReactionForm } from './ReactionForm'
import { FamilyDish, RecipeDetails, Serving } from './Recipe'

function edit(id: string, change: (m: Meal) => void) {
  update((s) => {
    for (const w of s.weeks) for (const d of w.days) for (const m of d.meals) if (m.id === id) change(m)
  })
}

export function MealCard({ meal, date, state, novelty }: { meal: Meal; date: string; state: AppState; novelty?: Novelty }) {
  const [open, setOpen] = useState<'recipe' | 'family' | 'reaction' | 'edit' | null>(null)
  const recipe = recipeById.get(meal.recipeId ?? '')
  const mode = meal.mode ?? state.settings.mode
  const { feeding, avoid } = state.settings
  const title = feedingTitle(meal, feeding)
  const hint = feedingHint(meal, feeding)
  const excluded = avoided(recipe, avoid)
  const products = mealProducts(meal)
  const warned = products.filter((p) => openReactions(state.log, p).length)
  const frozen = products.filter((p) => seasonStatus(p, date) === 'mrozone')
  const off = offSeason(recipe, date)
  const toggle = (p: typeof open) => setOpen(open === p ? null : p)
  const chevron = (p: typeof open) => <ChevronDown size={16} aria-hidden className={open === p ? 'rotate-180' : ''} />

  return (
    <li className="px-4 py-3">
      <label className="flex items-start gap-3">
        <input type="checkbox" className="mt-1" checked={meal.done} onChange={(e) => edit(meal.id, (m) => void (m.done = e.target.checked))} />
        <span className="min-w-0">
          <span className="block text-sm text-mute">{slotLabel(meal, feeding)}</span>
          <span className={`block text-lg leading-snug font-semibold ${meal.done ? 'text-mute line-through' : ''}`}>{title}</span>
        </span>
      </label>

      <div className="space-y-2 pl-[2.15rem]">
        {(novelty || warned.length > 0 || frozen.length > 0 || off.length > 0 || excluded.length > 0 || hasIron(recipe)) && (
          <p className="flex flex-wrap gap-1.5 pt-1.5">
            {hasIron(recipe) && <span className="tag tag-iron">Źródło żelaza</span>}
            {novelty?.allergens.map((a) => <span key={a} className="tag tag-new">Nowy alergen: {ALLERGENS[a].name}</span>)}
            {!novelty?.allergens.length && novelty?.products.map((p) => <span key={p.id} className="tag tag-new">Nowość: {p.name}</span>)}
            {frozen.map((p) => <span key={p.id} className="tag">Kup mrożone: {p.name}</span>)}
            {off.map((p) => <span key={p.id} className="tag tag-bad">Poza sezonem: {p.name}</span>)}
            {excluded.map((p) => <span key={p.id} className="tag tag-bad">Wykluczone: {p.name}</span>)}
            {warned.map((p) => <span key={p.id} className="tag tag-bad">Zapisana reakcja: {p.name}</span>)}
          </p>
        )}
        {excluded.length > 0 && !meal.done && <p className="text-bad">To danie ma produkt, który wykluczasz. Zamień je poniżej albo wszystkie naraz w Ustawieniach.</p>}
        {warned.length > 0 && <p className="text-bad">Nie podawaj, dopóki nie omówisz reakcji z pediatrą. Możesz zamienić przepis poniżej.</p>}
        {novelty?.allergens.map((a) => <p key={a}>{ALLERGENS[a].how} Podaj wcześniej w ciągu dnia, zacznij od odrobiny.</p>)}
        {hint && <p className="text-mute">{hint}</p>}
        {recipe && (
          <>
            <div className="pt-1">
              <ModeToggle label={`Sposób podania: ${title}`} value={mode} onChange={(v) => edit(meal.id, (m) => void (m.mode = v))} />
            </div>
            <Serving recipe={recipe} mode={mode} />
          </>
        )}
        {meal.note && <p className="border-l-2 border-line pl-3 whitespace-pre-wrap">{meal.note}</p>}

        <div className="flex flex-wrap gap-x-5">
          {recipe && (
            <button className="btn-text" aria-expanded={open === 'recipe'} onClick={() => toggle('recipe')}>
              Przepis, {recipe.minutes} min {chevron('recipe')}
            </button>
          )}
          {recipe && FAMILY[recipe.id] && (
            <button className="btn-text" aria-expanded={open === 'family'} onClick={() => toggle('family')}>
              <Utensils size={16} aria-hidden /> Dla Was
            </button>
          )}
          {meal.slot !== 'mm' && meal.slot !== 'przygotowanie' && (
            <button className="btn-text" aria-expanded={open === 'reaction'} onClick={() => toggle('reaction')}>
              <NotebookPen size={16} aria-hidden /> Reakcja
            </button>
          )}
          <button className="btn-text" aria-expanded={open === 'edit'} onClick={() => toggle('edit')}>
            <Pencil size={16} aria-hidden /> {recipe ? 'Notatka i zmiana' : 'Notatka'}
          </button>
        </div>

        {open === 'recipe' && recipe && <div className="pb-2"><RecipeDetails recipe={recipe} /></div>}
        {open === 'family' && recipe && <div className="pb-2"><FamilyDish recipe={recipe} /></div>}
        {open === 'reaction' && (
          <div className="pb-2">
            <ReactionForm suggested={products} first={novelty?.products[0]?.id} date={date} form={mode === 'blw' ? 'blw' : 'spoon'} />
          </div>
        )}
        {open === 'edit' && (
          <div className="grid gap-3 pb-2">
            <label>
              Notatka
              <textarea className="field mt-1" rows={2} maxLength={1000} value={meal.note} onChange={(e) => edit(meal.id, (m) => void (m.note = e.target.value))} />
            </label>
            {recipe && (
              <label>
                Zamień przepis
                <select
                  className="field mt-1"
                  value={meal.recipeId}
                  onChange={(e) => edit(meal.id, (m) => {
                    m.recipeId = e.target.value
                    m.done = false
                    delete m.title
                  })}
                >
                  {RECIPES.map((r) => <option key={r.id} value={r.id}>{r.name}{avoided(r, avoid).length ? ' (wykluczone)' : offSeason(r, date).length ? ' (poza sezonem)' : ''}</option>)}
                </select>
              </label>
            )}
            <div>
              <button
                className="btn text-bad"
                onClick={() => {
                  if (!confirm(`Usunąć z planu: ${title}?`)) return
                  update((s) => s.weeks.forEach((w) => w.days.forEach((d) => (d.meals = d.meals.filter((m) => m.id !== meal.id)))))
                }}
              >
                <Trash2 size={16} aria-hidden /> Usuń posiłek
              </button>
            </div>
          </div>
        )}
      </div>
    </li>
  )
}

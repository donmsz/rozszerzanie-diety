import { describe, expect, it } from 'vitest'
import { initialState, LEGACY_PLAN, LEGACY_PLAN_V2, seedWeeks } from '../src/data/plan'
import { FAMILY } from '../src/data/family'
import { PRODUCTS, productById } from '../src/data/products'
import { RECIPES, recipeById } from '../src/data/recipes'
import { age, defaultStart, isDate, plural, startWindow } from '../src/lib/date'
import { dayDate, hasIron, locateDate, mealProducts, novelties, openReactions } from '../src/lib/plan'
import { offSeason, seasonStatus } from '../src/lib/season'
import { buildList, formatQty } from '../src/lib/shopping'
import { parseState } from '../src/lib/state'
import { adaptPlan, countAvoided } from '../src/lib/adapt'
import { feedingHint, feedingTitle, milkText } from '../src/lib/feeding'
import type { AllergenId } from '../src/types'

const birth = '2026-01-01'

describe('daty', () => {
  it('liczy wiek i okno startu', () => {
    expect(age(birth, '2026-05-08')).toMatchObject({ months: 4, days: 7, weeks: 18 })
    expect(startWindow(birth)).toEqual({ from: '2026-04-30', to: '2026-07-02', sixMonths: '2026-07-01' })
    expect(defaultStart(birth)).toBe('2026-06-29')
  })
  it('radzi sobie z końcem miesiąca i złymi datami', () => {
    expect(startWindow('2026-08-31').sixMonths).toBe('2027-02-28')
    expect(isDate('2027-02-30')).toBe(false)
  })
  it('łączy daty z dniami planu', () => {
    expect(dayDate('2027-02-15', 1, 0)).toBe('2027-02-15')
    expect(locateDate('2027-02-15', 9, '2027-02-14')).toEqual({ week: 0, day: 6 })
    expect(locateDate('2027-02-15', 9, '2026-12-29')).toBeNull()
  })
  it('odmienia liczebniki', () => {
    expect([1, 3, 5, 12, 22].map((n) => plural(n, 'dzień', 'dni', 'dni'))[0]).toBe('1 dzień')
    expect(plural(22, 'tydzień', 'tygodnie', 'tygodni')).toBe('22 tygodnie')
    expect(plural(12, 'tydzień', 'tygodnie', 'tygodni')).toBe('12 tygodni')
  })
})

describe('dane startowe', () => {
  const weeks = seedWeeks()
  const days = weeks.flatMap((w) => w.days)
  const nov = novelties(weeks)

  it('odwołują się tylko do istniejących przepisów i produktów', () => {
    for (const r of RECIPES) for (const i of r.ingredients) expect(productById.has(i.productId), i.productId).toBe(true)
    for (const m of days.flatMap((d) => d.meals)) if (m.recipeId) expect(recipeById.has(m.recipeId), m.recipeId).toBe(true)
    expect(new Set(PRODUCTS.map((p) => p.id)).size).toBe(PRODUCTS.length)
    for (const r of RECIPES) expect(Object.keys(r.equipment).length, r.id).toBeGreaterThan(1)
  })
  it('przepisy są użyte, a tydzień ma 7 dni', () => {
    const used = new Set(days.flatMap((d) => d.meals.map((m) => m.recipeId)))
    // Te są tylko w bazie, do zamiany (część czeka na swój sezon).
    expect(RECIPES.filter((r) => !used.has(r.id)).map((r) => r.id)).toEqual(['dynia', 'batat', 'cukinia', 'kalafior', 'gruszka', 'zupa-dynia', 'owsianka-laskowa', 'jogurt', 'indyk-solo'])
    for (const w of weeks) expect(w.days).toHaveLength(7)
  })
  it('najwyżej jedna nowość dziennie, a nowe alergeny co najmniej 3 dni od siebie', () => {
    let last = -99
    days.forEach((d, n) => {
      const today = d.meals.flatMap((m) => nov.get(m.id) ?? [])
      expect(today.flatMap((x) => x.products.map((p) => p.id)).length, `dzień ${n}`).toBeLessThanOrEqual(1)
      if (today.some((x) => x.allergens.length)) {
        expect(n - last, `dzień ${n}`).toBeGreaterThanOrEqual(3)
        last = n
      }
    })
  })
  it('w tygodniu 1 każdy posiłek to jeden produkt', () => {
    for (const m of weeks[1]!.days.flatMap((d) => d.meals)) if (m.recipeId) expect(mealProducts(m), m.id).toHaveLength(1)
  })
  it('w dniu jedzenia nic nie jest poza sezonem', () => {
    // Plan startowy jest ułożony pod początek w połowie lutego.
    const start = '2027-02-15'
    weeks.forEach((w, n) => w.days.forEach((d, k) => d.meals.forEach((m) =>
      expect(offSeason(recipeById.get(m.recipeId ?? ''), dayDate(start, n, k)).map((p) => p.id), m.id).toEqual([]))))
  })
  it('rozpoznaje sezon, także przez Nowy Rok', () => {
    const s = (id: string, date: string) => seasonStatus(productById.get(id)!, date)
    expect([s('dynia', '2027-02-28'), s('dynia', '2027-03-01'), s('brokul', '2027-03-01'), s('brokul', '2027-07-01'), s('banan', '2027-03-01')])
      .toEqual(['sezon', 'poza', 'mrozone', 'sezon', null])
    const winter = initialState()
    winter.settings.startDate = '2027-02-15'
    expect(buildList(winter, 2, 2).lines.find((l) => l.key === 'brokul')?.season).toBe('mrozone')
  })
  it('gruszka nie jest w sezonie w lutym', () => {
    expect(seasonStatus(productById.get('gruszka')!, '2027-02-15')).toBe('poza')
  })
  it('mięso w tygodniu 1 jest najwyżej raz, a ryba, nabiał i warzywa są wcześnie', () => {
    const meat = weeks[1]!.days.flatMap((d) => d.meals).filter((m) => mealProducts(m).some((p) => p.dept === 'mieso-ryby'))
    expect(meat).toHaveLength(1)
    const early = new Set(weeks.slice(1, 3).flatMap((w) => w.days).flatMap((d) => d.meals).flatMap((m) => mealProducts(m).map((p) => p.id)))
    for (const id of ['losos', 'jogurt', 'ziemniak', 'pietruszka', 'burak', 'brokul']) expect(early.has(id), id).toBe(true)
  })
  it('każdy przepis ma danie dla rodziny', () => {
    expect(Object.keys(FAMILY).sort()).toEqual(RECIPES.map((r) => r.id).sort())
  })
  it('jajko pojawia się najpóźniej w tygodniu 2', () => {
    expect(days.findIndex((d) => d.meals.some((m) => m.recipeId === 'jajko'))).toBeLessThan(21)
  })
  it('żelazo: 4 dni w tygodniu 1, 5 w tygodniu 2, potem codziennie', () => {
    weeks.slice(1).forEach((w, i) => {
      const n = w.days.filter((d) => d.meals.some((m) => hasIron(recipeById.get(m.recipeId ?? '')))).length
      expect(n, w.id).toBeGreaterThanOrEqual([4, 5][i] ?? 7)
    })
  })
  it('plan ma 16 tygodni, a od 9. główne alergeny są w każdym', () => {
    expect(weeks.map((w) => w.id)).toEqual(Array.from({ length: 17 }, (_, n) => `w${n}`))
    for (const w of weeks.slice(9)) {
      const has = new Set(w.days.flatMap((d) => d.meals).flatMap((m) => mealProducts(m).map((p) => p.allergen)))
      for (const a of ['jajko', 'gluten', 'mleko', 'ryba', 'orzeszki', 'orzechy', 'sezam'] as const) expect(has.has(a), `${w.id} ${a}`).toBe(true)
    }
  })
  it('wprowadzone alergeny wracają w ostatnim tygodniu', () => {
    const introduced = new Set([...nov.values()].flatMap((x) => x.allergens))
    const last = new Set(
      weeks.at(-1)!.days.flatMap((d) => d.meals).flatMap((m) =>
        (recipeById.get(m.recipeId ?? '')?.ingredients ?? []).map((i) => productById.get(i.productId)?.allergen),
      ),
    )
    expect(introduced.size).toBe(9)
    for (const a of introduced) expect(last.has(a), a).toBe(true)
  })
})

describe('zakupy', () => {
  it('sumuje tydzień i pomija rzeczy z domu', () => {
    const { lines } = buildList(initialState(), 1, 1)
    expect(lines.find((l) => l.key === 'wolowina')?.qty).toBe('ok. 30 g (1 opak.)')
    expect(lines.some((l) => l.key === 'mm' || l.key === 'woda')).toBe(false)
  })
  it('w zakresie liczy tylko tygodnie jeszcze niekupione', () => {
    const s = initialState()
    const only2 = buildList(s, 2, 2).lines.find((l) => l.key === 'marchew')
    s.shopping['w1:marchew'] = 'bought'
    const range = buildList(s, 1, 2).lines.find((l) => l.key === 'marchew')
    expect(range).toMatchObject({ bought: false, qty: only2?.qty })
  })
  it('zaokrągla sztuki w górę', () => {
    expect(formatQty(productById.get('banan')!, 1.5)).toBe('2 szt.')
    expect(formatQty(productById.get('jajko')!, 11)).toBe('11 szt. (2 opak. po 10)')
  })
})

describe('reakcje i import', () => {
  it('ostrzega o całym alergenie, dopóki reakcja nie jest wyjaśniona', () => {
    const e = { id: 'x', date: '2027-03-01', productId: 'losos', label: 'Łosoś', form: 'blw', verdict: 'wysypka', note: '', resolved: false } as const
    expect(openReactions([e], productById.get('dorsz')!)).toHaveLength(1)
    expect(openReactions([{ ...e, resolved: true }], productById.get('dorsz')!)).toHaveLength(0)
    expect(openReactions([e], productById.get('marchew')!)).toHaveLength(0)
  })
  it('kopia przechodzi eksport i import bez zmian', () => {
    const s = initialState()
    s.weeks[1]!.days[0]!.meals[1]!.mode = 'blw'
    expect(JSON.parse(JSON.stringify(parseState(JSON.parse(JSON.stringify(s)))))).toEqual(JSON.parse(JSON.stringify(s)))
  })
  it('przenosi plan z wersji 1, zachowując zmiany użytkownika', () => {
    const v1 = JSON.parse(JSON.stringify(initialState()))
    v1.version = 1
    for (const [slot, rows] of Object.entries(LEGACY_PLAN))
      rows.forEach((r, w) => r && r.split(' ').forEach((id, d) => {
        v1.weeks[w + 1].days[d].meals.find((m: { slot: string }) => m.slot === slot).recipeId = id
      }))
    const day = (d: number) => v1.weeks[1].days[d].meals
    day(0)[1].note = 'moja notatka'
    day(1)[1].done = true
    day(2)[1].recipeId = 'banan'
    day(3).pop()
    day(4).push({ id: 'wlasny', slot: 'kolacja', title: 'Test babci', note: '', done: false })
    v1.weeks[2].days[0].meals[0].title = 'Mleko modyfikowane'
    const days = parseState(v1).weeks[1]!.days
    expect(days[0]!.meals[1]).toMatchObject({ recipeId: 'marchew', note: 'moja notatka' })
    expect(days[1]!.meals[1]).toMatchObject({ recipeId: 'marchew', done: true })
    expect(days[2]!.meals[1]!.recipeId).toBe('banan')
    expect(days[3]!.meals).toHaveLength(1)
    expect(days[4]!.meals.map((m) => m.recipeId ?? m.title)).toEqual(['Karmienie piersią', 'soczewica-solo', 'Test babci'])
    expect(JSON.stringify(parseState(v1))).not.toContain('modyfikowane')
  })
  it('przenosi plan z wersji 2: dokłada nowe pory, a zmian nie rusza', () => {
    const v2 = JSON.parse(JSON.stringify(initialState()))
    v2.version = 2
    v2.weeks = v2.weeks.slice(0, 9)
    v2.weeks.forEach((w: { days: { meals: { slot: string; recipeId?: string }[] }[] }, n: number) => w.days.forEach((d, k) => {
      d.meals = d.meals.filter((m) => !m.recipeId || LEGACY_PLAN_V2[m.slot]![n - 1])
      for (const m of d.meals) if (m.recipeId) m.recipeId = LEGACY_PLAN_V2[m.slot]![n - 1]!.split(' ')[k]
    }))
    expect(JSON.parse(JSON.stringify(parseState(v2)))).toEqual(JSON.parse(JSON.stringify(initialState())))
    v2.weeks[1].days[1].meals[1].done = true
    v2.weeks[3].days[0].meals = v2.weeks[3].days[0].meals.filter((m: { slot: string }) => m.slot !== 'sniadanie')
    const next = parseState(v2)
    expect(next.weeks[1]!.days[1]!.meals[1]).toMatchObject({ recipeId: 'wolowina-solo', done: true })
    expect(next.weeks[3]!.days[0]!.meals.map((m) => m.slot)).toEqual(['mm', 'obiad'])
    expect(next.weeks[2]!.days[0]!.meals.map((m) => m.slot)).toEqual(['mm', 'sniadanie', 'obiad'])
  })
  it('z wersji 3 dokłada tygodnie 9–16 przed własnymi i nie rusza zmian', () => {
    const v3 = JSON.parse(JSON.stringify(initialState()))
    v3.version = 3
    v3.weeks = v3.weeks.slice(0, 9)
    v3.weeks[1].days[0].meals[1].done = true
    v3.weeks[8].days[0].meals[1].recipeId = 'banan'
    v3.weeks.push({ ...v3.weeks[8], id: 'wlasny', title: 'Własny tydzień' })
    const next = parseState(v3).weeks
    expect(next.map((w) => w.id)).toEqual([...seedWeeks().map((w) => w.id), 'wlasny'])
    expect(next[1]!.days[0]!.meals[1]!.done).toBe(true)
    expect(next[8]!.days[0]!.meals[1]!.recipeId).toBe('banan')
    expect(next.at(-1)!.title).toBe('Własny tydzień')
    expect(parseState(JSON.parse(JSON.stringify(parseState(v3)))).weeks).toHaveLength(18)
  })
  it('odrzuca obce pliki', () => {
    for (const bad of [null, [], {}, { version: 5 }, { version: 1, settings: { birthDate: 'x' }, weeks: [] }])
      expect(() => parseState(bad)).toThrow()
  })
})

describe('plan pod konkretne dziecko', () => {
  const settings = (...ids: string[]) => ({ ...initialState().settings, startDate: '2027-02-15', avoid: Object.fromEntries(ids.map((id) => [id, true as const])) })
  const food = PRODUCTS.filter((p) => p.dept !== 'inne' && p.id !== 'olej')
  const group = (a: AllergenId) => food.filter((p) => p.allergen === a).map((p) => p.id)
  const meat = food.filter((p) => p.dept === 'mieso-ryby').map((p) => p.id)
  const cases: string[][] = [
    ...food.map((p) => [p.id]),
    ...(['jajko', 'gluten', 'mleko', 'ryba', 'orzeszki', 'orzechy', 'sezam', 'soja', 'seler'] as const).map(group),
    meat, [...group('mleko'), ...group('jajko')], [...group('gluten'), ...group('mleko'), ...group('soja')],
    [...group('orzeszki'), ...group('orzechy'), ...group('sezam')], [...meat, ...group('mleko'), ...group('jajko')],
  ]

  it.each(cases.map((c) => [c.join('+'), c] as const))('bez %s plan trzyma zasady', (_, ids) => {
    const s = settings(...ids)
    const { weeks, left } = adaptPlan(seedWeeks(), s)
    expect(left).toBe(0)
    expect(countAvoided(weeks, s.avoid)).toBe(0)
    const nov = novelties(weeks)
    let last = -99
    weeks.flatMap((w) => w.days).forEach((d, n) => {
      const today = d.meals.flatMap((m) => nov.get(m.id) ?? [])
      expect(today.flatMap((x) => x.products).length, `dzień ${n}`).toBeLessThanOrEqual(1)
      if (today.some((x) => x.allergens.length)) {
        expect(n - last, `dzień ${n}`).toBeGreaterThanOrEqual(3)
        last = n
      }
    })
    for (const m of weeks[1]!.days.flatMap((d) => d.meals)) if (m.recipeId) expect(mealProducts(m), m.id).toHaveLength(1)
    weeks.slice(1).forEach((w, i) => {
      const iron = w.days.filter((d) => d.meals.some((m) => hasIron(recipeById.get(m.recipeId ?? '')))).length
      expect(iron, `żelazo ${w.id}`).toBeGreaterThanOrEqual([4, 5][i] ?? 7)
    })
  })
  it('bez wykluczeń nic nie zmienia, a odhaczonych posiłków nie rusza', () => {
    expect(adaptPlan(seedWeeks(), settings())).toEqual({ weeks: seedWeeks(), changed: 0, left: 0 })
    const weeks = seedWeeks()
    const first = weeks[1]!.days[0]!.meals[1]!
    first.done = true
    expect(adaptPlan(weeks, settings('marchew')).weeks[1]!.days[0]!.meals[1]).toEqual(first)
  })
  it('stare dane są skonfigurowane, a nowe czekają na ekran startowy', () => {
    const old = JSON.parse(JSON.stringify(initialState()))
    for (const k of ['configured', 'feeding', 'equipment', 'avoid']) delete old.settings[k]
    expect(parseState(old).settings).toMatchObject({ configured: true, feeding: 'breast', avoid: {}, equipment: { para: true } })
    expect(parseState(initialState()).settings.configured).toBe(false)
    expect(parseState({ ...old, settings: { ...old.settings, avoid: { jajko: true, obcy: true } } }).settings.avoid).toEqual({ jajko: true })
  })
  it('przy mleku modyfikowanym nie pisze o karmieniu piersią', () => {
    const s = seedWeeks()
    const texts = [
      ...s.map((w) => milkText(w.goal, 'formula')),
      ...s.flatMap((w) => w.days).flatMap((d) => d.meals).flatMap((m) => [feedingTitle(m, 'formula'), feedingHint(m, 'formula') ?? '']),
      ...PRODUCTS.map((p) => milkText(p.name, 'formula')),
      ...RECIPES.flatMap((r) => [r.tip ?? '', ...Object.values(r.equipment)].map((t) => milkText(t, 'formula'))),
    ]
    expect(texts.filter((t) => /mamy|piersi/i.test(t))).toEqual([])
    expect(milkText('Odciągnięte mleko mamy (lub woda)', 'mixed')).toBe('Odciągnięte mleko mamy albo przygotowane modyfikowane (lub woda)')
  })
})

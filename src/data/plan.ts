import type { AppState, Day, Ingredient, Meal, Slot, Week } from '../types'

export const SLOTS: Record<Slot, string> = {
  przygotowanie: 'Przygotowania',
  mm: 'Mleko mamy',
  sniadanie: 'Śniadanie',
  obiad: 'Obiad',
  podwieczorek: 'Podwieczorek',
  kolacja: 'Kolacja',
}
export const SLOT_ORDER = Object.keys(SLOTS) as Slot[]

type SeedWeek = { title: string; goal: string; mm: string } & Partial<Record<'sniadanie' | 'obiad' | 'podwieczorek' | 'kolacja', string>>

/** Każdy wiersz to 7 dni. Nowe alergeny wypadają pojedynczo, co najmniej 3 dni od siebie, a od tygodnia 3 żelazo jest codziennie. */
const SEED: SeedWeek[] = [
  {
    title: 'Pierwsze smaki i żelazo',
    goal: 'Jeden mały posiłek dziennie, najlepiej przed południem i po karmieniu. Każdy posiłek to jeden produkt, a nowość to 2–3 łyżeczki. Żelazo jest z trzech źródeł: kaszki, soczewicy i mięsa, a mięso tylko raz.',
    mm: 'Karmienia piersią na żądanie, jak dotąd.',
    obiad: 'marchew kaszka-solo wolowina-solo ziemniak-solo soczewica-solo pietruszka-solo kaszka-solo',
  },
  {
    title: 'Jajko, jogurt i ryba',
    goal: 'Dwa małe posiłki. Trzy alergeny, każdy trzy dni po poprzednim: jajko, jogurt i łosoś. Zaczynają się proste połączenia: najwyżej jedna nowość dziennie, reszta to produkty już sprawdzone. Jeśli dziecko nie jest gotowe na drugi posiłek, pomiń dowolny, ale nie przyspieszaj alergenów.',
    mm: 'Karmienia piersią na żądanie, jak dotąd.',
    sniadanie: 'jajko kaszka-zelazo kaszka-zelazo jogurt-jablko jajko jogurt-jablko kaszka-zelazo',
    obiad: 'wolowina marchew-ziemniak brokul soczewica indyk burak losos',
  },
  {
    title: 'Gluten i orzeszki ziemne',
    goal: 'Mała porcja kaszy manny trzeciego dnia, a trzy dni później masło orzechowe rozprowadzone w kaszce. Od teraz źródło żelaza jest codziennie, częściej ze strączków i kaszki niż z mięsa.',
    mm: 'Karmienia piersią na żądanie. Dziecko może samo jeść trochę krócej.',
    sniadanie: 'kaszka-banan jajko manna jogurt-jablko kaszka-zelazo manna-orzech jajko',
    obiad: 'pietruszka soczewica wolowina-brokul soczewica-kalafior dorsz indyk ciecierzyca-marchew',
  },
  {
    title: 'Sezam i orzechy',
    goal: 'Tahini drugiego dnia, a cztery dni później pasta z orzechów laskowych. Seler i soja dojdą w tygodniach 9 i 10. Możesz zostawiać drobne grudki.',
    mm: 'Karmienia piersią na żądanie.',
    sniadanie: 'owsianka kaszka-banan jajko jaglanka kaszka-zelazo owsianka-laskowa-jablko omlet',
    obiad: 'wolowina marchew-tahini soczewica-kalafior indyk losos hummus gulasz',
  },
  {
    title: 'Więcej smaków',
    goal: 'Alergeny są już sprawdzone, teraz wracają na zmianę. Dochodzą makaron, batat i placuszki. Rozdrabniaj mniej: widelec zamiast blendera.',
    mm: 'Karmienia piersią na żądanie.',
    sniadanie: 'manna-orzech kaszka-zelazo jajko jogurt-jablko owsianka-laskowa-jablko kaszka-banan placuszki-banan',
    obiad: 'indyk dorsz hummus makaron soczewica batat-tahini wolowina-brokul',
  },
  {
    title: 'Trzy posiłki',
    goal: 'Dochodzi podwieczorek. Dużo okazji do samodzielnego jedzenia rączkami.',
    mm: 'Posiłki stałe zaczynają zastępować część mleka. Obserwuj apetyt.',
    sniadanie: 'kaszka-zelazo jajko owsianka manna-orzech omlet kaszka-banan jogurt-jablko',
    obiad: 'losos pulpety soczewica-kalafior gulasz ciecierzyca-marchew burak wolowina',
    podwieczorek: 'banan jogurt-borowki jablko awokado jaglanka jablko banan',
  },
  {
    title: 'Jedzenie rączkami',
    goal: 'Placuszki, hummus i makaron. Ryba dwa razy, strączki dwa razy, mięso trzy razy w tygodniu.',
    mm: 'Mleko mamy nadal jest podstawą, posiłki stałe je uzupełniają.',
    sniadanie: 'owsianka-laskowa-jablko kaszka-zelazo placuszki-jablko jogurt-jablko manna-orzech jajko kaszka-banan',
    obiad: 'indyk dorsz hummus wolowina-brokul soczewica makaron losos',
    podwieczorek: 'banan jablko awokado jaglanka jogurt-borowki jablko banan',
  },
  {
    title: 'Pełny rytm dnia',
    goal: 'Trzy urozmaicone posiłki, źródło żelaza codziennie. Sprawdzone alergeny wracają co tydzień.',
    mm: 'Mleko mamy nadal jest podstawą, posiłki stałe je uzupełniają.',
    sniadanie: 'manna-orzech kaszka-zelazo omlet owsianka-laskowa-jablko jogurt-jablko kaszka-banan placuszki-jablko',
    obiad: 'gulasz dorsz soczewica jarzynowa ciecierzyca-marchew batat-tahini pulpety',
    podwieczorek: 'jablko jogurt-borowki banan awokado jaglanka jablko placuszki-banan',
  },
  {
    title: 'Seler i nowe dodatki',
    goal: 'Dochodzą ryż, seler, kurczak, groszek i pasta migdałowa. Seler to alergen, więc pierwszy raz tylko odrobina. Migdały to inny orzech niż laskowe, traktuj je jak osobną nowość.',
    mm: 'Mleko mamy nadal jest podstawą, karmienia na żądanie.',
    sniadanie: 'manna-orzech ryz-banan kaszka-zelazo jajko kaszka-zelazo owsianka-migdal kaszka-banan',
    obiad: 'hummus indyk zupa-selerowa wolowina-brokul kurczak-ryz soczewica losos-groszek',
    podwieczorek: 'jablko jogurt-borowki banan jaglanka jablko awokado jogurt-jablko',
  },
  {
    title: 'Tofu, fasola i kasza gryczana',
    goal: 'Pierwszego dnia tofu, czyli soja: ostatni nowy alergen w planie. Potem wieprzowina, mango, kasza gryczana i biała fasola.',
    mm: 'Mleko mamy nadal jest podstawą, karmienia na żądanie.',
    sniadanie: 'jajko kaszka-zelazo ryz-orzech jogurt-jablko owsianka-laskowa-jablko kaszka-zelazo kaszka-banan',
    obiad: 'tofu-brokul dorsz klopsiki soczewica-kalafior gryczana-wolowina marchew-tahini fasola-passata',
    podwieczorek: 'banan jablko jogurt-borowki mango awokado placuszki-banan jablko',
  },
  {
    title: 'Pstrąg, twarożek i kiwi',
    goal: 'Burak i pietruszka są jeszcze w sezonie do końca kwietnia, potem znikają z planu. Pasta z nerkowców to kolejny osobny orzech.',
    mm: 'Mleko mamy nadal jest podstawą, karmienia na żądanie.',
    sniadanie: 'kaszka-banan jajko manna-orzech kaszka-zelazo twarog-banan jaglanka-nerkowiec kaszka-zelazo',
    obiad: 'burak jarzynowa hummus pstrag wolowina tofu-brokul zupa-selerowa',
    podwieczorek: 'jablko kiwi banan jogurt-jablko mango awokado jogurt-borowki',
  },
  {
    title: 'Chleb i szparagi',
    goal: 'Zaczyna się sezon na szparagi. Chleb podawaj w paskach, lekko podpieczony, i wybieraj ten z małą ilością soli.',
    mm: 'Mleko mamy nadal jest podstawą, karmienia na żądanie.',
    sniadanie: 'chleb-jajko kaszka-zelazo owsianka-migdal szparagi-jajko ryz-orzech kaszka-banan jogurt-jablko',
    obiad: 'indyk losos gryczana-wolowina soczewica-passata klopsiki kurczak-ryz hummus-marchew',
    podwieczorek: 'mango jablko twarog-banan banan kiwi jogurt-borowki placuszki-jablko',
  },
  {
    title: 'Tydzień bez nowości',
    goal: 'Same sprawdzone produkty. To dobry moment, żeby wrócić do smaków, które wcześniej nie wchodziły, i podawać większe grudki.',
    mm: 'Mleko mamy nadal jest podstawą, karmienia na żądanie.',
    sniadanie: 'manna-orzech jajko kaszka-zelazo jaglanka-nerkowiec omlet kaszka-banan owsianka',
    obiad: 'fasola-passata tofu-brokul dorsz makaron soczewica batat-tahini wolowina-brokul',
    podwieczorek: 'jogurt-jablko banan awokado jablko jogurt-borowki mango kiwi',
  },
  {
    title: 'Dochodzi kolacja',
    goal: 'Czwarty, mały posiłek wieczorem. Jeśli dziecko nie jest głodne, pomiń go lub podwieczorek.',
    mm: 'Mleko mamy nadal jest podstawą, karmienia na żądanie.',
    sniadanie: 'kaszka-zelazo szparagi-jajko owsianka-laskowa-jablko jogurt-jablko kaszka-banan manna-orzech twarog-banan',
    obiad: 'pstrag zupa-groszek-indyk soczewica-kalafior gulasz zupa-selerowa ciecierzyca-marchew klopsiki',
    podwieczorek: 'jablko mango banan kiwi jogurt-borowki jablko awokado',
    kolacja: 'chleb-jajko jaglanka chleb-hummus ryz-banan omlet placuszki-banan kaszka-zelazo',
  },
  {
    title: 'Truskawki',
    goal: 'Truskawki pierwszego dnia, na razie mrożone albo już świeże krajowe. Kawałki mogą być większe, ale nadal miękkie.',
    mm: 'Mleko mamy nadal jest podstawą, karmienia na żądanie.',
    sniadanie: 'owsianka-migdal kaszka-zelazo ryz-orzech jajko kaszka-banan jogurt-jablko szparagi-jajko',
    obiad: 'hummus-marchew kurczak-ryz tofu-brokul losos-groszek gryczana-wolowina soczewica-passata pulpety',
    podwieczorek: 'truskawki banan jablko mango jogurt-truskawki awokado kiwi',
    kolacja: 'chleb-jajko jaglanka twarog-banan kaszka-zelazo placuszki-jablko chleb-hummus ryz-banan',
  },
  {
    title: 'Jedzenie z rodzinnego stołu',
    goal: 'Cukinia zastępuje jabłka, których sezon się kończy. Coraz więcej posiłków możesz gotować wspólnie, bez soli w porcji dziecka. Plan się tu kończy: zobacz „Co po 16 tygodniach” w zakładce Bezpieczeństwo.',
    mm: 'Mleko mamy nadal jest podstawą, karmienia na żądanie.',
    sniadanie: 'jogurt-jablko kaszka-truskawki manna-orzech jajko jogurt-truskawki jaglanka-nerkowiec kaszka-banan',
    obiad: 'wolowina makaron-cukinia pstrag fasola-passata zupa-selerowa klopsiki tofu-brokul',
    podwieczorek: 'banan mango truskawki awokado kiwi jogurt-borowki truskawki',
    kolacja: 'chleb-jajko twarog-banan chleb-hummus placki-cukinia kaszka-banan omlet szparagi-jajko',
  },
]

/** Przepisy z drugiej wersji planu (tygodnie 1–8), do przeniesienia zapisanych danych. */
export const LEGACY_PLAN_V2: Record<string, string[]> = {
  sniadanie: [
    '',
    '',
    'jajko kaszka-zelazo jablko gruszka jajko kaszka-zelazo jaglanka',
    'manna jajko gruszka kaszka-zelazo banan jajko kaszka-zelazo',
    'manna-orzech kaszka-zelazo owsianka jajko jogurt kaszka-zelazo manna-orzech',
    'kaszka-zelazo jajko jogurt manna-orzech omlet kaszka-zelazo placuszki-banan',
    'owsianka-laskowa kaszka-zelazo placuszki-jablko jogurt manna-orzech kaszka-zelazo jajko',
    'manna-orzech kaszka-zelazo owsianka-laskowa jajko jogurt omlet placuszki-jablko',
  ],
  obiad: [
    'marchew wolowina-solo wolowina-solo brokul indyk-solo wolowina-solo indyk-solo',
    'jajko jablko kaszka-zelazo soczewica wolowina-brokul wolowina kaszka-zelazo',
    'wolowina burak indyk soczewica wolowina-brokul pietruszka indyk',
    'wolowina indyk soczewica losos wolowina indyk pietruszka',
    'indyk losos wolowina soczewica wolowina-brokul burak jarzynowa',
    'marchew-tahini wolowina pulpety soczewica wolowina-brokul dorsz jarzynowa',
    'wolowina losos indyk hummus pulpety kalafior soczewica',
    'makaron dorsz gulasz hummus jarzynowa wolowina-brokul pulpety',
  ],
  podwieczorek: [
    '',
    '',
    '',
    '',
    '',
    'jablko banan gruszka jogurt-borowki jaglanka gruszka jablko',
    'banan jablko gruszka jablko gruszka banan jogurt-borowki',
    'jablko jogurt-borowki gruszka banan jaglanka jablko placuszki-banan',
  ],
}

/** Przepisy z pierwszej wersji planu (tygodnie 1–8). Służą tylko do przeniesienia zapisanych danych. */
export const LEGACY_PLAN: Record<string, string[]> = {
  sniadanie: [
    '',
    '',
    'jajko jablko jaglanka gruszka jajko banan jaglanka',
    'manna jajko gruszka manna awokado jajko jaglanka',
    'manna-orzech jajko owsianka gruszka jogurt owsianka manna-orzech',
    'owsianka jajko jogurt manna-orzech omlet owsianka placuszki-banan',
    'owsianka-laskowa jajko placuszki-jablko jogurt manna-orzech omlet owsianka',
    'manna-orzech jajko owsianka-laskowa placuszki-jablko jogurt omlet placuszki-banan',
  ],
  obiad: [
    'marchew marchew dynia dynia brokul brokul marchew-ziemniak',
    'batat cukinia indyk brokul zupa-dynia indyk jablko',
    'indyk wolowina brokul zupa-dynia pietruszka wolowina kalafior',
    'batat wolowina indyk losos zupa-dynia pietruszka burak',
    'indyk losos wolowina soczewica brokul jarzynowa batat',
    'batat-tahini losos pulpety soczewica wolowina dorsz jarzynowa',
    'pulpety dorsz indyk hummus wolowina losos soczewica',
    'makaron dorsz gulasz hummus jarzynowa losos pulpety',
  ],
  podwieczorek: [
    '',
    '',
    '',
    '',
    '',
    'jablko banan gruszka jaglanka awokado jablko gruszka',
    'banan jablko gruszka awokado jablko jogurt-borowki placuszki-banan',
    'jablko jogurt-borowki gruszka awokado banan jablko gruszka',
  ],
}

const PREP: { title: string; hint: string; items?: Ingredient[] }[] = [
  { title: 'Omów start z pediatrą', hint: 'Zapytaj o gotowość dziecka, alergeny i witaminę D oraz o żelazo: czy przy karmieniu piersią potrzebne jest badanie lub suplement.' },
  { title: 'Przygotuj krzesełko', hint: 'Dziecko siedzi prosto, z podparciem stóp. Wypróbuj bez jedzenia.' },
  {
    title: 'Skompletuj akcesoria', hint: 'Łyżeczki, śliniaki, otwarty kubeczek i pojemniki do mrożenia.',
    items: [
      { productId: 'lyzeczki', amount: 2 }, { productId: 'sliniak', amount: 2 },
      { productId: 'kubek', amount: 1 }, { productId: 'pojemniki', amount: 1 },
    ],
  },
  { title: 'Powtórz pierwszą pomoc przy zadławieniu', hint: 'Najlepiej na kursie. Skrót jest w zakładce Bezpieczeństwo.' },
  { title: 'Przećwicz sprzęt', hint: 'Ugotuj marchewkę na parze i sprawdź test palców. Zmiksuj porcję w robocie.' },
  { title: 'Wspólne siedzenie przy stole', hint: 'Niech dziecko patrzy, jak jecie, i pobawi się łyżeczką.' },
  { title: 'Zrób zakupy na pierwszy tydzień', hint: 'Lista na tydzień 1 czeka w zakładce Zakupy.' },
]

const day = (meals: Meal[]): Day => ({ meals, note: '' })

export function seedWeeks(): Week[] {
  const prep: Week = {
    id: 'w0',
    title: 'Przygotowania',
    goal: 'Tydzień przed startem. Dziecko pije tylko mleko mamy, a Wy przygotowujecie kuchnię.',
    days: PREP.map((p, d) =>
      day([
        { id: `w0d${d}-prep`, slot: 'przygotowanie', note: '', done: false, ...p },
        { id: `w0d${d}-mm`, slot: 'mm', title: 'Karmienie piersią', hint: 'Na żądanie, jak dotąd.', note: '', done: false },
      ]),
    ),
  }
  const weeks = SEED.map((w, n): Week => {
    const id = `w${n + 1}`
    return {
      id,
      title: w.title,
      goal: w.goal,
      days: Array.from({ length: 7 }, (_, d) => {
        const meals: Meal[] = [
          { id: `${id}d${d}-mm`, slot: 'mm', title: 'Karmienie piersią', hint: w.mm, note: '', done: false },
        ]
        for (const slot of ['sniadanie', 'obiad', 'podwieczorek', 'kolacja'] as const) {
          const recipeId = w[slot]?.split(' ')[d]
          if (recipeId) meals.push({ id: `${id}d${d}-${slot}`, slot, recipeId, note: '', done: false })
        }
        return day(meals)
      }),
    }
  })
  return [prep, ...weeks]
}

export function initialState(): AppState {
  return {
    version: 4,
    // Prawdziwe dane wpisuje się przy pierwszym uruchomieniu.
    settings: {
      birthDate: '2026-01-01', startDate: null, mode: 'both', configured: false, feeding: 'breast',
      equipment: { kenwood: true, para: true, piekarnik: true, airfryer: true }, avoid: {},
    },
    readiness: {},
    weeks: seedWeeks(),
    log: [],
    customItems: [],
    shopping: {},
  }
}

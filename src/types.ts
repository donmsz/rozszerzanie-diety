export type Mode = 'blw' | 'spoon' | 'both'
export type Feeding = 'breast' | 'formula' | 'mixed'
export type ServingForm = 'blw' | 'spoon'

export type Dept = 'warzywa-owoce' | 'nabial-jaja' | 'mieso-ryby' | 'suche' | 'inne'
export type Unit = 'g' | 'ml' | 'szt.'
export type AllergenId =
  | 'jajko' | 'gluten' | 'mleko' | 'ryba' | 'orzeszki' | 'orzechy' | 'sezam' | 'soja' | 'seler'

export interface Product {
  id: string
  name: string
  dept: Dept
  unit: Unit
  /** Typowa wielkość opakowania; bez niej lista podaje samą ilość. */
  pack?: number
  /** Duże opakowanie, starcza na wiele tygodni. */
  staple?: boolean
  /** Dodatek lub coś, co jest w domu: nie liczy się jako „nowość”. */
  base?: boolean
  /** Nie trafia na listę zakupów (woda, mleko mamy). */
  atHome?: boolean
  /** Dobre źródło żelaza. Jajko pominięte, bo żelazo słabo się z niego wchłania. */
  iron?: boolean
  allergen?: AllergenId
  /** Miesiące [od, do], gdy jest świeży krajowy lub z przechowalni; może przechodzić przez Nowy Rok. */
  season?: [number, number]
  /** Poza sezonem dobrze zastępuje go mrożony. */
  frozen?: boolean
  hint?: string
}

export type Equipment = 'kenwood' | 'para' | 'piekarnik' | 'airfryer'
export type Category = 'warzywa' | 'owoce' | 'kasze' | 'mieso-ryby' | 'jaja-nabial' | 'straczki'

export interface Ingredient {
  productId: string
  amount: number
}

export interface Recipe {
  id: string
  name: string
  category: Category
  minutes: number
  /** Na ile posiłków dziecka starcza podana ilość składników. */
  portions: number
  ingredients: Ingredient[]
  blw: string
  spoon: string
  equipment: Partial<Record<Equipment, string>>
  tip?: string
}

export type Slot = 'przygotowanie' | 'mm' | 'sniadanie' | 'obiad' | 'podwieczorek' | 'kolacja'

export interface Meal {
  id: string
  slot: Slot
  recipeId?: string
  /** Nazwa własna; bez niej używana jest nazwa przepisu. */
  title?: string
  /** Wskazówka z planu startowego. */
  hint?: string
  note: string
  /** Nadpisuje domyślny tryb podania z ustawień. */
  mode?: Mode
  done: boolean
  /** Dodatkowe zakupy niezwiązane z przepisem (np. wyposażenie). */
  items?: Ingredient[]
}

export interface Day {
  meals: Meal[]
  note: string
}

export interface Week {
  id: string
  title: string
  goal: string
  /** 7 dni, od daty startu planu. Tydzień 0 wypada przed startem. */
  days: Day[]
}

export type Verdict = 'ok' | 'wysypka' | 'brzuszek' | 'inne'

export interface LogEntry {
  id: string
  date: string
  productId?: string
  label: string
  form: ServingForm
  verdict: Verdict
  note: string
  /** Reakcja wyjaśniona z lekarzem: ostrzeżenia w planie znikają. */
  resolved: boolean
}

export interface CustomItem {
  id: string
  name: string
  dept: Dept
}

export interface AppState {
  version: 4
  settings: {
    birthDate: string
    /** null = data wyliczona z daty urodzenia. */
    startDate: string | null
    mode: Mode
    /** False do końca pierwszej konfiguracji; data urodzenia jest wtedy tylko zastępcza. */
    configured: boolean
    feeding: Feeding
    equipment: Record<Equipment, boolean>
    /** Produkty, których dziecko nie dostaje. Mapa zamiast listy, żeby zmiany z dwóch urządzeń się łączyły. */
    avoid: Record<string, true>
  }
  readiness: Record<string, boolean>
  weeks: Week[]
  log: LogEntry[]
  customItems: CustomItem[]
  /** Klucz: `${weekId}:${productId}` albo `custom:${itemId}`. */
  shopping: Record<string, 'bought' | 'cleared'>
}

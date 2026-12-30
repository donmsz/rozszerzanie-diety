import type { AllergenId, Dept, Product } from '../types'

export const DEPTS: Record<Dept, string> = {
  'warzywa-owoce': 'Warzywa i owoce',
  'nabial-jaja': 'Nabiał i jaja',
  'mieso-ryby': 'Mięso i ryby',
  suche: 'Suche i kasze',
  inne: 'Inne',
}

export const ALLERGENS: Record<AllergenId, { name: string; how: string }> = {
  jajko: { name: 'Jajko kurze', how: 'Zawsze dobrze ścięte (na twardo, w omlecie). Nigdy surowe ani na miękko.' },
  gluten: { name: 'Gluten (zboża)', how: 'Kasza manna, płatki owsiane, makaron. Na początku małe ilości.' },
  mleko: { name: 'Białko mleka krowiego', how: 'Jogurt naturalny bez cukru. Przy karmieniu piersią to zwykle pierwszy bezpośredni kontakt dziecka z tym białkiem.' },
  ryba: { name: 'Ryba', how: 'Łosoś, dorsz: dobrze upieczone, dokładnie sprawdzone pod kątem ości.' },
  orzeszki: { name: 'Orzeszki ziemne', how: 'Gładkie masło 100% orzeszków, rozprowadzone w kaszce. Nigdy całe orzeszki ani masło prosto z łyżki.' },
  orzechy: { name: 'Orzechy (laskowe i inne)', how: 'Gładka pasta 100% orzechów, rozprowadzona w kaszce. Każdy gatunek orzecha to osobna nowość.' },
  sezam: { name: 'Sezam', how: 'Tahini rozprowadzone w puree lub hummusie.' },
  soja: { name: 'Soja', how: 'Np. miękkie tofu naturalne. W planie jest od tygodnia 10.' },
  seler: { name: 'Seler', how: 'Ugotowany, np. w zupie jarzynowej. W planie jest od tygodnia 9.' },
}

const list: Product[] = [
  // Warzywa i owoce
  { id: 'marchew', name: 'Marchew', dept: 'warzywa-owoce', unit: 'g', season: [1, 12] },
  { id: 'dynia', name: 'Dynia hokkaido lub piżmowa', dept: 'warzywa-owoce', unit: 'g', season: [9, 2], hint: 'Poza sezonem może jej nie być: weź batata albo mrożoną.' },
  { id: 'batat', name: 'Batat', dept: 'warzywa-owoce', unit: 'g', hint: 'Zwykle z importu.' },
  { id: 'brokul', name: 'Brokuł', dept: 'warzywa-owoce', unit: 'g', season: [6, 11], frozen: true, pack: 500, hint: 'Mrożony też jest dobry.' },
  { id: 'kalafior', name: 'Kalafior', dept: 'warzywa-owoce', unit: 'g', season: [6, 11], frozen: true, hint: 'Mrożony też jest dobry.' },
  { id: 'cukinia', name: 'Cukinia', dept: 'warzywa-owoce', unit: 'g', season: [6, 10] },
  { id: 'ziemniak', name: 'Ziemniaki', dept: 'warzywa-owoce', unit: 'g', season: [1, 12] },
  { id: 'pietruszka', name: 'Pietruszka (korzeń)', dept: 'warzywa-owoce', unit: 'g', season: [8, 4] },
  { id: 'burak', name: 'Burak', dept: 'warzywa-owoce', unit: 'g', season: [7, 4] },
  { id: 'jablko', name: 'Jabłka', dept: 'warzywa-owoce', unit: 'szt.', season: [8, 5] },
  { id: 'gruszka', name: 'Gruszki', dept: 'warzywa-owoce', unit: 'szt.', season: [8, 1], hint: 'Wybieraj miękkie, dojrzałe.' },
  { id: 'banan', name: 'Banany', dept: 'warzywa-owoce', unit: 'szt.', hint: 'Import, w sklepach przez cały rok.' },
  { id: 'awokado', name: 'Awokado', dept: 'warzywa-owoce', unit: 'szt.', hint: 'Ma lekko uginać się pod palcem.' },
  { id: 'borowki', name: 'Borówki amerykańskie', dept: 'warzywa-owoce', unit: 'g', season: [7, 9], frozen: true, pack: 250, hint: 'Mrożone też są dobre.' },
  { id: 'seler', name: 'Seler (korzeń)', dept: 'warzywa-owoce', unit: 'g', season: [1, 12], allergen: 'seler' },
  { id: 'groszek', name: 'Groszek zielony', dept: 'warzywa-owoce', unit: 'g', season: [6, 7], frozen: true, pack: 450, hint: 'Mrożony też jest dobry. Nie konserwowy, bo ma sól.' },
  { id: 'szparagi', name: 'Szparagi zielone', dept: 'warzywa-owoce', unit: 'g', season: [5, 6], pack: 500 },
  { id: 'truskawki', name: 'Truskawki', dept: 'warzywa-owoce', unit: 'g', season: [6, 7], frozen: true, hint: 'Mrożone też są dobre.' },
  { id: 'mango', name: 'Mango', dept: 'warzywa-owoce', unit: 'szt.', hint: 'Import. Ma być miękkie i pachnieć.' },
  { id: 'kiwi', name: 'Kiwi', dept: 'warzywa-owoce', unit: 'szt.', hint: 'Dojrzałe, miękkie. Zwykle z importu.' },
  { id: 'koperek', name: 'Koperek', dept: 'warzywa-owoce', unit: 'g', pack: 25, base: true },
  // Nabiał i jaja
  { id: 'jajko', name: 'Jajka (rozmiar M)', dept: 'nabial-jaja', unit: 'szt.', pack: 10, allergen: 'jajko', hint: 'Zerówki lub jedynki.' },
  { id: 'jogurt', name: 'Jogurt naturalny bez cukru', dept: 'nabial-jaja', unit: 'g', pack: 400, allergen: 'mleko', hint: 'W składzie tylko mleko i kultury bakterii.' },
  { id: 'twarog', name: 'Twaróg półtłusty', dept: 'nabial-jaja', unit: 'g', pack: 250, allergen: 'mleko', hint: 'Bez soli, z mleka pasteryzowanego.' },
  { id: 'tofu', name: 'Tofu naturalne', dept: 'nabial-jaja', unit: 'g', pack: 180, iron: true, allergen: 'soja', hint: 'Nie wędzone i nie marynowane.' },
  // Mięso i ryby
  { id: 'indyk', name: 'Mięso z indyka (udziec lub filet)', dept: 'mieso-ryby', unit: 'g', iron: true, pack: 500, hint: 'Podziel na porcje i zamroź w dniu zakupu.' },
  { id: 'wolowina', name: 'Wołowina (udziec lub chuda mielona)', dept: 'mieso-ryby', unit: 'g', iron: true, pack: 400, hint: 'Bez dodatku soli. Podziel na porcje i zamroź.' },
  { id: 'kurczak', name: 'Kurczak (udo bez kości lub filet)', dept: 'mieso-ryby', unit: 'g', pack: 500, hint: 'Podziel na porcje i zamroź w dniu zakupu.' },
  { id: 'wieprzowina', name: 'Wieprzowina (szynka lub chuda mielona)', dept: 'mieso-ryby', unit: 'g', iron: true, pack: 400, hint: 'Surowa, nie wędlina. Bez dodatku soli.' },
  { id: 'pstrag', name: 'Pstrąg (filet)', dept: 'mieso-ryby', unit: 'g', pack: 250, allergen: 'ryba', hint: 'Nie wędzony. Ma drobne ości, sprawdź dokładnie.' },
  { id: 'losos', name: 'Łosoś (świeży lub mrożony filet)', dept: 'mieso-ryby', unit: 'g', pack: 250, allergen: 'ryba', hint: 'Nie wędzony. Sprawdź ości.' },
  { id: 'dorsz', name: 'Dorsz (filet, może być mrożony)', dept: 'mieso-ryby', unit: 'g', pack: 400, allergen: 'ryba', hint: 'Bez panierki i soli. Sprawdź ości.' },
  // Suche
  { id: 'jaglana', name: 'Kasza jaglana', dept: 'suche', unit: 'g', pack: 400, staple: true },
  { id: 'kaszka-zelazo', name: 'Kaszka dla niemowląt wzbogacona w żelazo', dept: 'suche', unit: 'g', pack: 180, iron: true, hint: 'Żelazo w składzie, bez cukru, bezglutenowa i bezmleczna. Gdy nie ma jej w sklepie, szukaj w drogerii.' },
  { id: 'manna', name: 'Kasza manna', dept: 'suche', unit: 'g', pack: 500, staple: true, allergen: 'gluten' },
  { id: 'owsiane', name: 'Płatki owsiane (górskie lub błyskawiczne)', dept: 'suche', unit: 'g', pack: 500, staple: true, allergen: 'gluten', hint: 'Bez cukru i dodatków.' },
  { id: 'maka', name: 'Mąka pszenna', dept: 'suche', unit: 'g', pack: 1000, staple: true, allergen: 'gluten' },
  { id: 'makaron', name: 'Makaron pszenny świderki', dept: 'suche', unit: 'g', pack: 500, staple: true, allergen: 'gluten', hint: 'Bez jajek w składzie albo z jajkiem, jeśli jest już sprawdzone.' },
  { id: 'soczewica', name: 'Soczewica czerwona', dept: 'suche', unit: 'g', iron: true, pack: 400, staple: true },
  { id: 'ciecierzyca', name: 'Ciecierzyca konserwowa', dept: 'suche', unit: 'g', iron: true, pack: 240, hint: 'Najlepiej bez soli. Przepłucz pod bieżącą wodą.' },
  { id: 'fasola', name: 'Biała fasola konserwowa', dept: 'suche', unit: 'g', iron: true, pack: 240, hint: 'Najlepiej bez soli. Przepłucz pod bieżącą wodą.' },
  { id: 'ryz', name: 'Ryż biały', dept: 'suche', unit: 'g', pack: 1000, staple: true, hint: 'Podawaj na zmianę z innymi kaszami, nie codziennie.' },
  { id: 'gryczana', name: 'Kasza gryczana niepalona', dept: 'suche', unit: 'g', pack: 400, staple: true },
  { id: 'chleb', name: 'Chleb pszenno-żytni', dept: 'suche', unit: 'g', pack: 500, allergen: 'gluten', hint: 'Krótki skład, jak najmniej soli, bez miodu i całych ziaren.' },
  { id: 'pasta-migdalowa', name: 'Pasta migdałowa 100% (gładka)', dept: 'suche', unit: 'g', pack: 200, staple: true, allergen: 'orzechy', hint: 'Bywa tylko okresowo. Bez soli i cukru.' },
  { id: 'pasta-nerkowiec', name: 'Pasta z nerkowców 100% (gładka)', dept: 'suche', unit: 'g', pack: 200, staple: true, allergen: 'orzechy', hint: 'Bywa tylko okresowo. Bez soli i cukru.' },
  { id: 'passata', name: 'Passata pomidorowa', dept: 'suche', unit: 'g', pack: 500, hint: '100% pomidorów, bez soli.' },
  { id: 'maslo-orzechowe', name: 'Masło orzechowe 100% (gładkie)', dept: 'suche', unit: 'g', pack: 350, staple: true, allergen: 'orzeszki', hint: 'Bez soli, cukru i oleju palmowego.' },
  { id: 'pasta-laskowa', name: 'Pasta z orzechów laskowych 100% (gładka)', dept: 'suche', unit: 'g', pack: 200, staple: true, allergen: 'orzechy', hint: 'Bywa tylko okresowo. Nie krem czekoladowy.' },
  { id: 'tahini', name: 'Tahini (pasta sezamowa 100%)', dept: 'suche', unit: 'g', pack: 300, staple: true, allergen: 'sezam', hint: 'Bywa tylko okresowo.' },
  { id: 'olej', name: 'Olej rzepakowy', dept: 'suche', unit: 'ml', pack: 1000, staple: true, base: true },
  // Inne
  { id: 'lyzeczki', name: 'Miękkie łyżeczki silikonowe', dept: 'inne', unit: 'szt.', base: true, hint: 'Artykuły dziecięce bywają w ofercie okresowej.' },
  { id: 'sliniak', name: 'Śliniak z kieszonką', dept: 'inne', unit: 'szt.', base: true },
  { id: 'kubek', name: 'Mały otwarty kubeczek', dept: 'inne', unit: 'szt.', base: true },
  { id: 'pojemniki', name: 'Pojemniki lub foremki do mrożenia porcji', dept: 'inne', unit: 'szt.', base: true },
  // W domu
  { id: 'mm', name: 'Odciągnięte mleko mamy (lub woda)', dept: 'inne', unit: 'ml', base: true, atHome: true },
  { id: 'woda', name: 'Woda', dept: 'inne', unit: 'ml', base: true, atHome: true },
]

export const PRODUCTS = list
export const productById = new Map(list.map((p) => [p.id, p]))

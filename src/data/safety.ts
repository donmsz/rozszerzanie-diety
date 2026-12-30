export const READINESS = [
  { id: 'siedzenie', label: 'Siedzi z podparciem i stabilnie trzyma głowę', hint: 'Do BLW dziecko powinno utrzymać prostą pozycję w krzesełku, bez osuwania się na boki.' },
  { id: 'odruch', label: 'Nie wypycha już jedzenia językiem', hint: 'Odruch wypychania zanika stopniowo. Jeśli wciąż jest silny, odczekaj kilka dni.' },
  { id: 'zainteresowanie', label: 'Interesuje się jedzeniem', hint: 'Śledzi wzrokiem posiłek, otwiera buzię, sięga do talerza.' },
  { id: 'koordynacja', label: 'Koordynuje rękę i oko', hint: 'Chwyta przedmiot i trafia nim do buzi.' },
]

export const SAFETY: { title: string; tone?: 'alert'; points: string[] }[] = [
  {
    title: 'Dzwoń pod 112, gdy po jedzeniu',
    tone: 'alert',
    points: [
      'dziecko ma trudność z oddychaniem, świszczący oddech, chrypkę lub uporczywy kaszel,',
      'puchną mu wargi, język lub twarz,',
      'nagle blednie, wiotczeje, robi się senne lub traci przytomność,',
      'gwałtownie wymiotuje i jednocześnie ma pokrzywkę albo wygląda na chore.',
    ],
  },
  {
    title: 'Zadławienie: pierwsza pomoc',
    tone: 'alert',
    points: [
      'Krztuszenie się (głośny kaszel, czerwona twarz) to odruch obronny. Pozwól dziecku kaszleć i nie wkładaj palców do buzi.',
      'Jeśli dziecko nie może kaszleć, płakać ani oddychać: ułóż je na przedramieniu głową w dół i uderz do 5 razy między łopatki.',
      'Gdy to nie pomoże: do 5 uciśnięć klatki piersiowej dwoma palcami, na przemian z uderzeniami. Niech ktoś dzwoni pod 112.',
      'Jeśli dziecko straci przytomność, zadzwoń pod 112 i zacznij resuscytację.',
      'Przed startem warto przejść kurs pierwszej pomocy niemowlęciu. Ten opis go nie zastąpi.',
    ],
  },
  {
    title: 'Czego nie podawać przed 1. urodzinami',
    points: [
      'Miodu, także w wypiekach (ryzyko botulizmu niemowlęcego).',
      'Soli i kostek rosołowych; cukru, syropów i słodzonych produktów.',
      'Soków i słodkich napojów. Do picia woda.',
      'Mleka krowiego jako głównego napoju. Mały dodatek nabiału do potraw to co innego.',
      'Surowych jaj, mięsa i ryb oraz serów z niepasteryzowanego mleka.',
      'Napojów ryżowych oraz dużych ryb drapieżnych (rekin, miecznik).',
    ],
  },
  {
    title: 'Bezpieczne kształty przy BLW',
    points: [
      'Test palców: kawałek ma się łatwo rozgnieść między kciukiem a palcem wskazującym.',
      'Na start słupki długości i grubości palca dorosłego, tak by wystawały z piąstki.',
      'Twarde warzywa i jabłka zawsze ugotowane lub upieczone, nigdy surowe w kawałkach.',
      'Winogrona i pomidorki krój wzdłuż na ćwiartki, borówki rozgniataj.',
      'Bez całych orzechów, popcornu, plasterków parówki i łyżek gęstego masła orzechowego.',
    ],
  },
  {
    title: 'Przy stole',
    points: [
      'Dziecko siedzi prosto, a dorosły jest cały czas obok i patrzy.',
      'Bez jedzenia na leżąco, w foteliku samochodowym, w ruchu i przed ekranem.',
      'Ty decydujesz co i kiedy, dziecko decyduje czy i ile zje.',
      'Sprawdź temperaturę, a rybę przejrzyj palcami, czy nie ma ości.',
    ],
  },
  {
    title: 'Mleko nadal jest podstawą',
    points: [
      'W pierwszym roku mleko mamy pozostaje bazą żywienia. Posiłki stałe je uzupełniają i dopiero stopniowo zastępują część karmień.',
      'Karm na żądanie, tak jak dotąd. Odciągniętego mleka nie gotuj: dodawaj je do przestudzonego jedzenia.',
      'Do posiłków stałych proponuj wodę z otwartego kubeczka.',
      'Podawaj witaminę D codziennie. Polskie zalecenia dla dzieci karmionych piersią to 400 IU, a po 6. miesiącu 400–600 IU. Dawkę ustal z pediatrą.',
    ],
  },
  {
    title: 'Żelazo od pierwszych dni',
    points: [
      'Zapasy żelaza z ciąży kończą się około 4.–6. miesiąca, a mleko mamy ma go mało. Ponad 90% zapotrzebowania muszą potem pokryć posiłki stałe.',
      'Najlepiej wchłania się żelazo z mięsa. Drugie w kolejności są kaszki wzbogacone w żelazo, soczewica i ciecierzyca.',
      'Do kaszki i strączków dodaj coś z witaminą C: brokuł, kalafior, paprykę lub owoce.',
      'Jogurt podawaj o innej porze niż posiłek z żelazem, bo wapń utrudnia wchłanianie. Herbaty nie podawaj wcale.',
      'Wątróbki nie ma w planie, bo ma bardzo dużo witaminy A. Zapytaj pediatrę, zanim ją podasz.',
      'Kropli z żelazem nie podawaj na własną rękę, nadmiar szkodzi. O badanie lub suplement zapytaj pediatrę, zwłaszcza po porodzie przed terminem lub przy niskiej masie urodzeniowej.',
    ],
  },
  {
    title: 'Jak wprowadzać nowe produkty',
    points: [
      'Najwyżej jeden nowy produkt dziennie, za pierwszym razem 2–3 łyżeczki. Alergeny ostrożniej, patrz niżej.',
      'Zacznij od pojedynczych produktów. Łącz dopiero te, po których nic się nie działo.',
      'Nowości podawaj przed południem, raczej po karmieniu niż przed nim.',
    ],
  },
  {
    title: 'Co po 16 tygodniach',
    points: [
      'Szesnaście tygodni to długość planu, a nie granica. W tym czasie sprawdzacie podstawowe produkty i dziewięć alergenów, jeden po drugim.',
      'Potem dziecko może jeść większość domowych dań, o ile są bez soli, cukru i miodu, miękkie i bezpiecznie pokrojone.',
      'Nadal nie wszystko: lista „Czego nie podawać przed 1. urodzinami” obowiązuje do roku, a całe orzechy i inne twarde, okrągłe kawałki są niebezpieczne jeszcze przez kilka lat.',
      'Nowe produkty wprowadzaj dalej po jednym dziennie. Z orzechów w planie są laskowe, migdały i nerkowce. Każdy inny, na przykład włoski, to osobna nowość.',
      'Sprawdzone alergeny podawaj dalej co tydzień. W zakładce Plan możesz dodać kolejne tygodnie.',
    ],
  },
  {
    title: 'Jak wprowadzać alergeny',
    points: [
      'Nie ma potrzeby ich opóźniać, jeśli lekarz nie zalecił inaczej.',
      'Jeden nowy alergen naraz, gdy dziecko jest zdrowe, w domu i wcześniej w ciągu dnia.',
      'Zacznij od odrobiny na czubku łyżeczki. Jeśli przez kilkanaście minut nic się nie dzieje, podaj resztę małej porcji i obserwuj dziecko przez 2 godziny.',
      'Po udanym wprowadzeniu podawaj alergen regularnie, około 1–2 razy w tygodniu.',
      'Przy nasilonym atopowym zapaleniu skóry lub stwierdzonej alergii omów orzeszki i jajko z lekarzem przed pierwszym podaniem.',
    ],
  },
]

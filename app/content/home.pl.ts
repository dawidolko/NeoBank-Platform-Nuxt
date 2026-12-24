// Strona główna, polski.
export default {
  title: 'Demo aplikacji bankowej, w której wszystko działa | NeoBank',
  description: 'Demo aplikacji bankowej na jedno kliknięcie: przelewy, karty, budżety i podgląd obu stron każdej płatności. Pieniądze są udawane, kod otwarty.',
  h1: 'Demo aplikacji bankowej, w której wszystko działa',
  lead: 'Wyślij przelew, zamroź kartę, podziel rachunek. NeoBank zachowuje się jak bank, łącznie z księgami, tylko pieniądze są udawane.',
  second: 'Wejdź jako administrator',
  enterAs: 'Wchodzisz jako Anna, klientka z gotową historią. Bez rejestracji i bez formularza.',
  photo: { alt: 'Dwie filiżanki espresso napełniane w ekspresie', text: 'Jeden rachunek, dwie osoby. Wyślij swoją połowę poniżej.' },
  tiles: {
    title: 'Codzienne sprawy, na próbę',
    text: 'Wybierz sytuację, a demo otworzy się od razu na tym ekranie. Udawanymi pieniędzmi możesz obracać do woli.',
    open: 'Otwórz w demo',
    list: [
      { key: 'exchange', to: '/exchange', title: 'Wymiana walut', text: 'Cztery waluty, obie strony księgowane naraz', alt: 'Tablica kursów w kantorze w Warszawie' },
      { key: 'goals', to: '/goals', title: 'Cele', text: 'Zaokrąglaj płatności kartą i odkładaj na wyjazd', alt: 'Góry i las widziane przez okno samochodu' },
      { key: 'split', to: '/requests', title: 'Podział rachunku', text: 'Równe części, co do grosza', alt: 'Kawa parzona ręcznie przy wspólnym stole' },
      { key: 'cards', to: '/cards', title: 'Karty', text: 'Nowa kanapa w granicach limitu', alt: 'Aksamitna poduszka na żółtej kanapie przy oknie' },
      { key: 'standing', to: '/standing-orders', title: 'Stałe zlecenia', text: 'Czynsz wychodzi sam, co miesiąc', alt: 'Organizer na biurku z kalendarzem i monetami' },
      { key: 'budgets', to: '/budgets', title: 'Budżety', text: 'Ostrzeżenie przy 80% limitu, a nie po fakcie', alt: 'Wieczorna autostrada widziana zza kierownicy' },
    ],
  },
  overview: {
    title: 'Cały miesiąc na jednym ekranie',
    text: 'Saldo z 30 dni, ostatnie płatności, budżety i to, co niedługo trzeba zapłacić. Ułóż bloki po swojemu, a resztę ukryj.',
    alt: 'Przegląd w NeoBanku: wykres salda, konta, ostatnie transakcje i wydatki według kategorii',
  },
  cards: {
    title: 'Sześć kart, Twoje limity',
    text: 'Wybierz wzór i ustaw limit jednej płatności i całego dnia, przełącznik płatności w internecie i przycisk zamrożenia. Już następna płatność się do nich stosuje.',
  },
  spending: {
    title: 'Zobacz, na co idą pieniądze',
    text: 'Każda płatność ma kategorię, którą możesz zmienić. Paski są ułożone od największego i podpisane, poprzedni okres jest zaznaczony, a każdy wykres zamienisz na tabelę.',
    alt: 'Strona wydatków z kategoriami od największej i kolumnami miesięcy',
  },
  phone: {
    title: 'Przelew w trzech krokach',
    text: 'Nic nie wychodzi przed ostatnim spojrzeniem. Na telefonie przelew jest w środku dolnego paska.',
    steps: [
      { title: 'Komu', text: 'Wybierz zapisaną osobę albo wklej numer. IBAN jest sprawdzany w trakcie pisania.', alt: 'Wybór odbiorcy na telefonie' },
      { title: 'Ile', text: 'Zanim pójdziesz dalej, widzisz saldo, które zostanie na koncie.', alt: 'Wpisywanie kwoty i tytułu na telefonie' },
      { title: 'Sprawdź', text: 'Wszystko jeszcze raz na jednym ekranie i dopiero wtedy przycisk, który wysyła.', alt: 'Sprawdzenie przelewu przed wysłaniem na telefonie' },
    ],
  },
  tools: { title: 'Narzędzia bez konta', text: 'Cztery małe narzędzia, które działają w Twojej przeglądarce i niczego nigdzie nie wysyłają.' },
  build: {
    title: 'Otwarty kod',
    text: 'NeoBank to projekt do portfolio, jego autorem jest Dawid Olko. Kod jest publiczny, na licencji MIT.',
    rows: [['Interfejs', 'Nuxt 4, Vue 3, TypeScript'], ['Dane', 'PostgreSQL i Prisma'], ['Kwoty', 'Całe grosze i centy, nigdy ułamki'], ['Księgi', 'Podwójny zapis, sprawdzany osobnym skryptem'], ['Języki', 'Polski i angielski']],
    link: 'Jak zbudowano aplikację',
  },
  blocks: [],
  faq: [
    { q: 'Czy NeoBank to prawdziwy bank?', a: 'Nie. To demonstracja. Nie przechowuje, nie przesyła i nie pożycza prawdziwych pieniędzy, kursy walut są wymyślone, a nadawane numery kont nie należą do klientów żadnego banku.' },
    { q: 'Czy muszę się rejestrować?', a: 'Nie. Jeden przycisk loguje Cię jako klientkę demo, drugi jako administratora. Możesz też [założyć własne konto demo](register) z pustą historią.' },
    { q: 'Czy inni widzą, co robię na koncie demo?', a: 'Tak. Z konta demo korzystają wszyscy, więc nie wpisuj tam niczego prywatnego. Jeśli chcesz mieć miejsce tylko dla siebie, załóż osobne konto demo.' },
    { q: 'Co się dzieje po wysłaniu przelewu?', a: 'Bank w jednym kroku zapisuje minus na jednym koncie i taki sam plus na drugim. Te zapisy otworzysz przy każdej płatności. Więcej na stronie [jak działa księga](ledger).' },
    { q: 'Czy mogę użyć kodu?', a: 'Tak, kod jest otwarty, na licencji MIT. Zacznij od strony [Nuxt i Prisma, przykład](nuxtPrisma), która opisuje budowę projektu.' },
  ],
  related: [],
}

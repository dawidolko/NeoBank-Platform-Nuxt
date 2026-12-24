// Strona główna, polski.
export default {
  title: 'Demo aplikacji bankowej, w której wszystko działa | NeoBank',
  description: 'Demo aplikacji bankowej na jedno kliknięcie: przelewy, karty, budżety i podgląd obu stron każdej płatności. Pieniądze są udawane, kod otwarty.',
  h1: 'Demo aplikacji bankowej, w której wszystko działa',
  lead: 'Wyślij przelew, zamroź kartę, podziel rachunek. NeoBank zachowuje się jak bank, łącznie z księgami, tylko pieniądze są udawane.',
  second: 'Wejdź jako administrator',
  enterAs: 'Wchodzisz jako Anna, klientka z gotową historią. Bez rejestracji i bez formularza.',
  overview: {
    title: 'Cały miesiąc na jednym ekranie',
    text: 'Saldo z 30 dni, ostatnie płatności, budżety i to, co niedługo trzeba zapłacić. Ułóż bloki po swojemu, a resztę ukryj.',
    alt: 'Przegląd w NeoBanku: wykres salda, konta, ostatnie transakcje i wydatki według kategorii',
  },
  cards: {
    title: 'Wybierz kartę, która Ci się podoba, i ustaw limity',
    text: 'Sześć wzorów, limit jednej płatności i całego dnia, przełącznik płatności w internecie i przycisk zamrożenia. Już następna płatność się do nich stosuje.',
  },
  spending: {
    title: 'Zobacz, na co idą pieniądze',
    text: 'Każda płatność ma kategorię, którą możesz zmienić. Paski są ułożone od największego i podpisane, poprzedni okres jest zaznaczony, a każdy wykres zamienisz na tabelę.',
    alt: 'Strona wydatków z kategoriami od największej i kolumnami miesięcy',
  },
  phone: {
    title: 'Wygodnie jednym kciukiem',
    text: 'Przelew jest w środku dolnego paska. Zainstaluj stronę przyciskiem w stopce, a otworzy się jak zwykła aplikacja.',
    alts: ['Przegląd na telefonie', 'Wybór odbiorcy na telefonie', 'Transakcje pogrupowane po dniach na telefonie'],
  },
  tools: { title: 'Przydatne także bez konta', text: 'Cztery małe narzędzia, które działają w Twojej przeglądarce i niczego nigdzie nie wysyłają.' },
  build: {
    title: 'Otwarty kod, testy i opis',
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

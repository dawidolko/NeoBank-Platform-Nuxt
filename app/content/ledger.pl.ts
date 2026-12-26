/* Wyjaśnienie księgi, polski. */
import type { PageContent } from '~~/shared/pageContent'

export default {
  title: 'Jak działa księga w banku, przykład na żywo | NeoBank',
  description: 'Wyślij udawany przelew i zobacz, jak księga zapisuje obie strony. Cztery zasady, dzięki którym saldo się zgadza, i wymiana walut w czterech zapisach.',
  h1: 'Jak działa księga w banku',
  lead: 'Każda płatność ma dwie strony: pieniądze schodzą z jednego konta i trafiają na drugie. Zmień kwotę, wyślij i zobacz, co zostanie zapisane.',
  blocks: [
    { h2: 'Co się właśnie stało' },
    { p: 'Bank nie zmniejszył po prostu jednej liczby i nie zwiększył drugiej. Zrobił dwa zapisy: minus na koncie Anny i taki sam plus na koncie Piotra. Każdy zapis pamięta też saldo po operacji. Razem dają zero, czyli żadne pieniądze nie powstały ani nie zniknęły.' },
    { shot: 'entry', alt: 'Szczegóły przelewu z dwoma zapisami w księdze, które dają zero', caption: 'W demie otwórz dowolną płatność, aby zobaczyć jej zapisy.' },
    { h2: 'Cztery zasady, dzięki którym wszystko się zgadza' },
    { ol: ['**Saldo to suma zapisów.** Nigdy nie zmienia się bez nowego zapisu.', '**Przelew wewnątrz banku to dwa zapisy, które dają zero.** Płatność wychodząca z banku ma tu jeden zapis, bo druga strona jest w księgach drugiego banku.', '**Najpierw blokada, potem sprawdzenie.** Oba konta są blokowane, zanim sprawdzimy saldo, więc dwa przelewy nie wydadzą tych samych pieniędzy.', '**Pieniądze to liczba całkowita.** Kwoty zapisujemy w groszach lub centach. Komputer nie potrafi dokładnie przechować ułamka takiego jak 0,10.'] },
    { h2: 'Wymiana walut to cztery zapisy' },
    { p: 'Dodawanie złotych do euro nie ma sensu, dlatego wymiana to dwa przelewy. Pośrodku stoi bank, który ma po jednym koncie w każdej walucie. Wymiana 430 zł na 100 euro wygląda tak:' },
    { table: { caption: 'Wymiana 430,00 PLN na 100,00 EUR po kursie demonstracyjnym', head: ['Konto', 'PLN', 'EUR'], numeric: [1, 2], rows: [['Twoje konto w złotych', '−430,00', ''], ['Konto banku w złotych', '+430,00', ''], ['Konto banku w euro', '', '−100,00'], ['Twoje konto w euro', '', '+100,00'], ['Suma', '0,00', '0,00']] } },
    { h2: 'Jak sprawdzić taki bank' },
    { p: 'Zsumuj wszystkie zapisy na koncie i porównaj wynik z saldem. W demie służy do tego przycisk na stronie każdego konta, a dla całego banku robi to osobny skrypt. Jeśli chcesz zbudować coś takiego samodzielnie, przeczytaj [podwójny zapis księgowy na przykładzie](bookkeeping).' },
  ],
  faq: [
    { q: 'Co się stanie, gdy wyślę za dużo?', a: 'Nic nie zostanie zapisane. Saldo jest sprawdzane przy zablokowanych kontach, a przelew, którego nie da się wykonać, nie zostawia po sobie połowy zapisu.' },
    { q: 'Czy zapis można poprawić?', a: 'Nie. Zapisów się nie zmienia i nie usuwa. Pomyłkę naprawia nowy przelew w drugą stronę, dzięki czemu historia pozostaje prawdziwa.' },
    { q: 'Czy prawdziwe banki działają tak samo?', a: 'Zasada podwójnego zapisu jest ta sama i ma kilkaset lat. Prawdziwe banki mają jednak dużo więcej rodzajów kont, rozliczenia między bankami i zasady rachunkowości określone w prawie.' },
  ],
  related: ['bookkeeping', 'features', 'elixir'],
  action: { title: 'Zajrzyj do ksiąg banku demo', text: 'Wyślij przelew jako Anna i zobacz, co jest pod nim.', button: 'Otwórz demo' },
} satisfies PageContent

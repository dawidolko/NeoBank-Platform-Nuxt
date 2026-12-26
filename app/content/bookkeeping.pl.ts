/* Podwójny zapis księgowy na przykładzie, polski. */
import type { PageContent } from '~~/shared/pageContent'

export default {
  title: 'Podwójny zapis księgowy: przykład i SQL | NeoBank',
  description: 'Podwójny zapis księgowy na przykładzie: konta i zapisy krok po kroku, tabela w PostgreSQL, bezpieczny przelew i zapytanie, które sprawdza salda.',
  h1: 'Podwójny zapis księgowy na przykładzie',
  lead: 'Zwiększenie liczby w kolumnie z saldem to jeszcze nie księgowość. Najpierw mały przykład na papierze, a potem to samo w bazie danych.',
  blocks: [
    { h2: 'Przykład na papierze' },
    { p: 'Anna oddaje Piotrowi 84,50 za kolację, a potem dostaje 5 000 pensji. Każde zdarzenie zapisujemy na dwóch kontach, raz z minusem i raz z plusem:' },
    { table: { caption: 'Trzy konta, dwa zdarzenia, cztery zapisy', head: ['Zdarzenie', 'Konto', 'Kwota', 'Saldo po operacji'], numeric: [2, 3], rows: [['Kolacja', 'Anna', '−84,50', '4 735,85'], ['Kolacja', 'Piotr', '+84,50', '1 338,50'], ['Pensja', 'Pracodawca', '−5 000,00', '95 000,00'], ['Pensja', 'Anna', '+5 000,00', '9 735,85']] } },
    { p: 'Cztery kwoty dają razem zero. Gdyby nie dawały, od razu byłoby wiadomo, że czegoś brakuje, a zapisy pokazałyby, gdzie szukać. Możesz to samodzielnie wypróbować na stronie [jak działa księga](ledger).' },
    { h2: 'To samo w bazie danych' },
    { p: 'Przelew mówi, co miało się stać: kto, ile i za co. Zapis mówi, co się stało na jednym koncie. Zapisy można tylko dodawać.' },
    { code: 'CREATE TABLE entries (\n  id            uuid PRIMARY KEY,\n  account_id    uuid NOT NULL REFERENCES accounts,\n  transfer_id   uuid NOT NULL REFERENCES transfers,\n  amount        bigint NOT NULL,   -- grosze, ze znakiem\n  balance_after bigint NOT NULL,\n  booked_at     timestamptz NOT NULL\n);' },
    { h2: 'Tylko liczby całkowite' },
    { p: 'Komputer nie potrafi dokładnie zapisać 0,1, dlatego 0,1 + 0,2 nie daje 0,3. Trzymaj najmniejszą jednostkę waluty jako liczbę całkowitą, tekst od użytkownika odczytaj raz, a na ułamek zamieniaj dopiero przy wyświetlaniu. W JavaScripcie użyj `BigInt` i wysyłaj go w JSON jako tekst.' },
    { h2: 'Przelew, który się nie rozsypie' },
    { p: 'Zawsze blokuj oba konta w tej samej kolejności, inaczej dwa przelewy w przeciwne strony będą na siebie czekać bez końca. Saldo odczytaj dopiero po założeniu blokady.' },
    { code: 'BEGIN ISOLATION LEVEL SERIALIZABLE;\nSELECT id, balance FROM accounts\n WHERE id = ANY($1) ORDER BY id FOR UPDATE;\n-- sprawdź saldo, dodaj przelew,\n-- dodaj oba zapisy, zmień oba salda\nCOMMIT;' },
    { p: 'PostgreSQL może przerwać poprawną transakcję z kodem `40001`, a przy zakleszczeniu z kodem `40P01`. To normalne: spróbuj ponownie po krótkiej, losowej przerwie.' },
    { h2: 'Sprawdź to z zewnątrz' },
    { p: 'Napisz kontrolę w zwykłym SQL, który nie ma nic wspólnego z kodem zapisującym. To zapytanie nie powinno zwrócić żadnego wiersza:' },
    { code: 'SELECT a.id\n  FROM accounts a\n  LEFT JOIN entries e ON e.account_id = a.id\n GROUP BY a.id, a.balance\nHAVING COALESCE(SUM(e.amount), 0) <> a.balance;' },
    { shot: 'proof', alt: 'Sprawdzenie salda w demie NeoBank: suma zapisów, zapisane saldo, różnica zero', caption: 'Ta sama kontrola dla jednego konta, dostępna w demie jednym kliknięciem.' },
    { h2: 'Wymiana walut i inne banki' },
    { ul: ['Wymiana to dwa przelewy, po jednym w każdej walucie, z kontami banku pośrodku.', 'Płatność, która wychodzi z Twojego systemu, ma w nim tylko jedną stronę. Większe systemy dodają konto rozliczeniowe, żeby i tu wyszło zero.', 'Pomyłkę poprawia nowy przelew. Nigdy nie zmieniaj zapisu.'] },
  ],
  faq: [
    { q: 'Co z „winien” i „ma”?', a: 'W tym przykładzie wystarcza znak: minus zabiera z konta, plus dodaje. Księgowi używają stron „winien” i „ma”, a to, która zwiększa konto, zależy od jego rodzaju.' },
    { q: 'Po co trzymać saldo, skoro można je policzyć?', a: 'Dla szybkości. Odczyt jednej liczby jest szybki, a sumowanie tysięcy zapisów już nie. Zasada jest taka, że oba zmieniają się w tej samej transakcji i są regularnie porównywane.' },
    { q: 'Gdzie zobaczę cały kod?', a: 'W publicznym repozytorium tego projektu. Strona [Nuxt i Prisma, przykład](nuxtPrisma) pokazuje, gdzie co leży.' },
  ],
  related: ['ledger', 'nuxtPrisma', 'security'],
  action: { title: 'Zajrzyj do działających ksiąg', text: 'Otwórz w demie dowolną płatność, aby zobaczyć jej zapisy.', button: 'Otwórz demo' },
} satisfies PageContent

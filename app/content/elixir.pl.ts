/* Godziny przelewów Elixir, polski. */
import type { PageContent } from '~~/shared/pageContent'

export default {
  title: 'Przelewy Elixir: kiedy dojdzie przelew? | NeoBank',
  description: 'Jak działają przelewy Elixir i o której dojdzie przelew. Trzy sesje w dni robocze, kalkulator ze świętami oraz porównanie z Express Elixir i SORBNET.',
  h1: 'Kiedy dojdzie przelew? Jak działają sesje Elixir',
  lead: 'Wybierz dzień i godzinę wysłania. Kalkulator uwzględnia weekendy i święta w Polsce.',
  blocks: [
    { h2: 'Trzy sesje w dniu roboczym' },
    { p: 'Zwykłe przelewy w złotych banki wymieniają przez Elixir, system prowadzony przez Krajową Izbę Rozliczeniową (KIR). Nie działa on bez przerwy. W każdy dzień roboczy są trzy rundy: Twój bank wysyła plik z przelewami, KIR go rozlicza, a drugi bank dostaje pieniądze.' },
    { table: { caption: 'Sesje Elixir w dni robocze, godziny przybliżone', head: ['Sesja', 'Pliki przyjmowane do', 'Pieniądze w drugim banku'], rows: [['Pierwsza', '9:30', '10:30 do 11:00'], ['Druga', '13:30', '14:30 do 15:00'], ['Trzecia', '16:00', '17:00 do 17:30']] } },
    { note: 'Twój bank kończy przyjmowanie przelewów na daną sesję wcześniej niż KIR, często o godzinę lub więcej. Dokładne godziny znajdziesz w tabeli na stronie swojego banku.' },
    { h2: 'Przykłady' },
    { ul: ['**Wtorek, 8:00.** Przelew zdąży na pierwszą sesję i dotrze przed południem.', '**Wtorek, 18:00.** Sesje już się skończyły. Przelew wyjdzie z pierwszą sesją w środę.', '**Piątek, 20:00.** W weekend nic się nie dzieje. Spodziewaj się go w poniedziałek około 11.', '**Ostatni dzień roboczy roku.** Są tylko dwie sesje, więc wyślij przelew rano.'] },
    { h2: 'Gdy nie możesz czekać' },
    { table: { caption: 'Sposoby na przelew w złotych między bankami', head: ['Sposób', 'Kiedy działa', 'Jak szybko', 'Warto wiedzieć'], rows: [['Elixir', 'Dni robocze, trzy sesje', 'Ten sam lub następny dzień roboczy', 'Zwykle bezpłatny w bankowości internetowej'], ['Express Elixir', 'Całą dobę, przez cały tydzień', 'Zwykle w kilka sekund', 'Do 100 000 zł w systemie; bank może ustalić mniej i pobrać opłatę'], ['SORBNET', 'Dni robocze', 'Ten sam dzień', 'Dla dużych lub pilnych kwot, zwykle z wyższą opłatą'], ['Przelew w tym samym banku', 'W większości banków całą dobę', 'Od razu', 'Izba rozliczeniowa nie jest potrzebna']] } },
    { h2: 'Dlaczego czasem trwa to dłużej' },
    { p: 'Drugi bank musi jeszcze zaksięgować pieniądze na koncie i każdy robi to w swoim tempie. Przelew może też zostać zatrzymany do sprawdzenia ze względów bezpieczeństwa. Jeśli nie dotarł do końca następnego dnia roboczego, poproś swój bank o potwierdzenie, że został wysłany.' },
    { shot: 'standing', alt: 'Zlecenia stałe w demie NeoBank z datami kolejnych płatności', caption: 'Czynsz i inne stałe opłaty najłatwiej ustawić jako zlecenie stałe, dzień wcześniej.' },
  ],
  faq: [
    { q: 'Czy przelew dojdzie w sobotę?', a: 'Zwykły przelew Elixir nie. Express Elixir i przelewy wewnątrz jednego banku działają także w weekend.' },
    { q: 'Czy Wigilia to dzień roboczy?', a: 'Nie. Od 2025 roku jest w Polsce dniem wolnym i tak liczy ją kalkulator.' },
    { q: 'Czy te godziny są dokładne?', a: 'To przybliżone godziny sesji podawane dla systemu. Twój bank i bank odbiorcy mają własne godziny, więc traktuj wynik jako szacunek.' },
  ],
  related: ['account', 'iban', 'ledger'],
  action: { title: 'W demie przelew dociera od razu', text: 'Wyślij go od Anny do Piotra i zobacz oba konta.', button: 'Otwórz demo' },
} satisfies PageContent

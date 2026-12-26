/* Sprawdzanie polskiego numeru konta, polski. */
import { POLISH_BANKS } from '~~/shared/polishAccount'
import type { PageContent } from '~~/shared/pageContent'

export default {
  title: 'Sprawdź numer konta bankowego i jego bank | NeoBank',
  description: 'Sprawdź numer konta bankowego: 26 cyfr, cyfry kontrolne i bank, do którego należy. Zobacz, co oznacza każda część. Numer nie opuszcza przeglądarki.',
  h1: 'Sprawdź numer konta bankowego',
  lead: 'Wpisz lub wklej 26 cyfr, aby zobaczyć, czy numer jest poprawny i do jakiego banku należy.',
  blocks: [
    { h2: 'Co oznacza 26 cyfr' },
    { table: { caption: 'Części polskiego numeru rachunku (NRB)', head: ['Cyfry', 'Znaczenie', 'Przykład'], rows: [['1 do 2', 'Cyfry kontrolne, wyliczone ze wszystkich pozostałych', '61'], ['3 do 6', 'Bank', '1090'], ['7 do 9', 'Oddział', '101'], ['10', 'Cyfra kontrolna kodu banku i oddziału', '4'], ['11 do 26', 'Rachunek klienta, numerowany przez bank', '0000 0712 1981 2874']] } },
    { p: 'Dopisz na początku PL i masz numer międzynarodowy. Numery z innych krajów sprawdzisz na stronie [sprawdź numer IBAN](iban).' },
    { h2: 'Jaki to bank po numerze konta' },
    { p: 'Bank rozpoznasz po cyfrach od trzeciej do szóstej. Najczęściej spotykane kody:' },
    { table: { caption: 'Kody wybranych banków w Polsce', head: ['Kod', 'Bank'], rows: Object.entries(POLISH_BANKS).map(([code, bank]) => [code, bank]) } },
    { note: 'Lista nie jest pełna. Pełny i aktualny wykaz prowadzi Narodowy Bank Polski pod nazwą EWIB. Santander Bank Polska w kwietniu 2026 roku stał się Erste Bank Polska, a numery kont się nie zmieniły.' },
    { shot: 'recipients', alt: 'Zapisani odbiorcy w demie NeoBank z numerami kont i nazwami banków', caption: 'Demo rozpoznaje bank w ten sam sposób, gdy zapisujesz odbiorcę.' },
    { h2: 'Gdy numer jest odrzucony' },
    { ul: ['**Za mało lub za dużo cyfr.** Policz grupy: dwie cyfry, a potem sześć grup po cztery.', '**Cyfry kontrolne się nie zgadzają.** Zwykle jedna cyfra jest błędna albo dwie sąsiednie są zamienione. Porównaj numer ze źródłem.', '**Stary numer.** Numer wydrukowany przed laty mógł należeć do banku, który zmienił nazwę albo połączył się z innym.'] },
  ],
  faq: [
    { q: 'Czy dowiem się, czyje to konto?', a: 'Nie. Numer mówi, jaki to bank, ale nigdy, do kogo należy konto.' },
    { q: 'Czy poprawny numer oznacza, że konto istnieje?', a: 'Nie. Oznacza tylko, że cyfry do siebie pasują. Zamknięte konto też ma poprawny numer.' },
    { q: 'Co, jeśli wyślę pieniądze na zły, ale poprawny numer?', a: 'Przelew trafi do właściciela tego konta. Od razu zawiadom swój bank: może skontaktować się z odbiorcą i poprosić o zwrot, a jeśli ten odmówi, przepisy pomagają odzyskać pieniądze.' },
    { q: 'Czy numer jest zapisywany?', a: 'Nie. Wszystko liczy się w Twojej przeglądarce.' },
  ],
  related: ['iban', 'elixir', 'budget'],
  action: { title: 'Wypróbuj z udawanym przelewem', text: 'W demie wyślesz pieniądze na każdy poprawny numer. Nic nie wychodzi poza stronę.', button: 'Otwórz demo' },
} satisfies PageContent

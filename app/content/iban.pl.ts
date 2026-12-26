/* Sprawdzanie numeru IBAN, polski. */
import { ibanLengthRows } from '~/utils/ibanTable'
import type { PageContent } from '~~/shared/pageContent'

export default {
  title: 'Sprawdź numer IBAN: kraj, długość, cyfry | NeoBank',
  description: 'Sprawdź numer IBAN w przeglądarce: kraj, właściwa długość, cyfry kontrolne krok po kroku i zapis w grupach. Numer nie jest nigdzie wysyłany.',
  h1: 'Sprawdź numer IBAN',
  lead: 'Wklej numer, aby zobaczyć, czy jest dobrze zapisany. Sprawdzanie odbywa się na Twoim urządzeniu.',
  blocks: [
    { h2: 'Jak działa sprawdzanie' },
    { ol: ['Pierwsze dwie litery oznaczają kraj, a każdy kraj ma stałą długość numeru.', 'Pierwsze cztery znaki przechodzą na koniec.', 'Każda litera zamienia się w liczbę: A to 10, B to 11 i tak dalej aż do Z, czyli 35.', 'Długą liczbę dzielimy przez 97. Reszta musi wynosić dokładnie 1.'] },
    { p: 'Liczba ma dużo więcej cyfr, niż komputer potrafi dokładnie zapisać w zwykłej zmiennej, dlatego dzieli się ją cyfra po cyfrze:' },
    { code: 'let reszta = 0\nfor (const cyfra of cyfry) {\n  reszta = (reszta * 10 + Number(cyfra)) % 97\n}\n// poprawny IBAN daje reszta === 1' },
    { h2: 'Co mówi wynik, a czego nie mówi' },
    { ul: ['Wykrywa każdy pojedynczy błędny znak i prawie każdą zamianę dwóch sąsiednich.', 'Nie mówi, czy konto istnieje ani do kogo należy. To wie tylko bank.', 'Dla polskiego numeru poznasz też nazwę banku: użyj strony [sprawdź numer konta](account).'] },
    { shot: 'send', alt: 'Formularz nowego odbiorcy w demie NeoBank, który rozpoznaje bank po numerze', caption: 'To samo sprawdzenie działa w demie przy dodawaniu odbiorcy.' },
    { h2: 'Długość numeru IBAN w różnych krajach' },
    { p: 'Na podstawie [rejestru IBAN organizacji SWIFT](https://www.swift.com/standards/data-standards/iban), oficjalnego rejestru normy ISO 13616. Rejestr co jakiś czas się zmienia, więc w ważnej sprawie sprawdź go bezpośrednio.' },
    { table: { caption: 'Liczba znaków w numerze IBAN', head: ['Kraj', 'Kod', 'Znaki'], numeric: [2], rows: ibanLengthRows('pl') } },
  ],
  faq: [
    { q: 'Czy mój numer jest gdzieś wysyłany?', a: 'Nie. Strona liczy wszystko w Twojej przeglądarce i niczego nie zapisuje.' },
    { q: 'IBAN jest poprawny. Czy mogę bezpiecznie zapłacić?', a: 'Poprawne cyfry oznaczają tylko brak pomyłki w pisaniu. Oszust też może mieć poprawny numer. Potwierdź go z odbiorcą inną drogą, na przykład telefonicznie.' },
    { q: 'Ile znaków ma polski IBAN?', a: 'Ma 28 znaków: PL i 26 cyfr. W Polsce zwykle podaje się same 26 cyfr.' },
    { q: 'Czym IBAN różni się od BIC?', a: 'IBAN to numer jednego konta. BIC, nazywany też SWIFT, to kod banku. Do przelewu w euro w obszarze SEPA zwykle wystarcza sam IBAN.' },
  ],
  related: ['account', 'elixir', 'ledger'],
  action: { title: 'Zobacz, co dzieje się dalej', text: 'Wyślij udawany przelew w demie i zobacz obie jego strony.', button: 'Otwórz demo' },
} satisfies PageContent

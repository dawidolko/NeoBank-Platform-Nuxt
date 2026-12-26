/* Budżet domowy, polski. */
import type { PageContent } from '~~/shared/pageContent'

export default {
  title: 'Budżet domowy: darmowy kalkulator na miesiąc | NeoBank',
  description: 'Wpisz wpływy i wydatki, a zobaczysz, ile zostaje i jak dzieli się to na potrzeby, zachcianki i oszczędności. Zasada 50/30/20, eksport do CSV.',
  h1: 'Budżet domowy na jeden miesiąc',
  lead: 'Wpisz wpływy i wydatki z jednego miesiąca. Wynik zmienia się podczas pisania, a kwoty zostają w tej przeglądarce.',
  blocks: [
    { h2: 'Jak ułożyć budżet domowy' },
    { ol: ['Zapisz wszystkie wpływy, już po odjęciu podatków.', 'Zacznij od tego, czego nie da się pominąć: mieszkanie, rachunki, jedzenie, dojazdy, raty.', 'Dodaj to, co umila życie: wyjścia, zakupy, wyjazdy.', 'Oszczędności wpisz jak rachunek na początku miesiąca, a nie jako to, co przypadkiem zostanie.', 'Koszty roczne, na przykład ubezpieczenie samochodu, podziel przez dwanaście i dopisz do miesiąca.'] },
    { h2: 'Zasada 50/30/20' },
    { p: 'To prosta wskazówka: około połowa wpływów na potrzeby, do 30% na zachcianki i 20% na oszczędności. To punkt wyjścia, a nie nakaz. Przy wysokim czynszu potrzeby łatwo zajmują 60% albo więcej i wcale nie znaczy to, że robisz coś źle.' },
    { table: { caption: 'Podział dla trzech kwot wpływów, w złotych miesięcznie', head: ['Wpływy', 'Potrzeby, 50%', 'Zachcianki, 30%', 'Oszczędności, 20%'], numeric: [1, 2, 3], rows: [['5 000', '2 500', '1 500', '1 000'], ['8 000', '4 000', '2 400', '1 600'], ['12 000', '6 000', '3 600', '2 400']] } },
    { h2: 'Jak trzymać się planu' },
    { p: 'Plan działa, gdy zaglądasz do niego w trakcie miesiąca. W demie NeoBank budżet ustawia się dla jednej kategorii, każda płatność kartą się do niego liczy, a znacznik na pasku pokazuje, ile miesiąca już minęło. Jeśli pasek wyprzedza znacznik, pieniędzy zabraknie przed końcem.' },
    { shot: 'budgets', alt: 'Budżety miesięczne w demie NeoBank z paskami i znacznikiem mijającego miesiąca', caption: 'Budżety w demie: ile zostało i czy wydajesz szybciej, niż mija miesiąc.' },
  ],
  faq: [
    { q: 'Gdzie są moje kwoty?', a: 'Tylko w tej przeglądarce. Nie są wysyłane na żaden serwer, a wyczyszczenie danych przeglądarki je usuwa.' },
    { q: 'Co zrobić z pieniędzmi, które zostają?', a: 'Zdecyduj o tym przed początkiem miesiąca. Wiele osób najpierw buduje poduszkę na trzy do sześciu miesięcy potrzeb, a dopiero potem myśli o dalszych celach. To ogólna informacja, a nie porada finansowa.' },
    { q: 'Czy otworzę wynik w arkuszu?', a: 'Tak. Przycisk CSV zapisuje plik, który otworzy Excel, LibreOffice i Arkusze Google.' },
  ],
  related: ['features', 'account', 'elixir'],
  action: { title: 'Zobacz budżet w działaniu', text: 'W demie są gotowe budżety i płatności, które się do nich liczą.', button: 'Otwórz demo' },
} satisfies PageContent

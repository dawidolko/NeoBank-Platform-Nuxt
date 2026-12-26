/* Strona funkcji, polski. */
import type { PageContent } from '~~/shared/pageContent'

export default {
  title: 'Funkcje banku demo: konta, karty, cele | NeoBank',
  description: 'Co potrafi demo NeoBank: konta w czterech walutach, przelewy, limity kart, cele oszczędnościowe, budżety, wymiana walut, podział rachunku i wyciągi PDF.',
  h1: 'Co możesz zrobić w banku demo',
  lead: 'Wszystko działa od przycisku aż po bazę danych, tylko pieniądze nie istnieją.',
  blocks: [
    { h2: 'Konta i przelewy' },
    { p: 'Otwórz konta w złotych, euro, dolarach i funtach. Każde dostaje numer z poprawnymi cyframi kontrolnymi, więc możesz go sprawdzić na stronie [sprawdź numer IBAN](iban). Przelew ma trzy kroki: odbiorca, kwota i ostatnie spojrzenie. Między klientami NeoBanku dociera od razu.' },
    { ul: ['Zapisani odbiorcy i własne konta na początku listy', 'Bank rozpoznawany z numeru konta już podczas pisania', 'Zlecenia stałe co tydzień lub co miesiąc, które można wstrzymać i wznowić', 'Ostrzeżenie, gdy saldo spadnie poniżej wybranej kwoty'] },
    { shot: 'history', alt: 'Transakcje pogrupowane po dniach z filtrami konta, kategorii, kierunku i okresu', caption: 'Historia: podzielona na dni, z filtrami oraz eksportem do CSV i PDF.' },
    { h2: 'Karty' },
    { p: 'Każda karta ma wzór, który możesz zmienić, limit jednej płatności, limit dzienny, przełącznik płatności w internecie i przycisk zamrożenia. Utwórz kartę wirtualną i zapłać w udawanym sklepie: gdy limit nie pozwala, płatność jest odrzucona i nic nie trafia do księgi.' },
    { shot: 'cards', alt: 'Strona karty z rysunkiem karty, przełącznikiem płatności w internecie i limitami', caption: 'Karty: ustawienia tuż obok karty, której dotyczą.' },
    { h2: 'Oszczędzanie i budżety' },
    { p: 'Cel trzyma pieniądze na osobnym koncie. Może rosnąć sam: zaokrąglaj każdą płatność do 1, 5 albo 10 zł lub odkładaj część każdej wpłaty. Budżet pilnuje jednej kategorii w miesiącu i ostrzega przy 80% oraz po przekroczeniu limitu.' },
    { shot: 'goals', alt: 'Cele oszczędnościowe z postępem i regułami automatycznego odkładania', caption: 'Cele: ile już jest, ile brakuje i które reguły działają.' },
    { h2: 'Wymiana, prośby o przelew i podział rachunku' },
    { p: 'Wymieniaj pieniądze między własnymi kontami po stałych kursach demonstracyjnych. Poproś innego klienta o kwotę albo podziel rachunek na kilka osób. Grosze, które nie dzielą się równo, są rozdawane, więc części zawsze dają cały rachunek.' },
    { h2: 'Wszystko w jednej tabeli' },
    {
      table: {
        caption: 'Funkcje dema NeoBank', head: ['Obszar', 'Co działa'],
        rows: [
          ['Konta', 'Cztery waluty, zmiana nazwy, zamykanie, ostrzeżenie o niskim saldzie'],
          ['Płatności', 'Przelewy, odbiorcy, zlecenia stałe, prośby, podział rachunku'],
          ['Karty', 'Karty wirtualne, sześć wzorów, limity, zamrożenie, udawany sklep'],
          ['Planowanie', 'Wydatki według kategorii, budżety, cele z regułami'],
          ['Dokumenty', 'Wyciąg PDF, eksport CSV, potwierdzenie do druku'],
          ['Księga', 'Obie strony każdej płatności, sprawdzenie salda'],
          ['Administracja', 'Klienci, wszystkie przelewy, dziennik zdarzeń'],
        ],
      },
    },
  ],
  faq: [
    { q: 'Jakie są waluty?', a: 'Złoty, euro, dolar amerykański i funt szterling. Kwot w różnych walutach nigdy nie dodajemy do siebie.' },
    { q: 'Czy działa na telefonie?', a: 'Tak. Na telefonie jest dolny pasek z przelewem w środku, a stronę można zainstalować jak aplikację, jeśli pozwala na to przeglądarka.' },
    { q: 'Co widzi administrator?', a: 'Postacie z demo, ich przelewy i dziennik zdarzeń. Na to konto może wejść każdy, więc pozwala tylko oglądać i nie pokazuje osób, które założyły własne konto. We własnej kopii aplikacji administrator widzi wszystkich klientów i może kogoś zawiesić, co od razu tę osobę wylogowuje.' },
  ],
  related: ['ledger', 'security', 'iban', 'budget'],
  action: { title: 'Wypróbuj od razu', text: 'Wchodzisz jako Anna, klientka z historią z kilku miesięcy.', button: 'Otwórz demo' },
} satisfies PageContent

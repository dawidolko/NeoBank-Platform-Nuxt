/* Przykład Nuxt i Prisma, polski. */
import type { PageContent } from '~~/shared/pageContent'

export default {
  title: 'Nuxt i Prisma: przykład całej aplikacji | NeoBank',
  description: 'Kompletny przykład Nuxt 4 i Prisma z PostgreSQL: układ katalogów, krótki endpoint, jedno miejsce od pieniędzy, sesje, testy i uruchomienie projektu.',
  h1: 'Nuxt i Prisma: przykład całej aplikacji banku',
  lead: 'Większość przykładów kończy się na liście notatek. Ten ma logowanie, role, transakcje, zadania według harmonogramu, pliki PDF i testy, a cały kod jest publiczny.',
  blocks: [
    { h2: 'Co jest w środku' },
    { table: { caption: 'Części projektu', head: ['Katalog', 'Co w nim jest'], rows: [['`app/`', 'Strony, komponenty i dwa pliki językowe'], ['`server/api/`', 'Endpointy: kto pyta, czy dane są poprawne, wywołanie usługi'], ['`server/services/`', 'Zasady banku, na przykład przelewy, karty i budżety'], ['`shared/`', 'Kod wspólny dla obu stron, na przykład sprawdzanie IBAN'], ['`prisma/`', 'Schemat bazy, migracje i dane demo'], ['`tests/`', 'Testy jednostkowe oraz integracyjne na prawdziwym PostgreSQL']] } },
    { shot: 'admin', alt: 'Strona administratora w demie NeoBank z podsumowaniem i ostatnimi przelewami', caption: 'Widok administratora czyta te same tabele co widok klienta.' },
    { h2: 'Krótki endpoint' },
    { p: 'Endpoint powinien być nudny. Pyta, kto dzwoni, sprawdza dane przez zod i zostawia pracę usłudze:' },
    { code: "export default defineEventHandler(async (event) => {\n  const user = requireUser(event)\n  const input = parseOrThrow(transferSchema, await readBody(event))\n\n  const transfer = await executeTransfer({ userId: user.id, ...input })\n  return serializeBigInt({ transfer })\n})" },
    { h2: 'Pięć rzeczy, które warto przejąć' },
    { ol: ['**BigInt nie mieści się w JSON.** Zamieniaj go na tekst w jednej funkcji, tuż przed wysłaniem.', '**Pieniądze przesuwa jedno miejsce.** Reszta kodu je wywołuje, więc zasad nie da się ominąć. Powody opisuje [podwójny zapis księgowy na przykładzie](bookkeeping).', '**Przekazuj ciasteczko przy renderowaniu na serwerze.** Pierwszy widok pyta API z serwera i bez ciasteczka wygląda jak ktoś obcy.', '**Zawsze filtruj po właścicielu.** `findFirst({ where: { id, userId } })` odpowiada „nie znaleziono” dla cudzego rekordu.', '**Testuj na prawdziwej bazie.** Blokad i poziomów izolacji nie da się udawać.'] },
    { h2: 'Uruchom u siebie' },
    { p: 'Potrzebujesz Node 22 i PostgreSQL. Szczegóły, razem ze zmiennymi środowiskowymi, są w pliku [README](https://github.com/dawidolko/NeoBank-Platform-Nuxt#readme).' },
    { code: 'git clone https://github.com/dawidolko/NeoBank-Platform-Nuxt\ncd NeoBank-Platform-Nuxt\nnpm ci\nnpm run db:deploy   # utworzenie tabel\nnpm run db:seed     # klienci demo i historia\nnpm run dev' },
    { h2: 'Dlaczego bez biblioteki komponentów' },
    { p: 'Przyciski, pola, listy i kalendarz są napisane w projekcie. Ekran banku potrzebuje kilku kontrolek, które wszędzie zachowują się tak samo. Dzięki temu nie trzeba walczyć z cudzymi stylami, a do pobrania jest mało kodu.' },
  ],
  faq: [
    { q: 'Jakich wersji używa projekt?', a: 'Nuxt 4, Vue 3, Prisma 6 i TypeScript w trybie strict, na Node 22.' },
    { q: 'Czy mogę użyć go u siebie?', a: 'Tak, na licencji MIT. Pamiętaj tylko, że to demonstracja: prawdziwa usługa finansowa wymaga dużo więcej, o czym mówi strona [bezpieczeństwo](security).' },
    { q: 'Czy działa bez Dockera?', a: 'Tak. Wystarczy dowolny PostgreSQL, z którym możesz się połączyć.' },
  ],
  related: ['bookkeeping', 'ledger', 'security'],
  action: { title: 'Przeczytaj kod', text: 'Wszystko, co tu opisano, jest w publicznym repozytorium.', button: 'Otwórz GitHub', to: 'https://github.com/dawidolko/NeoBank-Platform-Nuxt' },
} satisfies PageContent

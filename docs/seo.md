# Search plan

What people look for, which page answers it, and what each page is called. The texts live in `app/content/`, the
addresses in `shared/site.ts`; the sitemap, the language links and the menus are built from that list.
`tests/site.test.ts` checks the lengths and that no two pages share a title or a description.

The phrases were chosen by what the app can really answer. No search volumes are given, because none were measured.

## Phrases by intent

| Page | Intent | Polish phrases | English phrases | What the page lets you do |
| --- | --- | --- | --- | --- |
| `home` | Try it now | demo aplikacji bankowej, aplikacja bankowa demo | banking app demo, banking app demo open source | Opens the demo with one click |
| `features` | Compare | funkcje aplikacji bankowej, limity karty, cele oszczędnościowe | demo bank features, banking app features list | Opens the demo |
| `security` | Check trust | bezpieczeństwo aplikacji bankowej, Argon2id, sesje | banking app security example, how a bank app protects sessions | Opens the demo |
| `ledger` | Understand | jak działa księga w banku, zapis przelewu | how a bank ledger works, bank ledger example | A transfer that runs on the page |
| `iban` | Use a tool | sprawdź numer IBAN, sprawdzanie IBAN, IBAN długość | IBAN checker, validate IBAN, IBAN length by country | The checker is the first thing on the page |
| `account` | Use a tool | sprawdź numer konta bankowego, jaki to bank po numerze konta, NRB | Polish bank account number checker, NRB check, bank by sort code | The checker is the first thing on the page |
| `budget` | Use a tool | budżet domowy, kalkulator budżetu domowego, 50/30/20 | household budget planner, 50/30/20 calculator | The planner, with CSV export |
| `elixir` | Use a tool | przelewy Elixir, sesje Elixir, kiedy dojdzie przelew | Elixir transfer times, when does a Polish bank transfer arrive | The calculator, with public holidays |
| `bookkeeping` | Learn | podwójny zapis księgowy przykład, zasada podwójnego zapisu | double-entry bookkeeping example, double entry SQL | Opens the demo, where every amount shows both entries |
| `nuxtPrisma` | Learn | Nuxt Prisma przykład, Nuxt PostgreSQL | Nuxt Prisma example, Nuxt 4 full-stack example | Source code and the demo |

## Titles and descriptions

### Polish

| Address | Title | Description |
| --- | --- | --- |
| `/pl` | Demo aplikacji bankowej, w której wszystko działa &#124; NeoBank | Demo aplikacji bankowej na jedno kliknięcie: przelewy, karty, budżety i podgląd obu stron każdej płatności. Pieniądze są udawane, kod otwarty. |
| `/pl/funkcje` | Funkcje banku demo: konta, karty, cele &#124; NeoBank | Co potrafi demo NeoBank: konta w czterech walutach, przelewy, limity kart, cele oszczędnościowe, budżety, wymiana walut, podział rachunku i wyciągi PDF. |
| `/pl/bezpieczenstwo` | Bezpieczeństwo banku demo i czego w nim brak &#124; NeoBank | Jak demo NeoBank chroni logowanie, dane i pieniądze: Argon2id, skróty sesji, limity prób, blokady przelewów. I co dodaje do tego prawdziwy bank. |
| `/pl/jak-dziala-ksiega` | Jak działa księga w banku, przykład na żywo &#124; NeoBank | Wyślij udawany przelew i zobacz, jak księga zapisuje obie strony. Cztery zasady, dzięki którym saldo się zgadza, i wymiana walut w czterech zapisach. |
| `/pl/sprawdz-iban` | Sprawdź numer IBAN: kraj, długość, cyfry &#124; NeoBank | Sprawdź numer IBAN w przeglądarce: kraj, właściwa długość, cyfry kontrolne krok po kroku i zapis w grupach. Numer nie jest nigdzie wysyłany. |
| `/pl/sprawdz-numer-konta` | Sprawdź numer konta bankowego i jego bank &#124; NeoBank | Sprawdź numer konta bankowego: 26 cyfr, cyfry kontrolne i bank, do którego należy. Zobacz, co oznacza każda część. Numer nie opuszcza przeglądarki. |
| `/pl/budzet-domowy` | Budżet domowy: darmowy kalkulator na miesiąc &#124; NeoBank | Wpisz wpływy i wydatki, a zobaczysz, ile zostaje i jak dzieli się to na potrzeby, zachcianki i oszczędności. Zasada 50/30/20, eksport do CSV. |
| `/pl/poradnik/przelewy-elixir` | Przelewy Elixir: kiedy dojdzie przelew? &#124; NeoBank | Jak działają przelewy Elixir i o której dojdzie przelew. Trzy sesje w dni robocze, kalkulator ze świętami oraz porównanie z Express Elixir i SORBNET. |
| `/pl/poradnik/podwojny-zapis-ksiegowy` | Podwójny zapis księgowy: przykład i SQL &#124; NeoBank | Podwójny zapis księgowy na przykładzie: konta i zapisy krok po kroku, tabela w PostgreSQL, bezpieczny przelew i zapytanie, które sprawdza salda. |
| `/pl/poradnik/nuxt-prisma-przyklad` | Nuxt i Prisma: przykład całej aplikacji &#124; NeoBank | Kompletny przykład Nuxt 4 i Prisma z PostgreSQL: układ katalogów, krótki endpoint, jedno miejsce od pieniędzy, sesje, testy i uruchomienie projektu. |

### English

| Address | Title | Description |
| --- | --- | --- |
| `/` | Banking app demo you can really use &#124; NeoBank | Try a banking app demo with one click: send transfers, manage cards, split bills and see both sides of every payment. Pretend money, open source. |
| `/features` | Demo bank features: accounts, cards, goals &#124; NeoBank | What the NeoBank demo can do: accounts in four currencies, transfers, card limits, savings goals, budgets, exchange, bill splitting and PDF statements. |
| `/security` | Security of a demo bank, and what is missing &#124; NeoBank | How the NeoBank demo protects sign-in, data and money: Argon2id, hashed sessions, rate limits, locked transfers. And what a real bank adds on top. |
| `/how-the-ledger-works` | How a bank ledger works, with a live example &#124; NeoBank | Send a pretend transfer and watch the ledger write both sides. Four rules that keep balances true, and how an exchange takes four entries. |
| `/iban-checker` | IBAN checker: length, country, check digits &#124; NeoBank | Check an IBAN in your browser. See the country, the right length, the check digits step by step and the number in groups. Nothing is sent anywhere. |
| `/polish-bank-account-checker` | Polish bank account number checker (NRB) &#124; NeoBank | Check a Polish account number: 26 digits, check digits and the bank behind it. Learn what each part means. Works in your browser, nothing is sent. |
| `/household-budget-planner` | Household budget planner for one month, free &#124; NeoBank | Fill in a month and see what is left, how it splits into needs, wants and savings, and how that compares with 50/30/20. Free, private, with CSV export. |
| `/guide/elixir-transfer-times` | Elixir transfer times: when money arrives &#124; NeoBank | When does a Polish bank transfer arrive? Three Elixir sessions on working days, a calculator with public holidays, Express Elixir and SORBNET compared. |
| `/guide/double-entry-bookkeeping` | Double-entry bookkeeping example with SQL &#124; NeoBank | A double-entry bookkeeping example you can follow: accounts, entries, a table in PostgreSQL, safe transfers and the query that proves balances are right. |
| `/guide/nuxt-prisma-example` | Nuxt Prisma example: an open-source bank app &#124; NeoBank | A complete Nuxt 4 and Prisma example with PostgreSQL: folder structure, a thin endpoint, one place that moves money, sessions, tests and how to run it. |

## Rules

- One phrase group belongs to one page. The IBAN checker answers international numbers, the account checker Polish ones; they link to each other.
- Phrase first in the title, under 60 characters. Description under 155 characters.
- One `h1`, breadcrumbs on every page below the home page, `hreflang` for both languages with `x-default` on English.
- Structured data only for what is on the page: `WebSite` and `WebApplication` on the home page, `WebApplication` on the tools, `WebPage` elsewhere, plus `BreadcrumbList` and `FAQPage`. No ratings, no reviews.
- Every page has its own social picture, `public/og/<page>-<language>.jpg`, the page itself above the band of all dawidolko.pl projects, drawn by [standard/share](https://github.com/dawidolko/dawidolko/tree/main/standard/share).
- Sign-in, sign-up and the signed-in app stay out of search (`noindex`), because they answer no question.
- A changed address needs a redirect in `nuxt.config.ts`. Nothing has moved so far: the English addresses are the ones published before.
- When a text changes, change `updated` in `shared/site.ts`; it becomes `lastmod`.

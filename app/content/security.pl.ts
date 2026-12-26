/* Strona bezpieczeństwa, polski. */
import type { PageContent } from '~~/shared/pageContent'

export default {
  title: 'Bezpieczeństwo banku demo i czego w nim brak | NeoBank',
  description: 'Jak demo NeoBank chroni logowanie, dane i pieniądze: Argon2id, skróty sesji, limity prób, blokady przelewów. I co dodaje do tego prawdziwy bank.',
  h1: 'Jak chroniony jest bank demo',
  lead: 'Nie ma tu prawdziwych pieniędzy. Kod jest jednak napisany tak, jakby były, a ta strona mówi też, czego w nim brakuje.',
  blocks: [
    { h2: 'Logowanie' },
    { ul: ['Hasła są przechowywane wyłącznie jako skróty Argon2id.', 'Skrypty nie mogą odczytać ciasteczka sesji, a w bazie jest tylko jego skrót SHA-256.', 'Liczba prób logowania jest ograniczona dla adresu i dla e-maila.', 'Zmiana hasła wylogowuje wszystkie inne urządzenia.'] },
    { shot: 'devices', alt: 'Lista zalogowanych urządzeń z przyciskiem wylogowania pozostałych', caption: 'Profil: zalogowane urządzenia i jeden przycisk, który wylogowuje resztę.' },
    { h2: 'Twoje dane' },
    { ul: ['Konta demo są wspólne, dlatego każda osoba widzi tam tylko własną wizytę i nikt nie może zmienić ich hasła.', 'Administrator demo może oglądać, ale niczego nie zmieni i nie widzi osób, które założyły własne konto.', 'Każde pytanie do bazy jest ograniczone do zalogowanego klienta. Adres cudzego konta odpowiada „nie znaleziono”.', 'W widoku księgi widzisz własne salda. Salda innych osób są pominięte.', 'Strona niczego nie pobiera od innych firm i nie ma narzędzi śledzących. Czcionki pochodzą z tego serwera.', 'Polityka bezpieczeństwa treści nie pozwala przeglądarce wysyłać danych pod inny adres.'] },
    { h2: 'Pieniądze' },
    { ul: ['Tylko jedna część kodu może zmienić saldo i zawsze robi to razem z zapisem w księdze.', 'Oba konta są blokowane, zanim sprawdzimy saldo, więc dwa przelewy nie wydadzą tych samych pieniędzy.', 'Limity karty są sprawdzane w trakcie samej płatności.', 'Osobny skrypt sumuje całą księgę i porównuje ją z saldami.'] },
    { h2: 'Co dodaje prawdziwy bank' },
    {
      table: {
        caption: 'Demo w porównaniu z prawdziwym bankiem', head: ['Obszar', 'Demo NeoBank', 'Prawdziwy bank'],
        rows: [
          ['Logowanie', 'Hasło', 'Hasło i drugi składnik'],
          ['Tożsamość', 'Brak, zadziała każde nazwisko', 'Sprawdzana przed otwarciem konta, bo tak każe prawo'],
          ['Płatności', 'Tylko wewnątrz dema', 'Elixir, SEPA i organizacje kartowe'],
          ['Wykrywanie oszustw', 'Tylko limity prób', 'Nadzór przez całą dobę'],
          ['Depozyty', 'Udawane', 'Chronione przez fundusz gwarancyjny'],
        ],
      },
    },
    { note: 'Hasło klientki demo jest publiczne celowo. Nigdy nie wpisuj tu hasła, którego używasz gdzie indziej.' },
  ],
  faq: [
    { q: 'Czy mogę tu stracić pieniądze?', a: 'Nie. Demo nie ma połączenia z żadnym bankiem, siecią kart ani systemem płatności.' },
    { q: 'Co o mnie zapisujecie?', a: 'Tylko to, co wpiszesz przy zakładaniu konta demo i co na nim zrobisz. Adres i urządzenie, z którego się logujesz, są zapisane po to, żebyś mógł zobaczyć i zakończyć swoje sesje.' },
  ],
  related: ['ledger', 'nuxtPrisma', 'features'],
  action: { title: 'Zobacz to od środka', text: 'Wejdź do demo albo załóż własne konto, aby kończyć sesje i zmienić hasło.', button: 'Otwórz demo' },
} satisfies PageContent

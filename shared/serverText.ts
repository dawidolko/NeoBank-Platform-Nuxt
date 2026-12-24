// Polish for the fixed English texts the API answers with, and for the names the demo data was seeded with.
import type { Locale } from './site'

/** Names and titles of the seeded demo. Anything a customer typed is shown exactly as typed. */
export const DEMO_TEXT: Record<string, string> = {
  'Everyday Account': 'Konto na co dzień',
  'Savings Goal': 'Oszczędności',
  'Euro Travel': 'Konto podróżne w euro',
  'Personal Account': 'Konto osobiste',
  'Operations Account': 'Konto operacyjne',
  'Emergency fund': 'Poduszka finansowa',
  'Opening balance': 'Saldo początkowe',
  'Monthly rent': 'Czynsz',
  'Monthly savings': 'Oszczędności co miesiąc',
  'Dinner split': 'Podział rachunku za kolację',
  'Concert tickets': 'Bilety na koncert',
  'Shared gift': 'Wspólny prezent',
  'Holiday deposit': 'Zaliczka na wakacje',
  'Tax refund': 'Zwrot podatku',
  'Interest payment': 'Odsetki',
  'Freelance invoice #2291': 'Faktura za zlecenie 2291',
  'Salary — Softmind Sp. z o.o.': 'Wynagrodzenie, Softmind Sp. z o.o.',
  'Salary, Softmind Sp. z o.o.': 'Wynagrodzenie, Softmind Sp. z o.o.',
  'Property Management Ltd': 'Zarządca nieruchomości',
  'Card payment': 'Płatność kartą',
  'Top-up': 'Zasilenie konta',
  Deposit: 'Wpłata',
}

const EXACT: Record<string, string> = {
  ...DEMO_TEXT,

  // Sign-in and profile
  'Incorrect email or password': 'Nieprawidłowy e-mail lub hasło',
  'Invalid credentials': 'Nieprawidłowy e-mail lub hasło',
  'This account has been suspended. Please contact support.': 'To konto zostało zawieszone.',
  'An account with this email already exists': 'Konto z tym adresem e-mail już istnieje',
  'Enter a valid email address': 'Podaj poprawny adres e-mail',
  'This address is reserved': 'Ten adres jest zastrzeżony',
  'Password is required': 'Podaj hasło',
  'Password must be at least 10 characters': 'Hasło musi mieć co najmniej 10 znaków',
  'Password is too long': 'Hasło jest za długie',
  'Password must contain a lowercase letter': 'Hasło musi zawierać małą literę',
  'Password must contain an uppercase letter': 'Hasło musi zawierać wielką literę',
  'Password must contain a digit': 'Hasło musi zawierać cyfrę',
  'First name is too short': 'Imię jest za krótkie',
  'Last name is too short': 'Nazwisko jest za krótkie',
  'Enter a valid phone number': 'Podaj poprawny numer telefonu',
  'Enter your current password': 'Podaj obecne hasło',
  'That is not your current password': 'To nie jest Twoje obecne hasło',
  'Choose a password you have not used before': 'Wybierz hasło, którego jeszcze nie używano',
  'Repeat the new password': 'Powtórz nowe hasło',
  'Passwords do not match': 'Hasła nie są takie same',
  'Authentication required': 'Zaloguj się, aby kontynuować',
  'Insufficient permissions': 'Brak uprawnień',
  'The demo administrator can look, not change': 'Administrator demo może tylko oglądać, nie zmieniać',
  'This demo account is shared, so this cannot be changed here': 'To wspólne konto demo, więc tego nie można tu zmienić',
  'The demo is not available right now': 'Demo jest teraz niedostępne',
  'Too many requests': 'Zbyt wiele prób',

  // Amounts, accounts and transfers
  'Nothing to update': 'Nie ma nic do zmiany',
  'Account limit reached': 'Osiągnięto limit kont',
  'Account unavailable': 'Konto jest niedostępne',
  'Limit reached': 'Osiągnięto limit',
  'Enter an amount like 120.50': 'Podaj kwotę, na przykład 120,50',
  'Amount is required': 'Podaj kwotę',
  'Amount must be a positive number': 'Kwota musi być liczbą dodatnią',
  'Amount must be greater than zero': 'Kwota musi być większa od zera',
  'Select an account': 'Wybierz konto',
  'Select an account to send from': 'Wybierz konto, z którego wysyłasz',
  'Select an account to pay from': 'Wybierz konto, z którego płacisz',
  'Select the account to sell from': 'Wybierz konto, z którego wymieniasz',
  'Select the account to receive into': 'Wybierz konto, na które trafią pieniądze',
  'Select the account to be paid into': 'Wybierz konto, na które ma przyjść przelew',
  'Select an active account': 'Wybierz aktywne konto',
  'Select a valid account': 'Wybierz właściwe konto',
  'Recipient IBAN is not valid': 'Numer IBAN odbiorcy jest nieprawidłowy',
  'IBAN is not valid': 'Numer IBAN jest nieprawidłowy',
  'Add a transfer title': 'Dodaj tytuł przelewu',
  'Add a reference': 'Dodaj tytuł płatności',
  'Give the account a name': 'Nadaj kontu nazwę',
  'Enter the recipient name': 'Podaj nazwę odbiorcy',
  'Choose a start date': 'Wybierz datę pierwszej płatności',
  'This recipient is already saved': 'Ten odbiorca jest już zapisany',
  'Insufficient funds': 'Za mało środków na koncie',
  'Cannot transfer to the same account': 'Nie można wysłać przelewu na to samo konto',
  'Source account not found': 'Nie znaleziono konta, z którego wysyłasz',
  'Account not found': 'Nie znaleziono konta',
  'Account is not active': 'Konto jest nieaktywne',
  'Account is already closed': 'To konto jest już zamknięte',
  'This account is already closed.': 'To konto jest już zamknięte.',
  'Account balance must be zero': 'Saldo konta musi wynosić zero',
  'Move the remaining balance out of this account before closing it.':
    'Przed zamknięciem konta przelej z niego pozostałe środki.',
  'Cannot close your only account': 'Nie można zamknąć jedynego konta',
  'You must keep at least one open account.': 'Musi zostać co najmniej jedno otwarte konto.',
  'The account was busy processing another payment. Please try again.':
    'Konto właśnie obsługiwało inną płatność. Spróbuj ponownie.',
  'Transaction not found': 'Nie znaleziono transakcji',
  'This transaction cannot be moved to another category':
    'Tej transakcji nie można przenieść do innej kategorii',
  'The first day is after the last one': 'Pierwszy dzień jest późniejszy niż ostatni',
  'No accounts to export': 'Brak kont do wyeksportowania',

  // Cards, goals, budgets, exchange, requests, standing orders
  'Card not found': 'Nie znaleziono karty',
  'This card has been cancelled or has expired': 'Ta karta została zastrzeżona lub wygasła',
  'Payment declined: the card is frozen': 'Płatność odrzucona: karta jest zamrożona',
  'Payment declined: the card is no longer active': 'Płatność odrzucona: karta jest nieaktywna',
  'Payment declined: the card has expired': 'Płatność odrzucona: karta wygasła',
  'Payment declined: a virtual card only works online':
    'Płatność odrzucona: karta wirtualna działa tylko w internecie',
  'Payment declined: online payments are switched off':
    'Płatność odrzucona: płatności internetowe są wyłączone',
  'Payment declined: the amount is over the limit for one payment':
    'Płatność odrzucona: kwota przekracza limit jednej płatności',
  'Payment declined: it would pass the daily limit': 'Płatność odrzucona: przekroczyłaby limit dzienny',
  'Name the goal': 'Nazwij cel',
  'Goal not found': 'Nie znaleziono celu',
  'Goal or account not found': 'Nie znaleziono celu lub konta',
  'Rule not found': 'Nie znaleziono reguły',
  'Choose an account other than the goal itself': 'Wybierz inne konto niż konto celu',
  'From 1 to 50 percent': 'Od 1 do 50 procent',
  'Budget not found': 'Nie znaleziono budżetu',
  'Both accounts must be active': 'Oba konta muszą być aktywne',
  'Choose accounts in two different currencies': 'Wybierz konta w dwóch różnych walutach',
  'That amount is too small to exchange': 'Ta kwota jest za mała, aby ją wymienić',
  'Exchange is not available right now': 'Wymiana jest teraz niedostępna',
  'Say what it is for': 'Napisz, za co jest ta prośba',
  'Add at least one email': 'Dodaj co najmniej jeden adres e-mail',
  'Ten people at most': 'Najwyżej dziesięć osób',
  'You cannot request money from yourself': 'Nie można poprosić o pieniądze samego siebie',
  'Turn on split to ask several people': 'Włącz podział rachunku, aby poprosić kilka osób',
  'The amount is too small to split that far': 'Ta kwota jest za mała na taki podział',
  'This request is no longer open': 'Ta prośba nie jest już aktywna',
  'The requesting account cannot receive money right now': 'Konto odbiorcy nie może teraz przyjąć pieniędzy',
  'Standing order not found': 'Nie znaleziono zlecenia stałego',
  'Recipient not found': 'Nie znaleziono odbiorcy',

  // Administration
  'You cannot change your own role or status': 'Nie można zmienić własnej roli ani statusu',
  'User not found': 'Nie znaleziono użytkownika',
  'Validation failed': 'Sprawdź formularz',

  // Notifications
  'Welcome to NeoBank': 'Witamy w NeoBanku',
  'Your accounts are ready. Explore your statement or send your first transfer.':
    'Twoje konta są gotowe. Przejrzyj historię albo wyślij pierwszy przelew.',
  'Standing orders active': 'Zlecenia stałe włączone',
  'Monthly rent and savings are scheduled for the 1st of each month.':
    'Czynsz i oszczędności są zaplanowane na pierwszy dzień miesiąca.',
  'Low balance': 'Niskie saldo',
  'Money received': 'Przyszły pieniądze',
  'Standing order paid': 'Zlecenie stałe wykonane',
  'Standing order paused': 'Zlecenie stałe wstrzymane',
  'Standing order failed': 'Zlecenie stałe nieudane',
  'Password changed': 'Hasło zmienione',
}

const CATEGORY_GENITIVE: Record<string, string> = {
  groceries: 'zakupów spożywczych',
  transport: 'transportu',
  entertainment: 'rozrywki',
  shopping: 'zakupów',
  bills: 'rachunków',
  health: 'zdrowia',
  travel: 'podróży',
  other: 'innych wydatków',
}

const amount = (value: string) =>
  value.replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
const seconds = (count: string) => `${count} s`

const PATTERNS: Array<[RegExp, (...parts: string[]) => string]> = [
  [/^Round-up for (.+)$/, (name) => `Zaokrąglenie na cel: ${say(name)}`],
  [/^(\d+)% of a deposit for (.+)$/, (share, name) => `${share}% wpłaty na cel: ${say(name)}`],
  [/^Savings: (.+)$/, (name) => `Oszczędzanie: ${say(name)}`],
  [/^Exchange (\w+) to (\w+) at demo rate$/, (from, to) => `Wymiana ${from} na ${to} po kursie demo`],
  [/^(\w+) exchange position$/, (currency) => `Pozycja walutowa ${currency}`],
  [/^(.+)'s account$/, (name) => `Konto: ${name}`],
  [/^Too many attempts\. Please wait (\d+) seconds? and try again\.$/, (count) => `Zbyt wiele prób. Odczekaj ${seconds(count)} i spróbuj ponownie.`],
  [/^Amount supports at most (\d+) decimal places$/, (count) => `Najwyżej ${count} miejsca po przecinku`],
  [/^Transfers are limited to ([\d.]+) per transaction$/, (limit) => `Limit jednego przelewu to ${amount(limit)}`],
  [/^Deposits are limited to ([\d.]+) per transaction$/, (limit) => `Limit jednej wpłaty to ${amount(limit)}`],
  [/^Exchanges are limited to ([\d.]+) per transaction$/, (limit) => `Limit jednej wymiany to ${amount(limit)}`],
  [/^Your (.+) account is in (\w+); a transfer does not convert currency\. Use Exchange instead$/, (name, currency) => `Konto „${say(name)}” jest w walucie ${currency}, a przelew nie przelicza walut. Użyj wymiany`],
  [/^Your (.+) account is (\w+) and cannot receive transfers$/, (name) => `Konto „${say(name)}” nie może teraz przyjmować przelewów`],
  [/^Source account is (\w+)$/, () => 'Konto, z którego wysyłasz, jest nieaktywne'],
  [/^You can have at most (\d+) virtual cards$/, (count) => `Możesz mieć najwyżej ${count} kart wirtualnych`],
  [/^You can hold at most (\d+) accounts\.$/, (count) => `Możesz mieć najwyżej ${count} kont.`],
  [/^You can hold at most (\d+) standing orders\.$/, (count) => `Możesz mieć najwyżej ${count} zleceń stałych.`],
  [/^This goal saves (\w+); choose a \w+ account$/, (currency) => `Ten cel jest w walucie ${currency}; wybierz konto w tej walucie`],
  [/^Pay this from a (\w+) account$/, (currency) => `Zapłać z konta w walucie ${currency}`],
  [/^(\w+) not found$/, () => 'Nie znaleziono'],
  [/^(.+) has dropped below your alert threshold\.$/, (name) => `Saldo konta „${say(name)}” spadło poniżej ustawionego progu.`],
  [/^Over your (\w+) budget$/, (category) => `Budżet przekroczony: ${CATEGORY_GENITIVE[category] ? `limit ${CATEGORY_GENITIVE[category]}` : category}`],
  [/^80% of your (\w+) budget used$/, (category) => `Wykorzystano 80% limitu ${CATEGORY_GENITIVE[category] ?? category}`],
  [/^([\d.]+) of ([\d.]+) (\w+) this month\.$/, (spent, limit, currency) => `${amount(spent)} z ${amount(limit)} ${currency} w tym miesiącu.`],
  [/^(.+) was paused after (\d+) failed attempts: (.+)$/, (title, count, reason) => `${say(title)}: wstrzymane po ${count} nieudanych próbach. ${say(reason)}`],
  [/^(.+) could not be paid: (.+)$/, (title, reason) => `${say(title)}: nie udało się zapłacić. ${say(reason)}`],
  [/^(.+) asks for money$/, (name) => `${name} prosi o pieniądze`],
  [/^(.+)(?: —|,) sent to (.+)\.$/, (title, name) => `${say(title)}, odbiorca: ${say(name)}.`],
  [/^(.+?)(?: —|:) ([\d.]+) (PLN|EUR|USD|GBP)$/, (title, sum, currency) => `${say(title)}: ${amount(sum)} ${currency}`],
]

/** Polish wording of one server text; unknown texts come back unchanged. */
function say(text: string): string {
  const exact = EXACT[text]
  if (exact) return exact

  for (const [pattern, write] of PATTERNS) {
    const match = text.match(pattern)
    if (match) return write(...match.slice(1))
  }

  return text
}

export function translateServerText(text: string, locale: Locale): string {
  if (locale === 'pl') return say(text)

  // Older rows were written with a long dash between the title and the amount.
  return text.replace(' — ', ', ')
}

/** The seeded English title behind a Polish search phrase, so searching what is on the screen works. */
export function originalOfDemoText(phrase: string): string | undefined {
  const wanted = phrase.trim().toLocaleLowerCase('pl')
  if (wanted.length < 2) return undefined

  return Object.entries(DEMO_TEXT).find(([, polish]) => polish.toLocaleLowerCase('pl').includes(wanted))?.[0]
}

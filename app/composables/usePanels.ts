// The surfaces any page can open: a transaction's details, the search and the phone menu.
export function usePanels() {
  return {
    entryId: useState<string | null>('panel:entry', () => null),
    search: useState('panel:search', () => false),
    menu: useState('panel:menu', () => false),
  }
}

/** Opens the shared accessibility panel; its own button is hidden inside the app. */
export function openAccessibility() {
  // The panel closes on any click outside it, so it opens after the click that asked for it.
  setTimeout(() => document.querySelector<HTMLButtonElement>('.a11yp__toggle')?.click(), 60)
}

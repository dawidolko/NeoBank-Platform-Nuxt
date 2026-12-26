/* Stores and applies the chosen colour theme.
   useTheme: Manual light/dark override on top of the OS preference. The stylesheet already keys off
   `[data-theme]`; this writes that attribute and remembers the choice. A tiny inline script in nuxt.config
   applies it before first paint so there is no flash of the wrong theme.
   deviceDark: What is on the screen now; the server cannot know the device setting and assumes light. */
export type ThemePreference = 'light' | 'dark' | 'system'

const STORAGE_KEY = 'neobank-theme'

export function useTheme() {
  const preference = useState<ThemePreference>('theme', () => 'system')

  function apply(value: ThemePreference) {
    if (!import.meta.client) return

    const root = document.documentElement

    if (value === 'system') {
      root.removeAttribute('data-theme')
    } else {
      root.setAttribute('data-theme', value)
    }

    localStorage.setItem(STORAGE_KEY, value)
  }

  function set(value: ThemePreference) {
    preference.value = value
    apply(value)
  }

  const deviceDark = useState('theme:device', () => false)
  const dark = computed(() => (preference.value === 'system' ? deviceDark.value : preference.value === 'dark'))

  onMounted(() => {
    deviceDark.value = window.matchMedia('(prefers-color-scheme: dark)').matches
    const stored = localStorage.getItem(STORAGE_KEY) as ThemePreference | null

    if (stored === 'light' || stored === 'dark' || stored === 'system') {
      preference.value = stored
    }
  })

  return { preference, dark, set }
}

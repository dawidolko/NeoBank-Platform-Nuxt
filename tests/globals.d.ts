// Nuxt auto-import used by the one app file that the tests load outside Nuxt.
declare const useI18n: () => {
  t: (key: import('../app/locales/en').MessageKey) => string
  ts: (text: string | null | undefined) => string
}

/** Nitro gives this to server code without an import; the tests put a stand-in there. */
declare function useRuntimeConfig(event?: unknown): Record<string, unknown>

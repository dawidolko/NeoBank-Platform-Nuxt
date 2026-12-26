/* The two language files hold the same keys, the code asks only for keys that exist, and server messages have a
   Polish text. */
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import en from '../app/locales/en'
import pl from '../app/locales/pl'
import { originalOfDemoText, translateServerText } from '../shared/serverText'

const root = join(import.meta.dirname, '..')
const sources = (folder: string) =>
  readdirSync(join(root, folder), { recursive: true, encoding: 'utf8' })
    .filter((name) => /\.(vue|ts)$/.test(name))
    .map((name) => ({ name, text: readFileSync(join(root, folder, name), 'utf8') }))
const params = (text: string) => [...new Set(text.split('|')[0]!.match(/\{\w+\}/g) ?? [])].sort()

describe('language files', () => {
  it('hold the same keys, each with a text', () => {
    expect(Object.keys(pl)).toEqual(Object.keys(en))
    for (const text of [...Object.values(en), ...Object.values(pl)]) expect(text.trim()).not.toBe('')
  })

  it('use the same placeholders and the right number of plural forms', () => {
    for (const key of Object.keys(en) as Array<keyof typeof en>) {
      expect(params(pl[key]), key).toEqual(params(en[key]))
      if (en[key].includes('|')) expect([en[key].split('|').length, pl[key].split('|').length], key).toEqual([2, 3])
    }
  })

  it('have every key the interface asks for', () => {
    const missing = sources('app').flatMap(({ name, text }) =>
      [...text.matchAll(/\bt[ns]?\(\s*'([\w-]+\.[\w.-]+)'/g)].map((match) => match[1]!).filter((key) => !(key in en)).map((key) => `${name}: ${key}`),
    )
    expect(missing).toEqual([])
  })

  it('never show a long dash', () => {
    for (const text of [...Object.values(en), ...Object.values(pl)]) expect(text).not.toContain('—')
  })
})

describe('texts from the server', () => {
  it('have a Polish wording for every fixed message', () => {
    const quoted = /(?:TransferError|statusMessage:|\.(?:min|max|email|uuid|regex|refine)\([^'\n]*?|message:)\s*\(?\s*'([A-Z][^']{4,})'/g
    const untranslated = new Set(
      ['server/utils', 'server/services', 'server/api', 'server/middleware'].flatMap(sources).flatMap(({ text }) =>
        [...text.matchAll(quoted)].map((match) => match[1]!).filter((message) => translateServerText(message, 'pl') === message),
      ),
    )
    expect([...untranslated]).toEqual([])
  })

  it('leave what a customer typed as it is', () => {
    expect(translateServerText('Pizza with Ola', 'pl')).toBe('Pizza with Ola')
    expect(translateServerText('Monthly rent', 'pl')).toBe('Czynsz')
    expect(translateServerText('Monthly rent', 'en')).toBe('Monthly rent')
  })

  it('find the seeded title behind a Polish search', () => {
    expect(originalOfDemoText('czyn')).toBe('Monthly rent')
    expect(originalOfDemoText('q')).toBeUndefined()
  })
})

/* The dark colours are written twice in the style sheet; both lists have to stay equal and readable. */
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const css = readFileSync(new URL('../app/assets/css/main.css', import.meta.url), 'utf8')
const tokens = (start: string) => {
  const block = css.slice(css.indexOf(start) + start.length)
  return Object.fromEntries([...block.slice(0, block.indexOf('}')).matchAll(/--([\w-]+):\s*([^;]+);/g)].map((match) => [match[1]!, match[2]!]))
}
const light = tokens("\n:root {")
const system = tokens(":root:not([data-theme='light']) {")
const chosen = tokens("\n:root[data-theme='dark'] {")

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16) / 255).map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
}
const contrast = (a: string, b: string) => {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (high! + 0.05) / (low! + 0.05)
}

describe('theme', () => {
  it('has the same dark values for the system setting and the switch', () => {
    expect(Object.keys(chosen).length).toBeGreaterThan(15)
    expect(system).toEqual(chosen)
  })

  it.each([['light', light], ['dark', { ...light, ...chosen }]])('keeps text readable in the %s theme', (_name, theme) => {
    for (const ink of ['ink', 'ink-2', 'ink-3', 'brand-ink', 'alert']) {
      for (const ground of ['ground', 'surface', 'raised', 'fill']) {
        if (ink === 'alert' && ground === 'fill') continue
        expect(contrast(theme[ink]!, theme[ground]!), `${ink} on ${ground}`).toBeGreaterThanOrEqual(4.5)
      }
    }
    expect(contrast(theme['on-brand']!, theme.brand!)).toBeGreaterThanOrEqual(4.5)
    expect(contrast(theme['brand-ink']!, theme['brand-tint']!)).toBeGreaterThanOrEqual(4.5)
    expect(contrast(theme.alert!, theme['alert-tint']!)).toBeGreaterThanOrEqual(4.5)
    expect(contrast(theme['line-strong']!, theme.surface!)).toBeGreaterThanOrEqual(3)
  })
})

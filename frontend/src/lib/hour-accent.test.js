import { describe, expect, it } from 'vitest'
import { hourAccent } from './hour-accent.js'

// Valores de `accent --at HH:MM --show` en pat0top
describe('hourAccent', () => {
  it('coincide con pat0top', () => {
    for (const [m, c] of [[600, '#d4a04c'], [0, '#8c80d0'], [1150, '#c3634e'], [407, '#ce956f'], [1290, '#a16897'], [1439, '#8c80d0']])
      expect(hourAccent(m)).toBe(c)
  })
})

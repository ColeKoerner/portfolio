import { describe, expect, it } from 'vitest'

import { applyDamage } from './home'

describe('sword-fight damage handling', () => {
  it('reduces damage while the player is blocking', () => {
    expect(applyDamage(100, 16, true)).toBe(96)
  })

  it('applies full damage when the player is not blocking', () => {
    expect(applyDamage(100, 16, false)).toBe(84)
  })

  it('does not let health drop below zero', () => {
    expect(applyDamage(5, 16, false)).toBe(0)
  })
})

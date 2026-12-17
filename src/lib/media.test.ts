import { describe, expect, it } from 'vitest'
import { fitWithin } from './media.ts'

describe('fitWithin', () => {
  it('scales a landscape photo down to the long edge', () => {
    expect(fitWithin(4032, 3024, 2048)).toEqual({ width: 2048, height: 1536 })
  })

  it('scales a portrait photo down to the long edge', () => {
    expect(fitWithin(3024, 4032, 2048)).toEqual({ width: 1536, height: 2048 })
  })

  it('never enlarges a small photo', () => {
    expect(fitWithin(800, 600, 2048)).toEqual({ width: 800, height: 600 })
  })

  it('keeps an exact fit unchanged', () => {
    expect(fitWithin(2048, 2048, 2048)).toEqual({ width: 2048, height: 2048 })
  })

  it('keeps very thin images at least one pixel wide', () => {
    expect(fitWithin(20000, 3, 2048)).toEqual({ width: 2048, height: 1 })
  })
})

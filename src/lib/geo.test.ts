import { describe, expect, it } from 'vitest'
import { boundsFor } from './geo.ts'

describe('boundsFor', () => {
  it('returns null when there are no points', () => {
    expect(boundsFor([])).toBeNull()
  })

  it('returns a zero-size box for a single point', () => {
    expect(boundsFor([{ lat: 52.52, lng: 13.405 }])).toEqual([
      13.405, 52.52, 13.405, 52.52,
    ])
  })

  it('orders the box as west, south, east, north', () => {
    expect(
      boundsFor([
        { lat: 52.52, lng: 13.405 },
        { lat: 40.7128, lng: -74.006 },
      ]),
    ).toEqual([-74.006, 40.7128, 13.405, 52.52])
  })
})

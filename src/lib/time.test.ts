import { describe, expect, it } from 'vitest'
import { dayPhase, formatClock, localMinutes } from './time.ts'

describe('localMinutes', () => {
  const at = new Date('2026-12-16T15:00:00Z')

  it('converts to the local time of the timezone', () => {
    expect(localMinutes('Europe/Berlin', at)).toBe(16 * 60)
    expect(localMinutes('America/New_York', at)).toBe(10 * 60)
  })

  it('handles timezones with a half-hour offset', () => {
    expect(localMinutes('Asia/Kolkata', at)).toBe(20 * 60 + 30)
  })

  it('returns 0 at local midnight', () => {
    expect(
      localMinutes('Europe/Berlin', new Date('2026-12-16T23:00:00Z')),
    ).toBe(0)
  })

  it('returns null for an invalid timezone', () => {
    expect(localMinutes('Not/AZone', at)).toBeNull()
    expect(localMinutes('', at)).toBeNull()
  })
})

describe('dayPhase', () => {
  it.each([
    [0, 'night'],
    [5 * 60 + 59, 'night'],
    [6 * 60, 'dawn'],
    [7 * 60 + 59, 'dawn'],
    [8 * 60, 'day'],
    [17 * 60 + 59, 'day'],
    [18 * 60, 'dusk'],
    [20 * 60 + 59, 'dusk'],
    [21 * 60, 'night'],
    [23 * 60 + 59, 'night'],
  ] as const)('maps minute %i to %s', (minutes, phase) => {
    expect(dayPhase(minutes)).toBe(phase)
  })
})

describe('formatClock', () => {
  it('pads hours and minutes', () => {
    expect(formatClock(0)).toBe('00:00')
    expect(formatClock(9 * 60 + 5)).toBe('09:05')
    expect(formatClock(23 * 60 + 59)).toBe('23:59')
  })
})

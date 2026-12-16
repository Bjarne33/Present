export type DayPhase = 'night' | 'dawn' | 'day' | 'dusk'

// Minutes since local midnight in the given IANA timezone, or null if the timezone is not valid.
export function localMinutes(timezone: string, at: Date): number | null {
  let parts: Intl.DateTimeFormatPart[]
  try {
    parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: timezone,
      hour: 'numeric',
      minute: 'numeric',
      hourCycle: 'h23',
    }).formatToParts(at)
  } catch {
    return null
  }
  const value = (type: 'hour' | 'minute') =>
    Number(parts.find((part) => part.type === type)?.value)
  const minutes = value('hour') * 60 + value('minute')
  return Number.isFinite(minutes) ? minutes : null
}

export function dayPhase(minutes: number): DayPhase {
  const hour = minutes / 60
  if (hour < 6 || hour >= 21) return 'night'
  if (hour < 8) return 'dawn'
  if (hour < 18) return 'day'
  return 'dusk'
}

export function formatClock(minutes: number): string {
  const hour = Math.floor(minutes / 60)
  const minute = minutes % 60
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
}

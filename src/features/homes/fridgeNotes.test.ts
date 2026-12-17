import { describe, expect, it } from 'vitest'
import {
  countNewNotes,
  latestFromOthers,
  paperClass,
  tiltClass,
  toNoteColor,
} from './fridgeNotes.ts'

const me = 'me'
const you = 'you'
const notes = [
  { author_id: you, created_at: '2026-12-17T10:00:00+00:00' },
  { author_id: me, created_at: '2026-12-17T11:00:00+00:00' },
  { author_id: you, created_at: '2026-12-17T12:00:00.5+00:00' },
]

describe('countNewNotes', () => {
  it('counts every note from the other person when nothing was seen', () => {
    expect(countNewNotes(notes, me, null)).toBe(2)
  })

  it('counts only notes written after the last seen one', () => {
    expect(countNewNotes(notes, me, '2026-12-17T10:00:00+00:00')).toBe(1)
    expect(countNewNotes(notes, me, '2026-12-17T12:00:00.5+00:00')).toBe(0)
  })

  it('compares instants, not strings', () => {
    expect(countNewNotes(notes, me, '2026-12-17T11:30:00.000Z')).toBe(1)
  })

  it('never counts your own notes', () => {
    expect(countNewNotes(notes, you, null)).toBe(1)
  })
})

describe('latestFromOthers', () => {
  it('returns the newest note by the other person', () => {
    expect(latestFromOthers(notes, me)).toBe('2026-12-17T12:00:00.5+00:00')
  })

  it('returns null when only your own notes exist', () => {
    expect(latestFromOthers([notes[1]], me)).toBeNull()
  })
})

describe('note colours', () => {
  it('falls back to yellow for unknown colours', () => {
    expect(toNoteColor('purple')).toBe('yellow')
    expect(paperClass('purple')).toBe(paperClass('yellow'))
  })

  it('keeps known colours', () => {
    expect(toNoteColor('pink')).toBe('pink')
  })
})

describe('tiltClass', () => {
  it('gives the same note the same tilt every time', () => {
    const id = '184efe37-0c27-487c-9fdf-f246d40f5cae'
    expect(tiltClass(id)).toBe(tiltClass(id))
  })

  it('spreads notes over different tilts', () => {
    const ids = Array.from({ length: 50 }, (_, index) => `note-${index}`)
    expect(new Set(ids.map(tiltClass)).size).toBeGreaterThan(3)
  })
})

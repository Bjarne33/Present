import type { NoteColor } from './api.ts'

export const noteColors: NoteColor[] = ['yellow', 'pink', 'blue', 'green']

const paper: Record<NoteColor, string> = {
  yellow: 'bg-yellow-200',
  pink: 'bg-pink-200',
  blue: 'bg-sky-200',
  green: 'bg-lime-200',
}

export function toNoteColor(color: string): NoteColor {
  return noteColors.find((candidate) => candidate === color) ?? 'yellow'
}

export function paperClass(color: string): string {
  return paper[toNoteColor(color)]
}

const tilts = [
  '-rotate-3',
  '-rotate-2',
  '-rotate-1',
  'rotate-1',
  'rotate-2',
  'rotate-3',
]

// Derived from the id so a note keeps the same tilt on every device and render.
export function tiltClass(id: string): string {
  let hash = 0
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return tilts[hash % tilts.length]
}

type NoteStamp = { author_id: string; created_at: string }

export function countNewNotes(
  notes: NoteStamp[],
  userId: string,
  seenAt: string | null,
): number {
  const seen = seenAt === null ? -Infinity : Date.parse(seenAt)
  return notes.filter(
    (note) => note.author_id !== userId && Date.parse(note.created_at) > seen,
  ).length
}

export function latestFromOthers(
  notes: NoteStamp[],
  userId: string,
): string | null {
  let latest: string | null = null
  for (const note of notes) {
    if (note.author_id === userId) continue
    if (latest === null || Date.parse(note.created_at) > Date.parse(latest)) {
      latest = note.created_at
    }
  }
  return latest
}

// Kept per device: storage can be unavailable, in which case every note counts as new.
const seenKey = (homeId: string) => `present:fridge-seen:${homeId}`

export function readSeen(homeId: string): string | null {
  try {
    return localStorage.getItem(seenKey(homeId))
  } catch {
    return null
  }
}

export function markSeen(homeId: string, createdAt: string): void {
  const current = readSeen(homeId)
  if (current !== null && Date.parse(current) >= Date.parse(createdAt)) return
  try {
    localStorage.setItem(seenKey(homeId), createdAt)
  } catch {
    // Ignored: the badge simply keeps counting these notes as new.
  }
}

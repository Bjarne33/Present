export type PushPayload = {
  title: string
  body: string
  url: string
  tag: string
}

const fallback: PushPayload = {
  title: 'Present',
  body: 'Something new is waiting for you.',
  url: '/',
  tag: 'present',
}

// An in-app path only: rejects other origins and protocol-relative URLs like //evil.example.
export function isAppPath(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    value.startsWith('/') &&
    !value.startsWith('//')
  )
}

export function parsePushPayload(text: string | null | undefined): PushPayload {
  if (!text) return fallback
  let value: unknown
  try {
    value = JSON.parse(text)
  } catch {
    return fallback
  }
  if (typeof value !== 'object' || value === null) return fallback
  const record = value as Record<string, unknown>
  return {
    title:
      typeof record.title === 'string' && record.title
        ? record.title
        : fallback.title,
    body: typeof record.body === 'string' ? record.body : fallback.body,
    url: isAppPath(record.url) ? record.url : fallback.url,
    tag:
      typeof record.tag === 'string' && record.tag ? record.tag : fallback.tag,
  }
}

export type NavigateMessage = { type: 'navigate'; url: string }

export function isNavigateMessage(value: unknown): value is NavigateMessage {
  if (typeof value !== 'object' || value === null) return false
  const record = value as Record<string, unknown>
  return record.type === 'navigate' && isAppPath(record.url)
}

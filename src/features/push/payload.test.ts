import { describe, expect, it } from 'vitest'
import { isNavigateMessage, parsePushPayload } from './payload.ts'

describe('parsePushPayload', () => {
  it('reads a complete payload', () => {
    expect(
      parsePushPayload(
        JSON.stringify({
          title: 'New note from B',
          body: 'hi',
          url: '/homes/abc',
          tag: 'note-1',
        }),
      ),
    ).toEqual({
      title: 'New note from B',
      body: 'hi',
      url: '/homes/abc',
      tag: 'note-1',
    })
  })

  it('falls back when the payload is missing or not JSON', () => {
    expect(parsePushPayload(null).title).toBe('Present')
    expect(parsePushPayload('').title).toBe('Present')
    expect(parsePushPayload('not json').title).toBe('Present')
    expect(parsePushPayload('42').title).toBe('Present')
  })

  it('keeps valid fields and replaces invalid ones', () => {
    const payload = parsePushPayload(
      JSON.stringify({ title: 'Hi', body: 7, url: 'x', tag: '' }),
    )
    expect(payload).toEqual({
      title: 'Hi',
      body: 'Something new is waiting for you.',
      url: '/',
      tag: 'present',
    })
  })

  it('never opens another site', () => {
    expect(
      parsePushPayload(JSON.stringify({ url: 'https://evil.example/' })).url,
    ).toBe('/')
    expect(
      parsePushPayload(JSON.stringify({ url: '//evil.example/' })).url,
    ).toBe('/')
  })
})

describe('isNavigateMessage', () => {
  it('accepts in-app paths only', () => {
    expect(isNavigateMessage({ type: 'navigate', url: '/homes/1' })).toBe(true)
    expect(isNavigateMessage({ type: 'navigate', url: '//evil.example' })).toBe(
      false,
    )
    expect(
      isNavigateMessage({ type: 'navigate', url: 'https://evil.example' }),
    ).toBe(false)
    expect(isNavigateMessage({ type: 'other', url: '/' })).toBe(false)
    expect(isNavigateMessage(null)).toBe(false)
  })
})

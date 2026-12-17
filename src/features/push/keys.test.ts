import { describe, expect, it } from 'vitest'
import { base64UrlToBytes, sameBytes } from './keys.ts'

describe('base64UrlToBytes', () => {
  it('decodes base64url without padding', () => {
    expect([...base64UrlToBytes('AQID')]).toEqual([1, 2, 3])
    expect([...base64UrlToBytes('AQI')]).toEqual([1, 2])
    expect([...base64UrlToBytes('_-8')]).toEqual([255, 239])
  })

  it('decodes a 65-byte VAPID public key', () => {
    const raw = new Uint8Array(65).map((_, index) => index)
    const encoded = btoa(String.fromCharCode(...raw))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '')
    expect([...base64UrlToBytes(encoded)]).toEqual([...raw])
  })
})

describe('sameBytes', () => {
  const key = new Uint8Array([1, 2, 3])

  it('matches equal keys', () => {
    expect(sameBytes(new Uint8Array([1, 2, 3]).buffer, key)).toBe(true)
  })

  it('rejects different or missing keys', () => {
    expect(sameBytes(new Uint8Array([1, 2, 4]).buffer, key)).toBe(false)
    expect(sameBytes(new Uint8Array([1, 2]).buffer, key)).toBe(false)
    expect(sameBytes(null, key)).toBe(false)
  })
})

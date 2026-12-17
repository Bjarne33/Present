export function base64UrlToBytes(value: string): Uint8Array<ArrayBuffer> {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/')
  const binary = atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, '='))
  const bytes = new Uint8Array(binary.length)
  for (let index = 0; index < binary.length; index++) {
    bytes[index] = binary.charCodeAt(index)
  }
  return bytes
}

export function sameBytes(
  a: ArrayBuffer | null,
  b: Uint8Array<ArrayBuffer>,
): boolean {
  if (a === null || a.byteLength !== b.byteLength) return false
  const view = new Uint8Array(a)
  return view.every((byte, index) => byte === b[index])
}

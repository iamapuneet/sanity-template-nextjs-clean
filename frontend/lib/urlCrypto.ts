/**
 * Lightweight, browser-and-SSR-compatible URL payload & ID encryption helper.
 * Prevents exposing raw query parameters (mode, step, subject, topic, diff) or
 * sequential database IDs in browser URLs while keeping refresh & back/forward working.
 */

const URL_SECRET =
  process.env.NEXT_PUBLIC_URL_SECRET || 'ExamForge_RAJ_IA_2026_Secure_Key!#9'

function toBase64Url(bytes: Uint8Array): string {
  let binary = ''
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  const b64 =
    typeof btoa === 'function'
      ? btoa(binary)
      : Buffer.from(bytes).toString('base64')
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
}

function fromBase64Url(str: string): Uint8Array | null {
  try {
    let b64 = str.replace(/-/g, '+').replace(/_/g, '/')
    while (b64.length % 4 !== 0) b64 += '='
    if (typeof atob === 'function') {
      const binary = atob(b64)
      const bytes = new Uint8Array(binary.length)
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i)
      }
      return bytes
    }
    return new Uint8Array(Buffer.from(b64, 'base64'))
  } catch {
    return null
  }
}

function xorStream(data: Uint8Array, salt: number): Uint8Array {
  const out = new Uint8Array(data.length)
  for (let i = 0; i < data.length; i++) {
    const keyChar = URL_SECRET.charCodeAt((i + salt) % URL_SECRET.length)
    const mix = (keyChar ^ ((i * 31 + salt * 17) & 0xff)) & 0xff
    out[i] = data[i] ^ mix
  }
  return out
}

/**
 * Encrypts any JSON-serializable object into an opaque URL-safe token.
 */
export function encryptUrlPayload(payload: Record<string, any>): string {
  const json = JSON.stringify(payload)
  const encoder = new TextEncoder()
  const rawBytes = encoder.encode(json)

  const salt = Math.floor(Math.random() * 255) + 1
  const cipher = xorStream(rawBytes, salt)

  // Compute simple integrity checksum
  let sum = salt
  for (let i = 0; i < rawBytes.length; i++) {
    sum = (sum + rawBytes[i] * (i + 1)) % 256
  }

  const combined = new Uint8Array(cipher.length + 2)
  combined[0] = salt
  combined[1] = sum
  combined.set(cipher, 2)

  return `ef1_${toBase64Url(combined)}`
}

/**
 * Decrypts an opaque URL-safe token back into its payload object.
 */
export function decryptUrlPayload<T = Record<string, any>>(token?: string | null): T | null {
  if (!token || !token.startsWith('ef1_')) return null
  const combined = fromBase64Url(token.slice(4))
  if (!combined || combined.length < 3) return null

  const salt = combined[0]
  const expectedSum = combined[1]
  const cipher = combined.slice(2)

  const rawBytes = xorStream(cipher, salt)

  let sum = salt
  for (let i = 0; i < rawBytes.length; i++) {
    sum = (sum + rawBytes[i] * (i + 1)) % 256
  }
  if (sum !== expectedSum) return null

  try {
    const decoder = new TextDecoder()
    return JSON.parse(decoder.decode(rawBytes)) as T
  } catch {
    return null
  }
}

/**
 * Encodes a numeric ID (assessment ID, attempt ID, subject ID) into an opaque URL segment.
 * Deterministic for the same ID so links remain consistent.
 */
export function encodeUrlId(id: number | string): string {
  const num = Number(id)
  if (!Number.isFinite(num) || num <= 0) return String(id)

  const str = String(num)
  const encoder = new TextEncoder()
  const rawBytes = encoder.encode(str)
  const salt = (num * 73 + 19) & 0xff
  const cipher = xorStream(rawBytes, salt)

  let sum = salt
  for (let i = 0; i < rawBytes.length; i++) {
    sum = (sum + rawBytes[i] * (i + 3)) % 256
  }

  const combined = new Uint8Array(cipher.length + 2)
  combined[0] = salt
  combined[1] = sum
  combined.set(cipher, 2)

  return `ef_${toBase64Url(combined)}`
}

/**
 * Decodes an opaque URL ID segment back to a numeric ID.
 * Falls back to parsing plain numeric strings for backwards compatibility.
 */
export function decodeUrlId(param?: string | null): number | null {
  if (!param) return null
  if (/^\d+$/.test(param)) {
    const n = Number(param)
    return n > 0 ? n : null
  }
  if (!param.startsWith('ef_')) return null

  const combined = fromBase64Url(param.slice(3))
  if (!combined || combined.length < 3) return null

  const salt = combined[0]
  const expectedSum = combined[1]
  const cipher = combined.slice(2)
  const rawBytes = xorStream(cipher, salt)

  let sum = salt
  for (let i = 0; i < rawBytes.length; i++) {
    sum = (sum + rawBytes[i] * (i + 3)) % 256
  }
  if (sum !== expectedSum) return null

  try {
    const decoder = new TextDecoder()
    const num = Number(decoder.decode(rawBytes))
    return Number.isFinite(num) && num > 0 ? num : null
  } catch {
    return null
  }
}

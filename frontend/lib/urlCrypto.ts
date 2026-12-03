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

const MODE_TO_CODE: Record<string, number> = {
  practice: 0,
  pyq: 1,
  mock: 2,
  topic: 3,
}
const CODE_TO_MODE = ['practice', 'pyq', 'mock', 'topic']

const DIFF_TO_CODE: Record<string, number> = {
  easy: 1,
  medium: 2,
  hard: 3,
}
const CODE_TO_DIFF: Record<number, string | null> = {
  0: null,
  1: 'easy',
  2: 'medium',
  3: 'hard',
}

function writeVarint(buf: number[], n: number) {
  let v = n >>> 0
  while (v >= 0x80) {
    buf.push((v & 0x7f) | 0x80)
    v >>>= 7
  }
  buf.push(v)
}

function readVarint(bytes: Uint8Array, offset: number): [number, number] | null {
  let val = 0
  let shift = 0
  let pos = offset
  while (pos < bytes.length) {
    const b = bytes[pos++]
    val |= (b & 0x7f) << shift
    if ((b & 0x80) === 0) return [val >>> 0, pos]
    shift += 7
    if (shift > 35) return null
  }
  return null
}

function encodeCompactPayload(payload: Record<string, any>): Uint8Array {
  const encoder = new TextEncoder()
  const buf: number[] = []
  const extra: Record<string, any> = {}

  for (const [k, v] of Object.entries(payload)) {
    if (k === 'mode' && typeof v === 'string') {
      if (v in MODE_TO_CODE) {
        buf.push(0x10 | MODE_TO_CODE[v])
      } else {
        const b = encoder.encode(v)
        buf.push(0x1f)
        writeVarint(buf, b.length)
        for (let i = 0; i < b.length; i++) buf.push(b[i])
      }
    } else if (k === 'step' && typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= 14) {
      buf.push(0x20 | v)
    } else if (k === 'subject' && (typeof v === 'number' || typeof v === 'string')) {
      if (v === 'all') {
        buf.push(0x30)
      } else if (typeof v === 'number' && Number.isInteger(v) && v >= 0) {
        buf.push(0x31)
        writeVarint(buf, v)
      } else if (typeof v === 'string' && /^\d+$/.test(v) && Number(v) < 2147483647) {
        buf.push(0x32)
        writeVarint(buf, Number(v))
      } else {
        const b = encoder.encode(String(v))
        buf.push(0x3f)
        writeVarint(buf, b.length)
        for (let i = 0; i < b.length; i++) buf.push(b[i])
      }
    } else if (k === 'topic' && (typeof v === 'number' || typeof v === 'string')) {
      if (v === 'all') {
        buf.push(0x40)
      } else if (typeof v === 'number' && Number.isInteger(v) && v >= 0) {
        buf.push(0x41)
        writeVarint(buf, v)
      } else if (typeof v === 'string' && /^\d+$/.test(v) && Number(v) < 2147483647) {
        buf.push(0x42)
        writeVarint(buf, Number(v))
      } else {
        const b = encoder.encode(String(v))
        buf.push(0x4f)
        writeVarint(buf, b.length)
        for (let i = 0; i < b.length; i++) buf.push(b[i])
      }
    } else if (k === 'diff' && (v === null || typeof v === 'string')) {
      if (v === null) {
        buf.push(0x50)
      } else if (v in DIFF_TO_CODE) {
        buf.push(0x50 | DIFF_TO_CODE[v])
      } else {
        const b = encoder.encode(v)
        buf.push(0x5f)
        writeVarint(buf, b.length)
        for (let i = 0; i < b.length; i++) buf.push(b[i])
      }
    } else if (v !== undefined) {
      extra[k] = v
    }
  }

  if (Object.keys(extra).length > 0) {
    const b = encoder.encode(JSON.stringify(extra))
    buf.push(0xff)
    for (let i = 0; i < b.length; i++) buf.push(b[i])
  }

  return new Uint8Array(buf)
}

function decodeCompactPayload(bytes: Uint8Array): Record<string, any> | null {
  const decoder = new TextDecoder()
  const out: Record<string, any> = {}
  let pos = 0

  while (pos < bytes.length) {
    const tag = bytes[pos++]
    if (tag === 0xff) {
      try {
        Object.assign(out, JSON.parse(decoder.decode(bytes.slice(pos))))
      } catch {
        return null
      }
      break
    }

    const field = tag & 0xf0
    const sub = tag & 0x0f

    if (field === 0x10) {
      if (sub === 0x0f) {
        const r = readVarint(bytes, pos)
        if (!r) return null
        const [len, next] = r
        out.mode = decoder.decode(bytes.slice(next, next + len))
        pos = next + len
      } else if (sub < CODE_TO_MODE.length) {
        out.mode = CODE_TO_MODE[sub]
      } else {
        return null
      }
    } else if (field === 0x20) {
      out.step = sub
    } else if (field === 0x30 || field === 0x40) {
      const key = field === 0x30 ? 'subject' : 'topic'
      if (sub === 0) {
        out[key] = 'all'
      } else if (sub === 1 || sub === 2) {
        const r = readVarint(bytes, pos)
        if (!r) return null
        const [num, next] = r
        out[key] = sub === 1 ? num : String(num)
        pos = next
      } else if (sub === 0x0f) {
        const r = readVarint(bytes, pos)
        if (!r) return null
        const [len, next] = r
        out[key] = decoder.decode(bytes.slice(next, next + len))
        pos = next + len
      } else {
        return null
      }
    } else if (field === 0x50) {
      if (sub === 0x0f) {
        const r = readVarint(bytes, pos)
        if (!r) return null
        const [len, next] = r
        out.diff = decoder.decode(bytes.slice(next, next + len))
        pos = next + len
      } else if (sub in CODE_TO_DIFF) {
        out.diff = CODE_TO_DIFF[sub]
      } else {
        return null
      }
    } else {
      return null
    }
  }

  return out
}

/**
 * Encrypts any JSON-serializable object into a compact opaque URL-safe token.
 */
export function encryptUrlPayload(payload: Record<string, any>): string {
  const rawBytes = encodeCompactPayload(payload)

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

  return `z${toBase64Url(combined)}`
}

/**
 * Decrypts an opaque URL-safe token (v2 compact `z...` or legacy `ef1_...`) back into its payload object.
 */
export function decryptUrlPayload<T = Record<string, any>>(token?: string | null): T | null {
  if (!token) return null

  const isLegacy = token.startsWith('ef1_')
  const isCompact = token.startsWith('z') && token.length > 1
  if (!isLegacy && !isCompact) return null

  const combined = fromBase64Url(isLegacy ? token.slice(4) : token.slice(1))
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

  if (isLegacy) {
    try {
      const decoder = new TextDecoder()
      return JSON.parse(decoder.decode(rawBytes)) as T
    } catch {
      return null
    }
  }

  return decodeCompactPayload(rawBytes) as T | null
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

const V = '\\(\\s*(\\d+)\\s*,\\s*(\\d+)\\s*,\\s*(\\d+)\\s*\\)'
const fmtA = new RegExp(`^(.*?resource types \\(A, B, C\\) हैं): Allocation ((?:P\\d ${V},? ?)+); Max ((?:P\\d ${V},? ?)+); Available ${V}।(.*)$`, 's')
const fmtB = new RegExp(`^(.*?resource types \\(A, B, C\\) हैं)। ((?:P\\d: Allocation ${V}, Max ${V}[;।]? ?)+)Available = ${V}।(.*)$`, 's')
const trip = (a, b, c) => `${a} ${b} ${c}`

export function parse(text) {
  let m = fmtA.exec(text)
  if (m) {
    const alloc = [...text.slice(text.indexOf('Allocation ') + 11, text.indexOf('; Max ')).matchAll(new RegExp(`(P\\d) ${V}`, 'g'))].map((x) => [x[1], trip(x[2], x[3], x[4])])
    const maxStr = text.slice(text.indexOf('; Max ') + 6, text.lastIndexOf('; Available'))
    const max = [...maxStr.matchAll(new RegExp(`(P\\d) ${V}`, 'g'))].map((x) => [x[1], trip(x[2], x[3], x[4])])
    const av = m[m.length - 4] ? null : null
    const nums = [...text.slice(text.indexOf('Available')).matchAll(/\d+/g)].slice(0, 3).map((x) => x[0])
    if (alloc.length !== max.length || alloc.length < 3) return null
    return { head: m[1], rest: text.slice(text.indexOf('।', text.lastIndexOf('Available')) + 1).trim(), alloc, max, av: nums }
  }
  m = fmtB.exec(text)
  if (m) {
    const ents = [...text.slice(text.indexOf('। ') + 2, text.lastIndexOf('Available')).matchAll(new RegExp(`(P\\d): Allocation ${V}, Max ${V}`, 'g'))]
    const nums = [...text.slice(text.lastIndexOf('Available')).matchAll(/\d+/g)].slice(0, 3).map((x) => x[0])
    if (ents.length < 3) return null
    return { head: m[1], rest: text.slice(text.indexOf('।', text.lastIndexOf('Available')) + 1).trim(), alloc: ents.map((x) => [x[1], trip(x[2], x[3], x[4])]), max: ents.map((x) => [x[1], trip(x[5], x[6], x[7])]), av: nums }
  }
  return null
}

export function bankerText(p, n) {
  return `${p.head.replace(/\d+ processes और/, `${p.alloc.length} processes और`)}, जिनका Allocation, Max और Available तालिका-${n} में दिया है। ${p.rest}`.trim()
}

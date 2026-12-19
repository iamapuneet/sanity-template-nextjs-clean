// Builds importable mock_data JSON from compact lecture sources and validates them.
// Source file: mock_data/src_os/lecNN.txt  — one question per line:
//   E|प्रश्न|सही उत्तर|गलत1|गलत2|गलत3|व्याख्या        (E = easy, M = medium, H = hard)
// Lines starting with # are comments. The correct option is shuffled deterministically.
// Usage: node database/build_lecture_questions.mjs <lecNo|all> [--check]
import fs from 'fs'
import path from 'path'
import { pool } from './db.mjs'
import { OS_LECTURES } from './seed_os_lecture_topics.mjs'

const OVERRIDES_FILE = path.join(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '..', 'mock_data', 'src_os', 'media', 'overrides.json')
const OVERRIDES = fs.existsSync(OVERRIDES_FILE) ? JSON.parse(fs.readFileSync(OVERRIDES_FILE, 'utf8')) : {}

const SRC = path.resolve('mock_data/src_os')
const OUT = path.resolve('mock_data')
const DIFF = { E: ['easy', 'Easy'], M: ['medium', 'Medium'], H: ['hard', 'Hard'] }
const norm = (s) => s.toLowerCase().replace(/[\s\u200b]+/g, ' ').replace(/[?।.,;:!"'()]/g, '').trim()

function rng(seed) { let s = seed >>> 0; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 2 ** 32) }

async function build(n, check) {
  const lec = OS_LECTURES.find((l) => l[0] === n)
  const file = path.join(SRC, `lec${String(n).padStart(2, '0')}.txt`)
  if (!fs.existsSync(file)) { console.log(`lec ${n}: no source`); return null }
  const topicId = (await pool.query(`SELECT id FROM topics WHERE slug=$1`, [lec[2]])).rows[0]?.id
  if (!topicId) throw new Error(`topic ${lec[2]} missing — run seed_os_lecture_topics.mjs`)
  const rows = fs.readFileSync(file, 'utf8').split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#'))
  const errs = [], seen = new Map(), byDiff = { E: [], M: [], H: [] }
  rows.forEach((l, i) => {
    const f = l.split('|').map((x) => x.trim())
    const tag = `lec${n} line ${i + 1}`
    if (f.length !== 7) return errs.push(`${tag}: expected 7 fields, got ${f.length}`)
    const [d, q, a, w1, w2, w3, ex] = f
    if (!DIFF[d]) return errs.push(`${tag}: bad difficulty "${d}"`)
    if ([q, a, w1, w2, w3, ex].some((x) => !x)) return errs.push(`${tag}: empty field`)
    const opts = [a, w1, w2, w3].map(norm)
    if (new Set(opts).size !== 4) errs.push(`${tag}: duplicate options`)
    if (ex.length < 25) errs.push(`${tag}: explanation too short`)
    if (/(ऊपर के|ऊपर दिए|उपरोक्त|उपर्युक्त|उसी (सिस्टम|प्रोग्राम|string|स्ट्रिंग|उदाहरण)|पिछले प्रश्न|ऊपर वाले)/.test(q)) errs.push(`${tag}: question refers to another question (must be self-contained)`)
    if (/^(कौन सा (कथन|जोड़ी) (सही|गलत) है\?|कौन सी जोड़ी (सही|गलत) है\?)$/.test(q)) errs.push(`${tag}: generic stem "${q}" — name the topic in the question`)
    const k = norm(q)
    if (seen.has(k)) errs.push(`${tag}: duplicate of line ${seen.get(k)}`); else seen.set(k, i + 1)
    byDiff[d].push({ q, a, wrong: [w1, w2, w3], ex })
  })
  const counts = Object.fromEntries(Object.entries(byDiff).map(([k, v]) => [k, v.length]))
  // cross-DB duplicate check (exact normalised text, any source) — excludes this lecture's own previous import
  const existing = (await pool.query(`SELECT question_text, topic_id FROM questions`)).rows
  const dbSet = new Set(existing.filter((r) => Number(r.topic_id) !== Number(topicId)).map((r) => norm(r.question_text)))
  for (const [k, line] of seen) if (dbSet.has(k)) errs.push(`lec${n} line ${line}: already exists in DB under another topic`)
  console.log(`lec ${n} "${lec[1]}": E=${counts.E} M=${counts.M} H=${counts.H} total=${rows.length} errors=${errs.length}`)
  if (errs.length) { errs.slice(0, 40).forEach((e) => console.log('  ✗ ' + e)); return { ok: false, counts } }
  if (check) return { ok: true, counts }

  const r = rng(n * 7919 + 13)
  for (const d of ['E', 'M', 'H']) {
    if (!byDiff[d].length) continue
    // balanced answer positions: every block of 4 questions has A,B,C,D as the correct key exactly once
    const fy = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }
    let posBag = []
    const qs = byDiff[d].map((x, i) => {
      if (!posBag.length) posBag = fy([0, 1, 2, 3])
      const correctPos = posBag.pop()
      const wrongOrder = fy([1, 2, 3])
      const order = []; let w = 0
      for (let pos = 0; pos < 4; pos++) order.push(pos === correctPos ? 0 : wrongOrder[w++])
      const texts = [x.a, ...x.wrong]
      const keys = ['A', 'B', 'C', 'D']
      const options = {}
      order.forEach((src, pos) => { options[keys[pos]] = { text: texts[src], text_hi: texts[src], is_correct: src === 0 } })
      // Optional table / image overrides: mock_data/src_os/media/overrides.json  { "<stem in lecNN.txt>": { text?, table?, image?, image_caption?, explanation_table?, explanation_image? } }
      const ov = OVERRIDES[x.q] || {}
      const stem = ov.text || x.q
      const media = {}
      for (const k of ['table', 'image', 'image_caption', 'explanation_table', 'explanation_image', 'explanation_image_caption']) if (ov[k]) media[k] = ov[k]
      return { question_number: i + 1, subject_code: 'CIT', topic_id: Number(topicId), difficulty: DIFF[d][0], question_text: stem, question_text_hi: stem, options, explanation: x.ex, explanation_hi: x.ex, ...media }
    })
    const title = `OS Lec ${n}: ${lec[1]} – ${DIFF[d][1]} Practice (${qs.length} प्रश्न)`
    const payload = {
      exam_code: 'RAJ_IA_2026', title, slug: `${lec[2]}-${DIFF[d][0]}`,
      description: `${lec[1]} पर ${DIFF[d][1]} स्तर के ${qs.length} अभ्यास प्रश्न (हिंदी, व्याख्या सहित)`,
      source: '', assessment_type: 'practice', difficulty_level: DIFF[d][0],
      duration_minutes: Math.max(15, Math.round(qs.length * 0.8)), passing_percentage: 40, marks_per_question: 1, negative_marks_per_question: 0.25,
      main_topic_id: Number(topicId), questions: qs,
    }
    const out = path.join(OUT, `os_lec${String(n).padStart(2, '0')}_${DIFF[d][0]}.json`)
    fs.writeFileSync(out, JSON.stringify(payload, null, 2), 'utf8')
    console.log(`  wrote ${path.basename(out)}`)
  }
  return { ok: true, counts }
}

const arg = process.argv[2]
const check = process.argv.includes('--check')
const nums = arg === 'all' ? OS_LECTURES.map((l) => l[0]) : [Number(arg)]
let bad = 0
for (const n of nums) { const r = await build(n, check); if (r && !r.ok) bad++ }
await pool.end()
process.exit(bad ? 1 : 0)

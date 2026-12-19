// Converts OS questions that embed process data inline ("P1 (AT 0, BT 5), P2 (AT 1, BT 3), ...") into
// a proper table (questions.question_media). Usage: node database/convert_os_tables.mjs [--apply]
import fs from 'fs'
import path from 'path'
import { pool } from './db.mjs'
const OV = path.resolve('mock_data/src_os/media/overrides.json')
const APPLY = process.argv.includes('--apply')
const RUN = /P\w+ \((?:AT|Arrival)[^()]*\)(?:,? ?(?:और )?P\w+ \((?:AT|Arrival)[^()]*\))+/
const ENT = /(P\w+) \(([^()]*)\)/g

function parseRun(run) {
  const rows = []; let hasPr = false
  for (const m of run.matchAll(ENT)) {
    const at = /AT\s*=?\s*(\d+(?:\.\d+)?)/.exec(m[2]); const bt = /BT\s*=?\s*(\d+(?:\.\d+)?)/.exec(m[2])
    const pr = /(?:Priority|Pr|priority)\s*=?\s*(\d+)/.exec(m[2])
    if (!at || !bt) return null
    if (pr) hasPr = true
    rows.push([m[1], at[1], bt[1], pr ? pr[1] : null])
  }
  if (rows.length < 3) return null
  if (hasPr && rows.some((r) => r[3] === null)) return null
  const headers = hasPr ? ['Process', 'AT (Arrival)', 'BT (Burst)', 'Priority'] : ['Process', 'AT (Arrival)', 'BT (Burst)']
  return { headers, rows: rows.map((r) => (hasPr ? r : r.slice(0, 3))) }
}

const { rows } = await pool.query(`select q.id, q.question_text, q.question_media from questions q join topics t on t.id=q.topic_id where t.slug like 'os-lec-%' and q.question_text ~ 'P[0-9A-Z]'`)
const plan = []
for (const r of rows) {
  const m = RUN.exec(r.question_text)
  if (!m || r.question_media) continue
  const table = parseRun(m[0]); if (!table) continue
  plan.push({ id: r.id, old: r.question_text, text: r.question_text.replace(m[0], 'तालिका में दिए गए processes'), table })
}
// stems must stay unique: when several datasets would yield the same stem, number the table ("तालिका-7")
const byText = new Map(); for (const p of plan) byText.set(p.text, (byText.get(p.text) || 0) + 1)
const setNo = new Map(); let collide = 0
for (const p of plan) {
  p.caption = 'Processes'
  if (byText.get(p.text) > 1) {
    collide++
    const sig = JSON.stringify(p.table)
    if (!setNo.has(sig)) setNo.set(sig, setNo.size + 1)
    const k = setNo.get(sig)
    p.text = p.old.replace(RUN, `तालिका-${k} में दिए गए processes`)
    p.caption = `तालिका-${k}`
  }
}
console.log('candidates', plan.length, 'numbered tables (collisions)', collide)
for (const p of plan.slice(0, 4)) console.log(p.id, '\n  OLD:', p.old, '\n  NEW:', p.text)
if (APPLY) {
  let n = 0
  for (const p of plan) {
    const dupe = await pool.query('select 1 from questions where question_text=$1 and id<>$2 limit 1', [p.text, p.id])
    if (dupe.rows.length) { console.log('skip dup', p.id); continue }
    await pool.query('update questions set question_text=$1, question_media=$2, updated_at=NOW() where id=$3', [p.text, JSON.stringify({ table: { caption: p.caption, ...p.table } }), p.id])
    n++
  }
  const ov = fs.existsSync(OV) ? JSON.parse(fs.readFileSync(OV, 'utf8')) : {}
  for (const p of plan) ov[p.old] = { text: p.text, table: { caption: p.caption, ...p.table } }
  fs.mkdirSync(path.dirname(OV), { recursive: true }); fs.writeFileSync(OV, JSON.stringify(ov, null, 1))
  console.log('converted', n, '- overrides saved to', OV)
}
process.exit(0)

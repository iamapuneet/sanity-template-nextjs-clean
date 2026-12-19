// Converts Banker's-algorithm questions with inline Allocation/Max/Available data into a table (question_media).
// Usage: node database/convert_banker_tables.mjs [--apply]
import fs from 'fs'
import path from 'path'
import { pool } from './db.mjs'
const APPLY = process.argv.includes('--apply')
const OV = path.resolve('mock_data/src_os/media/overrides.json')
import { parse } from './banker_parse.mjs'
const { rows } = await pool.query(`select q.id, q.question_text from questions q join topics t on t.id=q.topic_id where t.slug like 'os-lec-%' and q.question_text like '%Allocation%' and q.question_text like '%Available%' and q.question_media is null`)
const plan = []
if (process.env.DBG) { const r0 = rows[0]; console.log(JSON.stringify(r0.question_text), fmtA.test(r0.question_text), fmtB.test(r0.question_text)) }
for (const r of rows) {
  const p = parse(r.question_text); if (!p) continue
  plan.push({ id: r.id, old: r.question_text, p })
}
const key = (p) => JSON.stringify([p.alloc, p.max, p.av])
const sets = new Map()
for (const x of plan) { const k = key(x.p); if (!sets.has(k)) sets.set(k, sets.size + 1) }
for (const x of plan) {
  const n = sets.get(key(x.p))
  const np = x.p.alloc.length
  x.text = `${x.p.head.replace(/\d+ processes और/, `${np} processes और`)}, जिनका Allocation, Max और Available तालिका-${n} में दिया है। ${x.p.rest}`.trim()
  x.media = { table: { caption: `तालिका-${n}: Banker's data — Available = (${x.p.av.join(', ')})`, headers: ['Process', 'Allocation (A B C)', 'Max (A B C)'], rows: x.p.alloc.map((a, i) => [a[0], a[1], x.p.max[i][1]]) } }
}
console.log('candidates', plan.length, 'distinct tables', sets.size, 'of', rows.length, 'scanned')
for (const x of plan.slice(0, 2)) console.log(x.old, '\n =>', x.text, '\n', JSON.stringify(x.media), '\n')
if (APPLY) {
  const ov = fs.existsSync(OV) ? JSON.parse(fs.readFileSync(OV, 'utf8')) : {}
  let n = 0
  for (const x of plan) {
    const dupe = await pool.query('select 1 from questions where question_text=$1 and id<>$2 limit 1', [x.text, x.id])
    if (dupe.rows.length) { console.log('skip dup', x.id); continue }
    await pool.query('update questions set question_text=$1, question_media=$2, updated_at=NOW() where id=$3', [x.text, JSON.stringify(x.media), x.id])
    ov[x.old] = { text: x.text, table: x.media.table }; n++
  }
  fs.writeFileSync(OV, JSON.stringify(ov, null, 1))
  console.log('converted', n)
}
process.exit(0)

// Rebuilds mock_data/src_os/media/overrides.json from questions already converted in the DB (old stem -> new stem + table).
import fs from 'fs'
import path from 'path'
import { pool } from './db.mjs'
import { parse as parseBanker, bankerText } from './banker_parse.mjs'
const RUN = /P\w+ \((?:AT|Arrival)[^()]*\)(?:,? ?(?:और )?P\w+ \((?:AT|Arrival)[^()]*\))+/
const { rows } = await pool.query(`select question_text, question_media from questions where question_media is not null and question_text like '%तालिका%'`)
const byText = new Map(rows.map((r) => [r.question_text, JSON.parse(r.question_media)]))
const out0 = path.resolve('mock_data/src_os/media/overrides.json')
const ov = fs.existsSync(out0) ? JSON.parse(fs.readFileSync(out0, 'utf8')) : {}; let miss = 0
const dir = path.resolve('mock_data/src_os')
for (const f of fs.readdirSync(dir).filter((x) => /^lec\d+\.txt$/.test(x))) {
  for (const line of fs.readFileSync(path.join(dir, f), 'utf8').split('\n')) {
    if (!line.trim() || line.startsWith('#')) continue
    const stem = line.split('|')[1]?.trim(); if (!stem) continue
    if (/Allocation/.test(stem) && /Available/.test(stem)) {
      const bp = parseBanker(stem)
      if (bp) {
        let hitB = null
        for (let k = 1; k < 200 && !hitB; k++) { const c = bankerText(bp, k); if (byText.has(c)) hitB = c }
        if (hitB) ov[stem] = { text: hitB, table: byText.get(hitB).table }; else miss++
      }
      continue
    }
    const m = RUN.exec(stem); if (!m) continue
    const cands = [stem.replace(m[0], 'तालिका में दिए गए processes')]
    for (let k = 1; k < 400; k++) cands.push(stem.replace(m[0], `तालिका-${k} में दिए गए processes`))
    const hit = cands.find((c) => byText.has(c))
    if (!hit) { miss++; continue }
    ov[stem] = { text: hit, table: byText.get(hit).table }
  }
}
const out = path.resolve('mock_data/src_os/media/overrides.json')
fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, JSON.stringify(ov, null, 1))
console.log('overrides', Object.keys(ov).length, 'unmatched', miss)
process.exit(0)

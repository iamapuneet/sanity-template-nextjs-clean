// Read-only verification of OS lecture-wise question bank. Usage: node database/verify_os_lectures.mjs
import { pool } from './db.mjs'
const q = async (sql, p = []) => { const r = await pool.query(sql, p); return r.rows ?? r[0] ?? r }
const per = await q(`select t.slug, q.difficulty, count(*)::int n
  from questions q join topics t on t.id=q.topic_id where t.slug like 'os-lec-%' group by 1,2 order by 1,2`)
const by = {}
for (const r of per) { (by[r.slug] ??= { easy: 0, medium: 0, hard: 0 })[r.difficulty] = Number(r.n) }
let tot = 0, e = 0, m = 0, h = 0
for (const [s, v] of Object.entries(by)) { console.log(s.padEnd(46), v.easy, v.medium, v.hard); tot += v.easy + v.medium + v.hard; e += v.easy; m += v.medium; h += v.hard }
console.log('lectures:', Object.keys(by).length, 'total:', tot, 'easy/medium/hard:', e, m, h)
const bad = await q(`select count(*)::int n from (select q.id from questions q join topics t on t.id=q.topic_id left join question_options o on o.question_id=q.id
  where t.slug like 'os-lec-%' group by q.id having count(o.id)<>4 or sum(case when o.is_correct=1 then 1 else 0 end)<>1) x`)
console.log('questions without exactly 4 options / 1 correct:', bad[0].n)
const noexp = await q(`select count(*)::int n from questions q join topics t on t.id=q.topic_id where t.slug like 'os-lec-%' and (q.explanation_hi is null or length(q.explanation_hi)<25)`)
console.log('missing/short explanation:', noexp[0].n)
const dup = await q(`select count(*)::int n from (select question_text from questions q join topics t on t.id=q.topic_id where t.slug like 'os-lec-%' group by question_text having count(*)>1) x`)
console.log('duplicate stems:', dup[0].n)
const src = await q(`select coalesce(q.source,'(null)') s, count(*)::int n from questions q join topics t on t.id=q.topic_id where t.slug like 'os-lec-%' group by 1`)
console.log('source values:', JSON.stringify(src))
const as = await q(`select count(*)::int n from assessments where title like 'OS Lec%'`)
console.log('assessments titled OS Lec%:', as[0].n)
const aq = await q(`select a.title, count(aq.question_id)::int n from assessments a left join assessment_questions aq on aq.assessment_id=a.id where a.title like 'OS Lec%' group by a.title having count(aq.question_id)<>50`)
console.log('assessments with !=50 questions:', JSON.stringify(aq))
await pool.end?.()

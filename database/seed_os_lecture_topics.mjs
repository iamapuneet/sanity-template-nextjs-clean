// Creates (idempotently) the lecture-wise topic tree under "Operating System (OS)":
//   OS (L1) -> "OS Lecture-wise Practice" (L2) -> "Lec N: <title>" (L3, one per lecture)
// Usage: node database/seed_os_lecture_topics.mjs [--dry]
import { pool } from './db.mjs'

export const OS_LECTURES = [
  [1, 'OS की बेसिक्स और बूटिंग', 'os-lec-01-basics-and-booting'],
  [2, 'OS के लक्ष्य और कार्य', 'os-lec-02-goals-and-functions'],
  [3, 'ऑपरेटिंग सिस्टम के प्रकार', 'os-lec-03-types-of-os'],
  [4, 'प्रोसेस और प्रोसेस स्टेट्स', 'os-lec-04-process-and-states'],
  [5, 'शेड्यूलर्स और शेड्यूलिंग के शब्द', 'os-lec-05-schedulers-and-terms'],
  [6, 'PCB, Dispatcher, FCFS और Convoy Effect', 'os-lec-06-pcb-dispatcher-fcfs'],
  [7, 'Numericals: SJF, SRTF, Round Robin', 'os-lec-07-sjf-srtf-rr-numericals'],
  [8, 'Round Robin और Priority Scheduling', 'os-lec-08-rr-and-priority'],
  [9, 'LRTF, HRRN, Multilevel Queue, Starvation और fork()', 'os-lec-09-lrtf-hrrn-mlq-fork'],
  [10, 'Process Synchronization', 'os-lec-10-process-synchronization'],
  [11, 'Semaphore, Zombie, Orphan और Daemon Process', 'os-lec-11-semaphore-zombie-orphan'],
  [12, 'Deadlock (भाग 1)', 'os-lec-12-deadlock-part1'],
  [13, 'Deadlock (भाग 2): संभालने के तरीके', 'os-lec-13-deadlock-part2'],
  [14, 'Logical Address बनाम Physical Address', 'os-lec-14-logical-vs-physical-address'],
  [15, 'Primary Memory और RAM Size की गिनती', 'os-lec-15-primary-memory-ram-size'],
  [16, 'Loading, Linking, Address Binding', 'os-lec-16-loading-linking-binding'],
  [17, 'Contiguous Memory Allocation', 'os-lec-17-contiguous-allocation'],
  [18, 'Paging', 'os-lec-18-paging'],
  [19, 'Virtual Memory और Page Replacement', 'os-lec-19-virtual-memory'],
  [20, 'Page Replacement Numericals', 'os-lec-20-page-replacement-numericals'],
]
const GROUP = { name: 'OS Lecture-wise Practice', slug: 'os-lecture-wise-practice' }

async function main() {
  const dry = process.argv.includes('--dry')
  const c = await pool.connect()
  try {
    await c.query('BEGIN')
    const os = (await c.query(`SELECT id, subject_id FROM topics WHERE id = 540 AND name = 'Operating System (OS)'`)).rows[0]
    if (!os) throw new Error('Operating System (OS) topic (id 540) not found')
    const find = async (slug) => (await c.query(`SELECT id FROM topics WHERE subject_id=$1 AND slug=$2`, [os.subject_id, slug])).rows[0]
    const make = async (parent, name, slug, level, order) => {
      const ex = await find(slug)
      if (ex) return { id: Number(ex.id), created: false }
      const r = await c.query(
        `INSERT INTO topics (subject_id, parent_id, name, slug, priority, level, order_index, status, created_at)
         VALUES ($1,$2,$3,$4,'high',$5,$6,'active',NOW()) RETURNING id`,
        [os.subject_id, parent, name, slug, level, order])
      return { id: Number(r.rows[0].id), created: true }
    }
    const g = await make(Number(os.id), GROUP.name, GROUP.slug, 2, 50)
    console.log(`group  ${g.id} ${g.created ? 'CREATED' : 'exists'}`)
    const out = {}
    for (const [n, title, slug] of OS_LECTURES) {
      const t = await make(g.id, `Lec ${n}: ${title}`, slug, 3, n)
      out[n] = t.id
      console.log(`lec ${String(n).padStart(2)} ${t.id} ${t.created ? 'CREATED' : 'exists'}`)
    }
    await (dry ? c.query('ROLLBACK') : c.query('COMMIT'))
    console.log(dry ? 'DRY RUN - rolled back' : 'committed')
    console.log(JSON.stringify(out))
  } catch (e) { await c.query('ROLLBACK'); throw e } finally { c.release(); await pool.end() }
}
if (process.argv[1] && process.argv[1].endsWith('seed_os_lecture_topics.mjs')) main().catch((e) => { console.error(e); process.exit(1) })

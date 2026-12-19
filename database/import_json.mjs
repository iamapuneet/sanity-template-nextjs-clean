import fs from 'fs'
import path from 'path'
import { pool } from './db.mjs'

function normalizeStr(str) {
  if (!str) return ''
  return String(str).trim().toLowerCase().replace(/[\s\-_]+/g, ' ')
}

// Optional rich media for a question/explanation: a data table and/or an image.
// JSON keys on a question: table {caption?, headers[], rows[][]}, image (URL or /uploads path), image_caption,
// explanation_table, explanation_image, explanation_image_caption.
export function buildMedia(table, image, caption) {
  const out = {}
  if (table && Array.isArray(table.rows) && table.rows.length > 0) {
    const headers = Array.isArray(table.headers) ? table.headers.map((h) => String(h ?? '')) : []
    const rows = table.rows.map((r) => (Array.isArray(r) ? r : []).map((c) => String(c ?? '')))
    out.table = { caption: table.caption ? String(table.caption) : undefined, headers, rows }
  }
  if (image && String(image).trim()) {
    out.image = String(image).trim()
    if (caption) out.image_caption = String(caption)
  }
  return Object.keys(out).length ? JSON.stringify(out) : null
}

function slugify(str) {
  return String(str || 'topic')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

function normalizeDifficulty(d) {
  const val = String(d || 'medium').toLowerCase()
  if (val === 'low' || val === 'easy') return { qDiff: 'easy', aDiff: 'low' }
  if (val === 'high' || val === 'hard') return { qDiff: 'hard', aDiff: 'high' }
  return { qDiff: 'medium', aDiff: 'medium' }
}

// Built-in aliases for common shorthand topic names in AI/Coaching JSONs
const TOPIC_ALIASES = {
  'computer fundamentals': ['computer fundamentals and hardware', 'computer basics'],
  'hardware': ['computer fundamentals and hardware', 'hardware, software and firmware', 'memory and storage'],
  'software': ['system software vs application software', 'operating system (os)', 'introduction and functions'],
  'os': ['operating system (os)'],
  'operating system': ['operating system (os)'],
  'booting': ['booting: cold boot and warm boot', 'bios, uefi, post and boot loader: basic roles'],
  'blood relation': ['blood relations'],
  'direction': ['direction sense'],
  'coding decoding': ['coding-decoding'],
  'series': ['number and alphabet series'],
  'puzzle': ['arrangement and puzzles'],
  'rajasthan gk': ['rajasthan general knowledge'],
  'current affairs': ['sports and current affairs'],
}

function normalizeOptions(rawOptions, correctAnswerKey) {
  const result = []
  if (Array.isArray(rawOptions)) {
    rawOptions.forEach((opt, idx) => {
      const key = String(opt.key || ['A', 'B', 'C', 'D'][idx] || idx + 1).toUpperCase()
      result.push({
        key,
        text: (opt.text || opt.option_text || opt.text_hi || '').trim(),
        text_hi: (opt.text_hi || opt.option_text_hi || '').trim() || null,
        is_correct: Boolean(opt.is_correct) || (correctAnswerKey ? key === String(correctAnswerKey).toUpperCase() : false),
      })
    })
  } else if (rawOptions && typeof rawOptions === 'object') {
    for (const [k, val] of Object.entries(rawOptions)) {
      const key = k.toUpperCase()
      if (typeof val === 'string') {
        result.push({
          key,
          text: val.trim(),
          text_hi: val.trim(),
          is_correct: correctAnswerKey ? key === String(correctAnswerKey).toUpperCase() : false,
        })
      } else if (val && typeof val === 'object') {
        result.push({
          key,
          text: (val.text || val.option_text || val.text_hi || '').trim(),
          text_hi: (val.text_hi || val.option_text_hi || '').trim() || null,
          is_correct: Boolean(val.is_correct) || (correctAnswerKey ? key === String(correctAnswerKey).toUpperCase() : false),
        })
      }
    }
  }
  return result
}

async function resolveTopicId(client, subjectId, topicName, topicSlug, topicList, allowCreate = true) {
  if (!topicName && !topicSlug) return null

  const candidates = [topicName, topicSlug].filter(Boolean)
  const normTarget = normalizeStr(topicName || topicSlug)

  // 1. Exact / normalized match on topics of this subject
  for (const cand of candidates) {
    const n = normalizeStr(cand)
    const found = topicList.find(
      (t) => Number(t.subject_id) === Number(subjectId) && (normalizeStr(t.name) === n || normalizeStr(t.slug) === n)
    )
    if (found) return Number(found.id)
  }

  // 2. Alias lookup
  const aliases = TOPIC_ALIASES[normTarget] || []
  for (const alias of aliases) {
    const found = topicList.find(
      (t) => Number(t.subject_id) === Number(subjectId) && normalizeStr(t.name) === normalizeStr(alias)
    )
    if (found) return Number(found.id)
  }

  // 3. Partial contains match (prefer level 1 or 2)
  const partial = topicList
    .filter((t) => Number(t.subject_id) === Number(subjectId) && normalizeStr(t.name).includes(normTarget))
    .sort((a, b) => Number(a.level || 1) - Number(b.level || 1))
  if (partial.length > 0) return Number(partial[0].id)

  if (!allowCreate) return null

  // 4. Create new Level 1 topic under this subject if genuinely new
  const cleanName = String(topicName || topicSlug).trim()
  const newSlug = `${slugify(cleanName)}-${Date.now().toString().slice(-4)}`
  const ins = await client.query(
    `INSERT INTO topics (subject_id, parent_id, name, slug, priority, level, order_index, status, created_at)
     VALUES ($1, NULL, $2, $3, 'high', 1, 99, 'active', NOW())
     RETURNING id, subject_id, name, slug, level`,
    [subjectId, cleanName, newSlug]
  )
  const created = ins.rows[0]
  topicList.push(created)
  console.log(`  + Created new topic "${cleanName}" (ID: ${created.id}) under Subject ${subjectId}`)
  return Number(created.id)
}

async function importMockJson(filePath) {
  const absPath = path.isAbsolute(filePath) ? filePath : path.resolve(process.cwd(), filePath)
  if (!fs.existsSync(absPath)) {
    console.error(`File not found: ${absPath}`)
    process.exit(1)
  }

  const payload = JSON.parse(fs.readFileSync(absPath, 'utf8'))
  const questions = Array.isArray(payload.questions) ? payload.questions : []
  if (questions.length === 0) {
    console.error('JSON contains 0 questions. Aborting.')
    process.exit(1)
  }

  const client = await pool.connect()
  try {
    await client.query(`ALTER TABLE assessments ADD COLUMN IF NOT EXISTS source VARCHAR(255) NULL;`)
    await client.query(`ALTER TABLE questions ADD COLUMN IF NOT EXISTS question_media TEXT NULL;`)
    await client.query(`ALTER TABLE questions ADD COLUMN IF NOT EXISTS explanation_media TEXT NULL;`)
    await client.query('BEGIN')

    // Load metadata
    const exams = (await client.query('SELECT id, name, code FROM exams ORDER BY id')).rows
    const subjects = (await client.query('SELECT id, name, code FROM subjects ORDER BY id')).rows
    const topics = (await client.query('SELECT id, subject_id, parent_id, name, slug, level FROM topics ORDER BY level ASC, id ASC')).rows

    const matchedExam =
      exams.find((e) => normalizeStr(e.code) === normalizeStr(payload.exam_code) || normalizeStr(e.name) === normalizeStr(payload.exam_name)) ||
      exams[0]
    const examId = matchedExam?.id || 1

    const sourceLabel = (payload.source || '').trim() || 'ExamForge Standard'
    const testTitle = (payload.title || payload.test_title || `${payload.topic || 'Mock'} Practice Test`).trim()
    const { qDiff: defaultQDiff, aDiff } = normalizeDifficulty(payload.difficulty_level || payload.difficulty)
    const marksPerQ = Number(payload.marks_per_question ?? 1.0)
    const negMarksPerQ = Number(payload.negative_marks_per_question ?? 0.25)
    const durationMinutes = Number(payload.duration_minutes || Math.max(15, questions.length))
    const passingPct = Number(payload.passing_percentage ?? 40.0)

    console.log(`\n================================================`)
    console.log(`Importing: ${path.basename(absPath)}`)
    console.log(`Title    : ${testTitle}`)
    console.log(`Source   : ${sourceLabel}`)
    console.log(`Questions: ${questions.length}`)
    console.log(`================================================`)

    const resolvedSubjectCounts = {}
    const resolvedTopicCounts = {}
    const linkedQuestions = []
    let inserted = 0
    let updated = 0

    for (let i = 0; i < questions.length; i++) {
      const q = questions[i]
      const subIdent = q.subject_code || q.subject_name || payload.subject_code || payload.subject
      const matchedSub =
        subjects.find(
          (s) =>
            normalizeStr(s.code) === normalizeStr(subIdent) ||
            normalizeStr(s.name) === normalizeStr(subIdent) ||
            normalizeStr(s.name).includes(normalizeStr(subIdent))
        ) || subjects[0]

      const subjectId = Number(matchedSub.id)
      resolvedSubjectCounts[subjectId] = (resolvedSubjectCounts[subjectId] || 0) + 1

      const topicIdent = q.topic_name || q.subcategory || q.category || q.topic || payload.main_topic_name || payload.topic
      let topicId = q.topic_id ? Number(q.topic_id) : await resolveTopicId(client, subjectId, topicIdent, q.topic_slug, topics, true)
      if (!topicId) {
        const firstSubTopic = topics.find((t) => Number(t.subject_id) === subjectId)
        topicId = Number(firstSubTopic?.id || 1)
      }
      resolvedTopicCounts[topicId] = (resolvedTopicCounts[topicId] || 0) + 1

      const qText = (q.question_text || q.question || q.question_text_hi || '').trim()
      const qTextHi = (q.question_text_hi || '').trim() || null
      const expEn = (q.explanation || '').trim() || null
      const expHi = (q.explanation_hi || '').trim() || null
      const qMarks = q.marks !== undefined ? Number(q.marks) : marksPerQ
      const qNeg = q.negative_marks !== undefined ? Number(q.negative_marks) : negMarksPerQ
      const qDifficulty = normalizeDifficulty(q.difficulty || payload.difficulty_level).qDiff || defaultQDiff
      const qMedia = buildMedia(q.table, q.image, q.image_caption)
      const expMedia = buildMedia(q.explanation_table, q.explanation_image, q.explanation_image_caption)
      const langCode = qTextHi && qText !== qTextHi ? 'both' : qTextHi ? 'hi' : 'en'

      const existing = await client.query(
        `SELECT id FROM questions WHERE subject_id = $1 AND question_text = $2 LIMIT 1`,
        [subjectId, qText]
      )

      let questionId
      if (existing.rows.length > 0) {
        questionId = existing.rows[0].id
        await client.query(
          `UPDATE questions
           SET topic_id = $1, question_text_hi = COALESCE($2, question_text_hi), explanation = COALESCE($3, explanation),
               explanation_hi = COALESCE($4, explanation_hi), difficulty = $5, status = 'approved',
               language_code = $6, source = $7, default_marks = $8, default_negative_marks = $9, updated_at = NOW(),
               question_media = COALESCE($11, question_media), explanation_media = COALESCE($12, explanation_media)
           WHERE id = $10`,
          [topicId, qTextHi, expEn, expHi, qDifficulty, langCode, sourceLabel, qMarks, qNeg, questionId, qMedia, expMedia]
        )
        await client.query(`DELETE FROM question_options WHERE question_id = $1`, [questionId])
        updated++
      } else {
        const qRes = await client.query(
          `INSERT INTO questions
           (subject_id, topic_id, question_text, question_text_hi, question_type, difficulty, status, explanation, explanation_hi, last_asked_in, last_asked_date, default_marks, default_negative_marks, language_code, source, created_at, question_media, explanation_media)
           VALUES ($1, $2, $3, $4, 'single_choice', $5, 'approved', $6, $7, $8, $9, $10, $11, $12, $13, NOW(), $14, $15)
           RETURNING id`,
          [
            subjectId,
            topicId,
            qText,
            qTextHi,
            qDifficulty,
            expEn,
            expHi,
            q.last_asked_in || null,
            q.last_asked_date || null,
            qMarks,
            qNeg,
            langCode,
            sourceLabel,
            qMedia,
            expMedia,
          ]
        )
        questionId = qRes.rows[0].id
        inserted++
      }

      const opts = normalizeOptions(q.options, q.correct_answer)
      for (let oIdx = 0; oIdx < opts.length; oIdx++) {
        const opt = opts[oIdx]
        await client.query(
          `INSERT INTO question_options (question_id, option_key, option_text, option_text_hi, is_correct, order_index)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [questionId, opt.key, opt.text, opt.text_hi, opt.is_correct ? 1 : 0, oIdx + 1]
        )
      }

      linkedQuestions.push({ questionId, marks: qMarks, negative_marks: qNeg })
    }

    // Determine primary subject & topic for the Assessment
    const topSubjectEntries = Object.entries(resolvedSubjectCounts).sort((a, b) => b[1] - a[1])
    const primarySubjectId = topSubjectEntries.length === 1 ? Number(topSubjectEntries[0][0]) : Number(topSubjectEntries[0][0])

    let assessmentTopicId = payload.main_topic_id ? Number(payload.main_topic_id) : null
    if (!assessmentTopicId && (payload.main_topic_name || payload.topic)) {
      assessmentTopicId = await resolveTopicId(client, primarySubjectId, payload.main_topic_name || payload.topic, null, topics, false)
    }
    if (!assessmentTopicId) {
      const topTopicEntries = Object.entries(resolvedTopicCounts).sort((a, b) => b[1] - a[1])
      assessmentTopicId = topTopicEntries[0] ? Number(topTopicEntries[0][0]) : null
    }

    const totalMarks = linkedQuestions.reduce((sum, q) => sum + q.marks, 0)
    const testSlug = payload.slug || slugify(testTitle)

    const existAssess = await client.query(
      `SELECT id FROM assessments WHERE slug = $1 OR LOWER(title) = LOWER($2) LIMIT 1`,
      [testSlug, testTitle]
    )

    let assessmentId
    if (existAssess.rows.length > 0) {
      assessmentId = existAssess.rows[0].id
      await client.query(
        `UPDATE assessments
         SET title = $1, description = $2, exam_id = $3, subject_id = $4, topic_id = COALESCE($5, topic_id),
             assessment_type = $6, difficulty_level = $7, duration_minutes = $8, total_questions = $9,
             total_marks = $10, passing_percentage = $11, status = 'published', source = $12, updated_at = NOW()
         WHERE id = $13`,
        [
          testTitle,
          payload.description || `${testTitle} (${sourceLabel})`,
          examId,
          primarySubjectId,
          assessmentTopicId,
          payload.assessment_type || 'mock',
          aDiff,
          durationMinutes,
          linkedQuestions.length,
          totalMarks,
          passingPct,
          sourceLabel === 'ExamForge Standard' ? null : sourceLabel,
          assessmentId,
        ]
      )
      await client.query(`DELETE FROM assessment_questions WHERE assessment_id = $1`, [assessmentId])
    } else {
      const aRes = await client.query(
        `INSERT INTO assessments
         (title, slug, description, exam_id, subject_id, topic_id, assessment_type, difficulty_level, duration_minutes, total_questions, total_marks, passing_percentage, status, source, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, 'published', $13, NOW())
         RETURNING id`,
        [
          testTitle,
          testSlug,
          payload.description || `${testTitle} (${sourceLabel})`,
          examId,
          primarySubjectId,
          assessmentTopicId,
          payload.assessment_type || 'mock',
          aDiff,
          durationMinutes,
          linkedQuestions.length,
          totalMarks,
          passingPct,
          sourceLabel === 'ExamForge Standard' ? null : sourceLabel,
        ]
      )
      assessmentId = aRes.rows[0].id
    }

    for (let i = 0; i < linkedQuestions.length; i++) {
      await client.query(
        `INSERT INTO assessment_questions (assessment_id, question_id, order_index, marks, negative_marks)
         VALUES ($1, $2, $3, $4, $5)`,
        [assessmentId, linkedQuestions[i].questionId, i + 1, linkedQuestions[i].marks, linkedQuestions[i].negative_marks]
      )
    }

    // Assign to active students so they can immediately access it
    const activeStudents = (await client.query(`SELECT id FROM students WHERE account_status = 'active' AND deleted_at IS NULL`)).rows
    for (const st of activeStudents) {
      await client.query(
        `INSERT INTO mock_test_assignments (student_id, mock_test_id, assigned_by, assignment_status, assigned_at)
         VALUES ($1, $2, 1, 'assigned', NOW())
         ON CONFLICT (student_id, mock_test_id) DO UPDATE SET assignment_status = 'assigned', revoked_at = NULL, updated_at = NOW()`,
        [st.id, assessmentId]
      )
    }

    await client.query('COMMIT')
    console.log(`✓ Questions: ${inserted} inserted, ${updated} updated (Source: "${sourceLabel}")`)
    console.log(`✓ Assessment ID: ${assessmentId} | Subject ID: ${primarySubjectId} | Topic ID: ${assessmentTopicId}`)
    console.log(`✓ Assigned to ${activeStudents.length} active student(s).`)
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
    await pool.end()
  }
}

const targetArg = process.argv[2]
if (!targetArg) {
  console.error('Usage: node database/import_json.mjs mock_data/<file>.json')
  process.exit(1)
}

importMockJson(targetArg).catch((err) => {
  console.error('Import failed:', err)
  process.exit(1)
})

import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { pool } from './db.mjs'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Question-number -> specific CIT subtopic ID mapping for accurate categorization
const QUESTION_TOPIC_MAP = {
  1: 477,  // IPO cycle
  2: 478,  // Hardware, software and firmware
  3: 545,  // System software vs application software
  4: 545,
  5: 545,
  6: 545,
  7: 545,
  8: 545,
  9: 545,
  10: 545,
  11: 477, // IPO cycle
  12: 485, // CPU: purpose and functions
  13: 504, // Input and output devices
  14: 504,
  15: 493, // Memory and storage
  16: 493,
  17: 493,
  18: 493,
  19: 493,
  20: 493,
  21: 474, // Computer basics
  22: 545,
  23: 545,
  24: 546, // Examples of operating systems
  25: 545,
  26: 477, // IPO cycle
  27: 544, // User interface and resource management
  28: 543, // Main OS functions: process, memory, file, device, security
  29: 543,
  30: 543,
  31: 543,
  32: 543,
  33: 546, // Examples of operating systems
  34: 544, // User interface
  35: 561, // Kernel: meaning and function
  36: 561,
  37: 561,
  38: 561,
  39: 562, // Shell: meaning and function
  40: 564, // System calls: basic purpose
  41: 564,
  42: 564,
  43: 564,
  44: 564,
  45: 564,
  46: 564,
  47: 564,
  48: 564,
  49: 565, // Booting
  50: 566, // BIOS, UEFI, POST and boot loader
}

async function run() {
  const jsonPath = path.resolve(__dirname, '..', 'mock_data', '04_computech_computer_fundamentals_os_booting.json')
  const payload = JSON.parse(fs.readFileSync(jsonPath, 'utf8'))

  const client = await pool.connect()
  try {
    console.log('Connected to database. Ensuring assessments.source column...')
    await client.query(`ALTER TABLE assessments ADD COLUMN IF NOT EXISTS source VARCHAR(255) NULL;`)

    await client.query('BEGIN')

    // 1. Resolve exam and subject
    const examRes = await client.query(`SELECT id FROM exams WHERE code = $1 LIMIT 1`, [payload.exam_code || 'RAJ_IA_2026'])
    const examId = examRes.rows[0]?.id || 1

    const subRes = await client.query(`SELECT id FROM subjects WHERE code = 'CIT' LIMIT 1`)
    const subjectId = subRes.rows[0]?.id || 1

    const sourceLabel = payload.source || 'Computech Coaching'
    const marksPerQ = Number(payload.marks_per_question ?? 1.0)
    const negMarksPerQ = Number(payload.negative_marks_per_question ?? 0.25)

    // 2. Insert or update all 50 bilingual questions into their specific topics under CIT
    const linkedQuestionIds = []
    let insertedCount = 0
    let updatedCount = 0

    for (let i = 0; i < payload.questions.length; i++) {
      const q = payload.questions[i]
      const qNum = q.question_number || i + 1
      const fallbackTopic = q.topic_name === 'Hardware' ? 473 : q.topic_name === 'Software' ? 540 : 474
      const topicId = QUESTION_TOPIC_MAP[qNum] || fallbackTopic

      const existing = await client.query(
        `SELECT id FROM questions WHERE subject_id = $1 AND question_text = $2 LIMIT 1`,
        [subjectId, q.question_text.trim()]
      )

      let questionId
      if (existing.rows.length > 0) {
        questionId = existing.rows[0].id
        await client.query(
          `UPDATE questions
           SET topic_id = $1,
               question_text_hi = $2,
               explanation = $3,
               explanation_hi = $4,
               difficulty = $5,
               status = 'approved',
               language_code = 'both',
               source = $6,
               default_marks = $7,
               default_negative_marks = $8,
               updated_at = NOW()
           WHERE id = $9`,
          [
            topicId,
            q.question_text_hi?.trim() || null,
            q.explanation?.trim() || null,
            q.explanation_hi?.trim() || null,
            payload.difficulty_level || 'medium',
            sourceLabel,
            marksPerQ,
            negMarksPerQ,
            questionId,
          ]
        )
        await client.query(`DELETE FROM question_options WHERE question_id = $1`, [questionId])
        updatedCount++
      } else {
        const qRes = await client.query(
          `INSERT INTO questions
           (subject_id, topic_id, question_text, question_text_hi, question_type, difficulty, status, explanation, explanation_hi, default_marks, default_negative_marks, language_code, source, created_at)
           VALUES ($1, $2, $3, $4, 'single_choice', $5, 'approved', $6, $7, $8, $9, 'both', $10, NOW())
           RETURNING id`,
          [
            subjectId,
            topicId,
            q.question_text.trim(),
            q.question_text_hi?.trim() || null,
            payload.difficulty_level || 'medium',
            q.explanation?.trim() || null,
            q.explanation_hi?.trim() || null,
            marksPerQ,
            negMarksPerQ,
            sourceLabel,
          ]
        )
        questionId = qRes.rows[0].id
        insertedCount++
      }

      const optKeys = ['A', 'B', 'C', 'D']
      for (let oIdx = 0; oIdx < optKeys.length; oIdx++) {
        const key = optKeys[oIdx]
        const opt = q.options[key]
        if (!opt) continue
        await client.query(
          `INSERT INTO question_options (question_id, option_key, option_text, option_text_hi, is_correct, order_index)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [questionId, key, opt.text.trim(), opt.text_hi?.trim() || null, opt.is_correct ? 1 : 0, oIdx + 1]
        )
      }

      linkedQuestionIds.push(questionId)
    }

    // 3. Create or Update separate OS Assessment under Operating System (OS) (topic_id = 540)
    const slug = 'computech-os-fundamentals-booting-mock-01'
    const existingAssess = await client.query(`SELECT id FROM assessments WHERE slug = $1 LIMIT 1`, [slug])

    let assessmentId
    if (existingAssess.rows.length > 0) {
      assessmentId = existingAssess.rows[0].id
      await client.query(
        `UPDATE assessments
         SET title = $1,
             description = $2,
             exam_id = $3,
             subject_id = $4,
             topic_id = 540,
             assessment_type = 'mock',
             difficulty_level = $5,
             duration_minutes = $6,
             total_questions = $7,
             total_marks = $8,
             passing_percentage = $9,
             status = 'published',
             source = $10,
             updated_at = NOW()
         WHERE id = $11`,
        [
          payload.title.trim(),
          payload.description.trim(),
          examId,
          subjectId,
          payload.difficulty_level || 'medium',
          payload.duration_minutes || 60,
          linkedQuestionIds.length,
          linkedQuestionIds.length * marksPerQ,
          payload.passing_percentage || 40.0,
          sourceLabel,
          assessmentId,
        ]
      )
      await client.query(`DELETE FROM assessment_questions WHERE assessment_id = $1`, [assessmentId])
    } else {
      const aRes = await client.query(
        `INSERT INTO assessments
         (title, slug, description, exam_id, subject_id, topic_id, assessment_type, difficulty_level, duration_minutes, total_questions, total_marks, passing_percentage, status, source, created_at)
         VALUES ($1, $2, $3, $4, $5, 540, 'mock', $6, $7, $8, $9, $10, 'published', $11, NOW())
         RETURNING id`,
        [
          payload.title.trim(),
          slug,
          payload.description.trim(),
          examId,
          subjectId,
          payload.difficulty_level || 'medium',
          payload.duration_minutes || 60,
          linkedQuestionIds.length,
          linkedQuestionIds.length * marksPerQ,
          payload.passing_percentage || 40.0,
          sourceLabel,
        ]
      )
      assessmentId = aRes.rows[0].id
    }

    for (let i = 0; i < linkedQuestionIds.length; i++) {
      await client.query(
        `INSERT INTO assessment_questions (assessment_id, question_id, order_index, marks, negative_marks)
         VALUES ($1, $2, $3, $4, $5)`,
        [assessmentId, linkedQuestionIds[i], i + 1, marksPerQ, negMarksPerQ]
      )
    }

    // 4. Assign the new OS assessment to all active students
    const activeStudents = await client.query(
      `SELECT id FROM students WHERE account_status = 'active' AND deleted_at IS NULL`
    )
    for (const st of activeStudents.rows) {
      await client.query(
        `INSERT INTO mock_test_assignments (student_id, mock_test_id, assigned_by, assignment_status, assigned_at)
         VALUES ($1, $2, 1, 'assigned', NOW())
         ON CONFLICT (student_id, mock_test_id) DO UPDATE SET assignment_status = 'assigned', revoked_at = NULL, updated_at = NOW()`,
        [st.id, assessmentId]
      )
    }

    await client.query('COMMIT')
    console.log(`SUCCESS: Inserted ${insertedCount}, Updated ${updatedCount} questions (source='${sourceLabel}', subject_id=${subjectId}).`)
    console.log(`Assessment ID ${assessmentId} ("${payload.title}") created under Operating System (OS) [topic_id=540] & assigned to ${activeStudents.rows.length} active student(s).`)
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
    await pool.end()
  }
}

run().catch((err) => {
  console.error('Import error:', err)
  process.exit(1)
})

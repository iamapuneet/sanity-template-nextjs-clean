import { NextRequest, NextResponse } from 'next/server'
import db from '@/lib/db'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const topicId = Number(searchParams.get('topic_id'))

    if (!Number.isFinite(topicId) || topicId <= 0) {
      return NextResponse.json({ success: false, error: 'Valid topic_id is required' }, { status: 400 })
    }

    const [assessments]: any = await db.query(
      `SELECT id, title, total_questions
       FROM assessments
       WHERE topic_id = ? AND status = 'published'
       ORDER BY id ASC`,
      [topicId]
    )

    if (!assessments || assessments.length === 0) {
      return NextResponse.json({ success: true, sets: [] })
    }

    const assessmentIds = assessments.map((a: any) => a.id)
    const placeholders = assessmentIds.map(() => '?').join(',')

    const [rows]: any = await db.query(
      `SELECT
         aq.assessment_id,
         aq.order_index AS q_order,
         q.id AS question_id,
         q.question_text,
         q.question_text_hi,
         q.question_media,
         q.explanation_media,
         q.explanation,
         q.explanation_hi,
         qo.option_key,
         qo.option_text,
         qo.option_text_hi,
         qo.is_correct,
         qo.order_index AS o_order
       FROM assessment_questions aq
       JOIN questions q ON q.id = aq.question_id
       JOIN question_options qo ON qo.question_id = q.id
       WHERE aq.assessment_id IN (${placeholders})
       ORDER BY aq.assessment_id ASC, aq.order_index ASC, qo.order_index ASC`,
      assessmentIds
    )

    const setMap = new Map<number, { id: number; title: string; questions: any[] }>()
    for (const a of assessments) {
      setMap.set(a.id, { id: a.id, title: a.title, questions: [] })
    }

    const qMap = new Map<string, any>()
    for (const r of rows) {
      const set = setMap.get(r.assessment_id)
      if (!set) continue

      const qKey = `${r.assessment_id}-${r.question_id}`
      let qObj = qMap.get(qKey)
      if (!qObj) {
        qObj = {
          id: r.question_id,
          order: r.q_order,
          question_text: r.question_text,
          question_text_hi: r.question_text_hi,
          question_media: r.question_media,
          explanation_media: r.explanation_media,
          explanation: r.explanation,
          explanation_hi: r.explanation_hi,
          options: [],
        }
        qMap.set(qKey, qObj)
        set.questions.push(qObj)
      }

      qObj.options.push({
        key: r.option_key,
        text: r.option_text,
        text_hi: r.option_text_hi,
        is_correct: Boolean(r.is_correct === 1 || r.is_correct === true),
      })
    }

    return NextResponse.json({
      success: true,
      sets: Array.from(setMap.values()).filter((s) => s.questions.length > 0),
    })
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

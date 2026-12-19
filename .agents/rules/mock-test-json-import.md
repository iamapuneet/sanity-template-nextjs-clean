# Mock Data JSON Import Rules

Whenever the user drops a new Mock Test JSON in chat or into `mock_data/`, follow these exact rules:

## 1. Folder Structure
- Store every JSON file in `mock_data/` using descriptive snake_case naming with sequence prefix:
  - Example: `mock_data/04_computech_computer_fundamentals_os_booting.json`
  - Keep `mock_data/template.json` as the clean reference schema.

## 2. Standard JSON Schema
```json
{
  "exam_code": "RAJ_IA_2026",
  "title": "Test Title Here",
  "description": "Concise description",
  "source": "Computech Coaching",
  "assessment_type": "mock",
  "difficulty_level": "medium",
  "duration_minutes": 60,
  "passing_percentage": 40.0,
  "marks_per_question": 1.0,
  "negative_marks_per_question": 0.25,
  "main_topic_name": "Operating System (OS)",
  "questions": [
    {
      "question_number": 1,
      "subject_code": "CIT",
      "topic_name": "Computer Fundamentals",
      "question_text": "English question text",
      "question_text_hi": "हिंदी प्रश्न",
      "options": {
        "A": { "text": "...", "text_hi": "...", "is_correct": true },
        "B": { "text": "...", "text_hi": "...", "is_correct": false },
        "C": { "text": "...", "text_hi": "...", "is_correct": false },
        "D": { "text": "...", "text_hi": "...", "is_correct": false }
      },
      "explanation": "English explanation",
      "explanation_hi": "हिंदी व्याख्या"
    }
  ]
}
```

## 3. Mandatory Execution Steps on New JSON Drop
1. **Verify `source` / Coaching Tag**:
   - Identify if the JSON comes from a coaching institute (e.g. `Computech Coaching`) or specific exam (`PYQ`).
   - Set `"source"` at both the top-level JSON and on each imported `questions` row.
   - Ensure `assessments.source` is populated so filters on `/practice`, `/admin/practice-tests`, and `/admin/questions` work automatically.
2. **Verify Subject & Topic Placement**:
   - Insert every question under its particular `subject_code` (`CIT`, `RMA`, `MATH`, `GK`) and resolved `topic_id`.
   - If the mock test belongs to a primary syllabus topic (such as `Operating System (OS)` -> `main_topic_name: "Operating System (OS)"`), ensure the `assessments` row points to that topic (`topic_id`) so it appears cleanly in its separate topic bucket.
3. **Save & Import via Universal Importer**:
   - Save the JSON file inside `mock_data/`.
   - Run `node database/import_json.mjs mock_data/<filename>.json`.
   - The importer idempotently upserts bilingual questions + options, creates/updates the assessment, links `assessment_questions`, and assigns the test to active students in `mock_test_assignments`.

## 3b. Coaching / Source Tag Convention
- `source` = the coaching institute or origin of a question/test (e.g. `Computech Coaching`, `PYQ`).
- Questions or tests with **no** tag are the standard bank and are shown as `ExamForge Standard` in every filter. Storage note: on `assessments`/tests an empty source is stored as `NULL`; `database/import_json.mjs` writes the literal `ExamForge Standard` into `questions.source` for untagged questions. The admin questions API treats both `NULL`/blank and the literal as the same "ExamForge Standard" bucket, so either is fine.
- The 20 OS lecture-wise banks (topics `os-lec-*`, assessments `OS Lec%`) are tagged `Computech Coaching` at the user's request. For other AI-written questions leave `source` empty (standard) unless the user names the institute.
- Filters (all driven by live data, no hardcoded institute names):
  - `/practice` — Coaching / Source filter bar (assessment level)
  - `/admin/practice-tests` — source dropdown + edit tag
  - `/admin/questions` — source dropdown (includes `ExamForge Standard`), plus a Coaching / Source Tag field in the add/edit form (empty = standard)

## 4. Rule Evolution Policy (If JSON Deviates)
If a newly supplied JSON introduces:
- New keys / option shapes / extra metadata (like `last_asked_in`, `source`, new `subject_code`, or new topic hierarchy), OR
- New coaching institute / filter category requested by the user:
1. Update `database/import_json.mjs` to support the new fields while preserving backwards compatibility.
2. Update API/UI filters (`/practice`, `/admin/practice-tests`, `/admin/questions`) if new filter dimensions are needed.
3. Update `mock_data/README.md` and this rule file (`.agents/rules/mock-test-json-import.md`) so future imports follow the updated standard automatically.

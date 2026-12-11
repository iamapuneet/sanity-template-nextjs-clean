# `mock_data/` — ExamForge Mock Test JSON Drop Folder

All exam mock tests & bilingual question banks are stored in this folder as clean JSON files and imported into PostgreSQL with a single command.

## Quick Import Command
Run from repository root (`ExamForge/`):
```bash
node database/import_json.mjs mock_data/<your_file>.json
```

## Supported Features (Automatic)
- **Bilingual (`both`)**: Stores English + Hindi (`question_text`, `question_text_hi`, `explanation`, `explanation_hi`, and option `text` / `text_hi`).
- **Particular Subject & Topic Mapping**: Automatically resolves `subject_code` (`CIT`, `RMA`, `MATH`, `GK`) and `topic_name` (or optional top-level `main_topic_name` override for the assessment itself).
- **Coaching / Source Tagging & Filters**: Setting `"source": "Computech Coaching"` tags both the questions and the assessment, making them immediately filterable in:
  - Student Practice Portal (`/practice`)
  - Admin Mock Tests (`/admin/practice-tests`)
  - Admin Question Bank (`/admin/questions`)
- **Active Student Assignment**: Newly imported published tests are automatically assigned in `mock_test_assignments` to active students.

## Rule Updates
If you give a JSON with a slightly different format or a new coaching source/rule, `database/import_json.mjs`, `.agents/rules/mock-test-json-import.md`, and the UI/API filters are updated to keep everything automated.

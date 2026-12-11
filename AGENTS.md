<!-- BEGIN:nextjs-agent-rules -->

# Next.js: ALWAYS read docs before coding

Before any Next.js work, find and read the relevant doc in `node_modules/next/dist/docs/`. Your training data is outdated — the docs are the source of truth.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:mock-test-import-rules -->

# Mock Test JSON Drop & Coaching Filter Rules

When the user provides a Mock Test JSON (e.g., bilingual CIT / OS / Reasoning / Math / GK sets from coaching institutes like `Computech Coaching`), follow `.agents/rules/mock-test-json-import.md`:
1. Save the JSON under `mock_data/` (canonical template: `mock_data/template.json`).
2. Import into PostgreSQL using `node database/import_json.mjs mock_data/<filename>.json` so every question goes into its particular `subject_id` & `topic_id`, the assessment is placed in its target `topic_id`/`main_topic_name`, `source` is recorded on both `questions` and `assessments`, and active students get assigned automatically.
3. If a new JSON deviates from the schema or introduces a new coaching source/rule, update `database/import_json.mjs`, UI/API source filters, and `.agents/rules/mock-test-json-import.md`.

<!-- END:mock-test-import-rules -->

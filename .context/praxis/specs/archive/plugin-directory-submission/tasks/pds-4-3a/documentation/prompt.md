# pds-4-3a documentation

Repo root: `/data/projects/wp-component-editor`. Spec: `.context/praxis/specs/plugin-directory-submission/`. Follow `.context/praxis/templates/documentation/standard.md` (or `deviation.md` if the generator recorded deviations), including its DO NOT COMMIT hard constraint.

This task was inserted mid-phase by the orchestrator at the maker's direction; it is NOT yet in `tasks/index.yaml`. Your bookkeeping:

1. **Register the task** in `tasks/index.yaml` directly after the `pds-4-3` entry, mirroring the field set of its neighbours: `id: pds-4-3a`, the title from `tasks/pds-4-3a/index.yaml`, `phase: 4`, `default_model: sonnet`, `folder: tasks/pds-4-3a/`, `status` from the `task_status_intent` you receive, `complexity: 2hr`, `dependencies: [pds-4-2]`, `validations: [php-test, type-check, lint, test, build:free, build:premium, check-pot, browser]`, `advisory_template: generator/general.md`, `requires_human_review: false`, `failure_count`, `last_failure_reason`, `diagrams: []`, `lessons: []`, `deviations` (from the generator). Increment `meta.total_tasks` by 1. Add `pds-4-3a` to `pds-4-review`'s `dependencies`. Set `next_task: pds-4-3` (pds-4-3 resumes with a maker-directed revise round retaking screenshot-1; it stays `pending`).
2. **Progress session** per the template (two-step: write the session `.md`, then register it in `progress/index.yaml`). Record the maker decision verbatim in substance: the `{id, url, alt, thumbnail}` object is the canonical stored image shape by design (keeps templates free of ad-hoc lookups); importer changed, field unchanged.
3. **Coordination note** (line-start token): `COORDINATION-NOTE (open): [pds-4-3a → pds-4-3]` — the importer fix has landed; pds-4-3's revise round retakes screenshot-1 per `tasks/pds-4-3/handoffs/visual-approval-result-1.md`. If any existing open note says screenshot-1 must be retaken after an image fix, cross-reference it.
4. **Commit message(s)** in your handoff: one for the monorepo, format `[pds-4-3a]: fix - <summary>` with a body; and, only if the generator edited files in the nested `docs-site/` repo, a separate docs-site commit message. End each with `Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>`.

Use `rg`, never grep. Also write `handoffs/process-reflection-documentation.md`.

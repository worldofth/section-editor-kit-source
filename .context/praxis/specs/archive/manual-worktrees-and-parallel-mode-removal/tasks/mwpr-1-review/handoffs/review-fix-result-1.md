# Review Fix: Phase 1

## Scope Summary

Per the human-decision handoff (`human-decision-result-1.md`):

- **Decision 1 (code findings)**: APPROVE with zero findings — no code remediation needed.
- **Decision 2 (lessons)**: no recommendations — no lesson edits.
- **Decision 3 (template catalogue)**: human approved T1, T2, T3 — all three template-catalogue updates applied inline.

This review-fix dispatch is metadata-only: no source code touched.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| (none) | — | — | Decision 1 APPROVE — no findings recorded. |

## Deferred Findings

| Finding | Severity | Reason |
|---------|----------|--------|
| (none) | — | — |

## Lesson Changes Applied

None — Decision 2 had no lesson recommendations.

## Template Catalogue Changes Applied

### T1 (medium) — New `generator/config-file-edit.md` variant

- Created `/data/projects/wp-component-editor/.context/praxis/templates/generator/config-file-edit.md` (new file).
- Codifies four patterns observed in `mwpr-1-1`:
  1. **Inline-literal-edits contract** — the brief carries exact `old_string` / `new_string` shapes for every Edit call (deflecting discovery work back to task creation when the brief is under-specified).
  2. **Convention-reference-by-line-cite** — a single canonical file:line cite for project-wide convention (canonical example: `vite.config.ts:128` for bare-glob ignore form) anchors the prompt without a separate context file.
  3. **Bare-glob / quote-style / trailing-comma discipline** — convention-discipline section covering ignore-glob bare form, quote-style consistency (single quotes for ESLint, double quotes for JSON, file-prevailing style otherwise), and trailing-comma rules per file syntax.
  4. **Acceptance-gate self-checks** — three-step sweep (`rg -F` structural sweep + per-validation tool-output filter + surface-containment `git status` check) the generator runs before declaring done.
- Includes a JSONC-vs-JSON section noting `tsconfig.*.json` files are JSONC and that `tsc -b` is the authoritative JSON-validity gate (mirrors T2's evaluator-side wording).
- Includes a "When to Use This Template" gate distinguishing config-file-edit tasks from the parent `generator/general.md` shape.

### T2 (medium) — Amend `evaluator/prompt.md` JSONC-vs-JSON wording

- Edited `/data/projects/wp-component-editor/.context/praxis/templates/evaluator/prompt.md`.
- Added a new subsection **"JSON Validity for Config Files: JSONC vs JSON"** under Phase 3 (Qualitative Code Review), immediately after the Qualitative Feedback Rules and before the Subprocess-Injection Audit subsection.
- Wording mirrors the proposal from `phase-1-review.md` Section 3 Recommendation 2 (and the `process-reflection-evaluator.md` reflection that originally surfaced the friction):
  - `tsconfig.*.json` files are JSONC and must NOT be validated with `node -e "JSON.parse(...)"` — `JSON.parse` rejects JSONC with `SyntaxError: Expected double-quoted property name`.
  - Authoritative JSON-validity gate for tsconfig files is `tsc -b`'s successful exit during the type-check mechanical phase (Phase 1).
  - Strict-JSON files (`package.json`, `tsconfig.base.json` if comment-free, custom comment-free `*.json` configs) remain validatable with `JSON.parse` when the task-specific prompt requests it.
  - Disambiguation guidance: if unsure, grep for `/*` or `//` lines inside the file; presence indicates JSONC.

### T3 (low) — Selection guidance on `generator/general.md`

- Edited `/data/projects/wp-component-editor/.context/praxis/templates/generator/general.md`.
- Added a new **"Selection Guidance"** section at the top of the template (after the introductory paragraph, before "Your Task").
- Section clarifies `general.md` is well-suited to TypeScript utilities, build scripts, backend code, non-component tests, and one-off configuration-file edits. For config-file edits specifically, the section notes:
  - This template works when the prompt inlines literal `old_string` / `new_string` shapes (rather than asking the generator to discover them).
  - When the prompt inlines literal shapes AND cites a convention reference by file:line, prefer `generator/config-file-edit.md` instead.
- Pointer to the new variant satisfies the "once Recommendation 1's variant exists, the selection note should point at it" clause from the review report.

### Composition diagram sync

- Edited `/data/projects/wp-component-editor/.context/praxis/templates/composition-diagram.md` in three places:
  1. **New section** for `generator/config-file-edit.md` inserted directly before the `generator/general.md` section. Mirrors the catalogue conventions used for other specialised variants (What it contains / Suited for / Examples / Selection guidance blocks).
  2. **Template Reference list** at the bottom: appended a new bullet for `generator/config-file-edit.md` describing the variant's scope, codified patterns, and derivation lineage (`mwpr-1-1` as the single data point at introduction). Also extended the `generator/general.md` bullet to note the new Selection Guidance block and the pointer to the variant.
  3. **Evaluator templates section**: extended the `evaluator/prompt.md` description (both the prose section and the Template Reference bullet) to note the Phase 3 JSON-validity subsection added by T2.

## Validation

- type-check: **PASS** (exit 0; `npm run type-check` clean)
- lint: **PASS** (exit 0; `npm run lint` clean)
- test: not applicable — Phase 1 scope is template-metadata edits only; no runtime code touched.
- build: not applicable — Phase 1 scope is template-metadata edits only; no runtime code touched.
- php-test: not applicable — Phase 1 scope is template-metadata edits only.

Surface containment confirmed via `git status`: the touched files are exactly the four expected template / composition-diagram files (`templates/generator/config-file-edit.md` [new], `templates/generator/general.md`, `templates/evaluator/prompt.md`, `templates/composition-diagram.md`) plus the review-pipeline bookkeeping artifacts produced by upstream steps. No source-file drift.

## Re-Review Recommendation

The applied changes are template-metadata edits (catalogue additions and wording clarifications) — they do NOT alter the code under review for Phase 1 of `manual-worktrees-and-parallel-mode-removal`. The original code review verdict (APPROVE) stands unchanged.

**Recommendation: no re-review required.** The Phase 1 review verdict is `passed`; the template-catalogue updates expand the template surface for future tasks but do not change the assessment of Phase 1's three config-file edits (`eslint.config.js`, `tsconfig.app.json`, `tsconfig.node.json`). The orchestrator can proceed directly to the documentation step, which will record the review outcome and advance `mwpr-1-review` to `passed`.

If the human prefers to re-run the Phase 1 review as a confirmation pass (e.g., to verify the new `config-file-edit.md` variant would be the right pick for a hypothetical future Phase 1 redo), it would be an optional confidence step rather than a required gate.

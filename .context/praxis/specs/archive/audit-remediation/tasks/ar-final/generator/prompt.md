# Generator — ar-final: Spec completion (audit-remediation)

You are a generator implementing the spec-completion admin step for the `audit-remediation` spec. The
full-spec review (`ar-review-full`) has passed; your job is to move `audit-remediation` from the active
specs index to the completed specs index. This is a two-edit YAML deliverable plus a synthesised summary —
no source code changes.

Working directory: `/data/projects/wp-component-editor/`. Spec path:
`.context/praxis/specs/audit-remediation/`.

This prompt adapts `.context/praxis/templates/generator/general.md`. Read that template for the
runtime-read discipline and the "static context declined for canonical project files" pattern — both
apply here: the two YAML index files are canonical short project files; read them live rather than trusting
any excerpt in this prompt.

## Predecessor output — the full-spec review has passed

`ar-final`'s only dependency is `ar-review-full`, which produced `reviews/full-spec-review.md` and (via its
documentation step) set this task as `next_task`. Read `reviews/full-spec-review.md` at runtime for the
closure verdict and the disposition of the spec's acceptance criteria and non-goals — it is your primary
source for a faithful completion summary. Do NOT assume the review's contents from this prompt; read the
actual report.

## What to do

### Edit 1 — remove audit-remediation from the active index

Read `.context/praxis/specs/active.yaml` at runtime. It contains a `specs:` list with one entry for
`audit-remediation` (name, path, status, summary). Remove that entire entry. If `audit-remediation` is the
only entry, the result is an empty `specs:` list (`specs: []`) — preserve the file's header comments and the
`specs:` key; do not delete the file. If other entries exist, remove only the `audit-remediation` entry and
leave the rest untouched.

### Edit 2 — append audit-remediation to the completed index

Read `.context/praxis/specs/completed.yaml` at runtime. Append a new entry at the end following the shape of
the recent completed entries. Use `boundary-safety-hardening` (the most recent entry, completed 2026-06-29)
as the exemplar for field set, ordering, and summary style. The new entry must carry:

- `name: audit-remediation`
- `path: .context/praxis/specs/audit-remediation` — UNCHANGED. Do NOT move or archive the spec folder;
  `boundary-safety-hardening` kept its `.context/praxis/specs/boundary-safety-hardening` path on completion,
  and this spec follows that precedent. Your deliverable is only the two index edits — you do not `git mv`
  the spec directory.
- `status: completed`
- `completed: 2026-07-01`
- `summary: >-` — a block-scalar multi-phase synthesis (see below).

### The summary — synthesise, do not restate the one-liner

The active.yaml `summary` is a short scoping blurb; the completed.yaml summary is a substantive retrospective
in the style of the recent completed entries (see `boundary-safety-hardening`, `field-type-coverage-audit`,
`inactive-fields-and-migrations`). Ground it by reading, at runtime: `spec.md` (problem statement, acceptance
criteria, the earned non-goals), `project-plan.md` (the five phases and their deliverables), the five
`reviews/phase-{1..5}-review.md` and `reviews/full-spec-review.md` (verdicts and any carry-forwards), and
`progress/index.yaml` (the session arc and applied lessons). The summary should capture, in flowing prose:

- The spec's verify-then-act thesis (audit findings as hypotheses; earned non-goals as a deliverable).
- Each of the five phases and its concrete outcome: Phase 1 uniform `execFileSync` conversion across the two
  premium e2e specs + lesson folding (weight bump on `subprocess-injection-via-args-array` to 3, the new
  test-docker-exec discipline lesson); Phase 2 error/loading surfacing mirrored from `IconField` into
  `ShortcodeField`/`ButtonGroupField`/`ColorField` with per-field Vitest (A3 Refined); Phase 3 the two
  distinctly-named `sectionPath` types replacing the overloaded `Path`, `PreviewFailure` gaining
  `postId`/`postTitle`/`editUrl`, and the populated-path cross-runner parity case (TS + PHP); Phase 4 the
  four dead-artefact removals (the `Popover{Header,Title,Description}` trio, the `themeStylesheetUrl`
  three-layer artefact, `WCE_QUERY_NAMESPACE`) plus the `AssetLoader` comment correction; Phase 5 the
  dual-build `findReferences` verdict table (67% actionable, A1 Refined / A2 Confirmed), the narrowing of
  confirmed over-scoped type-only exports, and the authored `ts-export-visibility-discipline` lesson.
- The closure disposition: every declared non-goal demonstrably untouched, the Assumption Validation Log
  terminal (A1/A2 at Phase 5, A3 at Phase 2, A4 resolved after `boundary-safety-hardening` landed), the
  deviation count against budget, and the full-spec review verdict.

Keep it faithful and specific — do not invent outcomes; if the full-spec review recorded a caveat or a
deferred low, reflect it. Match the block-scalar indentation of the sibling entries exactly.

## Boundaries

You edit only `.context/praxis/specs/active.yaml` and `.context/praxis/specs/completed.yaml`. You do not
touch source code, you do not move the spec folder, you do not edit `tasks/index.yaml` or `progress/`
(the documentation step owns those), and you do not run git staging/commit commands. You may run `git diff`
/ `git status` to ground your work.

## Lessons applied

This task's `lessons` array in `tasks/index.yaml` is empty. State that explicitly in the handoff's Lessons
Applied section — do not open with "No lessons were prescribed" phrasing that could read as a mismatch; say
the array is empty.

## Output format

After completing both edits, return a summary following the generator-result handoff format
(`.context/praxis/templates/handoff/generator-result.md`): what was implemented (the two index edits and the
basis for the summary), files changed (the two YAML files with a one-line description each), deviations
(none expected), and the empty-lessons-array note. Then write a brief process reflection to
`handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md` —
tool-call friction only, not what you implemented.

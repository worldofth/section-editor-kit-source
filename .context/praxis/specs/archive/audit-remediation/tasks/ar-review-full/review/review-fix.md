# Review Fix — full-spec review (audit-remediation)

You remediate the approved findings from the audit-remediation full-spec (closure) review. This adapts
`.context/praxis/templates/review/review-fix.md`; read that template for the full inline-vs-task-creation
execution paths. This prompt records the closure scoping context so you do not re-derive it.

## Scoping is already decided — read the human-decision handoff first

In this pipeline the human-decision step (`review/human-decision.md`) owns scoping. Before doing anything,
read the human-decision handoff (`handoffs/human-decision-result-*.md`) and the review report
(`reviews/full-spec-review.md`). The human-decision handoff records exactly which code findings, lesson
recommendations, and template catalogue recommendations were approved (and any per-finding
modifications). Honour those recorded verdicts — do NOT re-present the findings and re-ask the human "what
would you like to fix?" The base template's Step 1/Step 2 (present findings, get scoping) are already
satisfied by the human-decision step; your job is Step 3 (assess complexity) onward, executing the
recorded scope.

If `REQUEST_CHANGES` was not chosen (APPROVE or BLOCK), this step does not run — the orchestrator routes
straight to documentation.

## Default to the inline path

The spec is fully implemented and every phase has already been individually reviewed and remediated; a
closure review's findings are typically small cross-cutting corrections (a missing canonical review doc, an
AVL bookkeeping row, a documentation-consistency fix), not new feature work. The expected remediation path
is **inline**: fix the findings directly. Only escalate to task-creation (or a fractional sub-phase) if the
approved scope unexpectedly uncovers substantial unbuilt work — unlikely at closure for a hygiene spec.

## Likely closure fix shapes

The findings this review can realistically produce, and how to remediate each:

- **A missing canonical phase-review doc (dual-write sweep).** If the Dual-Write Retroactive Sweep flagged
  `reviews/phase-{N}-review.md` as MISSING while `tasks/{phase-review-task-id}/handoffs/review-result-1.md`
  exists, propagate the canonical doc by copying the per-task handoff content into `reviews/phase-{N}-review.md`
  (adapting only the header framing). At task-creation time all five (phase-1 … phase-5) were present, so
  this finding is not expected — but honour it if the sweep surfaced it.
- **An AVL row left non-terminal at closure.** If a Section 1 / appendix finding is that an Assumption
  Validation Log row still reads `Pending` / `Assumed` after its validating phase landed clean evidence,
  advance the row in `spec.md` per that phase's grounded evidence (Current Status → Confirmed/Refined/
  Invalidated, Validated When, Validation Method, Outcome). A4 in particular (land after
  `boundary-safety-hardening`) is now resolvable to a terminal state — that spec completed 2026-06-29. This
  is a lesson/AVL bookkeeping fix, applied inline; after editing, verify with `git diff -- spec.md` that the
  row cell actually changed (a narrated-but-unedited row is the recurring trap).
- **A touched declared-non-goal.** If the non-goal-preservation check found that a vendored shadcn
  primitive, a `permission_callback` idiom, the `renderEnvelope`/`wce_extension_registry` comment,
  `ConfigFileManager`, or a test-only/intentional/dynamic/vendored export was modified, restore it to its
  pre-spec state (the spec's central promise is that every declared non-goal is demonstrably untouched) and
  record the correction. If the modification turns out to be legitimate and the non-goal declaration is what
  is stale, update the declaration instead — but only with explicit human confirmation, since non-goals are
  contract.
- **An unaddressed carry-forward from a prior phase review.** If Previous Review Integration found a
  finding a phase review marked "address later" that fell through the cracks, address it inline (or, if it
  is genuinely large, create a follow-on task).
- **A cross-phase data-shape drift.** If the sectionPath / `PreviewFailure` end-to-end trace found the
  TS↔PHP key set drifted or the populated-path parity case is not live under both runners, fix the drift and
  re-run the parity case (`npm run test -- src/lib/migrations/runner.test.ts` and the PHP suite `make test`).
- **A red validation gate at HEAD.** Any `type-check` / `lint` / `test` / `build` / `make test` failure the
  review found at HEAD is not a pass-eligible closure state; fix it, including pre-existing failures
  (`test-failures-never-out-of-scope`).
- **An UNMET acceptance criterion.** If the AC closure re-walk found a criterion UNMET, either land the
  missing work inline (if small) or, with human confirmation, create a follow-on task — do not close the
  spec with a silently-dropped AC.

## Lesson and template changes are always inline

Per the base template, approved Decision 2 (lesson) and Decision 3 (template catalogue) changes are applied
inline regardless of the code-fix path — they are metadata/prompt edits. For a weight adjustment or summary
rewrite of an authored lesson, edit `lessons/index.yaml` and the matching `lessons/{id}.md`. For any new
lesson use the write-then-register two-step (write `lessons/{id}.md`, then Edit `lessons/index.yaml` to
append the entry and increment `total_lessons`). For template catalogue changes, edit the template file and
keep `templates/composition-diagram.md` in sync (add/modify the catalogue subsection and Template Reference
entry per the base template's "Update composition-diagram.md" section).

## Validation and closeout

After fixes, run the validation commands that apply to whatever you touched (`type-check`, `lint`, `build`,
`test` from `config/commands.json`, and `make test` for any PHP surface); fix any failure you encounter,
including pre-existing ones (`test-failures-never-out-of-scope`). Do NOT run `git commit` — the orchestrator
commits after the documentation step. Record what was fixed in your review-fix handoff (findings addressed
with status, lesson changes applied, template changes applied, validation outcome) per the base template's
Inline Execution Output format, and recommend a re-review to verify the remediation landed before the spec
leaves `active.yaml`.

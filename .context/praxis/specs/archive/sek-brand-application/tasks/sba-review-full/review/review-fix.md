# Review Fix — full-spec review (sek-brand-application)

You remediate the approved findings from the sek-brand-application full-spec (closure) review. This adapts
`.context/praxis/templates/review/review-fix.md`; read that template for the full inline-vs-task-creation
execution paths. This prompt records the closure scoping context so you do not re-derive it.

## Scoping is already decided — read the human-decision handoff first

In this pipeline the human-decision step (`review/human-decision.md`) owns scoping. Before doing anything,
read the human-decision handoff (`handoffs/human-decision-result-*.md`) and the review report
(`reviews/full-spec-review.md`). The human-decision handoff records exactly which code findings, lesson
recommendations, and template catalogue recommendations were approved (and any per-finding modifications),
plus the Closure-Phase Sidebar resolution (live verification run / waived / blocked). Honour those recorded
verdicts — do NOT re-present the findings and re-ask the human "what would you like to fix?" The base
template's Step 1/Step 2 (present findings, get scoping) are already satisfied by the human-decision step;
your job is Step 3 (assess complexity) onward, executing the recorded scope.

If `REQUEST_CHANGES` was not chosen (APPROVE or BLOCK), this step does not run — the orchestrator routes
straight to documentation.

## Default to the inline path

The spec is fully implemented and every phase has already been individually reviewed and remediated; a
closure review's findings are typically small cross-cutting corrections (a bookkeeping counter, a missing
disposition note, a documentation-consistency fix), not new feature work. The expected remediation path is
**inline**. Only escalate to task-creation (or a fractional sub-phase) if the approved scope unexpectedly
uncovers substantial unbuilt work. In particular: the maker's Phase-5 theme redo is NOT in scope for this
step under any decision — it is planned as future work through a frontend-exploration framework and a new
phase/spec; do not attempt to "fix the theme" here.

## Brand-file fix discipline

Any fix that touches a file under `.context/brand/` is a brand-contract edit and must re-verify against a
recorded maker decision before landing: cite the decision (sba-4-1 sign-off, sba-8-1 gate, sba-8-review
human-decision, or THIS review's human-decision handoff) in the fix record. If an approved finding implies
a brand-file edit with no recorded maker decision covering it, stop and surface it to the human rather than
inventing an approval. `tokens.json` changes additionally go through `generate:tokens` + `check:tokens`,
never a hand edit (`schema-generation-invariant`).

## Likely closure fix shapes

The findings this review can realistically produce, and how to remediate each:

- **An unrecorded or under-recorded Phase-5 rejection disposition.** If the review found the maker's
  aesthetic rejection + redo intent is not durably recorded at closure, add the disposition where the
  review recommends (typically spec.md — e.g. a note on the phases table or acceptance-criteria section
  stating the theme closes in a maker-rejected aesthetic state pending the planned redo, with a pointer at
  the sba-5-review human-decision handoff). Verify with `git diff -- spec.md` that the edit actually
  landed (a narrated-but-unedited row is the recurring trap).
- **The deviation meta-counter off-by-one.** If the reconciliation confirmed `current_count: 7` cannot be
  grounded (only 6 `budget_counted: true` entries exist and no orchestrator-level seventh is recorded),
  correct `meta.deviation_tracking.current_count` in `tasks/index.yaml` to the grounded number, citing the
  entry-by-entry count in the fix record. If the review located a legitimate seventh, leave the counter and
  record where it lives instead.
- **An AVL row left non-terminal or mislabelled.** Advance/correct the row in `spec.md` per the validating
  phase's grounded evidence (A7's canonical terminal label is `Refined`); verify with `git diff -- spec.md`.
- **A missing canonical phase-review doc (dual-write sweep).** Propagate `reviews/phase-{N}-review.md` by
  copying the per-task `handoffs/review-result-*.md` content (adapting only the header framing). Not
  expected — all eight were present at task-creation time.
- **A wet zero-grep hit or a red validation gate at HEAD.** Fix it, including pre-existing failures
  (`test-failures-never-out-of-scope`); re-run the exact sweep/gate to prove closure. For Playwright,
  dispatch the two projects sequentially, never in parallel
  (`playwright-concurrent-dispatch-shared-docker-race`), with `--output test-results/sba-review-full`.
- **A live-verification gap from the sidebar.** If the human chose path (a) and delegated the run to this
  step, rebuild the free bundle if stale, run the targeted agent-browser check of the retoned
  `FieldRenderer` banner on the Kitchen Sink fixture, and record the evidence (screenshot path + computed
  styles). agent-browser is the browser-gate for live surfaces — do not author a Playwright spec for this
  (`live-user-reproductions-belong-to-agent-browser-not-playwright`).
- **An unaddressed carry-forward from a prior phase review.** Address it inline, or with human
  confirmation create a follow-on task if genuinely large.
- **A strings/voice regression.** If the closure read found an inline user-facing literal that bypassed
  the stores or a value-asserting e2e spec stale against current copy, route the literal through the store
  / update the assertion and re-run the relevant suite.

## Lesson and template changes are always inline

Per the base template, approved Decision 2 (lesson) and Decision 3 (template catalogue) changes are applied
inline regardless of the code-fix path — they are metadata/prompt edits. For a weight adjustment or summary
rewrite, edit `lessons/index.yaml` and the matching `lessons/{id}.md`. For any new lesson use the
write-then-register two-step (write `lessons/{id}.md`, then Edit `lessons/index.yaml` to append the entry
and increment `total_lessons`). For template catalogue changes, edit the template file and keep
`templates/composition-diagram.md` in sync (add/modify the catalogue subsection and Template Reference
entry per the base template's "Update composition-diagram.md" section).

## Validation and closeout

After fixes, run the validation commands that apply to whatever you touched (`type-check`, `lint`, `test`,
builds from `.context/praxis/config/commands.json`, `make test` for any PHP surface, `check:tokens` for any token-pipeline
surface); fix any failure you encounter, including pre-existing ones (`test-failures-never-out-of-scope`).
Do NOT run `git commit` — the orchestrator commits after the documentation step. Record what was fixed in
your review-fix handoff (findings addressed with status, brand-decision citations for any brand-file edit,
lesson changes applied, template changes applied, validation outcome) per the base template's Inline
Execution Output format, and recommend a re-review to verify the remediation landed before the spec leaves
`active.yaml`.

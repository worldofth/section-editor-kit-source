# Review Fix — full-spec review (live-preview-lifecycle)

You remediate the approved findings from the live-preview-lifecycle full-spec (closure) review. This
adapts `.context/praxis/templates/review/review-fix.md`; read that template for the full
inline-vs-task-creation execution paths. This prompt records the closure scoping context so you do not
re-derive it.

## Scoping is already decided — read the human-decision handoff first

In this pipeline the human-decision step (`review/human-decision.md`) owns scoping. Before doing anything,
read the human-decision handoff (`handoffs/human-decision-result-*.md`) and the review report
(`reviews/full-spec-review.md`). The human-decision handoff records exactly which code findings, lesson
recommendations, and template catalogue recommendations were approved (and any per-finding modifications),
plus the Closure-Phase Sidebar resolution. Honour those recorded verdicts — do NOT re-present the findings
and re-ask the human "what would you like to fix?" The base template's Step 1/Step 2 (present findings,
get scoping) are already satisfied by the human-decision step; your job is Step 3 (assess complexity)
onward, executing the recorded scope.

If `REQUEST_CHANGES` was not chosen (APPROVE or BLOCK), this step does not run — the orchestrator routes
straight to documentation.

## Default to the inline path

The spec is fully implemented and every phase has already been individually reviewed and remediated; a
closure review's findings are typically small cross-cutting corrections (a bookkeeping counter, a stale
record line, a documentation-consistency fix), not new feature work. The expected remediation path is
**inline**. Only escalate to task-creation (or a fractional sub-phase) if the approved scope unexpectedly
uncovers substantial unbuilt work.

Two standing exclusions apply under ANY decision — both are recorded backlog by maker decision, not
fixable findings of this spec:

- **The `__global_wrapper__` section-add editor-unmount crash** (spec.md Deferred Follow-ups; pre-existing,
  different subsystem, discovered by lpl-3-2 under no-fix discipline). It warrants a tracked task in a
  future spec or backlog. Do not attempt to fix it here.
- **The A8 `{"fragments":[]}` degradation** (accepted Outcome B; the Review Trigger did not fire). Do not
  engineer a global-wrapper fragment renderer here.

If an approved finding is about the *record* of either item (e.g., the closure record misstates one),
fixing the record IS in scope — fixing the underlying behaviour is not.

## Likely closure fix shapes

The findings this review can realistically produce, and how to remediate each:

- **A misstated or under-recorded disposition.** If a Deferred Follow-up or Closure Disposition arc is
  misrepresented at closure, correct the spec.md record (Deferred Follow-ups entry, Closure Disposition
  entry, AVL outcome cell) against the source handoff it summarises, citing it. Verify with
  `git diff -- .context/praxis/specs/live-preview-lifecycle/spec.md` that the edit actually landed (a
  narrated-but-unedited row is the recurring trap).
- **An AVL row non-terminal or mislabelled.** Correct the row per the validating phase's grounded evidence
  (A2 and A8's canonical terminal label is `Refined`; the other seven are `Confirmed`); verify with
  `git diff -- spec.md`.
- **A missing canonical phase-review doc (dual-write sweep).** Propagate `reviews/phase-{N}-review.md` by
  copying the per-task `handoffs/review-result-*.md` content (adapting only the header framing). Not
  expected — all five were present at task-creation time.
- **A red validation gate, failed mermaid parse, or wet sweep at HEAD.** Fix it, including pre-existing
  failures (`test-failures-never-out-of-scope`); re-run the exact gate/sweep to prove closure. For
  Playwright, dispatch the specs sequentially, never in parallel
  (`playwright-concurrent-dispatch-shared-docker-race`), with per-run `--output test-results/<name>` dirs.
  For any TypeScript or theme-JS fix, rebuild before any browser evidence and confirm the correct chunk's
  hash moved (`bundle-rebuild-precondition-for-typescript-regressions` — the Sage theme's `app-*.js` has
  its own Vite pipeline; the preview script is its own Rollup entry).
- **A guide-vs-code mismatch.** The shipped code wins: fix the GUIDE (or diagram) to match the
  implementation. If the mismatch reveals a genuine code bug rather than a documentation error, surface it
  to the human as a cross-cutting escalation rather than silently changing runtime behaviour inside a
  closure fix.
- **A documentation/diagram staleness finding.** Edit the affected markdown; for any mermaid edit, re-run
  the mermaid-cli parse on the edited file before handing off (the Phase 5 gate discipline).
- **A live-verification gap from the sidebar.** Only if the human chose path (a) and delegated the run to
  this step: rebuild the affected bundle, run the targeted agent-browser check main-thread against the
  docker site (login flow and URLs in `.context/praxis/config/commands.json`), and record the evidence
  (screenshot path + observed behaviour). agent-browser is the browser-gate for live surfaces — do not
  author a Playwright spec for this (`live-user-reproductions-belong-to-agent-browser-not-playwright`).

## Lesson and template changes are always inline

Per the base template, approved Decision 2 (lesson) and Decision 3 (template catalogue) changes are applied
inline regardless of the code-fix path — they are metadata/prompt edits. For a weight adjustment or summary
rewrite, edit `.context/praxis/lessons/index.yaml` and the matching `lessons/{id}.md`. For any new lesson
use the write-then-register two-step (write `lessons/{id}.md`, then Edit `lessons/index.yaml` to append the
entry and increment `total_lessons`). For template catalogue changes, edit the template file and keep
`.context/praxis/templates/composition-diagram.md` in sync (add/modify the catalogue subsection and
Template Reference entry per the base template's "Update composition-diagram.md" section).

## Validation and closeout

After fixes, run the validation commands that apply to whatever you touched (from
`.context/praxis/config/commands.json`: `type-check`, `lint`, `test`, the builds, `make test` for any PHP
surface); fix any failure you encounter, including pre-existing ones (`test-failures-never-out-of-scope`).
If you changed runtime source after the closure gate run, either re-run the full closure gate set or hand
the residual gate list to the re-review with an explicit named list — never neither. Do NOT run
`git commit` — the orchestrator commits after the documentation step. Record what was fixed in your
review-fix handoff (findings addressed with status, lesson changes applied, template changes applied,
validation outcome) per the base template's Inline Execution Output format, and recommend a re-review to
verify the remediation landed before the spec leaves `active.yaml`.

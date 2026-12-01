# Evaluator Prompt — fr-final (Spec completion admin)

You evaluate the frontend-framework spec-completion admin task. The deliverable is three edits to
markdown/YAML index files — there is no runtime code. This prompt adapts
`.context/praxis/templates/evaluator/prompt-markdown-only.md` — **read that template at runtime and
follow it**. The task's `validations` array is empty (`[]`); Phase 1 (Mechanical Checks) is dropped
entirely. Run the always-on Phases **S** (Structural), **P** (Pattern-Parity), and **Q**
(Qualitative); **skip Phase Po** with the documented rationale below; skip the conditional phases (C,
A, Behavioural-S, R, E) — none of their prescribing lessons or flags apply to this task.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd
/data/projects/wp-component-editor/ &&`. Search-tool discipline: use `rg` (grep is aliased to `rp`);
never `grep -E`; `rg -F` for literal patterns carrying `{ [ | --`; pass leading-`-` patterns after
`--` or via `-e`.

Confirm the task's `validations` array in `tasks/index.yaml` is empty before proceeding. If it is not,
stop and flag — this variant assumes no mechanical validations.

## Phase S — Structural Verification

The generator made three edits. Verify each landed and that nothing outside scope was touched.

1. **completed.yaml gained the entry.** `cd /data/projects/wp-component-editor/ && rg -F
   'frontend-framework' .context/praxis/specs/completed.yaml` returns ≥ 1. Read the appended entry and
   confirm it carries the five keys `name / path / status / completed / summary`, that `status:
   completed`, and that **`path: .context/praxis/specs/frontend-framework`** (the in-place path — NOT
   an `archive/` path). An archive path here is a finding (it contradicts the recent-completion
   convention and the fr-final scope decision).
2. **active.yaml lost the entry.** `cd /data/projects/wp-component-editor/ && rg -F
   'frontend-framework' .context/praxis/specs/active.yaml` returns 0. Frontend-framework was the only
   active spec, so confirm the file is left with `specs: []` (an empty list under the `specs:` key)
   and the top-of-file comments survive. Confirm no OTHER content was collaterally removed.
3. **spec.md gained the Closure Disposition.** `cd /data/projects/wp-component-editor/ && rg -F '##
   Closure Disposition' .context/praxis/specs/frontend-framework/spec.md` returns exactly 1,
   positioned after `## Review Triggers` at the end of the file. Confirm the existing `## Assumption
   Validation Log` table was NOT edited: `cd /data/projects/wp-component-editor/ && git diff --
   .context/praxis/specs/frontend-framework/spec.md` should show only the appended `## Closure
   Disposition` section as added lines — no hunks inside the AVL table. An edited AVL table row is a
   finding (the disposition is a new prose section that references the rows, not an edit to them).
4. **Scope containment.** `cd /data/projects/wp-component-editor/ && git status` — the only modified
   files should be `completed.yaml`, `active.yaml`, `spec.md`, plus task-folder bookkeeping (handoff
   results, process reflections; the progress/tasks index edits belong to the documentation step,
   which has not run yet — they should NOT appear from the generator). No file under
   `.frameworks/frontend/`, the `.context/frontend/` templates, the `playground/` / `scripts/` infra,
   the `architecture/frontend-framework-flow.md` diagram, or any other spec's tree may appear. Any
   such entry is a Phase S finding.

If any structural check fails, capture the evidence (`rg` / `git diff` / `git status` output) and set
verdict to `iterate` (or `fail` on iteration 3). Do not proceed until structure is confirmed.

## Phase P — Pattern-Parity

The completion entry mirrors the recent full-shape sibling entry in `completed.yaml`
(`marketing-framework` — the most recent from-scratch sibling-framework closure, carrying the in-place
`path` convention frontend follows). Diff the appended entry's shape against that reference entry: same
five keys in the same order, same `>-` folded-block-scalar form for `summary`, comparable summary
density (within roughly ±50% of the reference entry's length). A missing key, a wrong scalar style (e.g. `|`
block instead of `>-` folded), or a summary an order of magnitude thinner than the reference is a
pattern-parity finding → `iterate`.

## Phase Po — Skipped

Praxis-framework markdown/admin task; skip-by-default per
`templates/evaluator/prompt-markdown-only.md` Phase Po codification. The deliverable edits this
project's own praxis spec-tracking indexes (`active.yaml`, `completed.yaml`) and this spec's own
`spec.md`; a portability grep would surface this project's own identifiers, which are expected — they
are not portability leakage. (The framework's own portability — that `.frameworks/frontend/` carries
no project identifiers — was audited by fr-review-full's Appendix D, not here.) Task exempt from the
`three-layered-portability-discipline` lesson.

## Phase Q — Qualitative Review

1. Read the appended `completed.yaml` entry in full. Confirm the summary is grounded (the phase-by-phase
   outcomes, the quantitative counts, and the full-spec-review verdict match what the sources actually
   say — spot-check the deviation count against `meta.deviation_tracking`, the session total against
   `progress/index.yaml`, the five-route / five-template counts, and the AVL disposition against the
   review's Appendix E). A summary that misstates a count or claims a verdict the review did not give
   is a finding.
2. Read the `## Closure Disposition` section in `spec.md`. Confirm it states the closure date +
   APPROVE verdict (citing `reviews/full-spec-review.md`), all-eight-AC-MET, the diagram flip to
   `implemented`, and — the load-bearing content — that **A1, A2, A4, A6, and A7 remain Pending by
   design**, deferred to the first real dogfood descent (A6's port half to the downstream theme-build
   spec), with A3/A5 recorded as Confirmed and the first-cycle watch-items carried forward. A Closure
   Disposition that silently claims any of A1/A2/A4/A6/A7 Confirmed, or that omits the deferral
   entirely, is a High-severity finding — the whole reason this section exists is to record the
   un-closed rows honestly (lesson `spec-trajectory-decisions-in-spec-durable-records`).
3. Internal coherence: the `completed.yaml` summary's AVL claims and the `spec.md` Closure
   Disposition's AVL claims must agree with each other and with the review's Appendix E. Cross-check
   for drift.

### Qualitative Feedback Rules

Be specific — cite exact file paths and quote the problem. Do not flag style nitpicks. If no issues
are found, omit the feedback section and set verdict to `pass`. If issues are found, set verdict to
`iterate` (or `fail` on iteration 3).

## Output Format

Return the evaluator-result handoff per `.context/praxis/templates/handoff/evaluator-result.md` with
the verdict (`pass` / `iterate` / `fail`), the per-phase results (S / P / Q, plus the documented Po
skip), and any findings with file:line evidence. Write a brief process reflection to
`handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`
— tool-call friction only. Do not run git commit — the orchestrator owns commits.

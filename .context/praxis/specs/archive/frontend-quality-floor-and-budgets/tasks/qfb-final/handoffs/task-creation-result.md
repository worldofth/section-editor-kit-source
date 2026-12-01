# Task Creation Result — qfb-final

## Task overview

- **ID**: qfb-final
- **Title**: Spec completion — remove from active, add to completed
- **Phase**: 999 (Closure — full-spec review + admin)
- **What it accomplishes**: The terminal mechanical-admin task that closes the `frontend-quality-floor-and-budgets` spec after `qfb-review-full`'s APPROVE. Three ordered edits — append a five-key completion entry to `completed.yaml` (in-place path), remove the entry from `active.yaml` (leaving `specs: []`), and append a durable `## Closure Disposition` section to `spec.md` — followed by the standard evaluator + documentation close. It sets `next_task -> null`, the signal that no further work remains. Standard pipeline shape: generator (sonnet) -> evaluator (sonnet) -> documentation (haiku).

## Template catalogue patterns referenced

- **generator/prompt.md**: adapts `generator/general.md` as a tightly-scoped mechanical admin task (no design latitude). Directly modeled on the parent spec's `fr-final` generator, retargeted to this spec (canonical completed.yaml reference = the just-closed `frontend-framework` entry; AVL disposition = A4 Confirmed + A1/A2/A3/A5/A6 Pending-by-design; the completed.yaml summary reports the real green-at-HEAD evidence from the four shipped node scripts and the honest deviation count).
- **evaluator/prompt.md**: adapts `templates/evaluator/prompt-markdown-only.md` (validations `[]`). Runs Phases S (three edits landed, AVL table untouched via git diff, scope containment), P (completion-entry parity against the recent full-shape sibling entry `frontend-framework`), Q (grounded-summary + honest A1/A2/A3/A5/A6-Pending disposition check). Phase Po skipped with documented rationale; conditional phases C/A/Behavioural-S/R/E skipped.
- **documentation/prompt.md**: adapts `templates/documentation/standard.md`. Marks qfb-final passed, keeps current_phase at 999, sets next_task -> null, commit type `chore`, skips diagram evaluation (the flip was qfb-review-full's action). Step 3a records that qfb-final moved no AVL row.

## Validations rationale

`[]` — the deliverable is three markdown/YAML index-file edits (`completed.yaml`, `active.yaml`, `spec.md`) with no runtime code, so no type-check/lint/test/build applies. This drives the evaluator's variant choice (`prompt-markdown-only.md`). All the spec's runtime code was already gate-verified green at HEAD by `qfb-review-full`; qfb-final touches none of it. The empty array matches `fr-final` and every prior spec-completion task.

## Prompt design choices

- **Mechanical admin, zero design latitude.** The generator prompt spells out the three edits in exact order (completed-first so the spec stays discoverable if a step fails), the five-key in-place-path shape, and the `specs: []` end-state — mirroring the well-worn `fr-final` procedure so the executing agent has no ambiguity.
- **The Closure Disposition is the load-bearing deliverable.** Because this spec's AVL does not fully close, the generator transcribes the full-spec review's Appendix E into a durable `spec.md` section (per `spec-trajectory-decisions-in-spec-durable-records`): A4 Confirmed; A1/A2/A3/A5/A6 Pending-by-design with a one-line per-row reason and the first-cycle watch-items. The prompt forbids editing the AVL table rows themselves (the section references them). The evaluator's Phase Q makes a silent flip of any of A1/A2/A3/A5/A6 to Confirmed — or an omitted deferral — a High-severity finding.
- **Canonical reference is the parent sibling.** The generator uses the just-closed `frontend-framework` entry as the completed.yaml shape reference (with `marketing-framework` as the fallback), since it is the most recent full-shape in-place closure and the spec this one extends.
- **next_task -> null and current_phase stays 999.** The documentation prompt binds these explicitly so the terminal state is unambiguous: the boundary was already crossed by qfb-review-full; qfb-final only sets next_task to null.

## Concerns and risks

- **Dependency on the review's Appendix E existing and being well-formed.** The generator transcribes Appendix E; if `qfb-review-full`'s report lacks a clean Appendix E, the generator has no authoritative source. Mitigation: qfb-review-full's review prompt makes Appendix E a required appendix with an explicit per-row disposition, and its documentation step reproduces the disposition in the closure session (a second source the generator reads).
- **Commit subject-line length.** The spec name is long; `[qfb-final]: chore - Close frontend-quality-floor-and-budgets spec, record session-NNN` exceeds 72 chars. Mitigation: the documentation prompt instructs abbreviating the spec name in the subject (e.g. `Close frontend-quality-floor spec`) to stay under the limit while keeping the full name in the body.
- **Thin validation coverage is appropriate here, not a gap.** The task has no automated gate because it edits tracking indexes only; the real verification is the evaluator's structural + qualitative pass (AVL honesty, scope containment, parity). The runtime code was already certified by the closure review.

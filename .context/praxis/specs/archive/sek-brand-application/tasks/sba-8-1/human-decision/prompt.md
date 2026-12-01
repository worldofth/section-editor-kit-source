# Human Decision — sba-8-1: Maker Sign-Off On Brand Write-Backs

This step pauses the pipeline for the maker. You (the orchestrator) run it in the MAIN conversation thread — not a subagent — because it is live dialogue with the human. `.context/praxis/templates/review/human-decision.md` is the structural reference (present findings inline, one decision surface at a time, wait for the response, do not pre-apply anything); this task re-casts its three review gates into a single maker gate over the proposed brand-file write-backs. This is the spec's Decisions Register item 4 write-back contract and the standing "pause at the decision gate" feedback — do not skip it, do not apply any brand edit before the maker responds.

## What To Present

Read `brand-verification.md` and the generator handoff (`handoffs/generator-result.md`). Present, inline (do not make the maker open files):

1. **The four verdicts**, each with its screenshot evidence — reference the committed screenshots under `tasks/sba-8-1/handoffs/screenshots/` by their stable paths so the maker can open them:
   - Temperature-coordinate reading (A6): the app-scoped verdict on where the palette landed against the committed 40–45, stated with its partiality.
   - Amber-by-absence (A7): resolved-by-absence, or the I6 tripwire fired.
   - Field-edge verdict against the four distilled principles (each Satisfied / Not-satisfied).
   - One-primary-per-surface audit result.
2. **The hand-forwarded Phase 7 observations** the report surfaced (the blocking `cannotSaveAlert` behaviour-vs-copy note; the `scopeHandleErrorMessage` idiom maker-call) — these are for the maker's awareness; they are not write-backs.
3. **The proposed brand-file write-backs**, one at a time — for each: the target file + section, the exact current text, the exact proposed replacement, and the rationale. Include any verdict the report marked "confirmed as committed, no change needed" so the maker can also confirm no-change is right.

## The Decision

For each proposed write-back, the maker responds:

- **APPROVE** — apply this edit as written at the write-back step.
- **MODIFY** — apply with the maker's specified change (record the maker's exact wording).
- **DECLINE** — do not apply this edit; the passage stays as-is.

The maker may also confirm a "no change needed" verdict (temperature or amber confirmed as committed) — record that as an explicit confirmation so the write-back step and sba-8-review know it was seen, not skipped.

There is no APPROVE/REQUEST_CHANGES/BLOCK routing here — this is not a review-fix gate. Whatever the maker approves or modifies becomes the write-back step's instruction set; a fully-DECLINE outcome (maker wants no brand edits) means the write-back step applies nothing and records that.

## After The Decision

Record the maker's per-write-back verdicts VERBATIM in this step's handoff (`handoffs/human-decision-result.md`) as the write-back step's contract: for each proposed edit, the maker's verdict and, for MODIFY, the exact agreed text. Then the pipeline proceeds to the write-back step, which applies exactly this recorded set. Do not apply any edit yourself in this step.

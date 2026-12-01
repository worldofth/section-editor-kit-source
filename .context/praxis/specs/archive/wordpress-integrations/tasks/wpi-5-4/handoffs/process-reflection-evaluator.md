# Process Reflection — Evaluator, wpi-5-4 Iter-2

**Date**: 2026-05-22

## What went well

The evidence-review path (2A) worked cleanly. The generator's report was structured such that each per-field section cited a screenshot filename and transcribed the network URL + status + response excerpt. Spot-checking three screenshots against the report's claims was sufficient to confirm the evidence is grounded — no re-execution was needed.

The stale-nonce three-request sequence was transcribed verbatim, which made evaluation straightforward. This is the right pattern for the architecture-anchor validation: quoting exact URLs and response bodies removes ambiguity.

The out-of-band fix context (provided in the task dispatch) was important for correctly interpreting the git status. Without that context, the uncommitted `apiFetchClient.ts` change would have appeared to be a scope violation. The fix-between-iterations pattern works, but it relies on the evaluator being told explicitly what changed out-of-band.

## What could improve

**Screenshot filename precision**: The generator cited `screenshot-2026-05-22T17-00-35-132Z-pleutx.png` but the actual file is `screenshot-2026-05-22T17-00-35-132Z-0e9mqo.png` (suffix mismatch). The `pleutx` suffix belongs to a file taken one minute later. This is cosmetically sloppy and adds unnecessary evaluator work to reconcile. Generators should copy-paste filenames directly from the screenshot tool output, not reconstruct them.

**Console-errors attestation**: Per-field sections confirm network behavior but don't explicitly state "no console errors observed." The stale-nonce section does state "no error surfaced" but this could be more systematic. A brief "console: clean" or "console: [quoted error]" line per scenario would eliminate any ambiguity.

**Out-of-band fix tracking**: The `build-profiles/free-with-relational.yaml` temporary artefact was left untracked. It's harmless but adds noise to `git status`. A brief note in the handoff about cleanup (or a follow-on chore to remove it) would close the loop cleanly.

## Verdict confidence

High. The screenshots I spot-checked were unambiguous — live field interactions in the WP admin UI with the expected data rendered. The stale-nonce sequence is the strongest signal (deterministic three-request chain) and it was confirmed both via the network transcript and the end-to-end UI screenshot.

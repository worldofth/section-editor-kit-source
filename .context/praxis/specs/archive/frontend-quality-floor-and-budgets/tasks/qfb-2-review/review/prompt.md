# Review — Phase 2: Detector floor integration

You are the reviewer for Phase 2 of the `frontend-quality-floor-and-budgets` spec. This prompt
**adapts `.context/praxis/templates/review/phase-review.md`** — read that template and follow its
methodology, Context Loading Procedure, severity scheme, and Output Format in full. This file adds
only Phase-2-specific focus; it does not re-author the report shape.

Spec path: `.context/praxis/specs/frontend-quality-floor-and-budgets/`. Phase number: `2`. Phase
title: `Detector floor integration`. Phase tasks: `qfb-2-1` (detector pin + flatten-and-invoke
wrapper), `qfb-2-2` (wire the floor into the design-route Phase 3 gate).

Phase 2 is also a **spec-designated contemplative pause**: the spec's Review Triggers name "after
Phase 2 (first floor integration) — reality-test the borrow-and-flatten assumption (A1, A4)". Treat
this review as that reality-test, not a routine pass. The two Phase-2 tasks are the first live
exercise of the mechanism the whole spec hangs on.

## The three-section spine is non-negotiable

Produce the report with the base template's exact spine, in order, followed by the recommendation:
`## Section 1: Code Findings` (severity-categorised C/H/M/L, with the Process Observations
sub-block), `## Section 2: Lesson Recommendations` (with `### Prescribed vs Applied Analysis` and
`### Suggested Actions`), `## Section 3: Template Catalogue Recommendations` (with `### Task Design
Assessment`, `### Manifest Summary`, `### Pattern Observations`, `### Specific Recommendations`),
preceded by the four pre-spine headers (`## Summary`, `## Changes Overview`, `## Validation Results`,
`## What's Good`). Empty sections still keep their headings ("no new lessons recommended" is a valid
Section 2 outcome, stated, not omitted). The downstream `human-decision.md` runs three sequential
gates against these three sections — a missing section silently drops a gate.

## Phase-2-specific focus areas (layer these onto Section 1's dimensions)

Validate specifically:

- **Deps-pinned, NOT deps-less (the load-bearing floor invariant).** The detector's single highest-
  risk failure mode is invoking it from a deps-less checkout, which silently degrades to a 2-rule
  regex subset. Independently confirm qfb-2-1 pinned the engine WITH deps installed (npm `impeccable`
  pinned in `package.json`, or a vendored `cli/` with its own installed deps) — NOT a wire to the
  bare `/home/tom/projects/frontend-ai-examples/impeccable/` checkout (which has no `node_modules`).
  Confirm the unit test asserts a **WCAG-contrast (or equivalent system-agnostic-rule) finding
  fires** — the mechanical proof the full ~55-rule engine is live. A wrapper that could resolve the
  deps-less engine, or a test that would pass under the 2-rule degrade, is at least High.
- **Explicit design-system injection, not the walk-up resolver.** Confirm the wrapper builds the
  detector's design-system object from the live `design-contract.md` (`parseFrontmatter` →
  `normalizeDesignSystem`) and injects it as `options.designSystem` — NOT via the engine's walk-up
  resolver, which only recognises `DESIGN.md` filenames and cannot discover `design-contract.md`. A
  reliance on the resolver is a High finding (it would silently run with no/wrong design system).
- **The flatten step is real (A1).** Confirm the wrapper flattens *real* computed styles into inline
  `style=""` (no `var(` residue, no external classes) before invoking the detector — a scan of the
  raw `var()`-based variant sees almost nothing. Spot-check the evidence that the flattened DOM
  carried resolved values and the detector fired on it. A wrapper that feeds the raw (unflattened)
  DOM is a High finding — it defeats the borrow.
- **Subprocess discipline across every call site (`subprocess-injection-via-args-array`).** Re-run
  the injection sweep yourself (do not trust the task evaluator's recorded pass): `rg -F` for `exec(`,
  `execSync(`, `execFileSync(`, `spawnSync(`, `shell: true` against `scripts/design-floor.mjs`
  (self-signal with `; echo "SWEEP_DONE exit=$?"`), and structurally confirm `execFile`/args-array at
  every site with an explicit `maxBuffer`. Partial application is a finding.
- **Sharpens, never gates (qfb-2-2).** Confirm the Phase 3 wiring surfaces the floor findings to the
  human *before they judge* and never lets the detector auto-gate/auto-reject/auto-advance a variant.
  The human-selects-the-reference gate and the human commit stay the sole gates. An auto-gate is a
  High finding — it removes taste from the loop, which the whole framework is built to protect.
- **Behavioural-validation integrity (qfb-2-2).** Confirm the main-thread validation is recording-vs-
  source (not a re-executed subagent dispatch), the quoted gate sentences are byte-identical to the
  authored SKILL, and the live agent-browser road-test genuinely invoked `scripts/design-floor.mjs`
  (not merely narrated it). Independently confirm the throwaway variant was cleaned up.
- **Determinism placement.** Confirm the floor was wired *inside* the Phase 3 determinism envelope
  (it reads computed styles, not motion) and was not conflated with the Phase 4 motion pass, which
  must sit outside it.
- **Green gates (`test-failures-never-out-of-scope`).** Run the validation commands; a red type-check
  / lint / test is fail-eligible regardless of baseline attribution.

## Authoring-scope notes (do not mis-file these as findings)

Two deliberate scope decisions were made at task authoring so you do not read them as gaps:

- **Fundamentals-assertion scope (qfb-2-1).** The spec's acceptance criteria enumerate a fuller
  fundamentals set (contrast, gradient-text, tiny-text, cramped padding, glow, bounce-easing,
  slop-palette), but the qfb-2-1 fixture test asserts the ones the **static-html path actually
  sees** on a flattened fixture, load-bearing on WCAG-contrast (the full-engine-live proof).
  **bounce-easing is a motion idiom the static floor does not measure — it is Phase 4's
  `getAnimations()` pass**, so its absence from qfb-2-1's assertions is correct, not a coverage gap.
  Flag only if contrast (the full-engine proof) is missing, or if a statically-visible fundamental
  the fixture clearly trips is silently un-asserted.
- **Template-catalogue gap (qfb-2-2, feeds Section 3).** qfb-2-2's evaluator adapts
  `evaluator/prompt-markdown-only.md` but deliberately overrides its empty-`validations`
  precondition to carry a `[browser]` road-test-verification gate (the fr-6-1 shape). Neither base
  evaluator template fits a "markdown deliverable with a behavioural-browser road-test" cleanly —
  this is a genuine catalogue gap. It is acknowledged in-prompt, so it is NOT a defect; consider a
  **Section 3** recommendation for a first-class template variant for this shape rather than filing
  it as a Section 1 finding.

## Lesson alignment (feeds Section 2)

Verify the three-step alignment (prescribed → self-reported → code evidence) for each task's
`lessons`: `subprocess-injection-via-args-array`,
`inline-embedded-infra-copy-drifts-without-a-seed-directory` (qfb-2-1 — confirm it fired only if
`cli/` was vendored, and is correctly recorded as not-fired if the npm package was pinned),
`test-failures-never-out-of-scope` (qfb-2-1); `conversational-skill-validation-discipline` (qfb-2-2).
For `handoff-runtime-read` (loaded universally for qfb-2-2), confirm the generator re-read qfb-2-1's
handoff to match the wrapper contract rather than trusting the task prompt.

## Phase 2-Specific Analyses (one appendix, after Section 3, before the Recommendation)

Add a single appendix under `## Phase 2-Specific Analyses`:

**Appendix A — Borrow-and-Flatten Reality-Test & AVL Closure.** This is the spec-designated
contemplative-pause reality-test. Independently (do not merely trust the task evaluators' recorded
passes) confirm the borrow-and-flatten mechanism works end-to-end: the detector is the full engine
(the WCAG-contrast finding fires on the known-bad fixture and returns empty on the clean one); the
flatten step feeds it real resolved DOM (no `var(` residue); and the design system is injected
explicitly from the live contract. Record each as PASS/FAIL with the command shown so the audit is
replayable. Then walk spec.md's Assumption Validation Log for the rows Phase 2 touches — chiefly
**A1** (flatten step reliably feeds rendered DOM) and **A4** (contract parser coexistence under live
detector integration) — and state each row's audit verdict: was the transition grounded and honestly
scoped (partial-vs-full), or over/under-claimed? If A1 or A4 was left `Pending` with partial evidence
from a single-variant exercise, confirm that disposition is correct rather than a missed closure — or,
if this review's own independent reality-test provides sufficient grounds to advance a row and the
human approves it, say so explicitly. Do not let this appendix compete with the spine — it comes after
Section 3 and before `## Recommendation`.

## Output

Save the report to
`.context/praxis/specs/frontend-quality-floor-and-budgets/reviews/phase-2-review.md` (or
`phase-2-re-review.md` if a prior report exists). Close with
`## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` and rationale. Write a process reflection to
`handoffs/process-reflection-review.md` per `.context/praxis/templates/handoff/process-reflection.md`.

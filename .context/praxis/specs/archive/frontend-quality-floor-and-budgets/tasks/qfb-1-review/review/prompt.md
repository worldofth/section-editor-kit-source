# Review — Phase 1: Compiled design-contract

You are the reviewer for Phase 1 of the `frontend-quality-floor-and-budgets` spec. This prompt **adapts `.context/praxis/templates/review/phase-review.md`** — read that template and follow its methodology, Context Loading Procedure, severity scheme, and Output Format in full. This file adds only Phase-1-specific focus; it does not re-author the report shape.

Spec path: `.context/praxis/specs/frontend-quality-floor-and-budgets/`. Phase number: `1`. Phase title: `Compiled design-contract`. Phase tasks: `qfb-1-1`, `qfb-1-2`.

## The three-section spine is non-negotiable

Produce the report with the base template's exact spine, in order, followed by the recommendation: `## Section 1: Code Findings` (severity-categorised C/H/M/L), `## Section 2: Lesson Recommendations` (with `### Prescribed vs Applied Analysis` and `### Suggested Actions`), `## Section 3: Template Catalogue Recommendations` (with `### Task Design Assessment`, `### Manifest Summary`, `### Pattern Observations`, `### Specific Recommendations`), preceded by the four pre-spine headers (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`). Empty sections still keep their headings ("no new lessons recommended" is a valid Section 2 outcome, stated, not omitted). The downstream `human-decision.md` runs three sequential gates against these three sections — a missing section silently drops a gate.

## Phase-1-specific focus areas (layer these onto Section 1's dimensions)

Phase 1 builds a generated, freshness-guarded `design-contract.md` compiled from brand by cloning the `generate:tokens` pattern. Validate specifically:

- **Freshness-gate fidelity.** Does `check-design-contract-freshness.js` mirror the token checker's exit-code contract — **exit 1 = stale** (regeneration fixes it), **exit 2 = computation failed** (regeneration will not)? Confirm the two codes are genuinely distinct paths, not collapsed. Confirm the gate is side-effect-free (never regenerates on a failing run). This is the load-bearing contract for the whole spec; a broken exit-code distinction is at least High.
- **Idempotence / determinism.** Re-run `npm run generate:design-contract` and confirm a byte-clean tree. Any re-stamped generation date on unchanged values, or unstable ordering, is a finding (`schema-generation-invariant`).
- **Detector-parser coexistence (A4).** The frontmatter must be readable by the detector's constrained YAML-subset parser (`colors` / `typography.scale` / `rounded`, no list support, unknown keys parsed-but-unread). Confirm the emitted value layer parses and that the qfb-1-2 prose body did not disturb it. Cross-check the disposition recorded against spec.md's A4 row.
- **Verbatim transclusion (qfb-1-2).** The prose body must be byte-identical to its brand sources (`rules.json` do/dont + `_global` with `brandWeight`; `voice.yaml` banned list; the four distilled principles). Independently spot-check at least one block per source against the live brand file — do not trust the freshness test alone (a deterministic paraphrase would pass freshness yet break the drift-guard). A paraphrased or altered block is a blocking-class finding.
- **No spacing set.** Brand ships no spacing tokens by decision; the contract must not fabricate one. Confirm absence.
- **Value-layer correctness.** Colours emitted as hex from the chosen `sek.color` roles (semantic light roles expected; dark absent); `typography.scale` from `sek.font.size`; `rounded` from `sek.radius` with `pill` preserved.

## Lesson alignment (feeds Section 2)

Verify the three-step alignment (prescribed → self-reported → code evidence) for each task's `lessons` array: `schema-generation-invariant` and `test-failures-never-out-of-scope` (qfb-1-1); `schema-generation-invariant`, `handoff-runtime-read`, `test-failures-never-out-of-scope` (qfb-1-2). For `handoff-runtime-read`, confirm qfb-1-2's process reflection names `qfb-1-1` in `predecessor_reads` and that edit sites were re-located by marker.

## Phase 1-Specific Analyses (one appendix, after Section 3, before the Recommendation)

Add a single appendix under `## Phase 1-Specific Analyses`:

**Appendix A — Generative-Artefact Pipeline & AVL Closure.** Independently (do not merely trust the task evaluators' recorded Phase T passes) confirm: the two-run idempotence checksum matches; the freshness tripwire fires exit‑1 on a staleness perturbation and exit‑2 on a corrupted source, side-effect-free; the emitted frontmatter round-trips through the detector's `parseFrontmatter`; and the verbatim-transclusion blocks match their brand sources. Then walk spec.md's Assumption Validation Log for the rows Phase 1 touches — chiefly **A4** — and state each row's audit verdict (was the transition grounded and honestly scoped, or over/under-claimed?). If A4 was left `Pending` with partial evidence, confirm that disposition is correct rather than a missed closure. Record each check as PASS/FAIL with the command shown so the audit is replayable.

Do not let this appendix compete with the spine — it comes after Section 3 and before `## Recommendation`.

## Output

Save the report to `.context/praxis/specs/frontend-quality-floor-and-budgets/reviews/phase-1-review.md` (or `phase-1-re-review.md` if a prior report exists). Close with `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` and rationale. Write a process reflection to `handoffs/process-reflection-review.md` per `.context/praxis/templates/handoff/process-reflection.md`.

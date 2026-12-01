---
title: "Human Decision Result — qfb-5-review (Phase 5)"
task_id: qfb-5-review
phase: 5
timestamp: 2026-08-09T00:00:00Z
---

# Human Decision — qfb-5-review (Phase 5)

The three sequential decision points from the Phase 5 review were presented to
the human in the main conversation thread. Responses recorded from the
transcript:

## Decision 1 — Code Findings

**Response: REQUEST_CHANGES — fix all.**

"Fix all" means every severity (High, Medium, Low). Phase 5 findings:

- **M1 (Medium, blocking)** — The SKILL Phase 3 handover list (`SKILL.md:105`)
  hands the reviewer three artefacts, but `adversarial-pre-read.md`'s input
  contract (lines 7, 17, 43) and its load-bearing `limitations` caveat
  (`adversarial-pre-read.md:21`) require a fourth: the variant HTML. Fix:
  extend the `SKILL.md:105` handover sentence to include the variant's
  HTML/markup, matching the reviewer prompt's four-input contract.
- **L1 (Low)** — The validation record's Scenario 1 over-supplied a fourth
  convenience input (the `design-contract.md` `budget-axes` frontmatter) and
  both dispatches returned `tool_uses: 0`, so the reviewer's own
  live-re-read-of-`design-contract.md` path was never exercised. Per "fix all",
  address this in `generator/validation-evidence.md` — record the disposition
  explicitly (a future validation record should omit the pre-supplied
  frontmatter so the reviewer's Read-tool re-read path is genuinely exercised).
  No source-code change; this is a validation-record completeness note the
  review already dispositioned forward.

Routing: → review-fix (code remediation).

## Decision 2 — Lessons

**Response: Approve.**

Approve the sharpening of `conversational-skill-validation-discipline`
(weight 4, unchanged): add a clause that when the validated behaviour is a
subagent dispatch, the recorded dispatch's inputs must match the SKILL wiring's
literal handover list exactly — no convenience extras — so the dispatched
agent's own runtime-read instructions are genuinely exercised.

Routing: → review-fix applies the lesson-index edit inline.

## Decision 3 — Template Catalogue

**Response: Approve (both recommendations).**

- **Rec 1 (medium)** — `evaluator/prompt-markdown-only.md`: add a
  "Behavioural-Validation-of-a-First-Level-Dispatch" variant — verify the
  dispatch is a direct first-level Agent-tool call with `tool_uses: 0`
  (no intermediary/nested dispatch); flag convenience-extra inputs (the L1
  shape); reconcile the dispatching SKILL's handover list against the
  dispatched prompt's input contract (the M1 shape).
- **Rec 2 (low)** — `evaluator/prompt-markdown-only.md`: note that
  `node -e`/scratch-script fixture-re-derivation scripts must live inside the
  project tree (ESM bare-specifier resolution against `node_modules`), then be
  deleted.

Routing: → review-fix applies both template-catalogue edits inline.

## Consolidated routing

Decision 1 REQUEST_CHANGES → review-fix runs. All three decisions feed the
single review-fix step: M1 + L1 code/validation remediation, the approved lesson
sharpening, and both approved template-catalogue edits.

---
title: "Review Fix Result — qfb-5-review (Phase 5)"
task_id: qfb-5-review
phase: 5
type: review-fix
timestamp: 2026-08-09T00:00:00Z
recommendation: RE-REVIEW
---

# Review Fix — qfb-5-review (Phase 5)

All three human-decision-gate decisions applied inline (Decision 1 REQUEST_CHANGES
code/validation remediation; Decision 2 approved lesson sharpening; Decision 3
approved template-catalogue edits). The deliverable is markdown/prose only, so
the base template's Inline Execution path applies — no downstream task created.

## Inline Execution Output

### Files changed

| File | Change | Decision |
|------|--------|----------|
| `.frameworks/frontend/routes/design/SKILL.md` | Extended the Phase 3 dispatch handover sentence (`:105`) to add the variant's HTML/markup as a fourth handover input, matching the reviewer prompt's four-input contract | Decision 1 / M1 |
| `.context/praxis/specs/frontend-quality-floor-and-budgets/tasks/qfb-5-1/generator/validation-evidence.md` | Recorded the L1 disposition (over-supplied `budget-axes` frontmatter; `tool_uses: 0`; live-re-read path unexercised) plus the forward-disposition for a future validation record, in a new Cross-scenario observations note | Decision 1 / L1 |
| `.context/praxis/lessons/conversational-skill-validation-discipline.md` | Added a "Subagent-dispatch subject sharpening" milestone paragraph (weight unchanged at 4) | Decision 2 |
| `.context/praxis/lessons/index.yaml` | Appended the sharpening clause to the lesson's `summary` | Decision 2 |
| `.context/praxis/templates/evaluator/prompt-markdown-only.md` | Added a new "Phase Behavioural-D: Behavioural-Validation-of-a-First-Level-Dispatch Variant" section (D1/D2/D3 + scratch-script-location note + verdict + worked example) | Decision 3 / Rec 1 & Rec 2 |
| `.context/praxis/templates/composition-diagram.md` | Updated the `prompt-markdown-only.md` detailed entry and index summary to register Phase Behavioural-D (materially-changed-template pass) | Decision 3 (catalogue-sync) |

### How each finding / decision was addressed

**M1 (Medium, blocking) — SKILL handover omits the variant HTML.**
Replaced (not layered) the `SKILL.md:105` handover sentence so it now hands the
reviewer four inputs — direction-contract declaration, floor findings, motion
manifest, **and the variant's own HTML/markup** ("the file the route already has
open in the playground") — and states explicitly that this matches "the
four-input contract `adversarial-pre-read.md` expects (three data artefacts plus
the variant itself)" so the reviewer "can weigh a thin or empty `animations`
array against what the variant's markup actually authors, the comparison its
load-bearing `limitations` caveat prescribes." The existing "this route does not
pre-digest those contracts on the reviewer's behalf" sentence that follows was
preserved verbatim (not duplicated). This aligns the producer-side handover list
with the consumer-side input contract in `adversarial-pre-read.md` (lines 7, 17,
43) and restores the load-bearing motion-degradation safeguard. `adversarial-pre-read.md`
was left unchanged — the review's prescribed direction is to align the SKILL to
the richer prompt, not narrow the prompt.

**L1 (Low) — validation-record over-supply, no source change.**
Recorded the disposition in `validation-evidence.md`'s Cross-scenario observations
section: named the pre-supplied `design-contract.md` `budget-axes` frontmatter and
the `tool_uses: 0` on both dispatches as the reason the reviewer's own
live-re-read path was never exercised; noted this is the opposite direction from
M1 (record over-supply vs SKILL under-supply) with distinct fix sites; and stated
the forward disposition — a future subagent-dispatch validation record should omit
the pre-supplied frontmatter so the reviewer must invoke its own Read tool
(non-zero `tool_uses`), genuinely exercising the "route does not pre-digest" wiring
and the reviewer's live-re-read instruction, per the sharpened lesson. No
source-code change, per the decision.

**Decision 2 (Lessons) — sharpening applied.**
Added a dated "Subagent-dispatch subject sharpening" milestone to the lesson detail
file (matching the file's existing milestone-paragraph convention), carrying the
approved clause: when the validated behaviour is a subagent dispatch, the recorded
dispatch's inputs must match the SKILL wiring's literal handover list exactly (no
convenience extras) so the dispatched agent's own runtime-read instructions are
genuinely exercised; with the symmetry to the verbatim-recording discipline
(over-supplied input false-greens the runtime-read check as a paraphrased quote
false-greens the quote-source check) and the producer/consumer input-contract
reconciliation requirement (the M1/L1 pair). Weight stated as unchanged at 4. The
matching clause was appended to the `index.yaml` `summary` per the lessons-system
two-file convention.

**Decision 3 (Template Catalogue) — both recommendations applied.**
Added `## Phase Behavioural-D` to `evaluator/prompt-markdown-only.md` as a sibling
to Phase Behavioural-S:
- **Rec 1**: D1 first-level-dispatch proof (direct Agent-tool call, `tool_uses: 0`
  rules out nested dispatch, no intermediary orchestrator — High finding
  otherwise); D2 convenience-extra-input flag (Low, L1 shape, with forward
  disposition); D3 SKILL-handover-vs-dispatched-prompt input-contract
  reconciliation (Medium, M1 shape). Includes a verdict block and a qfb-5-1 worked
  example.
- **Rec 2**: the "Independent Fixture-Re-Derivation Scratch-Script Location" note —
  `node -e`/scratch-script fixture re-derivation must run from a script inside the
  project tree (ESM bare-specifier resolution against `node_modules`), then be
  deleted; origin qfb-5-1's `ERR_MODULE_NOT_FOUND` from the scratchpad path.

Because a template under `templates/` was materially changed, `templates/composition-diagram.md`
was updated in the same pass (both the detailed `prompt-markdown-only.md` entry and
the index-level summary now register Phase Behavioural-D).

## Byte-preservation constraints (all hold)

- **Four gate sentences** — `rg -c "Wait for user to explicitly approve moving forward"` = **4** (unchanged). The M1 edit touched only the Phase 3 dispatch-wiring paragraph, not any gate sentence.
- **sub-agent reconciliation family** — `rg -ic "sub-?agent"` on `SKILL.md` = **1** hit (the Boundaries sentence). No bare "does not spawn sub-agents" sentence reintroduced; single-sanctioned-first-level-Task carve-out and no-intermediary-orchestrator constraint intact.
- **Floor wiring (qfb-2-2), motion wiring (qfb-4-2), four-element contract, pin schema** — untouched; the only SKILL edit is the handover sentence inside the Phase 5 dispatch paragraph.
- **Portability** — `rg -i "wp-component-editor|wce-config|sek.dev|tom-hopkins"` over `.frameworks/frontend/routes/design/` = **zero hits** (exit 1). The added HTML/markup reference uses "the file the route already has open in the playground" — `playground` is permitted framework infra, no subject/project identity leak.

## Validation results (all green baseline)

| Check | Command | Exit |
|-------|---------|------|
| Type-check | `npm run type-check` | 0 |
| Lint | `npm run lint` | 0 |
| Test | `npm run test -- --run` | 0 — 134 files, 2109/2109 passing |

Markdown/prose-only deliverable; no `.ts`/`.tsx`/`.php`/compiled surface touched,
so the gates are green baseline (confirmed, not passed through, per
`test-failures-never-out-of-scope`).

## Not done (by design)

- No `git add`/`commit` (orchestrator commits).
- No `type: review-fix` progress note (documentation step's job).
- `adversarial-pre-read.md` left byte-unchanged (M1 fix aligns SKILL to the prompt, not vice-versa).

## Recommendation

**Re-review.** M1 is resolved (four-input handover contract now matched cell-for-cell),
L1 dispositioned in the validation record, the approved lesson sharpening and both
approved template-catalogue edits applied, catalogue synced, and all byte-preservation
and portability constraints re-verified. Once re-review confirms, the phase is
APPROVE-ready.

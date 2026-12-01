# Human Decision — qfb-review-full (Full-spec review)

Recorded from the main-thread `type: human` decision gate. The full-spec review recommended APPROVE (0 Critical / 0 High / 0 Medium / 1 Low). Human reviewed all three decision points.

## Decision 1 — Code Findings

**Verdict: REQUEST_CHANGES** — fix L1.

- **L1** — The `qfb-4-2` deviation record in `tasks/index.yaml` (and the AVL/session narrative) describes the motion session-media reset as SKILL-prose-instructed, but the shipped mechanism is script-owned self-containment (the Phase-4 review-fix moved the reset into `scripts/design-motion.mjs`). Correct the historical record so it describes the live script-owned mechanism. Historical-record drift only, no runtime impact.

Appendix verdicts accepted as presented: A PASS (six phase reviews present); B PASS (four-source byte-parity, generate↔check↔freshness pipeline, gate wiring, brand-proposal↔SKILL pointer); C all 8 ACs MET; D no portability finding; E — A4 Confirmed, A1/A2/A3/A5/A6 Pending-by-design (expected correct closure outcome). Diagram-flip warrant accepted: `frontend-quality-floor-flow.md` accurate → flip warranted (performed by `qfb-final`). Green-gate evidence accepted (all four gates green at HEAD, 2109 tests). Deviation-budget overrun accepted as legitimate in-scope discovery, no Spec-Fidelity finding. Live-Regression Sidebar: NOT APPLICABLE.

## Decision 2 — Lessons

**Verdict: Approve** — apply the one-line sharpening to `conversational-skill-validation-discipline` (weight 4): when the validated behaviour is a subagent dispatch, the recorded dispatch's inputs must match the SKILL wiring's literal handover list exactly (no convenience extras), so the dispatched agent's own runtime-read instructions are genuinely exercised. No new lessons; no weight adjustments/deprecations/merges.

## Decision 3 — Template Catalogue

**Verdict: Approve** — apply all three recommendations:

1. **(medium)** Name a "Main-thread conversational-SKILL edit" sub-pattern in `templates/generator/skill-implementation.md` § Content-Authoring Adaptation + `templates/evaluator/prompt-markdown-only.md` § Phase Behavioural-S — empty `context[]` + annotated runtime-read list; a main-thread behavioural validation with a task-specific load-bearing check substituting for the dispatch-reconciliation check when no subagent is spawned; plus a dispatch-wiring producer/consumer input-contract reconciliation check (the check whose absence let Phase-5 M1 slip).
2. **(medium)** Codify the "agent-browser-driving playground script" variant in `templates/generator/node-subprocess-wrapper.md` — four-pattern subprocess funnel, pure/impure split (exported pure decision functions + fixture tests; browser only in the evaluator smoke), and the determinism-envelope relationship (floor inside, motion outside).
3. **(low)** Three one-line prompt-note additions: (a) upstream shared-session state pre-flight in `templates/generator/skill-implementation.md`; (b) in-project scratch-script constraint + presence-not-count grep note in `templates/evaluator/prompt-markdown-only.md`; (c) deviation-vs-review-trigger framing sentence at top of `templates/documentation/deviation.md`.

## Routing

Decision 1 REQUEST_CHANGES → review-fix (code remediation for L1). Decision 2 Approve + Decision 3 Approve → review-fix also applies the lesson-index edit and the template-catalogue edits inline. All three decisions feed the single review-fix step. On successful remediation, documentation advances `current_phase` 6 → 999, sets `next_task` → `qfb-final`, and (on the accurate-diagram warrant) the diagram flip is performed by `qfb-final`.

next_step: review-fix

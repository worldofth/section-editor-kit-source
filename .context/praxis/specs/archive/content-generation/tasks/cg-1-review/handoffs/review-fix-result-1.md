# Review Fix Result — cg-1-review (Phase 1: Enablement)

## Scope

Per the human-decision handoff (`handoffs/human-decision-result-1.md`): Decision 1 (Code Findings) = **FIX ALL** (M1 + L1 + L2 + L3, including the A1 sidebar Confirm resolution). Decision 2 (Lessons) = APPROVE, no changes. Decision 3 (Templates) = APPROVE, no changes. No scope expansion.

## Findings fixed

### M1 (Medium) — FIXED
Advanced `spec.md` Assumption Validation Log row **A1** from `Pending` to **`Confirmed`** and populated the previously-empty columns:
- **Current Status**: Pending → Confirmed
- **Validated When**: `cg-1-review (2026-08-03)`
- **Validation Method**: the two-leg control-flow reality-test from Appendix A (Leg 1 no-pause unflagged pipeline → E.1; Leg 2 `type: co-authoring` → E.2 present→wait→act→loop→resume, excluded from the three-failures counter)
- **Outcome**: MET — inert-default holds by construction; cross-source parity PASS (Appendix B)

Flipped the coupled coordination note in `progress/session-002.md` line 83 from `COORDINATION-NOTE (open):` to `COORDINATION-NOTE (closed: cg-1-review):`.

Files: `spec.md`, `progress/session-002.md`.

### L1 (Low) — FIXED
Added a disposition clause for `type: orchestrator` to work-next `#### E` lead paragraph: it is an audit-route value not consumed by work-next-composed pipelines (no work-next-read `index.yaml` sets it), so work-next defines no dispatch behaviour for it; should one ever appear, treat it as an authoring error and surface it rather than silently dispatching a subagent. Closes the forward-completeness gap between the schema's documented values and work-next's routing.

File: `.frameworks/praxis/routes/work-next/SKILL.md`.

### L2 (Low) — FIXED
Softened the line-8 opening role statement: it no longer claims *every* step is subagent-dispatched. Now reads "dispatch most steps as a generic subagent — a step flagged `type: human` or `type: co-authoring` runs main-thread instead, with you as its runtime (see `#### E`)", with the do-not-write clause scoped to the autonomously dispatched steps.

File: `.frameworks/praxis/routes/work-next/SKILL.md`.

### L3 (Low) — FIXED
Reconciled the "What You Do NOT Do" absolute (line ~334) with E.2's orchestrator-acts co-authoring step by appending a clarifying paragraph: the one exception is a main-thread `type: co-authoring` step whose target is *content* (prose under `./content`), not source code/tests/progress; on such a step the orchestrator may act inline (or spawn a delegate) for that turn. Explicitly states this does not loosen the rule — autonomous source-code/test/progress work stays with dispatched subagents; only human-directed content acts inside an explicit co-authoring loop run main-thread.

File: `.frameworks/praxis/routes/work-next/SKILL.md`.

## Files modified

- `.context/praxis/specs/content-generation/spec.md` (M1 — AVL row A1)
- `.context/praxis/specs/content-generation/progress/session-002.md` (M1 — coordination-note flip)
- `.frameworks/praxis/routes/work-next/SKILL.md` (L1 + L2 + L3)

## Validation

No runtime test surface — all edits are markdown. Verification is structural + cross-source parity:

- **Cross-source flag parity re-run (PASS).** No fix renamed or re-specified the flag/step-type, so no propagation across the five surfaces was required. `co-authoring` remains byte-identical across all five surfaces (task-folder-schema.md, co-authoring-pipeline.yaml, work-next/SKILL.md, orchestrator-control-flow.md, task-execution-pipeline.md). The work-next/SKILL.md count rose 8 → 10 solely because L2/L3 added new `type: co-authoring` references; no underscore/no-hyphen variant was introduced in any deliverable (the only `co_authoring`/`coauthoring` hits remain the anti-drift grep patterns inside review/handoff prose, not usage).
- **A1 invariant intact.** The absent-`type` → E.1 autonomous-dispatch path is untouched; the L1 clause only adds a surface-and-error disposition for the inert `type: orchestrator` value, which does not touch the absent-vs-present branch A1 rests on. No Mermaid diagrams were edited, so no parse self-check was needed.

## Findings not fixed

None. All four in-scope findings (M1, L1, L2, L3) landed.

## Notes

- No `git add`/`git commit` run, per prompt (the orchestrator commits after the documentation step).
- No lesson or template changes made (Decisions 2 and 3 = APPROVE).

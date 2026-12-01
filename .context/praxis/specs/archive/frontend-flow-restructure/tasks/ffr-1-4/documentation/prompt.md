# Documentation — ffr-1-4 (deviation variant)

You are the documentation step. Record what happened, update indexes and status, craft a commit message. You do not modify source, run tests, or run state-changing git (the orchestrator commits). Read-only git is encouraged.

Follow `.context/praxis/templates/documentation/deviation.md`. The deviation variant is used because the built-output path math and static-serving behaviour (dotfile serving, hashed stylesheet links, removal of the Vite `?direct` CSS trick) were emergent, so the generator adapted to the actual built serving reality.

Key points:

- **Progress session** (`session-{NNN}.md`, `last_session + 1`, zero-padded): record how each of the four risk surfaces resolved (`urlToLocalPath` base retarget; dot-prefixed sibling serving; `?direct` removal; stylesheet-link matcher), the live motion-manifest run against the built page, and the determinism-rule survival. This is the spec's go/no-go integration — if the generator surfaced a blocker, record it prominently and state the go/no-go implication. Ground the entry in `git status` / `git diff --stat`.
- **Deviation recording**: adapting to the built serving reality (vs the plan's predicted shape) is `pre_approved: true, budget_counted: false`; any runtime scope expansion is `budget_counted: true` and increments `meta.deviation_tracking.current_count`. Run the `rg '^\s*deviations: \[\]' tasks/index.yaml` mechanical check afterward.
- **Assumption Validation Log audit**: `spec.md` has an Assumption Validation Log. Walk it. This task lands the motion-script third of row **A1** — the riskiest and last of the three script reworks. If ffr-1-4 passed cleanly AND ffr-1-2/1-3 already landed their partial evidence, A1's full validation is now within reach, but the authoritative closure of A1 is the Phase 1 review (ffr-1-review) go/no-go gate, not this task. Record grounded evidence in A1's cells; you may leave `Current Status: Pending` for the review to close, or record a well-substantiated status change if the live motion run fully confirms the assumption — state your reasoning either way and do not overclaim on an unavailable-built-playground fallback. Run `git diff -- spec.md` if you edit it.
- **Status**: set ffr-1-4 `status` per `overall_status`, update `current_phase`/`next_task`, clear `last_failure_reason` on pass.
- **Diagrams**: `diagrams` array is empty — skip.
- **Commit message**: `[ffr-1-4]: refactor - ...` (the motion gate's path math is restructured for the built model without changing its user-facing behaviour; the updated spec is the regression net). Leave `Co-Authored-By` as the literal `{orchestrator will substitute}` placeholder.

Write the process reflection to `handoffs/process-reflection-documentation.md` and return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`.

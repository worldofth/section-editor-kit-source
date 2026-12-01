# Predecessor Briefing: Full audit-route Chain → audit-5-3

This file summarises the full predecessor chain. Runtime-read the actual handoffs before drafting (per `handoff-runtime-read` weight 5).

## What audit-5-3 inherits

The audit-route SKILL.md at `.frameworks/praxis/routes/audit/SKILL.md` is now fully implemented:
- Phase 0 (baseline) — audit-3-2 territory
- Phase 1 (recon) — audit-3-3 territory
- Phase 2 (step-2 gate, `type: human`) — audit-3-3 territory
- Phase 3 (finder wave) — audit-4-1 territory
- Phase 4 (verifier pass) — audit-4-2 territory
- Phase 5 (vertical synthesis) — audit-5-1 territory
- Phase 6 (horizontal synthesis) — audit-5-1 territory
- Phase 7 (synthesis-review gate, `type: human`) — audit-5-2 territory
- Phase 8 (overview) — audit-5-2 territory
- Plus: Orchestrator Discipline, Output Files, What You Do NOT Do, Committing, Communication Style sections

Templates: 14 catalogue entries (Phase 1), audit-pipeline.yaml + 6 generator templates + 1 handoff template + 2 review templates (Phase 2). All ready for exercise.

## audit-folder state

`.context/praxis/audit/2026-05-12-1/` exists with single-area test artefacts from audit-3-3 (recon-plan + baseline) + audit-4-2 (manifest with simulated Phase 2 + react-editor-fields finder/verifier handoffs for two categories).

**Decision for audit-5-3**: create a **fresh audit folder** for the full-pipeline reality-test. Likely `{today}-2` if today is `2026-05-12` and the existing folder is `2026-05-12-1`, or `{today}-1` if today is later. Document the choice and rationale in the handoff.

**Why fresh and not extend 2026-05-12-1**: the existing folder has partial state (single-area test, simulated Phase 2). A full-pipeline run starting from Phase 0 baseline cannot cleanly continue from that state — the baseline outputs may be stale, the recon plan was for a different scope intent, the manifest already records simulated Phase 2 + Phase 3 + Phase 4 events for a single area. A fresh folder is cleaner.

Alternative: if the existing baseline is still accurate (run with `git status` clean against the same HEAD), some baseline reuse may be acceptable — but the manifest must start fresh. Either path is acceptable; document the choice.

## The five assumptions to validate

| ID | Assumption (verbatim from spec.md) | Initial Status |
|---|---|---|
| A3 | 14 starter categories is the right initial size | Pending |
| A4 | Default-on synthesis-review gate is worth its overhead | Pending |
| A6 | Strict sequential waves are fast enough at v1 scale | Pending |
| A7 | On-disk manifest re-reads scale to dozens-to-hundreds of agent dispatches | Pending |
| A8 | `lessons-compliance` and `diagram-drift` produce findings worth their dispatch cost | Pending |

Each needs a Confirmed / Refined / Invalidated verdict with grounded evidence.

**Note**: A1 (verifier precision), A2 (deterministic-pre-filter signal-to-noise), A5 (recon-plan-quality), A10 (per-area-per-category dispatch) were already Confirmed in Phase 3 and Phase 4 reality-tests. A9 (lesson-candidates worth promoting) is post-v1 reality-test territory.

The Phase 4 review surfaced two caveats in A1/A2 Outcome columns (M1 + L1 findings) that the full-codebase audit may produce richer data on — if so, audit-5-3 may opportunistically refine A1/A2 alongside A3/A4/A6/A7/A8. Document any A1/A2 refinements in the handoff's Reality-Test Execution Notes but only ask the documentation step to Edit the spec rows if the new evidence is substantially stronger.

## Reality-test scope target

**Default**: whole-project audit (no scope argument). The recon agent samples representative source files from the entire repository and proposes its own area split.

**Alternative**: scoped audit (e.g., `src/` or `src/components/fields/`) if the wall-clock budget concern (A6) makes a full-project audit impractical. Document the scope choice.

The Phase 5 reality-test is the LARGEST scope of the spec. The recon plan may produce 5+ areas × 5-14 categories per area = 25–70 finder + 25–70 verifier dispatches across multiple waves. Wall-clock measurement is integral to the test (A6).

## Predecessor reality-test pattern (audit-3-3, audit-4-2)

Both prior reality-tests followed the same shape:
- Generator wears two hats: (1) generator authoring the task's prose deliverable; (2) reality-test executor manually dispatching subagents and recording observations.
- Task-tool-availability dual-path: if Task tool is available, dispatch via Task; if not, execute the subagent's logic directly in this conversation. Phase 4 review Rec 1 (medium) was to FRONT-LOAD this dual-path framing in the reality-test-protocol — this audit-5-3 task does so explicitly.
- Reality-test-protocol.md is a static context file authored at task-creation time; per-task adaptation.

**Differences for audit-5-3**:
- This task has NO prose-deliverable component (audit-5-1 and audit-5-2 already authored the prose). The reality-test is the ONLY deliverable (plus the assumption verdicts). The generator wears only the executor hat.
- Phase 2 and Phase 7 are REAL human gates (not simulated). The human will respond during the run.
- Five assumption verdicts vs single (audit-3-3) or three (audit-4-2). The Acceptance Reasoning + Reality-Test Execution Notes section is correspondingly larger.

## Phase 4 review carry-forward observations

The Phase 4 review (`reviews/phase-4-review.md`) surfaced five Section 3 (Template Catalogue) recommendations relevant to audit-5-3's task-creation:

1. **Rec 1** (medium): Front-load Task-tool-availability dual-path in reality-test-protocol.md — APPLIED in audit-5-3's reality-test-protocol.md.
2. **Rec 2** (medium): Promote Phase R to first-class in prompt-markdown-only.md — Phase R is ALREADY first-class (was promoted during Phase 4); audit-5-3's evaluator uses the codified Phase R with full-pipeline coverage.
3. **Rec 3** (medium): Add `predecessor_reads:` discipline to process-reflection — audit-5-3's generator prompt asks for explicit predecessor-id enumeration in the Lessons Applied section (per the M3 fix pattern).
4. **Rec 4** (low): Add grep-anchor live-verification discipline note to cross-source-parity-table — APPLIED in audit-5-3's parity table.
5. **Rec 5** (low): Codify Reality-Test Execution Notes section shape as a generator-result template variant — audit-5-3's prompt prescribes the section explicitly; codification deferred to Phase 6 or post-v1.

## In-scope fix discipline (load-bearing)

Per `test-failures-never-out-of-scope` (weight 5) and `discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3):

The full-pipeline reality-test will likely surface bugs that escaped Phase 3/4 single-area / no-reality-test tasks. Fix categories:

- **SKILL prose bugs**: subtle ordering, missing edge case, ambiguous instruction. Fix in scope; document with file:line + description.
- **Generator template bugs**: any of the 6 audit-* generators. Fix in scope.
- **Catalogue entry bugs**: any of the 14 categories — wrong pre-filter, missing do-NOT-flag item, inadequate prompt fragment. Fix in scope.
- **Pipeline YAML bugs**: missing field, wrong type. Fix in scope.
- **Composition-diagram drift**: any inconsistency between composition-diagram.md and the actual template/pipeline state. Fix in scope (audit-2-3 added the audit entries; if drift surfaced, fix now rather than defer to audit-6-1).
- **Fundamental design issues**: a phase mechanism is wrong; an assumption needs invalidation that requires spec revision. Flag as Critical Deviation for human review; do NOT silently work around.

**Scope expansions** that require architectural changes (e.g., the audit pipeline needs a new phase; a category needs a different applicability model) are outside in-scope fix territory — flag for human review.

## Cleanup invariant (load-bearing)

`git status` after audit-5-3's generator completes must show changes ONLY in:
- `.context/praxis/audit/{date}-{n}/` (fresh audit folder, all contents)
- `.context/praxis/specs/audit-route/tasks/audit-5-3/handoffs/` (task bookkeeping)
- In-scope fix targets named in Deviations (if any)

NO modifications to: source code, spec.md (audit-5-3 documentation step does that), or unexpected framework files.

## Runtime-read targets (required)

1. `.context/praxis/specs/audit-route/tasks/audit-5-2/handoffs/generator-result-*.md` — latest passing iteration; Phase 7/8 prose reference.
2. `.context/praxis/specs/audit-route/tasks/audit-5-1/handoffs/generator-result-*.md` — Phase 5/6 prose reference.
3. `.context/praxis/specs/audit-route/tasks/audit-4-2/handoffs/generator-result-*.md` — single-area reality-test discipline reference; A1/A2/A10 observation patterns.
4. `.frameworks/praxis/routes/audit/SKILL.md` in full — the complete audit route as the test subject.
5. `.context/praxis/specs/audit-route/spec.md` § Assumption Validation Log rows A3, A4, A6, A7, A8 verbatim.
6. `.context/praxis/audit/2026-05-12-1/manifest.yaml` and `recon-plan.yaml` — reference for the existing state (not modified).
7. All four static context files in this task folder.

## What audit-5-3 does NOT do

- Modify source code.
- Edit spec.md assumption-validation log rows (documentation step does that).
- Modify existing audit folder at 2026-05-12-1/.
- Skip in-scope fixes when reality-test surfaces them.
- Defer discovered gaps to Phase 6 (audit-6-1 is documentation/composition-diagram only; in-scope fixes belong here per `discovery-first-scope-expansion-vs-phase-boundary-deferral`).
- Commit changes (orchestrator commits).

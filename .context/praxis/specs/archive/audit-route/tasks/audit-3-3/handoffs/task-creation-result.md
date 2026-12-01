# Task Creation Result — audit-3-3

## Task Overview

- **Task ID**: audit-3-3
- **Title**: Implement Phase 1 (recon) and Phase 2 (step-2 human-decision gate); reality-test recon dry run
- **Phase**: 3 (Route Skeleton + Recon + Baseline)
- **What it accomplishes in context**: The largest standard task in Phase 3. Three coupled deliverables: (1) Edit `.frameworks/praxis/routes/audit/SKILL.md` to expand Phase 1 (recon) and Phase 2 (step-2 human-decision gate) stubs into full procedures; (2) RUN a recon-only reality-test dry run against this codebase producing `.context/praxis/audit/{YYYY-MM-DD}-1/` artefacts (baseline outputs, recon-plan.yaml, recon-plan.md, manifest.yaml); (3) update Assumption A5 (recon-plan-quality) in spec.md based on the dry-run outcome. The task has `requires_human_review: true` because the reality-test outcome may surface design issues warranting human judgement before Phase 3 review.

## Template Catalogue Patterns Referenced

- **Base template**: `.context/praxis/templates/generator/skill-implementation.md` — catch-all base. Adapted with load-bearing application of `handoff-runtime-read` AND a novel reality-test discipline section.
- **Combining patterns**:
  - `templates/generator/audit-recon.md` — the recon-agent prompt the Phase 1 procedure dispatches and the reality-test invokes
  - `templates/review/audit-step2-decision.md` — the three-decision script the Phase 2 procedure prose references
  - `templates/base/audit-pipeline.yaml` — canonical source for step IDs / handoff paths / dispatch types
  - audit-3-2's expanded Phase 0 procedure — structural reference for Phase 1 + Phase 2 sections (bash-block format, sub-heading granularity, paragraph style)
- **Evaluator template**: `.context/praxis/templates/evaluator/prompt-markdown-only.md` — adapted with a NEW phase: Phase R (Reality-Test Verification). Phase 1 runs lint. Phase Po SKIPPED with rationale. Phase S verifies SKILL.md Phase 1 + Phase 2 expanded, scope containment EXTENDED to allow the reality-test artefacts under `.context/praxis/audit/`, stub forward references removed, pin sentence preserved, Phase 0 unchanged. Phase P checks structural parity (bash blocks, working-directory prefix, H3 sub-sections mirroring audit-3-2's Phase 0). Phase Q reads Phase 1 + Phase 2 prose for: audit-recon.md path; audit-step2-decision.md path; step IDs (recon, step2-decision); handoff paths (recon-plan.yaml, recon-plan.md, gates/step2-decision.md); type: human marker; three decision names; manifest field references; cancellation path; internal coherence. Phase A two-pass acceptance audit ON. Phase R (NEW) confirms reality-test artefacts exist, recon-plan.yaml + recon-plan.md have expected structure, the manifest at end of reality-test reflects Phase 0 + Phase 1 status: complete (NOT Phase 2 — the dry run stops there), the generator handoff records A5 verdict explicitly with grounded rationale, and any in-scope fixes are targeted and correctly applied.
- **Documentation template**: `.context/praxis/templates/documentation/deviation.md` (NOT standard.md) — adapted with task identity (audit-3-3, phase 3, next_task audit-3-review, current_phase remains 3, commit_type feat, requires_human_review true). Step 3a (Assumption Validation Log Update) is LOAD-BEARING for this task — A5's status field gets updated from Pending to the verdict the generator handoff names. The deviations array on the audit-3-3 task entry gets populated with any in-scope-fix and A5-status entries.

## Adaptations and Rationale

- **`generator/skill-implementation.md` as catch-all** with combining patterns: the task's deliverable surface (procedure prose + subagent dispatch + manifest updates + reality-test + A5 update) spans more than any single first-class template covers. skill-implementation.md handles the core; the combining names which template patterns informed each section.
- **Four static context files** (predecessor-briefing.md + canonical-sources.md + cross-source-parity-table.md + reality-test-protocol.md). The fourth file (reality-test-protocol.md) is novel — Phase 3 is the FIRST reality-test moment in the audit-route spec, and the protocol details (manual Phase 0 execution; Task-tool recon dispatch; A5 verdict capture; in-scope-fix discipline) need explicit prose rather than implicit reliance on the generator's judgement.
- **Double-load-bearing `handoff-runtime-read`**: audit-3-1 (SKILL creator) and audit-3-2 (Phase 0 author) BOTH edited the SKILL. The runtime-read protocol reads both predecessors' handoffs plus the live SKILL — three reads minimum before any Edit. The latest-predecessor rule applies when audit-3-1's and audit-3-2's conventions differ.
- **`test-failures-never-out-of-scope` prescribed** because the reality-test may surface real bugs in audit-3-1's SKILL prose, audit-3-2's Phase 0 procedure, or audit-recon.md template. The generator must fix in scope (with Deviations record), not defer.
- **`deviation.md` documentation template** rather than `standard.md` because:
  - This task has `requires_human_review: true`
  - A5 status update (a spec.md Edit) is part of acceptance — only deviation.md authorises spec edits from the documentation step
  - The deviations array on the task entry gets populated explicitly (Empty for audit-3-1 / audit-3-2 if all went clean)
- **Phase R is a structural NEW addition to the evaluator template**, not an adaptation of an existing phase. It is explicitly named in the evaluator prompt's phase ordering so it cannot be skipped silently.
- **Cross-source-schema-parity surface (16 identifiers)**: 2 step IDs + 2 template paths + 3 handoff paths + 1 dispatch marker + 3 decision names + 4 manifest fields + 1 cancellation path. Smaller than audit-3-1's 36-identifier surface but with reality-test-execution claims layered on top (2 reality-test-artefact-existence claims + 1 A5-observation claim).

## Validations Rationale

- `validations: [lint]` — matches tasks/index.yaml. Phase 1 (Mechanical) runs `npm run lint`. Lint failures, baseline or not, fail the task per project-wide `test-failures-never-out-of-scope`.
- Other validations not applicable (no compiled output, no test files, no UI surface for this deliverable).

## Prompt Design Choices

- **Predecessor Output Runtime-Read Protocol prominent and load-bearing**: the runtime-reads are in step order (audit-3-1 handoff → audit-3-2 handoff → ls SKILL → read SKILL → read audit-pipeline.yaml → read audit-recon.md → read audit-step2-decision.md → read spec → read four static files → read lessons → read handoff templates). The protocol is 11 steps; the generator's pre-authoring batch is large.
- **Reality-test protocol as a separate static context file** (reality-test-protocol.md) because the protocol is novel territory and warrants its own prose. The generator prompt references it but does not duplicate.
- **In-scope-fix discipline named explicitly in the generator prompt** (Step 5 of "How to Work") with the four target categories: audit-3-1 SKILL prose / audit-3-2 SKILL prose / audit-recon.md template / fundamental design issue → human review.
- **A5 update is split between generator and documentation**: the generator records the verdict and rationale in the handoff (the reality-test reader role); the documentation step Edits spec.md (the controlled-artefact-edit role). This split is deliberate — the generator validates the assumption observationally; the documentation acts on the validation.
- **Phase R in the evaluator prompt** is the structural anchor preventing the reality-test from being skipped silently. The phase is explicitly named in the verdict rules table.

## Concerns and Risks

- **Recon dispatch within a generator subagent context**: the reality-test requires the generator to dispatch a subagent (the recon agent) via the Task tool. Subagents-spawning-subagents is generally prohibited by praxis lessons (`conversational-vs-autonomous`), but this task's reality-test specifically requires it. The prompt explicitly authorises a single Task-tool dispatch for the reality-test ONLY, and only for the recon subagent — no other dispatch is allowed. If this creates a Task-tool sandbox conflict at runtime, the generator may need to fall back to executing the recon prompt content inline (running its reasoning manually rather than dispatching).
- **Audit-folder collision**: if `.context/praxis/audit/{YYYY-MM-DD}-1/` already exists (perhaps from a prior reality-test run), the generator must increment to `-2`. The Phase 0 audit-folder creation procedure handles this; the generator follows that procedure during the reality-test.
- **A5 verdict subjectivity**: "Confirmed / Refined / Invalidated" requires qualitative judgement of the recon plan. The generator's handoff names the observations driving the verdict; the evaluator's Phase R independently inspects the recon plan and weighs the verdict. Disagreement between generator and evaluator should `iterate` not `pass`.
- **Cross-task-boundary fix scope**: if the reality-test surfaces a bug in audit-recon.md (audit-2-2's task), fixing it in audit-3-3 crosses task boundaries. `test-failures-never-out-of-scope` authorises this, but the human review (this task has `requires_human_review: true`) is where boundary-crossing fixes get reviewed.
- **Phase 2 cancellation prose**: the cancellation path is named in Phase 2 prose but easy to omit. Phase Q's indicative-keyword grep catches this if absent.
- **manifest.status at end of reality-test**: must remain `in_progress` because the dry run stops after Phase 1 — the audit is not "complete" in any meaningful sense. The evaluator's Phase R checks this.

## Predecessor Deviations

(Filled at runtime — generator reads audit-3-1's AND audit-3-2's handoffs.)

Expected pattern: audit-3-1 used `## Phase 1: Recon` and `## Phase 2: Step-2 Human-Decision Gate` (or close variants) as stub headings. audit-3-2 likely established H3 sub-heading conventions inside Phase 0 (Audit Folder Creation / Baseline Commands / Git Churn / File Inventory / Manifest Initialisation, or similar). audit-3-3's Phase 1 + Phase 2 should mirror these conventions.

## Lessons Prescribed

- **`handoff-runtime-read`** (weight 5, fundamental) — load-bearing for editing the SKILL that audit-3-1 + audit-3-2 both touched.
- **`test-failures-never-out-of-scope`** (weight 5, fundamental) — applies to reality-test outcomes: in-scope-fix any bug surfaced; never defer.
- **`cross-source-schema-parity`** (weight 5, fundamental) — applied across the 16-identifier surface (step IDs, template paths, handoff paths, dispatch markers, decision names, manifest field references, cancellation path) spanning four canonical sources (audit-pipeline.yaml, audit-recon.md, audit-step2-decision.md, spec § Architecture Overview). Formally prescribed in the lessons array (parity with audit-3-2, which also prescribed it for a smaller identifier surface); the evaluator's Phase A enforces the three-layer defence.

## Phase 3 Continuation

After audit-3-3 passes (and the human review approves), audit-3-review is the next task. audit-3-review is a review-pipeline task with four steps (review → human-decision → review-fix conditional → documentation). On audit-3-review APPROVE, current_phase advances from 3 to 4 and next_task becomes audit-4-1.

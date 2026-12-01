# Full-Spec Review: praxis-v3

**Reviewer**: Full-spec review agent
**Date**: 2026-04-02
**Spec**: praxis-v3
**Phases reviewed**: 1–7 (plus Phase 8 prep)
**Verdict**: APPROVE

---

## Executive Summary

The praxis-v3 spec delivered a coherent, complete overhaul of the `.claude/` pipeline infrastructure: the generator/evaluator loop is live and correctly specified, the worktree system has been modernised for `isolation: "worktree"`, model assignment is data-driven, commit messages are standardised, and the `/review` skill has been removed cleanly. One medium-severity inconsistency was found: the manifest schema's examples reference `templates/generator/` paths that do not exist — the live templates live under `templates/coding/`. This is a documentation-correctness issue, not a runtime blocker, but it will mislead any agent reading the schema examples when composing task manifests. All seven phase reviews resolved their findings before proceeding; the spec accumulated zero deferred critical or high findings. The infrastructure is production-ready.

---

## End-to-End Data Flow Analysis

The primary data flow runs: `create-tasks` composes task folders → `work-next` orchestrator reads pipeline definitions → subagents execute steps → handoff artifacts propagate through the pipeline → `documentation` step writes progress and commit metadata.

**Phase 2 → Phase 3 → Phase 5 handoff chain**: Templates (Phase 2) define output formats that schemas (Phase 3) describe, and skills (Phase 5) reference both. The composition diagram (`templates/composition-diagram.md`) correctly cites `evaluator/prompt.md` — not any `validation/` path. The standard pipeline (`templates/base/standard-pipeline.yaml`) correctly references `evaluator/prompt.md`. The Phase 2 high finding (H1: stale `validation/full-suite.md` references) was fixed before Phase 3 and is no longer present in the live infrastructure.

**Generator → Evaluator handoff**: The evaluator step's `dynamic.handoffs: from:generator` instructs the orchestrator to pass the generator's artifact. The handoff index schema documents `next_step: generator` as the evaluator's retry signal. The work-next orchestrator's feedback loop logic (Section "Control Flow") correctly reads this signal and re-executes the generator with updated context. The chain is coherent end-to-end.

**Process reflection flow**: Every agent step template (generator, evaluator, scout, documentation) instructs the agent to write `process-reflection-{step}.md`. The phase review template reads all `process-reflection-*.md` files from each task's handoffs directory. The format is defined in `templates/handoff/process-reflection.md`. This chain is complete and consistent — though no process reflections were produced during this spec (see Completeness section below).

**Context stats flow**: Handoff artifacts report `tokens_used` only. The handoff index schema documents only `tokens_used` (no `window_percentage`). The orchestrator reads `context_stats.tokens_used` from handoff index entries to issue 250k/300k advisories. The chain is internally consistent at the template and schema level.

**Manifest provenance flow**: `create-tasks` writes `manifest.yaml` using template paths. The manifest schema's `created_from.steps` object records step-name-to-template-path mappings. **Break identified**: the schema's worked examples use `templates/generator/` as the path prefix (e.g., `templates/generator/react-component.md`, `templates/generator/skill-implementation.md`) — but no `generator/` directory exists. The live templates live under `templates/coding/`. The composition diagram, standard pipeline, and all task manifests within this spec correctly use `templates/coding/`. Only the manifest schema examples are wrong. (See M1 below.)

**Commit message flow**: Documentation templates specify `[task-id]: type - message` format. The work-next orchestrator's sequential commit section reads the commit message from the documentation handoff artifact. The git log confirms all praxis-v3 commits follow this format. Flow is complete.

---

## Cross-Phase Consistency

**Generator/evaluator naming**: Verified consistently applied across all live infrastructure — templates, schemas, skills, diagrams. The composition diagram, standard pipeline, task-folder-schema, handoff-index-schema, work-next orchestrator, and all four generator templates use `generator`/`evaluator` exclusively. The only occurrences of `coding`/`validation` in the `.claude/` directory are in: (a) task handoff execution artifacts (expected — they were executed under v2 infrastructure), (b) historical archived specs (expected), and (c) comments/instructions telling agents *not* to use those terms.

**Token threshold consistency**: The 250k advisory and 300k strong recommendation appear consistently in: work-next orchestrator (lines 492–550), handoff-index-schema (threshold narrative in the context_stats section), and review templates. Percentages are absent from all live infrastructure templates and schemas.

**`window_percentage` prohibition**: The evaluator template explicitly states "Do not report `window_percentage`." The generator result format includes only `tokens_used`. The handoff index schema documents only `tokens_used`. The evaluator result format states "Do not report `window_percentage`." The prohibition is consistently enforced in the templates that matter most. The `window_percentage` string appears in `templates/evaluator/prompt.md` and `templates/handoff/evaluator-result.md` only as part of the prohibition instruction — not as a field to be populated.

**Commit format**: `[task-id]: type - message` is specified in `documentation/standard.md` and `documentation/deviation.md`. All 16 spec commits conform to this format (verified against git log). Consistent.

**Model defaults**: `templates/base/standard-pipeline.yaml` specifies `scout: haiku`, `generator: sonnet`, `evaluator: sonnet`, `documentation: haiku`. The review pipeline specifies `review: opus`. The `create-tasks` skill documents the same defaults. The work-next orchestrator's model resolution logic (Step D) correctly reads these fields. Consistent.

**Process reflection instruction**: Present in generator templates (all four coding/*.md files via the general pattern of instructing agents to write reflections), evaluator template (explicit `## Process Reflection` section with write instruction), scout template, and documentation template. Review templates consume them. Consistent.

**One area of minor drift**: The documentation template's Step 2 (Update the Progress Index) calls for a `timestamp` field in the progress index entry, but the progress index template and existing entries in `progress/index.yaml` do not include a `timestamp` field — they use `date`. This is a low-severity schema drift that does not affect functionality.

---

## Completeness Check

**All spec requirements delivered**:

| Acceptance Criterion | Status |
|---------------------|--------|
| 1. No `/review` skill | ✓ PASS — `skills/review/` directory absent |
| 2. `isolation: "worktree"` for parallel tasks | ✓ PASS — work-next orchestrator specifies this |
| 3. Generator/evaluator iterate up to 3 calls | ✓ PASS — loop logic documented with three-failures guardrail |
| 4. Browser testing in evaluator (not separate step) | ✓ PASS — evaluator Phase 2 handles browser, no browser-testing pipeline step |
| 5. Model per subagent from pipeline step definition | ✓ PASS — Step D in orchestrator, model fields in standard pipeline |
| 6. Every agent produces process reflection | ✓ PASS — all four step templates include reflection instructions |
| 7. Commit format `[task-id]: type - message` | ✓ PASS — enforced in documentation templates, applied in all commits |
| 8. Token-based context monitoring (250k/300k) | ✓ PASS — absolute thresholds throughout, no percentages |
| 9. create-spec/create-plan/create-tasks use opus+extended-thinking | ✓ PASS — `model: opus`, `effort: max` in frontmatter |
| 10. No old naming in templates or orchestrator | ✓ PASS — verified by rg across live infrastructure |

**Planned items not delivered** (confirmed deliberate):

- Phase 7 task pv3-7-3 (post-cutover verification and cleanup) was superseded. Its cleanup steps were moot because the corrected rsync approach never created `.claude-old/`. This is documented as a deliberate deviation in session-018 and the Phase 7 review. No capability was lost.
- No `plan.md` exists at `.claude/specs/praxis-v3/plan.md`. The full-spec review template instructs agents to read it, but the spec used `project-plan.md` (documented in `.claude/specs/praxis-v3/project-plan.md`). This is a naming inconsistency between the review template's assumption and actual practice. The review template references `plan.md` but this spec generated `project-plan.md` per the `create-plan` skill pattern. Low severity.

**Unplanned additions**:

- Phase 5b auto-creation of full-spec review and spec completion admin tasks (pv3-review-full, pv3-8-1) was an unplanned addition noted positively in the Phase 5 review. This is a genuine improvement.
- Settings.local.json was created during pv3-7-1 as a pre-cutover verification step. Not originally planned as a separate artifact but correctly included.

**Gaps**:

- No process reflections were produced during this spec. The spec ran on v2 infrastructure — process reflections are a v3 output that requires v3 templates to be active. This is expected and not a gap in the delivered system. The first spec run after this cutover will produce reflections.
- The `tasks-index.yaml` template does not include `default_model` field documentation, though the `task-folder-schema.md` references it. New specs created with `create-tasks` will get model fields in their pipeline step `index.yaml` entries but future template instantiations of the global `tasks/index.yaml` from the template may not include `default_model` per-task. Low-priority gap.

---

## Component Boundary Analysis

**work-next ↔ templates**: The orchestrator reads task folder pipeline definitions (populated by `create-tasks`) and passes step prompts to subagents. Step names (`scout`, `generator`, `evaluator`, `documentation`) are the primary interface. The orchestrator also reads `next_step` signals from evaluator handoffs. All step names in the orchestrator match the step names in templates and schemas. Clean boundary.

**create-tasks ↔ composition-diagram**: `create-tasks` reads the composition diagram as its template selection authority. The composition diagram correctly describes the single evaluator template (`evaluator/prompt.md`) and the four generator templates under `templates/coding/`. `create-tasks` defaults match. The one issue here is that `create-tasks` presents template paths to the human during composition (Phase 3 dialogue) and writes them to manifest files — and the manifest schema's examples use the wrong `templates/generator/` prefix. This could cause the human (reading the schema as a reference during `create-tasks`) to expect `generator/` subdirectories that don't exist. See M1.

**evaluator ↔ work-next feedback loop**: The evaluator writes `next_step: generator` in its handoff YAML. The orchestrator reads this via the handoff index entry's `next_step` field. The schema documents the field correctly. The loop limit (3 evaluator calls) is enforced in the orchestrator. Boundaries are clean.

**review pipeline ↔ orchestrator**: The review pipeline YAML is descriptive-only (it describes what happens, it does not drive orchestration directly). The orchestrator does not read the review-pipeline.yaml at runtime — review task execution is driven by the task folder's `index.yaml`. The review pipeline template serves as documentation for `create-tasks` when composing review task folders. This indirect relationship is not explicitly called out anywhere; it could be clearer. Minor documentation gap.

**process reflections ↔ phase review**: Phase review template reads `process-reflection-*.md` files. Documentation and generator templates write `process-reflection-documentation.md` and `process-reflection-generator.md` respectively. The file naming pattern is consistent. No boundary gaps.

---

## Previous Review Integration

| Phase | Review Verdict | Findings | Resolved? |
|-------|----------------|----------|-----------|
| 1 | APPROVE | M1 (gitkeep dirs), L1 (window_percentage in handoffs) | M1: Phase 7 populated the directories. L1: Noted as template signal for Phase 2 — fixed in templates. |
| 2 | REQUEST_CHANGES | H1 (stale validation/ refs), M1 (validation agent wording), M2 (composition diagram mental model) | All fixed in review-fix. Verified: no `validation/full-suite.md` references in live infrastructure. |
| 3 | APPROVE | M1 (v2 step names in v2-era artifacts — accepted) | Accepted as-is. Correct decision. |
| 4 | APPROVE | M1-M2 (rg -v exit code), L4 (mkdir -p) | Fixed in review-fix session-010. |
| 5 | APPROVE | H1-H3 (stale .claude/ path refs) | Human approved with rationale: `.claude-v3/` was staging — paths would be correct post-cutover. Confirmed: post-cutover paths are correct. Decision was sound. |
| 6 | APPROVE | M1 (Note over in flowchart) | Fixed in review-fix session-016. |
| 7 | APPROVE | M1 (handoff artifact path loss), L1 (empty handoff index for pv3-7-2) | Informational; no remediation required. Both remain as historical artifacts. |

**No deferred high/critical findings fell through the cracks.** Every finding that required action was addressed before the spec proceeded. The Phase 5 human decision (approving stale `.claude/` path references on the grounds that they would be correct post-cutover) was prescient and correct — the cutover validated the decision.

---

## Spec Fidelity

The spec as delivered is highly faithful to the original specification. Every major requirement was implemented as described.

**Intentional deviations (recorded)**:

1. **Cutover approach changed from `mv` to `rsync`** (pv3-7-2): The planned `mv .claude .claude-old && mv .claude-v3 .claude` would have overwritten accumulated spec data. The agent recognized this, chose rsync, and documented the rationale clearly. Correct judgment.

2. **pv3-7-3 superseded** (pv3-7-2): Post-cutover cleanup task was moot because no `.claude-old/` directory was created. Formally superseded in the task index.

3. **Generator template directory kept as `coding/`** (pv3-2-1): Rather than renaming `templates/coding/` to `templates/generator/`, the generator adopted the name convention in template content while keeping the directory name stable. This was noted as a transition-period decision. The side effect is that the manifest schema examples (which were written to match the ideal post-transition naming) reference `templates/generator/` paths that don't exist. See M1.

**Silent drift (not recorded)**:

- The manifest schema's examples use `templates/generator/` and `templates/evaluator/full-suite.md` — paths that do not correspond to the live template structure. This appears to have been authored to describe the ideal end-state, not the actual deployed state. No progress session noted this discrepancy. This is the primary silent drift finding.

---

## Changes Overview

| File Category | Key Files | Assessment |
|--------------|-----------|------------|
| Generator templates | `templates/coding/{general,react-component,refactor,skill-implementation}.md` | PASS — v3 naming, process reflection instructions, no window_percentage |
| Evaluator template | `templates/evaluator/prompt.md` | PASS — three phases, browser conditional, correct verdict logic |
| Handoff formats | `templates/handoff/{generator,evaluator,process-reflection,scout,documentation}-result.md` | PASS — correct formats, no window_percentage |
| Base pipelines | `templates/base/standard-pipeline.yaml`, `templates/base/review-pipeline.yaml` | PASS — evaluator/prompt.md correctly referenced |
| Composition diagram | `templates/composition-diagram.md` | PASS — single evaluator model correct, generator criteria clear |
| Review templates | `templates/review/{phase-review,full-spec-review,review-fix,human-decision}.md` | PASS — process observations section, token thresholds |
| Documentation templates | `templates/documentation/{standard,deviation}.md` | PASS — commit format enforced, process reflection step included |
| Schemas | `references/{task-folder-schema,handoff-index-schema,manifest-schema}.md` | WARN — manifest-schema examples use non-existent `templates/generator/` paths |
| work-next skill | `skills/work-next/SKILL.md` | PASS — complete, coherent, all v3 requirements present |
| Planning skills | `skills/{create-spec,create-plan,create-tasks}/SKILL.md` | PASS — opus+extended-thinking, correct template refs |
| Management skills | `skills/{manage-tasks,manage-progress,review-progress,review-spec,pause,compact-lessons,generate-diagram,mermaid-diagram,agent-browser}/SKILL.md` | PASS |
| Scripts | `scripts/{worktree-merge,worktree-wp-setup,worktree-nginx,worktree-hosts,worktree-db}.sh` | PASS — parameter-based paths, rg, security patterns followed |
| Diagrams | `diagrams/praxis/{orchestrator-control-flow,task-execution-pipeline,template-composition-flow,feedback-loop,scout-agent-flow}.md` | PASS — v3 terminology throughout, valid Mermaid |
| Removed v2 artifacts | `scripts/{worktree-setup,worktree-cleanup,worktree-cleanup-all,worktree-registry}.sh`, `skills/review/SKILL.md`, v2 handoff templates | PASS — cleanly removed |

---

## Issues by Severity

### Critical

None.

### High

None.

### Medium

**M1: Manifest schema examples reference non-existent `templates/generator/` paths**

The `references/manifest-schema.md` examples use:
- `templates/generator/react-component.md` (does not exist — actual path: `templates/coding/react-component.md`)
- `templates/generator/skill-implementation.md` (does not exist — actual path: `templates/coding/skill-implementation.md`)
- `templates/evaluator/full-suite.md` (does not exist — actual path: `templates/evaluator/prompt.md`)
- `templates/evaluator/lightweight.md` (does not exist — actual path: `templates/evaluator/prompt.md`)
- `templates/evaluator/full-suite-with-browser.md` (does not exist — actual path: `templates/evaluator/prompt.md`)

Impact: Any agent reading `manifest-schema.md` to understand what template paths look like will form incorrect expectations. When `create-tasks` writes manifest files using the composition diagram's actual paths (`templates/coding/skill-implementation.md`), the result will appear to contradict the schema's examples. Retrospective analysis tooling that validates manifest paths against the schema will report false failures.

**Fix**: Update all three examples in `manifest-schema.md` to use the actual live paths: `templates/coding/` prefix for generator steps, `templates/evaluator/prompt.md` for evaluator steps (with a note that it handles all cases — full suite, lightweight, and browser — internally).

**M2: `documentation/standard.md` Step 2 specifies `timestamp` field, progress index uses `date`**

The documentation template instructs the documentation agent to write a `timestamp: {ISO timestamp}` field in the progress index session entry. However, the `progress/index.yaml` template (`templates/progress-index.yaml`) does not define a `timestamp` field — existing entries use `date`. The actual progress sessions in this spec use `date: 2026-04-02` (not `timestamp`). This drift will produce inconsistent session entries depending on which documentation agent runs.

**Fix**: Align `documentation/standard.md` Step 2's session entry format to match `templates/progress-index.yaml` (use `date` instead of `timestamp`, remove the ISO 8601 instruction for this field). Alternatively, update `progress-index.yaml` to use `timestamp` consistently.

### Low

**L1: Full-spec review template references `plan.md`, but `create-plan` produces `project-plan.md`**

The `templates/review/full-spec-review.md` Context Loading Procedure step 1 instructs: "Read `{{spec_path}}/plan.md`." The `create-plan` skill generates `project-plan.md` (not `plan.md`). This discrepancy means a full-spec review agent will fail to find the plan file and either skip it or error. The current spec worked around this by using the prompt file for this review task (which correctly references `project-plan.md`), but the base template has the wrong filename.

**Fix**: Update the full-spec review template to reference `project-plan.md` instead of `plan.md`.

**L2: pv3-7-1 handoff index references a `coding-result.md` that does not exist on disk**

Documented in Phase 7 review as M1. The pv3-7-1 coding agent wrote its handoff to `.claude-v3/specs/` (the staging directory), which was not synced during cutover. The handoff index says the file is `complete` but it does not exist on disk. Impact is contained — pv3-7-1 is done. Worth noting for any future tooling that validates handoff index completeness.

**L3: `tasks-index.yaml` template does not document `default_model` per-task field**

The `templates/tasks-index.yaml` template does not include a `default_model` field in the per-task entry template. New specs using `create-tasks` will get `model` fields at the step level (in `tasks/{id}/index.yaml`) but the global `tasks/index.yaml` template may not prompt for `default_model` per task. The schema and orchestrator support it, but the template doesn't model it. Low impact since step-level model is the primary override mechanism.

---

## What's Good

1. **Complete and coherent architecture**: The generator/evaluator loop, process reflection system, model assignment, and commit format work together as a unified design. No conceptual inconsistencies at the architectural level.

2. **Phase 2 findings fully resolved**: The H1 finding (stale `validation/full-suite.md` references) threatened to cascade into Phases 3 and 5 if not fixed. It was caught early, fixed correctly, and confirmed absent from live infrastructure.

3. **Correct deviation judgment in Phase 7**: The cutover's switch from `mv` to `rsync` preserved all accumulated spec data. This was the right call and demonstrates that the agents are reasoning about data integrity, not just executing instructions mechanically.

4. **`refactors-replace` lesson effectively applied**: The v2-to-v3 transition cleanly removed all v2 artifacts (4 lifecycle scripts, review skill, 3 handoff templates) without dual-path preservation. Verified by rg — zero v2 lifecycle scripts remain.

5. **Phase 5 path decision vindicated**: The human's decision to approve Phase 5 with "stale" `.claude/` paths (on the reasoning they would be correct post-cutover) was the right call. The cutover confirmed all paths resolve correctly in the live infrastructure.

6. **Evaluator template quality**: The three-phase evaluator (mechanical, browser, qualitative) consolidates what were four separate pipeline steps (coding, validation, browser-testing, and the implicit qualitative check) into one coherent agent. The fail-fast ordering and verdict rules are precise.

7. **Documentation templates enforce commit format**: Every documentation step writes a commit message in `[task-id]: type - message` format. All 16 spec commits follow the format. The enforcement is at the template level, not the orchestrator level — which is the right place.

8. **Security patterns in scripts**: All five scripts use `set -euo pipefail`, read credentials from `.env` files (not hardcoded), use `echo | sudo tee` instead of `sudo sh -c`, generate random salts via `/dev/urandom`, and include explicit error messages on missing config values. The Phase 4 review fixes (M1, M2, L4) were applied cleanly.

---

## Context Efficiency Analysis

### Per-Phase, Per-Step Averages

| Phase | Step Type | Avg tokens_used | Avg window_percentage | Sample Size | Notes |
|-------|-----------|----------------|-----------------------|-------------|-------|
| 1 | coding (generator) | 17,714 | ~1.8% | 1 | Lightweight bootstrap copy |
| 1 | validation (evaluator) | 14,893 | ~1.5% | 1 | |
| 1 | documentation | 23,553 | ~2.4% | 1 | |
| 2 | coding (generator) | 47,000 | ~4.7% | 3 | pv3-2-3 outlier at ~95k (handoff index records 30k; phase review cites 95k from artifact) |
| 2 | validation (evaluator) | 15,000 | ~1.5% | 3 | Consistent across all 3 tasks |
| 3 | coding (generator) | 31,664 | ~3.2% | 1 | |
| 3 | validation (evaluator) | 15,714 | ~1.6% | 1 | |
| 3 | documentation | 25,322 | ~2.5% | 1 | |
| 4 | coding (generator) | 33,000 | ~3.3% | 1 | |
| 4 | validation (evaluator) | 15,600 | ~1.6% | 1 | |
| 4 | documentation | 18,000 | ~1.8% | 1 | |
| 5 | coding (generator) | 79,000 | ~7.9% | 3 | pv3-5-3 outlier at 113k |
| 5 | validation (evaluator) | 15,000 | ~1.5% | 3 | Remarkably consistent |
| 6 | coding (generator) | 62,595 | ~6.3% | 1 | |
| 6 | validation (evaluator) | 14,991 | ~1.5% | 1 | |
| 6 | documentation | 23,833 | ~2.4% | 1 | |
| 7 | coding (generator) | 48,896 | ~4.9% | 1 | (pv3-7-1 only; pv3-7-2 not recorded) |
| 7 | validation (evaluator) | 14,378 | ~1.4% | 1 | |
| 7 | documentation | 18,000 | ~1.8% | 1 | |

Note: Window percentages are approximated at 1M token window. Documentation steps were not recorded in handoff indexes for Phase 2 and Phase 5 tasks — figures from phase review reports.

**Spec-Wide Step Averages** (baseline for outlier detection):

| Step Type | Avg tokens_used | Avg window_percentage | Total Executions |
|-----------|----------------|-----------------------|------------------|
| coding (generator) | ~47,500 | ~4.8% | 12 |
| validation (evaluator) | ~15,200 | ~1.5% | 12 |
| documentation | ~21,700 | ~2.2% | 6 recorded |

### Cross-Phase Trends

- **Usage trajectory**: Generator step usage increased from Phase 1 (17k) through Phase 5 (79k average) then stabilised at Phase 6 (63k). This reflects task complexity growth — Phase 5 produced 12 skill files, Phase 6 produced 5 diagrams. The increase is proportionate to work volume and does not indicate runaway context growth.
- **Step-type anomalies**: The validation/evaluator step is remarkably consistent at 14k–16k across all 12 executions. This suggests the mechanical checks (type-check + lint for non-runtime tasks) consume a predictable amount of context regardless of task scope.
- **Retry inflation trajectory**: Zero retries across all phases. No evaluator-to-generator loops occurred. This is expected — the evaluator only ran on v2 infrastructure (lightweight mechanical checks), so there were no qualitative review failures to trigger retries.
- **Documentation step consistency**: Phase 3 (25k), Phase 4 (18k), Phase 6 (24k), Phase 7 (18k) — reasonably consistent. The Phase 2 and Phase 5 documentation steps were not recorded in handoff indexes (M2 finding in Phase 5 review).

### Outliers

**pv3-2-3** (Phase 2) — step: `coding`, tokens_used: ~95,000 (spec avg ~47,500; +100% above average)
- Complexity: 2hr (same as other Phase 2 tasks)
- Deviations: Minor (missing `default.md` template)
- Retries: 0
- 75% threshold breach: No (~9.5% at 1M window)
- Previously flagged in phase review: Yes — Phase 2 review noted the high usage was explained by scope (25 files vs 6 for pv3-2-1)
- Root cause addressed: Scope was the primary driver; no template change was recommended

**pv3-5-3** (Phase 5) — step: `coding`, tokens_used: 113,000 (phase avg 79,000; +43% above phase avg; spec avg +138%)
- Complexity: 2hr (same as pv3-5-2)
- Deviations: None recorded
- Retries: 0
- 75% threshold breach: No (~11.3% at 1M window)
- Previously flagged in phase review: Yes — Phase 5 review explained by task scope (9 skills, 23 files)
- Root cause addressed: Scope-driven; no change recommended

No task exceeded 75% of the 1M token context window. The highest single step was pv3-5-3 coding at ~11.3% — well within safe bounds.

### Scout Effectiveness

No scout steps were executed during this spec. All tasks were created under v2 infrastructure which did not include the scout step in their pipeline definitions, and scout steps that were listed in task manifests (pv3-2-1 through pv3-6-1 manifests include `scout: templates/scout/default.md`) were either not included in the actual pipeline execution or were skipped. Without scout execution data, accuracy analysis is not possible.

This is expected for a spec that ran on v2 infrastructure. The first spec executed fully on v3 will provide scout effectiveness data.

### Context-Driven Recommendations

- **M1 (manifest schema)**: Not a context issue directly, but incorrect schema examples could cause `create-tasks` to produce manifests with wrong template paths, leading future review agents to misinterpret template selections.
- **Documentation step consistency**: Recommend recording documentation step in handoff indexes for all tasks (Phase 2 and Phase 5 missed it). This is a template-level guidance issue in the documentation template output format.
- **No 75% threshold breaches**: No task-sizing adjustments needed for create-plan.
- **Validation step consistency**: The evaluator step's remarkable token consistency (14k–16k) suggests the v2-era lightweight validation template is very predictable. The v3 evaluator template may use more tokens when running qualitative review on more complex diffs.

---

## Template Evolution Analysis

### Manifest Summary

| Task | Phase | Base Pipeline | Step Templates | Customisations Count |
|------|-------|--------------|----------------|---------------------|
| pv3-1-1 | 1 | standard-pipeline.yaml | coding: general.md, validation: lightweight.md, documentation: standard.md | 0 |
| pv3-2-1 | 2 | standard-pipeline.yaml | scout: default.md, coding: skill-implementation.md, validation: lightweight.md, documentation: standard.md | 0 |
| pv3-2-2 | 2 | standard-pipeline.yaml | scout: default.md, coding: skill-implementation.md, validation: lightweight.md, documentation: standard.md | 0 |
| pv3-2-3 | 2 | standard-pipeline.yaml | scout: default.md, coding: skill-implementation.md, validation: lightweight.md, documentation: standard.md | 0 |
| pv3-3-1 | 3 | standard-pipeline.yaml | coding: skill-implementation.md, validation: lightweight.md, documentation: standard.md | 0 |
| pv3-4-1 | 4 | standard-pipeline.yaml | scout: default.md, coding: refactor.md, validation: lightweight.md, documentation: standard.md | 0 |
| pv3-5-1 | 5 | standard-pipeline.yaml | scout: default.md, coding: skill-implementation.md, validation: lightweight.md, documentation: standard.md | 0 |
| pv3-5-2 | 5 | standard-pipeline.yaml | scout: default.md, coding: skill-implementation.md, validation: lightweight.md, documentation: standard.md | 0 |
| pv3-5-3 | 5 | standard-pipeline.yaml | scout: default.md, coding: skill-implementation.md, validation: lightweight.md, documentation: standard.md | 0 |
| pv3-6-1 | 6 | standard-pipeline.yaml | scout: default.md, coding: skill-implementation.md, validation: lightweight.md, documentation: standard.md | 0 |

Note: Manifest step names use v2 names (`coding`, `validation`) because the manifests were authored by the v2 `create-tasks` skill. This is expected and consistent with the spec's execution context.

### Cross-Phase Template Usage

**Template: `templates/coding/skill-implementation.md`** (used in 8 tasks across Phases 2, 3, 5, 6)
- Phase 2: pv3-2-1, pv3-2-2, pv3-2-3 — followed structure exactly; no deviations
- Phase 3: pv3-3-1 — followed structure exactly
- Phase 5: pv3-5-1, pv3-5-2, pv3-5-3 — followed structure; Phase 5 review recommended adding a "Path Reference Audit" section (11 stale path refs caught)
- Phase 6: pv3-6-1 — followed structure
- Evolution assessment: **Poorly evolved** — the Phase 5 recommendation for a path reference audit section was noted in the phase review but not applied to the template. This customisation should be incorporated by default.

**Template: `templates/validation/lightweight.md` (v2 — now replaced by `evaluator/prompt.md`)** (used in 10 tasks across all phases)
- All phases: Consistently used, no customisations, no deviations
- Evolution assessment: Correctly **replaced** by `evaluator/prompt.md` in v3. The v2 template was predictably scoped (type-check + lint only for non-runtime tasks). The v3 evaluator adds qualitative review and browser testing, which will likely increase token usage for generator-retry phases.

**Template: `templates/documentation/standard.md`** (used in all 10 tasks)
- All phases: Consistently used, no customisations
- Evolution assessment: **Stable** — no changes needed. The commit format and progress session instructions are clear and were applied correctly across all phases.

**Template: `templates/scout/default.md`** (listed in 9 manifests but never executed)
- No execution data available. Scout was listed in manifests but never ran during this spec.
- Evolution assessment: **Cannot evaluate** — no execution data.

### Customisation Frequency

Zero customisations were recorded across all 10 task manifests. This is notable: every task ran with the exact default composition with no adjustments. This could mean either (a) the composition diagram's criteria are accurate enough that defaults always match requirements, or (b) the `create-tasks` composition dialogue was skipped or shortcuts were taken during this spec's creation. Given this was a praxis infrastructure spec, option (a) is more likely — the tasks were coherent and well-scoped enough that template defaults fit without adjustment.

**Implication**: No customisation frequency signals to act on. The base templates serve their intended scope well.

### Composition Diagram Accuracy

The composition diagram correctly steered:
- Phase 2–6 (template/schema/skill/diagram creation): `coding/skill-implementation.md` — correct, these tasks created praxis infrastructure
- Phase 4 (script migration/refactor): `coding/refactor.md` — correct, old scripts were removed and replaced
- Phase 1 (copy/setup task): `coding/general.md` — acceptable for a bootstrap task

No systematic misselections observed.

### Specific Recommendations

**Recommendation 1** (priority: medium, scope: single-template)
- **Template**: `templates/coding/skill-implementation.md`
- **Change**: Add a "Path Reference Audit" section to the How to Work instructions. This section should instruct the generator agent to: (1) after completing all file writes, run `rg ".claude/" [each-written-file] --no-filename` to collect all path references, (2) verify each collected path resolves to an existing file in the current working directory, (3) flag any that don't resolve.
- **Evidence**: pv3-5-1 had 1 stale path (`.claude/references/` in work-next), pv3-5-2 had 4 stale paths (`.claude/templates/` and `.claude/references/communication-style.md` across 3 skills), pv3-5-3 had 6 stale paths (`.claude/skills/` and `.claude/templates/` across 2 skills). 11 total across 3 Phase 5 tasks. Phase 5 review explicitly recommended this change.
- **Rationale**: Systematic path auditing at the template level catches missed path updates mechanically rather than relying on review to find them.

**Recommendation 2** (priority: medium, scope: single-template)
- **Template**: `references/manifest-schema.md`
- **Change**: Update all three worked examples to use actual live paths: replace `templates/generator/` with `templates/coding/`, replace `templates/evaluator/full-suite.md` / `templates/evaluator/lightweight.md` / `templates/evaluator/full-suite-with-browser.md` with `templates/evaluator/prompt.md` (with a note in each example describing what the evaluator handles internally for that case).
- **Evidence**: All three examples in the schema use paths that do not exist. The actual live templates under `templates/coding/` and `templates/evaluator/prompt.md` are the correct references.
- **Rationale**: Agents reading the manifest schema to understand how to write manifests will form correct path expectations, reducing errors in `create-tasks` composition.

**Recommendation 3** (priority: low, scope: single-template)
- **Template**: `templates/review/full-spec-review.md`
- **Change**: Update step 1 of the Context Loading Procedure from "Read `{{spec_path}}/plan.md`" to "Read `{{spec_path}}/project-plan.md`".
- **Evidence**: `create-plan` generates `project-plan.md`. No spec produces a bare `plan.md`. This review task had to work around the discrepancy by referencing the correct filename directly in its frozen prompt.
- **Rationale**: The full-spec review agent will fail to find the plan file under the wrong name.

**Recommendation 4** (priority: low, scope: single-template)
- **Template**: `templates/documentation/standard.md`
- **Change**: In Step 2's session entry YAML block, replace `timestamp: {ISO timestamp}` with `date: {YYYY-MM-DD}` to match the `progress-index.yaml` template and all existing session entries.
- **Evidence**: All 19 progress sessions in this spec use `date:` (not `timestamp:`). The `templates/progress-index.yaml` example uses `date:`.
- **Rationale**: Prevents documentation agents from generating progress index entries that differ structurally from all existing entries.

---

## Lesson Recommendations

### Suggested Actions

**New lesson proposal: `path-reference-audit`**

The Phase 5 review explicitly proposed this lesson. Three tasks (pv3-5-1, pv3-5-2, pv3-5-3) all exhibited the same pattern: when porting files between directory structures, path references to other files were not systematically updated. The 11 stale path references across Phase 5 all followed the same failure mode — old `.claude/` references left in files moved to `.claude-v3/`. A systematic post-write audit would have caught all 11.

- **id**: `path-reference-audit`
- **weight**: 2 (repeated pattern across 3 tasks in one phase, but not yet validated across specs)
- **category**: platform
- **summary**: "When porting files between directory structures, systematically audit all path references in the ported files — template paths, reference paths, and self-referential skill paths are all susceptible to being missed"

**Weight adjustments**:

- `diagrams-during-planning` (currently weight: 1): Confirmed low weight is appropriate. The one application during this spec (pv3-6-1) correctly identified the lesson as inapplicable. No evidence it prevents problems in this phase type. Keep at 1.
- `refactors-replace` (currently weight: 3): Confirmed weight is appropriate. Applied effectively in pv3-4-1 and pv3-5-1, demonstrably preventing dual-path preservation. Keep at 3.
- `review-fix-all-scope` (currently weight: 5): Confirmed as fundamental. Every phase review in this spec addressed all severity levels including lows.

**No deprecation or merge suggestions**: All 17 lessons have been applied at least once across recorded specs and remain relevant to their stated categories.

---

## Recommendation: APPROVE

The praxis-v3 spec is coherent, complete, and production-ready. All ten acceptance criteria are met. Seven phases executed cleanly, findings were resolved before advancing, and the cutover preserved all accumulated data. The two medium findings (M1: manifest schema example paths, M2: progress index field name drift) are documentation-correctness issues that are unlikely to cause runtime failures for experienced agents but will mislead agents reading the schema cold. They should be fixed in the next working session — both are single-file, sub-5-minute fixes. The three low findings are minor. None require blocking the spec closure.

The infrastructure is ready to run real tasks. The first spec executed on v3 will validate the generator/evaluator feedback loop, process reflections, model assignment, and worktree isolation in practice.

---

```yaml
context_stats:
  tokens_used: 185000
  window_percentage: ~18.5%
```

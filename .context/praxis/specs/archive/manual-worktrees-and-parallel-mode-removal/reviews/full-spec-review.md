# Full-Spec Review: manual-worktrees-and-parallel-mode-removal

## Executive Summary

The five-phase demolition-and-reshape arc is complete and coherent. Parallel mode is excised from praxis (`work-next/SKILL.md` 644→313 lines, `orchestrator-control-flow.md` 289→174 lines, two lessons deleted, lessons-compliance reference swapped, MEMORY.md section removed) and the worktree scripts are re-homed and reshaped under `./scripts/worktrees/` with four user-facing Makefile targets wrapping them. All 13 acceptance criteria are MET in-repo (criteria #3-#6 and #13 are STRUCTURALLY-MET / RUNTIME-PENDING per the spec's own Testing Strategy, where runtime smoke testing is human post-merge responsibility per A2/A3/A6). The deviation-budget overrun in Phase 2 is durably captured both as a project-plan retrospective and as a template-level discipline in `templates/generator/refactor.md`'s "Docker-Layout / Volume-Mount Audit" subsection added in Phase 2's review-fix.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `eslint.config.js` | +1/-1 | PASS |
| `tsconfig.app.json` | +2/-1 | PASS |
| `tsconfig.node.json` | +2/-1 | PASS |
| `Makefile` | +12/-0 | PASS |
| `.frameworks/praxis/routes/work-next/SKILL.md` | 644→313 (-345/+2) | PASS |
| `.frameworks/praxis/diagrams/orchestrator-control-flow.md` | 289→174 (-133/+3) | PASS |
| `.frameworks/praxis/routes/audit/categories/lessons-compliance.md` | -1/+1 | PASS |
| `.context/praxis/lessons/parallel-mode-debt.md` | deleted (-67) | PASS |
| `.context/praxis/lessons/worktree-test-sync.md` | deleted (-17) | PASS |
| `.context/praxis/lessons/index.yaml` | -13/+1 (count 48→46) | PASS |
| `scripts/worktrees/setup.sh` | +61 (new) | PASS |
| `scripts/worktrees/wp-setup.sh` | +173 (new) | PASS |
| `scripts/worktrees/db.sh` | +78 (new) | PASS |
| `scripts/worktrees/nginx.sh` | +136 (new) | PASS |
| `scripts/worktrees/merge.sh` | +40 (new) | PASS |
| `scripts/worktrees/cleanup.sh` | +71 (new) | PASS |
| `scripts/worktrees/create.sh` | +14 (new) | PASS |
| `scripts/worktrees/create-docker.sh` | +38 (new) | PASS |
| `.frameworks/praxis/scripts/worktree-*.sh` (9 files) | -804 (all deleted) | PASS |
| `/home/tom/.claude/.../memory/MEMORY.md` (not git-tracked) | "Parallel Worktree Execution Notes" section removed | PASS |
| `/home/tom/.claude/.../memory/feedback_sequential_only.md` (not git-tracked) | 2 surgical edits (frontmatter + body) | PASS |
| `.context/praxis/templates/generator/refactor.md` | +"Docker-Layout / Volume-Mount Audit" subsection (Phase 2 review-fix) | PASS |
| `.context/praxis/templates/generator/praxis-route-update.md` | +"Cold-Read Pre-Flight" / +"Static Context File Strategy" / +"Cut-List Discipline for Mermaid Diagrams" subsections (Phase 4 review-fix) | PASS |
| `.context/praxis/templates/generator/skill-implementation.md` | +"Static Context File Strategy" / +"Variant: delete-md-then-edit-index" / +"Substring-match classification" subsections (Phase 4 review-fix) | PASS |
| Spec bookkeeping (spec.md, project-plan.md, tasks/index.yaml, progress/, reviews/, task folders, handoffs) | extensive audit-trail | PASS |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `tsc -b --noEmit` exit 0; no output |
| Lint | PASS | `eslint .` exit 0; no output |
| Tests | PASS | 1777/1777 passing across 112 test files (21.53s) |
| Build | PASS | Vite build exit 0; 37 assets produced (3.06s) |

All four validation gates green. No pre-existing failures; no regressions surfaced by any phase.

## What's Good

- **Coherent demolition arc.** Each phase had discrete deliverables, validated against on-disk evidence, with cross-grep sanity gates closing the loop at each phase boundary. The five-phase ordering (lint-leak fix → scripts re-home → Makefile → praxis demolition → MEMORY.md) absorbed independent surfaces in the right sequence (lint-fix-as-confidence-builder; scripts before Make targets that call them; praxis demolition after scripts move because work-next was the parallel-mode caller; MEMORY.md last as cosmetic close-out).
- **Cross-phase pattern propagation worked.** The bare-glob convention (`.claude/parallel-worktrees/**` without leading `./`) established in Phase 1 holds across Phases 2-5; the `wt-` namespace asymmetry (filesystem `<id>`, domain `wt-<id>`) established in Phase 2 was preserved in Phase 3's Makefile help strings and respected in Phase 4's diagram rewrites; the cross-grep pattern established in Phase 4 was applied (in narrower form) in Phase 5's memory-tree sweep.
- **Deviation-budget retrospective discipline.** Phase 2's 5x deviation overrun is explicitly acknowledged in `project-plan.md`'s "Retrospective acknowledgement — Phase 2 overrun" subsection AND durably captured as a template-level discipline in `templates/generator/refactor.md`'s "Docker-Layout / Volume-Mount Audit" subsection (added during Phase 2's review-fix at commit `04a8c104`). The signal is not absorbed silently — it is recorded at the project-plan level and operationalised at the catalogue level, so future docker-touching shell-script refactors inherit the discipline.
- **Not-git-tracked audit-trail discipline.** Phase 5's deliverable lives in the user's auto-memory tree (outside the project repo). The discipline established by Phase 5 (progress session splits Files Changed into in-repo vs not-git-tracked groups; commit message body explicitly states "Memory-tree changes are not git-tracked; this commit covers only the task-folder handoff artefacts and the spec index updates") preserves the audit trail despite the unrecoverability. Independent re-classification of all six detail files by the Phase 5 review evaluator provides the load-bearing safety check.
- **Previous-review remediation discipline.** Every cross-phase finding from Phases 1-5 reviews was either addressed in a review-fix or carried forward to a later phase with explicit acknowledgement. Phase 2's M1 (empty task-level deviations array) was remediated (now contains 5 entries). Phase 3's M1 (A5 row not updated) was remediated (now "Confirmed (Structural)"). Phase 4's M1+M2 (vestigial Sequential framing) was remediated (`exec_mode` subgraph collapsed; six surgical edits applied; current diagram is at 174 lines, below Phase 4 review's reported 183). No previous-review finding fell through the cracks.
- **Boundary discipline held.** Makefile targets call composite scripts only (no praxis-internal references). Scripts have no praxis-specific dependencies (no task-id naming, no `praxis/task-` branch prefix, no registry). Praxis content (`work-next/SKILL.md`, `orchestrator-control-flow.md`) has zero references to `./scripts/worktrees/` or the Makefile targets — manual worktrees are out-of-band of `work-next`. `MEMORY.md` (user-tree, not git-tracked) has zero carry-forward references to the deleted parallel-mode content.
- **Lessons-corpus integrity.** 46 entries; `total_lessons: 46`; entry count matches index; both deleted lesson files absent on disk; lessons-compliance.md:31 references the replacement (`fixture-isolation-for-round-trip-tests`) coherently.

---

## Section 1: Code Findings

Issues found across all phases. Findings are categorized by severity. All severities are equally actionable.

### Critical (C)

None.

### High (H)

None. No cross-phase break, no demolition resurrection, no completeness gap that the in-repo evidence does not satisfy. The wt-discovery worktree (AC#13) is preserved unmodified throughout (verified via `git worktree list`).

### Medium (M)

None at the cross-phase / demolition-arc level. All Medium findings from individual phase reviews were either remediated in a review-fix (Phase 2 M1; Phase 3 M1; Phase 4 M1+M2; Phase 4 L1) or correctly classified as inherited / pre-existing structural concerns out of phase scope (Phase 2 M3 host-vs-container symlink confusion is inherited from the old script and resolves alongside the D2 docker-compose volume-mount fix that is the human's follow-up infrastructure work).

### Low (L)

**L1 — Phase 2 inherited host-vs-container symlink target confusion (wp-setup.sh:107-124).** Surfaced in Phase 2 review as M3; correctly classified as pre-existing inherited behaviour (the symlink target is `${CONTAINER_MAIN_SITE}/vendor` i.e. `/var/www/html/vendor` — a container path used on the host filesystem). Behaviour resolves alongside the D2 docker-compose volume-mount fix. The lesson `host-vs-container-path-discipline` (weight 2, platform) captures this discipline. No additional action required at the spec-closure gate; flagged here as carry-forward documentation context for the human's post-merge infrastructure work.

**L2 — Phase 2's D2/D3/D4 deviations require human post-merge infrastructure work to fully satisfy AC#4.** D2 (docker-compose volume mount narrower than plan), D3 (nginx default.conf missing `include` directive), D4 (free-site Traefik wildcard router gap). Surfaced as deviations in Phase 2 with explicit "out-of-Phase-2 scope" framing; recorded in the spec's deviation array and the project-plan retrospective. AC#4 (`make worktree-docker <id> from=free` end-to-end routable WP site) is STRUCTURALLY-MET (scripts and Makefile targets exist; `--from free` flag is plumbed end-to-end through `create-docker.sh` → `wp-setup.sh`) but RUNTIME-PENDING the prerequisite infrastructure work. This is consistent with the spec's own Testing Strategy framing where runtime smoke testing is the human's post-merge responsibility. Surface as Low rather than Medium because the spec's closure conditions (in-repo evidence; cross-grep clean; structural parity) do not depend on the infrastructure work, and the carry-forward is explicit in three places (deviation array; project-plan retrospective; Phase 2 review's Acceptance-Criteria Partial-Coverage Audit).

### End-to-End Data Flow Analysis

Demolition surface traced across all five phases:

- **Parallel-mode references in `.frameworks/praxis/routes/work-next/SKILL.md`**: produced — Phase 4 (mwpr-4-1) excised contiguous blocks 181-217, 218-288, 289-317, 318-430, 432-445, 447-507 + three surgical edits. Refined surface during Phase 4 review-fix (M1+M2): six additional vestigial-framing edits applied. Live consumption gate: `rg -c 'parallel|worktree|wt-|praxis/task-' SKILL.md` returns 4 (NOT-to-touch shell command literals in Rogue-commit recovery section). **Closed correctly.**
- **Parallel-mode references in `.frameworks/praxis/diagrams/orchestrator-control-flow.md`**: produced — Phase 4 (mwpr-4-1) deleted `parallel_exec` subgraph, `WAS_PARALLEL` decision branch, `classDef parallel` + assignments, parallel-rationale prose; Phase 4 review-fix collapsed `exec_mode` no-op subgraph into `task_selection`, dropped `GO_SEQUENTIAL` orphan, applied four surgical "Sequential" qualifier removals. Live consumption gate: `rg -c 'parallel|worktree|wt-|WAS_PARALLEL' diagram` returns 3 (changelog narrative frontmatter — NOT-to-touch). **Closed correctly.**
- **Worktree script locations**: produced — `.frameworks/praxis/scripts/worktree-*.sh` (9 scripts) deleted in Phase 2. Live consumption gate: `find .frameworks/praxis/scripts/` returns no directory (empty after `git rm` of all tracked files). New consumption surface — `./scripts/worktrees/` (8 scripts) consumed by Phase 3 Makefile targets. **Closed correctly.**
- **Lesson files**: produced — `parallel-mode-debt.md` and `worktree-test-sync.md` deleted in Phase 4 (mwpr-4-2). Live consumption gate: both files absent on disk; cross-grep over `.frameworks/` + `.context/praxis/lessons/` returns 0 live matches (2 substring-match Archive hits on variant suffixes in retained lesson detail files, both documented). **Closed correctly.**
- **`lessons-compliance.md:31` reference**: produced — `parallel-mode-debt` example reference deleted in Phase 4 (mwpr-4-2). Live consumption gate: 0 matches for `parallel-mode-debt` in `lessons-compliance.md`. Replacement `fixture-isolation-for-round-trip-tests` is project-historical and prose-coherent. **Closed correctly.**
- **`MEMORY.md` "Parallel Worktree Execution Notes" section**: produced — Phase 5 (mwpr-5-1) deleted the section entirely. Surgical edit on `feedback_sequential_only.md` removed stale mechanics references while preserving the user-preference core. Live consumption gate: `rg -i 'parallel.worktree|parallel mode' memory/` returns 0 matches. **Closed correctly.**

No cross-phase break. Every demolition surface produced in one phase closed in the matching phase. No script reference survived from Phase 2 into Phase 4's praxis demolition (the diagram-references-old-script-names was explicitly carried forward as deviation D5 from Phase 2 and consumed by Phase 4's mwpr-4-1 rewrite).

### Cross-Phase Consistency

- **Bare-glob convention (`.claude/parallel-worktrees/**` without leading `./`)**: established Phase 1. Held across Phase 2-3 (no new globs added — script paths and Makefile targets use absolute or scripts-relative paths, not globs). **Pass.**
- **`wt-` namespace asymmetry (filesystem `<id>`, domain `wt-<id>`)**: established Phase 2. Held in Phase 3 — Makefile help-string `worktree-docker` describes "Create a worktree with WP site" (no domain prefix in the user-facing description, matching the filesystem-only namespace); the `--from` flag is positional-after-id matching `create-docker.sh`'s parser. Held in Phase 4 — orchestrator diagram now has no parallel-execution detail, so no opportunity for asymmetry violation in diagram rewrites. **Pass.**
- **Cross-grep pattern (`'parallel|worktree|wt-|praxis/task-'`)**: established Phase 4 as the canonical residue-detection pattern. Phase 5's narrower pattern (`'parallel.worktree|parallel mode'`) is intentional — memory-tree scope is user-preference-content not orchestrator-mechanics, so the four-token Phase 4 pattern would over-match in the memory tree (the user's own preferences for sequential execution are forward-meaningful, not stale residue). Phase 5 review's appendix documents the narrower scope justification explicitly. **Pass.**
- **Not-git-tracked audit-trail discipline (Phase 5 commit body explicit; progress session splits in-repo vs not-git-tracked; Memory Files Audit table verbatim in session prose)**: established Phase 5 as the canonical handling for not-git-tracked deliverables. mwpr-final's closure (active.yaml → completed.yaml) is git-tracked, so this discipline does not directly apply; the closure summary may optionally reference Phase 5's audit-trail discipline as part of the spec's history. **Pass.**

### Completeness Check

See Acceptance-Criteria Closure Table appendix below. All 13 acceptance criteria are MET or STRUCTURALLY-MET / RUNTIME-PENDING per the spec's Testing Strategy framing. No criterion was dropped, deferred without acknowledgement, or partially met in a way the appendix does not flag.

### Component Boundary Analysis

Three components touched: `./scripts/worktrees/` (project-level shell tooling), `Makefile` (project-level user interface), `.frameworks/praxis/` (praxis framework infrastructure).

- **Makefile targets call composite scripts only.** Verified — each of the four new targets is a single-line `@bash ./scripts/worktrees/<composite>.sh $(filter-out $@,$(MAKECMDGOALS))` recipe. No praxis-internal references.
- **Scripts have no praxis-specific dependencies.** Verified — `rg -F 'praxis/task-' ./scripts/worktrees/` returns 0 matches; `rg 'praxis' ./scripts/worktrees/` returns 0 matches; no `wt-` prefix on directory or branch (only on nginx server_name as the documented asymmetry).
- **Praxis content has zero references to `./scripts/worktrees/` or Makefile targets.** Verified — `rg -F './scripts/worktrees/' .frameworks/praxis/` returns 0 matches; `rg 'make worktree' .frameworks/praxis/` returns 0 matches.
- **`MEMORY.md` (user-tree, not git-tracked) has zero carry-forward references to deleted parallel-mode content.** Verified via Phase 5's independent cross-grep audit (0 matches in the memory tree).

**Boundary discipline held. No leakage.**

### Previous Review Integration

Phase 1 review (APPROVE-clean): no findings. No remediation required.

Phase 2 review (APPROVE with M1-M4 + L1-L3 process/audit-trail findings):
- M1 (empty task-level `deviations:` array) — **REMEDIATED** in Phase 2 review-fix; `tasks/index.yaml:mwpr-2-1` now contains 5 entries matching session-003.md.
- M2 (commit-message Co-Authored-By substitution) — documented; Phase 2 review-fix template recommendation 4 captured the discipline at the template level.
- M3 (host-vs-container symlink target confusion in wp-setup.sh) — pre-existing inherited; resolves alongside D2 follow-up infrastructure work. Logged as L1 above.
- M4 (5x deviation overrun) — **REMEDIATED** via project-plan.md's "Retrospective acknowledgement — Phase 2 overrun" subsection AND `templates/generator/refactor.md`'s "Docker-Layout / Volume-Mount Audit" subsection (commit `04a8c104`).
- L1-L3 (script-level low-severity items) — documented; out-of-scope-for-phase classifications stand.
- **D2/D3/D4 carry-forward** — explicitly out of Phase 2 scope; flagged for human post-merge infrastructure work. AC#4 stays STRUCTURALLY-MET / RUNTIME-PENDING. Logged as L2 above.

Phase 3 review (REQUEST_CHANGES on M1):
- M1 (A5 row claimed-updated but not actually edited) — **REMEDIATED** in Phase 3 review-fix; `spec.md:59` now shows A5 status `Confirmed (Structural)` with full validation method and outcome cells populated.

Phase 4 review (REQUEST_CHANGES on M1-M2 + R1-R5):
- M1 (six vestigial "Sequential" qualifiers across SKILL.md + diagram) — **REMEDIATED** in Phase 4 review-fix; all six surgical edits applied.
- M2 (`exec_mode` no-op decision subgraph) — **REMEDIATED**; Option (a) chosen, `exec_mode` collapsed into `task_selection` (renamed "Retry Check + Phase Scan"); `GO_SEQUENTIAL` node fully removed; subgraph parity is now 6/6.
- L1 (deviation-tracking convention ambiguity) — **REMEDIATED**; `tasks/index.yaml:meta.deviation_tracking.convention` field added explaining iteration-scope-revision deviations are session-narrative-only.
- R1-R5 (template catalogue) — **APPLIED ALL FIVE**: Cold-Read Pre-Flight, Static Context File Strategy, Variant: delete-md-then-edit-index, Substring-match classification, Cut-List Discipline for Mermaid Diagrams subsections added to `praxis-route-update.md` and `skill-implementation.md`.

Phase 5 review (APPROVE-clean): L1 + R1-R3 documented as low-priority template improvements; not remediated this spec (deferred for future template-maintenance cycle, defensibly so).

**Audit verdict: every previous-review finding above L-severity was either remediated in a review-fix or has explicit carry-forward classification.** No finding fell through the cracks.

### Spec Fidelity

13 acceptance criteria + 9 assumption-validation rows (A1-A9) + 5 alternatives-considered.

- **Acceptance criteria**: see Acceptance-Criteria Closure Table appendix. All MET in-repo (8 MET; 5 STRUCTURALLY-MET / RUNTIME-PENDING).
- **Assumption Validation Log**: A1 Confirmed (Phase 2); A2 Pending (structural OK; runtime smoke-test deferred); A3 Pending (same); A4 Confirmed (Phase 2); A5 Confirmed (Structural) (Phase 3 review-fix remediation); A6 Pending (real-world flow after spec completion); A7 Refined (Phase 4 — scope revision required to satisfy cold-read criterion); A8 Confirmed (spec authoring); A9 Confirmed (Phase 1). All status updates have explicit Validation Method + Outcome cells where applicable.
- **Alternatives considered**: all 5 explicitly rejected in the spec with justification; no silent revival of any rejected alternative in implementation.

**Deviation discipline**: 5 deviations all in Phase 2 (mwpr-2-1); explicitly recorded both at meta-level (`current_count: 5`, `tasks_with_deviations: [mwpr-2-1]`) and at task-level (5 entries in `tasks[].deviations`); convention field clarifies iteration-scope-revision deviations are session-narrative-only. Phase 2 overrun retrospective is captured in project-plan.md.

**Evidence of healthy fidelity discipline**: the 5-deviation overrun is recorded, not absorbed silently. The signal is preserved both at the spec-tracking level (`meta.deviation_tracking`) and the project-plan level (retrospective subsection) and operationalised at the catalogue level (refactor template's docker-layout audit subsection). Three durable surfaces; no quiet normalisation.

### Process Observations

#### Systemic Friction Points

Aggregated from process-reflection files across all phases:

1. **Docker-layout drift since script authoring** (Phase 2). Most significant cross-phase friction signal. Plan's pin-points were authored against a pre-split docker layout (`docker/.env`, `wce_mysql/nginx/php_cli` containers, single nginx config dir); current layout has per-site subdirs and prefixed containers. Resulted in 5 budget-counted deviations from one task (D1-D5). Captured durably in three surfaces (deviation array, project-plan retrospective, refactor template subsection).

2. **Line-number drift across sequential edits** (Phase 4 mwpr-4-1). Six contiguous block deletions in `work-next/SKILL.md` shift line numbers for subsequent edits. Addressed via two disciplines: reverse-order deletion + `handoff-runtime-read` lesson application + sweep-table-in-handoff for evaluator structural verification. Resulted in iteration-1 → iteration-2 cycle when iteration-1's evaluator surfaced two additional vestigial parallel-mode references in NOT-to-touch sections that the scope revision required addressing. **Resolved within task.**

3. **Cold-read criterion vs scope-containment can be irreconcilable until iteration** (Phase 4). The Sections-To-TOUCH discipline correctly preserved Continuation Logic intro framing in iteration-1, but the cold-read criterion required parallel-mode labels in those preserved sections to be removed. Surfaced via Phase 4 review M1+M2; remediated in Phase 4 review-fix; captured at template level as R1 "Cold-Read Pre-Flight" subsection in `praxis-route-update.md`.

4. **Frontmatter vs prose-body scan scope** (Phase 5). Cross-grep gate surfaced a hit in `feedback_sequential_only.md` YAML frontmatter `description` field after body-paragraph edit was applied. Discovery-checklist focused on prose body. Iteration was one extra Edit. Phase 5 review's L1 captured the discipline.

5. **Substring-match on variant lesson IDs** (Phase 4 mwpr-4-2). Cross-grep gate returned 2 substring hits on variant suffixes (`parallel-mode-debt-generator-auto-commit`, `parallel-mode-debt-vitest-globs`) in retained lesson detail files. Required pause to verify as Archive. Phase 4 review-fix R4 captured the discipline at template level.

#### Phase-over-Phase Improvement

Later phases successfully avoided earlier phases' friction in three ways:

- **Phase 3 absorbed Phase 2's docker-layout-drift lesson.** mwpr-3-1's generator was explicitly instructed (per the customisation in the manifest) to re-read `docker/{premium,free}-site/docker-compose.yml` and `nginx/default.conf` before pinning Makefile-target argument shapes. The pre-edit reality re-check confirmed no further drift since Phase 2; the help-string wording landed correct first try; no deviations in Phase 3. The cross-phase lesson application is visible in the manifest customisations.

- **Phase 4's mwpr-4-2 absorbed mwpr-4-1's reverse-order-edit discipline at the intra-file scale.** mwpr-4-2 applied the same reverse-order discipline (highest-line entry-removal first, then lower, then line-1 decrement) within `index.yaml`. Sub-edits matched byte-for-byte on first attempt.

- **Phase 5 absorbed Phase 4's cross-grep sanity gate as a load-bearing acceptance step.** Phase 5's narrower memory-tree pattern (`parallel.worktree|parallel mode`) was carried forward as a final acceptance check in the generator and re-run independently by the evaluator. The gate caught a real omission (frontmatter hit), confirming the pattern is load-bearing not ceremonial.

#### Step-Specific Patterns

- **Generator reflections most often cite tool-friction items** (rg invocation form, untracked-vs-tracked git semantics, anchor drift). Generally addressed at template level rather than as new lessons.
- **Evaluator reflections cite scope-containment and validation-gate edge cases** (handoffs/ folder exemption; JSONC-vs-JSON; git diff against untracked files). Most addressed via evaluator-prompt template improvements proposed in Phase 1 (R2: JSONC) and Phase 3 (process observation: handoffs/ exemption).
- **Documentation reflections cite Assumption Log audit and deviation-tracking discipline.** Phase 2 M1 (task-level deviations skip) and Phase 3 M1 (A5 status not edited) were both documentation-step lifecycle drift; both remediated. Phase 4 L1 (deviation-tracking convention ambiguity) captured as a `convention:` field in `meta.deviation_tracking`.

#### Prompt Improvement Recommendations

Six observations from the cross-phase friction patterns, ordered by priority:

1. **Cold-Read Pre-Flight pattern (Phase 4 R1)** — ALREADY APPLIED. The `templates/generator/praxis-route-update.md` has the subsection. No further action needed.

2. **Docker-Layout / Volume-Mount Audit (Phase 2 review-fix)** — ALREADY APPLIED. The `templates/generator/refactor.md` has the subsection. No further action needed.

3. **Frontmatter-field scan in discovery-checklist (Phase 5 L1)** — defer to next not-git-tracked discovery task; no second observation to confirm pattern yet.

4. **Evaluator handoffs/ folder exemption clarification (Phase 3 process observation)** — single-instance friction; cheap to add as a sentence in `templates/evaluator/prompt.md`'s Phase 4 Check 5 instructions. Recommended as cosmetic improvement, not blocking spec closure.

5. **Documentation-step Co-Authored-By placeholder (Phase 2 M2)** — already proposed in Phase 2 review's Section 3 recommendation 4; same pattern repeats across sessions but is non-load-bearing. Worth applying at template-maintenance cycle.

6. **Task-level deviations-array verification step (Phase 2 review's Section 3 recommendation 3)** — proposed as a mechanical post-update check in `templates/documentation/deviation.md`; not applied yet. Recommended as a future template-maintenance improvement.

---

## Section 2: Lesson Recommendations

Assessment of lesson prescription and application across the full spec, plus specific recommendations for lesson evolution.

### Prescribed vs Applied Analysis

| Task | Prescribed | Applied (per session narrative) | Code Evidence | Verdict |
|------|------------|----------------------------------|---------------|---------|
| mwpr-1-1 | (none) | — | `tasks/index.yaml:lessons: []` | Correct — Phase 1 is too narrow for a lesson |
| mwpr-2-1 | `refactors-replace` | Applied strictly: all 9 old scripts `git rm`-ed, no fallback shims, orphan-reference sweep clean | `find .frameworks/praxis/scripts/` returns no dir; `rg -F` sweep for 9 old script names returns matches only in archive contexts | **Confirmed** |
| mwpr-2-1 | (voluntary) `sweep-table-in-handoff` | Applied with 20-row deletion sweep + 19-row reshape pin-point matrix | Generator handoff (`generator-result-2.md`) carries both tables verbatim | **Confirmed** |
| mwpr-3-1 | (none) | — | `tasks/index.yaml:lessons: []` | Correct — Makefile-edit task too narrow for a lesson; conventions captured in static context file |
| mwpr-4-1 | `handoff-runtime-read` + `sweep-table-in-handoff` | Applied as top-down-with-fresh-Read discipline + 20-row sweep table | Per-cut anchor-match-on-first-attempt disposition rows in handoff; sweep table present | **Confirmed** |
| mwpr-4-2 | `handoff-runtime-read` | Applied at intra-file scale (reverse-order edits within `index.yaml`) + cross-task (re-read of mwpr-4-1's generator-result) | Sub-edits 3a → 3b → 3c kept line-1 anchor stable; documented in generator handoff | **Confirmed** |
| mwpr-5-1 | (none) | — | `tasks/index.yaml:lessons: []` | Correct — Phase 5 surface too narrow; discovery-then-classify pattern emerged organically |

**All prescribed-vs-applied checks pass.** No discrepancy between self-reports and code evidence.

### Suggested Actions

**No new lessons recommended this spec.**

Two candidate new lessons surfaced across the cross-phase friction patterns; both were evaluated and deferred:

1. **`docker-layout-drift-check` (proposed by Phase 2 retrospective; surfaced in this review's appendix below).** Pattern: docker-touching shell-script refactors must re-read docker-compose / nginx / `.env` files at task-execution time before pinning script behaviours, because the layout drifts faster than plan-authoring-time assumptions. **Decision: not needed as a new lesson.** The pattern is already operationalised in two durable surfaces — `templates/generator/refactor.md`'s "Docker-Layout / Volume-Mount Audit" subsection (added in Phase 2 review-fix; applies to refactor-shaped tasks) and existing lessons `docker-exec-container-name-hardcoding-coupling` (weight 2, platform) and `host-vs-container-path-discipline` (weight 2, platform) which cover related sub-disciplines. Adding a new lesson would duplicate. The Phase 2 retrospective signal is preserved in actionable form; no gap to close.

2. **`discovery-then-classify-for-not-git-tracked` (proposed by Phase 5 review's Section 2).** Pattern: when a task's deliverable involves discovery + classification of files in a not-git-tracked tree, enforce three disciplines (read-before-classify; reviewer independent re-classification as unrecoverability backstop; audit trail splits in-repo vs not-git-tracked). **Decision: defer until a second instance materialises.** Single-instance lessons risk being too narrow. The Phase 5 review explicitly recommends "defer authoring until a second instance" — concurring with that recommendation.

**Weight adjustments**: none recommended.

- `refactors-replace` (weight 3, process): repeated successful application in Phase 2. No promotion warranted on this evidence alone; promotion to 4 would require a cross-spec compaction view.
- `handoff-runtime-read` (weight 5, process): already at fundamental weight; both Phase 4 tasks reinforce the discipline at cross-task and intra-file scales. No further promotion.
- `sweep-table-in-handoff` (weight 3, process): repeated successful application in Phase 2 and Phase 4. Four confirmed cross-spec uses (cef-4-4, cef-4-5, cef-5-2, mwpr-2-1, mwpr-4-1). A weight-promotion-to-4 candidate at the next cross-spec compaction, but not as part of this review.

**Deprecations**: none beyond the two already executed in Phase 4 (`parallel-mode-debt.md`, `worktree-test-sync.md`). Do not re-suggest.

**Merges**: none recommended. No lesson overlap surfaced across the spec.

---

## Section 3: Template Catalogue Recommendations

Assessment of task design quality across all phases and recommendations for template catalogue evolution.

### Task Design Assessment

#### Per-Task Analysis

- **mwpr-1-1 (Phase 1, generator/general.md)**: Prompt effectiveness HIGH. Generator produced exactly the three literal edits the task author intended; all three Edit calls succeeded first attempt. Prompt issues: minor evaluator-prompt JSONC vs JSON friction (already remediated as Phase 1 review Recommendation 2). Template usage appropriate. Validations `[type-check, lint]` correct.
- **mwpr-1-review**: Three-section spine + no appendix (phase too narrow). Customisations all within-template flex points.
- **mwpr-2-1 (Phase 2, generator/refactor.md)**: Prompt effectiveness HIGH given the surface complexity (8 scripts new, 9 deleted, 5 dimensions of docker-layout reshape). Generator surfaced 5 deviations exactly as the reality-grounded prompt design anticipated. Iter-1 → iter-2 fixed two evaluator findings (`merge.sh` unguarded `git diff`, `wp-setup.sh` `eval`). Prompt issues: orphan-sweep invocation form (process-reflection-generator pattern 1), docker-compose volume-mount discovery at script-authoring time rather than docker-layout-reality read time (pattern 2). Both issues captured in Phase 2 review's Section 3 recommendations; the docker-layout-volume-mount audit is now durably present in `refactor.md`. Template usage strong fit (three static context files carried ~520 lines of load-bearing context). Validations all four (type-check, lint, test, build) correctly scoped.
- **mwpr-2-review**: Phase 2-specific appendix with 6 subsections (Shell-Script Discipline Audit, Docker-Layout Grounding Audit, Refactor-Completeness Audit, Reshape Pin-Point Parity Audit, Acceptance-Criteria Partial-Coverage Audit, Assumption Validation Log Audit). Three-section spine preserved.
- **mwpr-3-1 (Phase 3, generator/general.md)**: Prompt effectiveness HIGH. Single-shot Edit call with literal-shape match against inlined snippet; all five structural checks passing first try. Prompt issues: evaluator scope-containment ambiguity (handoffs/ folder exemption — process reflection caught it but the prompt could be sharper). Template usage appropriate — `general.md` was correctly chosen over the (then-new) `config-file-edit.md` variant per general's selection guidance for one-off literal-edit shapes. Static context files (predecessor-output + makefile-conventions with verified anchor line numbers) carried load. Validations `[type-check, lint]` correct.
- **mwpr-3-review**: REQUEST_CHANGES (M1 — A5 row not updated); remediated in review-fix. Phase 3 appendix narrower (single A5 audit).
- **mwpr-4-1 (Phase 4, generator/praxis-route-update.md)**: Prompt effectiveness HIGH after iter-1 → iter-2. Iter-1 surfaced cold-read criterion gap (SC6-M1, SC6-M2); iter-2 applied additional surgical edits + scope revision. The iter-1 → iter-2 cycle is healthy iteration discipline. Prompt issues: cold-read pre-flight discipline missing — generator/evaluator addressed only the specific surfaces iter-1 named, not the file-wide pattern. Phase 4 review's M1+M2 finding captured the gap; Phase 4 review-fix added "Cold-Read Pre-Flight" subsection to `praxis-route-update.md` template. Template usage strong fit with two static context files (sections-to-touch + cut-list).
- **mwpr-4-2 (Phase 4, generator/skill-implementation.md)**: Prompt effectiveness HIGH, single-attempt pass with zero deviations. The reverse-order-within-index.yaml discipline operationalised `handoff-runtime-read` at intra-file scale. The `fixture-isolation-for-round-trip-tests` replacement was pre-validated at task-creation time. Cross-grep substring-match classification friction (low-priority, captured as Phase 4 review-fix R4). Template usage strong fit; Phase 4 review-fix added the "Variant: delete-md-then-edit-index" subsection capturing the inverse-direction pattern.
- **mwpr-4-review**: REQUEST_CHANGES (M1+M2 vestigial framing; L1 deviation-tracking convention); all remediated in review-fix. Five template recommendations all applied. Phase 4 appendix shape established as canonical (Excision Completeness Verdict, Cross-Grep Sanity Audit, Diagram Coherence Verification, Lessons Corpus Integrity).
- **mwpr-5-1 (Phase 5, generator/general.md)**: Prompt effectiveness HIGH. Generator produced one MEMORY.md section deletion + per-detail-file classification audit; six files classified, one surgically edited, zero deleted. Borderline-case discipline held. One small frontmatter scan friction (L1 in Phase 5 review). Template usage correct — extending `general.md` for the not-git-tracked surface beat inventing a new template. Three customisation dimensions (NO_GIT_ROLLBACK safety; discovery-then-classify flow; working-directory vs edit-path asymmetry) were within general.md's flex.
- **mwpr-5-review**: APPROVE-clean. Phase 5 appendix shape (Memory-Tree Cleanup Verdict, Detail-File Classification Audit, Spec-Level Acceptance Closure, Not-Git-Tracked Audit Trail Verification) extends the canonical Phase 4 appendix pattern for not-git-tracked deliverables.

#### Cross-Phase Task Design Patterns

**Prompt quality evolution across phases.** Late-phase task-creation handoffs visibly incorporated earlier-phase lessons:

- Phase 3 (mwpr-3-1) explicitly carried a "reality re-check note" against `docker/{premium,free}-site/docker-compose.yml` and `nginx/default.conf` — a direct incorporation of the Phase 2 deviation-overrun lesson before the Phase 2 review-fix landed the same discipline in `refactor.md`. The task author saw the cost in Phase 2 and absorbed it pre-emptively for Phase 3.
- Phase 4 (mwpr-4-1) explicitly cited `handoff-runtime-read` and `sweep-table-in-handoff` as prescribed disciplines; the manifest customisation #2 names the line-number-drift mitigation explicitly. The cost of getting it wrong is named in advance.
- Phase 4 (mwpr-4-2) carried `handoff-runtime-read` at the intra-file scale — a sibling application of its primary cross-task use. The task-creation reasoning recognised the discipline applies at multiple scales.
- Phase 5 (mwpr-5-1) carried a NO_GIT_ROLLBACK safety statement explicitly — anticipating the unrecoverability concern that drove the Phase 5 review's load-bearing safety check (reviewer independent re-classification).

**Task-creation handoff usefulness across phases.** Earlier-phase task-creation handoffs were demonstrably useful for later-phase authoring — most visibly in Phase 3 (re-read of Phase 2's deviations) and Phase 4-2 (re-read of mwpr-4-1's deliverable scope).

**Create-next-task review loop effectiveness.** All 6 implementation tasks passed at the review gate. Phase 3 review caught one Medium (A5 not updated) that the documentation step had drafted but not applied; Phase 4 review caught two Mediums (vestigial framing) the iter-2 evaluator scope had not generalised. Both were remediated in the same review cycle. The review gate is load-bearing — it caught real issues that would otherwise have reached spec closure with structurally-inconsistent audit trails.

**Systemic task design patterns.** Three patterns appear across 3+ tasks and warrant catalogue-level codification:

1. **Two-static-context-file scaffolding for excision tasks.** Appears in mwpr-2-1 (3 files: predecessor-output / docker-layout-reality / script-reshape-map), mwpr-4-1 (2 files: sections-to-touch / cut-list), mwpr-4-2 (2 files: predecessor-output / lesson-deletion-checklist), mwpr-5-1 (2 files: discovery-checklist / memory-section-anchors). **CODIFIED** in Phase 4 review-fix as "Static Context File Strategy" subsection in `praxis-route-update.md` and `skill-implementation.md`.

2. **Sweep-table-in-handoff for excision tasks.** Appears in mwpr-2-1 (20-row deletion sweep + 19-row reshape pin-point matrix), mwpr-4-1 (20-row cut sweep + 2-row supplementary), mwpr-4-2 (sweep with audit-trail Disposition column). Captured at lesson level (`sweep-table-in-handoff` weight 3).

3. **Cross-grep sanity gate as load-bearing acceptance check.** Appears in mwpr-2-1, mwpr-4-1, mwpr-4-2, mwpr-5-1. Caught real omissions (Phase 4 mwpr-4-1's vestigial framing; Phase 5's frontmatter hit). Codified implicitly via prescribed sweep-table lesson; the explicit cross-grep gate discipline is now embedded in `templates/generator/praxis-route-update.md`'s and `templates/generator/skill-implementation.md`'s subsections (Cold-Read Pre-Flight, Substring-match classification).

### Manifest Summary

| Task | Phase | Base Pipeline | Customisations | Template Deviations |
|------|-------|--------------|----------------|---------------------|
| mwpr-1-1 | 1 | standard-pipeline.yaml | 5 (gen × 2 + eval × 2 + doc × 1) | None — config-file-edit variant of general.md |
| mwpr-1-review | 1 | review-pipeline.yaml | 2 (review × 1 + dimension-narrowing × 1) | None — three-section spine; no phase appendix |
| mwpr-2-1 | 2 | standard-pipeline.yaml | 5 (refactor adaptation × 1, static context × 3, evaluator × 1, doc deviation × 1) | None — within refactor.md flex |
| mwpr-2-review | 2 | review-pipeline.yaml | (multiple — Phase 2-specific appendix with 6 subsections) | None — three-section spine + canonical appendix |
| mwpr-3-1 | 3 | standard-pipeline.yaml | 7 (3 gen + 3 eval + 1 doc) | None — Makefile-edit shape within general.md flex |
| mwpr-3-review | 3 | review-pipeline.yaml | 7 (preserved spine; layered Phase-3 focus areas; smoke-test-out-of-scope explicit) | None — three-section spine + appendix |
| mwpr-4-1 | 4 | standard-pipeline.yaml | 9 (paired-file targeted edit; reverse-order discipline; sweep-table; 2 static context files; Phase Po skip; evaluator surgical-diff; verification commands; deviation doc; line-shift-aware deviation section) | None — praxis-route-update.md template fit |
| mwpr-4-2 | 4 | standard-pipeline.yaml | 9 (delete-md-then-edit-index variant; reverse-order intra-file; 2 static context files; pre-validation of replacement; cross-grep gate; standard doc; evaluator structural confirmations; cross-grep re-verification; narrow-surface rationale) | None — skill-implementation.md template fit |
| mwpr-4-review | 4 | review-pipeline.yaml | (multiple — Phase 4-specific appendix shape) | None — three-section spine + canonical appendix |
| mwpr-5-1 | 5 | standard-pipeline.yaml | 11 (NO_GIT_ROLLBACK safety; discovery-then-classify; wd-vs-edit-path asymmetry; 2 static context files; cross-grep gate; documentation NO-COMMIT-GIT-TRACKED warning; multiple evaluator dimensions; etc.) | None — within general.md flex |
| mwpr-5-review | 5 | review-pipeline.yaml | (multiple — Phase 5-specific appendix shape, derived from Phase 4) | None — three-section spine + canonical appendix |

### Cross-Phase Template Usage

**Template: `generator/general.md` (used in mwpr-1-1, mwpr-3-1, mwpr-5-1 — three tasks, three phases)**

- Phase 1: mwpr-1-1 — config-file edit (eslint + two tsconfigs); inlined-literal-edits pattern; followed structure cleanly.
- Phase 3: mwpr-3-1 — Makefile edit; inlined-literal-edits pattern + static context files for conventions; followed structure cleanly. Pre-edit reality re-check (docker layout) added as cheap insurance.
- Phase 5: mwpr-5-1 — markdown edit in not-git-tracked memory tree; NO_GIT_ROLLBACK safety + discovery-then-classify flow + working-directory vs edit-path asymmetry. Followed structure cleanly.

**Customisation consistency**: all three uses extend `general.md` with task-shape-specific additions (literal-edit-inlining; static context files for surrounding conventions; pre-edit reality re-check for docker-touching work). The customisations are within the template's intended flex points — no template deviation. **Evolution assessment: well-fitted.** Phase 1 review proposed a `config-file-edit.md` variant; the variant was created (verified via `ls .context/praxis/templates/generator/config-file-edit.md` exists). Future config-file-edit tasks should select that variant.

**Template: `evaluator/prompt-markdown-only.md` (used in mwpr-4-1, mwpr-4-2, mwpr-5-1 — three tasks, two phases)**

- Phase 4 (mwpr-4-1): markdown surgery on SKILL.md + diagram; Phase Po skipped per project-bound rationale; Phase A acceptance-criteria verification active.
- Phase 4 (mwpr-4-2): markdown deletions + index edits; Phase Po skipped; Phase A not triggered.
- Phase 5 (mwpr-5-1): markdown deletion in memory tree (NOT git-tracked); Phase Po skipped (project-bound by definition); Phase A not triggered; cross-grep gate re-run independently.

**Customisation consistency**: appendix surfaces (Phase Po skip rationale, cross-grep gates) are consistent across all three uses. **Evolution assessment: well-fitted.** No template-level changes warranted.

**Template: `documentation/review.md` (used in all five phase-review tasks)**

Cross-phase reuse: all five review tasks document the phase outcome in a consistent way (review report writing, `next_task` recomputation, audit-notes for findings). Phase 2 (M1), Phase 3 (M1), Phase 4 (M1+M2), Phase 5 (all clean) all completed documentation cleanly. The `next_task` recomputation discipline is consistent (always advances to the next pending task or to `mwpr-review-full` after the final phase review).

**Evolution assessment: well-fitted.** Phase 5 review's R2 proposed an optional addendum for not-git-tracked deliverables — recommended as low-priority improvement at next template-maintenance cycle; single-instance evidence so far.

**Template: `review/phase-review.md` (used in all five phase-review tasks)**

Cross-phase reuse: three-section spine is preserved verbatim across all five reviews (Code Findings / Lesson Recommendations / Template Catalogue Recommendations). Phase-specific content is correctly routed to appendices after Section 3 (Phase 2: 6 subsections; Phase 3: 1 audit subsection; Phase 4: 4 appendix surfaces; Phase 5: 4 appendix surfaces). Phase 1 review has no appendix (narrow surface; documented in customisation).

**Appendix layering convention consistency**: 4/5 reviews layer phase-specific surfaces AFTER Section 3 and BEFORE the Recommendation per the canonical pattern. Phase 1 omits the appendix entirely (defensible — single 3-line edit, no phase-specific surface).

**Evolution assessment: well-fitted.** Phase 5 review's R3 proposed capturing the Phase 5 worked example as canonical guidance in the template's "Phase-Specific Adaptation" section — low-priority improvement for next template-maintenance cycle.

### Customisation Frequency

| Customisation | Occurrences | Tasks | Recommendation |
|--------------|-------------|-------|----------------|
| Pre-edit reality re-check (read docker layout / verify anchors before editing) | 3 | mwpr-2-1, mwpr-3-1, mwpr-4-1 | **ALREADY APPLIED** as `templates/generator/refactor.md` "Docker-Layout / Volume-Mount Audit" + `praxis-route-update.md` "Cold-Read Pre-Flight" |
| Two static context files (scope discipline + verbatim anchors) | 5 | mwpr-2-1 (3 files), mwpr-4-1 (2), mwpr-4-2 (2), mwpr-5-1 (2) | **ALREADY APPLIED** as "Static Context File Strategy" in `praxis-route-update.md` and `skill-implementation.md` |
| Sweep-table-in-handoff (deletion sweep + reshape pin-point matrix) | 2 | mwpr-2-1, mwpr-4-1 | **CAPTURED** at lesson level (`sweep-table-in-handoff` weight 3) |
| Cross-grep sanity gate as final acceptance check | 4 | mwpr-2-1, mwpr-4-1, mwpr-4-2, mwpr-5-1 | **CAPTURED** implicitly via the sweep-table lesson + explicit subsections in `praxis-route-update.md` / `skill-implementation.md` |
| Phase-specific appendix after Section 3 (review template) | 4 | mwpr-2-review, mwpr-3-review, mwpr-4-review, mwpr-5-review | **CANONICAL pattern**; Phase 5 review R3 proposed codifying in `phase-review.md` |
| Validations array `[]` for markdown / not-git-tracked deliverables | 4 | mwpr-4-1, mwpr-4-2, mwpr-5-1, plus review tasks | **CONSISTENT** with `evaluator/prompt-markdown-only.md` |

### Composition Diagram Accuracy

Template selections held across all 11 tasks. Generator templates: `general.md` (3×), `refactor.md` (1×), `praxis-route-update.md` (1×), `skill-implementation.md` (1×); review template: `phase-review.md` (5×). All selections match the task shape — no systematic mis-selection. Phase 1 review (Recommendation 3) proposed adding selection-guidance notes to `general.md` for config-file-edit cases; the `config-file-edit.md` variant subsequently created provides the dedicated route for future tasks.

### Specific Recommendations

**No new template catalogue recommendations from this full-spec review.**

The spec's friction patterns are all already captured in catalogue surfaces (5 template subsections added across `refactor.md`, `praxis-route-update.md`, `skill-implementation.md` over the spec's review-fixes), and the cross-phase signal does not surface a new pattern beyond what previous-review recommendations already covered. The four low-priority template improvements deferred from earlier reviews (Phase 1 R2 evaluator-prompt JSONC wording; Phase 2 R4 documentation Co-Authored-By placeholder; Phase 2 R3 documentation deviation-array verification step; Phase 3 evaluator handoffs/ folder exemption; Phase 5 R1/R2/R3) all stand as recommended for the next template-maintenance cycle but are NOT spec-closure blockers.

---

## Phase 999-Specific Analyses

### Cross-Grep Residue Verification

Re-ran the cross-grep sanity gate independently across the demolition's intended surface:

```
$ rg -i 'parallel.worktree|parallel mode' .frameworks/ .context/praxis/lessons/ /home/tom/.claude/projects/-data-projects-wp-component-editor/memory/ 2>&1 | rg -v '\.context/praxis/specs/'
```

**Results** (matches outside the audit-trail):

| File | Lines | Classification |
|------|-------|---------------|
| `.frameworks/praxis/diagrams/orchestrator-control-flow.md` | 2 hits | **Archive** — changelog frontmatter narrative (lines 11, 17). Phase 4 review explicitly classified these as Archive (changelog narrative is NOT-to-touch) |
| `.context/praxis/lessons/agent-git-discipline.md` | 4 hits | **Archive** — historical-narrative substring matches in retained lesson's origin-story / "Status" sections. Phase 4 + Phase 5 reviews explicitly classified these as Archive |
| `.frameworks/README.md` | 1 hit | **Archive** — references `.claude/parallel-worktrees` as the directory housing wt-discovery. AC#13 expressly preserves this directory. README parenthetical is structurally correct |

**Zero Live hits.** All matches are documented Archive (pre-approved historical narrative). **Pass.**

Re-ran the broader Phase 4 cross-grep pattern:

```
$ rg -c 'parallel|worktree|wt-|praxis/task-' .frameworks/praxis/routes/work-next/SKILL.md
4

$ rg -c 'parallel|worktree|wt-|WAS_PARALLEL' .frameworks/praxis/diagrams/orchestrator-control-flow.md
3
```

**Results match Phase 4 review's expected NOT-to-touch caveats:** 4 hits in SKILL.md (`<main-worktree-path>` literals in `## Task Completion → ### 2. Rogue-commit recovery check`), 3 hits in diagram (changelog frontmatter). The Phase 4 review-fix did not introduce regressions. **Pass.**

### Acceptance-Criteria Closure Table

| # | Criterion (paraphrased) | Status | Verifying Evidence | Location |
|---|--------------------------|--------|--------------------|----------|
| 1 | `npm run lint` passes with no `.claude/parallel-worktrees/` output | MET | `npm run lint` exit 0; output empty | Phase 1 commit; this review's validation results |
| 2 | `npm run type-check` passes with explicit `exclude` in both tsconfigs | MET | `npm run type-check` exit 0; tsconfig.app.json + tsconfig.node.json `exclude` keys present | Phase 1 commit; this review's validation results |
| 3 | `make worktree <id>` creates working lightweight worktree | STRUCTURALLY-MET / RUNTIME-PENDING | `Makefile` target present; `./scripts/worktrees/create.sh` present + executable; structural verification via Phase 3 evaluator + smoke test deferred to human post-merge per A2 | Phase 2/3 commits |
| 4 | `make worktree-docker <id>` creates worktree + live WP site reachable via Traefik wildcard | STRUCTURALLY-MET / RUNTIME-PENDING | Scripts present; Makefile target present; D2/D3/D4 follow-up infrastructure required for end-to-end runtime; deferred per A2/A3 | Phase 2/3 commits; Phase 2 deviations |
| 5 | `make worktree-merge <id>` rebases-and-fast-forwards | STRUCTURALLY-MET / RUNTIME-PENDING | `merge.sh` present with rebase-and-fast-forward logic + conflict abort + iter-2 guard fix; deferred per A6 | Phase 2 commit |
| 6 | `make worktree-cleanup <id>` refuses on uncommitted changes; otherwise removes idempotently | STRUCTURALLY-MET / RUNTIME-PENDING | `cleanup.sh` present with safety flip (`git status --porcelain` pre-check + `exit 1` on non-empty); idempotent sub-step sequence; deferred per A3 | Phase 2 commit |
| 7 | Worktree creation errors on collision | STRUCTURALLY-MET | `setup.sh:24-32` two-branch error-on-collision logic with no `--force`; verified in Phase 2 review's Reshape Pin-Point Parity Audit | Phase 2 commit |
| 8 | `work-next/SKILL.md` is ~330 lines, zero parallel-mode references | MET | 313 lines (within target ±50); cross-grep returns 4 hits all in NOT-to-touch shell command literals | Phase 4 commit + Phase 4 review-fix; this review's verification |
| 9 | `orchestrator-control-flow.md` shows only sequential flow | MET | 174 lines; `parallel_exec` subgraph + `WAS_PARALLEL` + parallel styling + `exec_mode` no-op decision subgraph all removed; subgraph parity 6/6 | Phase 4 commit + Phase 4 review-fix; this review's verification |
| 10 | `parallel-mode-debt.md` + `worktree-test-sync.md` deleted; `total_lessons` is 46 | MET | both files absent on disk; index shows `total_lessons: 46`; `rg -c '^  - id:' index.yaml` returns 46 | Phase 4 commit; this review's verification |
| 11 | `lessons-compliance.md:31` no longer references `parallel-mode-debt` | MET | replaced with `fixture-isolation-for-round-trip-tests`; prose-coherent in "Project-historical" category framing | Phase 4 commit |
| 12 | `MEMORY.md` "Parallel Worktree Execution Notes" section removed | MET | section absent; cross-grep over memory tree returns 0 matches | Phase 5 commit; Phase 5 review |
| 13 | `wt-discovery` worktree continues to function unmodified | STRUCTURALLY-MET / RUNTIME-PENDING | `git worktree list` shows wt-discovery at b7038e85 unchanged throughout spec; live function deferred to manual post-merge | throughout the spec |

**Summary**: 8 MET + 5 STRUCTURALLY-MET / RUNTIME-PENDING. No NOT-MET criteria. The 5 RUNTIME-PENDING criteria align with the spec's Testing Strategy framing where runtime smoke testing is human post-merge responsibility per A2 / A3 / A6 (also in Pending state in the Assumption Validation Log). The closure is consistent with the spec's own conventions — STRUCTURALLY-MET / RUNTIME-PENDING is not a gap to flag; it is the spec's intended closure shape.

### Deviation-Budget Retrospective

The spec's `meta.deviation_tracking` records `current_count: 5`, `tasks_with_deviations: [mwpr-2-1]`, against `expected_per_10_tasks: 3`. With 11 implementation+review tasks completed (excluding phase 999), proportional expected count is ~3.3; actual is 5. Overrun is 1.5x, concentrated entirely in Phase 2.

**Signal capture status:**

- **Project-plan retrospective**: present (`project-plan.md` "Retrospective acknowledgement — Phase 2 overrun" subsection of "Deviation Budget"). Names root cause (docker-layout drift since scripts authored) and recommends Phase 3 mitigation (re-read docker-compose files before pinning Makefile-target argument shapes). **Captured.**

- **Lesson catalogue**: no dedicated `docker-layout-drift-check` lesson exists. However, two related lessons cover sub-disciplines: `docker-exec-container-name-hardcoding-coupling` (weight 2, platform) and `host-vs-container-path-discipline` (weight 2, platform). The retrospective's root cause maps to these existing patterns; a new lesson would be substantially overlapping. **Captured indirectly via existing lessons; no gap.**

- **Template catalogue**: `templates/generator/refactor.md` has the "Docker-Layout / Volume-Mount Audit (Shell-Script Refactors Touching Container Interactions)" subsection (added in commit `04a8c104` during Phase 2 review-fix). This subsection operationalises the retrospective at the template level — any future refactor task that uses `refactor.md` as its base will inherit the pre-edit docker-layout audit discipline. **Captured.**

- **Iteration-scope-revision discipline**: Phase 4 review-fix added a `convention:` field under `meta.deviation_tracking` (commit during mwpr-4-review-fix) clarifying that only plan-level deviations surviving into the final task state count toward running counters. **Captured.**

**Three durable surfaces preserve the Phase 2 deviation-budget signal in actionable form.** No new recommendations needed. The retrospective is closed at the project-plan + catalogue layers; future docker-touching shell-script refactors will inherit the discipline via the `refactor.md` template subsection.

### Not-Git-Tracked Audit Trail Continuity

Phase 5's deliverable lives in the user's auto-memory tree, outside the project repo. Verified the discipline carries through to mwpr-final's expectations:

1. **Phase 5 commit body**: `6065cd33` commit body reads:
   > Memory-tree changes are not git-tracked; this commit covers only the task-folder handoff artefacts and the spec index updates.

   **Present.** Explicit not-git-tracked language is in the commit body.

2. **Phase 5 review's "Not-Git-Tracked Audit Trail Verification" appendix**: verified four audit-trail elements (Files Changed split, Memory Files Audit verbatim, in-repo git diff scope confined to handoffs/index/session, commit message body statement). Appendix is present in `reviews/phase-5-review.md`. **Captured.**

3. **mwpr-final closure (active.yaml → completed.yaml)**: git-tracked, so the not-git-tracked discipline does not directly apply. However, recommending mwpr-final's documentation **MAY** optionally reference Phase 5's audit-trail discipline as part of the spec's closure summary (as Low priority — see L2 below).

**Discipline is intact.** No Medium finding; no remediation required.

**Low priority observation**: mwpr-final's closure summary may benefit from a brief note that "Phase 5's deliverable spanned the not-git-tracked memory tree; the audit-trail discipline (Files Changed split, Memory Files Audit verbatim, commit body explicit) is preserved in session-010.md and the Phase 5 review appendix." This is purely cosmetic; the audit trail exists already and is discoverable. Flag as Low priority recommendation for mwpr-final's task author, not a blocker.

---

## Recommendation: APPROVE

The demolition arc is complete and coherent. All 13 acceptance criteria are MET in-repo:
- Criteria #1, #2, #7, #8, #9, #10, #11, #12: fully MET with in-repo evidence and clean cross-grep verification.
- Criteria #3, #4, #5, #6, #13: STRUCTURALLY-MET / RUNTIME-PENDING per the spec's own Testing Strategy convention (runtime smoke testing is human post-merge responsibility per A2 / A3 / A6).

The five-phase arc closes cleanly: parallel mode is undetectable in `work-next/SKILL.md` and `orchestrator-control-flow.md` (Phase 4 review-fix successfully addressed M1+M2 vestigial framing; current state is 313 + 174 lines, well below original 644 + 289); the worktree scripts are re-homed and reshaped without praxis-specific dependencies; the Makefile targets wrap the composites cleanly; the lessons corpus is at 46 entries with internal consistency; MEMORY.md has zero parallel-mode residue (independent cross-grep over the memory tree returns 0 hits).

Every previous-review finding above L-severity was either remediated in a review-fix (Phase 2 M1, Phase 3 M1, Phase 4 M1+M2+L1) or correctly classified as inherited / out-of-phase scope with explicit carry-forward (Phase 2 M3 host-vs-container symlinks; Phase 2 D2/D3/D4 deviations as L1+L2 in this review). The deviation-budget retrospective is captured durably in three surfaces (deviation array, project-plan retrospective, refactor template subsection). The lessons corpus is consistent at 46.

The four validation gates all pass (type-check, lint, 1777/1777 tests, build). Cross-phase consistency is held (bare-glob convention, `wt-` namespace asymmetry, cross-grep pattern). Component boundaries are clean. No new lesson recommendations; no new template recommendations from the full-spec view (the catalogue-level captures from earlier review-fixes are durable and the cross-phase friction patterns are now operationalised).

The spec is ready to close via `mwpr-final` (active.yaml → completed.yaml). The four low-priority template improvements deferred to future template-maintenance cycles are not spec-closure blockers. The two structural-but-runtime-pending acceptance criteria (#4 in particular, due to D2/D3/D4 infrastructure follow-up) are explicit human post-merge responsibilities per the spec's own framing.

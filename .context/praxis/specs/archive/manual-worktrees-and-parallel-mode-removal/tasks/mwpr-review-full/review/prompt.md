# Review Prompt — mwpr-review-full (Full-Spec Review)

You are conducting a **holistic full-spec review** of the `manual-worktrees-and-parallel-mode-removal` spec — its complete five-phase implementation arc, end-to-end. Adapted from `templates/review/full-spec-review.md`.

## The Three-Section Spine — Non-Negotiable

The review report must have **three equally prominent sections, in this order**, followed by a Phase 999-Specific Analyses appendix and a final decision:

1. **Section 1 — Code Findings** (severity-categorised: Critical / High / Medium / Low)
2. **Section 2 — Lesson Recommendations** (new lessons, weight adjustments, deprecations — or "no new lessons recommended" with rationale)
3. **Section 3 — Template Catalogue Recommendations** (template additions, modifications, or selection-guidance updates)

These three sections are the spine. They are not ornamental, they are not optional, and they must not be subordinated to one another. The output-format scaffold below preserves the spine verbatim and layers Phase 999-specific verifications as appendices AFTER Section 3 and BEFORE the Recommendation.

## Spec Context

The `manual-worktrees-and-parallel-mode-removal` spec is a five-phase demolition + reshape arc:

- **Phase 1** (mwpr-1-1): Lint-leak fix — added `.claude/parallel-worktrees/**` to ESLint `globalIgnores()` and explicit `exclude` to both tsconfig files.
- **Phase 2** (mwpr-2-1): Worktree scripts re-home and reshape — moved 6 scripts from `.frameworks/praxis/scripts/` to `./scripts/worktrees/`, deleted 3, added 2 composites. Five plan-level deviations recorded (D1–D5) — already acknowledged in `project-plan.md` as a retrospective overrun.
- **Phase 3** (mwpr-3-1): Makefile targets — added 4 user-facing `make` recipes wrapping the composite scripts.
- **Phase 4** (mwpr-4-1, mwpr-4-2): Praxis parallel-mode demolition — excised parallel mode from `work-next/SKILL.md` (644 → 313 lines) and `orchestrator-control-flow.md` (289 → 183 lines); deleted two parallel-mode-specific lessons; updated lessons-compliance.md example reference. Phase 4 review surfaced vestigial-framing Mediums (M1–M3) which the review-fix addressed.
- **Phase 5** (mwpr-5-1): MEMORY.md cleanup — removed the "Parallel Worktree Execution Notes" section from the user's auto-memory tree (NOT git-tracked).

After this review passes, the only remaining task is `mwpr-final` — moving the spec from `active.yaml` to `completed.yaml`.

## Context Loading Procedure

Load context in this order:

1. **Spec and plan**: Read `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/spec.md` (the original specification, including the Acceptance Criteria list and the Assumption Validation Log) and `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/project-plan.md` (the implementation plan, including the deviation-budget retrospective at the end of the "Deviation Budget" section).

2. **Task index**: Read `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/index.yaml`. All implementation and review tasks for phases 1–5 should be `status: passed`. The phase-999 tasks (`mwpr-review-full`, `mwpr-final`) are pending. Note `meta.deviation_tracking` — `current_count: 5`, `tasks_with_deviations: [mwpr-2-1]`.

3. **Task-creation handoffs**: For every task across all five phases, read `tasks/{task-id}/handoffs/task-creation-result.md`. These document the task author's reasoning at each phase — template selections, prompt-design choices, concerns. Use them to assess cross-phase evolution in task design quality (full-spec dimension that single-phase reviews cannot see).

4. **All progress sessions**: Read `progress/index.yaml`. Then read every session `.md` file in full — every decision, deviation, retry, and reflection across all five phases.

5. **Previous phase review reports**: Glob `reviews/phase-*-review.md` and `reviews/phase-*-re-review.md`. Read all five phase review reports (phase-1 through phase-5) to understand what was already caught and addressed.

6. **All changed files**: Run `git log --oneline -50` and `git log --oneline --grep '^\[mwpr'` to identify the full range of commits for this spec, then `git diff <first-spec-commit>~1..HEAD --name-only` to get the complete list of changed files. Read each changed file in its current state.

7. **Lessons**: Read `.context/praxis/lessons/index.yaml` for lesson summaries. After the Phase 4 demolition, `total_lessons: 46`; confirm the entry count matches. Read the deleted lessons' fates from the Phase 4 review (`parallel-mode-debt.md` and `worktree-test-sync.md` — both deleted).

8. **Config**: Read `.context/praxis/config/commands.json` for validation commands.

9. **Process reflections**: For each task, read `tasks/{task-id}/handoffs/process-reflection-{generator,evaluator,documentation}.md` if present. Aggregate friction patterns across the full arc — see Process Observations dimension below.

10. **Manifests**: For every task, read `tasks/{task-id}/manifest.yaml`. Build the cross-phase template-usage picture for the Template Evolution Analysis dimension below.

## How to Work

### Holistic Analysis Dimensions

Apply all nine dimensions from `templates/review/full-spec-review.md`:

#### 1. End-to-End Data Flow

Trace the spec's primary "data flow" — which is, here, the **demolition surface**: parallel-mode references in source/markdown, worktree script locations, lesson files, MEMORY.md sections. For every reference produced or removed in one phase, verify it consumed/closed correctly in the right phase. Surface any cross-phase break (e.g., a script reference in Phase 4's praxis demolition that survived from Phase 2's script reshape).

#### 2. Cross-Phase Consistency

Check that conventions established in early phases survive in later ones. Specifically:

- The bare-glob convention (`.claude/parallel-worktrees/**` without leading `./`) established in Phase 1 should hold in any glob added by Phase 2/3.
- The `wt-` namespace asymmetry decision (filesystem `<id>`, domain `wt-<id>`) established in Phase 2 should hold in Phase 3's Makefile target descriptions and Phase 4's diagram rewrites.
- The cross-grep pattern (`'parallel|worktree|wt-|praxis/task-'`) established in Phase 4 should be the canonical pattern for any later residue checks; Phase 5's narrower grep (`'parallel.worktree|parallel mode'`) is intentional (memory-tree scope) — verify the framing is justified.
- The not-git-tracked audit-trail discipline established in Phase 5 should be visible in any cross-spec follow-up suggestions.

#### 3. Completeness

Compare the spec's `Acceptance Criteria` (13 items) against what was built. The Acceptance-Criteria Closure Table appendix below makes this explicit; this dimension surfaces any criterion that was dropped, deferred without acknowledgment, or partially met in a way the appendix should flag.

#### 4. Component Boundary Analysis

Three components touched: `./scripts/worktrees/` (project-level shell tooling), `Makefile` (project-level user interface), `.frameworks/praxis/` (praxis framework infrastructure). Verify clean handoffs:

- Makefile targets call composite scripts only (no praxis-internal references).
- Scripts have no praxis-specific dependencies (no task-id naming, no `praxis/task-` branch prefix, no registry).
- Praxis content (`work-next/SKILL.md`, `orchestrator-control-flow.md`) has zero references to `./scripts/worktrees/` or the Makefile targets — manual worktrees are out-of-band of `work-next`.
- `MEMORY.md` (user-tree, not git-tracked) has no carry-forward references to the deleted parallel-mode content.

Flag any boundary violation.

#### 5. Previous Review Integration

Read all five phase review reports. For any finding marked "address later", "non-blocking", or deferred to a successor phase, verify whether it was actually addressed. Specifically:

- Phase 2 deviations D2 (docker-compose volume-mount narrower than plan), D3 (nginx default.conf missing include directive), D4 (Traefik routing scope — free-site router gap) were flagged for human follow-up as out-of-Phase-2 scope. Confirm whether they have been addressed in Phase 3 or beyond, or whether they remain open and should be carried forward into a follow-up spec.
- Phase 4 review's Mediums M1–M3 (vestigial Sequential framing) were addressed in the Phase 4 review-fix. Verify the fix landed and didn't introduce regressions.

Flag anything that fell through the cracks.

#### 6. Spec Fidelity

Compare the original `spec.md` against the implementation. The spec lists 13 acceptance criteria, 9 assumption-validation rows (A1–A9), and 5 alternatives-considered. Note deviations — distinguishing intentional deviations recorded in progress sessions or the project-plan retrospective from silent drift. Phase 2's 5-deviation overrun is explicitly acknowledged in `project-plan.md`'s retrospective; surface that as evidence of healthy fidelity discipline (the overrun is recorded, not absorbed silently).

#### 7. Process Observations

Read all `process-reflection-*.md` files across all phases' tasks. Aggregate:

1. **Systemic friction points** — issues that appeared across multiple phases. Likely candidates: docker-layout drift surfacing in Phase 2; line-number drift in Phase 4; classification ambiguity in Phase 5.
2. **Phase-over-phase improvement** — did later phases avoid earlier phases' friction (e.g., did Phase 4 use the Phase 2 sweep-table-in-handoff lesson application effectively)?
3. **Step-specific patterns** — generator vs evaluator vs documentation reflection content; any prompt-design implications.
4. **Prompt improvement recommendations** — specific changes to templates or skill files, citing evidence from multiple phases.

#### 8. Task Design Assessment

Compare each task's `task-creation-result.md` (author intent) against the actual execution outcome (generator-result, evaluator-result, documentation-result, progress sessions). For each task:

1. **Prompt effectiveness** — did the generator produce what the task author intended?
2. **Prompt issues** — were generator struggles traceable to ambiguous, missing, or conflicting instructions?
3. **Template catalogue usage** — did the template selection match the task shape?
4. **Validations accuracy** — was the validations array correct and complete?

After per-task assessment, perform cross-phase analysis:

- **Prompt quality evolution** — early-phase task-creation handoffs vs late-phase ones; evidence of authors incorporating earlier-phase lessons.
- **Task-creation handoff usefulness** — were earlier-phase task-creation handoffs useful context for later-phase authoring?
- **Create-next-task review loop effectiveness** — did the review gate catch issues that would otherwise have reached execution?
- **Systemic task design patterns** — patterns suggesting catalogue-level changes.

Cross-phase findings inform Section 3 (Template Catalogue Recommendations).

#### 9. Template Evolution Analysis

Load all manifests across all six implementation tasks plus four review tasks. Build the cross-phase template-usage picture. For every template used in 2+ tasks across the spec:

- Did later tasks follow the template more closely than earlier ones (learning effect), or did deviation increase (template mismatch)?
- Did customisations applied in early phases recur in later phases? Repeated customisations are signals the template should be updated.

Specifically inspect:

- `generator/general.md` — used in mwpr-1-1, mwpr-3-1, mwpr-5-1. Three small/mechanical config-or-Makefile or markdown edits across three phases. Were the customisations consistent? If yes, signal the template is well-fitted. If divergent, signal a sub-variant may be warranted.
- `evaluator/prompt-markdown-only.md` — used by Phase 4 (both tasks) and Phase 5. Cross-phase reuse of the markdown-only variant. Were the appendix surfaces or Phase Po skip rationales consistent?
- `documentation/review.md` — used by all five phase-review tasks. Cross-phase reuse of the review documentation template; flag any divergence in `next_task` recomputation discipline or audit-notes discipline.
- `review/phase-review.md` — used by all five phase reviews. Cross-phase reuse of the phase-review template; flag any divergence in three-section spine adherence or appendix layering convention.

Aggregate `customisations` arrays. Identify customisations that appeared in 3+ tasks (catalogue candidates) vs phase-specific (appropriate as customisations).

### Standard Analysis Dimensions

Also apply:

- **Security**: Not directly applicable to markdown/script demolition, but verify no inadvertent change to in-repo security-relevant files (eslint.config.js, tsconfig.*.json, Makefile, shell scripts under `./scripts/worktrees/`).
- **Type safety / runtime correctness**: Run `npm run type-check`, `npm run lint`, `npm run test`, `npm run build`. The spec touched config files in Phase 1 and a Makefile in Phase 3 — both should leave validations clean. Phases 2/4/5 do not touch validation surfaces (shell scripts and markdown). Per `test-failures-never-out-of-scope`, any failure is in-scope to surface as a Medium finding.
- **Logic correctness**: Confirm shell-script logic for the new `./scripts/worktrees/` set is sound (single-failure-surface composites; idempotent cleanup; collision-error semantics).
- **Pattern consistency**: see Cross-Phase Consistency above.
- **Test coverage**: Not applicable to markdown / shell-script / config-file work; the spec's `Testing Strategy` section explicitly states no automated tests required.

### Severity Categories

Categorize each finding by severity:

- **Critical** (`C{n}`): Architectural problem that undermines the spec's goals; demolition incomplete in a way that resurrects parallel mode; broken data flow that would corrupt successor specs.
- **High** (`H{n}`): Cross-phase inconsistency, completeness gap, or boundary problem. Should be fixed before the spec closes.
- **Medium** (`M{n}`): Pattern drift, non-blocking inconsistency, deviation-budget signal not actionable, audit-trail gap. Worth addressing but not blocking.
- **Low** (`L{n}`): Style preferences, minor cleanups, documentation polish.

Number findings sequentially within each severity: C1, H1, H2, M1, M2, L1.

### Running Validation

Run the validation commands from `.context/praxis/config/commands.json` and record results:

```bash
cd /data/projects/wp-component-editor/ && npm run type-check
cd /data/projects/wp-component-editor/ && npm run lint
cd /data/projects/wp-component-editor/ && npm run test --
cd /data/projects/wp-component-editor/ && npm run build
```

Record exit codes and any output. All four should pass. Per `test-failures-never-out-of-scope`, any pre-existing failure is in-scope as a Medium finding.

### Recommendation Decision

After analysis, recommend one of:

- **APPROVE**: Spec is coherent and complete. The five phases form a clean demolition + reshape arc. Minor issues can be addressed in future work.
- **REQUEST_CHANGES**: Cross-phase inconsistencies, completeness gaps, or unactioned signals need to be resolved before the spec closes via `mwpr-final`.
- **BLOCK**: Fundamental problems that undermine the spec's goals (e.g., a Critical finding that resurrects parallel mode in a way the demolition was supposed to prevent). Mark `mwpr-review-full` as `status: failed` and require remediation.

## Output Format

Save the report to `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/reviews/full-spec-review.md`. This is a separate file from the phase reviews and does not overwrite them.

The report has three equally prominent sections — Code Findings, Lesson Recommendations, and Template Catalogue Recommendations — followed by a Phase 999-Specific Analyses appendix and a final decision. Do not subordinate any section to the others.

```markdown
# Full-Spec Review: manual-worktrees-and-parallel-mode-removal

## Executive Summary
[2-3 sentence overall assessment of the five-phase arc as a coherent whole — was the demolition complete, was the reshape coherent, did the audit trail survive?]

## Changes Overview
| File | Changes | Assessment |
|------|---------|------------|
| path/to/file | +N/-M | PASS/WARN/FAIL |

## Validation Results
| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS/FAIL | [details if failed] |
| Lint | PASS/FAIL | [details if failed] |
| Tests | PASS/FAIL | [X/Y passing] |
| Build | PASS/FAIL | [details if failed] |

## What's Good
[Positive aspects — coherent demolition arc, good cross-phase pattern propagation, deviation-budget retrospective discipline, not-git-tracked audit-trail discipline.]

---

## Section 1: Code Findings

Issues found across all phases. Findings are categorized by severity and numbered sequentially (C1, H1, M1, L1, etc.). All severities are equally actionable — do not skip low-severity items.

### Critical (C)
[Architectural problems, demolition resurrection, data-flow corruption.]

### High (H)
[Cross-phase inconsistencies, completeness gaps, boundary problems.]

### Medium (M)
[Pattern drift, non-blocking inconsistencies, deviation-budget signal not actionable, audit-trail gaps.]

### Low (L)
[Style preferences, minor cleanups. These are equally actionable — do not skip.]

### End-to-End Data Flow Analysis
[Trace the demolition surface — parallel-mode references, worktree script locations, lesson files, MEMORY.md sections — through the full five-phase arc. Document each cross-phase touchpoint. Note any breaks or dead ends.]

### Cross-Phase Consistency
[Naming conventions, glob patterns, namespace asymmetry, cross-grep patterns. Note any drift.]

### Completeness Check
[Compare original spec against implementation — see Acceptance-Criteria Closure Table below for the structured form. Surface any planned capability dropped, unplanned addition, or gap where a component references something nothing provides.]

### Component Boundary Analysis
[`./scripts/worktrees/` ↔ `Makefile` ↔ `.frameworks/praxis/`. Verify clean handoffs and no boundary leakage.]

### Previous Review Integration
[Phase 1–5 review findings: were "address later" / "non-blocking" items addressed? Specifically Phase 2's D2/D3/D4 and Phase 4's M1–M3.]

### Spec Fidelity
[Spec vs implementation. Phase 2's 5-deviation overrun is acknowledged in project-plan.md — surface as evidence of healthy fidelity discipline.]

### Process Observations

#### Systemic Friction Points
[Cross-phase friction from process-reflection-*.md files.]

#### Phase-over-Phase Improvement
[Did later phases avoid earlier phases' friction?]

#### Step-Specific Patterns
[Generator vs evaluator vs documentation reflection patterns.]

#### Prompt Improvement Recommendations
[Specific template/skill changes citing multi-phase evidence.]

---

## Section 2: Lesson Recommendations

Assessment of lesson prescription and application across the full spec, plus specific recommendations for lesson evolution.

### Prescribed vs Applied Analysis
[Phase 2 prescribed `refactors-replace`. Phase 4 prescribed `handoff-runtime-read` and `sweep-table-in-handoff`. Phases 1, 3, 5 prescribed none. For each prescribed lesson:
- What was prescribed (task's `lessons` array)
- What the generator reported applying (progress session narrative)
- Whether the code confirms or contradicts the self-report
Note where lessons were effective or ineffective.]

### Suggested Actions
[Specific actionable suggestions based on the full-spec view:
- New lessons: patterns observed across multiple phases not yet captured. Strong candidate: "Docker-layout-drift retrospective" — Phase 2's 5-deviation overrun was driven by docker-layout drift since the scripts were authored. The signal should be captured as a lesson so future docker-touching specs check current state before pinning script paths.
- Weight adjustments: increase or decrease by 1, with rationale citing cross-phase evidence.
- Deprecation suggestions: lessons not prescribed or violated across recent phases. Note: `parallel-mode-debt.md` and `worktree-test-sync.md` were already deleted in Phase 4 as part of the demolition; do not re-suggest.
- Merge suggestions: two lessons cover overlapping ground.
Or "no new lessons recommended" with rationale.]

---

## Section 3: Template Catalogue Recommendations

Assessment of task design quality across all phases and recommendations for template catalogue evolution. Informed by task-creation-result handoffs (task author intent) compared against actual execution outcomes.

### Task Design Assessment

#### Per-Task Analysis
[For each task that has a task-creation-result.md handoff:
- Prompt effectiveness
- Prompt issues
- Template catalogue usage
- Validations accuracy]

#### Cross-Phase Task Design Patterns
[Synthesize across all phases:
- Prompt quality evolution
- Task-creation handoff usefulness across phases
- Create-next-task review loop effectiveness
- Systemic task design patterns suggesting catalogue-level changes]

### Manifest Summary
| Task | Phase | Base Pipeline | Customisations | Template Deviations |
|------|-------|--------------|----------------|---------------------|
| mwpr-1-1 | 1 | standard-pipeline.yaml | N | brief summary |
| mwpr-1-review | 1 | review-pipeline.yaml | N | brief summary |
| mwpr-2-1 | 2 | standard-pipeline.yaml | N | brief summary |
| mwpr-2-review | 2 | review-pipeline.yaml | N | brief summary |
| mwpr-3-1 | 3 | standard-pipeline.yaml | N | brief summary |
| mwpr-3-review | 3 | review-pipeline.yaml | N | brief summary |
| mwpr-4-1 | 4 | standard-pipeline.yaml | N | brief summary |
| mwpr-4-2 | 4 | standard-pipeline.yaml | N | brief summary |
| mwpr-4-review | 4 | review-pipeline.yaml | N | brief summary |
| mwpr-5-1 | 5 | standard-pipeline.yaml | N | brief summary |
| mwpr-5-review | 5 | review-pipeline.yaml | N | brief summary |

### Cross-Phase Template Usage
[For each template used in 2+ tasks across the spec:

**Template: generator/general.md** (used in mwpr-1-1, mwpr-3-1, mwpr-5-1 — three phases)
- Phase 1: mwpr-1-1 — config-file edit (eslint + two tsconfigs); [followed structure / deviated: description]
- Phase 3: mwpr-3-1 — Makefile edit; [followed structure / deviated: description]
- Phase 5: mwpr-5-1 — markdown edit (memory tree); [followed structure / deviated: description]
- Evolution assessment: well-evolved / poorly-evolved / no change needed

**Template: evaluator/prompt-markdown-only.md** (used in mwpr-4-1, mwpr-4-2, mwpr-5-1 — two phases)
- Phase 4: mwpr-4-1 — markdown surgery on SKILL.md + diagram
- Phase 4: mwpr-4-2 — markdown deletions + index edits
- Phase 5: mwpr-5-1 — markdown deletion in memory tree (NOT git-tracked)
- Evolution assessment

**Template: documentation/review.md** (used in mwpr-1-review through mwpr-5-review — five phases)
- Cross-phase reuse pattern; consistency in `next_task` recomputation discipline
- Evolution assessment

**Template: review/phase-review.md** (used in mwpr-1-review through mwpr-5-review — five phases)
- Cross-phase reuse pattern; consistency in three-section spine adherence and appendix layering convention
- Evolution assessment]

### Customisation Frequency
[Customisations appearing in 3+ tasks — candidates for template updates:]

| Customisation | Occurrences | Tasks | Recommendation |
|--------------|-------------|-------|----------------|
| description | N | task-id-1, task-id-2, ... | incorporate into template / create variant / keep as customisation |

### Composition Diagram Accuracy
[Were template selections consistently correct? Note any systematic misselections.]

### Specific Recommendations
[For each recommendation:

**Recommendation N** (priority: high/medium/low, scope: single-template/cross-template/diagram)
- Template: path/to/template.md
- Change: specific description
- Evidence: task-id-1 (phase P1) experienced X, task-id-2 (phase P2) experienced Y
- Rationale: why this change would prevent the observed problems

Or "no template catalogue changes recommended" with rationale.]

---

## Phase 999-Specific Analyses

This appendix surfaces full-spec-specific verifications. It sits AFTER Section 3 and BEFORE the Recommendation, preserving the three-section spine while exposing the load-bearing demolition-arc closure verifications.

### Cross-Grep Residue Verification

Re-run the cross-grep sanity gate independently across the demolition's intended surface:

```bash
cd /data/projects/wp-component-editor/ && rg -i 'parallel.worktree|parallel mode' .frameworks/ .context/praxis/lessons/ /home/tom/.claude/projects/-data-projects-wp-component-editor/memory/ 2>&1 | rg -v '\.context/praxis/specs/'
```

Expected: zero Live hits (matches inside `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/` are audit-trail by design and excluded by the trailing `rg -v`).

Then run the broader Phase 4 cross-grep pattern:

```bash
cd /data/projects/wp-component-editor/ && rg -c 'parallel|worktree|wt-|praxis/task-' .frameworks/praxis/routes/work-next/SKILL.md .frameworks/praxis/diagrams/orchestrator-control-flow.md
```

Expected from Phase 4 review: 4 hits in SKILL.md (NOT-to-touch shell-command literals at `## Task Completion → ### 2. Rogue-commit recovery check`) + 3 hits in the diagram (changelog narrative). Confirm the Phase 4 review-fix did not introduce regressions here.

Cite the exact result. Live hits outside the audit-trail and the documented NOT-to-touch caveats are findings.

### Acceptance-Criteria Closure Table

The spec lists 13 acceptance criteria. Compile a closure table:

| # | Criterion (paraphrased) | Status | Verifying Evidence | Location |
|---|--------------------------|--------|--------------------|----------|
| 1 | `npm run lint` passes with no `.claude/parallel-worktrees/` output | MET | `npm run lint` exit 0 | Phase 1 commit; this review's validation results |
| 2 | `npm run type-check` passes with explicit `exclude` in both tsconfigs | MET | tsconfig.app.json + tsconfig.node.json `exclude` keys present | Phase 1 commit |
| 3 | `make worktree <id>` creates working lightweight worktree | STRUCTURALLY-MET / RUNTIME-PENDING | scripts present + Makefile target present; runtime smoke test deferred to manual post-merge per A2 | Phase 2/3 commits |
| 4 | `make worktree-docker <id>` creates worktree + live WP site reachable via Traefik wildcard | STRUCTURALLY-MET / RUNTIME-PENDING | scripts present + Makefile target present; runtime smoke test deferred per A2/A3 | Phase 2/3 commits |
| 5 | `make worktree-merge <id>` rebases-and-fast-forwards | STRUCTURALLY-MET / RUNTIME-PENDING | merge.sh present; runtime smoke test deferred per A6 | Phase 2/3 commits |
| 6 | `make worktree-cleanup <id>` refuses on uncommitted changes; otherwise removes idempotently | STRUCTURALLY-MET / RUNTIME-PENDING | cleanup.sh present with safety flip; runtime smoke test deferred per A3 | Phase 2 commit |
| 7 | Worktree creation errors on collision | STRUCTURALLY-MET | setup.sh's destroy-and-recreate replaced with error-on-collision | Phase 2 commit |
| 8 | `work-next/SKILL.md` is ~330 lines, zero parallel-mode references (with documented NOT-to-touch caveats) | MET | 313 lines; cross-grep clean per Phase 4 review | Phase 4 commit; Phase 4 review |
| 9 | `orchestrator-control-flow.md` shows only sequential flow | MET | 183 lines; subgraph + WAS_PARALLEL + parallel styling all removed | Phase 4 commit; Phase 4 review |
| 10 | `parallel-mode-debt.md` + `worktree-test-sync.md` deleted; `total_lessons` is 46 | MET | both files absent; index `total_lessons: 46` matches 46 entries | Phase 4 commit |
| 11 | `lessons-compliance.md:31` no longer references `parallel-mode-debt` | MET | replaced with `fixture-isolation-for-round-trip-tests` | Phase 4 commit |
| 12 | `MEMORY.md` "Parallel Worktree Execution Notes" section removed | MET | section absent; cross-grep over memory tree clean | Phase 5; Phase 5 review |
| 13 | `wt-discovery` worktree continues to function unmodified | STRUCTURALLY-MET / RUNTIME-PENDING | `git worktree list` shows wt-discovery present; live function deferred to manual post-merge | Throughout |

Distinguish structurally-MET (the in-repo evidence is present) from RUNTIME-PENDING (manual smoke testing post-merge will close the criterion). The Assumption Validation Log's A2/A3/A6 are explicitly Pending pending the same post-merge smoke testing — the criteria they cover stay STRUCTURALLY-MET / RUNTIME-PENDING until that test runs.

If any criterion is NOT MET (in-repo evidence absent or contradictory), flag as a High finding minimum.

### Deviation-Budget Retrospective

The spec's `meta.deviation_tracking` records `current_count: 5`, `tasks_with_deviations: [mwpr-2-1]`, against an `expected_per_10_tasks: 3` budget. With 11 tasks completed (excluding phase 999), the proportional expected count is ~3.3; actual is 5. The overrun is 1.5x, concentrated in Phase 2.

`project-plan.md` already records this overrun retrospectively (in the "Retrospective acknowledgement — Phase 2 overrun" subsection of "Deviation Budget"). The acknowledgment names the root cause (docker-layout drift since the scripts were authored — per-site `.env` paths, narrower mount scope, missing nginx activation directive) and recommends Phase 3 mitigation (re-read docker-compose files before pinning Makefile-target argument shapes).

Assess whether that signal is captured anywhere ACTIONABLE for future specs:

- Is there a lesson in `.context/praxis/lessons/` that captures the docker-layout-drift discipline? If not, propose one in Section 2.
- Is there a template-level note (e.g., in `generator/refactor.md` or a new generator catalogue entry) that would have prompted Phase 2's generator to re-read current state before pinning script behaviours? If not, propose one in Section 3.
- If both already exist or the signal is captured elsewhere durably, note that and close the retrospective without new recommendations.

The deviation-budget retrospective is the demolition arc's clearest cross-phase learning — the appendix's job is to close the loop on whether that learning is preserved in actionable form, not just acknowledged.

### Not-Git-Tracked Audit Trail Continuity

Phase 5's deliverable lives in the user's auto-memory tree, outside the project repo. The audit trail discipline established by Phase 5 (progress session faithfully records the in-repo / in-memory-tree split; commit-message body explicitly states the not-git-tracked nature) was the canonical record for that work.

Verify the discipline carries through to mwpr-final's expectations:

1. Read the Phase 5 progress session and its corresponding commit (`6065cd33` per the recent git log). Confirm the not-git-tracked language is present in the commit body.
2. Confirm the mwpr-5-review documentation also captured the audit-trail completeness (per the Phase 5 review's "Not-Git-Tracked Audit Trail Verification" appendix).
3. Note for mwpr-final: the spec's closure (active.yaml → completed.yaml) is git-tracked, so this discipline does not directly apply. But if mwpr-final's documentation should mention the Phase 5 audit-trail discipline as part of the spec's closure summary, surface that as a Low recommendation.

If the audit-trail discipline is broken anywhere (Phase 5 commit missing the language; mwpr-5-review documentation missing the appendix), flag as a Medium finding.

---

## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK

[Rationale for recommendation, citing the appendix verdicts and findings sections.]

- **APPROVE**: Demolition arc is complete and coherent. Acceptance criteria #1, #2, #7-#12 are MET; #3-#6, #13 are STRUCTURALLY-MET / RUNTIME-PENDING (per the spec's own Testing Strategy and Assumption Validation Log conventions — runtime smoke testing is the human's post-merge responsibility, not the spec's closing condition). Deviation-budget retrospective is captured; lessons corpus is consistent at 46. The spec is ready to close via mwpr-final.
- **REQUEST_CHANGES**: One or more cross-phase findings or appendix verdicts need remediation before the spec closes. Specify which.
- **BLOCK**: Critical finding — demolition arc incomplete in a way that resurrects parallel mode, or cross-spec residue surfaces in production paths. Mark `mwpr-review-full` as `status: failed` and require remediation before mwpr-final can run.
```

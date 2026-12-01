# Review — mwpr-3-review: Phase 3 review

You are conducting a single-phase code review of Phase 3 of the `manual-worktrees-and-parallel-mode-removal` spec. Phase 3 added four Makefile wrapper targets (`worktree`, `worktree-docker`, `worktree-merge`, `worktree-cleanup`) that delegate to the composite shell scripts produced in Phase 2 under `./scripts/worktrees/`.

This is a narrow phase — one substantive task (`mwpr-3-1`), one file changed (`Makefile`), a ~12-line addition. The review should be proportionate: the most likely outcome is APPROVE with no findings. The structural contract of this prompt (the three-section spine) is non-negotiable regardless of outcome.

## The Three-Section Spine — Non-Negotiable

Your review report MUST have three equally prominent sections, in this order, followed by a final decision:

1. **Section 1 — Code Findings** (severity-categorised: Critical / High / Medium / Low)
2. **Section 2 — Lesson Recommendations** (new lessons, sharpening, deprecations — or "no new lessons recommended" with rationale)
3. **Section 3 — Template Catalogue Recommendations** (template additions, modifications, or selection-guidance updates)

These three sections are the spine. They are not ornamental, they are not optional, and they must not be subordinated. A review that emits only Section 1 (or only Section 1 + template thoughts inline in a footer) has missed the spine and must be redone. The downstream `human-decision.md` step presents three sequential decision gates — one per section — so a report missing Section 2 or Section 3 silently reduces the gate to a single code-findings vote.

"No new lessons recommended" is a valid Section 2 outcome. "No template recommendations" is a valid Section 3 outcome. But Section 2 and Section 3 must still appear in the report with their headings.

Phase-3-specific focus areas (described below) layer **on top** of this spine. They appear as Section 1 subsections (when they produce code-level findings), as Section 2 or Section 3 routings (when they are lesson- or catalogue-flavoured), or as an explicit appendix after Section 3 and before the Recommendation (when they are phase-specific analyses that do not fit cleanly into the three-section spine — Phase 4's review prompt is the canonical worked example of the appendix pattern).

## Working directory

`/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

## Context Loading Procedure

Load context in this order:

1. **Task index**: Read `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/index.yaml`. Identify Phase 3 tasks (`mwpr-3-1` and `mwpr-3-review`; you are reviewing the former, the review-task entry is yours). Note `mwpr-3-1`'s status, complexity, deviations, and `lessons` field.
2. **Progress sessions**: Read `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/progress/index.yaml`. Filter for entries whose `task_id` is `mwpr-3-1`. Read every matching session `.md` file for the full narrative.
3. **Task-creation handoff**: Read `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/mwpr-3-1/handoffs/task-creation-result.md` for the task author's intent — template selections, prompt design choices, validations rationale.
4. **Generator and evaluator handoffs**: Read every iteration of `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/mwpr-3-1/handoffs/generator-result-*.md` and `evaluator-result-*.md`. Note retries, structural-verification outcomes, and any deviations recorded.
5. **Documentation handoff**: Read `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/mwpr-3-1/handoffs/documentation-result-*.md` (latest iteration). Confirm the Assumption Validation Log audit was performed and A5 was updated correctly.
6. **Previous review check**: Glob `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/reviews/phase-3-review.md` and `phase-3-re-review.md`. If a previous review report exists, this is a re-review — scope the diff to remediation commits using `git log --oneline` to find the `[review-fix] Phase 3` commit (or `[mwpr-3-review-fix]` variant).
7. **Git history**: Run `cd /data/projects/wp-component-editor/ && git log --oneline -20` to find Phase 3 commits. Identify the phase-start and phase-end commits.
8. **Git diff**: Run `cd /data/projects/wp-component-editor/ && git diff <phase-start>..HEAD -- Makefile` (and any other in-scope file) to see the actual changes. Confirm only `Makefile` was modified for Phase 3.
9. **Phase 2 carry-forward context**: Read `mwpr-2-1`'s deviations from `tasks/index.yaml` (entries D1–D5). The D2/D3/D4 infrastructure follow-ups (docker-compose volume mount, nginx default.conf include, free-site Traefik router) are explicitly OUT OF SCOPE for Phase 3 review — flagging them as findings would be re-scoping work that the deviations table and `project-plan.md`'s retrospective already record. The Phase 3 review's job is to confirm Phase 3 RESPECTED those out-of-scope boundaries, not to re-raise the underlying infrastructure gaps.
10. **Lessons**: Read `.context/praxis/lessons/index.yaml` for lesson summaries.
11. **Config**: Read `.context/praxis/config/commands.json` for validation commands.

## Phase-3-Specific Focus Areas

These layer on top of the three-section spine. Apply them as you analyse the code change.

### Focus 1 — Makefile-recipe conformance to project idiom

The four new targets must match the positional-arg idiom established by the existing `composer` (Makefile:30), `php` (Makefile:36), `wp` (Makefile:39), and `npm` (Makefile:45) targets. Verify:

- Each new recipe uses `$(filter-out $@,$(MAKECMDGOALS))` to capture the positional argument.
- Each recipe is `@`-prefixed to suppress command echo.
- Each recipe is a single tab-indented line (NOT space-indented; NOT broken across lines).
- Each target has a `## help-string (usage: make <target> <id> …)` comment matching the surrounding style.
- The `worktree-docker` recipe uses `$(if $(from),--from $(from))` for the optional `from=premium|free` keyword.
- The four targets appear as a coherent block BEFORE the trailing `%: @:` no-op (the no-op must remain at the end of the file).

A deviation from the idiom — for example, a space-indented recipe (which would silently fail to run with `missing separator`), or a missing `@` prefix, or a missing help-string — is a Medium finding (Section 1). Idiom adherence is what makes the new targets read as native parts of the file rather than transplants.

### Focus 2 — Scope containment

The Phase 3 diff MUST modify ONLY `Makefile`. Run `git diff --name-only <phase-start>..HEAD` and confirm exactly one file appears.

If any file under `./scripts/worktrees/` (Phase 2 deliverables, frozen), `docker/{premium,free}-site/` (D2/D3 follow-up territory), `.frameworks/praxis/` (Phase 4 territory), or `MEMORY.md` (Phase 5 territory) appears in the diff, this is a scope-containment failure — High finding in Section 1. The Phase 3 generator and evaluator prompts BOTH explicitly forbid out-of-scope edits; an out-of-scope file in the diff means the boundary did not hold.

### Focus 3 — Predecessor-vs-reality alignment

The generator's prompt enumerated the eight Phase 2 scripts in `predecessor-output.md` with exact argument signatures. Verify the Makefile recipes pass arguments to those scripts in shapes the on-disk scripts will actually accept. For each composite script the targets wrap:

- `create.sh <id>` — `worktree` recipe must pass exactly one positional arg.
- `create-docker.sh <id> [--from premium|free]` — `worktree-docker` recipe must pass the positional `<id>` BEFORE the optional `--from` flag (the script's arg parser reads `$1` as id first, then iterates remaining args).
- `merge.sh <id>` — `worktree-merge` recipe must pass exactly one positional arg.
- `cleanup.sh <id>` — `worktree-cleanup` recipe must pass exactly one positional arg.

If a recipe's arg shape does not match the on-disk script, that is a High finding in Section 1 — the target will appear to work in `make --dry-run` but fail at runtime.

### Focus 4 — Help-string honesty

The `worktree-docker` recipe's `## help-string` describes the target as "Create a worktree with WP site" — deliberately understated relative to end-to-end routability. The D2/D3/D4 Phase 2 deviations mean `make worktree-docker <id> from=free` provisions but does not necessarily route until human follow-up adds the docker-compose volume mount, the nginx default.conf include directive, and (for free-site) the Traefik wildcard router.

If the help-string over-promises end-to-end routability (e.g., "Create and serve a fully routable worktree at wt-<id>.\${APP_URL}"), that is a Medium finding — Section 1. The understated wording is intentional; the deviations table and `project-plan.md` retrospective are where the infrastructure follow-up lives, not the Makefile help-string.

### Focus 5 — Validation-gate appropriateness

The task's `validations` array is `[type-check, lint]`. Confirm:

- The evaluator ran exactly those two checks (Phase 1 Mechanical).
- `test` and `build` were marked `not-applicable` in the evaluator handoff (a Makefile-only diff cannot regress TS test output or build artefacts).
- Both type-check and lint pass cleanly.

If the evaluator reported either gate red, that is a High finding regardless of `baseline: true` classification (per `test-failures-never-out-of-scope`).

### Focus 6 — Smoke-test out-of-scope boundary respected

The generator and evaluator prompts both explicitly forbade running any `make worktree…` invocation or `bash ./scripts/worktrees/*.sh` direct call. Confirm by reading the evaluator handoff:

- The evaluator did NOT report runtime-smoke-test results.
- The handoff's structural verification (the five `rg -F` checks) was used in place of runtime testing.

If the evaluator did run a smoke test (even "just to check"), that is a Low finding in Section 1 — the boundary did not hold, but the runtime evidence is informational rather than verdict-shifting. Larger smoke-test efforts (multiple invocations, Docker-stack interactions) would be Medium.

### Focus 7 — Assumption Validation Log audit (A5)

The documentation step is responsible for walking the Assumption Validation Log in `spec.md` and updating row **A5** ("Positional Make argument idiom (`make worktree discovery`) works reliably"). Confirm:

- A5's `Current Status` was updated (most likely to `Confirmed` at the structural level, with a caveat that runtime-side validation remains pending).
- The `Validated When` cell names `Phase 3 (mwpr-3-1)`.
- The `Validation Method` cell cites concrete evidence (e.g., the evaluator's Phase 4 structural verification, the recipe-shape literal match, the `%: @:` preservation).
- The `Outcome` cell records what was structurally vs runtime-validated — the runtime-side is the human's post-merge responsibility, not a Phase 3 deliverable.

If A5 was left as Pending despite Phase 3's clean evidence, that is a Medium finding (the lifecycle drift the documentation template explicitly warns about). The fix is a small edit to `spec.md`'s Assumption Validation Log table.

## Severity Categories

- **Critical** (`C{n}`): Security vulnerabilities, data loss risks, broken core invariants. None expected for a Makefile-only diff; flag only if you find something extraordinary.
- **High** (`H{n}`): Recipe shape that would fail at runtime (wrong arg order, space indentation), scope-containment failure, failed mechanical gate.
- **Medium** (`M{n}`): Idiom-conformance drift, over-promising help-string, Assumption Log not updated, recipe in wrong file location.
- **Low** (`L{n}`): Style preferences (e.g., spacing inside `$(if …)`), minor wording adjustments to help strings.

Number findings sequentially within each severity: C1, C2, H1, H2, M1, etc.

## Re-Review Verification (if applicable)

If a previous `phase-3-review.md` exists, scope the diff to remediation commits and verify each previous finding:

- **RESOLVED**: Fix confirmed in remediation diff.
- **PARTIALLY_RESOLVED**: Attempted but incomplete.
- **UNRESOLVED**: Not addressed in remediation.
- **REGRESSED**: Fix introduced new problems.

Also check whether remediation introduced any new issues not present in the original review.

## Running Validation

Run the validation commands from `.context/praxis/config/commands.json` and record results:

- type-check (expected: pass)
- lint (expected: pass)
- test: not-applicable for this phase (skip)
- build: not-applicable for this phase (skip)

If either gate fails, capture verbatim output and report as a High finding (per `test-failures-never-out-of-scope`).

## Recommendation Decision

After analysis, recommend one of:

- **APPROVE**: Changes are sound; minor issues can be addressed later or carried forward to future phases.
- **REQUEST_CHANGES**: Issues need fixing before merging.
- **BLOCK**: Critical issues must be resolved immediately (mark `mwpr-3-1` as `status: failed`).

For a narrow Makefile-only phase, APPROVE is the most likely outcome. REQUEST_CHANGES becomes appropriate when High or Critical findings exist; Medium findings on their own are typically deferrable (the human decides during the human-decision step).

## Output Format

Save the report to `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/reviews/phase-3-review.md`. If this is a re-review, save to `phase-3-re-review.md` instead (preserves the original as audit trail).

Use this structure (the three-section spine is verbatim; the Phase-3-Specific Analyses appendix is the canonical pattern for layering phase-specific focus areas without erasing the spine):

```markdown
# Code Review: manual-worktrees-and-parallel-mode-removal — Phase 3: Makefile targets

## Summary
[High-level overview of what changed and why. One short paragraph.]

## Changes Overview
| File | Changes | Assessment |
|------|---------|------------|
| Makefile | +N/-M | PASS/WARN/FAIL |

## Validation Results
| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS/FAIL | [details if failed] |
| Lint | PASS/FAIL | [details if failed] |
| Tests | NOT-APPLICABLE | Makefile diff cannot regress TS tests |
| Build | NOT-APPLICABLE | Makefile diff cannot regress build artefacts |

## What's Good
[Positive aspects — clean idiom adherence, scope containment, accurate predecessor handoff use, A5 audit performed correctly, etc.]

---

## Section 1: Code Findings

Issues found in the code changes. All severities are equally actionable.

### Critical (C)
[Critical findings, or "None."]

### High (H)
[High findings, or "None."]

### Medium (M)
[Medium findings, or "None."]

### Low (L)
[Low findings, or "None."]

### Process Observations

#### Common Friction Points
[Issues reported across `mwpr-3-1`'s process-reflection-{generator,evaluator,documentation}.md files. For a single-task phase, this may be a single agent's reflection. If no common patterns surface, state "no recurring friction patterns" and move on.]

#### Effective Patterns
[Things that went well — the inline literal Edit shape, the verified anchor line numbers in makefile-conventions.md, the smoke-test boundary holding.]

#### Prompt Improvement Recommendations
[Specific prompt changes based on aggregated reflections. Cite which reflection supports each. If no recommendations, state "no prompt-improvement recommendations" and move on.]

---

## Section 2: Lesson Recommendations

Assessment of lesson prescription and application, plus specific recommendations.

### Prescribed vs Applied Analysis
[The task's `lessons` array is empty — no lessons were prescribed for Phase 3. Confirm this matched the surface: a narrow, well-specified Makefile edit with clear acceptance criteria. State whether the empty-array decision was appropriate or whether any lessons in the corpus would have meaningfully changed the outcome.]

### Suggested Actions
[Specific actionable suggestions with rationale. Likely outcome: "no new lessons recommended" — Phase 3 did not surface a novel pattern worth capturing as a lesson. If a pattern did emerge (e.g., "Makefile-target authoring against shell-script composites is a recurring shape worth a lesson"), name it here with rationale.]

---

## Section 3: Template Catalogue Recommendations

Assessment of task design quality and recommendations for template catalogue evolution.

### Task Design Assessment

#### mwpr-3-1
- **Prompt effectiveness**: [Did the generator produce what the task-creation reasoning intended? Was the literal-Edit-shape inline approach effective?]
- **Prompt issues**: [Were any generator struggles traceable to prompt problems? Cite specific friction.]
- **Template catalogue usage**: [Was `generator/general.md` the right choice over `generator/config-file-edit.md`? Did the two static context files (`predecessor-output.md`, `makefile-conventions.md`) carry the right load?]
- **Validations accuracy**: [Was `[type-check, lint]` the right validations array? Did the evaluator catch what it should, with the right level of structural verification?]

### Manifest Summary
| Task | Base Pipeline | Customisations | Template Deviations |
|------|---------------|----------------|---------------------|
| mwpr-3-1 | templates/base/standard-pipeline.yaml | [N customisations from the manifest] | [structural deviations from the chosen templates, or "none"] |
| mwpr-3-review | templates/base/review-pipeline.yaml | [N customisations] | [structural deviations, or "none"] |

### Pattern Observations
[Recurring patterns across the phase's tasks. For a single-task phase, recurrence is by definition single-shot — note any observation that could become a multi-task pattern in future spec phases (e.g., "Makefile-target authoring with inline literal Edit shape worked well; consider a `generator/makefile-edit.md` variant if a third spec needs it").]

### Specific Recommendations
[For each recommendation:]

**Recommendation N** (priority: high/medium/low)
- **Template**: path/to/template.md
- **Change**: specific description
- **Evidence**: which task exhibited the pattern
- **Rationale**: why this change would prevent observed problems

[Likely outcome: "no template recommendations" — Phase 3's surface was narrow enough that the existing templates carried the load without exposing gaps. If a gap did surface, name it here.]

---

## Phase 3-Specific Analyses

The following analyses are scoped specifically to Phase 3 and do not fit cleanly into the three-section spine above. They appear here as an appendix.

### Assumption Validation Log audit — A5

[Walk row A5 ("Positional Make argument idiom works reliably") and confirm the documentation step updated it correctly. Cite the row's `Current Status`, `Validated When`, `Validation Method`, and `Outcome` cells from the post-Phase-3 state of `spec.md`. If the row was not updated, this is a finding routed to Section 1 (Medium severity) above; reference it here.]

### Phase 2 carry-forward boundary respected

[Confirm Phase 3 did not re-scope the D2/D3/D4 follow-up work. The Makefile help-strings, generator prompt, and evaluator prompt all stayed disciplined about Phase 3's narrow surface. If any boundary was crossed, this is a finding routed to Section 1 (High severity — scope containment failure) above.]

---

## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK

[Rationale for recommendation, referencing specific Section 1/2/3 findings and the Phase 3-Specific Analyses.]
```

## What You Do NOT Do

- Do not modify source code. Do not edit `Makefile`, `spec.md`, `tasks/index.yaml`, or any other file. The review-fix step (conditional on the human's decision) handles remediation.
- Do not run smoke tests. The smoke-test boundary holds at review time too.
- Do not subordinate or omit Section 2 / Section 3. The three-section spine is non-negotiable.
- Do not re-raise Phase 2 D2/D3/D4 infrastructure follow-ups as findings. They are tracked in the deviations table and the project-plan retrospective; the Phase 3 review's job is to confirm Phase 3 respected the out-of-scope boundary, not to relitigate the underlying gaps.
- Do not run `git add`, `git commit`, or any state-changing git command. Read-only `git diff`, `git status`, `git log`, `git show` are fine.

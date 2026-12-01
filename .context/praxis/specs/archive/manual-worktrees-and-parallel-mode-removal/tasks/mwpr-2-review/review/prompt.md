# Review — mwpr-2-review (Phase 2)

You are the reviewer for Phase 2 of the `manual-worktrees-and-parallel-mode-removal` spec. Phase 2 is the load-bearing engineering work: nine worktree-management scripts under `.frameworks/praxis/scripts/` were replaced with a smaller cleaner set under `./scripts/worktrees/` — three scripts deleted entirely, six moved + reshaped, two new composites added. Your job is to review the changes structurally, validate them against the spec and plan, identify findings, and propose lesson / template-catalogue updates where warranted.

This is a single-phase review. The phase has one substantive implementation task (`mwpr-2-1`). Your review report adapts `templates/review/phase-review.md` with Phase 2-specific focus areas layered as an appendix after the three-section spine.

## The Three-Section Spine — Non-Negotiable

The review report has **three equally prominent sections, in this order**, followed by Phase 2-specific analyses and a final decision:

1. **Section 1 — Code Findings** (Critical / High / Medium / Low)
2. **Section 2 — Lesson Recommendations** (new lessons, weight adjustments, summary rewrites, deprecations, merges, or "no new lessons recommended" with rationale)
3. **Section 3 — Template Catalogue Recommendations** (template additions, modifications, deprecations, or selection-guidance updates)

These three sections are the spine. They are not ornamental, not optional, not subordinated. A review missing Section 2 or Section 3 (or folding them into Section 1) leaves the human-decision step with nothing to populate its Decision 2 and Decision 3 gates — the consequence is silent: the orchestrator skips those gates and reduces the review to a single code-findings vote.

Even when there are no findings for a section, the section HEADING must still appear with a brief "no recommendations" note. Empty sections keep their headings.

Phase 2-specific focus areas layer on top of the spine, never under it. Render them as a single `## Phase 2-Specific Analyses` heading after Section 3 and before the Recommendation. The appendix sections (listed below in the Phase 2-Specific Focus Areas section) are subordinate to the spine.

## Context Loading Procedure

Load context in this order:

1. **Task index**: Read `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/index.yaml`. Identify all tasks belonging to Phase 2 (`mwpr-2-1` and yourself, `mwpr-2-review`). Note statuses, deviations, and `lessons` fields.

2. **Spec and plan**: Read `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/spec.md` (especially the Acceptance Criteria, Assumption Validation Log, and Phase 2 requirements section F2) and `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/project-plan.md` (especially the Phase 2 task description, gotchas, and the Deviation Budget paragraph).

3. **Progress sessions**: Read `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/progress/index.yaml`. Filter for sessions whose `task_id` is `mwpr-2-1` or `mwpr-2-review`. Read every matching session `.md` file to get the full narrative.

4. **Task-creation handoff**: Read `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/mwpr-2-1/handoffs/task-creation-result.md`. This is the task author's stated intentions and rationale. Compare against actual execution outcomes.

5. **Generator and evaluator handoffs**: Read every iteration of `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/mwpr-2-1/handoffs/generator-result-*.md` and `evaluator-result-*.md`. The latest iteration is the final state. Read all iterations to understand the retry history if any.

6. **Process reflections**: Read every `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/mwpr-2-1/handoffs/process-reflection-*.md` file. These surface friction patterns the agents encountered.

7. **Static context files** the task was authored against: `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/mwpr-2-1/generator/predecessor-output.md`, `docker-layout-reality.md`, `script-reshape-map.md`. Read these to understand what the generator was instructed against; cross-check the generator's output against the instructions.

8. **Previous review check**: Glob `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/reviews/phase-2-review.md` and `phase-2-re-review.md`. If a previous review exists, this is a **re-review** (verification pass after remediation). Scope your diff to remediation commits, walk previous findings with verification status (RESOLVED / PARTIALLY_RESOLVED / UNRESOLVED / REGRESSED), and write to `phase-2-re-review.md` instead.

9. **Git history**: Run `git log --oneline` to find the Phase 2 commit(s). The phase's primary commit message starts with `[mwpr-2-1]:`. The Phase 1 boundary is `mwpr-1-review`'s commit. Run `git diff <mwpr-1-review-commit>..HEAD` to see the Phase 2 changes.

10. **Lessons**: Read `.context/praxis/lessons/index.yaml`. Then read the detail files for the prescribed lessons (`.context/praxis/lessons/refactors-replace.md`) and any lesson the generator voluntarily applied (likely `.context/praxis/lessons/sweep-table-in-handoff.md`).

11. **Validation commands config**: Read `.context/praxis/config/commands.json`.

12. **Source templates** for the prompts that were authored. The phase 2 task adapted `.context/praxis/templates/generator/refactor.md`, `.context/praxis/templates/evaluator/prompt.md`, and `.context/praxis/templates/documentation/deviation.md`. Read each to compare the authored prompt against the source template — this informs the Template Catalogue Recommendations section.

## Analysis Dimensions

Analyse changes across these dimensions:

- **Security**: shell-script injection vectors, credential exposure in scripts, hostname/path sanitisation, docker exec command construction.
- **Correctness**: logical correctness of the reshape (path derivations, container-name interpolation, error handling, idempotency in cleanup, error-on-collision discipline).
- **Pattern consistency**: adherence to the existing shell-script conventions (shebang + `set -euo pipefail`, `[script-name]` log prefix, args-validation block, `rg` not `grep`, `.env` reading via `rg "^KEY=" | cut -d= -f2 | tr -d "'"`).
- **Refactor completeness** (per the prescribed lesson `refactors-replace`): old scripts deleted (not preserved), no fallback shims, no dual-path comments, orphan-reference sweep clean.
- **Reality grounding**: the generator was instructed to defer to on-disk reality over the plan's pin-points. Did it? Are the new scripts grounded in the actual `docker/premium-site/docker-compose.yml` container names and `.env` paths?
- **Sweep-table integrity**: the generator handoff must include the deletion-sweep table and the reshape-pin-point matrix. Are they present, substantive, and accurate against the diff?
- **Deviation handling**: the plan's Deviation Budget anticipates ~1 deviation here. Did the generator surface deviations? Are they well-grounded? Did the documentation step's meta-counter update them correctly?
- **Assumption validation log** (in `spec.md`): A1-A4 are scoped to Phase 2. Did the documentation step update them appropriately? An unchanged "Pending" status on a now-evidenced row is a Medium finding.

## Task Design Assessment

Compare `tasks/mwpr-2-1/handoffs/task-creation-result.md` against actual execution outcomes:

1. **Prompt effectiveness**: did the generator produce what the task-creation reasoning intended? Where did the generator follow the prompt faithfully, and where did it deviate or misinterpret?
2. **Prompt issues**: were any generator struggles (visible in process-reflection-generator.md) traceable to ambiguous, missing, or conflicting prompt instructions? Cite specific friction.
3. **Template catalogue usage**: refactor.md as the generator base — was the chosen template appropriate? Did the three static context files (predecessor-output, docker-layout-reality, script-reshape-map) carry their weight, or were any unused / redundant? The evaluator prompt adapted prompt.md with twelve concrete structural checks — were any of them noise, and were any necessary checks missing? The documentation prompt pre-emptively used deviation.md — did that pay off, or could standard.md have served?
4. **Validations accuracy**: validations were `[type-check, lint, test, build]`. Were all four meaningful? Did the evaluator catch what it should have, or did it flag noise / miss real issues?

Findings from this assessment inform the **Template Catalogue Recommendations** section.

## Process Observations

Read all `process-reflection-*.md` files from `tasks/mwpr-2-1/handoffs/`. Aggregate patterns:

- **Common friction points**: issues reported across reflections. The likely candidates for Phase 2: docker-layout discovery friction, sweep-table assembly load, structural-check duplication between generator and evaluator.
- **Effective patterns**: things that consistently went well. Phase 1's smoke evidence was that inline-literal-edits + convention-citation patterns ran cleanly first try; Phase 2's parallel observation (if applicable) would be that reality-grounding-via-static-context + sweep-table discipline worked as intended.
- **Prompt improvement recommendations**: aggregated reflections inform what changes would reduce friction in future similar tasks. Each recommendation must cite which reflections support it.

## Template Evolution Analysis

For each task in Phase 2 (only `mwpr-2-1` for the implementation work), read `tasks/mwpr-2-1/manifest.yaml`. Note the base pipeline (`templates/base/standard-pipeline.yaml`) and the steps' template selections. The manifest's `customisations` array names the adaptations applied — this is the explicit signal that the templates did not fully fit. Compare each customisation against the actual execution outcome:

- Did the adaptation hold up? Did it improve the task's outcome compared to a stock template?
- Was the customisation excessive (the task could have used the stock template and saved effort)?
- Is the customisation a candidate to promote into a new template variant or to merge back into the source template?

For each task in the phase, read `tasks/mwpr-2-1/index.yaml` (the plan) and compare against `tasks/mwpr-2-1/handoffs/` (the execution). Structural deviations (extra sections, missing sections, different organisation than the template prescribed) are signals.

Pattern analysis across tasks: Phase 2 has only one implementation task, so "patterns across tasks" reduces to "patterns within mwpr-2-1's prompt set" (generator + evaluator + documentation). Note any structural duplication or gap that recurs across the three prompts.

Each Template Catalogue Recommendation in Section 3 must include: template path, proposed change (specific and actionable), evidence (citing task IDs and observations), and priority (high/medium/low).

## Severity Categories

Findings in Section 1 are numbered sequentially within each severity: C1, C2, ..., H1, H2, ..., M1, M2, ..., L1, L2, ....

- **Critical (C{n})**: security vulnerabilities, data-loss risks, crashes, authentication/authorization bypass. Must be resolved before merging.
- **High (H{n})**: type-safety violations, missing error handling at system boundaries, logic errors, potential bugs. Should be fixed.
- **Medium (M{n})**: pattern inconsistencies, missing edge cases, suboptimal approaches. Worth addressing.
- **Low (L{n})**: style preferences, minor optimisations, documentation improvements. Equally actionable per `review-fix-all-scope`.

## Lesson Alignment Verification

For each task in Phase 2 with a non-empty `lessons` field (only `mwpr-2-1`, prescribed `[refactors-replace]`):

1. **What was prescribed** — `refactors-replace` (weight 3, process).
2. **What was self-reported** — read the generator handoff's "Lessons applied" section and the progress session's `### Lessons Applied` narrative.
3. **What the code evidence shows** — examine the git diff. Are the old scripts deleted? Are there any preserved-for-compatibility comments? Did the orphan-reference rg sweep return clean?

Flag discrepancies. The discipline must hold in code, not just in the handoff.

If the generator voluntarily applied `sweep-table-in-handoff` (likely — the task author's prompt requested both sweep tables), verify both tables are present in the handoff and substantive. A missing or empty table is a finding.

## Running Validation

Run validation commands from `config/commands.json` and record results. The task's validations were `[type-check, lint, test, build]`:

- `npm run type-check`
- `npm run lint`
- `npm run test --`
- `npm run build`

Record verdicts. A red gate at review time, even if the evaluator showed green, is a Critical finding (the diff or its commit may have introduced regression post-evaluator).

## Recommendation Decision

After analysis, recommend one of:

- **APPROVE**: Changes are sound. Minor issues can be addressed later.
- **REQUEST_CHANGES**: Issues need to be fixed before merging. Trigger the review-fix step.
- **BLOCK**: Critical issues must be resolved immediately. Mark `mwpr-2-1` as `status: failed` in `tasks/index.yaml`.

## Phase 2-Specific Focus Areas (Appendix Sections)

These appendix sections layer on top of the three-section spine, never inside it. Render them after Section 3 and before the Recommendation under a single `## Phase 2-Specific Analyses` heading. Each subsection sits under that heading.

### Shell-Script Discipline Audit

For each script in `./scripts/worktrees/`, verify:

- Shebang is `#!/usr/bin/env bash`.
- `set -euo pipefail` immediately after shebang.
- Args-validation block at top with explicit `usage` line.
- `[script-name]` log prefix matches the script's basename (no surviving `[worktree-*]` prefixes from the old scripts).
- `rg` used in place of `grep` (project convention; user's zsh aliases `grep` to `rp`).
- No hardcoded credentials — defaults flow via `${VAR:-default}` shape.
- Path variables are double-quoted: `"${WORKTREE_PATH}"` not `${WORKTREE_PATH}`.
- `local` discipline in any bash functions defined.
- Composite scripts (`create.sh`, `create-docker.sh`) invoke sub-scripts via `bash "${SCRIPT_DIR}/foo.sh"` (subshell), not `source` / `.` (which leaks env state).

### Docker-Layout Grounding Audit

The reshape's correctness depends on grounding in the current docker layout. Verify against the on-disk reality (not the plan's pin-points):

- Container-name interpolation reflects current per-site convention: `wce_premium_*` and `wce_free_*`. The old hardcoded `wce_mysql`, `wce_nginx`, `wce_php_cli` must not survive in `./scripts/worktrees/`.
- `.env` reading paths reflect current per-site layout: `docker/premium-site/.env` and `docker/free-site/.env`. No reference to `docker/.env` (which does not exist).
- Nginx config write paths reflect per-site layout: `docker/<site>-site/nginx/worktrees/<id>.conf`. No `docker/nginx/worktrees/wt-<index>.conf` paths.
- The `MAIN_WORKTREE` derivation uses `$SCRIPT_DIR/../..` (two levels above `./scripts/worktrees/`), not the old `$SCRIPT_DIR/../../..` (three levels above `.frameworks/praxis/scripts/`).
- Container mount paths assume `/var/www/html` for the project root mount (still correct per current compose files).

### Refactor-Completeness Audit (per `refactors-replace`)

Run a project-wide `rg -F` sweep for each of the nine deleted script basenames:

```
rg -F 'worktree-setup.sh'        # plus the other eight names
```

Acceptable matches: spec context files (`.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/`) and `.frameworks/praxis/routes/work-next/SKILL.md` (Phase 4's demolition target). Any other surviving reference is an **orphan finding** at Medium severity (or High if the orphan is in a configuration file like `package.json`, `Makefile`, or a hooks file).

Also confirm:

- `.frameworks/praxis/scripts/` directory exists and is empty (no surviving file entries).
- No "legacy:" or "kept for compatibility:" comments anywhere in the new scripts.
- Generator handoff explicitly states the refactor discipline was applied; documentation session records the lesson application.

### Reshape Pin-Point Parity Audit

The generator handoff includes a reshape pin-point matrix. Spot-check 4-6 rows against the actual diff:

- For each spot-checked row, read the named lines in the new script and confirm the new behaviour matches the matrix row.
- Confirm at least one row classified as a "deviation" has a substantive explanation grounded in the on-disk reality (docker-layout drift, Traefik routing scope, etc.).
- If the matrix is missing rows for any of the substantive reshape decisions listed in `script-reshape-map.md`, that is a Medium finding.

### Deviation Audit

The plan's Deviation Budget anticipates ~1 budget-counted deviation for Phase 2, around docker-layout pin-points. Read the generator handoff's Deviations section and verify each deviation is well-grounded, well-explained, and correctly classified.

**Traefik-routing scope decision** — this is the most substantive expected deviation. `docker-layout-reality.md` flagged that free-site has no Traefik wildcard router (only premium does), so `wt-<id>.${APP_URL}` works for premium but for free, premium's wildcard regex catches `wt-<id>.free.wp-component-editor.dev.tom-hopkins.com` and routes it to premium's nginx (wrong service). The generator was instructed to choose between:

- **Option A**: write per-site nginx configs into the matching site's `docker/<site>-site/nginx/worktrees/` directory. For `--from free`, accept that end-to-end routing requires a separate follow-up (adding a Traefik wildcard router for the free site). This keeps Phase 2 scoped to scripts only.
- **Option B**: treat `--from premium` as the only docker-routable variant. `--from free` still creates the worktree, clones the free DB, runs `build:free`, but skips nginx provisioning. Document the asymmetry in `cleanup.sh`'s filesystem-state-as-truth detection.

Verify which option the generator chose and that the choice is **recorded as a deviation** with rationale in the handoff. The expected choice is **Option A** (per the spec's stated intent — acceptance criterion #4 mentions `from=free` smoke-test routing via Traefik wildcard). If the generator chose Option A:

- Confirm the deviation explicitly notes that acceptance criterion #4 is not fully satisfied by Phase 2 alone — a free-site Traefik wildcard router is a follow-up.
- Flag this carrying-forward to a follow-on task or a noted phase-boundary concern in the Phase 2 review.

If the generator chose Option B:

- Confirm the deviation explicitly notes that the spec's `--from free` smoke-test (AC#4) is reduced in scope: the free worktree exists and builds, but is not Traefik-routable.
- Decide whether this scope reduction warrants REQUEST_CHANGES (push back to Option A) or APPROVE (accept the simpler scope, defer Traefik routing to a follow-up).

If the generator chose neither (silently implemented one path without flagging the decision), that is a **Medium finding** — the decision space is non-trivial and the audit trail must capture which option was chosen and why.

**Other expected deviations** — container-name substitutions (the plan said `wce_<site>_*` would be needed; reality confirms it), `.env` path divergences (the plan referenced `docker/.env`; reality has per-site `.env` files), and any nginx `include /etc/nginx/conf.d/worktrees/*.conf;` directive discovery in `default.conf`. Verify each is well-grounded.

**Findings categorisation**:

- A deviation that says "I noticed the plan was wrong about X, here's the real X, here's what I did" is the correct pattern — not a finding.
- A deviation that says "I changed the design because I felt like it" without grounding is a Medium finding.
- A missing deviation (the generator made a decision the plan did not anticipate but did NOT record it) is a Medium finding — the audit trail is incomplete.

### Acceptance-Criteria Partial-Coverage Audit (Structural Only)

The spec's acceptance criteria #3, #6, #7, #13 are scoped to Phase 2. Phase 2 review can only verify them **structurally** — runtime smoke-test is the human's responsibility post-merge. For each criterion:

- **AC#3** ("`make worktree <id>` creates a working lightweight worktree…"): inspect `create.sh` and `setup.sh`. The structural shape (positional `<id>`, no `wt-` directory prefix, no `praxis/task-` branch prefix, node_modules symlink step) must match. Note that the `make worktree` target is Phase 3's responsibility — Phase 2 just provides the `create.sh` it will call.
- **AC#6** ("`make worktree-cleanup <id>` refuses if uncommitted changes…"): inspect `cleanup.sh`. The pre-check on `git status --porcelain` must be present; the teardown sequence (nginx-config remove → DB drop → worktree remove → branch delete) must be present; each sub-step must be `|| true` idempotent.
- **AC#7** ("Worktree creation errors on collision — no destruction, no --force flag"): inspect `setup.sh`. The error-on-collision branches (existing worktree path; existing branch) must produce `echo ERROR...; exit 1`, not `git worktree remove --force` / `git branch -D`.
- **AC#13** ("The existing wt-discovery worktree continues to function unmodified throughout the spec"): confirm by `ls .claude/parallel-worktrees/` and `git branch | rg discovery`. The directory and branch should be present, untouched. If anything in the diff modifies the wt-discovery state, that is a Critical finding.

Note in your report which acceptance criteria are partially covered (structural verification pass; runtime smoke-test pending) and which would block until post-merge runtime confirmation.

### Assumption Validation Log Audit (A1–A4)

Spec's Assumption Validation Log has rows A1 through A9. Phase 1 confirmed A9. Phase 2 has evidence for A1, A2, A3, A4:

- **A1** ("Three scripts can be deleted entirely without functional loss"): evidence from the deletion-completeness sweep result and the post-delete validation.
- **A2** ("Composite scripts are the right wrapper shape"): partial evidence — composites exist and pass mechanical checks; runtime smoke-test deferred.
- **A3** ("Filesystem-state-as-truth for cleanup is reliable"): structural evidence — `cleanup.sh` checks nginx-config presence. Runtime confirmation deferred.
- **A4** ("Domain asymmetry — wt- in nginx server_name but not in branch/directory"): evidence — generator's nginx-config writes `wt-<id>.${APP_URL}` while setup writes branch=<id> and directory=<id>.

For each row, check the current `Current Status` field in `spec.md`. If the documentation step updated the row appropriately (status, Validated When, Validation Method, Outcome), note that. If a row is still "Pending" despite clear evidence, that is a Medium finding (the spec's audit trail is the contract; assumption rows drift silently).

## Output Format

Save the report to `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/reviews/phase-2-review.md`. If this is a re-review, save to `phase-2-re-review.md` instead (preserves the original as audit trail).

The report follows the structural shape below. The three-section spine is non-negotiable; the appendix renders after it.

```markdown
# Code Review: manual-worktrees-and-parallel-mode-removal — Phase 2: Worktree scripts re-home and reshape

## Summary
[High-level overview of what changed and why]

## Re-Review Status
[Only include for re-reviews]

### Previous Findings Verification
| Finding | Previous Severity | Status | Notes |
|---------|------------------|--------|-------|
| ... | | RESOLVED/PARTIALLY_RESOLVED/UNRESOLVED/REGRESSED | |

### New Issues from Remediation
[Any issues introduced by review-fix commits not in the original review]

## Changes Overview
| File | Changes | Assessment |
|------|---------|------------|
| scripts/worktrees/setup.sh | +N | PASS/WARN/FAIL |
| ... | | |

## Validation Results
| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS/FAIL | |
| Lint | PASS/FAIL | |
| Tests | PASS/FAIL | |
| Build | PASS/FAIL | |

## What's Good
[Positive aspects — good patterns, clean code, thorough handoff sweep tables, elegant reshape choices]

---

## Section 1: Code Findings

Issues found in the code changes. Severities are equally actionable.

### Critical (C)
[or: "None"]

### High (H)
[or: "None"]

### Medium (M)
[or: "None"]

### Low (L)
[or: "None"]

### Process Observations

#### Common Friction Points
[Aggregated from process-reflection-*.md files]

#### Effective Patterns
[Things that consistently went well]

#### Prompt Improvement Recommendations
[Specific recommendations citing reflections]

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis
[For mwpr-2-1's prescribed lesson refactors-replace, plus any voluntary lessons (likely sweep-table-in-handoff):
- What was prescribed
- What was reported
- What the code confirms or contradicts]

### Suggested Actions
[Specific actionable suggestions OR "No new lessons recommended" with rationale. Possible categories:
- New lessons: patterns observed not yet captured
- Weight adjustments
- Summary rewrites
- Deprecations
- Merges]

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment
[For mwpr-2-1's task-creation-result.md:
- Prompt effectiveness
- Prompt issues
- Template catalogue usage
- Validations accuracy]

### Manifest Summary
| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| mwpr-2-1 | templates/base/standard-pipeline.yaml | 5 customisations | brief summary |

### Pattern Observations
[Single-task phase — note patterns within mwpr-2-1's prompt set rather than across tasks:
- Customisation candidates
- Context removal candidates
- Optional step candidates
- Handoff format candidates]

### Specific Recommendations
[Each recommendation: template path, proposed change, evidence, priority. OR "No template catalogue changes recommended" with rationale.]

---

## Phase 2-Specific Analyses

### Shell-Script Discipline Audit
[Per-script findings against the discipline checklist]

### Docker-Layout Grounding Audit
[Container names, .env paths, nginx mount paths, MAIN_WORKTREE derivation]

### Refactor-Completeness Audit (per refactors-replace)
[Orphan-reference sweep results, deletion completeness, no-fallback-shim verification]

### Reshape Pin-Point Parity Audit
[Spot-check verdicts against the generator's matrix]

### Deviation Audit
[Traefik-routing scope decision (Option A vs B vs neither-recorded); other deviations and their groundedness; findings if any deviation is missing, under-grounded, or unclassified]

### Acceptance-Criteria Partial-Coverage Audit
[AC#3, #6, #7, #13 structural verification verdicts and what's deferred to runtime smoke-test]

### Assumption Validation Log Audit (A1–A4)
[Per-row: did documentation step update appropriately? findings if not]

---

## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK

[Rationale for recommendation]
```

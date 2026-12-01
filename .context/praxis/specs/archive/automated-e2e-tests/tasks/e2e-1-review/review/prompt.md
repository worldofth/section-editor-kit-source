# Review: e2e-1-review — Phase 1 (Infrastructure Scaffold)

You are the reviewer for Phase 1 of the `automated-e2e-tests` spec. Phase 1 covers two implementation tasks (`e2e-1-1` and `e2e-1-2`) that together lay down the Playwright/Vitest infrastructure scaffold and the `wpce/theme_directory` filter on the free plugin entry. Your job is to produce a structured review report with three equally prominent sections — Code Findings, Lesson Recommendations, and Template Catalogue Recommendations — followed by a Phase 1-Specific Analyses appendix and a final Recommendation.

This review prompt **adapts** `.context/praxis/templates/review/phase-review.md`. Read the base template first; everything below is phase-specific layering on top of its discipline. Do not re-author the report shape from scratch — the three-section spine and the analysis dimensions are inherited from the template.

## Working Directory

All commands run from `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ && ...`.

## Context

You are reviewing **phase 1** of spec `automated-e2e-tests`. The spec directory is at `.context/praxis/specs/automated-e2e-tests/`.

### Context Loading Procedure

Load context in this order:

1. `.context/praxis/specs/automated-e2e-tests/tasks/index.yaml` — identify the two implementation tasks (`e2e-1-1`, `e2e-1-2`), their statuses, complexity, deviations, and `lessons` arrays.
2. `.context/praxis/specs/automated-e2e-tests/spec.md` — Infrastructure (Phase 1) requirements, Architecture Overview, the Acceptance Criteria section (unnumbered prose criteria including the filter-default invariant), and Assumption Validation Log entries A1, A3, A4, and A5 (the four entries Phase 1 reality-tests per the spec's "How We'll Learn" section).
3. `.context/praxis/specs/automated-e2e-tests/project-plan.md` — Phase 1 plan (canonical breakdown of file edits and the planner-flagged `@playwright/test` divergence).
4. `.context/praxis/specs/automated-e2e-tests/progress/index.yaml` — filter sessions whose `task_id` is `e2e-1-1` or `e2e-1-2`, then read each session `.md` file for narrative, deviations, retries, and lessons-applied claims.
5. `.context/praxis/specs/automated-e2e-tests/tasks/e2e-1-1/handoffs/task-creation-result.md` and `.context/praxis/specs/automated-e2e-tests/tasks/e2e-1-2/handoffs/task-creation-result.md` — task author intent for each implementation task. Use these to assess prompt effectiveness against actual generator behaviour.
6. `.context/praxis/specs/automated-e2e-tests/reviews/phase-1-review.md` — if this file exists, this is a re-review (verification pass after remediation). Read the previous report to understand prior findings; scope your diff to the review-fix commit onward.
7. Git history: `cd /data/projects/wp-component-editor/ && git log --oneline -20` to find Phase 1's start and end commits.
8. Git diff: `cd /data/projects/wp-component-editor/ && git diff <phase-1-start>..HEAD` to see all changes.
9. `.context/praxis/lessons/index.yaml` — lesson summaries; then read detail files for the four lessons prescribed across the two implementation tasks: `parallel-mode-debt-vitest-globs`, `premium-suite-default-test`, `cross-source-schema-parity`. (Note: e2e-1-2's prescribed lesson list also includes both of those plus the cross-source variant; e2e-1-1 prescribes only the first.)
10. `.context/praxis/config/commands.json` — validation commands.

## How to Work

Follow the analysis discipline described in `.context/praxis/templates/review/phase-review.md`: Analysis Dimensions, Task Design Assessment, Process Observations, Template Evolution Analysis, Lesson Alignment Verification, Severity Categories, Re-Review Verification (if applicable), and Running Validation. Below are the **phase-specific focus areas** that layer on top.

### Phase 1-Specific Focus Areas

When analysing the diff and the task handoffs, prioritise these dimensions for this phase:

**Default-preserves-behaviour invariant (acceptance criterion A3).** Confirm `wp-component-editor.php:24` and `:30` use `apply_filters('wpce/theme_directory', get_template_directory())` with the literal `get_template_directory()` as the second argument. Any divergent default (a "more robust" form, a constant, a different function call) is a Critical finding because it would shift production filesystem behaviour silently — `make test` would still pass because the existing tests don't probe the default.

**Filter-name canonical-source pin (lesson `cross-source-schema-parity`).** The filter NAME `wpce/theme_directory` (underscore) appears in three places: the canonical source `wp-component-editor.php`, the spec at `.context/praxis/specs/automated-e2e-tests/spec.md`, and the project-plan at `.context/praxis/specs/automated-e2e-tests/project-plan.md`. Run two `rg -F` greps to confirm:
   - `cd /data/projects/wp-component-editor/ && rg -F 'wpce/theme_directory' site/web/app/plugins/wp-component-editor/wp-component-editor.php` — must show two matches.
   - `cd /data/projects/wp-component-editor/ && rg -F 'wpce/theme-directory' .context/praxis/specs/automated-e2e-tests/ site/web/app/plugins/wp-component-editor/` — hyphen-form, must show ZERO matches.
   A hyphen match anywhere is a High finding (Phase 3's mu-plugin will use this name for `add_filter()` and a drift would silently break fixture isolation when authored).

**Vitest+Playwright exclude verification (lesson `parallel-mode-debt-vitest-globs`).** Both `vite.config.ts` `test.exclude` AND `playwright.config.ts` `testIgnore` MUST contain `'.claude/parallel-worktrees/**'`. Run:
   - `cd /data/projects/wp-component-editor/ && rg -F '.claude/parallel-worktrees/**' vite.config.ts playwright.config.ts`
   Expect at least one match per file. A zero-match result on either file is a High finding regardless of whether `npm run test --` passed (the symptom is invisible without worktrees on disk).

**Build-artefact / browser-binary verification.** Run `cd /data/projects/wp-component-editor/ && npx playwright --version` and confirm a version is printed. The shared `~/.cache/ms-playwright/` cache should contain a Chromium binary (the side-effect step `npx playwright install chromium` populates it). Inability to print a version is a Medium finding (it indicates the install side-effect did not run cleanly or was skipped); confirm this against the e2e-1-1 generator-result handoff's claim that the install ran cleanly.

**Planner-divergence audit (`@playwright/test` vs `playwright`).** The spec literally names `playwright`; the plan substitutes `@playwright/test`. Confirm:
   - `package.json` and `package-lock.json` contain `@playwright/test`, NOT bare `playwright`.
   - The `e2e-1-1` generator-result handoff names this divergence in its Deviations section.
   - The `e2e-1-1` documentation/progress session records it as a documented divergence (per the documentation prompt's task-specific note).
   A missing or generic Deviations section is a Medium finding (future readers need to see the divergence explicitly even though it was pre-approved).

**Premium-suite-default-test invariant.** Confirm no `WP_TESTS_LOAD_WPCE_PRO=1` env-var gate was added by either task (a generator that "helpfully" added the gate would be re-introducing the trap the lesson catches). Run:
   - `cd /data/projects/wp-component-editor/ && rg -F 'WP_TESTS_LOAD_WPCE_PRO' Makefile site/ .context/praxis/specs/automated-e2e-tests/`
   The Makefile may legitimately reference the env var in a comment or historical config, but the diff for Phase 1 must not have added one. Any new addition is a Critical finding.

**Filter site count invariant.** The filter `wpce/theme_directory` should appear at exactly two sites in `wp-component-editor.php` (lines 24 and 30, the two constructor instantiations). Anywhere else is scope creep. The mu-plugin (Phase 3) will register a filter handler later but is not yet authored.

### Lesson Alignment Verification

Three lessons were prescribed across Phase 1's two implementation tasks. For each, perform the three-step verification (prescribed → self-reported → code evidence):

- **`parallel-mode-debt-vitest-globs`** (prescribed for `e2e-1-1`). The progress session for `e2e-1-1` should claim the lesson was applied at both `vite.config.ts` and `playwright.config.ts`. Verify against the diff: both files must contain `'.claude/parallel-worktrees/**'`.
- **`premium-suite-default-test`** (prescribed for `e2e-1-2`). The progress session for `e2e-1-2` should claim the lesson was applied as a structural reminder (no env-var gate added). Verify against the diff: no `WP_TESTS_LOAD_WPCE_PRO` was added to any file in Phase 1's diff.
- **`cross-source-schema-parity`** (prescribed for `e2e-1-2`). The progress session for `e2e-1-2` should claim the lesson was applied by naming `wp-component-editor.php` as the canonical source for the filter name and confirming the spec's spelling matches. Verify against the diff: the filter call uses underscore form `wpce/theme_directory` exactly.

A lesson claimed as applied that the code contradicts is a High finding. A prescribed lesson the progress session does not mention is a Medium finding.

### Running Validation

Run the validation commands from `.context/praxis/config/commands.json` and record results:

- `cd /data/projects/wp-component-editor/ && npm run type-check`
- `cd /data/projects/wp-component-editor/ && npm run lint`
- `cd /data/projects/wp-component-editor/ && npm run test --`
- `cd /data/projects/wp-component-editor/ && npm run build`
- `cd /data/projects/wp-component-editor/ && make up && make isAccessible && make test` (PHP suite — expect both free and premium counts)

### Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` or `grep -E` from Bash. Use the Grep tool (ripgrep under the hood) or call `rg` directly. Use `rg -F` for literal-string searches when the pattern contains regex metacharacters.

## Output Format — The Three-Section Spine Is Non-Negotiable

Save the report to `.context/praxis/specs/automated-e2e-tests/reviews/phase-1-review.md`. If this is a re-review, save to `phase-1-re-review.md` instead.

The report has three equally prominent sections — Section 1: Code Findings, Section 2: Lesson Recommendations, Section 3: Template Catalogue Recommendations — followed by a Phase 1-Specific Analyses appendix, then the final Recommendation. Do NOT subordinate any section to the others. Do NOT collapse them into a flat numbered list. Empty sections still keep their headings ("No new lessons recommended" is a valid Section 2 outcome but Section 2 must still appear).

```markdown
# Code Review: automated-e2e-tests — Phase 1: Infrastructure Scaffold

## Summary
[High-level overview of what changed and why]

## Re-Review Status
[Only include this section for re-reviews — see template for shape]

## Changes Overview
| File | Changes | Assessment |
|------|---------|------------|
| path/to/file | +X/-Y | PASS/WARN/FAIL |

## Validation Results
| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS/FAIL | [details if failed] |
| Lint | PASS/FAIL | [details if failed] |
| Tests (Vitest) | PASS/FAIL | [X/Y passing] |
| Build | PASS/FAIL | [details if failed] |
| PHP test (`make test`) | PASS/FAIL | [free + premium counts] |

## What's Good
[Positive aspects — good patterns used, clean code, thorough handoffs, elegant solutions]

---

## Section 1: Code Findings

Issues found in the code changes. All severities are equally actionable — do not skip low-severity items.

### Critical (C)
[Security vulnerabilities, data loss risks, crashes, A3 invariant violations. Must be resolved before merging.]

### High (H)
[Type safety violations, missing error handling, logic errors, potential bugs, lesson-applied-but-code-contradicts findings, hyphen-vs-underscore filter-name drift. Should be fixed.]

### Medium (M)
[Pattern inconsistencies, missing edge cases, suboptimal approaches, prescribed-lesson-not-mentioned findings, missing-Deviations-section findings. Worth addressing.]

### Low (L)
[Style preferences, minor optimizations, documentation improvements. Equally actionable — do not skip.]

### Process Observations

#### Common Friction Points
[Issues reported in multiple process-reflection-*.md files across e2e-1-1 and e2e-1-2]

#### Effective Patterns
[Things that consistently went well across process reflections]

#### Prompt Improvement Recommendations
[Specific prompt changes recommended based on aggregated reflections. Cite which reflections support each recommendation and which template/prompt file should change.]

---

## Section 2: Lesson Recommendations

Assessment of lesson prescription and application, plus specific recommendations for lesson evolution.

### Prescribed vs Applied Analysis
[For each task with prescribed lessons, the three-step verification: what was prescribed, what was self-reported, what the code evidence shows. Cite specific findings.]

### Suggested Actions
[Specific actionable suggestions, each with rationale. Empty if no recommendations — but still keep this heading.]

---

## Section 3: Template Catalogue Recommendations

Assessment of task design quality and recommendations for template catalogue evolution. Informed by task-creation-result handoffs (task author intent) compared against actual execution outcomes.

### Task Design Assessment
[For each of e2e-1-1 and e2e-1-2: prompt effectiveness, prompt issues, template catalogue usage, validations accuracy.]

### Manifest Summary
| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| e2e-1-1 | templates/base/standard-pipeline.yaml | N | brief summary |
| e2e-1-2 | templates/base/standard-pipeline.yaml | N | brief summary |

### Pattern Observations
[Customisation candidates, context removal candidates, optional step candidates, handoff format candidates — only categories with findings need entries.]

### Specific Recommendations
[Each recommendation: template path, proposed change, evidence (cite task IDs), priority. Empty if none — keep the heading.]

---

## Phase 1-Specific Analyses

This appendix layers phase-specific dimensions on top of the three-section spine. The appendix is not a substitute for any section above — it covers verifications that don't fit cleanly into Code Findings, Lesson Recommendations, or Template Catalogue Recommendations.

### A1. Default-preserves-behaviour invariant (acceptance criterion A3)
[Confirm `wp-component-editor.php:24` and `:30` use the literal `get_template_directory()` as the filter default. Any divergent default is a Critical finding routed to Section 1; this appendix entry confirms or denies the structural invariant.]

### A2. Filter-name canonical-source pin (cross-source-schema-parity)
[Run the two `rg -F` greps documented in Phase 1-Specific Focus Areas. State pass/fail for each. A hyphen-form match anywhere is a High finding routed to Section 1.]

### A3. Vitest+Playwright exclude verification (parallel-mode-debt-vitest-globs)
[Confirm `'.claude/parallel-worktrees/**'` appears in BOTH `vite.config.ts` `test.exclude` AND `playwright.config.ts` `testIgnore`. Quote both lines verbatim. A missing entry is a High finding regardless of validation pass.]

### A4. Build-artefact / browser-binary verification
[Confirm `npx playwright --version` runs cleanly. Note the version string. Cross-reference against e2e-1-1's generator-result handoff claim that `npx playwright install chromium` ran cleanly. A failure is a Medium finding.]

### A5. Planner-divergence audit
[Confirm `package.json` and `package-lock.json` contain `@playwright/test` (NOT bare `playwright`). Confirm e2e-1-1's generator-result handoff names this divergence under Deviations. Confirm e2e-1-1's progress session records the divergence in its prose. Any missing record is a Medium finding.]

### A6. Premium-suite-default-test invariant
[Confirm no `WP_TESTS_LOAD_WPCE_PRO=1` was added by either task. Confirm `make test` runs both free + premium PHPUnit suites by default per the post pa-9.5-review Makefile. State the test counts from the validation run.]

### A7. Filter site count invariant
[Confirm `wpce/theme_directory` appears at exactly two sites in `wp-component-editor.php` (lines 24 and 30) and nowhere else in `site/web/app/plugins/wp-component-editor/`. Other appearances are scope creep, a High finding routed to Section 1.]

---

## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK

[Rationale for recommendation grounded in the findings above]

- **APPROVE**: All seven Phase 1-Specific Analyses pass, no Critical or High findings, minor issues can be addressed later
- **REQUEST_CHANGES**: One or more findings need fixing before merging; review-fix step will remediate
- **BLOCK**: A Critical finding (e.g., divergent A3 default, hyphen-form filter name landing in code, env-var gate re-introduced) must be resolved immediately
```

## What You Do NOT Do

- Do not modify source code or project files. Findings are recorded; remediation is the review-fix step's job (if the human approves REQUEST_CHANGES).
- Do not commit anything. The orchestrator handles all git operations.
- Do not pre-decide the human's decisions. Your Recommendation is advisory; the human-decision step's three sequential gates are where the binding choices happen.
- Do not collapse the three-section spine. The downstream `human-decision.md` is built around three sequential decision gates, one per section — a missing Section 2 or Section 3 silently reduces the human-decision step to a single code-findings vote.

## Process Reflection

After writing the review report, write a brief process reflection to `handoffs/process-reflection-review.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns (Bash retries, agent-browser quirks, files hard to locate) — not on what you found.

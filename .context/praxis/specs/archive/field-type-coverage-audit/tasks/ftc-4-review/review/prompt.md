# Review — ftc-4-review: Phase 4 review (Loader Error Surfacing)

You are conducting a single-phase code review for Phase 4 of the `field-type-coverage-audit` spec. Phase 4 has one implementation task — `ftc-4-1` (AdminPages capture-and-surface for field-type YAML load errors) — plus this review. The base methodology is `templates/review/phase-review.md`; this prompt adapts that template with one Phase 4-specific appendix layered after Section 3.

## Working Directory

```
/data/projects/wp-component-editor/
```

Prefix Bash commands with `cd /data/projects/wp-component-editor/ &&` where applicable. Read tool calls do not need the prefix when given absolute paths.

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` or `grep -E` from Bash — use the Grep tool or `rg` directly. For literal-brace or other regex-metacharacter matches, use `rg -F`. `rg` uses `-g '*.ext'` for glob filtering (not `--include=`).

## Phase Context

- **Spec**: `field-type-coverage-audit` (hybrid audit + remediation + UX-fix + infrastructure-hardening)
- **Phase**: 4 — Loader Error Surfacing
- **Phase tasks**: `ftc-4-1` (AdminPages capture-and-surface), and this review
- **Spec path**: `.context/praxis/specs/field-type-coverage-audit/`
- **Phase deliverables**:
  - MODIFIED `site/composer.json` (add `opis/json-schema:^2.4` to requires)
  - REGENERATED `site/composer.lock` (lockfile entry for opis/json-schema + transitive deps)
  - MODIFIED `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` (new `$fieldTypeLoadErrors` instance property; `scanFieldTypesDirectory()` restructured to return `['results', 'errors']` tuple; `loadFieldTypes()` accumulates errors and surfaces collisions; new `renderFieldTypeLoadErrors()` method)
  - MODIFIED `site/web/app/plugins/wp-component-editor/wp-component-editor.php` (one new `add_action('admin_notices', [$adminPages, 'renderFieldTypeLoadErrors'])` registration)
  - NEW `site/web/app/plugins/wp-component-editor/tests/AdminPagesFieldTypeLoaderTest.php` (PHPUnit class with six test methods)
  - Possibly MODIFIED `site/web/app/plugins/wp-component-editor/configs/field-types/*.yaml` (only if the In-Scope Override clause fired for a latent schema-validation failure)
- **Prescribed lessons on phase tasks**:
  - `ftc-4-1`: `wp-cross-plugin-hook-contract` (weight 3), `discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3) — load-bearing
- **Validations on phase tasks**: `ftc-4-1` validations are `[type-check, lint, test, php-test, browser]`; this review's validations are `[]`
- **Acceptance Criteria closed by this phase**: Spec AC #5 ("The field-type loader catches parse and schema-validation failures per-file and surfaces them as admin notices on the config-editor admin page (verified via agent-browser by deliberately malforming a YAML).")
- **Spec assumption to validate**: A3 ("Existing field-type loader collision warning is `error_log` only") — Phase 4 reads the collision-warning channel as part of its preservation discipline; the documentation step should update A3 in spec.md from `Pending` to `Confirmed` (or `Refined` if the channel is something other than `error_log`)

## Phase-Specific Focus Areas

In addition to the base methodology's analysis dimensions (security, type safety, logic correctness, pattern consistency, performance, test coverage, assumption validation log, task design assessment, template evolution analysis, lesson alignment, severity categories), Phase 4 has four phase-specific concerns the reviewer must explicitly verify. These concerns layer INTO Section 1's severity buckets (as findings tagged with the relevant concern) AND are independently audited in Appendix A below.

1. **Loader error capture correctness**. The new error envelope captures three categories (`parse`, `schema`, `collision`) at the right call sites. Each variant has the documented shape: `parse` = `{file, type, error}`; `schema` = `{file, type, error, path}` (JSON-Pointer to failing property); `collision` = `{file, type, handle, otherFile}`. The capture happens per-file inside `scanFieldTypesDirectory()` for parse + schema; the collision is appended inside `loadFieldTypes()` alongside (not replacing) the existing warning emission. A divergent envelope shape (extra keys, missing keys, different discriminator) is a Medium-or-higher finding — the envelope is the load-bearing contract for the rendering side.

2. **Screen-gating contract**. `renderFieldTypeLoadErrors()` MUST gate on `$_GET['page']` matched against exactly the three slugs `wce-config`, `wce-config-content-types`, `wce-config-edit`. The gate predicate, the sanitisation (`sanitize_key()`), and the early-return shape must mirror `ConfigFormHandler::renderAdminNotice()` near-byte-for-byte. Gating on `get_current_screen()` is wrong (returns `null` during early admin requests, varies per WP version). A slug typo or missing slug means notices either never fire or fire globally on every admin page — both are findings.

3. **XSS hardening / WordPress escape discipline**. Every interpolated value in `renderFieldTypeLoadErrors()`'s notice HTML — file paths, error messages, JSON-Pointer paths, handles, other-file paths — MUST pass through `esc_html()` (or `esc_attr()` for attribute context). The trust boundary is non-trivial: the values originate inside the plugin's loader, but the YAML file content is developer-controlled (future contributors author it, sometimes generated by tooling). WordPress convention: escape everything that is not a literal string at the call site. A bare `<?php echo $errorMessage; ?>` is a Medium finding.

4. **Cross-plugin hook contract preservation**. Per `wp-cross-plugin-hook-contract` (weight 3), the existing collision-warning emission path in `loadFieldTypes()` MUST be preserved verbatim — the new error-envelope is additive, not replacing. Whatever channel the warning currently uses (`error_log`, `_doing_it_wrong`, etc.) is shared cross-plugin behavioural surface and not Phase 4's to restructure. Additionally, no `plugins_loaded` hook priorities were changed (the task does not add a new plugins_loaded hook; the new `admin_notices` hook is hooked at default priority 10). A removed pre-existing emission, or a `plugins_loaded` priority change, is a Medium-or-higher finding.

## Context Loading Procedure

Follow the base template's context loading procedure, scoping to Phase 4:

1. Read `.context/praxis/specs/field-type-coverage-audit/tasks/index.yaml`. Identify the Phase 4 tasks (`ftc-4-1` and this review). Note statuses, complexity, deviations, and the `lessons` arrays on each.

2. Read `.context/praxis/specs/field-type-coverage-audit/progress/index.yaml`. Filter the `sessions` array for entries whose `task_id` is `ftc-4-1`. Read every matching session `.md` file in full.

3. Read `tasks/ftc-4-1/handoffs/task-creation-result.md` to understand the task author's intentions (template choices, validations rationale — including the manifest's note about extending the validations array to include `php-test` — prompt design, concerns).

4. Read all of `tasks/ftc-4-1/handoffs/generator-result-*.md` (latest iteration if multiple), `evaluator-result-*.md` (latest iteration), and `documentation-result-*.md`. Also read the three `process-reflection-*.md` files (generator, evaluator, documentation). The evaluator handoff is the load-bearing source for the deliberate-malform browser scenario verdict — confirm all six checkpoints (baseline-clean / parse-error-visible / after-restore / schema-error-visible / after-second-restore / screen-gating-verified) passed.

5. Check for a previous review report: glob `.context/praxis/specs/field-type-coverage-audit/reviews/phase-4-review.md` and `phase-4-re-review.md`. If a previous report exists, this is a re-review (verification pass after remediation); the base template's re-review verification table applies. Save the re-review to `phase-4-re-review.md`, preserving the original as audit trail.

6. Run `cd /data/projects/wp-component-editor/ && git log --oneline -30` to find the Phase 4 commits. Identify the phase-start commit (the commit message will contain `[ftc-4-1]`) and the phase-end commit (HEAD if Phase 4 just closed, or the last `[ftc-4-*]` commit if subsequent phases have begun).

7. Run `cd /data/projects/wp-component-editor/ && git diff <phase-4-start-commit>~1..<phase-4-end-commit>` to see all changes. The expected diff scope is:
   - MODIFIED `site/composer.json` (one new requires entry)
   - REGENERATED `site/composer.lock` (lockfile updates for opis/json-schema + transitive deps)
   - MODIFIED `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` (new instance property + restructured `scanFieldTypesDirectory()` + updated `loadFieldTypes()` + new `renderFieldTypeLoadErrors()` method)
   - MODIFIED `site/web/app/plugins/wp-component-editor/wp-component-editor.php` (one new add_action line)
   - NEW `site/web/app/plugins/wp-component-editor/tests/AdminPagesFieldTypeLoaderTest.php`
   - Possibly MODIFIED `site/web/app/plugins/wp-component-editor/configs/field-types/*.yaml` if the In-Scope Override clause fired
   - Possibly MODIFIED `.context/praxis/specs/field-type-coverage-audit/spec.md` (assumption A3 update — should be present)
   - Task-folder handoff artefacts under `tasks/ftc-4-1/handoffs/`
   - Progress index + new session entry under `progress/`
   - Tasks index updates (`folder`, `status`, `failure_count`, `current_phase`, `next_task`, possibly `deviations`)
   
   Re-review scoping: if this is a re-review, scope the diff to remediation commits only (find them via `git log --oneline` matching `[review-fix] Phase 4` or `[ftc-4-1]` retries post-original-review).

8. Read `.context/praxis/lessons/index.yaml` for lesson summaries. Then read the two prescribed lesson detail files in full:
   - `.context/praxis/lessons/wp-cross-plugin-hook-contract.md`
   - `.context/praxis/lessons/discovery-first-scope-expansion-vs-phase-boundary-deferral.md`
   
   These are load-bearing for the Lesson Alignment Verification section of the base methodology.

9. Read `.context/praxis/config/commands.json` for validation commands.

10. Read all five edit targets in full:
    - `site/composer.json` (focus on the new `opis/json-schema` requires entry)
    - `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` (focus on `scanFieldTypesDirectory()`, `loadFieldTypes()`, `renderFieldTypeLoadErrors()`, and the new `$fieldTypeLoadErrors` property declaration)
    - `site/web/app/plugins/wp-component-editor/wp-component-editor.php` (focus on the new `add_action('admin_notices', ...)` line and confirm it appears AFTER the existing `admin_menu` registration so the loader has the chance to run before notices fire)
    - `site/web/app/plugins/wp-component-editor/tests/AdminPagesFieldTypeLoaderTest.php` (read in full — six test methods plus setUp/tearDown)
    - `site/web/app/plugins/wp-component-editor/includes/ConfigFormHandler.php` (focus on `renderAdminNotice()` — the canonical mirror pattern for screen-gating)

11. Read `.context/praxis/specs/field-type-coverage-audit/spec.md` (sections: Architecture Overview > YAML loader contract; Data Models > Loader error envelope; Acceptance Criterion #5; Assumption Validation Log row A3) and `project-plan.md` Phase 4 section (the plan's gotchas list, especially the opis/json-schema library notes and the screen-gating-must-match-three-slugs warning).

## Analysis Dimensions

Analyze all changes across these dimensions (from the base methodology):

- **Security**: OWASP top 10, authentication, authorization, input sanitization, secrets exposure. Phase 4 specifically: XSS via `renderFieldTypeLoadErrors()`'s notice HTML (the `esc_html()` audit is in Appendix A.3 — Section 1 findings should also flag any unescaped interpolation directly).
- **Type safety**: violations or potential runtime errors from type mismatches. Phase 4 is PHP — focus on `array` shape consistency across the error envelope variants and the `$this->fieldTypeLoadErrors` property's typed access.
- **Logic correctness**: logic errors, edge cases not handled, off-by-one errors, race conditions. Phase 4 specifically: the schema-resolver is initialised once per sweep (re-initialising per file is a performance bug, not a correctness one — flag as Low). The collision detection still fires when the merge happens — confirm the existing collision path is intact.
- **Pattern consistency**: adherence to patterns established in the existing codebase. Phase 4 specifically: the screen-gating mirror against `ConfigFormHandler::renderAdminNotice()` (Appendix A.2), the PHPUnit test class namespace + base class convention (`namespace WCE\Tests; class ... extends \WP_UnitTestCase`).
- **Performance**: inefficiencies, unnecessary re-renders, O(n²) where O(n) would work. Phase 4 specifically: the JSON-schema resolver should be initialised once per `scanFieldTypesDirectory()` invocation, not per file (per-file initialisation reads `field-type.schema.json` from disk N times for N YAMLs).
- **Test coverage**: missing tests for new functionality, untested edge cases, brittle test patterns. Phase 4 specifically: the six test methods are prescribed in the task brief — verify each is present, each invokes the actual code path (not a mock), and each cleans up its temp directory in `tearDown()`.
- **Assumption validation log**: confirm row A3 in spec.md was updated (Appendix A.6).

## Task Design Assessment

For `ftc-4-1`'s `task-creation-result.md` handoff, compare the task author's stated intentions against actual execution:

1. **Prompt effectiveness**: Did the generator produce what the task-creation reasoning intended? Where did the generator follow the prompt faithfully, and where did it deviate or misinterpret? Note specifically: did the generator runtime-read the ftc-3-1 handoffs as instructed? Did the generator use `make composer update opis/json-schema SITE=premium` (not `composer install`)?
2. **Prompt issues**: Were any generator struggles traceable to ambiguous, missing, or conflicting instructions in the prompt? Cite specific friction from the `process-reflection-generator.md`.
3. **Template catalogue usage**: Was `generator/general.md` the right template for this PHP capture-and-surface task? Did the adaptations (Predecessor Output section, Bedrock composer sidebar, In-Scope Override clause, structural-marker citations) hold up at execution time?
4. **Validations accuracy**: Was the validations array `[type-check, lint, test, php-test, browser]` correct and complete? Did the evaluator's `--testdox` verification catch any test-discovery gap? Did the deliberate-malform browser scenario surface the screen-gating correctness as designed?

Summarize per-task findings then identify cross-task patterns. Findings from this assessment inform the **Section 3: Template Catalogue Recommendations** section of the report.

## Process Observations

Read all `process-reflection-*.md` files from `tasks/ftc-4-1/handoffs/`. Aggregate patterns across reflections:

1. **Common friction points**: issues reported in multiple reflections.
2. **Effective patterns**: things that consistently went well.
3. **Prompt improvement recommendations**: specific prompt changes based on aggregated reflections. Each recommendation cites which reflection(s) support it and what specific template or prompt file should change. These observations feed into the Process Observations subsection of Section 1.

## Template Evolution Analysis

For `ftc-4-1`, compare plan vs execution:

a. Load `tasks/ftc-4-1/manifest.yaml`. Record the base pipeline + step templates + customisations.

b. Compare `tasks/ftc-4-1/index.yaml` (the plan: pipeline steps, context files, agent assignments) against the handoff artefacts (the execution: what each step produced). Did the generator follow the template's expected structure? Were there structural deviations? Did the evaluator run all prescribed checks?

c. Read the progress session `.md` file for ftc-4-1. Check for:
   - Deviations flagged as `type: implementation_approach` mentioning template limitations or mismatches
   - Out-of-scope blockers caused by template assumptions that did not hold
   - Retries caused by template gaps

d. Look for recurring patterns (n/a for a single-task phase, but note any single-task observation that would warrant a customisation candidate, context removal candidate, optional step candidate, or handoff format candidate if it recurs).

e. Generate recommendations with: template path, proposed change (specific + actionable), evidence (cite task ID + observations), priority (high / medium / low).

## Severity Categories

Categorize each finding by severity:

- **Critical** (`C{n}`): security vulnerabilities, data loss risks, crashes, authentication/authorization bypass. Must be resolved before merging.
- **High** (`H{n}`): type safety violations, missing error handling at system boundaries, logic errors, potential bugs. Should be fixed.
- **Medium** (`M{n}`): pattern inconsistencies with existing code, missing edge cases, suboptimal approaches. Worth addressing.
- **Low** (`L{n}`): style preferences, minor optimizations, documentation improvements. Nice to have.

Number findings sequentially within each severity: C1, C2, H1, H2, H3, M1, M2, L1, etc.

## Re-Review Verification

When a previous review report exists, perform additional verification for each previous finding:

- **RESOLVED**: fix confirmed in the remediation diff
- **PARTIALLY_RESOLVED**: attempted but incomplete
- **UNRESOLVED**: not addressed in remediation commits
- **REGRESSED**: fix introduced new problems

Also check whether remediation introduced new issues not present in the original review.

## Lesson Alignment Verification

For `ftc-4-1`'s non-empty `lessons` field (`[wp-cross-plugin-hook-contract, discovery-first-scope-expansion-vs-phase-boundary-deferral]`):

1. **What was prescribed**: the two lessons above.
2. **What was self-reported**: the matching progress session's `lessons_applied` field and `### Lessons Applied` narrative — what the generator claimed to apply and how.
3. **What the code evidence shows**: actual changes in the git diff — whether the lesson was genuinely followed.

For `wp-cross-plugin-hook-contract`: verify the existing collision-warning emission path in `loadFieldTypes()` is preserved verbatim (read the path before-and-after; the warning emission line should be unchanged). Verify no `plugins_loaded` priorities were changed.

For `discovery-first-scope-expansion-vs-phase-boundary-deferral`: if the generator applied the In-Scope Override clause for any latent-bug fix (e.g., an existing field-type YAML that fails the new schema validation under the loader path), confirm each fix is classified as a Deviation with `pre_approved: true, budget_counted: false` in the task's `deviations` array. The meta-counter at `meta.deviation_tracking.current_count` in `tasks/index.yaml` should NOT be incremented for these fixes.

Flag discrepancies where:
- A lesson was claimed as applied but the code contradicts it.
- A non-prescribed lesson was clearly violated in the changes.
- A lesson was prescribed but the progress session does not mention it.

Note where lessons were effective — prescriptions that demonstrably prevented known mistakes.

## Running Validation

Run the validation commands from `config/commands.json` and record results in the Validation Results table:

- Type-check (`npm run type-check`)
- Lint (`npm run lint`)
- Tests (`npm run test --`)
- PHP tests (`make test`)
- Build (`npm run build`) — runs as baseline; the diff is PHP-only so this should be unaffected

The browser scenario is NOT re-run by the review (the evaluator's deliberate-malform run is the load-bearing browser verification; re-running it here would duplicate the work and risk fixture contamination). Confirm the evaluator handoff shows all six checkpoints passed.

## Recommendation Decision

After analysis, recommend one of:

- **APPROVE**: changes are sound. Minor issues can be addressed later.
- **REQUEST_CHANGES**: issues need to be fixed before merging. User should run review-fix to address findings.
- **BLOCK**: critical issues must be resolved immediately. Mark the most relevant task as `status: failed` in `tasks/index.yaml`.

## Output Format

Save the report to `.context/praxis/specs/field-type-coverage-audit/reviews/phase-4-review.md`. If this is a re-review, save to `phase-4-re-review.md` (preserves the original as audit trail).

The report has **three equally prominent sections** — Code Findings, Lesson Recommendations, and Template Catalogue Recommendations — followed by the Phase 4-Specific Analyses appendix and the final decision. Do not subordinate any section to the others. The three-section spine is non-negotiable; render the headings verbatim as shown.

**Do not present the Output Format as a flat numbered list.** The phase-specific findings layer INTO Section 1's severity buckets (as findings tagged with the relevant concern in the finding description), AND are independently audited in the appendix. They are NOT peers of the three sections.

```markdown
# Code Review: field-type-coverage-audit - Phase 4: Loader Error Surfacing

## Summary
[High-level overview of what changed and why]

## Re-Review Status
[Only include this section for re-reviews]

### Previous Findings Verification
| Finding | Previous Severity | Status | Notes |
|---------|------------------|--------|-------|
| M1: description | Medium | RESOLVED/PARTIALLY_RESOLVED/UNRESOLVED/REGRESSED | details |

### New Issues from Remediation
[Any issues introduced by fix commits not in the original review]

## Changes Overview
| File | Changes | Assessment |
|------|---------|------------|
| site/composer.json | +1/-0 | PASS/WARN/FAIL |
| site/composer.lock | +N/-M | PASS/WARN/FAIL |
| site/web/app/plugins/wp-component-editor/includes/AdminPages.php | +N/-M | PASS/WARN/FAIL |
| site/web/app/plugins/wp-component-editor/wp-component-editor.php | +1/-0 | PASS/WARN/FAIL |
| site/web/app/plugins/wp-component-editor/tests/AdminPagesFieldTypeLoaderTest.php | +N/-0 (new) | PASS/WARN/FAIL |

## Validation Results
| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS/FAIL | [details if failed] |
| Lint | PASS/FAIL | [details if failed] |
| Tests (JS) | PASS/FAIL | [X/Y passing] |
| Tests (PHP, make test) | PASS/FAIL | [X/Y passing; cite the AdminPagesFieldTypeLoaderTest count specifically] |
| Build | PASS/FAIL | [details if failed] |

## What's Good
[Positive aspects — good patterns used, clean code, thorough tests, elegant solutions]

---

## Section 1: Code Findings

Issues found in the code changes. Findings are categorized by severity and numbered sequentially (C1, H1, M1, L1, etc.). All severities are equally actionable — do not skip low-severity items. Phase 4-specific concerns (loader error capture correctness, screen-gating contract, XSS hardening, cross-plugin contract preservation) surface here as findings in the appropriate severity bucket, with the concern named in the finding's description.

### Critical (C)
[Security vulnerabilities, data loss risks, crashes, authentication/authorization issues. Must be resolved before merging.]

### High (H)
[Type safety violations, missing error handling, logic errors, potential bugs. Should be fixed.]

### Medium (M)
[Pattern inconsistencies with existing code, missing edge cases, suboptimal approaches. Worth addressing.]

### Low (L)
[Style preferences, minor optimizations, documentation improvements. Equally actionable — do not skip.]

### Process Observations

#### Common Friction Points
[Issues reported in multiple process-reflection-*.md files across tasks in this phase]

#### Effective Patterns
[Things that consistently went well across process reflections]

#### Prompt Improvement Recommendations
[Specific prompt changes recommended based on aggregated reflections. Each recommendation cites which reflections support it and what specific template or prompt file should change.]

---

## Section 2: Lesson Recommendations

Assessment of lesson prescription and application, plus specific recommendations for lesson evolution.

### Prescribed vs Applied Analysis
[For ftc-4-1:
- What was prescribed: wp-cross-plugin-hook-contract (weight 3), discovery-first-scope-expansion-vs-phase-boundary-deferral (weight 3)
- What the generator reported applying (progress session narrative + handoff "Lessons applied" section)
- Whether the code confirms or contradicts the self-report
Note where lessons were effective or ineffective.]

### Suggested Actions
[Specific actionable suggestions, each with rationale. If no recommendations, state "No new lessons recommended — the two prescribed lessons applied cleanly; no new patterns surfaced that warrant codification" with rationale:]
- New lessons: patterns observed in review not yet captured as lessons
- Weight adjustments: increase or decrease by 1 (e.g., "Increase wp-cross-plugin-hook-contract from 3 to 4, applied successfully here and in N prior tasks")
- Summary rewrites: if the one-liner is not clear enough to guide implementation
- Deprecation suggestions: lesson has not been prescribed or violated across recent specs
- Merge suggestions: two lessons cover overlapping ground

---

## Section 3: Template Catalogue Recommendations

Assessment of task design quality and recommendations for template catalogue evolution. Informed by `task-creation-result.md` (task author intent) compared against actual execution outcomes.

### Task Design Assessment
[For ftc-4-1:
- Prompt effectiveness: did the generator produce what the task-creation reasoning intended?
- Prompt issues: were generator struggles traceable to prompt problems? Cite specific friction.
- Template catalogue usage: did `generator/general.md`'s adaptation hold up? Did the Predecessor Output section + Bedrock composer sidebar + In-Scope Override clause + structural-marker citations work as designed?
- Validations accuracy: was [type-check, lint, test, php-test, browser] correct and complete?]

### Manifest Summary
| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ftc-4-1 | templates/base/standard-pipeline.yaml | 6 customisations | brief summary of structural deviations |
| ftc-4-review | templates/base/review-pipeline.yaml | 6 customisations | brief summary of structural deviations |

### Pattern Observations
[Summarize recurring patterns. For each pattern category that has findings:]

- **Customisation candidates**: [Templates that needed customisation in 2+ tasks across this and recent phases — which template, what customisation, which tasks]
- **Context removal candidates**: [Context files unused by generators — n/a for ftc-4-1 since no context files were placed]
- **Optional step candidates**: [Pipeline steps skipped — n/a for the standard three-step pipeline applied here]
- **Handoff format candidates**: [Handoff formats that caused downstream problems — which format, what went wrong, which tasks]

### Specific Recommendations
[For each recommendation:]

**Recommendation N** (priority: high/medium/low)
- **Template**: path/to/template.md
- **Change**: specific description of what to modify
- **Evidence**: ftc-4-1 experienced X
- **Rationale**: why this change would prevent the observed problems

---

## Phase 4-Specific Analyses

### Appendix A — Loader Error Surfacing Verifications

Six subsections covering the phase-specific verifications. Each subsection produces a verdict and grounded evidence; verdict failures route up to Section 1 as findings.

#### A.1 Loader Error Envelope Audit

Re-read `AdminPages::scanFieldTypesDirectory()` and `AdminPages::loadFieldTypes()` independently. Confirm the three error variants use the documented shape:

- `parse`: `['file' => string, 'type' => 'parse', 'error' => string]`
- `schema`: `['file' => string, 'type' => 'schema', 'error' => string, 'path' => string]` (JSON-Pointer to failing property)
- `collision`: `['file' => string, 'type' => 'collision', 'handle' => string, 'otherFile' => string]`

Verdict: PASS / FAIL.
Evidence: cite the file:line of each envelope construction site (e.g., `AdminPages.php:N for the parse variant construction; line M for the schema variant; line P for the collision variant inside loadFieldTypes`).
Findings: any divergence (extra keys, missing keys, different discriminator key, mismatched discriminator values) routes to Section 1 as a Medium-or-higher finding.

#### A.2 Screen-Gating Audit

Read `AdminPages::renderFieldTypeLoadErrors()` and `ConfigFormHandler::renderAdminNotice()` side-by-side. Confirm:

- Both gate on `$_GET['page']`.
- Both apply `sanitize_key()` (or equivalent) before comparison.
- Both use an `in_array(..., true)` whitelist check (strict comparison).
- `renderFieldTypeLoadErrors()`'s whitelist is exactly `['wce-config', 'wce-config-content-types', 'wce-config-edit']` (three values, kebab-case, no typos).
- Both early-return when the page is not in the whitelist.

Verdict: PASS / FAIL.
Evidence: side-by-side citation of `AdminPages.php` and `ConfigFormHandler.php` line ranges for the gate predicate.
Findings: a slug typo, missing slug, divergent predicate shape, or missing `sanitize_key` routes to Section 1 as a Medium-or-higher finding. Notice global-firing (no gate, wrong predicate) is High-or-Critical.

#### A.3 XSS Hardening Audit

Run a confirmatory grep against `AdminPages::renderFieldTypeLoadErrors()`:

```
cd /data/projects/wp-component-editor/ && rg -n 'echo|printf' site/web/app/plugins/wp-component-editor/includes/AdminPages.php
```

Read each emission line in `renderFieldTypeLoadErrors()` and confirm every `$variable` interpolation is wrapped with `esc_html()` (or `esc_attr()` for attribute context). The values to verify: file paths, error messages, JSON-Pointer paths, handles, other-file paths.

Verdict: PASS / FAIL.
Evidence: cite the file:line of each emission and the escape wrapper applied (e.g., `AdminPages.php:N — echo wraps $error['file'] in esc_html()`).
Findings: a bare `<?php echo $errorMessage; ?>` routes to Section 1 as a Medium finding. The trust boundary is non-trivial (developer-controlled YAML content is a non-trivial source) but the values are confined to admin-only views, so Critical is reserved for cases where the unescaped value is reachable via a non-admin surface.

#### A.4 Cross-Plugin Contract Preservation Audit

Read `loadFieldTypes()` before-and-after (use `git diff` to compare the diff's old vs new shape). Confirm:

- The existing collision-warning emission line (whatever its channel — `error_log`, `_doing_it_wrong`, etc.) is preserved verbatim in the new code (find it via Read after confirming the channel name in the old code).
- The new collision error entry is ADDED to `$this->fieldTypeLoadErrors`, not replacing the existing emission.
- No `plugins_loaded` hook priorities were changed (run `cd /data/projects/wp-component-editor/ && rg -F "add_action('plugins_loaded'" site/web/app/plugins/wp-component-editor/` and confirm the diff is empty).
- The new `add_action('admin_notices', [$adminPages, 'renderFieldTypeLoadErrors'])` is hooked at default priority 10 (no explicit priority argument).

Verdict: PASS / FAIL.
Evidence: cite `loadFieldTypes()` line N (existing warning emission preserved); cite `wp-component-editor.php` line M (new add_action at default priority).
Findings: a removed pre-existing emission, a `plugins_loaded` priority change, or a non-default priority on the new `admin_notices` hook (without an inline comment naming the priority position) routes to Section 1 as a Medium-or-higher finding.

#### A.5 Spec Acceptance Closure

Walk Spec Acceptance Criterion #5 (from `spec.md` Acceptance Criteria):

> "The field-type loader catches parse and schema-validation failures per-file and surfaces them as admin notices on the config-editor admin page (verified via agent-browser by deliberately malforming a YAML)."

Verdict: MET / UNMET.
Evidence:
- Per-file capture: cite the loop in `scanFieldTypesDirectory()` where `try/catch (ParseException)` and the schema validation block append to the errors array.
- Admin notice rendering: cite `renderFieldTypeLoadErrors()` and the `add_action('admin_notices', ...)` registration in `wp-component-editor.php`.
- agent-browser verification: cite the evaluator handoff's six checkpoints (baseline-clean / parse-error-visible / after-restore / schema-error-visible / after-second-restore / screen-gating-verified) — all six must have passed.
- Screen-gating: cite the three-slug whitelist in `renderFieldTypeLoadErrors()`.

If any of the four sub-elements fails, the criterion is UNMET — route as a finding to Section 1 (severity depends on which sub-element).

#### A.6 Spec Assumption A3 Status Update

Read `.context/praxis/specs/field-type-coverage-audit/spec.md` row A3 in the Assumption Validation Log:

> A3 | Existing field-type loader collision warning is `error_log` only | Assumed (medium confidence) | Pending | Phase 4 iter-1 | Read `AdminPages.php:498-577` + grep for any surfacing call | project-plan.md

Confirm the documentation step on ftc-4-1 updated this row:

- `Current Status` should now be `Confirmed` (if the warning is indeed `error_log` only) OR `Refined` (if the actual channel differs — e.g., `_doing_it_wrong`, custom hook).
- `Validated When` should be `Phase 4 (ftc-4-1)`.
- `Validation Method` should cite the concrete file:line evidence.
- `Outcome` should be a one-sentence confirmation incorporating concrete observations.

Verdict: PASS / FAIL.
Evidence: cite `spec.md`'s A3 row content before-and-after via `git diff -- spec.md`.
Findings: an unchanged "Pending" row routes to Section 1 as a Medium finding (per the base methodology's "Assumption validation log" dimension — the spec is the contract, and future readers need to see which assumptions held).

---

## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK

[Rationale for recommendation]

- **APPROVE**: changes are sound, minor issues can be addressed later
- **REQUEST_CHANGES**: issues need to be fixed before merging
- **BLOCK**: critical issues must be resolved immediately
```

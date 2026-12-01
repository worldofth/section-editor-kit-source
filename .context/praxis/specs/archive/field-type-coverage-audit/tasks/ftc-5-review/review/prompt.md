# Review — ftc-5-review: Phase 5 review (Migrate Premium YAMLs Free → Pro)

You are conducting a single-phase code review for Phase 5 of the `field-type-coverage-audit` spec. Phase 5 has one implementation task — `ftc-5-1` (Migrate 11 premium field-type YAMLs from free to pro plugin directory) — plus this review. The base methodology is `templates/review/phase-review.md`; this prompt adapts that template with one Phase 5-specific appendix layered after Section 3.

## Working Directory

```
/data/projects/wp-component-editor/
```

Prefix Bash commands with `cd /data/projects/wp-component-editor/ &&` where applicable. Read tool calls do not need the prefix when given absolute paths.

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` or `grep -E` from Bash — use the Grep tool or `rg` directly. For literal-brace or other regex-metacharacter matches, use `rg -F`. `rg` uses `-g '*.ext'` for glob filtering (not `--include=`).

## Phase Context

- **Spec**: `field-type-coverage-audit` (hybrid audit + remediation + UX-fix + infrastructure-hardening)
- **Phase**: 5 — Migrate Premium YAMLs Free → Pro
- **Phase tasks**: `ftc-5-1` (the 11-file YAML migration), and this review
- **Spec path**: `.context/praxis/specs/field-type-coverage-audit/`
- **Phase deliverables**:
  - 11 YAML files RENAMED via `git mv` from `site/web/app/plugins/wp-component-editor/configs/field-types/` to `site/web/app/plugins/wp-component-editor-pro/configs/field-types/`: post-object.yaml, taxonomy.yaml, user.yaml, menu.yaml, address.yaml, map.yaml, location.yaml, link.yaml, icon.yaml, block-padding.yaml, oembed.yaml
  - MODIFIED `package.json` (one line — `lint:config:field-types` script extended to two chained invocations covering both directories)
  - MODIFIED `.context/praxis/specs/field-type-coverage-audit/spec.md` (assumption rows A4 and A7 updated by the documentation step from Pending to Confirmed/Refined)
  - Possibly MODIFIED other paths if the A4 hardcoded-path audit surfaced In-Scope Override fixes (no production-code hits expected per task-creation-time pre-check)
- **Prescribed lessons on phase tasks**:
  - `ftc-5-1`: `refactors-replace` (weight 4), `discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3), `predecessor-scaffolding-cleanup-at-contract-shift` (weight 2), `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4) — all load-bearing
- **Validations on phase tasks**: `ftc-5-1` validations are `[type-check, lint, test, build, lint-config-field-types, browser]`; this review's validations are `[]`
- **Acceptance Criteria closed by this phase**: Spec AC #6 ("All 11 premium field-type YAMLs live in `wp-component-editor-pro/configs/field-types/`. Verified via `ls` AND via agent-browser (absent from free picker, present from premium picker).")
- **Spec assumptions to validate**: A4 ("No test/fixture hardcodes the 11 misplaced premium YAML paths") and A7 ("No React-side feature-flag filter surfaces premium field types beyond YAML discovery") — Phase 5's pre-migration audits should have resolved both; the documentation step should update rows A4 and A7 in spec.md from `Pending` to `Confirmed` (or `Refined` if the audits surfaced any hits that were classified as In-Scope Override Deviations)

## Phase-Specific Focus Areas

In addition to the base methodology's analysis dimensions (security, type safety, logic correctness, pattern consistency, performance, test coverage, assumption validation log, task design assessment, template evolution analysis, lesson alignment, severity categories), Phase 5 has four phase-specific concerns the reviewer must explicitly verify. These concerns layer INTO Section 1's severity buckets (as findings tagged with the relevant concern) AND are independently audited in Appendix A below.

1. **`refactors-replace` discipline verbatim adherence**. The 11 YAML files MUST exist only in the pro directory after the migration; the free directory MUST NOT contain any of the 11 file basenames. The `refactors-replace` lesson (weight 4) is named prominently in the prescribed lessons array — its discipline is the load-bearing constraint of this task. A file left in both locations is a refactor failure, not an additive change. Any remaining match for the 11 basenames in the free directory is a High finding because the migration's primary discipline failed.

2. **`lint:config:field-types` script ergonomics**. The `package.json` `lint:config:field-types` script must be extended to scan BOTH directories with the correct chaining: `node scripts/lint-config.js --schema=field-type <free-dir> && node scripts/lint-config.js --schema=field-type <pro-dir>`. The `&&` separator (not `;`, not `&`) is the contract — either directory failing should abort the whole gate. A separator-bug or single-directory regression is a Medium finding. The script `scripts/lint-config.js` itself MUST NOT have been extended to accept multiple directories or a glob argument — that's an out-of-scope script-shape refactor. Any modification to `scripts/lint-config.js` is a Medium-or-higher finding.

3. **Predecessor surface preservation**. Phase 5's diff is YAML moves + one package.json line. `AdminPages.php` (the Phase 4 deliverable) MUST be unchanged — specifically `loadFieldTypes()`, `scanFieldTypesDirectory()`, `renderFieldTypeLoadErrors()`, the `$fieldTypeLoadErrors` property, and the `isPremiumPluginActive()` helper all retain their post-Phase-4 shape. The prevention diagram at `.context/praxis/diagrams/architecture/field-type-addition-surface.md` MUST also be unchanged — Step 5's S5_pro node and Step 5 prose document the rule that this task enforces; they're reference material, not editable surface during enforcement. Any out-of-scope edit to these files is a High finding because Phase 5 was supposed to be data-only.

4. **Free/pro boundary correctness via asymmetric dual-site verification**. The agent-browser scenario is intentionally asymmetric: the FREE docker site MUST NOT surface the 11 migrated field types (negative verification), and the PREMIUM docker site MUST surface all 11 + the pre-existing `shortcode.yaml` (positive verification). A green test on premium alone is INSUFFICIENT — the free/pro split is the whole point of the migration. If the evaluator handoff shows only a premium-site browser check without the free-site negative verification, that's a Medium-or-higher finding because the migration's primary deliverable (closing the free/pro UX leak) was not actually verified.

## Context Loading Procedure

Follow the base template's context loading procedure, scoping to Phase 5:

1. Read `.context/praxis/specs/field-type-coverage-audit/tasks/index.yaml`. Identify the Phase 5 tasks (`ftc-5-1` and this review). Note statuses, complexity, deviations, and the `lessons` arrays on each.

2. Read `.context/praxis/specs/field-type-coverage-audit/progress/index.yaml`. Filter the `sessions` array for entries whose `task_id` is `ftc-5-1`. Read every matching session `.md` file in full.

3. Read `tasks/ftc-5-1/handoffs/task-creation-result.md` to understand the task author's intentions (template choices, validations rationale — including the manifest's note about extending the validations array to include `build` and `lint-config-field-types` — prompt design, concerns).

4. Read all of `tasks/ftc-5-1/handoffs/generator-result-*.md` (latest iteration if multiple), `evaluator-result-*.md` (latest iteration), and `documentation-result-*.md`. Also read the three `process-reflection-*.md` files (generator, evaluator, documentation). The evaluator handoff is the load-bearing source for the dual-site browser scenario verdict — confirm both scenarios (FREE negative + PREMIUM positive) passed with screenshots referenced.

5. Check for a previous review report: glob `.context/praxis/specs/field-type-coverage-audit/reviews/phase-5-review.md` and `phase-5-re-review.md`. If a previous report exists, this is a re-review (verification pass after remediation); the base template's re-review verification table applies. Save the re-review to `phase-5-re-review.md`, preserving the original as audit trail.

6. Run `cd /data/projects/wp-component-editor/ && git log --oneline -30` to find the Phase 5 commits. Identify the phase-start commit (the commit message will contain `[ftc-5-1]`) and the phase-end commit (HEAD if Phase 5 just closed, or the last `[ftc-5-*]` commit if subsequent phases have begun).

7. Run `cd /data/projects/wp-component-editor/ && git diff <phase-5-start-commit>~1..<phase-5-end-commit>` to see all changes. The expected diff scope is:
   - 11 RENAMED YAML files: free → pro for `post-object.yaml`, `taxonomy.yaml`, `user.yaml`, `menu.yaml`, `address.yaml`, `map.yaml`, `location.yaml`, `link.yaml`, `icon.yaml`, `block-padding.yaml`, `oembed.yaml`
   - MODIFIED `package.json` (one line — `lint:config:field-types` extended to two chained invocations)
   - Possibly MODIFIED `.context/praxis/specs/field-type-coverage-audit/spec.md` (assumption rows A4 and A7 update — should be present)
   - Possibly MODIFIED other paths if A4 hardcoded-path audit surfaced In-Scope Override fixes
   - Task-folder handoff artefacts under `tasks/ftc-5-1/handoffs/`
   - Progress index + new session entry under `progress/`
   - Tasks index updates (`folder`, `status`, `failure_count`, `current_phase`, `next_task`, possibly `deviations`)
   
   Re-review scoping: if this is a re-review, scope the diff to remediation commits only (find them via `git log --oneline` matching `[review-fix] Phase 5` or `[ftc-5-1]` retries post-original-review).

   **Verify the diff shows RENAMES, not delete-and-add pairs.** Git's rename detection should classify each of the 11 files as `R` (renamed). If you see `D` + `A` pairs instead, the generator used `mv` + `git add` instead of `git mv` — High finding because the file history is lost.

8. Read `.context/praxis/lessons/index.yaml` for lesson summaries. Then read the four prescribed lesson detail files in full:
   - `.context/praxis/lessons/refactors-replace.md`
   - `.context/praxis/lessons/discovery-first-scope-expansion-vs-phase-boundary-deferral.md`
   - `.context/praxis/lessons/predecessor-scaffolding-cleanup-at-contract-shift.md`
   - `.context/praxis/lessons/live-user-reproductions-belong-to-agent-browser-not-playwright.md`
   
   These are load-bearing for the Lesson Alignment Verification section of the base methodology.

9. Read `.context/praxis/config/commands.json` for validation commands.

10. Read all key surface files in full:
    - `package.json` (focus on the `lint:config:field-types` script line — confirm both directories present, `&&` separator)
    - `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` (focus on `loadFieldTypes()`, `scanFieldTypesDirectory()`, `renderFieldTypeLoadErrors()`, `$fieldTypeLoadErrors`, `isPremiumPluginActive()` — confirm all unchanged from Phase 4)
    - `scripts/lint-config.js` (confirm unchanged — Phase 5 should not have edited it)
    - `.context/praxis/diagrams/architecture/field-type-addition-surface.md` (focus on Step 5 / S5_pro node — confirm unchanged)
    - `site/web/app/plugins/wp-component-editor-pro/configs/field-types/shortcode.yaml` (the pre-existing premium YAML — confirm unchanged; it serves as the shape-and-category baseline for the migrated YAMLs)
    - At least one of the 11 migrated YAMLs (e.g., `post-object.yaml` at its new pro location) to confirm content was not edited during the move
    - `.context/praxis/specs/field-type-coverage-audit/spec.md` rows A4 and A7 in the Assumption Validation Log — confirm updated by the documentation step

11. Read `.context/praxis/specs/field-type-coverage-audit/project-plan.md` Phase 5 section (the plan's gotchas list, especially the `git mv` over `mv` warning, the dual-site agent-browser asymmetry warning, and the lint:config:field-types script extension note).

## Analysis Dimensions

Analyze all changes across these dimensions (from the base methodology):

- **Security**: OWASP top 10, authentication, authorization, input sanitization, secrets exposure. Phase 5 has minimal security surface (YAML moves do not affect runtime auth/authz); focus on whether the pre-migration A7 audit (React-side filter check) was performed correctly, since a missed filter would mean the migration didn't actually close the free/pro UX leak.
- **Type safety**: violations or potential runtime errors from type mismatches. Phase 5 has no TS/PHP type surface — the only TS-touching gate is the baseline type-check pass.
- **Logic correctness**: logic errors, edge cases not handled, off-by-one errors. Phase 5 specifically: the `lint:config:field-types` script extension's `&&` chaining (a single `&` or `;` would let the pro-directory pass run even when the free pass failed, masking errors); the loader's cross-plugin sweep handling the new file distribution (no plumbing change needed but worth confirming via the runtime audit in Appendix A.5).
- **Pattern consistency**: adherence to patterns established in the existing codebase. Phase 5 specifically: the new pro-directory YAMLs match the shape of the existing `shortcode.yaml` (top-level keys, category-naming conventions); the `lint:config:field-types` script chaining matches the existing `lint:config` script's structure (`lint:config` already chains two invocations with `&&` per `package.json:17`).
- **Performance**: inefficiencies. Phase 5 specifically: the two chained `lint:config:field-types` invocations spawn two Node processes per lint run instead of one — this is a deliberate accepted cost (scripts/lint-config.js takes one directory only; extending it to multiple is out of scope). Document as a Low finding only if observed performance impact is meaningful; otherwise omit.
- **Test coverage**: missing tests for new functionality. Phase 5 has no new code paths; the existing PHPUnit + Vitest suites are baseline gates only. The kitchen-sink Playwright spec extensions for the migrated field types are EXPLICITLY scoped to Phase 8, not Phase 5 — if the reviewer sees Playwright spec edits in the Phase 5 diff, that's an out-of-scope finding (Medium-or-higher) and triggers a `live-user-reproductions-belong-to-agent-browser-not-playwright` weight-4 alignment check.
- **Assumption validation log**: confirm rows A4 and A7 in spec.md were updated from Pending to Confirmed/Refined by the documentation step.

## Task Design Assessment

For `ftc-5-1`'s `task-creation-result.md` handoff, compare the task author's stated intentions against actual execution:

1. **Prompt effectiveness**: Did the generator produce what the task-creation reasoning intended? Where did the generator follow the prompt faithfully, and where did it deviate or misinterpret? Note specifically: did the generator use `git mv` (not `mv` + `git add`)? Did the generator run the A4 and A7 pre-migration audits before the moves? Did the generator extend `package.json` with `&&` chaining (not `;` or `&`)?
2. **Prompt issues**: Were any generator struggles traceable to ambiguous, missing, or conflicting instructions in the prompt? Cite specific friction from the `process-reflection-generator.md`.
3. **Template catalogue usage**: Was `generator/refactor.md` the right template for this YAML migration task? Did the adaptations (Predecessor Output section, Pre-Migration Audit section, In-Scope Override clause, Deletion List as Authorisation Contract, What Stays clause, lint:config extension guidance) hold up at execution time?
4. **Validations accuracy**: Was the validations array `[type-check, lint, test, build, lint-config-field-types, browser]` correct and complete? Did the evaluator's dual-directory `lint:config:field-types` audit catch any script-extension gap? Did the dual-site agent-browser scenario surface the free/pro boundary correctness as designed?

Summarize per-task findings then identify cross-task patterns. Findings from this assessment inform the **Section 3: Template Catalogue Recommendations** section of the report.

## Process Observations

Read all `process-reflection-*.md` files from `tasks/ftc-5-1/handoffs/`. Aggregate patterns across reflections:

1. **Common friction points**: issues reported in multiple reflections.
2. **Effective patterns**: things that consistently went well.
3. **Prompt improvement recommendations**: specific prompt changes based on aggregated reflections. Each recommendation cites which reflection(s) support it and what specific template or prompt file should change. These observations feed into the Process Observations subsection of Section 1.

## Template Evolution Analysis

For `ftc-5-1`, compare plan vs execution:

a. Load `tasks/ftc-5-1/manifest.yaml`. Record the base pipeline + step templates + customisations.

b. Compare `tasks/ftc-5-1/index.yaml` (the plan: pipeline steps, context files, agent assignments) against the handoff artefacts (the execution: what each step produced). Did the generator follow the template's expected structure? Were there structural deviations? Did the evaluator run all prescribed checks?

c. Read the progress session `.md` file for ftc-5-1. Check for:
   - Deviations flagged as `type: implementation_approach` mentioning template limitations or mismatches
   - Out-of-scope blockers caused by template assumptions that did not hold
   - Retries caused by template gaps

d. Look for recurring patterns (n/a for a single-task phase, but note any single-task observation that would warrant a customisation candidate, context removal candidate, optional step candidate, or handoff format candidate if it recurs).

e. Generate recommendations with: template path, proposed change (specific + actionable), evidence (cite task ID + observations), priority (high / medium / low).

## Severity Categories

Categorize each finding by severity:

- **Critical** (`C{n}`): security vulnerabilities, data loss risks, crashes, authentication/authorization bypass. Must be resolved before merging.
- **High** (`H{n}`): refactors-replace discipline failure (file remaining in free dir), out-of-scope edits to AdminPages.php / scripts/lint-config.js / prevention diagram, broken git rename detection, missing free-site negative browser verification. Should be fixed.
- **Medium** (`M{n}`): lint:config:field-types script chaining mistakes (wrong separator), missing directory in chain, content edits to migrated YAMLs during the move (changes outside the structural-cut discipline), missing or incorrect assumption-row updates in spec.md, deferred Playwright spec authoring that leaked into Phase 5 scope. Worth addressing.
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

For `ftc-5-1`'s non-empty `lessons` field (`[refactors-replace, discovery-first-scope-expansion-vs-phase-boundary-deferral, predecessor-scaffolding-cleanup-at-contract-shift, live-user-reproductions-belong-to-agent-browser-not-playwright]`):

1. **What was prescribed**: the four lessons above.
2. **What was self-reported**: the matching progress session's `lessons_applied` field and `### Lessons Applied` narrative — what the generator claimed to apply and how.
3. **What the code evidence shows**: actual changes in the git diff — whether the lesson was genuinely followed.

For `refactors-replace`: verify the old-approach-removal sweep returned zero matches (the 11 file basenames no longer exist in the free directory). Verify no file was left in both locations.

For `discovery-first-scope-expansion-vs-phase-boundary-deferral`: if the generator applied the In-Scope Override clause for any A4-surfaced hardcoded path, confirm each fix is classified as a Deviation with `pre_approved: true, budget_counted: false` in the task's `deviations` array. The meta-counter at `meta.deviation_tracking.current_count` in `tasks/index.yaml` should NOT be incremented for these fixes. If A7 surfaced a hit, confirm the generator escalated rather than silently absorbed (per the lesson's counter-examples clause).

For `predecessor-scaffolding-cleanup-at-contract-shift`: this lesson may not have fired on ftc-5-1 (no interim contract was being replaced; the predecessors shipped real, final infrastructure). Confirm the generator's handoff explicitly acknowledges this rather than silently omitting the lesson. The lessons_applied list should mark it as "considered, not fired" if no scaffolding surfaced.

For `live-user-reproductions-belong-to-agent-browser-not-playwright`: confirm NO Playwright spec was authored as part of this task. The dual-site browser verification must be via agent-browser. Any Playwright spec edits in the Phase 5 diff (other than incidental config touch-ups) are a lesson violation — Medium-or-higher finding.

Flag discrepancies where:
- A lesson was claimed as applied but the code contradicts it.
- A non-prescribed lesson was clearly violated in the changes.
- A lesson was prescribed but the progress session does not mention it.

Note where lessons were effective — prescriptions that demonstrably prevented known mistakes.

## Running Validation

Run the validation commands from `config/commands.json` and record results in the Validation Results table:

- Type-check (`npm run type-check`)
- Lint (`npm run lint`)
- Tests (JS) (`npm run test --`)
- Build (`npm run build`)
- `lint:config:field-types` (`npm run lint:config:field-types`) — re-run independently; confirm BOTH directory scans appear in the output

The browser scenario is NOT re-run by the review (the evaluator's dual-site run is the load-bearing browser verification; re-running it here would duplicate the work and risk fixture contamination). Confirm the evaluator handoff shows both scenarios (FREE negative + PREMIUM positive) passed with screenshots referenced.

## Recommendation Decision

After analysis, recommend one of:

- **APPROVE**: changes are sound. Minor issues can be addressed later.
- **REQUEST_CHANGES**: issues need to be fixed before merging. User should run review-fix to address findings.
- **BLOCK**: critical issues must be resolved immediately. Mark the most relevant task as `status: failed` in `tasks/index.yaml`.

## Output Format

Save the report to `.context/praxis/specs/field-type-coverage-audit/reviews/phase-5-review.md`. If this is a re-review, save to `phase-5-re-review.md` (preserves the original as audit trail).

The report has **three equally prominent sections** — Code Findings, Lesson Recommendations, and Template Catalogue Recommendations — followed by the Phase 5-Specific Analyses appendix and the final decision. Do not subordinate any section to the others. The three-section spine is non-negotiable; render the headings verbatim as shown.

**Do not present the Output Format as a flat numbered list.** The phase-specific findings layer INTO Section 1's severity buckets (as findings tagged with the relevant concern in the finding description), AND are independently audited in the appendix. They are NOT peers of the three sections.

```markdown
# Code Review: field-type-coverage-audit - Phase 5: Migrate Premium YAMLs Free → Pro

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
| (11 renames free → pro) | R 11 files | PASS/WARN/FAIL |
| package.json | +1/-1 | PASS/WARN/FAIL |
| spec.md (A4 + A7 rows) | +N/-M | PASS/WARN/FAIL |

## Validation Results
| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS/FAIL | [details if failed] |
| Lint | PASS/FAIL | [details if failed] |
| Tests (JS) | PASS/FAIL | [X/Y passing] |
| Build | PASS/FAIL | [details if failed] |
| lint:config:field-types | PASS/FAIL | [confirm both directory scans visible in output] |

## What's Good
[Positive aspects — good patterns used, clean migration, effective use of git mv, etc.]

---

## Section 1: Code Findings

Issues found in the code changes. Findings are categorized by severity and numbered sequentially (C1, H1, M1, L1, etc.). All severities are equally actionable — do not skip low-severity items. Phase 5-specific concerns (refactors-replace adherence, lint:config:field-types ergonomics, predecessor surface preservation, free/pro boundary correctness) surface here as findings in the appropriate severity bucket, with the concern named in the finding's description.

### Critical (C)
[Security vulnerabilities, data loss risks, crashes, authentication/authorization issues. Must be resolved before merging.]

### High (H)
[refactors-replace discipline failures, out-of-scope edits to AdminPages.php / scripts/lint-config.js / prevention diagram, broken git rename detection, missing free-site negative browser verification. Should be fixed.]

### Medium (M)
[lint:config:field-types script chaining mistakes, content edits to migrated YAMLs during the move, missing assumption-row updates, Playwright spec authoring that leaked into Phase 5 scope. Worth addressing.]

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
[For ftc-5-1:
- What was prescribed: refactors-replace (weight 4), discovery-first-scope-expansion-vs-phase-boundary-deferral (weight 3), predecessor-scaffolding-cleanup-at-contract-shift (weight 2), live-user-reproductions-belong-to-agent-browser-not-playwright (weight 4)
- What the generator reported applying (progress session narrative + handoff "Lessons applied" section)
- Whether the code confirms or contradicts the self-report
Note where lessons were effective or ineffective.]

### Suggested Actions
[Specific actionable suggestions, each with rationale. If no recommendations, state "No new lessons recommended — the four prescribed lessons applied cleanly; no new patterns surfaced that warrant codification" with rationale:]
- New lessons: patterns observed in review not yet captured as lessons
- Weight adjustments: increase or decrease by 1 (e.g., "Increase refactors-replace from 4 to 5 after another clean cross-task application in ftc-5-1")
- Summary rewrites: if the one-liner is not clear enough to guide implementation
- Deprecation suggestions: lesson has not been prescribed or violated across recent specs
- Merge suggestions: two lessons cover overlapping ground

---

## Section 3: Template Catalogue Recommendations

Assessment of task design quality and recommendations for template catalogue evolution. Informed by `task-creation-result.md` (task author intent) compared against actual execution outcomes.

### Task Design Assessment
[For ftc-5-1:
- Prompt effectiveness: did the generator produce what the task-creation reasoning intended?
- Prompt issues: were generator struggles traceable to prompt problems? Cite specific friction.
- Template catalogue usage: did `generator/refactor.md`'s adaptation hold up? Did the Predecessor Output section + Pre-Migration Audit section + Deletion List as Authorisation Contract + What Stays clause + lint:config extension guidance work as designed?
- Validations accuracy: was [type-check, lint, test, build, lint-config-field-types, browser] correct and complete?]

### Manifest Summary
| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ftc-5-1 | templates/base/standard-pipeline.yaml | 6 customisations | brief summary of structural deviations |
| ftc-5-review | templates/base/review-pipeline.yaml | 6 customisations | brief summary of structural deviations |

### Pattern Observations
[Summarize recurring patterns. For each pattern category that has findings:]

- **Customisation candidates**: [Templates that needed customisation in 2+ tasks across this and recent phases — which template, what customisation, which tasks]
- **Context removal candidates**: [Context files unused by generators — n/a for ftc-5-1 since no context files were placed]
- **Optional step candidates**: [Pipeline steps skipped — n/a for the standard three-step pipeline applied here]
- **Handoff format candidates**: [Handoff formats that caused downstream problems — which format, what went wrong, which tasks]

### Specific Recommendations
[For each recommendation:]

**Recommendation N** (priority: high/medium/low)
- **Template**: path/to/template.md
- **Change**: specific description of what to modify
- **Evidence**: ftc-5-1 experienced X
- **Rationale**: why this change would prevent the observed problems

---

## Phase 5-Specific Analyses

### Appendix A — Migration Verifications

Seven subsections covering the phase-specific verifications. Each subsection produces a verdict and grounded evidence; verdict failures route up to Section 1 as findings.

#### A.1 Git-History Preservation Audit

For each of the 11 moved files, run:

```
cd /data/projects/wp-component-editor/ && git log --follow --oneline -3 site/web/app/plugins/wp-component-editor-pro/configs/field-types/<basename>.yaml
```

Confirm every file shows commits from before the migration (pre-migration history reachable via rename detection). Also re-confirm the diff itself shows R (rename) entries via `git diff --stat <phase-5-start>~1..<phase-5-end> -- 'site/web/app/plugins/wp-component-editor*/configs/field-types/*.yaml'`.

Verdict: PASS / FAIL.
Evidence: cite per-file `git log --follow` output (one-line summary per file). If any file's history shows only the migration commit, the rename detection didn't fire.
Findings: broken history routes to Section 1 as a High finding (file history is the load-bearing audit trail; losing it is non-trivial to recover).

#### A.2 Old-Approach Removal Sweep

Run the same sweep the generator was instructed to run, independently:

```
cd /data/projects/wp-component-editor/ && for name in post-object taxonomy user menu address map location link icon block-padding oembed; do
  rg -F "${name}.yaml" site/web/app/plugins/wp-component-editor/configs/field-types/ 2>/dev/null | head -1
done
```

Expected: empty output. Per the `refactors-replace` discipline and the Deletion List as Authorisation Contract sub-section of refactor.md, zero matches is the success signal.

Also confirm directory counts:

```
cd /data/projects/wp-component-editor/ && ls site/web/app/plugins/wp-component-editor/configs/field-types/ | wc -l
cd /data/projects/wp-component-editor/ && ls site/web/app/plugins/wp-component-editor-pro/configs/field-types/ | wc -l
```

Expected: 26 in free, 12 in pro.

Verdict: PASS / FAIL.
Evidence: paste the rg output (should be empty) and the two ls counts.
Findings: any match in the free directory for the 11 basenames routes to Section 1 as a High finding — the refactors-replace discipline failed. Count mismatches are also High findings.

#### A.3 lint:config:field-types Dual-Directory Script Audit

Read `package.json`. Locate the `lint:config:field-types` script by name. Confirm:

- The script value contains BOTH directory paths:
  - `site/web/app/plugins/wp-component-editor/configs/field-types` (free, first)
  - `site/web/app/plugins/wp-component-editor-pro/configs/field-types` (pro, second)
- Chained with `&&` (not `;` and not `&`)
- Does not include any other paths or flags
- `scripts/lint-config.js` itself is UNCHANGED — read the diff to confirm

Run `cd /data/projects/wp-component-editor/ && npm run lint:config:field-types` and observe the output. Confirm TWO distinct invocations are visible (the first reporting on the free directory, the second on the pro directory). If the output looks like a single combined invocation, scripts/lint-config.js was extended — that's out of scope.

Verdict: PASS / FAIL.
Evidence: paste the package.json line verbatim plus the run output (truncated for brevity if long).
Findings: missing directory, wrong separator (`;` or `&`), or out-of-scope extension to scripts/lint-config.js routes to Section 1 as Medium findings (Medium for separator/missing path; raise to High if scripts/lint-config.js was modified out of scope).

#### A.4 Predecessor Output Integrity Regression Check

Confirm the predecessor surfaces are intact post-Phase-5. No edits expected; this is a regression check.

Read `site/web/app/plugins/wp-component-editor/includes/AdminPages.php`. Locate by name (not by line number, per `handoff-runtime-read` weight 5):

- `loadFieldTypes()` — should still sweep free unconditionally, then pro conditional on `isPremiumPluginActive()`. Confirm via diff that this method is unchanged.
- `scanFieldTypesDirectory()` — should still return the `['results', 'errors']` tuple. Diff empty.
- `renderFieldTypeLoadErrors()` — should still screen-gate to the three config-editor pages. Diff empty.
- `$fieldTypeLoadErrors` instance property — present. Diff empty.
- `isPremiumPluginActive()` helper — present, returns the `is_plugin_active` call. Diff empty.

Read `.context/praxis/diagrams/architecture/field-type-addition-surface.md`. Confirm Step 5's S5_pro node and the corresponding step prose are unchanged via diff.

Verdict: PASS / FAIL.
Evidence: cite the diff summary for both files (`+0/-0` expected for both).
Findings: any modification to either file routes to Section 1 as a High finding — Phase 5 was supposed to be data-only.

#### A.5 Cross-Plugin Sweep Runtime Audit

Confirm via Read that the loader's free + pro directory sweep still works against the new file distribution. The check is mechanical:

1. Read `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` `loadFieldTypes()`. Confirm:
   - The free-directory sweep variable points at `site/web/app/plugins/wp-component-editor/configs/field-types/` (or the equivalent `WP_PLUGIN_DIR . 'wp-component-editor/configs/field-types/'` form).
   - The pro-directory sweep variable points at `site/web/app/plugins/wp-component-editor-pro/configs/field-types/`.
   - Both sweeps are merged with the existing collision-warning path preserved.
2. Confirm both directories now actually contain the expected files (per Appendix A.2 counts: 26 free + 12 pro).

Verdict: PASS / FAIL.
Evidence: cite the loadFieldTypes() lines defining `$freeDir` and `$premiumDir` (whatever the variable names are post-Phase-4); cite the counts.
Findings: a directory-path mismatch (e.g., loader points at a path that doesn't exist) is a Critical finding. Any other inconsistency between the loader's expected sweep targets and the actual filesystem state is High.

#### A.6 Spec Acceptance Closure

Walk Spec Acceptance Criterion #6 (from `spec.md` Acceptance Criteria):

> "All 11 premium field-type YAMLs (post-object, taxonomy, user, menu, address, map, location, link, icon, block-padding, oembed) live in `wp-component-editor-pro/configs/field-types/`. Verified via `ls` AND via agent-browser (absent from free picker, present from premium picker)."

Verdict: MET / UNMET.
Evidence:
- `ls site/web/app/plugins/wp-component-editor-pro/configs/field-types/` — confirm 12 entries including all 11 named files + `shortcode.yaml`.
- Free-site agent-browser scenario — cite the evaluator handoff's Scenario A verdict and screenshot reference.
- Premium-site agent-browser scenario — cite the evaluator handoff's Scenario B verdict and screenshot reference.

If any of the three sub-elements fails, the criterion is UNMET — route as a finding to Section 1 (severity depends on which sub-element).

#### A.7 Spec Assumptions A4 + A7 Status Update

Read `.context/praxis/specs/field-type-coverage-audit/spec.md` rows A4 and A7 in the Assumption Validation Log:

> A4 | No test/fixture hardcodes the 11 misplaced premium YAML paths | Assumed (medium confidence) | Pending | Phase 5 iter-1 | `rg -F "wp-component-editor/configs/field-types/post-object"` (and 10 others) across `tests/`, `src/`, `cli/` | project-plan.md |

> A7 | No React-side feature-flag filter surfaces premium field types beyond YAML discovery | Assumed (medium confidence) | Pending | Phase 5 iter-1 | `rg -F "fieldTypes" src/admin/` for any filtering logic | project-plan.md |

Confirm the documentation step on ftc-5-1 updated BOTH rows:

For A4:
- `Current Status` should now be `Confirmed` (if zero hits) OR `Refined` (if hits surfaced and were fixed via In-Scope Override).
- `Validated When` should be `Phase 5 (ftc-5-1)`.
- `Validation Method` should cite the exact rg command and the paths searched.
- `Outcome` should be a one-sentence confirmation incorporating concrete evidence.

For A7:
- `Current Status` should now be `Confirmed` (if zero hits) OR escalated-and-resolved (if hits surfaced and were architecturally escalated).
- `Validated When` should be `Phase 5 (ftc-5-1)`.
- `Validation Method` should cite the grep command.
- `Outcome` should be a one-sentence confirmation.

Verdict: PASS / FAIL.
Evidence: cite spec.md's A4 and A7 row content before-and-after via `git diff -- spec.md`.
Findings: an unchanged "Pending" row on either A4 or A7 routes to Section 1 as a Medium finding (per the base methodology's "Assumption validation log" dimension — the spec is the contract, and future readers need to see which assumptions held).

---

## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK

[Rationale for recommendation]

- **APPROVE**: changes are sound, minor issues can be addressed later
- **REQUEST_CHANGES**: issues need to be fixed before merging
- **BLOCK**: critical issues must be resolved immediately
```

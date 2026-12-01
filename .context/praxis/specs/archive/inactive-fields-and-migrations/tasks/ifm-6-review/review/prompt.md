# Review — ifm-6-review: Phase 6 review

You are conducting a single-phase code review for Phase 6 of the inactive-fields-and-migrations spec. This adapts `templates/review/phase-review.md`. The three-section spine is non-negotiable; Phase 6-specific concerns are layered as appendices after Section 3.

## The Three-Section Spine — Non-Negotiable

The review report has **three equally prominent sections, in this order**, followed by phase-specific appendices, followed by a final decision:

1. **Section 1 — Code Findings** (severity-categorised: Critical / High / Medium / Low)
2. **Section 2 — Lesson Recommendations** (new lessons, sharpening, deprecations — or "no new lessons recommended" with rationale)
3. **Section 3 — Template Catalogue Recommendations** (template additions, modifications, or selection-guidance updates)

These three sections are the spine. Section 2 and Section 3 must NOT be subordinated to Section 1 or collapsed into a flat numbered list. Empty sections still keep their headings — "No new lessons recommended" is a valid Section 2 outcome, but Section 2 must still appear.

Phase 6-specific concerns are layered as **appendices** under `## Phase 6-Specific Analyses` after Section 3, before the final Recommendation. Five appendices are documented at the end of this prompt.

## Your Task

Review all changes made during Phase 6. Analyse every commit, file change, and decision for quality, correctness, and consistency. Generate a structured review report with findings categorised by severity.

Phase 6 closes three primary acceptance criteria:
- **AC-8** — Mass migration works end-to-end (ifm-6-1 REST + ifm-6-2 admin page + ifm-6-3 write strategy)
- **AC-11** — Indexer refreshable from the admin page; last-indexed badge reflects the actual timestamp (ifm-6-2 + ifm-6-3)
- **AC-12** — Free build excludes premium mass-migration code (ifm-6-2 Vite gate + ongoing verification)

Phase 6's risk profile is **write-strategy correctness + free/premium boundary discipline**. The save_post bypass is novel; the React island is the first premium admin React island this spec adds; the scale test is the first N=100 perf baseline in the spec. The review's load-bearing job is to confirm the three-step write strategy holds in correct order, the bundle never leaks, and the boundary disciplines (premium-suite-default-test, host-vs-container-path-discipline, wp-cross-plugin-hook-contract) all held end-to-end.

## Context

Spec directory: `.context/praxis/specs/inactive-fields-and-migrations`. Phase: 6.

### Context Loading Procedure

Load in this order:

1. **Task index**: Read `.context/praxis/specs/inactive-fields-and-migrations/tasks/index.yaml`. Phase 6 contains four tasks: ifm-6-1 (REST endpoints), ifm-6-2 (admin page + React island), ifm-6-3 (write strategy + scale test), ifm-6-review (this review). Note IDs, statuses, complexity, deviations, lessons.

2. **Progress sessions**: Read `.context/praxis/specs/inactive-fields-and-migrations/progress/index.yaml`. Filter for Phase 6 sessions. Read each session `.md` file in full — decisions, deviations, retries, reflections, lessons applied.

3. **Task-creation handoffs**: Read `tasks/ifm-6-1/handoffs/task-creation-result.md`, `tasks/ifm-6-2/handoffs/task-creation-result.md`, `tasks/ifm-6-3/handoffs/task-creation-result.md` for task author intentions. Compare against actual execution.

4. **Previous review check**: Glob `reviews/phase-6-review.md` and `phase-6-re-review.md`. If a previous report exists, this is a re-review — read it and filter progress index for review-fix sessions.

5. **Git history**: Run `git log --oneline` to identify Phase 6's commits. Phase 5's closing commit was `7f90f31e [ifm-5-review]: chore - Close Phase 5 review (4 findings fixed)` — Phase 6 starts after that.

6. **Git diff**: Run `git diff <phase-6-start>..HEAD` for all changes. Re-reviews scope to remediation commits.

7. **Lessons**: Read `.context/praxis/lessons/index.yaml`. Read detail files for relevant lessons — in particular `wp-cross-plugin-hook-contract.md` (weight 3 — Phase 6's cross-plugin reads), `mysql-temporary-table-reopen.md` (weight 2 — Phase 6's canonical trap), `premium-suite-default-test.md` (weight 2 — scale test discovery), `host-vs-container-path-discipline.md` (weight 3 — fixture-path discipline), `bundle-rebuild-precondition-for-typescript-regressions.md` (weight 5 — Playwright bundle precondition), `playwright-spec-multi-layer-assertion-shape.md` (weight 4 — Phase 6 browser test), `test-failures-never-out-of-scope.md` (weight 5), `handoff-runtime-read.md` (weight 5), `out-of-scope-validation.md` (weight 5).

8. **Spec context**: Read `.context/praxis/specs/inactive-fields-and-migrations/spec.md`. Focus on:
   - **FR-10** (admin page contract)
   - **FR-11** (REST endpoint contracts — the four routes)
   - **FR-13** (mass-migration write strategy — the load-bearing three-step sequence)
   - **AC-8** ("Mass migration works end-to-end")
   - **AC-11** ("Indexer refreshable + last-indexed badge")
   - **AC-12** ("Free build excludes premium mass-migration code")
   - **Assumption Validation Log row A2** ("Bypassing save_post + wp_save_post_revision is correct mass-migration write strategy") — Phase 6 validates this; the validation log row should shift Pending → Confirmed via ifm-6-3's scale test + save_post bypass tests.

9. **Plan context**: Read `project-plan.md` Phase 6 section. Verify task-creation-result handoffs and actual execution match the plan's intent.

10. **Config**: Read `.context/praxis/config/commands.json` for validation commands.

## How to Work

### Analysis Dimensions

- **Security**: REST endpoint auth (all four /wce/v1/migrations/* routes MUST use manage_options); input sanitization (handle pattern validation); no SQL injection in scale-test queries; no secret leakage in fixture data.

- **Type safety**: React island TypeScript interfaces for PendingChange / PreviewResponse / ApplyResponse / ApplyAllResponse; PHP type hints on new handler methods and helper methods; no `any` in public TypeScript surfaces.

- **Logic correctness — FR-13 three-step sequence**: the apply / apply-all handlers MUST invoke wp_save_post_revision → update_post_meta → UsageIndexer::index_post in that order. Reversed ordering breaks the index refresh (index_post reads _wce_data fresh — needs the meta write committed first). No `wp_update_post` call (would defeat the bypass). Per-post atomicity (no transactional rollback).

- **Pattern consistency**: REST routes use the existing wce/v1 namespace; admin page registration mirrors AdminPages.php existing patterns (wce-config parent, manage_options); React island follows the src/admin/<page-name>/main.tsx convention; wp.apiFetch used (not raw fetch); Vite entry gated by !isFreeBuild().

- **Test coverage**: Each REST endpoint has happy-path + unauthenticated + insufficient-role tests (12+ methods minimum across Phase 6); save_post bypass verification test exists; revision precondition test exists; index refresh post-condition test exists; scale-test pins N=100 baseline.

- **Assumption Validation Log audit**: A2 ("save_post bypass + wp_save_post_revision is correct mass-migration write strategy") should shift Pending → Confirmed via the scale test + the save_post bypass tests in ifm-6-3. Verify the documentation step's progress-session entry performed the row-status shift. If still Pending despite Phase 6's validation, that's a Medium finding (audit-trail gap).

### Phase 6 Focus Areas

Audit these deliberately:

1. **FR-13 three-step sequence in correct order**. Read the apply / apply-all handlers in `RestController.php`:

   ```bash
   cd /data/projects/wp-component-editor/ && rg -B 2 -A 30 "function handleMigrationsApply" site/web/app/plugins/wp-component-editor-pro/includes/RestController.php
   ```

   Verify the per-post block invokes (in order):
   - `wp_save_post_revision($postId)` — Step 1
   - `update_post_meta($postId, '_wce_data', wp_slash(wp_json_encode(...)))` — Step 2
   - `$this->indexer->index_post($postId)` — Step 3

   Reversed ordering is a Critical finding. Missing any step is a High finding (FR-13 incomplete).

2. **No `wp_update_post` in the apply / apply-all path**. The save_post bypass requires direct `update_post_meta`. Run:

   ```bash
   cd /data/projects/wp-component-editor/ && rg -F 'wp_update_post' site/web/app/plugins/wp-component-editor-pro/includes/RestController.php
   ```

   ANY hit is a Critical finding (FR-13 bypass defeated).

3. **save_post bypass verification in tests**. The test class MUST have at least one method that registers a save_post listener with a counter and asserts the counter is 0 after apply. Run:

   ```bash
   cd /data/projects/wp-component-editor/ && rg -B 2 -A 10 "save_post" site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php
   ```

   Expected: at least one test method asserts save_post did not fire during apply. Missing this is a Medium finding (FR-13 implemented but regression test absent).

4. **REST endpoint auth uniformity**. All four /wce/v1/migrations/* routes use manage_options. Run:

   ```bash
   cd /data/projects/wp-component-editor/ && rg -A 6 "register_rest_route.*migrations" site/web/app/plugins/wp-component-editor-pro/includes/RestController.php
   ```

   Verify each route's permission_callback returns `current_user_can('manage_options')`. Any `edit_posts` or missing callback is a Critical finding (the migrations admin must be admin-only).

5. **Free/premium boundary**. Two checks:

   ```bash
   cd /data/projects/wp-component-editor/ && rg -F 'use WCEPro' site/web/app/plugins/wp-component-editor/
   cd /data/projects/wp-component-editor/ && WCE_BUILD_PROFILE=build-profiles/free.yaml npm run build && rg -F 'massMigration|MassMigrationPage|wce-mass-migration' site/web/app/plugins/wp-component-editor/dist/assets/
   ```

   Both MUST return zero hits. ANY hit is a Critical finding (boundary inversion or free-build leak — AC-12 violated). Remember to restore the premium build (`npm run build:premium`) after the free-build leak audit.

6. **Vite config gate**. The `massMigrationAdmin` entry MUST be inside the `!isFreeBuild()` block:

   ```bash
   cd /data/projects/wp-component-editor/ && rg -B 2 'massMigrationAdmin' vite.config.ts
   ```

   Expected: the entry is preceded by an `!isFreeBuild()` spread operator. Outside the gate = Critical (premium bundle leaks into free dist).

7. **MySQL TEMPORARY-table reopen audit (lesson `mysql-temporary-table-reopen`, weight 2)**. Phase 6 is the canonical trap surface. Audit:

   ```bash
   cd /data/projects/wp-component-editor/ && rg -F 'UNION' site/web/app/plugins/wp-component-editor-pro/includes/RestController.php site/web/app/plugins/wp-component-editor-pro/tests/Migrations/
   cd /data/projects/wp-component-editor/ && rg "wp_posts AS|wp_postmeta AS|wce_section_usage AS" site/web/app/plugins/wp-component-editor-pro/includes/RestController.php site/web/app/plugins/wp-component-editor-pro/tests/Migrations/
   ```

   If hits appear, verify aliasing uses distinct names per branch. Same-alias-twice across UNION / self-JOIN / correlated subquery is a High finding.

8. **Scale-test baseline pinned**. The scale test should run with N≥100 posts, capture elapsed time, assert against a loose threshold (≤60s default). Run:

   ```bash
   cd /data/projects/wp-component-editor/ && rg -F 'microtime(true)' site/web/app/plugins/wp-component-editor-pro/tests/Migrations/
   ```

   Expected: at least one hit paired with `assertLessThan`. Missing latency capture is a Medium finding (Layer 5 scale-test framing incomplete).

9. **Bundle-rebuild precondition discipline** (lesson `bundle-rebuild-precondition-for-typescript-regressions`, weight 5). ifm-6-2's Playwright spec dispatched against the Docker site. The bundle MUST have been rebuilt between source edits and dispatch. Read the evaluator handoffs for ifm-6-2:

   ```bash
   cd /data/projects/wp-component-editor/ && cat .context/praxis/specs/inactive-fields-and-migrations/tasks/ifm-6-2/handoffs/evaluator-result-*.md | rg -B 2 -A 3 'npm run build'
   ```

   Expected: the evaluator ran `npm run build:premium` before invoking Playwright. Missing this is a Medium finding (silent regression risk).

10. **Playwright multi-layer assertion shape** (lesson `playwright-spec-multi-layer-assertion-shape`, weight 4). The spec `tests/e2e/premium/mass-migration-admin.spec.ts` must assert both Layer 1 (UI) and Layer 2 (REST readback). Read the spec and verify both layers are present.

11. **PendingChange response shape parity with spec FR-11**. ifm-6-1's preview handler returns `PendingChange[]`. The spec's data model (verbatim in Data Models section of spec.md):

    ```typescript
    type PendingChange = {
      postId: number
      postTitle: string
      editUrl: string
      rule: MigrationRule
      currentValue: unknown
      proposedShape: 'move' | 'delete'
      pathFrom: string
      pathTo?: string
    }
    ```

    Verify the handler builds objects with these exact keys, in this order. `pathTo` is OMITTED (not null) when proposedShape === 'delete'. Drift is a Medium finding (downstream consumers — React island, Phase 7 extensions — depend on the shape).

12. **Handle pattern consistency**. All migration-related args validate handles against `^[a-zA-Z_][a-zA-Z0-9_-]*$` (FR-4). Run:

    ```bash
    cd /data/projects/wp-component-editor/ && rg -F '/^[a-zA-Z_][a-zA-Z0-9_-]*$/' site/web/app/plugins/wp-component-editor-pro/includes/RestController.php
    ```

    Expected: at least one hit. Pattern drift is a High finding (cross-spec consistency broken).

13. **Plan-vs-codebase override audit (ifm-6-2)**. The plan called for `src/premium/MassMigrationPage.tsx`; the actual convention is `src/admin/mass-migration/main.tsx`. Verify:

    ```bash
    cd /data/projects/wp-component-editor/ && ls -la src/admin/mass-migration/ 2>/dev/null
    cd /data/projects/wp-component-editor/ && ls -la src/premium/ 2>/dev/null
    ```

    First should exist; second should NOT (or if it exists, it should NOT contain Phase 6 files). If both exist, the generator created a half-implementation in two places — a Medium finding (refactor needed).

### Task Design Assessment

For each task, compare the task author's stated intentions (in task-creation-result.md) against actual execution:

1. **Prompt effectiveness**: did the generator produce what the task-creation reasoning intended?
2. **Prompt issues**: where did the generator struggle? Cite specific friction from process reflections.
3. **Template catalogue usage**: were the static-context files (predecessor-output.md, integration-sites.md) effective?
4. **Validations accuracy**: were the validations arrays correct and complete?

Summarise per task, then identify cross-task patterns. Findings inform the Template Catalogue Recommendations section.

### Process Observations

Read all `process-reflection-*.md` files from each task's `handoffs/` directory within Phase 6. Aggregate:

1. **Common friction points** across tasks.
2. **Effective patterns** that worked.
3. **Prompt improvement recommendations** citing specific reflections.

Include in Section 1's Process Observations.

### Template Evolution Analysis

Compare manifest customisations across the three implementation tasks. Likely candidates for catalogue evolution:

- **Add `generator/rest-endpoint-php.md`** as a first-class generator template — ifm-6-1's prompt inline RESTcontroller patterns (route registration, permission_callback, args validation with handle pattern) repeated across this phase. Future REST tasks would benefit from a dedicated template.

- **Add `generator/scale-test-php.md`** — ifm-6-3's scale-test fixture pattern (factory->post->create + N=100 + microtime + STDERR log + tearDown via wp_delete_post) is generalisable to any future scale baseline.

- **Extend `templates/documentation/deviation.md`** with a "Write-strategy / hook-bypass deviation shapes" section — wp_save_post_revision return-value semantics, wp_slash double-slashing, hook-firing verification via counter, per-post atomicity vs transactional rollback decisions.

- **Add a `templates/generator/integration-sites-multi-surface.md`** pattern — ifm-6-2's integration-sites file straddled TypeScript + PHP + Vite + Playwright. Cross-surface integration tasks may benefit from a shared scaffold.

### Severity Categories

- **Critical (`C{n}`)**: Security vulnerabilities, data loss risks, FR-13 three-step ordering wrong, wp_update_post present, free→premium boundary inversion, free-build dist leak (AC-12 violated), missing auth on any /wce/v1/migrations/* route, scale test absent.
- **High (`H{n}`)**: Algorithm structural drift between intended FR-13 flow and actual code, save_post bypass test missing, MySQL TEMPORARY-table reopen trap present, handle pattern drift, PendingChange shape drift from spec, Playwright spec missing Layer 2 readback.
- **Medium (`M{n}`)**: Pattern inconsistencies, missing edge cases, bundle-rebuild precondition skipped during eval, scale-test latency capture missing, A2 Assumption Validation Log row not updated, plan-vs-codebase override (src/premium/) half-implementation, per-class env-var gating on tests.
- **Low (`L{n}`)**: Style preferences, minor optimisations, documentation improvements.

Number findings sequentially within each severity.

### Re-Review Verification

When a previous review report exists, verify each previous finding:

- **RESOLVED**: fix confirmed in remediation diff
- **PARTIALLY_RESOLVED**: attempted but incomplete
- **UNRESOLVED**: not addressed
- **REGRESSED**: fix introduced new problems

Also check whether remediation introduced any new issues.

### Lesson Alignment Verification

For Phase 6's prescribed lessons across the three implementation tasks (wp-cross-plugin-hook-contract, premium-suite-default-test, host-vs-container-path-discipline, mysql-temporary-table-reopen), perform three-step verification per task:

1. **What was prescribed**: tasks/index.yaml `lessons` field.
2. **What was self-reported**: each task's progress session `Lessons Applied` narrative.
3. **What the code evidence shows**: confirm via grep / file inspection.

Flag discrepancies where:
- Lesson was claimed as applied but code contradicts it.
- Non-prescribed lesson was clearly violated.
- Lesson was prescribed but progress session does not mention it.

Note where lessons were effective.

### Running Validation

Run validation commands from `config/commands.json`:

- `npm run type-check`
- `npm run lint`
- `npm run test --` (full Vitest)
- `make test` (both PHPUnit suites)
- `npm run build` (premium profile)
- `npm run build:premium` (explicit)
- `WCE_BUILD_PROFILE=build-profiles/free.yaml npm run build` (free profile — for the leak audit)

After the free-build audit, restore premium: `npm run build:premium`.

Phase 6's deliverable validation gates: `make test` (PHP); `npm run test --` (Vitest); `npm run build` (assets); `make up && npx playwright test tests/e2e/premium/mass-migration-admin.spec.ts` (browser — bundle rebuild precondition applies).

### Recommendation Decision

After analysis, recommend:

- **APPROVE**: Changes are sound. AC-8, AC-11, AC-12 closed.
- **REQUEST_CHANGES**: Issues need fixing. User should run review-fix.
- **BLOCK**: Critical issues must be resolved immediately. Mark the most relevant task as `status: failed` in `tasks/index.yaml`.

## Output Format

Save the report to `.context/praxis/specs/inactive-fields-and-migrations/reviews/phase-6-review.md`. Re-reviews: `phase-6-re-review.md`.

The three-section spine is non-negotiable; appendices come AFTER Section 3 and BEFORE the final Recommendation.

```markdown
# Code Review: inactive-fields-and-migrations - Phase 6: Mass migration admin (premium)

## Summary
[High-level overview of what changed and why]

## Re-Review Status
[Only for re-reviews]

## Changes Overview
| File | Changes | Assessment |
|------|---------|------------|
| site/web/app/plugins/wp-component-editor-pro/includes/RestController.php | +N/-M | PASS/WARN/FAIL |
| site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php | +N/-M | PASS/WARN/FAIL |
| site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php | new | PASS/WARN/FAIL |
| site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsScaleTest.php | new | PASS/WARN/FAIL |
| src/admin/mass-migration/main.tsx | new | PASS/WARN/FAIL |
| src/admin/mass-migration/MassMigrationPage.tsx | new | PASS/WARN/FAIL |
| src/admin/mass-migration/MassMigrationPage.test.tsx | new | PASS/WARN/FAIL |
| tests/e2e/premium/mass-migration-admin.spec.ts | new | PASS/WARN/FAIL |
| vite.config.ts | +N/-M | PASS/WARN/FAIL |

## Validation Results
| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS/FAIL | |
| Lint | PASS/FAIL | |
| Tests (Vitest) | PASS/FAIL | X/Y passing |
| PHPUnit (free + premium) | PASS/FAIL | counts per suite |
| Build (premium) | PASS/FAIL | manifest includes massMigrationAdmin entry |
| Build (free) | PASS/FAIL | leak audit: zero hits expected |
| Playwright (premium spec) | PASS/FAIL | |

## What's Good
[Positive aspects — FR-13 three-step in correct order, save_post bypass tested, free-build leak audit clean, scale baseline captured, Playwright multi-layer assertions present, premium-suite default discipline applied to scale test]

---

## Section 1: Code Findings

Issues found in the code changes. Findings are categorised by severity and numbered sequentially.

### Critical (C)
[Security vulnerabilities, free→premium boundary inversion, FR-13 ordering wrong, wp_update_post present, free-build dist leak, missing auth on any /migrations/* route. Must be resolved before merging.]

### High (H)
[Algorithm structural drift between intended FR-13 flow and actual code, save_post bypass test missing, MySQL TEMPORARY-table reopen present, handle pattern drift, PendingChange shape drift, Playwright spec missing Layer 2. Should be fixed.]

### Medium (M)
[Pattern inconsistencies, missing edge cases, bundle-rebuild precondition skipped during eval, scale-test latency capture missing, A2 row not updated, plan-vs-convention half-implementation, per-class env-var gating. Worth addressing.]

### Low (L)
[Style preferences, minor optimisations, documentation improvements.]

### Process Observations

#### Common Friction Points
[Aggregated from Phase 6's process-reflection-*.md files]

#### Effective Patterns
[Things that consistently went well]

#### Prompt Improvement Recommendations
[Specific prompt changes citing reflections]

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

For ifm-6-1 (prescribed: wp-cross-plugin-hook-contract, premium-suite-default-test, host-vs-container-path-discipline):
- What was prescribed: [...]
- What was self-reported: [...]
- What the code evidence shows: [...]
- Verdict: [Effective / Partially Effective / Ineffective / Violated]

For ifm-6-2 (prescribed: wp-cross-plugin-hook-contract; applied: bundle-rebuild-precondition-for-typescript-regressions, playwright-spec-multi-layer-assertion-shape, portal-container-radix, mock-referential-stability):
- ...

For ifm-6-3 (prescribed: mysql-temporary-table-reopen; applied: premium-suite-default-test, host-vs-container-path-discipline):
- ...

### Suggested Actions

[Phase 6 likely candidates:]

- **mysql-temporary-table-reopen weight adjustment**: Phase 6 was the canonical trap surface; if the lesson's three-layered defence (prompt directive + integration-sites quote + evaluator confirmatory grep) caught the trap successfully (or, equivalently, prevented it from surfacing), confirm or strengthen the weight. If a trap surfaced and was fixed in iteration, the lesson worked-as-designed and weight stays.

- **bundle-rebuild-precondition-for-typescript-regressions weight 5 confirmation**: ifm-6-2's Playwright dispatch required `npm run build:premium` between source edits and test run. Confirm the discipline held; if regressions surfaced, sharpen the wording.

- **playwright-spec-multi-layer-assertion-shape application audit**: confirm ifm-6-2's spec has Layer 1 + Layer 2; if either layer was thin, the lesson's discipline needs sharpening.

- **wp-cross-plugin-hook-contract continuity**: ifm-6-1's RestController.php optionally imports `use WCE\ConfigLoader` (free→premium-imports-free); the priority hierarchy / version-compat guard from the lesson did not change. Confirm no regression.

- New lesson candidates if patterns surfaced multiple times across the three tasks.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

For ifm-6-1: [...]
For ifm-6-2: [...]
For ifm-6-3: [...]

### Manifest Summary
| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ifm-6-1 | templates/base/standard-pipeline.yaml | N customisations | brief summary |
| ifm-6-2 | templates/base/standard-pipeline.yaml | N customisations | brief summary |
| ifm-6-3 | templates/base/standard-pipeline.yaml | N customisations | brief summary |

### Pattern Observations

[Customisation candidates, context removal candidates, optional step candidates, handoff format candidates]

### Specific Recommendations

Likely candidates specific to Phase 6:

- **Add `generator/rest-endpoint-php.md`** as a first-class generator template — ifm-6-1's prompt inline a complete REST endpoint authoring pattern (route registration, permission_callback, args validation with handle pattern, handler return shape, PHPUnit auth-rejection patterns). Future REST tasks would benefit from a dedicated catalogue entry. Priority: medium.

- **Add `generator/scale-test-php.md`** — ifm-6-3's scale-test fixture pattern (factory->post->create + N=100 + microtime + STDERR log + tearDown) is generalisable. Priority: low (only one use case so far).

- **Extend `templates/documentation/deviation.md`** with a "Write-strategy / hook-bypass deviation shapes" section — wp_save_post_revision return semantics, wp_slash edges, hook-firing verification, per-post atomicity decisions. Priority: low-medium.

- **Add `templates/evaluator/php-cross-source-parity.md` (already exists as a placeholder per Phase 5)** — confirm via Phase 5 review's status whether this is now first-class.

---

## Phase 6-Specific Analyses

### Appendix A — Mass Migration Write-Path Audit

FR-13 three-step sequence verification:

| Check | Status | Evidence |
|-------|--------|----------|
| `wp_save_post_revision` invoked per post | PASS / FAIL | `rg -F 'wp_save_post_revision' RestController.php` |
| `update_post_meta($postId, '_wce_data', wp_slash(wp_json_encode(...)))` invoked per post | PASS / FAIL | grep + read handler |
| `UsageIndexer::index_post($postId)` invoked AFTER update_post_meta | PASS / FAIL | grep + read handler (ordering verification) |
| `wp_update_post` NOT invoked (zero hits in RestController.php) | PASS / FAIL | `rg -F 'wp_update_post'` |
| save_post bypass verified by a test method | PASS / FAIL | `rg -A 10 'save_post' RestEndpointsTest.php` |
| Per-post atomicity preserved (no transactional rollback) | PASS / FAIL | read handler — no $wpdb transaction blocks |
| Scale-test elapsed-time baseline captured | PASS / FAIL | `rg -F 'microtime(true)' tests/Migrations/` |

Acceptance criterion AC-8 status: [MET / UNMET / PARTIAL]. Cite the validation evidence.

### Appendix B — REST Endpoint Contract Audit

Four `/wce/v1/migrations/*` routes:

| Route | Method | Auth | Args Validated | Response Shape Matches Spec |
|-------|--------|------|----------------|-----------------------------|
| `/migrations/preview` (section scope) | GET | manage_options | section handle pattern | PendingChange[] per FR-11 |
| `/migrations/preview` (content-type scope) | GET | manage_options | content-type handle pattern | PendingChange[] per FR-11 |
| `/migrations/apply` | POST | manage_options | post_id, rule, scope, value_override | { applied, post_id, revision_id, failures } |
| `/migrations/apply-all` | POST | manage_options | scope | { scope, processed, failed, results: [...] } |

Auth-rejection test coverage:

| Endpoint | Unauthenticated rejection | Insufficient role rejection |
|----------|---------------------------|-----------------------------|
| /migrations/preview (section) | PASS / FAIL | PASS / FAIL |
| /migrations/preview (content-type) | PASS / FAIL | PASS / FAIL |
| /migrations/apply | PASS / FAIL | PASS / FAIL |
| /migrations/apply-all | PASS / FAIL | PASS / FAIL |

### Appendix C — Scale-Test Baseline Capture

| Check | Status | Evidence |
|-------|--------|----------|
| N≥100 fixture posts seeded | PASS / FAIL | `rg -F 'createPosts(100)' tests/Migrations/` (or analogous) |
| Elapsed time captured via microtime | PASS / FAIL | `rg -F 'microtime(true)' tests/Migrations/` |
| Loose threshold assertion (e.g., ≤60s) | PASS / FAIL | `rg -F 'assertLessThan' tests/Migrations/RestEndpointsScaleTest.php` |
| Fixture cleanup in tearDown | PASS / FAIL | read tearDown method |
| Baseline elapsed time logged for tracking | PASS / FAIL | `rg -F 'fwrite(STDERR' tests/Migrations/` |
| Test runs as part of default `make test` | PASS / FAIL | --testdox shows the scale baseline method |

Captured baseline (from the scale test's STDERR output): __ seconds for 100 posts.

### Appendix D — Assumption Validation Log Updates

| Assumption | Pre-Phase-6 Status | Post-Phase-6 Status | Evidence |
|-----------|---------------------|----------------------|----------|
| A2 — "Bypassing save_post + wp_save_post_revision is correct mass-migration write strategy" | Pending | Confirmed / Refined / Pending | ifm-6-3's scale test + save_post bypass tests |
| A5 — "Per-change 'manually edit' action is used in practice" | Pending | Pending (Phase 7) | Out of scope for Phase 6 |

If A2 remained Pending despite Phase 6's validation, that's a Medium finding (audit-trail gap). If A2 shifted to Refined (because implementation surfaced unanticipated concerns), the qualification is appropriate; flag the rationale.

### Appendix E — Free/Premium Boundary Audit

| Check | Status | Evidence |
|-------|--------|----------|
| No `use WCEPro` in free plugin tree | PASS / FAIL | `rg -F 'use WCEPro' site/web/app/plugins/wp-component-editor/` |
| Free-build dist excludes `massMigration` symbols | PASS / FAIL | after `WCE_BUILD_PROFILE=build-profiles/free.yaml npm run build`, `rg massMigration site/web/app/plugins/wp-component-editor/dist/assets/` |
| Free-build dist excludes `MassMigrationPage` symbols | PASS / FAIL | same |
| Free-build dist excludes `wce-mass-migration` symbols | PASS / FAIL | same |
| Vite config gates `massMigrationAdmin` entry behind `!isFreeBuild()` | PASS / FAIL | `rg -B 2 'massMigrationAdmin' vite.config.ts` |
| Bundle-rebuild precondition applied during ifm-6-2 Playwright dispatch | PASS / FAIL | read ifm-6-2 evaluator-result handoff |
| Free plugin's wce-config menu owner relationship preserved (premium adds submenus only) | PASS / FAIL | read AdminPages.php submenu registration |

Acceptance criterion AC-12 status: [MET / UNMET / PARTIAL]. Cite the validation evidence.

---

## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK

[Rationale for recommendation, citing the five appendices' PASS/FAIL tallies, the three-section spine's findings, and cross-cutting concerns. FR-13 write strategy + free/premium boundary discipline are the load-bearing criteria. AC-8 closure status is the headline.]

- **APPROVE**: Changes are sound, FR-13 three-step holds, free-build leak audit clean, scale baseline captured, AC-8 / AC-11 / AC-12 closed.
- **REQUEST_CHANGES**: Issues need fixing before merging. Specify which findings.
- **BLOCK**: Critical issues must be resolved immediately. Mark the most relevant task as `status: failed`.
```

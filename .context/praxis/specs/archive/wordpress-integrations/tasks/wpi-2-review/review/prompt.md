# Review — wpi-2-review: Phase 2 review — SectionRenderService extraction

You are conducting a phase review of Phase 2 of the `wordpress-integrations` spec. Phase 2 extracted section-render logic from `WCE\PreviewController` into a new `WCE\SectionRenderService` class and added a new `POST /wce/v1/render-content/{postId}` REST route consuming that service:

- `wpi-2-1` authored `\WCE\SectionRenderService` with a config-driven recursive descent walker, refactored `PreviewController::renderFragments` to consume the service (removing the inline `view($templatePath, ['data' => $values])->render()` call per `refactors-replace`), updated Bootstrap to instantiate and inject the service, and authored isolated PHPUnit coverage at `SectionRenderServiceTest`.
- `wpi-2-2` registered the new REST route inside `WCE\RestController`'s `register()` method, added a `handleRenderContent` method that delegates to the service, extended the constructor signature to accept both `ClipboardRepository` and the new `SectionRenderService` (preserving parameter order), updated Bootstrap to pass both dependencies, and authored `RenderContentRouteTest` with auth-rejection + happy-path + body-validation coverage.

Together these two tasks complete Phase 2's render-spine consolidation arc. The new service is the single source of section-rendering truth for non-preview consumers (Phase 4 Yoast SEO content analysis depends on it; Phase 6 premium shortcode field references it indirectly). The spec calls this out as the only cross-cutting architectural primitive in the umbrella spec ("Architecture Overview", anchor 1).

The spec's Review Triggers section names "After Phase 2" as a mandatory review point: "the `SectionRenderService` extraction is the critical primitive; review before building on it in Phases 3 and 4." Your verdict gates Phases 3, 4, and 6.

This review adapts `.context/praxis/templates/review/phase-review.md`. The three-section spine (Section 1 Code Findings / Section 2 Lesson Recommendations / Section 3 Template Catalogue Recommendations) is NON-NEGOTIABLE. Phase 2-specific concerns are layered as appendices after Section 3 and before the final Recommendation, following the canonical phase-review adaptation pattern. The two prescribed lessons — `refactors-replace` (weight 4) and `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5) — are load-bearing for Appendix A's verification.

## Working Directory

```
/data/projects/wp-component-editor/
```

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` from Bash. Use the Grep tool (ripgrep under the hood), or call `rg` directly. For literal-brace or regex-metacharacter searches, use `rg -F`.

## Context

You are reviewing phase `2` of spec `wordpress-integrations`. The spec directory is at `.context/praxis/specs/wordpress-integrations/`.

### Context Loading Procedure

Load context in this order:

1. **Task index**: `.context/praxis/specs/wordpress-integrations/tasks/index.yaml`. Identify all Phase 2 tasks: `wpi-2-1`, `wpi-2-2`, and this review task. Note their statuses, complexity, deviations, and `lessons` fields.
2. **Progress sessions**: `.context/praxis/specs/wordpress-integrations/progress/index.yaml`. Filter the `sessions` array for entries whose `task_id` matches any Phase 2 task. Read every matching session `.md` file.
3. **Task-creation handoffs**: For each of `wpi-2-1` and `wpi-2-2`, read `tasks/{task-id}/handoffs/task-creation-result.md`.
4. **Generator and evaluator handoffs**: For each task, read the latest `tasks/{task-id}/handoffs/generator-result*.md` and `evaluator-result*.md`. The generators' Deviations sections are load-bearing.
5. **Process reflections**: Read `tasks/{task-id}/handoffs/process-reflection-*.md` for each task.
6. **Previous review check**: Glob `.context/praxis/specs/wordpress-integrations/reviews/phase-2-review.md` and `.../phase-2-re-review.md`. If present, this is a re-review; filter progress for `type: review-fix` sessions.
7. **Git history**: `git log --oneline` to find Phase 2's commits.
8. **Git diff**: `git diff <phase-start-commit>..HEAD` for non-re-reviews; scope to remediation commits for re-reviews.
9. **Lessons**: `.context/praxis/lessons/index.yaml` plus the detail files for the two prescribed lessons (`refactors-replace.md`, `section-callsites-must-mirror-reconciliations-recursive-descent.md`).
10. **Config**: `.context/praxis/config/commands.json` (validation commands; relevant for Appendix B's `make test` re-run).
11. **Deliverables themselves**: Read the post-phase files in full before drafting findings:
    - `site/web/app/plugins/wp-component-editor/includes/SectionRenderService.php` (the new class)
    - `site/web/app/plugins/wp-component-editor/includes/PreviewController.php` (post-refactor — constructor + rewritten renderFragments + no renderFragmentView)
    - `site/web/app/plugins/wp-component-editor/includes/RestController.php` (post-edit — new route, new handler, extended constructor)
    - `site/web/app/plugins/wp-component-editor/wp-component-editor.php` (Bootstrap — new service instantiation + RestController dual dependencies)
    - `site/web/app/plugins/wp-component-editor/tests/SectionRenderServiceTest.php` (new test class)
    - `site/web/app/plugins/wp-component-editor/tests/RenderContentRouteTest.php` (new test class)
    - `site/web/app/plugins/wp-component-editor/tests/PreviewControllerTest.php` (must be byte-identical to pre-Phase-2)
    - The premium plugin's `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/SectionDescent.php` (the cross-source walker symmetry reference for Appendix A's parity table)
    - `.context/praxis/specs/wordpress-integrations/spec.md` (the Requirements section's "Section render service (Phase 2)" subsection is the contract this phase satisfies)
    - `.context/praxis/diagrams/preview/initial-load-sequence.md` and `.context/praxis/diagrams/preview/live-update-cycle.md` (the two diagrams in `wpi-2-1`'s `diagrams` array; verify the documentation step's diagram-evaluation outcome)

## How to Work

### Analysis Dimensions

Analyze all changes across these dimensions:

- **Service public surface matches the contract**: Does `SectionRenderService` expose `render(int $postId, array $valuesRecord): string` (verbatim signature)? Is the constructor `(ConfigLoader $configLoader, SectionRenderer $sectionRenderer)` (or a documented deviation)? Are any additional public methods (e.g., a per-section primitive) declared in `wpi-2-1`'s handoff?
- **Refactors-replace adherence (the weight-4 lesson)**: Run `rg -Fn "view(\$templatePath" site/web/app/plugins/wp-component-editor/includes/PreviewController.php` — MUST return zero hits. Run `rg -Fn "renderFragmentView" site/web/app/plugins/wp-component-editor/` — MUST return zero hits. Run `rg -Fn "->renderFragmentView" site/web/app/plugins/wp-component-editor/` — MUST return zero hits. Any hit is a Critical or High finding (the old inline render path survived the refactor; the lesson's central discipline is violated).
- **Recursive-descent walker is config-driven (the weight-5 lesson)**: Read `SectionRenderService.php`'s private descent helpers. Verify the walker reads `$field['type']` at each level and branches on the discriminator (`'sections'`, `'children'`, `'tabs'`). It must NOT enumerate hardcoded paths (e.g., no string-literal `'page_tabs.content_tab.content'`); it must NOT contain a `findPathsToHandle`-style helper; it must NOT loop over a pre-computed path list.
- **Cross-source walker symmetry**: Read `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/SectionDescent.php`. Verify the two walkers visit the same set of section instances given the same `(config, valuesRecord)` tuple. The walkers are independent implementations (no code sharing — `rg -Fn "use WCEPro" site/web/app/plugins/wp-component-editor/` must return zero hits), but visited-set parity is the contract per the lesson's cross-source walker symmetry sub-discipline (L-Rec-1). Build a parity table in Appendix A.
- **Existing `PreviewControllerTest.php` passes byte-identical**: `git diff site/web/app/plugins/wp-component-editor/tests/PreviewControllerTest.php` MUST show an empty diff. A modified test file is a Critical or High finding (behaviour regression masked by test edits; the spec's acceptance criterion is unmet).
- **REST route registration follows the canonical pattern**: The new `register_rest_route` call in `RestController::register()` uses `self::NAMESPACE`, `\WP_REST_Server::CREATABLE`, a closure-based `permission_callback`, and `args` with `sanitize_callback` + `validate_callback`. The route URL is `/render-content/(?P<postId>\d+)`.
- **REST route permission strictness**: The permission_callback uses `current_user_can('edit_post', $postId)` (the per-post form), NOT `current_user_can('edit_posts')` (the broader form). The per-post form is required to prevent leaking rendered content for posts the user has no edit access to. A drift to `edit_posts` is a High finding (security).
- **REST route response shape**: The happy-path response is `{html: string}` keyed by `html`, status 200. Error responses use precise `rest_<route>_<failure-mode>` codes (e.g., `rest_render_content_render_failed`), not generic `rest_internal_error`.
- **Constructor signature extension is additive and ordered**: `RestController::__construct(ClipboardRepository $repository, SectionRenderService $sectionRenderService)` — the existing parameter is preserved AND ordered first. A reorder is a High finding (Bootstrap call semantics would break).
- **Bootstrap wiring**: `wp-component-editor.php` instantiates `\WCE\SectionRenderService` after `$configLoader` and `$sectionRenderer` are in scope. `\WCE\PreviewController` and `\WCE\RestController` both receive the service via constructor injection. The instantiation ordering is correct.
- **PHPUnit suite passes byte-identical for existing tests**: Re-run `make test` and verify all existing tests pass with no test-file modifications. The new `SectionRenderServiceTest` and `RenderContentRouteTest` both pass.
- **Diagram currency**: The two diagrams in `wpi-2-1`'s `diagrams` array (`preview/initial-load-sequence.md`, `preview/live-update-cycle.md`) were evaluated by the documentation step. Read the post-evaluation state of each diagram. Verify the live-update diagram now depicts `SectionRenderService` as a participant (if the documentation step's `/mermaid-diagram update` invocation succeeded). The initial-load diagram should be unchanged (the full-page render path is untouched). If either diagram is out-of-date, flag for a follow-on diagram task.
- **Assumption validation log**: A1 ("`PreviewController` is the only consumer of section-render logic") should have been updated by `wpi-2-1`'s documentation step. Read the Assumption Validation Log in `spec.md`. Verify A1's `Current Status` is `Confirmed`, `Validated When` is `Phase 2 (wpi-2-1)`, and `Outcome` cites the codebase-grep evidence. If A1 is still `Pending` or the row was not touched, that's a Medium finding (the documentation step's audit was incomplete). A2-A7 should remain untouched (they are downstream-phase surfaces).
- **Cross-plugin import direction**: Run `rg -Fn "use WCEPro" site/web/app/plugins/wp-component-editor/`. MUST return zero hits. Any hit is a Critical finding (the free→premium dependency direction is inverted, violating `wp-cross-plugin-hook-contract`).

### Task Design Assessment

For each of `wpi-2-1` and `wpi-2-2`, compare the task author's intentions in `task-creation-result.md` against actual execution:

1. **Prompt effectiveness**: Did the generator produce what the task-creation reasoning intended?
2. **Prompt issues**: Were any generator struggles traceable to ambiguous, missing, or conflicting instructions? Cite process reflections.
3. **Template catalogue usage**: Was `generator/refactor.md` adapted appropriately for `wpi-2-1`? Was `generator/rest-endpoint-php.md` (chosen over the plan's suggested `general.md`) the right choice for `wpi-2-2`? Was `evaluator/php-evaluator.md` the right evaluator template for both? Was `documentation/standard.md` adequate or should `documentation/deviation.md` have been used?
4. **Static context choices**: `wpi-2-1` placed a `generator/current-state.md` static context file carrying the verbatim current code shape. `wpi-2-2` placed a `generator/predecessor-output.md` carrying the prospective contract plus the runtime-read directive. Were both static-context files load-bearing for the generator's success? Did they prevent stale-line-number reasoning?

Findings inform Section 3.

### Process Observations

Read all `process-reflection-*.md` files from each Phase 2 task's `handoffs/` directory (typically six files per task: generator + evaluator + documentation). Aggregate friction patterns into Section 1's Process Observations subsection.

### Severity Categories

- **Critical (C)**: a refactors-replace violation surviving inside `PreviewController` (the old inline `view($templatePath, ...)->render()` call still present); a cross-source walker symmetry divergence (the new walker visits a different set of section instances than `SectionDescent`); a cross-plugin import inversion (`use WCEPro\` in free-plugin code); a modified `PreviewControllerTest.php` masking a behaviour regression; the new REST route uses `current_user_can('edit_posts')` instead of the per-post form (security leak).
- **High (H)**: the recursive-descent walker uses a path-and-loop helper instead of config-driven descent; a missing test method from `SectionRenderServiceTest` or `RenderContentRouteTest`; an unjustified deviation from the prescribed service surface (e.g., the constructor takes a different dependency); a constructor parameter reorder in `RestController` breaking Bootstrap call semantics; a missing assumption-log A1 update.
- **Medium (M)**: a documentation-step diagram evaluation that flagged outdated incorrectly OR failed to update when an update was warranted; an evaluator that classified a finding's severity inconsistently across iterations; an additional public method on `SectionRenderService` that's undocumented in the generator handoff; a deviation that the documentation step recorded with the wrong `budget_counted` flag; a test that pins an incorrect HTTP status (e.g., expects 403 when WP REST core actually returns 401 for the subscriber case).
- **Low (L)**: cosmetic style preferences; minor wording variations; PHPDoc verbosity; non-load-bearing pattern variations from the catalogue templates.

### Lesson Alignment Verification

Phase 2 prescribed two lessons for `wpi-2-1`: `refactors-replace` (weight 4) and `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5). `wpi-2-2`'s prescribed array is empty (no formal lessons), but `handoff-runtime-read` applies implicitly.

For each prescribed lesson on `wpi-2-1`:

- Verify the generator's handoff "Lessons applied" section enumerates the lesson by id verbatim (not paraphrased, not "No lessons were prescribed" when the array is non-empty per the slash-command-dispatch Phase 3 enumeration discipline).
- Verify the application is grounded in concrete artefacts (specific edit, verification step, static context that engaged the lesson).
- A missing enumeration is a Medium finding (process discipline); a misapplied lesson (e.g., refactors-replace claimed but the old code survives) is a Critical/High finding routed to Section 1.

For `wpi-2-2`'s implicit `handoff-runtime-read`: verify the generator's handoff includes a "Predecessor reality check" section confirming the runtime read of `wpi-2-1`'s handoff and noting any divergence. A missing predecessor-reality-check section is a Medium finding.

### Running Validation

Phase 2's `validations` array on the implementation tasks is `[php-test]`. The phase's validation surface is:

```
cd /data/projects/wp-component-editor/ && make up && make isAccessible
cd /data/projects/wp-component-editor/ && make test
```

Re-run independently of the task evaluators' runs. Capture verbatim output. A failing `make test` is a Critical finding; the spec's acceptance criterion ("All existing Vitest tests + PHPUnit suites (free + premium) continue to pass") is unmet.

Also verify `--testdox` discovery for the two new test classes:

```
cd /data/projects/wp-component-editor/ && docker exec wce_free_php_cli vendor/bin/phpunit --testdox 2>&1 | rg -A 20 "SectionRenderService"
cd /data/projects/wp-component-editor/ && docker exec wce_free_php_cli vendor/bin/phpunit --testdox 2>&1 | rg -A 20 "RenderContentRoute"
```

Both should appear in the output by name with their test methods listed. A missing class in `--testdox` means it is not in the suite path or the PSR-4 mapping is broken.

### Recommendation Decision

After analysis, recommend one of:

- **APPROVE**: the service's public surface matches the contract; refactors-replace adherence is clean (all three greps return zero hits); the recursive-descent walker is config-driven and visit-set-symmetric with `SectionDescent`; existing `PreviewControllerTest` passes byte-identical; the REST route registration follows the canonical pattern; the permission_callback uses the per-post form; the constructor extension is additive with parameter ordering preserved; `make test` passes the full suite; A1 is updated; diagrams are current. Minor issues (Low severity) can be deferred to `wpi-review-full`.
- **REQUEST_CHANGES**: issues must be fixed before Phase 3 starts. A walker shape divergence (path-and-loop instead of config-driven), a missing test method, an undocumented service-surface deviation, a constructor parameter reorder, a missing A1 update, an assumption-log row drift — each is an archetypal trigger.
- **BLOCK**: critical issues must be resolved immediately. A refactors-replace violation (old code survives), a cross-source walker symmetry divergence, a cross-plugin import inversion, a behaviour regression masked by test edits, a security leak from broader-than-per-post permissions — each is an archetypal BLOCK. Mark the most relevant task as `status: failed`.

## Output Format

Save the report to `.context/praxis/specs/wordpress-integrations/reviews/phase-2-review.md`. If this is a re-review, save to `.../reviews/phase-2-re-review.md`.

The report has three equally prominent sections, followed by Phase 2-specific appendices, then the final decision. Do not subordinate any section.

```markdown
# Code Review: wordpress-integrations — Phase 2: SectionRenderService extraction

## Summary
[High-level overview of what changed and why]

## Re-Review Status
[Only include this section for re-reviews]

## Changes Overview
| File | Changes | Assessment |
|------|---------|------------|
| includes/SectionRenderService.php | new file: config-driven section render service | PASS/WARN/FAIL |
| includes/PreviewController.php | refactor: consumes SectionRenderService; renderFragmentView removed | PASS/WARN/FAIL |
| includes/RestController.php | new POST /wce/v1/render-content route; constructor extended | PASS/WARN/FAIL |
| wp-component-editor.php | Bootstrap: SectionRenderService instantiated; injected into PreviewController + RestController | PASS/WARN/FAIL |
| tests/SectionRenderServiceTest.php | new file: covers descent shapes (top-level / tabs / children / orphan / disallowed-path) | PASS/WARN/FAIL |
| tests/RenderContentRouteTest.php | new file: covers auth-rejection + happy-path + body validation | PASS/WARN/FAIL |
| tests/PreviewControllerTest.php | byte-identical (parity check) | PASS/WARN/FAIL |

## Validation Results
| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | no TypeScript change in Phase 2 |
| Lint | N/A | no source-code change in TS/JS |
| Tests (Vitest) | N/A | no TS source change |
| Build | N/A | no JS source change |
| PHP-test | PASS/FAIL | see Appendix B re-run |
| SectionRenderService extraction verification | PASS/FAIL | see Appendix A |
| REST route verification | PASS/FAIL | see Appendix B |

## What's Good
[Positive aspects]

---

## Section 1: Code Findings

### Critical (C)
[Or "None."]

### High (H)
[Or "None."]

### Medium (M)
[Or "None."]

### Low (L)
[Or "None."]

### Process Observations

#### Common Friction Points
[Issues across the process reflections]

#### Effective Patterns
[Things that consistently went well]

#### Prompt Improvement Recommendations
[Specific prompt changes based on aggregated reflections]

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis
[Per task: were the prescribed lessons (refactors-replace, section-callsites-must-mirror-reconciliations-recursive-descent for wpi-2-1; empty array + implicit handoff-runtime-read for wpi-2-2) enumerated by id and grounded in concrete artefacts? Phase 2's two prescribed lessons are weight 4 and weight 5 — both are architectural and load-bearing for downstream phases. Misapplication is a Section-1 finding routed up to Critical/High.]

### Suggested Actions
[Specific actionable suggestions, or "No new lessons recommended" with rationale. Candidate patterns surfaced during Phase 2: the constructor-injection-for-shared-services pattern (RestController taking ClipboardRepository + SectionRenderService); the per-task-folder static-context briefing pattern (current-state.md + predecessor-output.md). If either recurs across enough phases, it may warrant a lesson; if it's narrowly scoped, the catalogue template is the right home.]

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment
[Per-task assessment — wpi-2-1's adaptation of refactor.md, wpi-2-2's adoption of rest-endpoint-php.md over the plan's general.md.]

### Manifest Summary
| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| wpi-2-1 | standard-pipeline.yaml | N | brief summary |
| wpi-2-2 | standard-pipeline.yaml | N | brief summary |
| wpi-2-review | review-pipeline.yaml | N | brief summary |

### Pattern Observations
[Customisation candidates, context removal candidates, etc. The Phase 2 tasks both placed substantial static-context files — current-state.md (wpi-2-1) carrying verbatim current code shape; predecessor-output.md (wpi-2-2) carrying the prospective contract plus runtime-read directive. Both turned out to be load-bearing. If this pattern holds across Phase 4 (which has handoff-runtime-read concerns of its own per the spec's Yoast integration), the briefing-file shape may warrant codifying as a default for tasks with non-trivial predecessor handoffs.]

### Specific Recommendations
[Per recommendation: Template, Change, Evidence, Rationale, Priority. Or "None."]

---

## Phase 2-Specific Analyses

### Appendix A — SectionRenderService Extraction Verification

Re-run the refactors-replace + recursive-descent verifications independently of the task evaluator's runs. Capture verbatim output for each command.

1. **Refactors-replace zero-inline-render-call grep** (per lesson `refactors-replace`, weight 4):

   ```
   cd /data/projects/wp-component-editor/ && rg -Fn "view(\$templatePath" site/web/app/plugins/wp-component-editor/includes/PreviewController.php
   cd /data/projects/wp-component-editor/ && rg -Fn "renderFragmentView" site/web/app/plugins/wp-component-editor/
   cd /data/projects/wp-component-editor/ && rg -Fn "->renderFragmentView" site/web/app/plugins/wp-component-editor/
   ```

   Each MUST return zero hits. Any hit is a Critical finding routed to Section 1.

2. **Service surface contract verification**:

   ```
   cd /data/projects/wp-component-editor/ && rg -Fn "public function " site/web/app/plugins/wp-component-editor/includes/SectionRenderService.php
   ```

   Expected: at least `__construct` and `render`. Cross-reference against `wpi-2-1`'s handoff "Service API surface" section. Any additional public method should be documented in the handoff; an undocumented public method is a Medium finding.

3. **Recursive-descent walker shape audit** (per lesson `section-callsites-must-mirror-reconciliations-recursive-descent`, weight 5):

   Open `SectionRenderService.php` with the Read tool. Locate the private descent helpers. Verify each helper:
   - Takes `$field` (or `$configFields`) and inspects `$field['type']` at the top of the function body.
   - Branches on the discriminator (`'sections'`, `'children'`, `'tabs'`) — each branch recurses into the appropriate sub-tree.
   - Does NOT contain a string-literal path enumeration (e.g., no `'page_tabs.content_tab.content'` in the source).
   - Does NOT contain a `findPathsTo`-style helper that pre-computes paths.

   If the walker shape diverges from this audit, the finding is Critical (architectural anchor of Phase 2 is unsound; Phase 4 + 6 cannot build on it safely).

4. **Cross-source walker symmetry parity table** (per lesson L-Rec-1):

   Build a parity table comparing the free `SectionRenderService` walker against the premium `wp-component-editor-pro/includes/Migrations/SectionDescent.php` walker. One row per descent shape:

   | Descent shape | Free SectionRenderService walker | Premium SectionDescent walker |
   |---|---|---|
   | Top-level sections (`content[]` flat) | visits ALL instances | visits ALL instances |
   | children-wrapped sections (`section.children[].sub_sections[]`) | visits ALL nested instances | visits ALL nested instances |
   | tabs-wrapped sections (`page_tabs.content_tab.content[]`) | visits ALL tab-nested instances | visits ALL tab-nested instances |
   | nested-inside-section (sections containing sections) | recurses through arbitrary depth | recurses through arbitrary depth |
   | orphan section instance (handle has no matching config) | silently skipped | silently skipped |

   Verify each row by reading both walkers' code. A divergence (e.g., the free walker visits tab-nested instances but the premium walker doesn't, or vice versa) is a Critical finding — Phase 4 (Yoast) and Phase 7+ (mass migrations) depend on visit-set parity for trust.

5. **Cross-plugin import direction check**:

   ```
   cd /data/projects/wp-component-editor/ && rg -Fn "use WCEPro" site/web/app/plugins/wp-component-editor/
   ```

   MUST return zero hits. Any hit is a Critical finding (the free→premium dependency direction is inverted).

6. **Existing PreviewControllerTest parity check**:

   ```
   cd /data/projects/wp-component-editor/ && git diff <phase-2-start-commit>..HEAD -- site/web/app/plugins/wp-component-editor/tests/PreviewControllerTest.php
   ```

   The diff MUST be empty. A modified file is a Critical finding (behaviour regression masked by test edits; the spec's acceptance criterion "Existing PHPUnit preview-controller suite continues to pass without modification" is unmet).

7. **Bootstrap instantiation order check**:

   Read `site/web/app/plugins/wp-component-editor/wp-component-editor.php`. Verify the instantiation order:
   - `$configLoader = new \WCE\ConfigLoader(...)` (line ~24)
   - `$sectionRenderer = new \WCE\SectionRenderer()` (line ~28)
   - `$sectionRenderService = new \WCE\SectionRenderService($configLoader, $sectionRenderer)` (new, after `$sectionRenderer`)
   - `$previewController = new \WCE\PreviewController($sectionRenderService)` (post-edit)
   - `$restController = new \WCE\RestController($clipboardRepository, $sectionRenderService)` (post-edit)

   A wrong order (e.g., `$previewController` instantiated before `$sectionRenderService`) is a High finding.

### Appendix B — REST Route Verification

Re-run the route-shape + auth + body-validation verifications independently of the task evaluator's runs.

1. **Route registration mechanical audit**:

   ```
   cd /data/projects/wp-component-editor/ && rg -Fn "self::NAMESPACE" site/web/app/plugins/wp-component-editor/includes/RestController.php
   cd /data/projects/wp-component-editor/ && rg -Fn "render-content/(?P<postId>" site/web/app/plugins/wp-component-editor/includes/RestController.php
   cd /data/projects/wp-component-editor/ && rg -Fn "WP_REST_Server::CREATABLE" site/web/app/plugins/wp-component-editor/includes/RestController.php
   ```

   Expected: `self::NAMESPACE` returns 4 hits (three clipboard + one render-content); `render-content/(?P<postId>` returns 1 hit; `WP_REST_Server::CREATABLE` returns at least 2 hits (clipboard POST + render-content POST).

2. **Permission strictness audit** (security-critical):

   ```
   cd /data/projects/wp-component-editor/ && rg -Fn "current_user_can('edit_post'" site/web/app/plugins/wp-component-editor/includes/RestController.php
   ```

   MUST return one hit (the new route's per-post permission_callback). A drift to `current_user_can('edit_posts')` is a Critical finding (security leak — broader permission than the operation requires; users with edit_posts on some posts can request rendered content for any post).

3. **Error-code precision audit**:

   ```
   cd /data/projects/wp-component-editor/ && rg -Fn "rest_render_content" site/web/app/plugins/wp-component-editor/includes/RestController.php
   ```

   Expected: at least one hit (the handler's catch-block error code; e.g., `rest_render_content_render_failed`). A generic `rest_internal_error` is a Medium finding (the rest-endpoint-php template's section 4 prescribes precise codes).

4. **Constructor signature additive check**:

   ```
   cd /data/projects/wp-component-editor/ && git diff <phase-2-start-commit>..HEAD -- site/web/app/plugins/wp-component-editor/includes/RestController.php | rg -A 5 "__construct"
   ```

   The diff should show the existing `$repository` parameter unchanged AND first; the new `$sectionRenderService` parameter ADDED AND second. A reorder is a High finding.

5. **PHPUnit re-run**:

   ```
   cd /data/projects/wp-component-editor/ && make up
   cd /data/projects/wp-component-editor/ && make isAccessible
   cd /data/projects/wp-component-editor/ && make test
   ```

   The entire suite (free + premium) must pass. A failing test is a Critical finding (the spec's acceptance criterion is unmet). `baseline: true` failures fail the verdict per `test-failures-never-out-of-scope`.

6. **`--testdox` discovery for the two new test classes**:

   ```
   cd /data/projects/wp-component-editor/ && docker exec wce_free_php_cli vendor/bin/phpunit --testdox 2>&1 | rg -A 20 "SectionRenderService"
   cd /data/projects/wp-component-editor/ && docker exec wce_free_php_cli vendor/bin/phpunit --testdox 2>&1 | rg -A 20 "RenderContentRoute"
   ```

   Both classes must appear with their test methods listed. A missing class means it is not in the PHPUnit suite path or the PSR-4 mapping is broken — a High finding.

7. **End-to-end smoke test (optional but recommended)**:

   Inside the `wce_free_php_cli` container, fire a request against the new route and verify the shape:

   ```
   cd /data/projects/wp-component-editor/ && docker exec wce_free_php_cli wp eval "
   \$req = new WP_REST_Request('POST', '/wce/v1/render-content/1');
   \$req->set_body_params(['values' => []]);
   wp_set_current_user(1);  // assumes admin user id 1 exists
   \$resp = rest_do_request(\$req);
   echo 'Status: ' . \$resp->get_status() . PHP_EOL;
   var_export(\$resp->get_data());
   "
   ```

   Expected: status 200, `{html: '...'}` (the HTML may be empty for a post with no sections). Status 401/403 means the admin user setup or nonce wiring is off. Status 500 means the handler or service threw. Capture verbatim.

8. **Assumption A1 audit**:

   ```
   cd /data/projects/wp-component-editor/ && rg -A 1 "^\\| A1 \\|" .context/praxis/specs/wordpress-integrations/spec.md
   ```

   Verify A1's row in the Assumption Validation Log:
   - `Current Status` is `Confirmed` (or `Invalidated`/`Refined` with rationale).
   - `Validated When` cites `Phase 2 (wpi-2-1)`.
   - `Outcome` cites the codebase-grep evidence.

   If A1 is still `Pending` or the row is untouched, that's a Medium finding (the documentation step's Assumption Log audit was incomplete).

Paste each command's output verbatim. Any failure is a finding categorised per the severity table.
```

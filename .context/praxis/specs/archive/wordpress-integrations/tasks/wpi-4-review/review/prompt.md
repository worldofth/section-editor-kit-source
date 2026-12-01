# Review — wpi-4-review: Phase 4 review — Yoast SEO content-analysis integration

You are conducting a phase review of Phase 4 of the `wordpress-integrations` spec. Phase 4 ships the Yoast SEO content-analysis integration via a two-task split:

- `wpi-4-1` authored the integration scaffold: a new Vite entry `yoastIntegration: 'src/integrations/yoast/index.ts'`, a new `AssetLoader::enqueueYoastIntegration` method gated on `defined('WPSEO_VERSION')` with a `version_compare(WPSEO_VERSION, '24.6', '<')` admin notice for older Yoast versions, wiring in `wp-component-editor.php`'s `admin_enqueue_scripts` callback (called on `$screen->base === 'post'`), an extension of the `script_loader_tag` filter to cover the new `wce-yoast-integration` handle (or whatever the wpi-4-1 generator chose), and a no-op TypeScript skeleton at `src/integrations/yoast/index.ts` with feature-detect + `YoastSEO:ready` jQuery event listener.

- `wpi-4-2` expanded the skeleton into the full Yoast bridge: a synchronous `registerModification('content', cb, 'WPComponentEditor', 10)` callback returning `data + cachedHtml` (module-level `let cachedHtml: string = ''`), a debounced subscriber attached AFTER `registerPlugin` + `registerModification` complete (per the `module-store-subscribe-before-publish-effect-ordering` lesson weight 2), a fetch wrapper against `POST /wce/v1/render-content/{postId}` (consumed unchanged from `wpi-2-2`) with proper rejection-shape handling per `wp-apifetch-parse-false-rejects` (lesson weight 2), `YoastSEO.app.refresh()` after each successful fetch, and a dual-path agent-browser validation (Path A Yoast active + Path B Yoast deactivated) on the free docker site.

Together these two tasks close the spec's Phase 4 acceptance criterion: "Yoast's analysis sidebar reflects content changes from `_wce_data` fields within a single debounce window" AND "With Yoast deactivated, the editor loads without JS errors and behaves identically to before this spec landed." The defensive-coding posture (every external API call try/catch-wrapped; feature-detect at module load; admin notice for Yoast <24.6) is the spec's architectural anchor for Phase 4: "Yoast integration as a defensive boundary" per the Architecture Overview.

This review adapts `.context/praxis/templates/review/phase-review.md`. The three-section spine (Section 1 Code Findings / Section 2 Lesson Recommendations / Section 3 Template Catalogue Recommendations) is NON-NEGOTIABLE. Phase 4-specific concerns are layered as three appendices after Section 3 and before the final Recommendation, following the canonical phase-review adaptation pattern. The five prescribed lessons on `wpi-4-2` — `module-store-subscribe-before-publish-effect-ordering` (weight 2), `wp-apifetch-parse-false-rejects` (weight 2), `acceptance-criteria` (weight 4), `test-failures-never-out-of-scope` (weight 5), and `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4) — are load-bearing for Appendices A, B, and C.

## Working Directory

```
/data/projects/wp-component-editor/
```

Prefix `cd /data/projects/wp-component-editor/ && ...` for any Bash invocation that depends on a specific cwd.

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` from Bash. Use the Grep tool (ripgrep under the hood), or call `rg` directly. For literal-brace or regex-metacharacter searches, use `rg -F`.

## Context

You are reviewing phase `4` of spec `wordpress-integrations`. The spec directory is at `.context/praxis/specs/wordpress-integrations/`.

### Context Loading Procedure

Load context in this order:

1. **Task index**: `.context/praxis/specs/wordpress-integrations/tasks/index.yaml`. Identify all Phase 4 tasks: `wpi-4-1`, `wpi-4-2`, and this review task. Note their statuses, complexity, deviations, and `lessons` fields. `wpi-4-1`'s lessons array should be empty; `wpi-4-2`'s should be `[module-store-subscribe-before-publish-effect-ordering, wp-apifetch-parse-false-rejects, acceptance-criteria, test-failures-never-out-of-scope, live-user-reproductions-belong-to-agent-browser-not-playwright]`.

2. **Progress sessions**: `.context/praxis/specs/wordpress-integrations/progress/index.yaml`. Filter the `sessions` array for entries whose `task_id` matches any Phase 4 task. Read every matching session `.md` file.

3. **Task-creation handoffs**: For each of `wpi-4-1` and `wpi-4-2`, read `tasks/{task-id}/handoffs/task-creation-result.md`.

4. **Generator and evaluator handoffs**: For each task, read the latest `tasks/{task-id}/handoffs/generator-result*.md` and `evaluator-result*.md` (the latest passing iteration if there were multiple). The generators' Deviations sections are load-bearing — especially `wpi-4-2`'s, which has latitude on multiple architectural choices.

5. **Process reflections**: Read `tasks/{task-id}/handoffs/process-reflection-*.md` for each task (six files total: generator + evaluator + documentation × wpi-4-1 + wpi-4-2). Aggregate friction patterns for Section 1's Process Observations.

6. **Previous review check**: Glob `.context/praxis/specs/wordpress-integrations/reviews/phase-4-review.md` and `.../phase-4-re-review.md`. If present, this is a re-review; filter progress for `type: review-fix` sessions related to this phase.

7. **Git history**: `cd /data/projects/wp-component-editor/ && git log --oneline` to find Phase 4's commits. Identify the phase-start commit (the first commit that touches `tasks/wpi-4-1/` or any Phase 4 deliverable file) and end commit (HEAD if no re-review).

8. **Git diff**: For a non-re-review:

   ```
   cd /data/projects/wp-component-editor/ && git diff <phase-4-start-commit>..HEAD
   ```

   For a re-review, scope to remediation commits.

9. **Lessons**: `.context/praxis/lessons/index.yaml` plus the detail files for the five prescribed lessons on `wpi-4-2`:
   - `.context/praxis/lessons/module-store-subscribe-before-publish-effect-ordering.md`
   - `.context/praxis/lessons/wp-apifetch-parse-false-rejects.md`
   - `.context/praxis/lessons/acceptance-criteria.md`
   - `.context/praxis/lessons/test-failures-never-out-of-scope.md`
   - `.context/praxis/lessons/live-user-reproductions-belong-to-agent-browser-not-playwright.md`

10. **Config**: `.context/praxis/config/commands.json` (validation commands; relevant for Appendix A's docker-site URLs and credentials).

11. **Deliverables themselves**: Read the post-phase files in full before drafting findings:
    - `src/integrations/yoast/index.ts` (the bridge at HEAD; the expansion from skeleton to full bridge)
    - Optional split files if Option B was used: `src/integrations/yoast/yoastBridge.ts`, `src/integrations/yoast/renderContentClient.ts`
    - `src/integrations/yoast/index.test.ts` (and any paired tests if split)
    - `vite.config.ts` (confirm the yoastIntegration entry is in rollupOptions.input, UNCONDITIONAL)
    - `site/web/app/plugins/wp-component-editor/includes/AssetLoader.php` (the new enqueue method)
    - `site/web/app/plugins/wp-component-editor/wp-component-editor.php` (the wiring + the extended script_loader_tag filter)
    - Optional: a small React-tree change if the wpi-4-2 generator chose the global-write postId/values reader (`src/App.tsx` or `src/contexts/EditorStateContext.tsx`)
    - `.context/praxis/specs/wordpress-integrations/tasks/wpi-4-2/generator/yoast-bridge-architecture.md` (the architectural-decision-context that the generator was instructed to follow)
    - `.context/praxis/specs/wordpress-integrations/tasks/wpi-4-2/handoffs/screenshots/yoast-path-{a,b}-*.png` (the browser-test evidence)
    - `.context/praxis/specs/wordpress-integrations/spec.md` (the Requirements section's "Yoast integration (Phase 4)" subsection AND the Assumption Validation Log — specifically row A3)

## How to Work

### Analysis Dimensions

Analyze all changes across these dimensions:

- **Defensive posture (the spec's architectural anchor)**: Every external API call in `src/integrations/yoast/index.ts` (and any split files) is try/catch-wrapped or gated on a defensive optional-chain check. The free-build path must not throw when Yoast is absent or shape-mismatched. This is verified directly in Appendix A.

- **Yoast version-pin handling**: `AssetLoader::enqueueYoastIntegration` (or whatever method wpi-4-1's generator named it) checks `defined('WPSEO_VERSION')` and emits an admin notice via `admin_notices` when `version_compare(WPSEO_VERSION, '24.6', '<')` is true. The comparison direction is `'<'`, not `'>'` — a flipped direction would fire the notice on every supported version. The minimum-version pin matches `yoast-acf-analysis`'s baseline.

- **Bootstrap order (per module-store-subscribe-before-publish-effect-ordering)**: Inside the `YoastSEO:ready` listener, the order is: (1) `YoastSEO.app.registerPlugin('WPComponentEditor', ...)`, then (2) `YoastSEO.app.registerModification('content', cb, 'WPComponentEditor', 10)`, then (3) attach the debounced subscriber. Inverting (3) before (1) and (2) would cause the first fetch + refresh against an unregistered modification.

- **Sync-callback discipline (CRITICAL gate)**: The function passed to `YoastSEO.app.registerModification('content', ...)` is synchronous. NOT declared `async`. NO `await` in the body. NO `.then(...)` chains where the returned promise is awaited. NO fetch/apiFetch invocations. Returns string synchronously. Wrapped in try/catch so a defensive failure returns `cachedHtml` alone rather than throwing. ANY violation is a CRITICAL finding; the failure mode (Yoast analysis breaks silently) is the canonical Phase 4 trap.

- **apiFetch rejection-shape handling (per wp-apifetch-parse-false-rejects)**: The fetch wrapper's catch branch matches the parse-mode contract. For `parse: false`: `err instanceof Response` discrimination + Vitest mocks using `mockRejectedValueOnce(new Response(JSON.stringify(body), { status }))`. For `parse: true` (default): a `WP_Error`-shaped catch + mocks using `mockRejectedValueOnce({code, message, data})`. In either case: the catch branch does NOT throw, does NOT update `cachedHtml`, does NOT call `YoastSEO.app.refresh()`.

- **Debounce-window selection**: 500ms when `__FEATURE_LIVE_PREVIEW__` is true (mirrors `usePreview`'s window), 1000ms otherwise. Hardcoding to one value is a MEDIUM finding. The values should have an inline rationale comment if not derived from a named constant.

- **Assumption A3 status**: The spec's Assumption Validation Log row A3 ("Yoast's `content` modification accepts large rendered HTML without performance hit") was the Phase 4 validation point. Confirm A3 has been updated by the wpi-4-2 documentation step to `Confirmed`, `Refined`, or remained `Pending` with explanation. A row still `Pending` after Phase 4 closes is a Medium finding unless the wpi-4-2 documentation step explicitly explained why Path A could not exercise a realistic-size page.

- **Cross-build path correctness**: The wpi-4-2 validations array includes only `build:free` (not `build:premium`). The integration must work identically on both builds. If the wpi-4-2 generator did not run `build:premium` locally, premium-specific defects may surface here. Run `npm run build:premium` as part of the review's Appendix A pre-flight to confirm the bundle builds without error.

- **Boundary discipline**: Confirm the wpi-4-2 generator did NOT modify any wpi-4-1 deliverable beyond expanding the skeleton's IIFE body (`vite.config.ts`, `AssetLoader.php`, `wp-component-editor.php`, the outer IIFE shape of `src/integrations/yoast/index.ts`). Confirm no new npm packages were added (read package.json diff). Confirm no Playwright spec was authored under `tests/e2e/` (read git status / diff). Confirm no Sage theme template was modified.

- **Lessons enumeration discipline**: The `wpi-4-2` lessons array has five entries; the `wpi-4-1` array is empty. Confirm each task's generator handoff enumerates its lessons array correctly (verbatim ids with grounding artefacts; "empty array" stated explicitly for wpi-4-1; no deprecated "No lessons were prescribed" phrasing).

- **Task design assessment**: Compare each task's `task-creation-result.md` (the author's intentions) against the actual execution outcomes. Did the generator follow the prompt faithfully? Were the static-context briefing files (`yoast-bridge-architecture.md`, `integration-sites.md`, `predecessor-output.md`) load-bearing? Did the architectural-decision-context's recommended-architecture diagram prevent the iter-1 misshape of "async callback + fetch inside"? Did the integration-sites file's four-touchpoint inventory prevent missed touchpoints? Did the wpi-4-1 → wpi-4-2 task split work cleanly, or did wpi-4-2 need to retroactively modify wpi-4-1's deliverables?

### Process Observations

Read all `process-reflection-*.md` files from each task's `handoffs/` directory within this phase. Aggregate the patterns across all reflections:

1. **Common friction points**: Issues that multiple agents reported across different tasks. These indicate systemic prompt problems rather than task-specific issues. Phase 4 candidates include: Yoast API discovery (the actual shape of `YoastSEO.app.registerModification`'s callback contract); jQuery `YoastSEO:ready` event timing relative to `wp-api-fetch` availability; debounce-window selection deliberation; postId/values reader choice deliberation.

2. **Effective patterns**: Things that consistently went well. Candidates: the architectural-decision-context's pre-resolution of the sync/async separation; the integration-sites file's file:line touchpoint inventory; the runtime-read of wpi-4-1's handoff for the handle name; the dual-path browser scenario's evidence-grounded verification.

3. **Prompt improvement recommendations**: Based on the aggregated reflections, identify specific prompt changes that would reduce friction or improve output quality. Each recommendation should cite which reflections support it and what specific template or prompt file should change.

Include these observations in Section 1's "Process Observations" subsection.

### Task Design Assessment

For each task that has a `task-creation-result.md` handoff, compare the task author's stated intentions against the actual execution outcomes:

1. **Prompt effectiveness**: Did the generator produce what the task-creation reasoning intended? Where did the generator follow the prompt faithfully, and where did it deviate or misinterpret?

2. **Prompt issues**: Were any generator struggles traceable to ambiguous, missing, or conflicting instructions in the prompts? Cite specific friction from process reflections.

3. **Template catalogue usage**: Were composition catalogue patterns used effectively? Did the task author's template selection match the actual task shape? wpi-4-1 used `general.md` + `integration-sites.md`; wpi-4-2 used `react-component.md` + `architectural-decision-context.md`. Did `react-component.md` carry the right disciplines despite the deliverable having no JSX? Did the `architectural-decision-context.md` shape prevent the canonical sync/async misshape?

4. **Validations accuracy**: Were the validations arrays in the task prompts correct and complete? Did the evaluator catch what it should, or were validations too strict, too loose, or missing key checks? Specifically: should `build:premium` have been in `wpi-4-2`'s validations array? Should `php-test` have been added to either task's array (the AssetLoader.php changes from wpi-4-1 are PHP runtime code, but no PHPUnit was added)?

Summarize these findings per task, then identify cross-task patterns. Findings from this assessment inform the Section 3 Template Catalogue Recommendations.

### Severity Categories

- **Critical**: Issues that prevent the phase from being shippable.
  - Sync-callback discipline violated (async/await/fetch inside the registered modification callback — Yoast analysis broken silently).
  - Free build crashes when Yoast absent (Path B reproducible failure).
  - Unwrapped external API call on the Yoast-absent code path.
  - apiFetch rejection-shape mishandled in a way that updates cachedHtml on non-2xx or calls refresh on error.

- **High**: Significant issues that should be fixed before phase passes.
  - Bootstrap order inverted (subscriber attaches before registerModification completes).
  - apiFetch rejection-shape mocked incorrectly in Vitest tests (mockResolvedValueOnce against parse:false production code; mockResolvedValueOnce of WP_Error-shape against parse:true production code).
  - Missing version-gate admin notice when Yoast <24.6.
  - Version-gate comparison direction flipped (notice fires on supported versions).
  - Debounce window hardcoded to one value without `__FEATURE_LIVE_PREVIEW__` branch.
  - Defensive-coding gap on a non-critical-path external call (try/catch missing on a path that runs only when Yoast is active but a method's shape changed mid-version).

- **Medium**: Quality issues worth addressing.
  - Missing inline rationale comment on debounce window magic numbers.
  - postId/values reader mechanism is non-standard without recorded rationale.
  - Lessons enumeration drift (lesson omitted or paraphrased in handoff).
  - A3 left as Pending despite Path A evidence.
  - Diagram `architecture/overall-architecture.md` not updated despite the wpi-4-2 changes touching that surface.

- **Low**: Minor improvements.
  - Cosmetic TypeScript formatting variations.
  - Non-load-bearing handoff phrasing.
  - Magic-number Vitest debounce timings not centralised in a named constant.

### Recommendation Decision

Based on findings across all sections, recommend ONE of:

- **APPROVE**: Sync-callback discipline confirmed at HEAD; bootstrap order canonical; apiFetch rejection handled correctly per the parse-mode contract; defensive-posture verified by Path B re-run (Appendix A); A3 updated; zero High/Critical findings; lessons enumerated per discipline.

- **REQUEST_CHANGES**: A defensive-coding gap is surfaced; the version-gate admin notice is missing or fires backwards; the debounce-window selection lacks the `__FEATURE_LIVE_PREVIEW__` branch; A3 status not updated despite evidence; a process-observations recurring pattern warrants a prompt-improvement recommendation. List specific findings with severity and required fixes.

- **BLOCK**: Sync-callback discipline violated (async/await/fetch inside the registered modification callback); free build crashes when Yoast absent (Path B reproducible); apiFetch rejection-shape misshandled in a way that updates cachedHtml or calls refresh on non-2xx.

## Output Format

The review report has three equally prominent sections, in this order, followed by the Phase-4-specific appendices, then the final Recommendation. Write the report to a file path appropriate for the orchestrator (typically `.context/praxis/specs/wordpress-integrations/reviews/phase-4-review.md`).

### Section 1: Code Findings

Categorise by severity. Each finding includes:

- **ID**: F-1, F-2, ... (sequential).
- **Severity**: Critical / High / Medium / Low.
- **Location**: file:line precision.
- **Description**: what the issue is.
- **Suggested fix**: how to resolve.
- **Lesson reference** (if applicable): which lesson this maps to (e.g., `wp-apifetch-parse-false-rejects`).

Include a "Process Observations" subsection at the end of Section 1 that aggregates the process-reflection findings (common friction, effective patterns, prompt-improvement recommendations).

### Section 2: Lesson Recommendations

State explicitly whether new lessons are recommended OR whether existing lessons should be sharpened/deprecated. If "no new lessons recommended", explain the rationale (e.g., "the five prescribed lessons covered the Phase 4 surface adequately; no new pattern surfaced that warrants codifying").

Each recommendation includes:

- **Type**: new lesson / sharpening / deprecation.
- **Lesson identifier** (proposed for new lessons; existing id for sharpening/deprecation).
- **Summary**: one-paragraph description.
- **Source patterns**: which Phase 4 observations grounded this recommendation.

### Section 3: Template Catalogue Recommendations

State explicitly whether template catalogue changes are recommended OR whether existing templates served Phase 4 adequately. If recommended:

- **Type**: new template / template modification / selection-guidance update.
- **Template file**: which `.md` under `.context/praxis/templates/`.
- **Proposed change**: concrete edit.
- **Source patterns**: which Phase 4 task-design observations grounded this recommendation.

Candidate template changes likely to surface from Phase 4:

- Whether `react-component.md`'s use for non-JSX TS modules is a template-mismatch worth a `general.md` enhancement OR a new variant.
- Whether `architectural-decision-context.md`'s use for the sync/async separation should propagate the recommended-architecture-diagram pattern to other static-context guidance.
- Whether `integration-sites.md` should be updated based on the four-touchpoint inventory pattern (wpi-4-1 used it; assess whether the per-touchpoint failure-mode callouts were load-bearing).

### Appendix A — Defensive-posture independent re-verification

Re-run the Yoast-deactivated path on the FREE docker site to confirm zero JS errors + full editor functionality.

Steps:

1. `make ps SITE=free` — docker up; if not, `make up SITE=free`.
2. `make wp SITE=free plugin deactivate wordpress-seo`. Confirm via `make wp SITE=free plugin list --status=active` — wordpress-seo absent; contact-form-7 still active.
3. Launch agent-browser; log into the free site WP admin.
4. Reload the post-edit screen on a test page (find via `make wp SITE=free post list --post_type=page --fields=ID,post_title`).
5. Open browser console (or capture via agent-browser console-log API).
6. Verify:
   - Zero JS errors from `yoastIntegration` or from the bridge module's IIFE.
   - The post-edit screen renders fully (wce editor mounts and is interactive).
   - No POST to `/wce/v1/render-content/{postId}` fires (Yoast absent = no subscriber = no fetch).
7. Edit a field; save the page. Confirm save succeeds.
8. Capture a screenshot to `.context/praxis/specs/wordpress-integrations/tasks/wpi-4-review/handoffs/screenshots/appendix-a-yoast-deactivated.png`.
9. **Restore**: `make wp SITE=free plugin activate wordpress-seo`. Confirm via plugin list.

Record the outcome in the appendix.

**Fallback path** per `browser-crash-fallback-via-analysis` (weight 4): if agent-browser crashes / times out, cURL the post-edit URL with wordpress-seo deactivated; verify response body has no `yoastIntegration`-related console.error markers; inspect the dist bundle for the silent-no-op feature-detect via Read tool. Fallback verdicts are valid.

### Appendix B — Sync-callback discipline audit

Read `src/integrations/yoast/index.ts` (and any split files if Option B was used) at HEAD.

Steps:

1. Find the function passed to `YoastSEO.app.registerModification('content', ...)`.
2. Confirm:
   - NOT declared `async`.
   - NO `await` expressions in the body.
   - NO `.then(...)` chains where the chained promise is returned.
   - NO `fetch` / `apiFetch` invocations in the body.
   - Returns `string` synchronously.
   - Wrapped in try/catch (so defensive failure returns `cachedHtml` alone rather than throwing).
3. Confirm `cachedHtml` is module-level (a `let` at the top of the file, NOT inside a function or class).

ANY violation is a CRITICAL finding. Record the outcome verbatim with line citations.

### Appendix C — apiFetch rejection-shape audit

Read the fetch invocation in the bridge.

Steps:

1. Identify the `parse` mode (true or false).
2. **For `parse: false`**: confirm the catch branch uses `err instanceof Response` discrimination AND the Vitest tests use `mockRejectedValueOnce(new Response(...))` for the non-2xx path. Confirm the response body is read via `await err.json()` or `err.status` inside the catch branch.
3. **For `parse: true`** (default): confirm the catch branch handles the `WP_Error`-shaped object thrown by apiFetch on non-2xx (typically a plain object with `code`, `message`, `data` fields). Confirm the Vitest tests use `mockRejectedValueOnce({code: 'rest_render_content_render_failed', message: '...', data: {...}})` for the non-2xx path.
4. In either case, confirm the catch branch:
   - Does NOT throw to the caller.
   - Does NOT update `cachedHtml`.
   - Does NOT call `YoastSEO.app.refresh()`.

ANY violation that flips one of these guarantees is a HIGH or CRITICAL finding per the consequence severity. Record the outcome with line citations.

### Final Recommendation

State your verdict (APPROVE / REQUEST_CHANGES / BLOCK) with a one-paragraph rationale grounded in the three sections + three appendices.

## What you do NOT do

- You do NOT modify any code. The review-fix step handles remediation if the human approves it.
- You do NOT run `git commit` or stage files.
- You do NOT spawn sub-agents.
- You do NOT write progress entries. The documentation step does that.
- You do NOT pre-classify any failure as `baseline: true`. Per `test-failures-never-out-of-scope` (weight 5), red is red.

## Output

Write the review report to `.context/praxis/specs/wordpress-integrations/reviews/phase-4-review.md` (or `phase-4-re-review.md` for a re-review). Write a brief process reflection to `handoffs/process-reflection-review.md` per `.context/praxis/templates/handoff/process-reflection.md`. The orchestrator's documentation step reads both.

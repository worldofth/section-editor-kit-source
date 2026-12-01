# Review — wpi-3-review: Phase 3 review — Shortcode pass-through in text-typed fields

You are conducting a phase review of Phase 3 of the `wordpress-integrations` spec. Phase 3 ships shortcode pass-through in text/textarea/wysiwyg fields via a new plugin-side helper plus a Sage theme block-template sweep:

- `wpi-3-1` authored the global PHP helper `wce_text($value): string` in `site/web/app/plugins/wp-component-editor/includes/helpers.php`. The helper's body is a three-layer pipeline: `do_shortcode((string) $value)` → `wp_kses_post($rendered)` → `apply_filters('wpce_text_value', $filtered, $value)`. The helper is `require_once`'d from the plugin entry between the autoloader and the first class instantiation. Paired PHPUnit coverage at `tests/HelpersTest.php` pins each pipeline layer.

- `wpi-3-2` swept five Sage block templates (`cta-1`, `header-5`, `feature-layout-3`, `content-22`, `kitchen-sink`) rewriting every text/textarea/wysiwyg field emission from `{{ $data['handle'] ?? '' }}` (escaped) to `{!! wce_text($data['handle'] ?? '') !!}` (raw, via the helper). The `content-22.blade.php:13` and `kitchen-sink.blade.php:46` direct `wp_kses_post(...)` calls were consolidated into `wce_text(...)`. `mass-migration-test.blade.php` was preserved as a confounder (no paired YAML; synthetic test fixture). The agent-browser CF7 validation pass confirmed `[contact-form-7 id="X"]` renders on both the free and premium docker sites' published frontends AND inside the live-preview iframes (four checkpoint screenshots).

Together these two tasks close the spec's Phase 3 acceptance criterion: "`[shortcode]` pasted into a `text`, `textarea`, or `wysiwyg` field renders correctly on the published frontend AND inside the live-preview iframe". The helper is now the chokepoint for every Blade text-typed emission; downstream Phase 4 (Yoast SEO integration) and Phase 6 (premium shortcode field) will rely on the `wpce_text_value` filter hook the helper exposes.

This review adapts `.context/praxis/templates/review/phase-review.md`. The three-section spine (Section 1 Code Findings / Section 2 Lesson Recommendations / Section 3 Template Catalogue Recommendations) is NON-NEGOTIABLE. Phase 3-specific concerns are layered as appendices after Section 3 and before the final Recommendation, following the canonical phase-review adaptation pattern. The three prescribed lessons on `wpi-3-2` — `acceptance-criteria` (weight 4), `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4), and `sweep-table-in-handoff` (weight 3) — are load-bearing for Appendices A and B.

## Working Directory

```
/data/projects/wp-component-editor/
```

Prefix `cd /data/projects/wp-component-editor/ && ...` for any Bash invocation that depends on a specific cwd.

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` from Bash. Use the Grep tool (ripgrep under the hood), or call `rg` directly. For literal-brace or regex-metacharacter searches, use `rg -F`. The `rg -c` line-count vs instance-count caveat applies if a sweep site shares a line with another (not expected in this phase's inventory).

## Context

You are reviewing phase `3` of spec `wordpress-integrations`. The spec directory is at `.context/praxis/specs/wordpress-integrations/`.

### Context Loading Procedure

Load context in this order:

1. **Task index**: `.context/praxis/specs/wordpress-integrations/tasks/index.yaml`. Identify all Phase 3 tasks: `wpi-3-1`, `wpi-3-2`, and this review task. Note their statuses, complexity, deviations, and `lessons` fields. `wpi-3-1`'s lessons array should be empty; `wpi-3-2`'s should be `[acceptance-criteria, live-user-reproductions-belong-to-agent-browser-not-playwright, sweep-table-in-handoff]`.

2. **Progress sessions**: `.context/praxis/specs/wordpress-integrations/progress/index.yaml`. Filter the `sessions` array for entries whose `task_id` matches any Phase 3 task. Read every matching session `.md` file.

3. **Task-creation handoffs**: For each of `wpi-3-1` and `wpi-3-2`, read `tasks/{task-id}/handoffs/task-creation-result.md`.

4. **Generator and evaluator handoffs**: For each task, read the latest `tasks/{task-id}/handoffs/generator-result*.md` and `evaluator-result*.md` (the latest passing iteration if there were multiple). The generators' Deviations sections and the sweep table from `wpi-3-2`'s handoff are load-bearing.

5. **Process reflections**: Read `tasks/{task-id}/handoffs/process-reflection-*.md` for each task (six files total: generator + evaluator + documentation × wpi-3-1 + wpi-3-2). Aggregate friction patterns for Section 1's Process Observations.

6. **Previous review check**: Glob `.context/praxis/specs/wordpress-integrations/reviews/phase-3-review.md` and `.../phase-3-re-review.md`. If present, this is a re-review; filter progress for `type: review-fix` sessions related to this phase.

7. **Git history**: `cd /data/projects/wp-component-editor/ && git log --oneline` to find Phase 3's commits. Identify the phase-start commit (the first commit that touches `tasks/wpi-3-1/` or any Phase 3 deliverable file) and end commit (HEAD if no re-review).

8. **Git diff**: For a non-re-review:

   ```
   cd /data/projects/wp-component-editor/ && git diff <phase-3-start-commit>..HEAD
   ```

   For a re-review, scope to remediation commits (use `git log --oneline` to find the review-fix commit).

9. **Lessons**: `.context/praxis/lessons/index.yaml` plus the detail files for the three prescribed lessons on `wpi-3-2`:
   - `.context/praxis/lessons/acceptance-criteria.md`
   - `.context/praxis/lessons/live-user-reproductions-belong-to-agent-browser-not-playwright.md`
   - `.context/praxis/lessons/sweep-table-in-handoff.md`

10. **Config**: `.context/praxis/config/commands.json` (validation commands; relevant for Appendix A's lint-config re-run and Appendix B's browser re-verification).

11. **Deliverables themselves**: Read the post-phase files in full before drafting findings:
    - `site/web/app/plugins/wp-component-editor/includes/helpers.php` (the new helper at HEAD)
    - `site/web/app/plugins/wp-component-editor/wp-component-editor.php` (the plugin entry — confirm `require_once __DIR__ . '/includes/helpers.php';` is in place)
    - `site/web/app/plugins/wp-component-editor/tests/HelpersTest.php` (the helper's PHPUnit coverage)
    - The five rewritten Blade templates:
      - `site/web/app/themes/sage/resources/views/blocks/cta-1.blade.php`
      - `site/web/app/themes/sage/resources/views/blocks/header-5.blade.php`
      - `site/web/app/themes/sage/resources/views/blocks/feature-layout-3.blade.php`
      - `site/web/app/themes/sage/resources/views/blocks/content-22.blade.php`
      - `site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php`
    - The confounder: `site/web/app/themes/sage/resources/views/blocks/mass-migration-test.blade.php` (verify it was NOT rewritten)
    - `.context/praxis/specs/wordpress-integrations/tasks/wpi-3-2/generator/sweep-targets.md` (the frozen inventory)
    - `.context/praxis/specs/wordpress-integrations/tasks/wpi-3-2/handoffs/screenshots/checkpoint-{01..04}-*.png` (the browser-test evidence)
    - `.context/praxis/specs/wordpress-integrations/spec.md` (the Requirements section's "Shortcode pass-through (Phase 3)" subsection AND the Assumption Validation Log — specifically rows A2 and A7)

## How to Work

### Analysis Dimensions

Analyze all changes across these dimensions:

- **Helper signature integrity**: At HEAD, the `wce_text` function exists in `helpers.php`, the body has three layers in the prescribed order (`do_shortcode` → `wp_kses_post` → `apply_filters('wpce_text_value', ...)`), the filter tag is exactly `wpce_text_value` (not `wce_text_value`), and the function is loaded via `require_once` from the plugin entry. Any drift here is Critical (the entire Blade-render path breaks).

- **Sweep correctness**: The five rewritten Blade templates have exactly the expected hit counts (`cta-1: 4`, `header-5: 4`, `feature-layout-3: 2`, `content-22: 4`, `kitchen-sink: 1` — total 15 `wce_text` hits across the tree). No `wp_kses_post` direct call survives in the Sage blocks tree (both pre-existing sites consolidated). `mass-migration-test.blade.php` is unchanged (confounder preserved). URL-field confounders in `cta-1` and `header-5` are unchanged (the `_url`-suffixed `{{ $data[...] }}` sites remain).

- **kitchen-sink semantic distinction**: ONLY line 46 (`ksWysiwyg` content-render site, `<div>`-wrapped) was rewritten. Lines 16, 41, 267, 304 (debug-display sites, `<pre>`-wrapped) were preserved. The distinction was the most error-prone non-mechanical judgement in the sweep; verify with line-targeted greps.

- **Browser-test verdict closure**: The agent-browser scenario was the spec's acceptance gate. Verify the four checkpoint screenshots exist and show CF7 form rendering on both sites in both surfaces (published frontend + live-preview iframe). Independently re-verify at least one site / one surface (per Appendix B's discipline) to confirm the verdict at HEAD, not just at task-execution time.

- **Trust-model adherence**: The spec's Architecture Overview ("Shortcode pass-through (Phase 3)" trust-model paragraph) names `wp_kses_post` as the right kses level for trusted-editor content. The helper's body uses `wp_kses_post`; the sweep replaced existing `wp_kses_post` direct calls with `wce_text` (which internally calls `wp_kses_post`). If a deviation was applied (e.g., the kses level was relaxed because CF7's `<form>` output was stripped), assess whether the deviation rationale satisfies the trust model.

- **Assumption A7 status**: The spec's Assumption Validation Log row A7 ("No theme's existing Blade calls `do_shortcode()` already") was the Phase 3 validation point. Confirm A7 has been updated to `Confirmed` (zero theme calls) or `Refined` (theme calls surfaced with idempotence rationale). A row still `Pending` after Phase 3 closes is a Medium finding.

- **Cross-plugin / cross-theme direction**: No premium imports in the Sage theme; no `WCE\` namespace imports in any Blade template (the helper is a global function, not a namespaced class). Verify with grep.

- **Test coverage adequacy**: `HelpersTest`'s six PHPUnit methods cover each pipeline layer (shortcode expansion, kses sanitisation, CF7-shape form preservation, filter override, non-string input, empty-string short-circuit). If a method was added or modified during iteration, assess whether the coverage is complete enough that future regression (e.g., layer-ordering inversion, filter-name typo) would be caught by `make test` without the browser-test gate.

- **Task design assessment**: Compare each task's `task-creation-result.md` (the author's intentions) against the actual execution outcomes. Did the generator follow the prompt faithfully? Were the static-context briefing files (`predecessor-output.md`, `sweep-targets.md`) load-bearing? Did the mechanical-sweep + general.md hybrid composition produce a coherent prompt or did the generator have to bridge between the two? Was the kitchen-sink semantic distinction prompt section sufficient, or did the generator still rewrite a debug-display site?

- **Process observations**: Aggregate friction patterns from the six process reflections. Common patterns become Section 1's Process Observations subsection plus possibly Section 3 prompt-improvement recommendations.

### Task Design Assessment

For each of `wpi-3-1` and `wpi-3-2`, compare the task author's intentions in `task-creation-result.md` against actual execution:

1. **Prompt effectiveness**: Did the generator produce what the task-creation reasoning intended?
2. **Prompt issues**: Were any generator struggles traceable to ambiguous, missing, or conflicting instructions? Cite process reflections.
3. **Template catalogue usage**: Was `generator/general.md` adapted appropriately for `wpi-3-1`? Was the `mechanical-sweep.md + general.md` hybrid composition for `wpi-3-2` clarifying or distracting? Was `evaluator/php-evaluator.md` the right evaluator template for `wpi-3-1`? Was `evaluator/prompt.md` (with TS/PHP checks stripped, browser added) the right shape for `wpi-3-2`? Was `documentation/standard.md` adequate or should `documentation/deviation.md` have been used?
4. **Static context choices**: `wpi-3-1` placed `predecessor-output.md` as a "you do not consume any predecessor surface" briefing — was this load-bearing or could it have been inlined? `wpi-3-2` placed `predecessor-output.md` (with runtime-verification protocol) AND `sweep-targets.md` (the frozen inventory) — were both load-bearing? Did they prevent stale-line-number reasoning?

Findings inform Section 3.

### Process Observations

Read all `process-reflection-*.md` files from each Phase 3 task's `handoffs/` directory (typically six files per phase: generator + evaluator + documentation × wpi-3-1 + wpi-3-2). Aggregate friction patterns into Section 1's Process Observations subsection.

Specifically attend to:

- **Predecessor-runtime-read friction** — did `wpi-3-2`'s generator have any issue locating or parsing `wpi-3-1`'s handoff? The runtime-read discipline is the cross-task handshake; friction here is a candidate for prompt refinement.
- **agent-browser session friction** — snapshot-stale-after-scroll, modal-not-clickable, CF7-form-ID-discovery, etc. The `live-user-reproductions-belong-to-agent-browser-not-playwright` lesson is core but the agent-browser tool has its own friction surface.
- **Sweep-table writing friction** — did `wpi-3-2`'s generator have to refactor the table multiple times? Was the inventory's table format sufficient, or did the handoff format diverge?
- **Docker preflight friction** — `make up SITE=free` + `make up SITE=premium` is two commands; if either consistently fails on first invocation, it's a Phase 1-style prompt-improvement candidate.

### Severity Categories

- **Critical (C)**: helper signature drifts between `helpers.php` and the Blade call sites at HEAD (e.g., `wce_text` was renamed but the sweep wasn't updated); cross-plugin import in the Sage theme (`use WCEPro\` in any Blade); trust-model violation (e.g., the kses gate was removed without rationale); confounder rewrite that ships broken URLs or broken images on the docker sites; assumption A7 still `Pending` AND the generator surfaced theme `do_shortcode` calls that weren't documented in the spec (idempotence concern unaddressed).

- **High (H)**: sweep miss in any in-scope site (the per-file hit count doesn't match the inventory at HEAD); kitchen-sink debug-display site rewritten (`<pre>` block content corrupted); a missing test method from `HelpersTest` that the prompt enumerated; the browser-test screenshots don't actually show CF7 form rendering (the screenshot is blank, a 404, or a login page); the `wpce_text_value` filter tag misspelled at HEAD; missing assumption A7 update.

- **Medium (M)**: sweep table missing or malformed in the generator handoff (the `sweep-table-in-handoff` lesson's audit surface is degraded); lesson enumeration drift in handoffs (a prescribed lesson cited but no concrete artefact, or "No lessons were prescribed" wording with a non-empty array); assumption-log audit incomplete (e.g., A7 updated to Confirmed but the Validation Method field is generic); a process-observation recurring pattern across both tasks that warrants a prompt-improvement recommendation; a documentation-step diagram evaluation that flagged outdated incorrectly OR failed to update when an update was warranted (Phase 3 has empty diagrams arrays so this is unlikely to trigger).

- **Low (L)**: cosmetic Blade-formatting variations (trailing whitespace, single-vs-double quote variants inside the `wce_text(...)` call); non-load-bearing documentation phrasing; minor PHPDoc verbosity in `helpers.php`; suggestion-grade wording improvements in any prompt.

### Lesson Alignment Verification

Phase 3 prescribed three lessons for `wpi-3-2`: `acceptance-criteria` (weight 4), `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4), `sweep-table-in-handoff` (weight 3). `wpi-3-1`'s prescribed array is empty (the helper authoring task — Phase-level lessons live on `wpi-3-2`).

For each prescribed lesson on `wpi-3-2`:

- Verify the generator's handoff "Lessons applied" section enumerates the lesson by id verbatim (not paraphrased, not "No lessons were prescribed" when the array is non-empty per the enumeration discipline).
- Verify the application is grounded in concrete artefacts (specific edit, verification step, static context that engaged the lesson):
  - `acceptance-criteria` should cite the specific DOM signature (`<form class="wpcf7-form"`) verified in screenshots OR cURL output.
  - `live-user-reproductions-belong-to-agent-browser-not-playwright` should cite the choice of agent-browser over Playwright + the screenshot paths.
  - `sweep-table-in-handoff` should cite the sweep table embedded in the handoff + the stored-shape-confirmation refinement applied to the children-typed sites in `content-22.blade.php` lines 22-23.
- A missing enumeration or paraphrased lesson cite is a Medium finding (process discipline).
- A misapplied lesson (e.g., `sweep-table-in-handoff` cited but no table in the handoff; `live-user-reproductions` cited but a Playwright spec was authored) is a Critical or High finding routed to Section 1.

For `wpi-3-1`'s empty lessons array: verify the generator handoff stated the array is empty explicitly per the enumeration discipline. A handoff that opens with "No lessons were prescribed" without the explicit-empty-array statement is a Medium finding.

### Running Validation

Phase 3's `validations` arrays are `[php-test]` for wpi-3-1 and `[lint-config, browser]` for wpi-3-2. The phase's validation surface:

```
cd /data/projects/wp-component-editor/ && make up SITE=free
cd /data/projects/wp-component-editor/ && make up SITE=premium
cd /data/projects/wp-component-editor/ && make isAccessible
cd /data/projects/wp-component-editor/ && make test
cd /data/projects/wp-component-editor/ && npm run lint:config
```

Re-run independently of the task evaluators' runs. Capture verbatim output. A failing `make test` is a Critical finding (the helper's contract is broken). A failing `lint:config` is a High finding (YAML configs accidentally regressed). Both must pass.

Also verify `--testdox` discovery for `HelpersTest`:

```
cd /data/projects/wp-component-editor/ && docker exec wce_free_php_cli vendor/bin/phpunit --testdox 2>&1 | rg -A 12 "Helpers"
```

The class must appear with its six test methods (or more) listed. A missing class means it is not in the suite path — High finding.

### Recommendation Decision

After analysis, recommend one of:

- **APPROVE**: the helper's signature at HEAD matches the prescribed contract (function `wce_text`, filter `wpce_text_value`, three layers in the right order, `require_once` in place); the sweep is clean (15 `wce_text` hits + 0 confounder rewrites + 0 surviving `wp_kses_post` direct calls in the blocks tree); the kitchen-sink semantic distinction held (only line 46 rewritten); the browser-test screenshots show CF7 form rendering on both sites in both surfaces; `make test` passes the full suite; `npm run lint:config` passes; assumption A7 is updated; lessons are enumerated with concrete artefacts. Minor issues (Low severity) can be deferred to `wpi-review-full`.

- **REQUEST_CHANGES**: issues must be fixed before Phase 4 starts. A sweep miss is found in re-verification; a kitchen-sink debug-display site was accidentally rewritten; A7 is still Pending; a lesson enumeration is missing or paraphrased; the sweep table is malformed; a process-observations recurring pattern warrants a prompt-improvement recommendation. Each is an archetypal trigger.

- **BLOCK**: critical issues must be resolved immediately. Helper signature differs at HEAD between `helpers.php` and the Blade call sites (the entire render path is broken); a confounder was rewritten and ships broken URLs or broken images on the docker sites; cross-plugin import in the Sage theme; trust-model violation. Mark the most relevant task as `status: failed`.

## Output Format

Save the report to `.context/praxis/specs/wordpress-integrations/reviews/phase-3-review.md`. If this is a re-review, save to `.../reviews/phase-3-re-review.md`.

The report has three equally prominent sections, followed by Phase 3-specific appendices, then the final decision. Do not subordinate any section.

```markdown
# Code Review: wordpress-integrations — Phase 3: Shortcode pass-through in text-typed fields

## Summary
[High-level overview of what changed and why]

## Re-Review Status
[Only include this section for re-reviews]

## Changes Overview
| File | Changes | Assessment |
|------|---------|------------|
| includes/helpers.php | new file: wce_text() helper with three-layer pipeline | PASS/WARN/FAIL |
| wp-component-editor.php | require_once helpers.php at bootstrap | PASS/WARN/FAIL |
| tests/HelpersTest.php | new file: six tests covering each pipeline layer | PASS/WARN/FAIL |
| themes/sage/resources/views/blocks/cta-1.blade.php | 4 emissions rewritten to wce_text() | PASS/WARN/FAIL |
| themes/sage/resources/views/blocks/header-5.blade.php | 4 emissions rewritten | PASS/WARN/FAIL |
| themes/sage/resources/views/blocks/feature-layout-3.blade.php | 2 emissions rewritten | PASS/WARN/FAIL |
| themes/sage/resources/views/blocks/content-22.blade.php | 4 sites (3 rewrites + 1 wp_kses_post→wce_text consolidation) | PASS/WARN/FAIL |
| themes/sage/resources/views/blocks/kitchen-sink.blade.php | 1 site (wysiwyg consolidation; debug-display sites preserved) | PASS/WARN/FAIL |
| themes/sage/resources/views/blocks/mass-migration-test.blade.php | unchanged (confounder) | PASS/WARN/FAIL |

## Validation Results
| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | no TypeScript change in Phase 3 |
| Lint | N/A | no TypeScript change in Phase 3 |
| Tests (Vitest) | N/A | no TS source change |
| Build | N/A | no JS source change |
| PHP-test (PHPUnit) | PASS/FAIL | HelpersTest discovered via --testdox; see Appendix C |
| Lint-config (YAML) | PASS/FAIL | sweep does not modify YAML; baseline check |
| Browser (agent-browser CF7 paste) | PASS/FAIL | see Appendix B |
| Sweep verification | PASS/FAIL | see Appendix A |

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
[Per task: were the prescribed lessons (empty for wpi-3-1; three-entry array for wpi-3-2) enumerated by id and grounded in concrete artefacts? Phase 3's three lessons on wpi-3-2 are weight 4 / 4 / 3 — all are process-oriented. Misapplication of acceptance-criteria or live-user-reproductions would be Section-1 findings routed up to Critical/High; misapplication of sweep-table-in-handoff is a Medium finding.]

### Suggested Actions
[Specific actionable suggestions, or "No new lessons recommended" with rationale. Candidate patterns surfaced during Phase 3:
- The mechanical-sweep-with-browser-validation composition pattern (combining sweep discipline with live-site browser validation) — if it recurs in Phase 4 (Yoast) or Phase 5 (TanStack Query), promote to a catalogue variant.
- The predecessor-runtime-read protocol with per-emission-site impact (the helper-signature drift catches the entire render path) — possibly worth its own lesson if a Phase 4+ task replicates the cross-task contract handshake.]

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment
[Per-task assessment — wpi-3-1's adaptation of generator/general.md + php-evaluator.md (well-bounded, low friction expected); wpi-3-2's hybrid mechanical-sweep.md + general.md composition (novel; assess whether the hybrid was clarifying or required generator bridging).]

### Manifest Summary
| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| wpi-3-1 | standard-pipeline.yaml | N | brief summary |
| wpi-3-2 | standard-pipeline.yaml | N | brief summary |
| wpi-3-review | review-pipeline.yaml | N | brief summary |

### Pattern Observations
[Customisation candidates, context removal candidates, etc. The Phase 3 tasks placed substantial static-context files — predecessor-output.md (both tasks) + sweep-targets.md (wpi-3-2 only). The sweep-targets.md is the canonical example of a mechanical-sweep's frozen inventory; if Phase 4's Yoast integration also needs a frozen inventory of integration sites, the pattern recurs and may warrant a template-level codification.]

### Specific Recommendations
[Per recommendation: Template, Change, Evidence, Rationale, Priority. Or "None."]

---

## Phase 3-Specific Analyses

### Appendix A — Sweep Verification

Re-run the mechanical-sweep contract's per-file and full-tree greps INDEPENDENTLY of the generator's and the evaluator's runs. The grep contract is byte-identical across all three layers.

1. **Per-file `wce_text` hit count grep**:

   ```
   cd /data/projects/wp-component-editor/ && rg -Fn "wce_text" site/web/app/themes/sage/resources/views/blocks/cta-1.blade.php
   cd /data/projects/wp-component-editor/ && rg -Fn "wce_text" site/web/app/themes/sage/resources/views/blocks/header-5.blade.php
   cd /data/projects/wp-component-editor/ && rg -Fn "wce_text" site/web/app/themes/sage/resources/views/blocks/feature-layout-3.blade.php
   cd /data/projects/wp-component-editor/ && rg -Fn "wce_text" site/web/app/themes/sage/resources/views/blocks/content-22.blade.php
   cd /data/projects/wp-component-editor/ && rg -Fn "wce_text" site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php
   cd /data/projects/wp-component-editor/ && rg -Fn "wce_text" site/web/app/themes/sage/resources/views/blocks/mass-migration-test.blade.php
   ```

   Expected per-file counts: 4 / 4 / 2 / 4 / 1 / 0. Any mismatch is a High finding.

2. **Full-tree post-sweep grep**:

   ```
   cd /data/projects/wp-component-editor/ && rg -Fn "wce_text" site/web/app/themes/sage/resources/views/blocks/
   ```

   Expected total: 15 hits. Mismatch is High.

3. **Consolidation grep** (no surviving `wp_kses_post` direct calls):

   ```
   cd /data/projects/wp-component-editor/ && rg -Fn "wp_kses_post" site/web/app/themes/sage/resources/views/blocks/
   ```

   Expected: zero hits. Any surviving direct call is a Medium finding.

4. **URL-confounder verification grep**:

   ```
   cd /data/projects/wp-component-editor/ && rg -Fn "\\{\\{ \\$data\\['.*_url'" site/web/app/themes/sage/resources/views/blocks/
   ```

   Expected: hits at cta-1 lines 14, 15 and header-5 lines 13, 14 (the URL-typed sites preserved as confounders). Any URL site rewritten to `wce_text` is a Critical finding (the link would be corrupted by shortcode expansion).

5. **kitchen-sink debug-display preservation grep** (line-targeted Read of `kitchen-sink.blade.php`):

   Read `site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php` at lines 14-46 (the debug-display zone) and verify:
   - Lines 16 (`ksText`), 41 (`ksTextarea`), 267 (`tabOneHeading`), 304 (`itemTitle`/`itemDescription`) STILL use `{{ $data['ks*'] ?? 'EMPTY' }}` shapes — debug-display preserved.
   - Line 46 (`ksWysiwyg`) uses `{!! wce_text($data['ksWysiwyg'] ?? '') ?: 'EMPTY' !!}` — content-render rewritten.

   Any rewrite of the debug-display sites is a High finding.

6. **Sweep table audit**: Read the `wpi-3-2` generator handoff's "Sweep table" section. Verify:
   - One row per in-scope rewrite (~15 rows for the rewrites + ~1 row per confounder file).
   - Columns include File, Line, Pre-sweep shape, Field handle, Field type, Action, Reason.
   - The children-typed sites in `content-22.blade.php` lines 22-23 cite the YAML-confirmed stored-shape rationale per the `sweep-table-in-handoff` lesson's stored-shape-confirmation refinement.

   A missing or malformed sweep table is a Medium finding.

### Appendix B — Browser-Validation Independent Closure

The agent-browser CF7 validation pass was the spec's acceptance gate. Re-verify INDEPENDENTLY of the generator's and the evaluator's runs.

1. **Screenshot existence + content audit**:

   ```
   cd /data/projects/wp-component-editor/ && ls .context/praxis/specs/wordpress-integrations/tasks/wpi-3-2/handoffs/screenshots/
   ```

   Expected: `checkpoint-01-free-published.png`, `checkpoint-02-free-iframe.png`, `checkpoint-03-premium-published.png`, `checkpoint-04-premium-iframe.png`. Read each via the Read tool and confirm visually:
   - The screenshot is not blank.
   - The screenshot is not a 404 or login-required page.
   - A `<form>` element with name + email + message fields (CF7's structural shape) is visible.

   Any missing screenshot or any screenshot that doesn't show form rendering is a High finding.

2. **Live cURL re-verification**:

   ```
   cd /data/projects/wp-component-editor/ && curl -s '<free-page-permalink-from-handoff>' | rg -F "wpcf7-form"
   cd /data/projects/wp-component-editor/ && curl -s '<premium-page-permalink-from-handoff>' | rg -F "wpcf7-form"
   ```

   Both should match (CF7's rendered HTML reaches the response body at HEAD). A zero-hit cURL is a Critical finding — the shortcode did NOT expand at render time at HEAD (the helper or the sweep is broken).

3. **WP-CLI meta inspection**:

   ```
   cd /data/projects/wp-component-editor/ && docker exec wce_free_php_cli wp post meta get <free-page-id-from-handoff> _wce_data
   cd /data/projects/wp-component-editor/ && docker exec wce_premium_php_cli wp post meta get <premium-page-id-from-handoff> _wce_data
   ```

   The stored `_wce_data` JSON MUST contain the raw `[contact-form-7 id="..."]` string in the text/textarea/wysiwyg field handles. The expansion happens at render time; the stored value is the raw shortcode string.

4. **Optional: live agent-browser re-verification**: If you want a stronger closure-time signal, open one of the recorded URLs via `agent-browser` and confirm the form renders interactively. This is optional — the cURL + WP-CLI checks above are usually sufficient.

If the browser environment fails during your closure check, fall back to evidence-grounded verification (per the `browser-crash-fallback-via-analysis` lesson). Document the fallback path used.

### Appendix C — Helper Contract Integrity

Verify that `wpi-3-1`'s helper signature at HEAD matches what `wpi-3-2`'s sweep calls (the cross-task contract handshake).

1. **Helper definition at HEAD**:

   ```
   cd /data/projects/wp-component-editor/ && rg -Fn "function wce_text" site/web/app/plugins/wp-component-editor/includes/helpers.php
   ```

   Expected: one hit for `function wce_text($value): string`. Any drift (renamed function, different signature) is a Critical finding (the entire Blade-render path breaks).

2. **Filter name at HEAD**:

   ```
   cd /data/projects/wp-component-editor/ && rg -Fn "'wpce_text_value'" site/web/app/plugins/wp-component-editor/includes/helpers.php
   cd /data/projects/wp-component-editor/ && rg -Fn "'wce_text_value'" site/web/app/plugins/wp-component-editor/includes/helpers.php
   ```

   First MUST return one hit; second MUST return zero hits. A typo'd filter name is a High finding (Phase 4 + Phase 6 consumers that hook `wpce_text_value` would never fire).

3. **`require_once` placement at HEAD**:

   ```
   cd /data/projects/wp-component-editor/ && rg -Fn "require_once.*helpers.php" site/web/app/plugins/wp-component-editor/wp-component-editor.php
   ```

   Expected: one hit, between the autoloader `require_once` and the first `new \WCE\...` instantiation. A different placement (after class instantiations, or absent) is a High finding (the helper is unavailable to any consumer hooked at bootstrap; Phase 4 Yoast cannot rely on it).

4. **Consumer call-site grep**:

   ```
   cd /data/projects/wp-component-editor/ && rg -Fn "wce_text(" site/web/app/themes/sage/resources/views/blocks/ | wc -l
   ```

   Expected: 15 lines (one per emission site, matching the inventory's hit total). Combined with the function definition's existence at HEAD, this confirms the contract handshake is intact.

5. **HelpersTest at HEAD**:

   ```
   cd /data/projects/wp-component-editor/ && docker exec wce_free_php_cli vendor/bin/phpunit --testdox tests/HelpersTest.php 2>&1
   ```

   The class must appear with all six (or more) test methods listed AND each must show as passing. A missing or failing test method is a High finding.

6. **Assumption A7 audit**:

   ```
   cd /data/projects/wp-component-editor/ && rg -A 1 "^\\| A7 \\|" .context/praxis/specs/wordpress-integrations/spec.md
   ```

   Verify A7's row in the Assumption Validation Log:
   - `Current Status` is `Confirmed` (zero theme calls — the expected case) or `Refined` (theme calls surfaced with idempotence rationale documented).
   - `Validated When` cites `Phase 3 (wpi-3-2)`.
   - `Outcome` cites the codebase-grep evidence.

   If A7 is still `Pending` or the row is untouched, that's a Medium finding (the documentation step's Assumption Log audit was incomplete).

Paste each command's output verbatim. Any failure is a finding categorised per the severity table.

---

## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK

[Rationale for recommendation]

- **APPROVE**: Changes are sound, minor issues can be addressed later
- **REQUEST_CHANGES**: Issues need to be fixed before merging
- **BLOCK**: Critical issues must be resolved immediately
```

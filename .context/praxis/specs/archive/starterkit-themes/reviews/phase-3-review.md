# Code Review: starterkit-themes - Phase 3: Theme-agnostic live preview

## Summary

Phase 3 performs the spec's load-bearing plugin surgery: it teaches the render/preview subsystem to run under a classic (non-Acorn/non-Blade) theme without regressing the existing Sage path. Three PHP tasks delivered it, each landing as a single feature commit:

- **skt-3-1 (55cc4196)** adds two pure static primitives to `SEK\SectionRenderer`: `renderMode(): string` (reads `apply_filters('sek/render_mode', 'sage')`, normalising any non-`'classic'` return to `'sage'`) and `resolveTemplateFile(string $templatePath): ?string` (dotted-path → `{themeDir}/{path}.php` resolution behind a full five-part traversal-hardening gate, returning `null` on any rejection), plus a private `containsDangerousToken()` helper. 116 production lines, 217 test lines. No production file besides `SectionRenderer.php` touched.
- **skt-3-2 (6362c125)** branches `SectionRenderService::callView()` — the single choke point both `renderSection()` (point A) and `renderSectionInstance()` (point B) funnel through — on a new overridable `renderMode()` seam. Classic mode delegates to a new `includeClassicTemplate()` that resolves the path via skt-3-1's resolver, throws `\RuntimeException` on `null`, and `include`s the file inside a static closure receiving only `$data`/`$sekAttr` (no `extract()`, no `$this` reach). The Sage branch (`view($templatePath, $viewData)->render()`) is byte-identical to before.
- **skt-3-3 (a48ad2b3)** branches `PreviewController::renderTemplate()` (called by BOTH `renderFullPage()` and `renderPopupPage()`) on the same seam idiom. Classic mode routes to a new `renderClassicTemplate()` that resolves the WP-native page/single template via `locate_template()` and buffers `load_template($file, false)`. A one-line `locateClassicTemplateFile()` testability seam was added as a pre-approved deviation. The Sage branch (`view()->share('_sek_data', …) + view($template)->render()`) is byte-identical to before.

The phase lands with UNIT tests only; live conformance against a real classic theme is deliberately deferred to Phase 6, and every task correctly recorded that deferral rather than over-claiming. Both PHPUnit suites pass (free 513, premium 257). Sage paths are byte-identical, injectors untouched, traversal hardening complete. This is high-quality, disciplined work. Findings are limited to one Medium (a single uncovered rejection vector — the realpath-under-base symlink-escape boundary — combined with a session-010 self-report that over-claims that test exists) and one Low (the spec's Assumption Validation Log under-records the Phase-3 partial advancement of A1/A2). No Critical or High findings.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `site/.../section-editor-kit/includes/SectionRenderer.php` | +116 | PASS |
| `site/.../section-editor-kit/includes/SectionRenderService.php` | +67/-8 (docblock reword; Sage logic byte-identical) | PASS |
| `site/.../section-editor-kit/includes/PreviewController.php` | +89/-0 | PASS |
| `site/.../section-editor-kit/tests/SectionRendererTest.php` | +217 | PASS (one uncovered vector — see M1) |
| `site/.../section-editor-kit/tests/SectionRenderServiceTest.php` | +229 | PASS |
| `site/.../section-editor-kit/tests/PreviewControllerTest.php` | +272 | PASS |

The only deletions in the `includes/` diff are docblock lines in `SectionRenderService::callView()` (reworded to describe the branch); no production-logic line was deleted. `PreviewController` is insertions-only (89/0), confirming the injectors (`injectPreviewScripts`, `injectDetectionWarnings`) are byte-identical.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | No TypeScript touched this phase — correctly marked not-applicable in all three task manifests. |
| Lint | N/A | No JS/TS/config surface touched. |
| Tests | PASS | Reviewer re-ran `make test`: free suite **513 tests / 1602 assertions / 1 skipped (pre-existing)**; premium suite **257 tests / 1342 assertions**. Both green. Exit 0. |
| Build | N/A | No bundle surface touched. |

Live/browser conformance is correctly deferred to Phase 6 (all three tasks carry `validations: [php-test]` only — no browser leg). The `wp_is_block_theme … called incorrectly` and `strpos()/str_replace() null` notices in the premium log are pre-existing WP-core/test-harness noise unrelated to this phase's diff.

## What's Good

- **Filter-selected render mode, not `view()`-sniffing (focus area 1, PASS).** `SectionRenderer::renderMode()` reads the `sek/render_mode` filter and defensively collapses any non-`'classic'` return to `'sage'`, so a stray filter return can never select an unexpected branch and every existing (filter-less) install keeps current behaviour. `rg -n "function_exists\(['\"]view['\"]\)"` returns exactly one hit — a docblock explicitly documenting the decision NOT to sniff `view()` — and zero executable hits. Both consuming seams route through this single primitive.
- **Byte-identical Sage paths (focus area 5, PASS — the phase's top risk).** Verified against the pre-phase commit (`git show 0a3ed1c4`): `SectionRenderService::callView()`'s `return view($templatePath, $viewData)->render();` and `PreviewController::renderTemplate()`'s `view()->share('_sek_data', …) + view($template)->render()` are unchanged, each merely preceded by a classic-mode guard clause. Both branches are proven reached-unchanged by a namespace-aware `\Error: Call to undefined function SEK\view()` oracle.
- **Scope isolation on the classic include.** `includeClassicTemplate()` runs `include` inside a `static function (string $__file, array $data, string $sekAttr)` closure — no `extract()` of an arbitrary array, no `$this`, no service internals in template scope. This re-imposes exactly the `$data`/`$sekAttr`-only contract Blade already enforces; the evaluator's zero-`extract()` grep confirms it.
- **Complete five-part traversal hardening (focus area 2, mostly PASS).** `resolveTemplateFile()` applies all five checks in order — allow-prefix gate (reusing `isAllowedPath()`), dangerous-token rejection (`..` / leading-slash / leading-backslash / null-byte) on BOTH the raw dotted input and the derived relative path, `realpath()`-under-base with the `. DIRECTORY_SEPARATOR` refinement (so `/theme-evil` cannot pass a `/theme` base), `is_file`, and case-insensitive `.php`-only — returning `null` on any rejection. None dropped or merged. (One rejection vector lacks a dedicated regression test — see M1.)
- **Blast-radius coverage (focus area 4, PASS).** `SectionRenderServiceTest` includes a `render()`-level classic test (`test_classic_mode_end_to_end_via_render_walker_covers_rest_render_content_route`) exercising the REST `/render-content` (Yoast) path, not just fragments. `PreviewControllerTest` covers the popup caller under classic mode (`test_renderPopupPage_classic_mode_does_not_inject_preview_scripts`) and proves it still skips `injectPreviewScripts` while `renderFullPage` still runs both injectors.
- **Honest deferral (focus area 7, PASS).** No handoff or session over-claims live preview works; session-012 and the skt-3-3 handoff explicitly state live conformance is a Phase-6 obligation and carry the classic `page.php` `wp_footer()`-before-`</body>` contract forward as an open coordination note.
- **Test isolation discipline.** Every classic fixture lives under `sys_get_temp_dir()` (uniqid-suffixed), registered via `sek/theme_directory` (per-section) or forced via the `locateClassicTemplateFile()` seam (full-page), and torn down unconditionally in `tearDown()`. No committed theme directory is ever mutated — a clean application of `fixture-isolation-for-round-trip-tests`.

---

## Section 1: Code Findings

Issues found in the code changes. Findings are categorized by severity and numbered sequentially. All severities are equally actionable.

### Critical (C)

None.

### High (H)

None. The two focus areas the prompt flags as potential High findings both hold: render mode is filter-selected (not `view()`-sniffed), and all five hardening checks are present and correctly ordered with none dropped or merged.

### Medium (M)

**M1 — The realpath-under-theme-base escape vector has no dedicated rejection test; session-010 over-claims one exists.** `site/.../tests/SectionRendererTest.php` (the `resolveTemplateFile` rejection matrix, lines ~416–479).

The prompt requires a distinct passing test for EACH rejection vector, calling out the `realpath()`-under-theme-base boundary — "matched on base dir + separator, so `/theme-evil` cannot pass `/theme`" — as the security-critical refinement. That specific boundary (a candidate that resolves OUTSIDE the base) is not exercised by any rejection test:

- `test_resolveTemplateFile_rejects_parent_traversal` feeds `'blocks.../../../wp-config'`, which is caught at **step 2** (`containsDangerousToken` matches `..`) and never reaches the step-3 `str_starts_with($resolvedCandidate, $resolvedBase . DIRECTORY_SEPARATOR)` check.
- `test_resolveTemplateFile_rejects_nonexistent_file_under_allowed_prefix` exercises the step-3 `realpath() === false` branch, not the escape branch.
- The happy-path and symlink-to-`.txt` tests exercise step 3's *pass* branch (candidate under base), then fail later at step 4/5.

So the escape-rejection branch — the exact line that would need to fail if someone refactored step 3 to drop `. DIRECTORY_SEPARATOR` (reintroducing the `/theme-evil` bypass) — is dead-untested. **Failure scenario:** a future refactor weakens the separator match to a bare `str_starts_with($resolvedCandidate, $resolvedBase)`; the full suite stays green, and a sibling directory `{$themeDir}-evil/hero.php` reached via an in-theme symlink named `blocks/hero.php` now resolves and is `include`d. The reachable exploit surface is narrow — the `..` textual traversal is already blocked at step 2, and reaching step 3's escape branch requires a symlink planted inside the theme's own `blocks/`/`sections/` tree (i.e. filesystem write access to the theme) — which is why this is Medium rather than the prompt's default-High for a missing rejection test: the check itself is present and correct, only its regression protection is absent.

Compounding this, **session-010 (`## Assumption Validation Log Audit`, A2 bullet) states the boundary "is tested both for containment (correct base) and escape rejection (sibling traversal)."** No sibling-traversal escape test exists in the diff — this is a self-report that the code evidence contradicts.

**Fix (test-only):** add `test_resolveTemplateFile_rejects_symlink_escaping_theme_base` — create `{$themeDir}/blocks/hero.php` as a symlink whose target is a `.php` file under a sibling temp dir OUTSIDE the registered theme base, and assert `resolveTemplateFile('blocks.hero')` returns `null` (proving the step-3 separator boundary, not step 4/5, does the rejecting). Route to review-fix. Correct the session-010 A2 wording (or let the review-fix that lands the test correct it) so the self-report matches reality.

### Low (L)

**L1 — spec.md's Assumption Validation Log under-records the Phase-3 partial advancement of A1 and A2.** `.context/praxis/specs/starterkit-themes/spec.md` (AVL, rows A1/A2, lines 101–102).

Both rows remain `Current Status: Pending` with fully-empty `Validated When` / `Validation Method` / `Outcome` cells (`-`). Leaving the *status* at Pending is correct — full closure of A1 ("without regressing the Sage path" proven live) and A2 ("`realpath()`-under-base is sufficient hardening" proven live) legitimately belongs to Phase 6's live crucible. But the empty cells make the rows look untouched, when in fact this phase landed and unit-tested both primitives: the filter-selected discriminator with green Sage-path oracles (A1) and the full five-part gate with a per-vector rejection matrix (A2). Session-010 recorded this "partially advanced" disposition narratively, but that trace lives only in the progress session, not in the spec — the spec is the contract future readers consult. Contrast A7/A9, which carry substantive Validation Method/Outcome prose. **Fix (spec-only, not code):** annotate the A1/A2 `Validation Method`/`Outcome` cells with the Phase-3 partial advancement (primitives landed + unit-tested skt-3-1/3-2/3-3; live closure deferred to Phase 6) while keeping `Current Status: Pending`. Per the prompt's assumption-disposition guidance this is a Low finding (under-recording, not over-claiming). This maps to the base template's "unchanged Pending row" dimension, downgraded from its default Medium because the assumptions are genuinely not-yet-validated (deferred), not validated-but-unrecorded.

### Process Observations

#### Common Friction Points

- **The Sage-mode oracle's exact assertion shape recurs as a first-draft trap across skt-3-2 and skt-3-3.** Both generators initially reached for a single regex (`expectExceptionMessageMatches('/undefined function view\(\)/')`) by pattern-matching the task prompt's informal prose ("throws `Error: Call to undefined function view()`"), when the live code needs a two-substring check because `namespace SEK;` makes PHP report `SEK\view()`. skt-3-2 hit this as a real iteration-2 test failure (session-011); skt-3-3's generator self-caught it *before any run* by cross-reading skt-3-2's LIVE test body rather than its handoff prose (skt-3-3 process-reflection, and its `handoff-runtime-read` application). Same root cause both times: the prompt's informal quotation of the error string diverges from the namespaced reality.
- **`function_exists('view')` zero-match grep false-positives on the intentional docblock.** Both the skt-3-1 evaluator and the reviewer had to spend an extra Read confirming the single grep hit is the docblock documenting the deliberate NOT-to-sniff decision, not executable code.
- **Docker-container preflight friction (skt-3-1 generator only).** Containers were down at session start; the generator had to `make up SITE=free` for the `php -l` check and `make down` afterward. Later tasks found containers already up.

#### Effective Patterns

- **Runtime handoff reads across intra-phase dependencies (`handoff-runtime-read`).** skt-3-2 and skt-3-3 both read the predecessor's LIVE shipped source (not just the handoff prose) before editing — skt-3-2 confirmed skt-3-1's `renderMode()`/`resolveTemplateFile()` signatures against `SectionRenderer.php` directly; skt-3-3 cross-checked skt-3-2's actual test body and surfaced the namespace-prefix assertion shape before writing a line. This is why skt-3-3 landed with zero test-failure iterations despite a deviation.
- **Overridable protected seams for hard-to-fixture WordPress globals.** The `renderMode()` and `locateClassicTemplateFile()` seams (mirroring the pre-existing `createAssetLoader()` precedent) let the tests exercise the REAL branch logic end-to-end while forcing the environment-dependent decision points — a clean, byte-preserving testability pattern with no architectural drift.
- **Fixture cleanup moved into unconditional `tearDown()`.** skt-3-1's generator caught (pre-finalization) that per-test trailing cleanup calls would leak the temp theme dir + filter on a mid-test assertion failure, and moved cleanup into `tearDown()`. Applied consistently across all three test files.

#### Prompt Improvement Recommendations

1. **Pin the namespaced Sage-mode oracle assertion shape in the classic/Sage seam-pair generator prompt.** Both skt-3-2 and skt-3-3 (and skt-3-3's own suggestion) independently identified that the prompt's informal `Call to undefined function view()` prose invites a single-regex first draft that cannot match the `SEK\view()` PHP actually emits. The skt-3-2/skt-3-3 generator prompts already carry a "Predecessor Output — runtime-read the sibling's LIVE test body" instruction; extend it with a one-line explicit callout: *"the Sage-unchanged oracle must be a try/catch + two `assertStringContainsString('undefined function', …)` / `assertStringContainsString('view()', …)` checks, NOT a single regex — the source file is `namespace SEK;`, so PHP reports `SEK\view()`."* This removes the one recurring first-draft trap. (See Section 3, Recommendation 1.)
2. **Scope the `function_exists('view')` zero-match grep to exclude comment lines in the evaluator prompt.** The skt-3-1 evaluator's own suggestion. (See Section 3, Recommendation 2.)

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**skt-3-1 — prescribed: none (`lessons: []`).** Per the prompt, no alignment finding is invented here. The implementation's test-isolation discipline (fixture cleanup in unconditional `tearDown()`) aligns with the *spirit* of `fixture-isolation-for-round-trip-tests`, and session-010 correctly notes it as spirit-aligned-but-not-prescribed rather than claiming a prescribed lesson. Clean.

**skt-3-2 — prescribed: `cross-source-schema-parity` (w5), `premium-suite-default-test` (w2).**
- *`cross-source-schema-parity`* — **Confirmed by code.** Three-step check: (1) prescribed in `tasks/index.yaml`; (2) self-reported in session-011's `### Lessons Applied` with four concrete parity points; (3) code evidence: `includeClassicTemplate()` exposes exactly `$data`/`$sekAttr` (the same two keys Blade reads); the fragments `data-section-id` needle is satisfiable by a classic template (`test_classic_mode_includes_resolved_file_and_returns_buffered_output` asserts `<section data-section-id="sec-99">…`); point B stays id-free (`$sekAttr=''`) in classic mode (`test_classic_mode_end_to_end…` and the unresolvable-path test both assert no `data-section-id` leak); unresolvable paths throw into the SAME pre-existing `catch` producing the identical `sek-preview-error` div (no second error shape). Three of four tests use `assertSame()` for exact-shape proof. Effective and genuinely applied.
- *`premium-suite-default-test`* — **Confirmed by code.** All four tests live in the existing `SectionRenderServiceTest.php` that default `make test` runs unconditionally; reviewer re-ran and confirmed both free (513) and premium (257) suites execute end-to-end; no test gated behind an env var or `@group`.

**skt-3-3 — prescribed: `cross-source-schema-parity` (w5), `premium-suite-default-test` (w2)** (session also applied `handoff-runtime-read` and `fixture-isolation-for-round-trip-tests`, unprescribed but genuine).
- *`cross-source-schema-parity`* — **Confirmed by code.** `renderMode()` seam mirrors skt-3-2's idiom byte-for-byte; both branches return `''`/buffered output symmetrically; classic output carries a literal `</body>` for the unchanged injectors to anchor (`test_renderFullPage_classic_mode_still_runs_both_injectors`); the popup path stays asymmetric identically in both modes (`test_renderPopupPage_classic_mode_does_not_inject_preview_scripts`). Verified byte-identical injector bodies via the 89/0 insert/delete diff.
- *`premium-suite-default-test`* — **Confirmed by code.** Five new tests in the existing `PreviewControllerTest.php`; both suites green; nothing gated.
- *`handoff-runtime-read`* / *`fixture-isolation-for-round-trip-tests`* (unprescribed, applied) — both genuinely demonstrated (LIVE predecessor-source cross-read that pre-empted the namespace-oracle trap; all fixtures under `sys_get_temp_dir()`). No discrepancy.

No lesson was claimed-but-contradicted, and no prescribed lesson went unmentioned. The one code-vs-self-report discrepancy this phase (session-010's over-claim of an escape-rejection test) is NOT a lesson-alignment issue — skt-3-1 had no prescribed lessons — and is routed as M1.

### Suggested Actions

- **No new lessons recommended.** The phase's standout patterns (overridable seams for hard-to-fixture WP globals; runtime-reading a predecessor's LIVE test body to pin an assertion shape) are already covered by the existing `handoff-runtime-read` lesson and the `createAssetLoader()` seam precedent in the codebase; they do not warrant a new lesson.
- **Weight adjustments: none.** `cross-source-schema-parity` (w5) and `premium-suite-default-test` (w2) both applied cleanly and demonstrably across two tasks this phase; their current weights are well-calibrated. A case could be made to *reaffirm* `cross-source-schema-parity` at w5 (it caught the exact byte-parity discipline this branch-surgery phase needed), but no increase is warranted (it is already at the ceiling used in this spec).
- **Summary rewrites: none.** The prescribed lessons' one-liners guided implementation accurately here.
- **Deprecations / merges: none.**

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**skt-3-1** (generator `general.md` + a pinned "Recommended design (steerable default)" section; evaluator `php-evaluator.md`; documentation `deviation.md`).
- *Prompt effectiveness:* High. The pinned default (exact method signatures, the five-part hardening list in order, the dotted-to-slash rule) was precise enough that the generator produced correct production code in one pass with zero iteration — its own process reflection confirms "no iteration was needed on the production code itself." The `deviation.md` documentation template fit the design-choice framing (A1/A2 validation) even though no runtime deviation surfaced.
- *Prompt issues:* One minor, non-blocking: the evaluator's `function_exists('view')` zero-match grep false-positives on the intentional docblock (Recommendation 2).
- *Template usage:* `general.md` + inline pinned-default matched the task shape well (a design-question task with a steerable default).
- *Validations accuracy:* `[php-test]` only was correct; the per-vector `--testdox` rejection-matrix check the evaluator ran was the right depth — though it did not catch that the realpath-escape vector's *rejection* branch is untested (M1); the evaluator confirmed each named test exists but not that the named set covers every distinct branch.

**skt-3-2** (generator `general.md`; evaluator `php-evaluator.md`; documentation `standard.md`).
- *Prompt effectiveness:* High. The single-seam branch shape was fixed by the spec Architecture section, so `standard.md` (no design latitude) was the right documentation choice, and the generator produced the branch + isolated-include + all four tests without production-code iteration. The one iteration (regex → substring assertion) was a test-only fix.
- *Prompt issues:* The informal `Call to undefined function view()` prose caused the iteration-2 test failure (Recommendation 1).
- *Template usage / validations:* The "Predecessor Output — runtime-read skt-3-1's handoff" instruction and the blast-radius callout (REST `/render-content` must be covered) both landed exactly as intended; the `cross-source-schema-parity` confirmatory grep in the evaluator prompt matched the parity contract.

**skt-3-3** (generator `general.md` + pinned steerable default; evaluator `php-evaluator.md`; documentation `deviation.md`).
- *Prompt effectiveness:* High. The `deviation.md` choice was vindicated — the generator's `locateClassicTemplateFile()` seam was a genuine, well-reasoned deviation (a hard-to-fixture WP global with no plugin-owned filter), documented cleanly and judged acceptable by the evaluator. The blast-radius callout (renderTemplate serves BOTH `renderFullPage` and `renderPopupPage`) drove the popup-path coverage.
- *Prompt issues:* Same informal-oracle prose as skt-3-2 (self-caught this time via LIVE-source cross-read).
- *Validations accuracy:* `[php-test]` + the injector-untouched grep + the five named coverage bullets were correct and complete for what unit tests can prove this phase.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| skt-3-1 | `templates/base/standard-pipeline.yaml` | 4 (pinned "Recommended design" default; evaluator `[php-test]`-only + rejection-matrix `--testdox`; `deviation.md` for the A1/A2 design choice; no lessons) | None structural — generator followed the pinned default exactly; documentation used `deviation.md` cleanly with no runtime deviation. |
| skt-3-2 | `templates/base/standard-pipeline.yaml` | 4 (single-seam branch spec; zero-`extract()` grep; `standard.md` no-latitude documentation; two lessons embedded in both generator+evaluator prompts) | None — one test-only iteration (regex→substring), no structural handoff deviation. |
| skt-3-3 | `templates/base/standard-pipeline.yaml` | 4 (pinned WP-native full-page default; blast-radius popup callout; `deviation.md`; two lessons) | One in-task design deviation: `locateClassicTemplateFile()` testability seam (pre_approved: false, budget_counted: false) — documented and accepted; not a template deviation. |

### Pattern Observations

- **Customisation candidates:** The "pinned Recommended design (steerable default)" adaptation of `generator/general.md` recurs in skt-3-1 and skt-3-3 (and was noted as mirroring skt-2-1's shape). This is now a well-established, effective pattern for design-question tasks with a steerable default — a candidate for a named `generator/general.md` variant or a documented composition pattern, but it is working well as an inline customisation and is not causing friction, so this is a *possible* future extraction, not a needed one.
- **Context removal candidates:** None. No context file appeared unused across 2+ tasks.
- **Optional step candidates:** None. All pipeline steps ran and produced value in all three tasks.
- **Handoff format candidates:** None — the "Contract for skt-3-2 / skt-3-3" heading + `COORDINATION-NOTE (open)` shape (skt-3-1) was consumed cleanly and verbatim by both successors; the runtime-read handoff format worked exactly as designed (identical to the skt-2-1→skt-2-2 success the Phase-2 review noted).

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `templates/generator/general.md` § the classic/Sage seam-pair "Predecessor Output" adaptation used in the skt-3-2 / skt-3-3 generator prompts (i.e. the per-task generator prompt customisation for namespaced-PHP seam-pair tasks), plus the source guidance the task-creation step reads when authoring that section.
- **Change**: Add a one-line explicit callout to the seam-pair generator adaptation: *"For a namespaced-PHP Sage-mode-unchanged oracle, assert via try/catch + two `assertStringContainsString('undefined function', …)` and `assertStringContainsString('view()', …)` checks — NOT a single regex on `function view()`. The file declares `namespace SEK;`, so PHP reports the namespace-qualified `SEK\view()` form."*
- **Evidence**: skt-3-2's generator hit this as a real iteration-2 test failure (session-011 "Issues Encountered and Fixed"); skt-3-3's generator self-caught the identical first-draft regex before any run (skt-3-3 process-reflection) and explicitly filed this as a `suggestions` item. Two consecutive tasks, same root cause.
- **Rationale**: Converts a recurring first-draft trap (one wasted evaluator iteration on skt-3-2, one near-miss on skt-3-3) into a pinned instruction, removing the divergence between the prompt's informal error-string prose and the namespaced reality PHP emits.

**Recommendation 2** (priority: low)
- **Template**: `templates/evaluator/php-evaluator.md` § the source-primitive / anti-pattern grep guidance (the section prescribing zero-match greps like `function_exists('view')`).
- **Change**: Note that a zero-match grep for an executable anti-pattern may legitimately hit an intentional docblock documenting the decision NOT to use that pattern; instruct the evaluator to scope the grep to exclude comment lines (or to treat a comment-only hit as satisfied after a single confirming Read) so it is not mistaken for a violation.
- **Evidence**: The skt-3-1 evaluator process reflection filed this exact friction ("grep-on-comment false positive") as a `suggestions` item; the reviewer independently re-hit it.
- **Rationale**: Removes a recurring extra-Read confirmation step on every future evaluator run that greps an executable anti-pattern which the code deliberately documents against.

---

## Phase 3-Specific Analyses

### Appendix A — Preview Seam Parity Table

The two render seams branched this phase, audited cell-by-cell against the Sage contract point and the classic contract point. Per-cell findings live in Section 1; this table makes the parity audit legible at a glance. Every cell is PASS.

| Contract point | `SectionRenderService::callView` (per-section, skt-3-2) | `PreviewController::renderTemplate` (full-page, skt-3-3) |
|---|---|---|
| **`$sekAttr` threading** | Sage: `view($templatePath, ['data'=>…, 'sekAttr'=>…])`. Classic: `includeClassicTemplate()` exposes exactly `$data`/`$sekAttr` to the included file. Point A threads a populated marker; point B threads `''`. Parity **PASS** — `data-section-id` needle satisfiable in classic exactly as Sage; point B stays id-free (proven by `assertStringNotContainsString('data-section-id', …)`). | N/A at this seam — full-page render does not thread `$sekAttr`; `_sek_data` reaches sections via the caller's `setOverride()`, read through the render primitive (`sek()->getData()` / `SectionRenderService`) in BOTH modes. Sage additionally `view()->share('_sek_data', …)`; classic relies solely on the override. Parity **PASS** — both modes read the same override state. |
| **Error decoration** | Sage: a bad path throws; caller's pre-existing `catch` emits `sek-preview-error` / "Template render failed:". Classic: unresolvable path throws `\RuntimeException` into the SAME caller `catch`. **PASS** — one error shape, proven by `test_classic_mode_unresolvable_path_throws_and_caller_decorates_as_preview_error`. | Neither branch is caller-wrapped in try/catch today (an unresolvable Blade view throws uncaught; classic returns `''` → empty page). This task adds no caller-side decoration to either branch. **PASS** — pre-existing unguarded state preserved symmetrically; documented in the `renderClassicTemplate` docblock. |
| **`_sek_data` / override reach** | Override set by caller before `callView`; `renderSectionInstance` reads it identically in both modes. **PASS**. | Override set by `renderFullPage`/`renderPopupPage` before `renderTemplate`; classic `page.php` reads it via the render primitive (Phase-6 obligation, carried as an open coordination note). **PASS** for this phase's scope. |
| **Injector interaction (`</body>` anchor / popup skip)** | Out of scope for this seam (fragments/REST return raw section HTML, not a full page). **PASS** (n/a). | Classic full-page output carries a literal `</body>`, so the unchanged `injectPreviewScripts`/`injectDetectionWarnings` (89/0 diff — byte-identical) still anchor; the popup path skips `injectPreviewScripts` in BOTH modes. **PASS** — proven by `test_renderFullPage_classic_mode_still_runs_both_injectors` and `test_renderPopupPage_classic_mode_does_not_inject_preview_scripts`. |
| **Path safety** | Classic `include` loses Blade's view-finder sandbox; `resolveTemplateFile()` re-adds the full five-part gate (allow-prefix, `..`/slash/null-byte, realpath-under-base+separator, is_file, `.php`-only). **PASS with one caveat** — the realpath-escape rejection branch lacks a dedicated test (**M1**). | Full-page resolution uses WP-native `locate_template()` against the REAL active theme (the theme's own responsibility, not a plugin-resolved section file), and `load_template($file, false)` (not `require_once`, so re-preview re-renders). Missing template → `''` (no fatal). **PASS** — proven by `test_renderTemplate_classic_mode_missing_template_returns_empty_string`. |

### Appendix B — Open Coordination-Note Disposition

| Note (source) | Target | Disposition |
|---|---|---|
| skt-3-1 primitive-contract note (session-010) — consuming tasks must add overridable protected seams delegating to `renderMode()`/`resolveTemplateFile()` | skt-3-2, skt-3-3 | **CLOSED (resolved-in-phase).** skt-3-2 consumed both primitives (`renderMode()` seam + `includeClassicTemplate()`→`resolveTemplateFile()`); skt-3-3 consumed the render-mode primitive (`renderMode()` seam; it deliberately uses WP-native `locate_template()` for full-page resolution, not `resolveTemplateFile()`). Both seams verified present in the phase-3 diff. Token flipped to `(closed: phase-3-review)` in session-010.md. |
| skt-3-3 → skt-6-1 classic `page.php` obligations (session-012) — emit `wp_footer()` before a literal `</body>` for injector anchoring; render sections via the plugin render primitive reading the active override | skt-6-1 (Phase 6) | **RE-CARRIED (still open, correctly deferred).** The surface that must change is the classic theme's `page.php`, owned by skt-6-1, which has not run. Left `(open)` verbatim so the Phase 6 review's sweep inherits it. Not a finding — this is the correct deferral shape. |

### Appendix C — Assumption Disposition (A1, A2)

- **A1** ("render-mode selected by a theme-registered filter without regressing the Sage path") — **strongly advanced, not closed.** Both seams branch on the filter; Sage-path oracles are green; `view()`-sniffing is absent. The "without regressing … proven live" half awaits Phase 6. Correctly left `Pending`. Under-recorded in the spec AVL (**L1**).
- **A2** ("`realpath()`-under-theme-base is sufficient hardening") — **advanced, not closed.** All five checks land and are (nearly) per-vector tested; full sufficiency is a live-crucible question for Phase 6. Correctly left `Pending`. Under-recorded in the spec AVL (**L1**), and its escape-rejection vector is untested (**M1**).
- Neither assumption was over-claimed (neither flipped to `Confirmed` on unit-test evidence). The only disposition defect is under-recording (L1), not over-claiming.

---

## Recommendation: REQUEST_CHANGES

Phase 3 is high-quality, disciplined branch surgery: both PHPUnit suites pass, the Sage paths are byte-identical (the phase's top risk, directly verified), the classic branches are observationally equivalent to their consumers at every parity point, the injectors are untouched, the traversal gate is complete, and live conformance is honestly deferred. There are no Critical or High findings, and the implementation code itself is correct as written.

I nonetheless recommend **REQUEST_CHANGES** rather than APPROVE because both findings are cheap, test/documentation-only fixes on the phase's designated security surface and its assumption-contract record, and this is a spec-designated review trigger ("load-bearing plugin surgery") where the prompt explicitly weights the traversal-hardening test completeness as the security boundary:

- **M1** — add the missing `resolveTemplateFile` symlink-escape rejection test (proving the realpath-under-base separator boundary, the exact `/theme-evil`-cannot-pass-`/theme` refinement the spec calls load-bearing) and correct session-010's A2 self-report that over-claims this test already exists.
- **L1** — annotate the spec.md AVL A1/A2 `Validation Method`/`Outcome` cells with the Phase-3 partial advancement (keeping `Current Status: Pending`).

Both are self-contained, touch no production logic, and are well within a single review-fix pass (no Sage-path re-verification needed — no production code changes). Route to review-fix; on completion the phase is APPROVE-ready. No task should be marked `failed` (no BLOCK-level issue).

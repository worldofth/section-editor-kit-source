## Session 10 - 2026-09-25T00:00:00Z

### Task: rsh-4-1 - Port containsDangerousToken to Blade view() path + .yaml/.yml write whitelist in ConfigFileManager
**Status**: passed
**Complexity**: 2hr

### What was done

Two independent server-side path-safety hardenings were implemented and confirmed in the free plugin, both backed by PHPUnit regression tests.

**Deliverable 1 — Sage-branch traversal parity.** The shared gate `SectionRenderer::isAllowedPath()`, reached by both Sage callers (`SectionRenderService::renderSectionInstance()` for the REST `render-content` walker and `PreviewController::renderFragments()` for the fragments preview path), previously checked only whether `$templatePath` started with an allowed prefix. A traversal token beginning with an allowed prefix (e.g., `blocks.../../../wp-config`) would pass this gate and reach `view($templatePath, ...)->render()`. The fix adds a `self::containsDangerousToken($templatePath)` check at the top of `isAllowedPath()`, before the prefix loop, rejecting dangerous tokens regardless of prefix match. The `containsDangerousToken` method is private static in `SEK\SectionRenderer`, requiring no visibility change.

**Deliverable 2 — `.yaml`/`.yml` extension whitelist.** `ConfigFileManager::validatePath()` already rejected absolute paths and `..` segments but had no extension enforcement. Config-write calls with non-YAML targets (e.g., `.php` files) would pass validation and persist wherever the write methods (`writeFile()`, `renameFile()`, `duplicateFile()`) placed them. This is reachable in production via `ConfigFormHandler::handleSubmission()`, which reads `$_POST['sek_config_path']` — a `sanitize_text_field`-normalized but otherwise unconstrained string — and passes it to `writeFile()` or `renameFile()`. The fix adds a case-insensitive extension check using `strtolower(pathinfo($path, PATHINFO_EXTENSION))` as the very first statement in `validatePath()`, accepting only `'yaml'` or `'yml'`. Empty extensions (no dot) are naturally rejected since `pathinfo()` returns `''`, which matches neither whitelist value. Non-YAML rejections throw the same `\InvalidArgumentException` style the method already uses.

**Classic-branch non-regression confirmed.** `resolveTemplateFile()` remains unchanged except that its call to `isAllowedPath()` now short-circuits earlier for dangerous-token inputs (its own step-2 `containsDangerousToken()` check becomes redundant-but-harmless for those inputs). All 10 pre-existing `ResolveTemplateFile*` tests pass unchanged, corroborating no regression. `includeClassicTemplate()` and `callView()` are untouched.

**Rationale for no defense-in-depth addition at `callView()`.** Both Sage callers gate on `isAllowedPath()` before reaching `callView()`'s `view()` call, and no code path bypasses this gate to reach the Sage branch of `callView()`. Adding a second `containsDangerousToken()` check at `callView()` would duplicate the same predicate with no additional coverage, violating the task's "if added, must be purely additive" principle. The generator correctly declined this redundant seam addition, reusing the existing testability shape rather than introducing a new one.

### Decisions Made

- Hardened only the shared `isAllowedPath()` gate, not individual Sage callers — the single seam already existed in both callers' control flow.
- Extension whitelist placed as the first check in `validatePath()` — applies uniformly to all five funnel points (`readFile`, `writeFile`, `deleteFile`, `duplicateFile`, `renameFile`) without repetition.
- Did not add a belt-and-suspenders guard at `callView()` — the prompt's reality-check section was accurate, existing gatekeeping was correct, and redundant checks violate the additive principle.

These decisions embody the reuse-not-rebuild principle the task emphasized: existing seams were hardened, not duplicated or extended with new gates.

### Validations

**Git changes** (`git diff --stat`):
- `.context/praxis/specs/rest-security-hardening/tasks/rsh-4-1/handoffs/index.yaml` (+12, -1)
- `site/web/app/plugins/section-editor-kit/includes/ConfigFileManager.php` (+13)
- `site/web/app/plugins/section-editor-kit/includes/SectionRenderer.php` (+9)
- `site/web/app/plugins/section-editor-kit/tests/ConfigFileManagerTest.php` (+93)
- `site/web/app/plugins/section-editor-kit/tests/SectionRenderServiceTest.php` (+40)
- `site/web/app/plugins/section-editor-kit/tests/SectionRendererTest.php` (+37)
- Total: 203 insertions, 1 deletion across 6 files

**PHP test suite** (`make test`):
- Free suite: 661 tests / 3287 assertions, 1 pre-existing skip, 0 failures
- Premium suite: 313 tests / 1647 assertions, 0 failures
- Both suites green; no baseline-red pass-through

**Named test confirmation** (`--testdox` discovery):
- `SectionRendererTest.php`: 51 tests / 59 assertions; 6 new `IsAllowedPath*` tests (traversal-within-prefix, leading-slash, null-byte, clean-blocks, clean-sections, disallowed-prefix-no-token) plus 10 pre-existing `ResolveTemplateFile*` tests (blocks/sections happy path, disallowed prefix, parent traversal, leading-slash, null-byte, non-php target, nonexistent file, directory, symlink escape)
- `ConfigFileManagerTest.php`: 47 tests / 87 assertions; extension-whitelist contract: `writeFile` rejects `.php`/`.txt`/no-extension, accepts `.yaml`/`.yml`/uppercase `.YAML` with on-disk write proof; `duplicateFile` rejects non-YAML source; `renameFile` rejects non-YAML target; `readFile`/`deleteFile` reject non-YAML
- `SectionRenderServiceTest.php`: new walker-layer test `test_render_emits_error_div_for_traversal_template_path_with_allowed_prefix` confirming traversal is rejected at `isAllowedPath()` before `callView()`/`view()` is reached

### Lessons Applied

**`protected-seam-for-untestable-global-helper` (weight 2)** — Applied as reuse-not-rebuild: the existing `callView()` seam in `SectionRenderService` was not duplicated or extended with a new gate. Instead, the shared `isAllowedPath()` gate that both Sage callers already call was hardened, closing both callers at the one testable boundary that already existed. `isAllowedPath()` itself is a pure static predicate and required no new seam.

**`premium-suite-default-test` (weight 2)** — Applied: `make test` was run in full form (both free and premium suites, no flags to skip), confirming both ran unconditionally and both were green.

### Decisions and Trade-offs

The decision to harden only the shared gate (and not add a defense-in-depth check at `callView()`) respected both the task's explicit "if added, must be additive" framing and the lesson's counter-clause: reuse existing seams rather than proliferate them. The evaluator independently verified this choice was correct: no code path reaches `callView()`'s Sage branch without first passing `isAllowedPath()` in either caller, so a second check would be pure duplication with zero additional coverage.

### Next action

Phase 4 is not closed by this task; the phase boundary is the Phase 4 review (`rsh-4-review`), which depends on `rsh-4-1` passing. Both deliverables (Sage traversal hardening and config-write extension whitelist) are now in place and pinned with tests. The next task is the Phase 4 review, which will audit both hardenings against the spec's requirements before proceeding to Phase 5.

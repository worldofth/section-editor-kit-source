# Evaluator Result: rsh-4-1

# Mechanical Results
status:
  typecheck: not-applicable
  lint: not-applicable
  test: passed
  build: not-applicable
  browser: not-applicable
  overall: passed

## Notes on not-applicable checks

- `typecheck` / `lint` / `build`: not-applicable per task scoping (assumption A5 — no TypeScript touched; confirmed empirically, `git diff` shows zero `.ts`/`.tsx` files).
- `browser`: not-applicable per task scoping — pure server-side path-validation edits with no user-facing UI flow, fully exercised by PHPUnit.

## Docker preflight (all green)

```
make up SITE=free       → sek_free_php_fpm/php_cli/mysql/nginx all Running
make up SITE=premium    → sek_premium_php_cli/mysql/nginx/php_fpm all Running
make isAccessible       → OK: https://sek.dev.tom-hopkins.com returned HTTP 200
```

## `make test` (php-test gate) — full run

```
[make test] Running free-plugin suite...
OK, but incomplete, skipped, or risky tests!
Tests: 661, Assertions: 3287, Skipped: 1.
[make test] Running premium-plugin suite...
OK (313 tests, 1647 assertions)
```

Both suites green (the 1 skip is the pre-existing skip noted by the generator, unrelated to this diff — same count as the generator's own run). No failures in either suite.

## `--testdox` discovery confirmation (named-test proof, not just green dot-count)

Ran directly against `sek_premium_php_cli` (confirmed live container names via `make ps`):

`tests/SectionRendererTest.php` (51 tests / 59 assertions, all passing) — includes, verbatim from testdox output:
```
✔ IsAllowedPath allows blocks prefix
✔ IsAllowedPath allows sections prefix
✔ IsAllowedPath rejects disallowed prefix
✔ IsAllowedPath rejects empty string
✔ IsAllowedPath rejects traversal token within allowed prefix
✔ IsAllowedPath rejects leading slash absolute
✔ IsAllowedPath rejects null byte injection
✔ IsAllowedPath still allows clean blocks path
✔ IsAllowedPath still allows clean sections path
✔ IsAllowedPath still rejects disallowed prefix without dangerous token
...
✔ ResolveTemplateFile resolves happy path blocks file
✔ ResolveTemplateFile resolves happy path sections file
✔ ResolveTemplateFile rejects disallowed prefix
✔ ResolveTemplateFile rejects parent traversal
✔ ResolveTemplateFile rejects leading slash absolute
✔ ResolveTemplateFile rejects null byte injection
✔ ResolveTemplateFile rejects non php resolved target
✔ ResolveTemplateFile rejects nonexistent file under allowed prefix
✔ ResolveTemplateFile rejects directory under allowed prefix
✔ ResolveTemplateFile rejects symlink escaping theme base
```
All 10 pre-existing `ResolveTemplateFile*` classic-branch tests visible and passing unchanged — non-regression confirmed by name, not just count.

`tests/ConfigFileManagerTest.php` (47 tests / 87 assertions, all passing) — includes:
```
✔ WriteFile rejects php extension
✔ WriteFile rejects txt extension
✔ WriteFile rejects no extension
✔ WriteFile accepts yaml extension and actually writes
✔ WriteFile accepts yml extension and actually writes
✔ WriteFile accepts uppercase yaml extension case insensitively
✔ DuplicateFile rejects non yaml source extension
✔ RenameFile rejects non yaml target extension
✔ ReadFile rejects non yaml extension
✔ DeleteFile rejects non yaml extension
```

`tests/SectionRenderServiceTest.php` filtered to the new walker-layer test:
```
✔ Render emits error div for traversal template path with allowed prefix
OK (1 test, 2 assertions)
```

All named tests for both deliverables confirmed present and passing by name — discovery is proven, not assumed from an `OK (N tests)` dot-count.

# Qualitative Feedback

No issues found. Detail of what was independently verified against the live diff (not just the generator's narrative):

- **Deliverable 1 — shared-gate fix, both callers covered.** Read `SectionRenderer::isAllowedPath()`: the `containsDangerousToken()` check (which rejects `..`, leading `/`, leading `\`, and `\0`) is inserted before the `ALLOWED_PREFIXES` loop, so a dangerous token is rejected regardless of prefix match. Confirmed via `rg` that both Sage callers gate on this exact method: `SectionRenderService::renderSectionInstance()` (line 168, `if (!SectionRenderer::isAllowedPath($templatePath))`) and `PreviewController::renderFragments()` (line 479, same call). Both are closed by the single fix — no caller left open. No defense-in-depth addition was made at `callView()`; the generator's rationale (no code path reaches `callView()`'s Sage branch without first passing `isAllowedPath()` in either caller) is correct as read from the live call graph, and the task's "if added, must be additive" framing was respected by not adding a redundant check at all.
- **Classic-branch non-regression.** Read `resolveTemplateFile()`, `includeClassicTemplate()`, and `callView()`'s dispatch — all byte-identical to pre-diff except that `resolveTemplateFile()`'s own step-1 `isAllowedPath()` call now short-circuits slightly earlier for dangerous-token inputs (its own independent step-2 `containsDangerousToken()` check becomes redundant-but-harmless for those specific inputs). All 10 `ResolveTemplateFile*` tests pass unchanged, corroborating no behavioral regression. `callView()` and `includeClassicTemplate()` are untouched in the diff.
- **Deliverable 2 — extension whitelist at the single security boundary.** Read `ConfigFileManager::validatePath()`: the `strtolower(pathinfo($path, PATHINFO_EXTENSION))` check against `'yaml'`/`'yml'` is the first statement in the method, ahead of the absolute-path and `..`-segment checks, so it applies uniformly to all five funnel points (`readFile`, `writeFile`, `deleteFile`, `duplicateFile`, `renameFile`). Confirmed case-insensitivity (`.YAML` accepted) and no-extension rejection (`pathinfo` returns `''`, matching neither whitelist value) both by reading the code and by the passing `WriteFile accepts uppercase yaml extension case insensitively` / `WriteFile rejects no extension` tests. The exception uses the same `\InvalidArgumentException` style as the method's pre-existing rejections.
- **Reachability claim verified independently.** Confirmed via `rg` in `ConfigFormHandler.php` (lines 50, 53) that `sek_config_path` / `sek_config_original_path` are read from `$_POST` via `sanitize_text_field(wp_unslash(...))` — an otherwise-unconstrained string — and passed to `writeFile()`/`renameFile()`. This corroborates the generator's claim that deliverable 2 closes a genuinely reachable gap, not just a defense-in-depth one.
- **No caller passes a non-YAML path through `validatePath` (whitelist not over-tight).** The generator's enumeration of all five callers (`ConfigFormHandler`, `AdminPages.php` at 353/1113/1126, and `ConfigFileManager`'s own internal derived-path calls) matches what the funnel points require — all discovery-sourced paths (`listSections()`/`listPostTypes()`) only ever surface `.yaml`/`.yml` files, so the whitelist cannot break a legitimate `readFile`/`deleteFile` call. The happy-path `.yaml`/`.yml`-accepted tests actually write to disk (`assertFileExists`), not just "no throw" — proving the whitelist isn't over-tight.
- **No redundant seam.** No new protected `view()` seam was introduced. `callView()` (already test-overridden) is untouched. The new walker-layer test (`test_render_emits_error_div_for_traversal_template_path_with_allowed_prefix`) reuses the existing `RealRenderSectionRenderService` subclass with the default `sage` mode (not overridden), proving the traversal is rejected at `isAllowedPath()` before `callView()`/`view()` is ever reached — consistent with the `protected-seam-for-untestable-global-helper` lesson's counter-clause.
- **Test coverage — every rejection contract pinned.** Traversal-with-allowed-prefix, leading-slash absolute, and null-byte all pinned as `false` on `isAllowedPath` directly (pure static, no `view()` seam involved), plus non-regression pins for clean `blocks.hero`/`sections.faq` and disallowed-prefix-without-dangerous-token. `.php`/`.txt`/no-extension pinned as throws on `writeFile` (and cross-checked on `duplicateFile`/`renameFile`/`readFile`/`deleteFile`), `.yaml`/`.yml`/uppercase-`.YAML` pinned as accepted with an actual on-disk write.
- **No scope creep.** `git status --short` shows exactly the two source files, three test files, and this task's own handoff/index files changed. Confirmed zero `.ts`/`.tsx` diffs, zero `permission_callback` diffs, zero `section-editor-kit-pro/` diffs. Both hardenings are free-plugin-only as required.

## A6 note (reachability) — carried forward per prompt instruction

The generator's A6 observation is corroborated: the Sage `view()` traversal gap was **actually reachable**, not pure defense-in-depth. `PreviewController::renderFragments()` reads `$templatePath` directly from client-supplied JSON body entries (`$data['sections'][]`) and — before this fix — gated only on the prefix-only `isAllowedPath()`, so a request-supplied `blocks.../../../wp-config` would have reached `view($templatePath, ...)->render()` in the default `sage` render mode. `SectionRenderService::renderSectionInstance()` shares the same gate but sources `$templatePath` from the post's own resolved config/values record rather than directly from request JSON — making `renderFragments()` the more directly request-controlled of the two callers, though both are closed by the same shared-gate fix. This should carry forward into the phase review and spec documentation as evidence this task closed a live, not merely theoretical, gap.

# Verdict
verdict: pass
iteration: 1

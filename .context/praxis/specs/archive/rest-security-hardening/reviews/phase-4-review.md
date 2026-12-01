# Code Review: rest-security-hardening - Phase 4: File-path hardening

## Summary

Phase 4 confines file paths derived from request input across both render branches and extension-whitelists config-file writes. It contains one implementation task, `rsh-4-1` (plus this review), landed in a single commit `f5a242f8`.

Two independent, single-method server-side hardenings on the **free** plugin, each pinned by PHPUnit:

1. **Sage-branch traversal parity.** `SectionRenderer::isAllowedPath()` was prefix-only — `isAllowedPath('blocks.../../../wp-config')` returned `true` because it began with the allowed `blocks.` prefix, so a traversal token would have reached `view($templatePath)->render()` in `SectionRenderService::callView()`'s Sage branch. The fix inserts `self::containsDangerousToken($templatePath)` as the first check in `isAllowedPath()`, before the prefix loop. Because `isAllowedPath()` is the **shared gate** both Sage callers already pass through — `SectionRenderService::renderSectionInstance()` (the REST `render-content` walker, line 168) and `PreviewController::renderFragments()` (the fragments preview path, line 479) — the single-seam fix closes both callers. No redundant guard was added at `callView()`.

2. **`.yaml`/`.yml` extension whitelist.** `ConfigFileManager::validatePath()` gains a case-insensitive `strtolower(pathinfo($path, PATHINFO_EXTENSION))` check against `['yaml','yml']` as its first statement, so all five funnel points (`readFile`, `writeFile`, `deleteFile`, `duplicateFile`, `renameFile`) reject any non-YAML (or no-extension) path with `\InvalidArgumentException` before any filesystem touch. Closes a genuinely reachable gap: `ConfigFormHandler::handleSubmission()` reads `$_POST['sek_config_path']` (a `sanitize_text_field`'d but otherwise unconstrained string) and passes it straight to `writeFile()`/`renameFile()`.

The classic branch (`resolveTemplateFile`, `includeClassicTemplate`, `callView` dispatch) was left untouched; its observable behaviour is unchanged. Assumption **A6** was flipped from `Pending` to `Confirmed` in `spec.md`. Scope is clean: exactly two free-plugin source files and three free-plugin test files — zero `.ts`/`.tsx`, zero pro-plugin, zero `permission_callback` edits.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `site/web/app/plugins/section-editor-kit/includes/SectionRenderer.php` | +9/-0 | PASS |
| `site/web/app/plugins/section-editor-kit/includes/ConfigFileManager.php` | +13/-0 | PASS |
| `site/web/app/plugins/section-editor-kit/tests/SectionRendererTest.php` | +37 | PASS |
| `site/web/app/plugins/section-editor-kit/tests/ConfigFileManagerTest.php` | +93 | PASS |
| `site/web/app/plugins/section-editor-kit/tests/SectionRenderServiceTest.php` | +40 | PASS |
| `.context/praxis/specs/rest-security-hardening/spec.md` (A6 row) | +1/-1 | PASS |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | Assumption A5 — no TypeScript touched; `git show --name-only` confirms zero `.ts`/`.tsx`. |
| Lint | N/A | No TS/JS surface. |
| Tests | PASS | Independently re-ran all three changed test files via `--testdox` in `sek_premium_php_cli`: `SectionRendererTest` **51 tests / 59 assertions** (all 10 `IsAllowedPath*` + all 10 `ResolveTemplateFile*` visible by name, OK); `ConfigFileManagerTest` **47 / 87** (all 10 extension tests by name, OK); `SectionRenderServiceTest --filter traversal_template_path` **1 / 2** (OK). Evaluator's full `make test` (both suites): free **661/3287** (1 pre-existing skip), premium **313/1647**, both green. |
| Build | N/A | No build artefact affected. |

## What's Good

- **Fix landed at the correct architectural layer.** Hardening the shared `isAllowedPath()` predicate — rather than a local guard inside one caller — is exactly the uniform-confinement outcome Phase 4 demands. Both Sage callers are covered by one edit at one greppable seam, and the classic branch's own `resolveTemplateFile()` step-1 `isAllowedPath()` call inherits the stricter behaviour for free without behavioural regression.
- **Reuse-not-rebuild discipline honoured.** The generator correctly declined to add a second `containsDangerousToken()` guard at `callView()` (pure duplication with no additional coverage) and reused the existing `callView()`/`RealRenderSectionRenderService` test seam rather than authoring a new one — the `protected-seam-for-untestable-global-helper` counter-clause applied precisely.
- **Whitelist at the single security boundary.** Placing the extension check as the first statement in `validatePath()` (not per-caller) means `readFile`/`writeFile`/`deleteFile`/`duplicateFile`/`renameFile` are all covered by construction; `duplicateFile`'s derived new path inherits the (already-validated) source extension, so the second `validatePath()` call cannot be bypassed.
- **Tests prove rejection AND non-over-tightness.** Every rejection contract is pinned as a direct assertion on the pure predicate (no `view()` environment needed), and the `.yaml`/`.yml`/uppercase-`.YAML` acceptance tests assert an actual on-disk write (`assertFileExists`), not merely "no throw" — the whitelist is proven not over-tight.
- **A6 resolved with evidence, not boilerplate.** The AVL row cites the specific request-controlled path (`renderFragments()` reading `$data['sections'][]` from client JSON) that made the exposure reachable — a substantive `Confirmed`, not a rubber-stamp.
- **Case-insensitivity via `strtolower`** correctly guards against `.YAML`/`.YML`/`.Yaml` bypass; no-extension inputs are naturally rejected since `pathinfo()` returns `''`.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None. The two failure modes the phase prompt calls out as High — a single-caller render fix that leaves `renderFragments()` open, and a classic-branch regression — are both absent. Verified directly: both `SectionRenderService.php:168` and `PreviewController.php:479` gate on the hardened `isAllowedPath()`; all 10 `ResolveTemplateFile*` tests pass unchanged.

### Medium (M)

None. A6 was flipped to `Confirmed` (the only AVL row Phase 4 owns), so the standard "unchanged Pending row for a now-validated assumption" Medium does not apply. No over-tight whitelist (accept tests write real files), and the generator's caller enumeration confirming no legitimate non-YAML path flows through `validatePath()` was independently corroborated.

### Low (L)

**L1 — `ConfigFileManager::validatePath()` and `SectionRenderer::containsDangerousToken()` now diverge on null-byte handling (defense-in-depth consistency).**
`SectionRenderer::containsDangerousToken()` explicitly rejects `\0` (`str_contains($path, "\0")`), and Phase 4 makes that the pinned discipline for the render path. Its sibling path-validator `ConfigFileManager::validatePath()` has no explicit null-byte check — it relies on the extension whitelist, the `..`/absolute checks, and downstream PHP file-op rejection to stop a null-byte path. This is **not currently reachable/exploitable**: every production caller either passes a `sanitize_text_field`'d string (which strips control octets) or a path discovered from `listSections()`/`listPostTypes()` (only real `.yaml`/`.yml` files), and the final `realpath`-confinement check backstops escapes. It is a minor consistency gap between two sibling security surfaces in the same phase's remit, worth a one-line explicit `\0` rejection in `validatePath()` for parity and belt-and-suspenders. Low priority; safe to defer or fold into Phase 6's full-surface sweep. (Note: this is pre-existing `validatePath()` shape, not introduced by this diff — Phase 4 only added the extension check — so it is genuinely a nice-to-have, not a regression.)

### Process Observations

#### Common Friction Points

Only one recurring, benign friction across reflections: the **Edit-before-Read tool precondition**. The generator hit it once on `SectionRenderServiceTest.php` (viewed via `sed`, then Edit errored requiring a prior Read-tool call); the documentation agent noted the same tool-scoped (not content-scoped) Read-tracking on four index/spec edits. This is harness ergonomics, not a prompt or template defect — no action needed. No cross-task friction of substance (this phase has a single implementation task).

#### Effective Patterns

- **Plan-vs-reality reality-check section in the generator prompt.** The generator reported reading all four live files up front and implementing both deliverables in one pass with zero iteration — the embedded reality-check (correcting `project-plan.md`'s stale "strengthen `isAllowedPath` OR guard at Sage branch" framing to a concrete "harden `isAllowedPath`") is the load-bearing authoring decision that removed the approach ambiguity before the generator ran.
- **`--testdox` discovery at both generator and evaluator layers** confirmed every new test by name, not by aggregate dot-count — matching `premium-suite-default-test`'s discipline. Independently reproduced in this review.

#### Prompt Improvement Recommendations

None. The prompt steered the fix to the correct seam, permitted-but-did-not-mandate the additive `callView()` guard (the generator correctly declined), and required the caller-enumeration confirmation for the whitelist — all of which the generator satisfied. No prompt change would have improved the outcome.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

Prescribed lessons for `rsh-4-1` (from `tasks/index.yaml`): `protected-seam-for-untestable-global-helper`, `premium-suite-default-test`.

- **`protected-seam-for-untestable-global-helper` (weight 2)** — *Applied in its counter-clause (reuse-not-rebuild).* Self-report: reused the existing `callView()` seam and did not author a second; `isAllowedPath()` needed no seam at all because it is a pure static predicate. **Code confirms**: no new `protected` seam appears in the diff; the walker-layer test (`test_render_emits_error_div_for_traversal_template_path_with_allowed_prefix`) uses `RealRenderSectionRenderService` with the **default** `sage` mode (renderMode NOT overridden), proving the traversal is rejected at the gate before `callView()`/`view()` is reached — no Blade environment exercised. Lesson was effective as a guard against redundant-seam creation.
- **`premium-suite-default-test` (weight 2)** — *Applied.* Self-report: ran `make test` verbatim; both suites ran unconditionally and were green. **Evidence confirms**: evaluator's `make test` shows both free (661/3287) and premium (313/1647) suites; this review independently ran the changed files inside `sek_premium_php_cli`. No baseline-red pass-through, no single-suite gate.

Both prescribed lessons are genuinely reflected in the code, not merely claimed. No non-prescribed lesson was violated. The generator additionally referenced `fixture-isolation-for-round-trip-tests` (weight 5) and `handoff-runtime-read` (weight 5) in its narrative; the new `ConfigFileManagerTest` cases use the existing `sys_get_temp_dir()`-rooted `setUp`/`tearDown` fixture (no committed fixture mutated), consistent with the former.

### Suggested Actions

- **No new lessons recommended.** The phase produced no novel, reusable pattern not already captured. The two hardenings are textbook applications of existing discipline (shared-gate confinement, single-security-boundary whitelist).
- **No weight adjustments.** `protected-seam-for-untestable-global-helper` remains repo/bootstrap-specific at weight 2; this task exercised its *counter-clause* (do-not-rebuild) rather than the seam-creation pattern, which is corroborating but not the "second PHP-service test task reaches for the same seam" promotion trigger the lesson names. Leave at 2. `premium-suite-default-test` continues to earn its keep; no change.
- No summary rewrites, deprecations, or merges indicated.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

`rsh-4-1` has a `task-creation-result.md` handoff.

- **Prompt effectiveness**: High. The task-creation reasoning intended a shared-`isAllowedPath` fix covering both Sage callers plus a single-boundary extension whitelist; the generator produced exactly that, in one pass, with no deviation and no iteration. The generator's approach section matches the task author's recommended approach verbatim (harden the shared gate, no second seam).
- **Prompt issues**: None traceable to prompt ambiguity. The only friction (Edit-before-Read) is harness ergonomics. The prompt's decision to *recommend but not mandate* the `isAllowedPath` approach (and permit an additive `callView` guard) was handled correctly — the generator chose the recommended path and justified declining the optional guard.
- **Template catalogue usage**: Base `standard-pipeline.yaml` (generator → evaluator → documentation) fit cleanly. Generator `general.md` adapted to Mode-B (empty `context[]` + annotated runtime-read list); the structural-marker relocation worked (generator found every target by method signature). Evaluator `prompt.md` correctly stripped `type-check`/`lint`/`build`/`browser` (A5 + no UI flow) and retained `php-test`.
- **Validations accuracy**: The `[php-test]` validation was correct and complete — both deliverables are fully unit-testable server-side PHP, and the evaluator caught the right surface (traversal rejection + extension whitelist + classic non-regression) via `--testdox` name discovery. Not too strict, not too loose. Omitting `browser` was correct (Phase 6 owns the end-to-end role matrix).

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| rsh-4-1 | `templates/base/standard-pipeline.yaml` | 5 (Mode-B generator adaptation; embedded plan-vs-reality reality-check section; `protected-seam` reuse-not-rebuild framing; evaluator stripped to `php-test`-only with tuned qualitative review; documentation `standard.md`, empty diagrams, A6 surfaced as handoff output) | None structural — all three handoffs matched their template shapes; every prescribed evaluator check ran. |

### Pattern Observations

- **Customisation candidates**: None. This is a single-task phase; the customisations are task-specific (marker-based edit sites, one AVL row) and do not recur across 2+ tasks.
- **Context removal candidates**: None. Mode-B used an empty `context[]` deliberately (runtime-read list instead), so no unused static context files to prune.
- **Optional step candidates**: None skipped — generator, evaluator, and documentation all ran.
- **Handoff format candidates**: None. All handoffs parsed cleanly downstream; the generator-result's "A6 note (reachability)" section fed the documentation step's AVL flip without friction.

### Specific Recommendations

No template-catalogue changes recommended. The `standard-pipeline` + Mode-B `general.md` + tuned `evaluator/prompt.md` combination produced a near-clean, one-pass result for a well-specified mechanical hardening task. The embedded plan-vs-reality reality-check is a good instance of the `handoff-runtime-read` discipline applied to plan drift (rather than predecessor drift) — but it is already covered by existing guidance and does not need to be promoted into a new template surface on the strength of one task.

---

## Phase 4-Specific Analyses

### File-Path Hardening Coverage Matrix

One row per hardened surface, making Phase 4's central claim — file paths derived from request input are uniformly confined — auditable at a glance.

| Surface | Mechanism | Rejection contract | Pinning test | Verdict |
|---|---|---|---|---|
| Sage `view()` gate — caller 1: `SectionRenderService::renderSectionInstance()` (REST `render-content` walker, `SectionRenderService.php:168`) | `containsDangerousToken` delegation inside shared `isAllowedPath()` | `false` → walker emits "Disallowed template path" error div before `callView()`/`view()` | `SectionRenderServiceTest::test_render_emits_error_div_for_traversal_template_path_with_allowed_prefix` (default `sage` mode, real gate) + predicate-level `SectionRendererTest::test_isAllowedPath_rejects_traversal_token_within_allowed_prefix` | PASS |
| Sage `view()` gate — caller 2: `PreviewController::renderFragments()` (fragments preview, `PreviewController.php:479`) | Same shared `isAllowedPath()` (single seam) | `false` before `renderFragmentView()`→`callView()`→`view()` | Covered by the same hardened predicate; `test_isAllowedPath_rejects_traversal_token_within_allowed_prefix` / `_rejects_leading_slash_absolute` / `_rejects_null_byte_injection` pin the gate both callers share | PASS |
| Classic-branch `resolveTemplateFile` (non-regression) | Already-hardened (`isAllowedPath` step-1 + `containsDangerousToken` + `realpath` + `.php` whitelist); untouched by this task | `null` for traversal, resolved path for clean | All 10 `SectionRendererTest::test_resolveTemplateFile_*` pass unchanged (happy blocks/sections, disallowed prefix, parent traversal, leading-slash, null-byte, non-php target, nonexistent, directory, symlink escape) | PASS (no regression) |
| `ConfigFileManager::writeFile` extension whitelist | `strtolower(pathinfo(...))` check in `validatePath()` (single boundary) | `\InvalidArgumentException` for non-`.yaml`/`.yml`/no-ext; accepts `.yaml`/`.yml`/`.YAML` | `ConfigFileManagerTest::test_writeFile_rejects_php_extension` / `_rejects_txt_extension` / `_rejects_no_extension` + `_accepts_yaml_extension_and_actually_writes` / `_accepts_yml_extension_and_actually_writes` / `_accepts_uppercase_yaml_extension_case_insensitively` (real on-disk write) | PASS |
| `ConfigFileManager::duplicateFile` extension whitelist | Same `validatePath()` on source path; derived new path inherits validated source extension | `\InvalidArgumentException` on non-YAML source | `ConfigFileManagerTest::test_duplicateFile_rejects_non_yaml_source_extension` | PASS |
| `ConfigFileManager::renameFile` extension whitelist | Same `validatePath()` on both old and new paths | `\InvalidArgumentException` on non-YAML target (original file left untouched) | `ConfigFileManagerTest::test_renameFile_rejects_non_yaml_target_extension` | PASS |
| (Coverage extension) `ConfigFileManager::readFile` / `deleteFile` | Same `validatePath()` boundary | `\InvalidArgumentException` on non-YAML | `test_readFile_rejects_non_yaml_extension`, `test_deleteFile_rejects_non_yaml_extension` | PASS |

Every hardened surface has a pinning test; no single-caller render fix, no classic-branch regression, no over-tight whitelist. The only observation recorded here (and as L1 in Section 1) is the null-byte-handling divergence between `validatePath()` and `containsDangerousToken()` — a non-reachable defense-in-depth consistency nit, not a coverage gap.

### Coordination-Note Disposition

The mandatory open-note sweep (`rg -n 'COORDINATION-NOTE (open)'` over the spec's `progress/` and `tasks/`) surfaced exactly one open note: the **L3 forward pointer in `session-008.md`** — "`sek_migrations_sweep_chunk_size` filter has no operator-facing docs home yet", recorded by rsh-3-review as a `COORDINATION-NOTE (open)` in `project-plan.md`'s rsh-5-1 readme bullet. Disposition **(c) re-carry explicitly**: the surface that must change (Phase 5's operator-facing readme/DoS docs, task `rsh-5-1`) belongs to a not-yet-run phase and its task folder does not yet exist, so a forward pointer remains the correct disposition. It is not a Phase 4 finding and its `(open)` token is correctly left in place for the Phase 5 review's sweep. No Phase 4 work bears on it.

---

## Recommendation: APPROVE

Phase 4 is a clean, correct, tightly-scoped implementation that fully meets its acceptance criteria:

- The render fix lands on the **shared** `isAllowedPath()` gate, covering **both** Sage callers (`renderSectionInstance` and `renderFragments`) with a single edit — no single-caller gap, no redundant second seam.
- Traversal rejection is real and pinned: `..`, leading-slash absolute, and null-byte all return `false` on the pure predicate, each asserted directly, with clean-path and disallowed-prefix non-regression pins.
- The classic branch is untouched and unregressed (all 10 `ResolveTemplateFile*` tests green).
- The `.yaml`/`.yml` whitelist sits at the single `validatePath()` boundary (all five funnel points covered), is case-insensitive, rejects no-extension paths, and is proven not over-tight via real-write accept tests; no legitimate caller passes a non-YAML path.
- Assumption **A6** (the only AVL row this phase owns) was flipped to `Confirmed` with substantive, request-controlled-reachability evidence.
- Scope discipline holds: free-plugin only, zero `.ts`/`.tsx`, zero pro-plugin, zero `permission_callback` edits.
- `make test` ran both suites green; this review independently reproduced named-test discovery for all three changed test files.

There are no Critical, High, or Medium findings. The sole Low (L1) is a non-reachable defense-in-depth consistency nit (null-byte parity between the two sibling path-validators) that can be safely deferred to Phase 6's full-surface sweep or addressed opportunistically. No review-fix is required to close the phase.

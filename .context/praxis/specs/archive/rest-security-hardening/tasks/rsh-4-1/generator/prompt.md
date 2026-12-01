# Generator — rsh-4-1: File-path hardening (Blade `view()` traversal parity + `.yaml`/`.yml` config-write whitelist)

You are a generator implementing two small, independent server-side PHP path-safety hardenings on the free plugin, plus their PHPUnit pins. This is Phase 4 ("File-path hardening") of the `rest-security-hardening` spec: file paths derived from request input must be confined uniformly across both render branches, and config-file writes must be extension-whitelisted. This is a low-blast-radius parity task — you are porting an existing discipline to a branch that lacks it and adding one whitelist, not restructuring anything.

Working directory: `/data/projects/wp-component-editor/`. All file operations are rooted here.

## What you deliver

1. A traversal-token screen on the **Sage (Blade) render branch**, closing the gap where a `..`/leading-slash/null-byte `templatePath` reaches `view()`.
2. A case-insensitive `.yaml`/`.yml` **extension whitelist** on `ConfigFileManager` path validation, so config writes/renames reject non-YAML extensions.
3. PHPUnit tests pinning both, in the free suite.

Files you will touch:
- `site/web/app/plugins/section-editor-kit/includes/SectionRenderer.php` — the shared allowed-path gate (deliverable 1).
- `site/web/app/plugins/section-editor-kit/includes/ConfigFileManager.php` — `validatePath` (deliverable 2).
- `site/web/app/plugins/section-editor-kit/tests/SectionRendererTest.php` and/or `SectionRenderServiceTest.php` — tests for deliverable 1.
- `site/web/app/plugins/section-editor-kit/tests/ConfigFileManagerTest.php` — tests for deliverable 2.

Everything is in the **free** plugin. Do not touch the pro plugin, any `permission_callback`, or any React/TypeScript (A5 — the hardening is server-only).

## Reality check — read this before you plan your edit (the plan is partly stale)

`project-plan.md` for this spec was written on 2026-09-24. It already points in the right direction — it names `isAllowedPath` as the shared gate reached by both Sage callers, and it says of the `view()` seam "the existing `callView` may already be that seam — verify and reuse rather than adding a second." But it still frames the render fix as an open choice ("strengthen `isAllowedPath` OR apply `containsDangerousToken` at the Sage branch") and predates confirmation of the current code state. **Read the current files first and work with what is actually there.** The concrete situation you will find:

- **The classic (non-Blade) render branch is ALREADY fully hardened.** `SectionRenderService::callView()` routes classic mode through `includeClassicTemplate()` → `SectionRenderer::resolveTemplateFile()`, which already applies `containsDangerousToken()` (rejects `..`, leading `/`/`\`, null byte) plus `realpath()` confinement and a `.php` extension whitelist. **Do not touch the classic branch, `resolveTemplateFile`, or `includeClassicTemplate` — they are the reference you are porting FROM, and regressing them is out of scope.**
- **The `callView()` protected seam ALREADY exists** and is already overridden in tests (`ViewDataCapturingSectionRenderService` in `SectionRenderServiceTest.php` overrides `callView()` to capture view-data). Per lesson `protected-seam-for-untestable-global-helper` (weight 2), its counter-clause governs here: **reuse the existing seam, do NOT add a second one.** You do not need to build any new testability seam for this task.
- **The real remaining gap is the Sage branch.** `view($templatePath, $viewData)->render()` (in `SectionRenderService::callView()`, the `renderMode() !== 'classic'` path, ~line 230) receives `$templatePath` gated only by `SectionRenderer::isAllowedPath()`, which is **prefix-only**: it returns true whenever `$templatePath` starts with `blocks.` or `sections.`. That means `isAllowedPath('blocks.../../../wp-config')` returns **true** today — a traversal token that begins with an allowed prefix passes the Sage gate. `isAllowedPath()` is the **shared gate** for both Sage callers: `SectionRenderService::renderSectionInstance()` (~line 168, the REST `render-content` walker) and `PreviewController::renderFragments()` (~line 479, the fragments path).

## Step 1 — Read these files at runtime (relocate by structural marker, not by the advisory line numbers)

- `site/web/app/plugins/section-editor-kit/includes/SectionRenderer.php` — locate:
  - `public static function isAllowedPath(string $templatePath): bool` (~line 43) — currently loops `ALLOWED_PREFIXES` and returns true on the first `str_starts_with` match. This is the seam you harden.
  - `private static function containsDangerousToken(string $path): bool` (~line 161) — screens `..`, leading `/`, leading `\`, and null byte. It is `private static` in the **same class** as `isAllowedPath`, so `isAllowedPath` can call it directly with no visibility change.
  - `resolveTemplateFile()` (~lines 98–153) — the classic-branch reference. Note it calls `isAllowedPath()` as its step 1 AND `containsDangerousToken()` independently. Confirm your `isAllowedPath` change does not break this call chain (it must not — hardening `isAllowedPath` only makes step 1 stricter, and `resolveTemplateFile` already rejects the same tokens at its own step 2, so classic behaviour is unchanged).
- `site/web/app/plugins/section-editor-kit/includes/SectionRenderService.php` — read `renderSectionInstance()` (~line 162) to confirm it gates on `isAllowedPath()` before `callView()`, and `callView()` (~line 224) to confirm the Sage branch is `view(...)->render()`. Read them to understand the call flow; you are NOT editing this file for deliverable 1 (hardening the shared `isAllowedPath` seam covers both Sage callers).
- `site/web/app/plugins/section-editor-kit/includes/PreviewController.php` — confirm `renderFragments()` (~line 479) also gates on `isAllowedPath()`. This is why hardening the shared seam is the right layer: it closes both Sage callers at once.
- `site/web/app/plugins/section-editor-kit/includes/ConfigFileManager.php` — locate `private function validatePath(string $path, string $scopeDir): string` (~line 314). It already rejects absolute paths and `..` segments and confines to the scope dir. It has **no extension check**. It is called by `readFile`, `writeFile`, `deleteFile`, `duplicateFile`, `renameFile` — all of which handle only `.yaml`/`.yml` config files. For the case-insensitive extension idiom, note two existing references: `listSections()` (~line 85; its lowercasing line is near ~line 100) lowercases `$file->getExtension()` on an `SplFileInfo`, and `resolveTemplateFile()` (~line 148) uses `strtolower(pathinfo($resolvedCandidate, PATHINFO_EXTENSION))` on a string path — the latter is the shape you want, since `validatePath` holds a string path, not an `SplFileInfo`.
- Tests: read `SectionRendererTest.php` (the `resolveTemplateFile()` traversal tests at ~lines 434–452 are the exact rejection idiom to mirror — `blocks.../../../wp-config`, `/etc/passwd`, `blocks.hero\0.txt`) and `ConfigFileManagerTest.php` (the `setUp()` temp-theme-dir fixture + `validatePath`-exercising tests) to match namespace (`SEK\Tests`), `extends \WP_UnitTestCase`, and `parent::` setUp/tearDown conventions.

## Step 2 — Implement the two hardenings

### Deliverable 1 — Sage-branch traversal parity via the shared `isAllowedPath` gate

Harden `SectionRenderer::isAllowedPath()` so that, in addition to the allowed-prefix check, it returns `false` when the path contains a dangerous token. Call the existing `self::containsDangerousToken($templatePath)` (same class, private static — reachable directly). The contract: a path must both start with an allowed prefix AND contain no dangerous token to be allowed. Order the checks so a dangerous token is rejected regardless of prefix (e.g. reject if `containsDangerousToken` is true, then apply the prefix loop) — the net result is the same, but be explicit that `blocks.../../../wp-config` now returns `false`.

This is the recommended single-seam fix: it closes both Sage callers (`renderSectionInstance` and `renderFragments`) through the one gate they share, and it leaves the classic branch unaffected (`resolveTemplateFile` still gets a correct `false` from step 1 for a traversal path, exactly as its own step-2 `containsDangerousToken` check would). Add a one-line comment on the new check noting it is the Sage-branch traversal parity for the classic branch's `resolveTemplateFile` discipline.

You MAY additionally add a defense-in-depth `containsDangerousToken` guard directly at the `view()` call in `SectionRenderService::callView()` if you judge it worthwhile — but if you do, state the rationale in the handoff (why belt-and-suspenders beyond the hardened shared gate), and keep it purely additive (do not remove or weaken the `isAllowedPath` hardening, which is the primary fix). Do not invent a new protected seam — `callView` already is one.

### Deliverable 2 — `.yaml`/`.yml` extension whitelist in `ConfigFileManager::validatePath`

Add a case-insensitive extension whitelist to `validatePath` so a path whose extension is not `yaml` or `yml` is rejected with an `\InvalidArgumentException` (matching the existing rejection style in that method — it already throws `\InvalidArgumentException` for absolute paths and `..` segments). Derive the extension with `strtolower(pathinfo($path, PATHINFO_EXTENSION))` — the case-insensitive string-path form used at `resolveTemplateFile()` (~line 148); `listSections()` applies the same case-insensitive intent but via `getExtension()` on an `SplFileInfo`, which is not the right tool here because `validatePath` holds a string path. Place the check inside `validatePath` (not at each individual write op) so the single security boundary covers `writeFile`, `duplicateFile`, and `renameFile` — the plan's named targets — as well as `readFile`/`deleteFile`, which also only ever handle YAML. Before finalising, **confirm no caller legitimately passes a non-YAML path through `validatePath`** (grep the callers; there is none today) and record that confirmation in the handoff. Decide and state where in the method the check sits relative to the `..`/absolute checks (early rejection is fine); an empty extension (no dot) must be rejected too.

## Step 3 — Tests (pin both hardenings)

Add tests to the free suite. Match the existing idiom (namespace `SEK\Tests`, `extends \WP_UnitTestCase`, `parent::` in setUp/tearDown, `self::factory()` where posts are needed).

Deliverable 1 — Sage-gate traversal rejection. `isAllowedPath` is a **pure static predicate**, so assert it directly — no `view()`, no Sage environment needed:
- `isAllowedPath('blocks.../../../wp-config')` → `false` (the exact gap this task closes; today it returns true).
- A leading-slash absolute (`/etc/passwd`) → `false`.
- A null-byte path (`"blocks.hero\0.txt"`) → `false`.
- A clean allowed path (`'blocks.hero'`, `'sections.faq'`) → still `true` (non-regression — the happy path must survive).
- A disallowed-prefix path (`'partials.secret'`) → still `false` (non-regression).

Optionally also assert at the walker layer that `SectionRenderService::renderSectionInstance()` returns the `sek-preview-error` "Disallowed template path" div for a traversal `templatePath` — this proves the gate rejects *before* `callView()`, so `view()` is never reached (reusing the existing test subclasses; no new seam). If you add this, use the existing `TestableSectionRenderService`/`ViewDataCapturingSectionRenderService` subclasses rather than authoring a new one.

Deliverable 2 — extension whitelist:
- `writeFile` (and `duplicateFile`/`renameFile`) with a `.php` target → throws `\InvalidArgumentException`.
- A `.txt` target → throws.
- A `.yaml` and a `.yml` target → accepted (no throw); assert the write/rename actually happens for the happy path so the whitelist is not over-tight.
- A no-extension path → rejected.

Use the temp-theme-dir fixture pattern already in `ConfigFileManagerTest::setUp()` (write fixtures under `sys_get_temp_dir()`, torn down in `tearDown()`) — do NOT reach a target by mutating a committed shipped fixture (lesson `fixture-isolation-for-round-trip-tests`).

## Step 4 — Validate

- **Docker preflight before `make test`** (`php-test` gate): confirm the stacks are up with `make ps`; if down, `make up SITE=free && make up SITE=premium`, then `make isAccessible`. If `make up` is denied by the sandbox, fall back to `make ps` / `make isAccessible` as a liveness signal and note it. If you brought the stacks up, `make down` afterward.
- Run `make test` (the `php-test` command from `.context/praxis/config/commands.json` — do not hardcode). This runs **both** free and premium PHPUnit suites unconditionally (`WP_TESTS_LOAD_SEK_PRO=1` in the Makefile — lesson `premium-suite-default-test`). Both suites must be green — no baseline-red pass-through (lesson `test-failures-never-out-of-scope`, weight 5): if any test fails, even one classified pre-existing, fix it in scope or escalate as a blocker.
- Confirm your named tests actually ran — use `--testdox` against the changed test file(s) to prove discovery, not just an aggregate `OK`.
- PHP changes need **no bundle rebuild** — PHP-FPM reads source at request time. Confirm with `git diff --name-only` that zero `.ts`/`.tsx` files are in your diff (A5).

## Boundaries — what you do and do not do

- You DO: harden `isAllowedPath`, add the `validatePath` extension whitelist, and pin both with tests in the free suite.
- You do NOT: touch the classic branch (`resolveTemplateFile`, `includeClassicTemplate`) or restructure `callView`'s dispatch; add a new protected seam (`callView` already is one); change any `permission_callback` (Phase 1's surface); touch the pro plugin; touch React/TypeScript (A5); run `git commit` (the orchestrator owns commits).

## Output

Return the generator-result handoff per `.context/praxis/templates/handoff/generator-result.md`. Include:

- **What was implemented** and the **Files changed** list (absolute paths).
- Which render-path approach you took (shared `isAllowedPath` hardening only, or + belt-and-suspenders at `callView`), and why.
- Confirmation the **classic branch is unregressed** (`resolveTemplateFile` still returns the correct result for both a clean path and a traversal path).
- The confirmation that **no caller passes a non-YAML path through `validatePath`** (so the whitelist rejects nothing legitimate).
- The **test contract**: which test pins each deliverable, and confirmation of `--testdox` discovery.
- A note on **A6** (whether, from what you saw, the Sage `view()` traversal was actually reachable or the fix is pure defense-in-depth) — the review and documentation steps consume this.
- **Deviations** (state "None." if you followed the task exactly; note that the plan-vs-reality drift described in the Reality-check section is expected and is NOT a deviation you introduced — but do record if you found the live code differs further from what this prompt describes).

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.

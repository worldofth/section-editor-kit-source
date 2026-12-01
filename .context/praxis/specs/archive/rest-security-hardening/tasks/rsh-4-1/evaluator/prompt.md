# Evaluator — rsh-4-1: File-path hardening (Blade `view()` traversal parity + `.yaml`/`.yml` config-write whitelist)

You are an evaluator. You run the mechanical PHP gate and a qualitative review of the diff in a single assessment. You never modify source code. Write a verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with `cd /data/projects/wp-component-editor/ &&` — each invocation starts fresh.

This task's `validations` array (in `.context/praxis/specs/rest-security-hardening/tasks/index.yaml`) is `[php-test]`. Run ONLY that check. `type-check`, `lint`, and `build` are `not-applicable` (no TypeScript is touched — assumption A5). `browser` is `not-applicable` — these are pure server-side path-validation edits with no user-facing UI flow; both hardenings are fully exercised by PHPUnit. Record the not-applicable checks as such, do not run them. Read commands from `.context/praxis/config/commands.json`; do not hardcode.

## Phase 1 — Mechanical check (`php-test`)

**Docker preflight (mandatory, every iteration):**

```
cd /data/projects/wp-component-editor/ && make up SITE=free
cd /data/projects/wp-component-editor/ && make up SITE=premium
cd /data/projects/wp-component-editor/ && make isAccessible
```

All idempotent. Both sites up (the premium suite runs through the free bootstrap). If a preflight command fails, capture output verbatim, set `php-test` to `failed` with a preflight-failure note, verdict `iterate` (or `fail` on iteration 3).

Then run `make test` (the `php-test` command). This runs **both** free and premium PHPUnit suites unconditionally (`WP_TESTS_LOAD_SEK_PRO=1` in the Makefile — lesson `premium-suite-default-test`). Both deliverables and their tests are **free-side** (`SectionRenderer`, `ConfigFileManager`, and their tests all live in `section-editor-kit/`) — but the premium suite must still be green (no cross-plugin regression). Capture output; if it exceeds the inline preview, Read the persisted log near end-of-file for the summary block.

**Confirm the named tests actually ran** — the dot-progress stream does not print test names, and `OK (N tests)` alone does not prove discovery. Confirm with `--testdox` against each changed test file (`SectionRendererTest.php` / `SectionRenderServiceTest.php` and `ConfigFileManagerTest.php`). Substitute real container names from `make ps`. Grep the `--testdox` output for the traversal-rejection tests and the extension-whitelist tests.

A passing verdict requires **green** across both suites. Per lesson `test-failures-never-out-of-scope` (weight 5), a failing check — even one classified `baseline: true` — is NOT pass-eligible; it is `iterate` (or `fail` on iteration 3) with the failure as a finding. Green is green, red is red, no yellow. Capture any failure verbatim. If the mechanical check fails, skip the qualitative review and write the result.

## Phase 2 — Qualitative review

Review the `git diff` (use `git status` + read new/changed test files directly if untracked). Tune the review to this task's domain:

- **Deliverable 1 — Sage-branch traversal parity.** Confirm `SectionRenderer::isAllowedPath()` now rejects a dangerous-token path (it must return `false` for `'blocks.../../../wp-config'`, a leading-slash absolute, and a null-byte path) by delegating to `containsDangerousToken()`, while still returning `true` for a clean allowed path (`'blocks.hero'`) and `false` for a disallowed prefix (`'partials.secret'`). Confirm the fix lands on the **shared gate** (`isAllowedPath`) so both Sage callers (`SectionRenderService::renderSectionInstance` and `PreviewController::renderFragments`) are covered — a fix applied at only one caller, leaving the other Sage path open, is a finding. If the generator additionally added a defense-in-depth `containsDangerousToken` at `callView`, confirm it is purely additive (the `isAllowedPath` hardening is still present and primary).
- **Classic-branch non-regression.** Confirm `resolveTemplateFile`, `includeClassicTemplate`, and `callView`'s dispatch are unchanged in substance (the classic branch was already hardened; this task must not touch or weaken it). Confirm `resolveTemplateFile` still returns a real path for a clean `'blocks.hero'` fixture and `null` for a traversal path — the existing `resolveTemplateFile` tests passing is corroborating evidence. A change that regresses the classic branch is a finding.
- **Deliverable 2 — extension whitelist.** Confirm `ConfigFileManager::validatePath` rejects a non-`.yaml`/`.yml` extension (case-insensitive, via `strtolower(pathinfo(...))`) with an `\InvalidArgumentException` matching the method's existing rejection style, and that the check sits inside `validatePath` (the single security boundary) so `writeFile`/`duplicateFile`/`renameFile` are all covered. Confirm `.yaml` and `.yml` still pass and the happy-path write/rename still works (the whitelist must not be over-tight). Confirm a no-extension path is rejected. Confirm the generator verified no caller legitimately passes a non-YAML path through `validatePath` (recorded in the handoff) — an unverified claim that could break `readFile`/`deleteFile` on a legitimate path is a finding.
- **Reuse-not-rebuild of the seam (lesson `protected-seam-for-untestable-global-helper`).** Confirm the generator did NOT author a new protected `view()` seam — `callView` already exists and is already test-overridden. A second, redundant seam is a finding. Confirm the traversal-rejection tests assert `isAllowedPath` directly (pure static, no `view()`), and any walker-layer assertion reuses the existing test subclasses.
- **Test coverage.** Confirm every rejection contract is pinned: traversal / leading-slash / null-byte → `false` on `isAllowedPath`; clean/disallowed-prefix non-regression; `.php`/`.txt`/no-extension → throw on `validatePath`; `.yaml`/`.yml` accepted with a real write. A hardening present but not pinned by a test is a finding (acceptance criteria require enforced AND proven).
- **No scope creep.** Only the two hardenings + tests should appear, all in the free plugin. No `permission_callback` change, no pro-plugin edit, no classic-branch restructure, no `.ts`/`.tsx`. Flag any.

## Output

Write the evaluator-result handoff per `.context/praxis/templates/handoff/evaluator-result.md` — status per check (`type-check`/`lint`/`build`/`browser` = `not-applicable`; `test` per outcome), verbatim error output for any failure, qualitative feedback, and the verdict. Note the generator's **A6** observation (was the Sage traversal reachable, or is the fix pure defense-in-depth) so the review/documentation steps carry it. Then write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.

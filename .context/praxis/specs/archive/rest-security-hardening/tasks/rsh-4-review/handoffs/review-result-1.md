# Review Result — rsh-4-review: Phase 4 (File-path hardening)

## Outcome

**Recommendation: APPROVE.** No Critical / High / Medium findings; one deferrable Low. No review-fix required to close the phase.

Full report written to: `.context/praxis/specs/rest-security-hardening/reviews/phase-4-review.md` (fresh review — no prior phase-4-review.md existed).

## What was reviewed

Phase 4 = one implementation task `rsh-4-1`, landed in a single commit `f5a242f8`. Two independent free-plugin path-safety hardenings:

1. **Sage-branch traversal parity** — `containsDangerousToken` check added as the first statement of the shared `SectionRenderer::isAllowedPath()`, before the prefix loop.
2. **`.yaml`/`.yml` extension whitelist** — case-insensitive `strtolower(pathinfo(...))` check added as the first statement of `ConfigFileManager::validatePath()`.

## Key verifications (independently confirmed, not trusted from handoffs)

- **Shared-gate fix covers BOTH Sage callers.** Confirmed `SectionRenderService::renderSectionInstance()` (`SectionRenderService.php:168`) and `PreviewController::renderFragments()` (`PreviewController.php:479`) both gate on the hardened `isAllowedPath()`. Single seam, both callers closed. No redundant `callView()` guard was added (reuse-not-rebuild honoured).
- **Traversal rejection real and pinned.** `containsDangerousToken` rejects `..`, leading `/`, leading `\`, and `\0`. Ran `SectionRendererTest` in `sek_premium_php_cli` via `--testdox`: 51 tests / 59 assertions, all 10 `IsAllowedPath*` + all 10 `ResolveTemplateFile*` visible by name, OK.
- **Classic branch not regressed.** `resolveTemplateFile`/`includeClassicTemplate`/`callView` untouched; all 10 `ResolveTemplateFile*` tests pass unchanged.
- **Whitelist at single boundary, not over-tight.** All five funnel points (`readFile`/`writeFile`/`deleteFile`/`duplicateFile`/`renameFile`) covered; `duplicateFile` derived path inherits validated source extension. Ran `ConfigFileManagerTest`: 47/87, all 10 extension tests by name (rejects `.php`/`.txt`/no-ext; accepts `.yaml`/`.yml`/`.YAML` with real on-disk write), OK. Walker-layer traversal test: 1/2, OK.
- **A6 flipped to Confirmed** in `spec.md` with substantive request-controlled-reachability evidence (only AVL row Phase 4 owns).
- **Scope clean.** Exactly 2 free-plugin source files + 3 free-plugin test files. Zero `.ts`/`.tsx`, zero pro-plugin, zero `permission_callback`. (The only `permission_callback` grep hit is inside an evaluator handoff `.md`, not source.)
- **Lessons validated.** `protected-seam-for-untestable-global-helper` (counter-clause: reused existing seam) and `premium-suite-default-test` (both suites green) both genuinely reflected in code, not just claimed.

## Findings

- **C/H/M**: none.
- **L1**: `ConfigFileManager::validatePath()` has no explicit null-byte rejection whereas its sibling `SectionRenderer::containsDangerousToken()` does — a defense-in-depth consistency nit. Not currently reachable (`sanitize_text_field` upstream strips control octets; discovery-sourced paths only surface real files; `realpath` confinement backstops). Pre-existing `validatePath()` shape, not introduced by this diff. Safe to defer to Phase 6's full-surface sweep.

## Coordination-note sweep

One open note found: L3 forward pointer in `session-008.md` (`sek_migrations_sweep_chunk_size` filter docs home) → disposition **(c) re-carry explicitly**. The target surface belongs to Phase 5 (`rsh-5-1`, folder not yet created), so the forward pointer is correct; `(open)` token left in place for the Phase 5 review sweep. Not a Phase 4 finding.

## Validation summary

- Tests: PASS. Independently re-ran the 3 changed test files in `sek_premium_php_cli` via `--testdox`. Evaluator's full `make test`: free 661/3287 (1 pre-existing skip), premium 313/1647, both green.
- Type-check / lint / build: N/A (A5 — no TS; no build surface).

## Next step

Phase 4 review passes. The orchestrator should mark `rsh-4-review` passed and record the session per the standard review-fix flow. No code changes needed. Next eligible work is Phase 5 (`rsh-5-1`), which should also pick up the still-open L3 coordination note.

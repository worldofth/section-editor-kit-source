# Review-Fix Result — skt-3-review (Phase 3: Theme-agnostic live preview)

**Path:** Inline (2 findings, 3 files, no architectural change, no production logic touched).
**Scope executed:** exactly the human-decision recording — fix BOTH code findings (M1 + L1); Decisions 2 (Lessons) and 3 (Templates) were "None" (no-ops).

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| M1 — `resolveTemplateFile` realpath-under-base escape vector untested; session-010 over-claims the test exists | Medium | Fixed | Added escape-rejection test; corrected session-010 A2 audit wording |
| L1 — spec.md AVL rows A1/A2 under-record the Phase-3 partial advancement | Low | Fixed | Annotated A1/A2 Validation Method/Outcome cells; kept `Current Status: Pending` |

### M1 (test + doc)
- **`site/web/app/plugins/section-editor-kit/tests/SectionRendererTest.php`** — added `test_resolveTemplateFile_rejects_symlink_escaping_theme_base`. It plants an in-theme symlink `{themeDir}/blocks/hero.php` whose `realpath()` escapes into a real `.php` file in a `{themeDir}-evil` sibling dir OUTSIDE the base, and asserts `resolveTemplateFile('blocks.hero')` returns `null`. The design forces the rejection onto **step 3**'s `str_starts_with($resolved, $base . DIRECTORY_SEPARATOR)` boundary: the `..` test short-circuits at step 2; the escape target is a valid `.php` file so steps 4/5 would both pass; the sibling shares the base's textual prefix so only the `. DIRECTORY_SEPARATOR` refinement rejects it. Added a `resolveTemplateFileSiblingDir` fixture field cleaned unconditionally in `tearDownResolveTemplateFileFixture()`, plus a fixture-guard assertion proving the symlink resolves outside the base.
  - **Mutation-verified:** temporarily dropping `. DIRECTORY_SEPARATOR` from the production check turned the new test red (`Failed asserting that '.../-evil/hero.php' is null`); production line reverted immediately. This proves the test genuinely exercises the escape branch, not step 4/5.
- **`progress/session-010.md`** — corrected the `## Assumption Validation Log Audit` A2 bullet: replaced the over-claim ("tested both for containment ... and escape rejection (sibling traversal)") with an honest note that skt-3-1 shipped no escape-branch test and that this review-fix added it.

### L1 (doc)
- **`.context/praxis/specs/starterkit-themes/spec.md`** — filled the A1 and A2 AVL `Validated When` / `Validation Method` / `Outcome` cells with the Phase-3 partial advancement (primitives landed + unit-tested skt-3-1/3-2/3-3, incl. the new escape-vector test), keeping `Current Status: Pending` (live closure genuinely deferred to Phase 6).

## Production code
**Unchanged.** `git diff` on the plugin `includes/` tree is empty. No Sage-path re-verification required (test/doc-only, as the human-decision recorded). The phase review's green-at-HEAD production-code gate results remain valid.

## Validation
- `make test` — **both suites PASS**: free **514 tests / 1604 assertions / 1 skipped** (pre-existing skip; +1 vs the 513 baseline = the new escape test), premium **257 tests / 1342 assertions**. Both exit 0.
- Targeted `--testdox --filter resolveTemplateFile` — all 10 tests green, including **`✔ ResolveTemplateFile rejects symlink escaping theme base`** confirmed by name.
- Type-check / lint / build — N/A (no TS/JS/config/bundle surface touched).

## Lessons / Templates
None applied (both Decisions were "None"). Composition diagram reviewed — no changes needed (no template file added/renamed/removed/repurposed).

## Progress
Recorded `type: review-fix` session **013** (`progress/session-013.md`), registered in `progress/index.yaml` (total_sessions/last_session → 13).

## Re-review recommendation
**Recommend a short phase re-review.** Verify the escape-vector rejection test closes M1 (present, named, boundary-proving via mutation) and the session-010 + spec.md AVL corrections close L1, then flip Phase 3 to APPROVE. No production logic changed, so this is a verification pass, not a full re-audit. The orchestrator owns the commit.

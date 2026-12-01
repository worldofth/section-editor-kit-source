# Session 001: ipd-1-1 Doc-Link Substrate

Completed 2026-09-21. Status: passed.

## Implementation Summary

The generator implemented a reusable doc-link substrate for the SEK plugin pair: a base-URL constant (`SEK_DOCS_BASE_URL`), a URL-joining helper (`sek_docs_url()`) mirroring the shape of existing `sek_text()`, a static registry class (`\SEK\DocsLinks`) holding 14 path-string methods plus a field-type-anchor resolver, and a version-constant bump (`SEK_PRO_REQUIRES_SEK_VERSION` from 1.0.0 to 1.1.0) that makes the existing cross-plugin version gate the existence guard for the new helper.

All implementation was PHP-only: the React editor bundle and `dist/` remain untouched. The helper and registry are housed in the free plugin; premium consumes them via the existing version-gate pattern. Both PHPUnit suites (569 tests, 1805 assertions in free; 262 tests, 1349 assertions in premium) are green. No hardcoded docs URLs exist outside the `SEK_DOCS_BASE_URL` constant.

## Deviations from Plan

Two pre-approved deviations.

**Deviation 1 — `fieldTypeAnchor` anchor scheme verified at authoring time.** The prompt flagged the `#{type}` anchor scheme as provisional and asked the generator to verify it against the built catalogue or the `_generated/*.mdx` partials before finalising. The generator took the verification step: ran `cd docs-site && npm run build` (a real Astro/Starlight build), grepped the emitted `dist/reference/field-types-catalogue/index.html` for heading ids, and confirmed all 43 field types from `section.schema.json` produced exact-match `id="{type}"` on their `<h3>` elements. Spot checks: `id="map"`, `id="post-object"`, `id="auto-uuid"`, `id="date-range"`, `id="text"` — all match. The `DocsLinks::fieldTypeAnchor('map')` method correctly resolves to `reference/field-types-catalogue/#map`, a real, currently-built anchor (not a provisional placeholder pending the docs-voice rewrite). The doc comment on `fieldTypeAnchor()` cites the evidence and the build command so a future reader doesn't re-derive it. The `dist/` folder from the build was removed afterward (it is `.gitignore`'d, so git state was never touched). This is a stronger disposition than "keep the scheme, record as an open deviation" — the review trigger to re-verify post docs-voice-rewrite still applies since the rewrite could change the slug or the heading-generation pipeline, but as of this task there is no open provisional TODO to carry forward.

**Deviation 2 — `SEK_PRO_REQUIRES_SEK_VERSION` test placement in premium suite.** The prompt offered two options for the version constant's test placement: assert it where the premium suite runs, or guard with `defined()` in the free suite. The generator read `tests/bootstrap.php` and the Makefile `test` target and found that `make test` runs the free plugin's tests (with `WP_TESTS_LOAD_SEK_PRO` unset) and the premium plugin's tests separately (with `WP_TESTS_LOAD_SEK_PRO=1`). A file in the free plugin's `tests/` directory is never invoked during the premium pass, so a `defined()`-guarded assertion there would always skip rather than ever assert. The generator placed the test in the premium plugin's own `tests/` directory (`SEKPro\Tests\VersionGateTest`), which only runs during the premium-loaded pass, so the assertion always executes and always asserts a concrete value. Both suites passed (`make test`) on the first run. This is a verification-driven divergence from the outlined options, not a plan departure.

## Disposition Shifts

No patterns were challenged or reinforced beyond expected. The existing version-gate pattern is confirmed sufficient for the premium use case.

## Lessons Applied

- **`wp-cross-plugin-hook-contract`** — The `SEK_PRO_REQUIRES_SEK_VERSION` constant value was bumped in `section-editor-kit-pro.php`, but the duplicated `version_compare` predicate at priority 10 (autoload-safety) and priority 20 (user-visible deactivation) is byte-identical to before the edit, still carrying its "duplicate-by-design" comment block. No new premium guard code was written — the version bump alone is what makes the existing guard the existence check for `sek_docs_url()` (evidence: generator handoff, "the bumped version is what makes the existing guard the existence check").
  
- **`verify-framework-specifics-against-installed-source`** — Did not trust the prompt's frozen slug list or a summary of Starlight's docs. Read `astro.config.mjs` live and confirmed every slug byte-for-byte; for the `fieldTypeAnchor` anchor scheme specifically, ran a real `npm run build` in `docs-site` and grepped the emitted HTML to verify exact id-generation rather than reasoning from the MDX source alone (evidence: generator handoff, "every slug was re-verified against the live `docs-site/astro.config.mjs`").

- **`spec-assumption-verification`** — Verified the slug set and anchor scheme at authoring time AND the `DocsLinks.php` class docblock embeds a runtime re-verification instruction ("If that sidebar has since changed, the live file wins — re-verify before trusting a method's return value") so a future agent re-checks live source rather than trusting this handoff's snapshot (evidence: generator-result handoff, "re-verification instruction on DocsLinks.php").

- **`premium-suite-default-test`** — Ran `make test` unconditionally against both suites; confirmed both green (evidence: generator handoff, "both suites green, no `WP_TESTS_LOAD_SEK_PRO`-gated fatal").

- **`test-failures-never-out-of-scope`** — Not a corrective action (both suites were green on first run), but the discipline shaped the `VersionGateTest` placement decision: rejected a `defined()`-guard shape that would have made the assertion silently skip forever (evidence: generator handoff, "a permanently-skipped assertion is a green test that proves nothing — functionally the same failure mode this lesson guards against").

- **`agent-git-discipline`** — No `git commit` run. Working tree left with changes staged-unstaged for the orchestrator to commit (evidence: git status shows 4 modified files, 3 new files, no commits made by generator step).

## Assumption Validation Log Audit

Read `spec.md` and confirmed the Assumption Validation Log section present (lines 44–62, level-3 heading `### Assumption Validation Log`). Walked all five rows.

**A1 (Docs-site slugs provisional; DocsLinks registry absorbs renames).** Current Status: Pending. This task produces **partial grounding** for A1: the registry now exists and centralises every slug; every slug was verified against live `astro.config.mjs` (`DocsLinks.php` lines 8–22, 14 methods; all match). However, the premise of A1 ("provisional until the docs-voice rewrite lands") is moot: the docs-voice rewrite already landed (spec.md line 73: "the cross-spec dependency `docs-voice-remediation` is now closed"), so slugs are settled rather than provisional. The centralisation pattern is proven; the provisional-until-rewrite premise is not a risk. Record partial evidence and leave status at Pending: the registry achieves the core goal (one place to change all renames), the slugs are verified current, but the assumption's full lifecycle (provisional → resolved via rewrite) does not apply since the rewrite already completed. Validated When: Phase 1 (ipd-1-1) — partial. Validation Method: `DocsLinks` class created with 14 methods; every slug verified byte-for-byte against live `astro.config.mjs` (generator handoff, spec example). Outcome: `DocsLinks` registry centralises every docs target in one file (verified stable for 14 slugs as of 2026-09-21); docs-voice rewrite already completed, so provisional-until-rewrite premise does not apply. Stays Pending — centralization proven, not overclaimed to full lifecycle.

**A2 (Docs-voice rewrite reorganises voice, not page set; IA stays broadly stable).** Current Status: Pending. Out of scope for this phase: A2 is exercised only when the content phases (2–5) land help copy that depends on the post-rewrite page set. This task builds infrastructure, not content. No change.

**A3 (Help-tab prose describing behaviours/concepts won't drift badly as React UI evolves).** Current Status: Pending. Out of scope for this phase: A3 is exercised only when the content phases land prose. This task builds infrastructure, not content. No change.

**A4 (Premium needs no new guard; bumping `SEK_PRO_REQUIRES_SEK_VERSION` is sufficient).** Current Status: Pending. This task provides **partial evidence** for A4: the version bump was applied (ipd-1-1 handoff: "`SEK_PRO_REQUIRES_SEK_VERSION` bumped 1.0.0 → 1.1.0"), and the new helper is guarded by the existing priority-10/20 version gate (no additional guard code written). Tests confirmed the gate is present and both suites are green. However, the full validation of A4 ("sufficient for live plugin interaction") requires a manual reality-test: provisioning old free + new premium plugins and confirming the premium plugin self-deactivates with the existing notice. That is recorded in the spec's testing strategy as an `agent-browser` gate (spec.md line 127: "manually reality-tested: new premium against pre-helper free self-deactivates with the existing version-guard notice"). Record partial evidence and leave status at Pending: the version bump is confirmed, the gate is confirmed in place, but live self-deactivation is deferred to the browser verification gate. Validated When: Phase 1 (ipd-1-1) — partial. Validation Method: `SEK_PRO_REQUIRES_SEK_VERSION` constant value change confirmed (`section-editor-kit-pro.php` line 14); no new guard code added; both PHPUnit suites green (evaluator-result handoff, "free-plugin suite — 569 tests OK; premium-plugin suite — 262 tests OK"). Outcome: Version-gate pattern confirmed sufficient for infrastructure; live self-deactivation proof deferred to agent-browser verification (spec testing strategy, line 127). Stays Pending — infrastructure plumbing proven, live interaction truth-test deferred.

**A5 (MetaBox help tab acceptable editor discoverability under no-React boundary).** Current Status: Pending. Out of scope for this phase: A5 is exercised only when the content phases land the MetaBox help tab. This task builds infrastructure, not content. No change.

No assumption rows close this phase.

## Git State

```
$ git diff --stat
 .../in-plugin-docs/tasks/ipd-1-1/handoffs/index.yaml | 12 +++++++++++-
 .../section-editor-kit-pro.php                       |  6 +++---
 .../plugins/section-editor-kit/includes/helpers.php  | 20 ++++++++++++++++++++
 .../section-editor-kit/section-editor-kit.php        |  8 +++++++-
 4 files changed, 41 insertions(+), 5 deletions(-)
```

Plus 3 new test files (DocsLinksTest.php, VersionGateTest.php) and supporting handoff artefacts.

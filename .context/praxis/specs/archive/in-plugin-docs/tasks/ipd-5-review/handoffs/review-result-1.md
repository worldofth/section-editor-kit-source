# ipd-5-review — Review Result Handoff

**Phase**: 5 (Help & Resources hub) — final content phase of `in-plugin-docs`
**Task reviewed**: ipd-5-1
**Report**: `.context/praxis/specs/in-plugin-docs/reviews/phase-5-review.md`
**Type**: fresh review (no prior phase-5-review; not a re-review)
**Recommendation**: **APPROVE** (one Medium doc-only finding to route to review-fix; one Low no-action; two low-priority template recommendations)

---

## Decision-gate summary for the human review step

### Section 1 — Code Findings
- **C / H**: none.
- **M1** (`spec.md:52`): AVL row **A3 not updated with Phase 5 partial evidence.** The manifest's documentation customisation prescribed A1, A3, **and** A5 partial updates this phase; the documentation step updated only A1 (→ "Phase 5 — final") and A5 (→ "Phase 5 — partial") and skipped A3, though the hub produced A3-relevant evidence (new descriptive intro/heading/link-label prose describing concepts, not exact labels). The documentation process-reflection confirms only A1+A5 were considered. Same AVL-evidence-gap pattern raised as M1 in the Phase 3 and Phase 4 reviews. Fix is a small `spec.md` edit → route to review-fix.
- **L1**: tip-paragraph *markup* is duplicated across `AdminPages::renderHelpResourcesPage()` and `DocsHelpTabs::buildEditorTipsContent()`. The load-bearing requirement (tip *data* single-sourced via `editorTips()`) is met; the markup duplication is acceptable (echo-vs-return contexts differ, escaping identical). **No action required.**

### Section 2 — Lesson Recommendations
- Both prescribed lessons (`shared-helper-vs-inline-decision-rationale-for-cross-callsite-descents` w3, `handoff-runtime-read` w5) PRESCRIBED → APPLIED → CONFIRMED by code. No new lessons, no weight changes, no deprecations/merges.

### Section 3 — Template Catalogue Recommendations
- **Rec 1 (medium)**: `templates/evaluator/prompt.md` § test-execution/`--testdox` guidance — add caveat that a single `phpunit --testdox` with multiple positional test-path args silently runs only the first; instruct one file per invocation (or a testsuite filter). Evidence: ipd-5-1 evaluator hit exactly this (combined run showed only AdminPagesTest's 75 tests, silently dropped DocsHelpTabsTest); evaluator re-ran per file.
- **Rec 2 (low)**: `templates/documentation/deviation.md` § AVL update step — when the manifest names specific AVL rows to update, enumerate that prescribed set and disposition each explicitly, rather than re-deriving candidates (which skipped A3 → M1). Recurs across Phase 3/4/5.

### Appendix A — Phase 5 Content Acceptance Closure (all MET)
- Slug re-verification: all 11 consumed `DocsLinks` slugs present in live `astro.config.mjs`, on-topic per group, `lostValues()` → `editing/lost-values` (not the core-concepts variant). MET.
- Submenu registration under `sek-config` w/ `manage_options`, visible position 3 — PHPUnit + in-browser. MET.
- Hub renders grouped link-outs + five editor tips — PHPUnit + in-browser. MET.
- Links resolve via `sek_docs_url(DocsLinks::x())` — in-browser. MET.
- Shared-tips factoring / MetaBox non-regression: single source `DocsHelpTabs::editorTips()`; `DocsHelpTabsTest` unmodified and passing (18/18, incl. the substrate-link regression); no copy-paste duplicate; docblock names both callsites. MET.
- Voice-ban + free domain: zero banned words, zero em dash in copy (one in a PHP comment only), all 18 new `__()` use `self::DOMAIN` (`section-editor-kit`). MET.
- Zero hardcoded docs URLs: exactly one `localhost:4321` hit — the `SEK_DOCS_BASE_URL` definition; no premium method linked from free hub. MET.
- `dist/` unchanged; PHP-only (zero non-`.php` files under `site/`). MET.

---

## Independent verification performed (not merely trusting the evaluator)
- Re-ran `make test` → free 594/1905 (1 pre-existing skip), premium 281/1382, both green (exit 0).
- Re-ran `--testdox` per file: 4 new `AdminPagesTest` hub tests present + passing; `DocsHelpTabsTest` 18/18 passing incl. the MetaBox regression. Confirmed the multi-path `--testdox` pitfall firsthand.
- Re-grepped all 11 slugs against live `astro.config.mjs` sidebar.
- Re-ran the `localhost:4321` sweep (one hit), the em-dash-by-codepoint sweep, the banned-word sweep, and the `self::DOMAIN`/bare-`__()` check over the new Strings region.
- Confirmed `dist/` empty in the phase diff, no non-PHP files under `site/`, single tips source, no stray hub Help-tab hook, and correct submenu placement in `registerMenu()`.
- Open coordination-note sweep: no genuine `COORDINATION-NOTE (open)` markers (all hits are prose describing prior negative sweeps).

## Next action for the orchestrator
Present the three-section decision gates to the human. On APPROVE: route M1 (and optionally Rec 1 + Rec 2) to a Phase 5 review-fix, or accept M1 as-is if the human prefers to close it in the full-spec review; then mark ipd-5-review passed and proceed to `ipd-review-full`.

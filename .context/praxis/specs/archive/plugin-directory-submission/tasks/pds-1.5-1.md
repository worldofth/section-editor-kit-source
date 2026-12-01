# pds-1.5-1 — Fix: Prefix the free plugin's bootstrap globals

**Source:** pds-1-review (Phase 1 review), Decision 1 sign-off point "Prefixing". This is not a numbered finding; it is a review-fix Task Creation Path item. The human's decision (`tasks/pds-1-review/handoffs/human-decision-result-1.md`):

> accept for now AND plan a small rename task for the unprefixed bootstrap globals in `section-editor-kit.php` (`$configLoader`, `$postMeta`, siblings) before submission — review-fix Task Creation Path item (update `commands.json` `wp-eval-bootstrap-globals` recipe as part of it). Theme-facing `sek()` / `sek_text()` / `sek_docs_url()` are NOT renamed; left to the wp.org review with a prepared rationale (public theme API).

**Reviewer analysis** (`reviews/phase-1-review.md`, Sign-off points → Prefixing): Plugin Check 2.1.0's prefixing check is WARNING-only and vacuous for this plugin (it infers an empty prefix list; `pcp-baseline.md` §5), so the tool gives no signal. Unprefixed bootstrap globals are a common wp.org review-email item, and wrapping or prefixing them is internal and cheap. At review time, only the `commands.json` `wp-eval-bootstrap-globals` recipe referenced them.

**Defect folded in (found at review-fix, 2026-10-02):** `sek()` reads `global $sectionRenderer;`, which is null whenever the plugin file is included from function scope (wp-cli, the PHPUnit bootstrap). `wp eval 'sek()'` therefore throws `TypeError: sek(): Return value must be of type SEK\SectionRenderer, null returned`. Same root cause, same fix.

**Approach (prescribed):** wrap the 17 file-scope service instantiations and their hook registrations in one `sek_bootstrap(): void`, called once at file load. Store the renderer in `$GLOBALS['sek_section_renderer']` (mirroring `$GLOBALS['sek_extension_registry']`) and have `sek()` return it. Delete the old approach, with no aliases. Sweep readers across both plugins, the themes, mu-plugins, docs-site and `commands.json`. Rewrite the `wp-eval-bootstrap-globals` recipe. Add a PHPUnit regression test for `sek()` that fails against HEAD.

**Files to examine:** `site/web/app/plugins/section-editor-kit/section-editor-kit.php` (the whole file), `site/web/app/plugins/section-editor-kit/tests/bootstrap.php`, `site/web/app/plugins/section-editor-kit/tests/AdminChromeEnqueueTest.php` (docblock names `global $metaBox`), `.context/praxis/config/commands.json` (`wp-eval-bootstrap-globals`), and `site/web/app/plugins/section-editor-kit-pro/section-editor-kit-pro.php` (confirm it reads no free globals).

**Patterns to follow:** the `$GLOBALS['sek_extension_registry']` slot plus the `sek_extension_registry()` accessor in the same bootstrap file; `templates/generator/refactor.md` (introduce → update callers → delete old → verify removal, comments included).

**Out of scope:** renaming theme-facing functions; the short `sek` prefix question (wp.org review, pds-6-3); any PRO change beyond a reader the sweep finds.

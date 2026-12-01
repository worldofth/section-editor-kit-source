# Session 015 — ipd-5-review: Review-fix (M1 spec.md AVL A3 partial evidence + L1 shared tip-paragraph markup + two template-catalogue edits)

**Date:** 2026-09-22  
**Task:** ipd-5-review (Phase 5 review-fix)  
**Status:** passed  
**Type:** review-fix

## Scope

Phase 5 review returned **APPROVE** with one Medium finding (M1), one Low finding (L1), no lesson recommendations, and two template-catalogue recommendations. The human-decision gate (`handoffs/human-decision-result-1.md`) escalated to **REQUEST_CHANGES — fix all** (every severity, including Low) and recorded the settled scope:

- **Decision 1** = REQUEST_CHANGES, fix **M1 and L1**.
  - **M1 (Medium, doc-only)**: `spec.md` AVL row **A3** never received its prescribed Phase 5 partial-evidence update (manifest prescribed A1, A3, A5; only A1 and A5 landed in the ipd-5-1 doc step). Apply the A3 partial-evidence disposition, keep the row **Pending**, do not overclaim to Confirmed.
  - **L1 (Low)**: the per-tip paragraph **markup** was copy-pasted across the MetaBox tab render (`DocsHelpTabs::buildEditorTipsContent()`) and the hub render (`AdminPages::renderHelpResourcesPage()`). The tip *data* was already single-sourced via `DocsHelpTabs::editorTips()`; factor the shared markup, keeping rendered output byte-identical and all tests green/unmodified-in-intent.
- **Decision 2** = no lesson-index edits (Section 2 recommended none).
- **Decision 3** = APPLY BOTH template-catalogue edits: Rec 1 (`templates/evaluator/prompt.md` `--testdox` multi-path caveat) and Rec 2 (`templates/documentation/deviation.md` AVL prescribed-row enumeration).

## Edits Applied

### Decision 1 — L1: shared tip-paragraph markup (code fix)

Added `public static function renderTipParagraph(string $tip, string $docsPath): string` to `includes/DocsHelpTabs.php` — the single owner of the per-tip `<p>` + `esc_html($tip)` + `<a href=esc_url(sek_docs_url($docsPath)) target="_blank" rel="noopener">` + `docsFullGuideLabel()` + `</a></p>` markup. Its docblock names the two callsites (the MetaBox editor-tips Help tab and the Help & Resources hub) per the shared-helper rationale discipline. Both consumers now route through it:

- `DocsHelpTabs::buildEditorTipsContent()` — its `foreach (self::editorTips() …)` loop now concatenates `self::renderTipParagraph($tip, $docsPath)` instead of the inline markup.
- `AdminPages::renderHelpResourcesPage()` — its editor-tips `foreach` now echoes `DocsHelpTabs::renderTipParagraph($tip, $docsPath)` instead of the inline markup.

Because both callsites now emit the string produced by one method, the rendered output is byte-identical to before. The fix **replaces** the duplicated markup (no workaround-alongside): the two inline `<p>…</p>` blocks are gone, the markup lives in exactly one place. The tip *data* single-source (`editorTips()`) was already correct and is unchanged; the five `docsEditorTip*()` getters still appear exactly once each, all inside `editorTips()`.

### Decision 1 — M1: `spec.md` Assumption Validation Log row A3

Appended `Phase 5 (ipd-5-1) — partial` to A3's `Validated When`. `Validation Method` now records the hub as a new descriptive-prose surface in the `docs` register — an orienting intro paragraph, three group headings (Defining sections / Reference / Editing), and 11 concept/topic-oriented link labels that describe behaviours/concepts rather than exact React UI labels — rendered live in-browser on the free site with resolving links, plus the shared five editor tips rendering identically via `DocsHelpTabs::editorTips()`. `Outcome` records the drift-resistance A3 tracks holding again, **staying Pending, NOT overclaimed to Confirmed** (no post-docs-rewrite or post-React-UI-change drift event has yet exercised the assumption). A1 and A5 already carried their Phase 5 evidence from the ipd-5-1 doc step; only A3 was added. Landing verified with `git diff -- spec.md` (A3 hunk present, row stays `Pending`).

### Decision 3 — Template Catalogue (both recommendations)

1. **(Rec 1, medium)** `.context/praxis/templates/evaluator/prompt.md` § **PHPUnit Dot-Progress vs Named-Test Verification** — added a **one test file per `--testdox` invocation** caveat: a single `phpunit --testdox tests/ATest.php tests/BTest.php` silently honours only the FIRST path (exits `OK (N tests…)` with the first file's own count, prints no group for later paths), so named-test confirmation across two or more files needs each file in its own `--testdox` invocation (or a directory/testsuite filter), never a space-separated path list. Cited to ipd-5-1's combined `--testdox AdminPagesTest DocsHelpTabsTest` reporting "75 tests" (AdminPagesTest alone) and dropping the DocsHelpTabsTest regression.
2. **(Rec 2, low)** `.context/praxis/templates/documentation/deviation.md` § Step 3a (AVL audit) — added a **prescribed-row enumeration** discipline: when the manifest / task-creation handoff / generator prompt names specific AVL rows for the phase, enumerate that prescribed set and disposition each row explicitly (full Confirm, partial-evidence cell update at Pending, or a stated reason no evidence was produced) rather than re-deriving candidate rows from the diff — which can silently drop a prescribed row. Cited to ipd-5-1 (prescribed A1/A3/A5, re-derived only A1/A5, skipped A3 → this M1), the same gap raised in Phase 3 and Phase 4 reviews.

### Template composition-diagram sync

`.context/praxis/templates/composition-diagram.md` — appended two ledger entries under the established convention: one to the `evaluator/prompt.md` catalogue section (Rec 1 `--testdox` multi-path caveat) and one to the `documentation/deviation.md` catalogue section (Rec 2 prescribed-row enumeration). No template file was added / renamed / removed, and neither template's purpose or applicability changed materially — both are prose additions to existing templates — so no structural catalogue change beyond the two ledger notes.

### Decision 2 — Lessons

No change (reviewer recommended none; human APPROVEd with no edit). `lessons/index.yaml` untouched; `total_lessons` unchanged.

## Validation

Full phase gate re-run because the fix changed runtime plugin source (`AdminPages.php`, `DocsHelpTabs.php`):

- Docker preflight: both sites already up; `make isAccessible SITE=free` and `SITE=premium` → HTTP 200.
- `make test` (both suites, unconditional per `premium-suite-default-test`): free **594 tests / 1905 assertions / 1 skipped** (pre-existing) — OK; premium **281 tests / 1382 assertions** — OK. Identical counts to pre-fix HEAD, confirming the L1 refactor is byte-preserving (no test needed adjustment).
- Named-test confirmation via `--testdox`, **one file per invocation** (the exact discipline Rec 1 codifies): `tests/AdminPagesTest.php` → all four hub tests present and passing (submenu registration, capability guard, grouped links + tips, shared-source contract); `tests/DocsHelpTabsTest.php` → 18/18 passing incl. the unmodified `test_editor_tips_tab_content_links_through_docs_substrate` MetaBox regression (proves the MetaBox tab output is byte-identical after the factoring).
- In-browser confirmation (FREE site, `admin.php?page=sek-help-resources`): the hub renders the h1, intro, three group headings, all 11 grouped link-outs, and the **Editor tips** section with all five tips each carrying a resolving `Full guide →` link (`editing-values`, `lost-values`, `history-and-clipboard` ×3) — the directly-changed echo path confirmed live.
- Sweeps: `localhost:4321` sweep over free source (excl tests/dist) → exactly one hit, the `SEK_DOCS_BASE_URL` definition (no hub-copy hit); the five `docsEditorTip*()` getters appear exactly once each, all inside `editorTips()` (no inline duplicate); `git diff --stat -- '**/dist'` → empty (dist unchanged); PHP-only diff.
- `spec.md` AVL edit landed and verified via `git diff -- spec.md` (A3 hunk present; row stays `Pending`).
- No `git commit` run — orchestrator owns commits (`agent-git-discipline`).

## Re-review

Recommended-light. Both code changes are provably safe: the L1 refactor is a byte-identical markup extraction proven by the unmodified passing `DocsHelpTabsTest` regression, the four hub tests, and a live in-browser check of the changed hub echo path; M1 is a mechanical `spec.md` AVL edit whose landing was `git diff`-verified (stays Pending). The two template edits and their composition-diagram sync are prose additions to existing templates. A downstream reviewer wanting to confirm need only re-read the A3 row, `DocsHelpTabs::renderTipParagraph()` + its two callsites, and the two new template subsections. Phase 5 is clear to close.

# Review Fix: Phase 5 — Help & Resources hub (ipd-5-review)

Inline execution path. Scope honoured from `handoffs/human-decision-result-1.md` (REQUEST_CHANGES — fix all): code findings M1 + L1, no lesson edits, both template-catalogue edits (Rec 1 + Rec 2). No re-scoping asked of the human.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| M1: AVL row A3 not given its prescribed Phase 5 partial-evidence update | Medium | Fixed | Appended `Phase 5 (ipd-5-1) — partial` to A3 in `spec.md`; Validation Method records the hub's new descriptive prose (intro + 3 group headings + 11 concept/topic-oriented link labels describing behaviours/concepts, not exact React labels) rendered live with resolving links; row stays **Pending**, NOT overclaimed to Confirmed. A1/A5 already carried Phase 5 evidence. Landing `git diff`-verified. |
| L1: per-tip paragraph markup duplicated across the MetaBox tab render and the hub render | Low | Fixed | Factored the shared `<p>`/`<a>` markup into `DocsHelpTabs::renderTipParagraph(string $tip, string $docsPath): string` (docblock names both callsites). `buildEditorTipsContent()` and `AdminPages::renderHelpResourcesPage()` both route through it; the two inline blocks are **replaced**, not left alongside. Rendered output byte-identical (proven by the unmodified passing `DocsHelpTabsTest` regression + the four hub tests + a live in-browser check of the hub). Tip *data* single-source (`editorTips()`) already correct, unchanged. |

## Deferred Findings

None. Every finding at every severity was fixed per the human "fix all" scope.

## Lesson Changes Applied

None. Section 2 recommended no lesson changes and Decision 2 confirmed none. `lessons/index.yaml` untouched; `total_lessons` unchanged.

## Template Catalogue Changes Applied

- **Rec 1 (medium)** — `.context/praxis/templates/evaluator/prompt.md` § *PHPUnit Dot-Progress vs Named-Test Verification*: added a **one test file per `--testdox` invocation** caveat — a single `phpunit --testdox tests/ATest.php tests/BTest.php` silently honours only the FIRST path (exits `OK (N tests…)` with the first file's own count, prints no group for later paths); confirm named tests across ≥2 files with one `--testdox` invocation per file (or a directory/testsuite filter), never a space-separated path list. Cited to ipd-5-1 (combined run reported "75 tests" = AdminPagesTest alone, dropped DocsHelpTabsTest).
- **Rec 2 (low)** — `.context/praxis/templates/documentation/deviation.md` § Step 3a (AVL audit): added a **prescribed-row enumeration** discipline — when the manifest / task-creation handoff / generator prompt names specific AVL rows for the phase, enumerate that prescribed set and disposition each row explicitly (full Confirm, partial-evidence update at Pending, or a stated reason no evidence was produced) rather than re-deriving candidate rows from the diff. Cited to ipd-5-1 (prescribed A1/A3/A5, re-derived only A1/A5, skipped A3 → this M1; recurs across Phase 3/4/5).
- **Composition diagram sync**: `.context/praxis/templates/composition-diagram.md` — appended two ledger entries under the existing convention (an `evaluator/prompt.md` entry for Rec 1; a `documentation/deviation.md` entry for Rec 2). No template file was added / renamed / removed and neither template's purpose or applicability changed materially (both are prose additions to existing templates), so no structural catalogue change was needed beyond the two ledger notes. Verification checklist re-confirmed: every `templates/` file still has a subsection; every subsection still points to an existing file; the Template Reference list and per-category subsections still agree.

## Validation

Full phase gate re-run (the fix changed runtime plugin source `AdminPages.php` + `DocsHelpTabs.php`, so the three-gate default is insufficient — ran the closure gate set per the post-closure-audit discipline):

- **Docker preflight**: both sites already up (`make ps`); `make isAccessible SITE=free` → HTTP 200, `SITE=premium` → HTTP 200.
- **`make test`** (both suites, unconditional): free **594 / 1905 / 1 skipped** (pre-existing) — OK; premium **281 / 1382** — OK. Counts identical to pre-fix HEAD → the L1 refactor is byte-preserving; no test needed adjustment.
- **Named-test `--testdox`, one file per invocation** (the exact Rec 1 discipline): `AdminPagesTest.php` → all four hub tests present + passing (submenu registration, capability guard, grouped links + tips, shared-source contract); `DocsHelpTabsTest.php` → 18/18 passing incl. the unmodified `test_editor_tips_tab_content_links_through_docs_substrate` MetaBox regression.
- **In-browser (FREE, `admin.php?page=sek-help-resources`)**: hub renders h1 + intro + 3 group headings + all 11 grouped link-outs + the Editor tips section with all five tips, each with a resolving `Full guide →` link (`editing-values`, `lost-values`, `history-and-clipboard` ×3). The MetaBox tab surface is covered by the byte-identity the unmodified passing regression test proves.
- **Sweeps**: `localhost:4321` (free source, excl tests/dist) → exactly one hit = `SEK_DOCS_BASE_URL` definition (no hub-copy hit); five `docsEditorTip*()` getters appear once each, all inside `editorTips()` (no inline duplicate); `git diff --stat -- '**/dist'` → empty; PHP-only source change.
- **`spec.md` AVL edit** landed and `git diff`-verified (A3 hunk present; stays `Pending`).
- No `git commit` run — orchestrator owns commits (`agent-git-discipline`).

## Files Changed

- `site/web/app/plugins/section-editor-kit/includes/DocsHelpTabs.php` — new `renderTipParagraph()`; `buildEditorTipsContent()` delegates to it (L1).
- `site/web/app/plugins/section-editor-kit/includes/AdminPages.php` — hub editor-tips loop echoes `DocsHelpTabs::renderTipParagraph()` (L1).
- `.context/praxis/specs/in-plugin-docs/spec.md` — AVL row A3 Phase 5 partial-evidence update (M1).
- `.context/praxis/templates/evaluator/prompt.md` — Rec 1 `--testdox` multi-path caveat.
- `.context/praxis/templates/documentation/deviation.md` — Rec 2 AVL prescribed-row enumeration.
- `.context/praxis/templates/composition-diagram.md` — two ledger sync entries.
- `.context/praxis/specs/in-plugin-docs/progress/session-015.md` + `progress/index.yaml` — review-fix progress session registered.

## Re-review Recommendation

Recommended-light. Both code changes are provably safe (byte-identical markup extraction proven by the unmodified regression + hub tests + a live hub render check; a mechanical `git diff`-verified `spec.md` AVL edit that stays Pending). The template edits are prose additions with a composition-diagram sync. Suggest the orchestrator mark ipd-5-review passed and proceed to `ipd-review-full` (the full-spec review will re-see the whole tree); a dedicated Phase-5 re-review is not warranted for this remediation.

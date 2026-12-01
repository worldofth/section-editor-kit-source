## Session 4 - 2026-09-21T00:00:00Z DEVIATION SESSION

### Task: ipd-2-1 - Free help-tab registrar + 4 admin Help tabs (Sections, Content Types, Config Edit, Google Maps)
**Status**: passed
**Complexity**: 4hr

### What was done

The generator implemented a new free-plugin registrar class `DocsHelpTabs` that registers one WordPress Help tab on each of four free-plugin admin screens: Sections list (`toplevel_page_sek-config`), Post Types list (`config-editor_page_sek-config-content-types`), Config Edit screen (`admin_page_sek-config-edit`), and Google Maps settings (`config-editor_page_sek-config-settings`). Each tab is one orienting paragraph plus a "Full guide →" link into the docs-site, built via `sek_docs_url(DocsLinks::...())`.

The implementation consists of:
- `site/web/app/plugins/section-editor-kit/includes/DocsHelpTabs.php` — new registrar class with `register()` method hooking `admin_menu` and wiring four `add_action('load-{suffix}', ...)` callbacks
- `site/web/app/plugins/section-editor-kit/tests/DocsHelpTabsTest.php` — new test file with 14 tests covering positive/negative screen registration, link-target assertions, cross-screen isolation, and text-domain verification
- `site/web/app/plugins/section-editor-kit/includes/Strings.php` — six new methods added to the end: `docsHelpTabTitle()`, `docsFullGuideLabel()`, `docsSectionsListTabContent()`, `docsPostTypesListTabContent()`, `docsConfigEditTabContent()`, `docsGoogleMapsSettingsTabContent()`
- `site/web/app/plugins/section-editor-kit/section-editor-kit.php` — service bootstrap wiring: `$docsHelpTabs = new \SEK\DocsHelpTabs();` and `add_action('admin_menu', [$docsHelpTabs, 'register']);`

The evaluator confirmed all four screen-id suffixes via browser checkpoints (5 checkpoints, all passed) and verified no Help tabs leak onto non-target screens (dashboard negative check).

### Deviations from Plan

**No deviation.**

The task was flagged in the documentation prompt as a candidate for deviation around in-browser confirmation of hook suffixes. All four suffixes were verified:
- Three existed in prior test coverage (`AdminChromeEnqueueTest.php`: `toplevel_page_sek-config`, `config-editor_page_sek-config-content-types`, `admin_page_sek-config-edit`)
- One (`config-editor_page_sek-config-settings`) had no prior sibling test and was confirmed via live agent-browser session reading `document.body.className` directly
- All four were re-confirmed via evaluator agent-browser checkpoints with rendered screenshots

Help-copy authoring latitude was exercised as planned: four orienting paragraphs written against the `docs` voice register per the spec's authoring artefact (preferred terminology, no banned words, no em dashes). No deviations from planned scope or approach.

### Validations

- **PHPUnit (free suite)**: 583 tests, 1833 assertions, 1 pre-existing skip, 0 failures
- **PHPUnit (premium suite)**: 262 tests, 1349 assertions, 0 failures
- **Browser**: 5 checkpoints all passed; Help tabs render and link correctly on all four screens; negative checkpoint confirms dashboard has only WordPress core tabs
- **`dist/` unchanged**: `git diff --stat -- '**/dist'` returns empty
- **No hardcoded docs URLs**: `rg -n "localhost:4321|http://|https://"` finds only pre-existing constants and boilerplate URIs, no new doc-link literals
- **Voice/terminology compliance**: `rg -n $'—'` finds no em dashes in new translated strings; banned-terminology grep returns zero matches

### Lessons Applied

- **`negative-enqueue-assertion-discipline`** (prescribed) — All four screens have paired positive/negative tests; `WP_Screen` registry static cache reset in `setUp()`/`tearDown()`; fresh-screen helper prevents test contamination. Added cross-screen isolation test firing all four `load-{suffix}` hooks against dashboard to prove no fallback path ignores current screen. Evidence: `DocsHelpTabsTest.php` lines 14–142, with explicit setup/teardown cache management and five isolation tests (positives, negatives, and cross-screen).

- **`detector-must-not-contain-its-own-token`** (prescribed) — The em-dash detector is the evaluator's confirmatory grep, not a committed test assertion. Authoring-time verification used literal `—` character in search pattern (non-self-contaminating because it's a one-off manual grep, not committed to the test tree). No em-dash literal was written into any PHP source string. Evidence: generator's acceptance-reasoning em-dash grep confirmed zero matches in new strings.

- **`premium-suite-default-test`** (universal) — Ran `make test` verbatim on both suites (free: `tests/` with no guard; premium: `tests/` only when `WP_TESTS_LOAD_SEK_PRO=1`). Both suites unconditionally tested. Evidence: generator report shows 583 + 262 test counts, both suites green.

- **`test-failures-never-out-of-scope`** (universal) — Both suites fully green (1833 + 1349 assertions total); no test failures passed through with caveats. Evidence: generator's acceptance-reasoning section lists only passes; evaluator mechanical results show `overall: passed`.

- **`agent-git-discipline`** (universal) — No `git commit`, `git add`, `git push`, or `git reset` commands were run; all changes left staged/unstaged for orchestrator. Evidence: git status shows untracked and modified files, no commits added post-task-start (current HEAD is still `dd55523b [ce]: chore - Create task folders for in-plugin-docs phase 2`).

### Assumption Validation Log Audit

The spec carries an Assumption Validation Log (A1–A5) at `.context/praxis/specs/in-plugin-docs/spec.md` line 44. This task is the first content phase to exercise the `DocsLinks` registry against live admin screens; it provides partial evidence for two assumptions:

- **A1** (Docs-site slugs provisional until rewrite; centralisation proven): The registry approach is confirmed sound — all four chosen targets (`configAndYaml`, `configuration`, `configEditor`, `fieldTypeAnchor('map')`) exist and were centralized in one place. However, the docs-voice rewrite has already completed (no longer provisional-until-rewrite), so the assumption's premise no longer applies. Status remains **Pending** — the centralisation pattern is proven load-bearing, but overclaiming to full lifecycle would not be honest. No row-status edit.

- **A3** (Help-tab prose describing behaviours/concepts will not drift badly): First exercise of this assumption. Four orienting paragraphs authored describing behaviours (what a screen is for, where to go next) rather than exact button labels. All four were verified in-browser at the rendered, unescaped HTML level; the escaping path is correct end-to-end. This is **partial evidence only** (one phase's help copy on four screens; A3 also gates on MetaBox tips and premium screens in later phases). Status remains **Pending** with partial-evidence update: `Validated When` = "Phase 2 (ipd-2-1) — partial", `Validation Method` = "Four help tabs authored against `docs` voice register (behaviour/concept, not exact labels); verified in-browser on Sections list and Google Maps settings screens; escaping/rendering path confirmed correct", `Outcome` = "Help prose describing behaviours (not exact labels) rendered correctly unescaped; A3 holds for Phase 2's scope — stays Pending, not overclaimed to full Meta/hub/premium lifecycle".

No status changes to AVL rows; both remain Pending with partial-evidence partial-update to A3 only.

### Next action

Task `ipd-2-1` is complete and passed. The next pending task with all dependencies met is `ipd-2-2` (inline Learn-more links), which depends on `ipd-1-1` (passed) and `ipd-2-1` (now passed).

Phase 2 is not yet complete; two tasks remain: `ipd-2-2` and the phase review `ipd-2-review`.

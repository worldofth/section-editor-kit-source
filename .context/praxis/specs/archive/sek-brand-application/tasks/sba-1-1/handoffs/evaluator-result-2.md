# Evaluator Result: sba-1-1 (iteration 2)

# Mechanical Results
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: failed

<!-- No errors section: validations array is empty, no mechanical checks apply. -->

# Iteration Context

Fast-path targeted-fix re-verification per `evaluator/prompt.md`'s "Fast-path for targeted-fix iterations": `generator-result-2.md` claims targeted fixes only (no structural changes), addressing F1–F6 from `evaluator-result-1.md` (plus a minor F7 addressed as a bonus). This pass verifies each named fix live against the codebase, re-confirms the no-rename discipline and row-count arithmetic, and re-runs the reproducibility spot-checks. Full Phase S/P/Po/C/Q re-verification was not required since no structural changes were made and the targeted-fix claim was not dubious as a whole — but re-verifying F2 surfaced one new, genuine finding (below), so this is not a clean pass.

# Structural Verification (re-check)

`git status`: only `tasks/sba-1-1/handoffs/index.yaml` (bookkeeping) modified; only the ledger deliverable and task-folder handoff/process-reflection artifacts untracked. No source, config, test, docker, or docs file touched. **PASS — no-rename discipline maintained.**

Independent row-count re-parse of the three stratum tables (programmatic, not the generator's arithmetic): wce=95 rows, wpce=12 rows, cf-=3 rows (110 total). Breakdown: 101 rename rows (sba-2-1=74, sba-2-2=24, sba-2-3=3), 4 cross-reference-only rows, 5 `none`-assigned rows (4 verified-absent + 1 Phase-7-excluded). **Matches the ledger's own Task assignment summary exactly.** Headline-counts reproducibility re-run:

| Sweep target | Ledger's claim | Independently reproduced |
|---|---|---|
| `wce` (case-insensitive) | 200 files / 2787 hits | **200 / 2787** — exact match |
| `cf-section-editor` (case-insensitive) | 33 files / 112 hits | **33 / 112** — exact match |

**PASS.**

# Per-Finding Verification (evaluator-result-1.md F1–F7)

- **F1 — 'WCE Config Editor' admin-UI prose bucket row.** Live-verified all six cited lines in `site/web/app/plugins/wp-component-editor/includes/AdminPages.php`: `:37` (`'WCE Config Editor'` add_menu_page title), `:787` (`'WCE Config Editor Setup'` H1), `:788` (`'No .wce.yml configuration file was found...'`), `:868` (`'A .wce.yml file already exists...'`), `:878` (`'Could not write .wce.yml...'`), `:949` (`'.wce.yml created successfully...'`) — all present verbatim at the exact cited line numbers via `rg -n`. `assigned_task: sba-2-1` reasoning is traceable: `project-plan.md:267` (sba-7-1 description) does state "'WCE Config Editor'/'Setup' titles → SEK equivalents (post-rename these carry SEK already via sba-2-1 display names — reconcile with the store)" — confirms sba-2-1 does the mechanical substitution, sba-7-1 only relocates it into the Phase 3 store. **Resolved.**
- **F2 — `WCE\Tests`/`WCEPro\Tests` namespace row.** File-count claims verified: `rg -l -F 'namespace WCE\Tests' site/web/app/plugins/wp-component-editor/tests/` → 22 files; `rg -l -F 'namespace WCEPro\Tests' site/web/app/plugins/wp-component-editor-pro/tests/` → 17 files. Matches the row's "22 free + 17 pro" claim. **However, the row's note is factually wrong and this is a new finding — see below.**
- **F3 — `_wce_preview_sections` Decisions-Register reconciliation.** `spec.md` line 16 confirmed to read "...meta keys `_sek_data`, `_sek_preview_sections`;..." — the Iter-1 addendum's quote is accurate, and the row now correctly flags the Decisions Register (not just the research inventory) as carrying the stale assumption. **Resolved.**
- **F4 — `__wcePatchedPostMessage__` row.** Live-verified at `tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts:170` and `tests/e2e/premium/kitchen-sink.spec.ts:337`, both exact line matches. Row added immediately after its sibling `__wceCapturedPostMessages__`, same `kind: class` / `boundary: none`, `assigned_task: sba-2-2`. **Resolved.**
- **F5 — `data-wce-global-sections-row` camelCase accessor note.** Live-verified `cell.dataset.wceGlobalSectionsRow` at `src/admin/global-sections-list/index.tsx:33` — exact match to the row's new note. **Resolved.**
- **F6 — Row 168 occurrence-count correction.** `rg -o -F 'cf-section-editor' src/integrations/yoast/index.ts | wc -l` → **7**, matching the corrected "Seven" claim; `rg -n -F` confirms the exact line set (17, 157, 184, 188, 192, 198, 201) matches the row's new breakdown verbatim. **Resolved.**
- **F7 (minor, generator's own initiative) — `wceSections` placeholder row.** `rg -n -w 'wceSections'` over included paths returns zero hits, confirming the verified-absent claim; the new placeholder row now matches the presentation pattern of its three siblings. **Resolved.**

# New Finding (surfaced during F2 re-verification)

Re-verifying F2's row note — which asserts "no `composer.json`/`phpunit.xml.dist` autoload-dev PSR-4 mapping references these namespaces by string (verified — mechanical rename is contained to the declaration lines themselves)" — found this claim to be **false**. Both plugins' `composer.json` files contain exactly such a mapping:

```
site/web/app/plugins/wp-component-editor/composer.json:
  "autoload-dev": { "psr-4": { "WCE\\Tests\\": "tests/" } }

site/web/app/plugins/wp-component-editor-pro/composer.json:
  "autoload-dev": { "psr-4": { "WCEPro\\Tests\\": "tests/" } }
```

(`phpunit.xml.dist` itself genuinely has no `WCE` string reference — that half of the claim holds.) The row's `locations_sample` does not cite either `composer.json`, and the note actively tells sba-2-1 the rename is "contained to the declaration lines themselves" — which would lead sba-2-1 to skip updating the PSR-4 autoload-dev mapping. If the `namespace WCE\Tests;` declaration lines are renamed to `SEK\Tests` without updating the corresponding `autoload-dev` PSR-4 key in `composer.json`, Composer's generated autoloader (`vendor/composer/autoload_static.php`, regenerated by `composer install`/`dump-autoload`) will map the old `WCE\Tests\` prefix to `tests/` while the classes inside now declare `namespace SEK\Tests;` — a PSR-4 prefix/namespace mismatch that breaks autoloading for every test class in both plugins' `tests/` trees (PHPUnit would fail to find/instantiate the renamed test classes). This is the exact class of live-verification gap the `spec-assumption-verification` lesson (which the generator's handoff explicitly claims to have applied to F2, including checking `composer.json`) is meant to catch — the check was performed but its result was recorded backwards.

# Qualitative Feedback

- issue: "Row 90 (`WCE\Tests` / `WCEPro\Tests` namespace row)'s note claims composer.json has no autoload-dev PSR-4 mapping referencing these namespaces; live-verification shows both plugins' composer.json files do have exactly such a mapping."
  why: "site/web/app/plugins/wp-component-editor/composer.json has `\"autoload-dev\": {\"psr-4\": {\"WCE\\\\Tests\\\\\": \"tests/\"}}` and wp-component-editor-pro/composer.json has the WCEPro analogue. If sba-2-1 renames the `namespace WCE\\Tests;` declaration lines per this row but trusts the note's claim that composer.json needs no change, the PSR-4 autoload-dev mapping goes stale (still keyed to `WCE\\Tests\\`) while the classes now declare `SEK\\Tests` — Composer's generated autoloader can no longer resolve the renamed test classes, breaking PHPUnit test discovery in both plugins."
  suggestion: "Correct the row's note to state that both composer.json files DO have an autoload-dev PSR-4 mapping for WCE\\Tests\\/WCEPro\\Tests\\ that must be updated in the same commit as the namespace declaration lines, and add both composer.json paths to locations_sample. (phpunit.xml.dist itself is correctly documented as having no string reference — that part of the note is accurate and can stay.)"
  files: [".context/praxis/specs/sek-brand-application/rename-ledger.md", "site/web/app/plugins/wp-component-editor/composer.json", "site/web/app/plugins/wp-component-editor-pro/composer.json"]

# Verdict
verdict: iterate
iteration: 2

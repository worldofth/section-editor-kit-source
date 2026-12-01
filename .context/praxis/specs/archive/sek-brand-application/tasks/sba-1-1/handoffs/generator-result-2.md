# Generator Result — sba-1-1 (iteration 2)

## Iteration Context

This is iter-2 after the iter-1 evaluator (`evaluator-result-1.md`) returned verdict `iterate` with six findings (Phase C1/C2/C3/C5 live-grep row-audit gaps). iter-1's deliverable is preserved at `generator-result-1.md`; that handoff's "What was implemented" narrative (headline counts, verified-absent forms, atomic-change-group summary, collision-check verdict) is otherwise unchanged and is not re-summarised here — this handoff documents only the delta applied to `rename-ledger.md`.

## What Was Fixed

Each entry is keyed to the evaluator's Qualitative Feedback issue, in the order they appear in `evaluator-result-1.md`.

**F1 — "WCE Config Editor" admin-UI strings had zero ledger coverage.** Live-re-verified all four+ cited strings plus a full case-insensitive `wce` sweep of `AdminPages.php` (both plugins) to check for any other missed user-facing string of the same class — found no additional literal-`WCE`/`.wce.yml` prose beyond the two already-flagged notice messages at `:868` and `:878` (`'A .wce.yml file already exists...'`, `'Could not write .wce.yml...'`), which the evaluator's finding hadn't individually cited but are the same class of miss. Added one consolidated row to the wce stratum table's prose group (`old_form` = `'WCE Config Editor'` + five sibling strings at `AdminPages.php:37,787,788,868,878,949`). Resolved the `assigned_task` ambiguity the evaluator flagged (sba-2-1 vs sba-2-3) by re-reading `project-plan.md`'s sba-7-1 description, which states these titles "carry SEK already via sba-2-1 display names — reconcile with the store" — i.e. the plan itself pins the mechanical SEK substitution to sba-2-1, with sba-7-1 only relocating the already-SEK-ified strings into the Phase 3 store. Assigned `sba-2-1`.

**F2 — PHPUnit namespaces `WCE\Tests` / `WCEPro\Tests` swept but never rowed.** Re-verified live: 22 files under `wp-component-editor/tests/` declare `namespace WCE\Tests;`, 17 files under `wp-component-editor-pro/tests/` declare `namespace WCEPro\Tests;` (39 total). Also checked both plugins' `composer.json` and `wp-component-editor/phpunit.xml.dist` for any autoload-dev PSR-4 mapping referencing these namespaces by string — none found, so the rename is contained to the 39 declaration lines. Added a `namespace`-kind row to the wce stratum table (grouped with the other namespace rows, `\WCE\`/`\WCEPro\`), `assigned_task: sba-2-1`.

**F3 — `_wce_preview_sections`'s verified-absent note reconciled only against the research inventory, not against spec.md's own Decisions Register.** Re-read spec.md's Decisions Register item 2, confirming it independently names `_sek_preview_sections` (quote: "meta keys `_sek_data`, `_sek_preview_sections`"). Extended the row's note with an "Iter-1 addendum" acknowledging the Decisions Register carries the same stale assumption as the research inventory, and flagging it for spec maintenance rather than presenting the research inventory as the sole contradicted source. The underlying live-verification (zero hits, meta key does not exist) is unchanged and correct.

**F4 — `__wcePatchedPostMessage__` had no row.** Re-verified live at `tests/e2e/premium/kitchen-sink.spec.ts:337` and `tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts:170`. Added a row immediately after its sibling `__wceCapturedPostMessages__`, same `kind`/`boundary` shape, `assigned_task: sba-2-2` (e2e realm, matching the sibling). Also updated the Sweep Record's broad-token-enumeration row to note this form was present in that sweep's raw output but overlooked in iter-1.

**F5 — `data-wce-global-sections-row` row omitted the camelCase JS-accessor note its sibling `data-wce-sections-list-row` carries.** Re-verified live at `src/admin/global-sections-list/index.tsx:33` (`cell.dataset.wceGlobalSectionsRow`). Added the matching note to the row, citing the exact line and the accessor rename target (`dataset.sekGlobalSectionsRow`).

**F6 — Row 168's "Six `cf-section-editor` occurrences" claim was off by one (actual: seven).** Re-ran `rg -o -F 'cf-section-editor' src/integrations/yoast/index.ts | wc -l` → confirmed 7, and `rg -n -F 'cf-section-editor' ...` → lines 17, 157, 184, 188, 192, 198, 201. Corrected "Six" to "Seven" and replaced the vague parenthetical breakdown with an exact one: 5 comment mentions (`:17,157,184,188,198`) + 2 load-bearing code lookups (`:192,201`).

**F7 (minor) — `wceSections` was the only one of four verified-absent forms without an inline placeholder row.** Re-confirmed absence live (`rg -w 'wceSections'` over included paths, zero hits). Added an inline placeholder row in the wce stratum table matching the presentation pattern the other three verified-absent forms (`_wce_preview_sections`, `WPCE_VERSION`, `cf-input`) already establish, per the evaluator's first suggested option.

**Downstream bookkeeping**: updated the `## Task assignment summary` counts (total rename rows 98 → 101; `sba-2-1` 72 → 74; `sba-2-2` 23 → 24; `sba-2-3` unchanged at 3) and cross-checked them programmatically by parsing all three stratum tables directly (script output: `total_rename=101`, `per_task={'sba-2-1': 74, 'sba-2-2': 24, 'sba-2-3': 3}`, `cross_ref=4`, `verified_absent=4`, `none+pending excluded=1`) — all match the summary prose exactly. Updated the `## Sweep Record` table (the build/CLI/env/docker/fixtures/theme/prose row's distinct-forms count 24 → 25, plus prose notes on the WCE\Tests/WCEPro\Tests and `__wcePatchedPostMessage__` promotions). Appended a second `changelog` entry to the frontmatter documenting this iteration. Refreshed the `## Git status confirmation` section's quoted output and prose to reflect the current (iter-2) `git status`, which shows `handoffs/index.yaml` as the only modified file (task-folder bookkeeping) plus the ledger and this task's handoff artifacts as untracked — no source files touched.

## Files Changed in This Iteration

| File | Change |
|------|--------|
| `/data/projects/wp-component-editor/.context/praxis/specs/sek-brand-application/rename-ledger.md` | F1–F7 fixes (3 new rename rows, 1 new verified-absent placeholder row, 2 extended row notes, 1 corrected occurrence count) + Task assignment summary counts + Sweep Record notes/counts + frontmatter changelog entry + Git status confirmation refresh |

No other file was created or modified — the no-rename discipline was maintained (verified via `git status`, quoted in the ledger's Git status confirmation section).

## No Changes to Other Files

Every row, section, and count not named in "What Was Fixed" above is unchanged from `generator-result-1.md`'s iter-1 baseline: the full wpce and cf- stratum tables (except row 168's F6 fix), the Headline counts section, the Column Glossary, the Atomic-change groups section, the Keep-forever exclusions section, the Scope-boundary section, and the Target-prefix collision check section all carry forward verbatim — see `generator-result-1.md` lines 3–39 for the original narrative describing that content.

## Lessons applied

**`spec-assumption-verification`** (prescribed, carry-forward + newly applied this iteration): every fix above re-verified its claim live before editing the ledger rather than trusting the evaluator's finding text at face value — F1's fix additionally swept the rest of both plugins' `AdminPages.php` files for the same class of miss (not just the four strings the evaluator cited) before writing the consolidated row; F2's fix checked `composer.json`/`phpunit.xml.dist` for autoload-dev references before asserting the rename is declaration-line-scoped; F3's fix re-read spec.md's Decisions Register item 2 directly rather than paraphrasing the evaluator's quote; F4 and F6 both re-ran the exact `rg` commands the evaluator used to reproduce the byte-identical result before editing; F7's placeholder row content was independently re-confirmed absent, not copied from the evaluator's prior confirmation. The Task assignment summary's revised counts were verified via an independent Python parse of all three stratum tables rather than hand-arithmetic, closing the same class of silent-drift risk the lesson exists to catch.

Iter-1's original lesson-application narrative (target-name derivation from the Decisions Register, third-party `cf-` exclusion verification, inventory-snapshot re-derivation) carries forward unchanged — see `generator-result-1.md` lines 37–39.

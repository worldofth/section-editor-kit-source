# Review-Fix Result — sba-1-review Phase 1 (iteration 2)

step: review-fix
iteration: 2
date: 2026-07-09
verdict_remediated: REQUEST_CHANGES (re-review-2 residual M1; human decision `human-decision-result-2.md`: "fix all residuals" + re-run the FULL inventory-independent enumeration to confirm the ledger is dry)
execution_path: inline (markdown-only surface; no-rename discipline held — zero source files touched; no lesson/template changes this round)

## Summary

Remediated the re-review-2 residual M1 by dispositioning its three named forms — and, executing the human's explicit instruction to re-run the FULL distinct-token enumeration (not family-seeded sub-sweeps), found and dispositioned **two further same-class forms** the re-review's own reconcile had missed. **Five new rename rows** added, each live-grep verified. The full enumeration is now dry across all three strata.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| re-review-2 M1 residual #1: `wce-global-sections-edit-form` (php-js DOM-id pair) | Medium | Fixed | Rowed php-js/sba-2-1; added to the PHP↔JS pairs atomic-change group alongside its already-rowed `wce_gs_*` form siblings. Verified: `AdminPages.php:401` echo ↔ `global-sections-edit.js:4` getElementById ↔ `AdminPagesTest.php:315,317`. |
| re-review-2 M1 residual #2: `__wcePreviewCleanup` / `wceWindow` / `WceWindow` window augmentation | Medium | Fixed | Rowed boundary-none/sba-2-1 (JS-internal production). Verified: `src/preview/preview.ts:38-47,242`. |
| re-review-2 M1 residual #3: `wce_env_path` (e2e mu-plugin PHP local) | Medium | Fixed | Rowed boundary-none/sba-2-2. Verified: `tests/e2e/mu-plugin/wce-e2e-fixtures.php:13-14`. |

## Additional forms surfaced by the mandated full enumeration (BEYOND the three named — flagged for ratification)

The human decision scoped three forms **and** instructed: "re-run the full inventory-independent distinct-token enumeration (not family-seeded sub-sweeps) to confirm the ledger is dry." Running that enumeration honestly surfaced two more genuine, undispositioned production/infra `wce` forms of the exact same class — both hit by Phase 2's substring `rg -i wce` zero-grep, so the ledger is **not** dry with only the three additions:

1. **`wce:update` / `wce:status` / `wce:scroll`** — the production live-preview postMessage protocol prefix (`src/preview/types.ts:9,15,20` union literals; `preview.ts:63,210,213,216`; `usePreview.ts:57,173`; `App.tsx:124`; `startsWith('wce:')` guard). **Invisible to the canonical `wce[a-zA-Z_-]*` enumeration** — the `:` delimiter is outside its char class, so both the iter-4 reconcile and the re-review-2 reconcile structurally could not see it; only a colon-inclusive sweep surfaces it. Rowed boundary-none/atomic/sba-2-1.
2. **`WCE_PM_CAPTURE`** — a Playwright postMessage-capture console-log tag (`tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts:154,217,350`, `kitchen-sink.spec.ts:330,370,435`), sibling of the already-rowed `__wceCapturedPostMessages__`/`__wcePatchedPostMessage__`. Present in the canonical enumeration as `wce_pm_capture` but **overlooked by the re-review-2 reconcile**. Rowed boundary-none/sba-2-2.

**Disposition rationale:** I dispositioned these rather than deferring them because (a) the human's own instruction was to confirm the ledger is dry, and it demonstrably is not without them; (b) they are the identical class to the approved three (undispositioned production/e2e `wce` forms the family-seeded sweeps missed); and (c) leaving known brand strings unrowed right before an ~18,600-occurrence rename would contradict the exhaustiveness contract the whole review chain exists to protect. **Both are beyond the human's literally-named three and warrant explicit ratification at re-review** — if the maker prefers, either can be reverted, but I judged a false "dry" the worse outcome. This is itself a demonstration of `enumerate-then-reconcile-for-completeness-contracts`: the FULL enumeration (not family-seeded sub-sweeps) is what caught them, exactly as the lesson prescribes.

## OPEN-row targets applied

None — the ledger has zero `new_form: OPEN` rows (re-confirmed). All five new targets are mechanically derived from the single-prefix rule (`wce`→`sek`, `wce:`→`sek:`, `WCE_`→`SEK_`).

## Full-enumeration dry confirmation

- **Enumeration method (this round):** repo-root `rg` walk times out, so the included-path set was built with `git ls-files | rg -v '<ledger exclusions>'` → **668 files**, then `rg -oiI 'wce[a-zA-Z_-]*' $(cat files) | tr A-Z a-z | sort -u` → **226 distinct `wce` tokens**, `wpce` → **7**, reconciled row-by-row.
- **Canonical (colon-excluded) reconcile:** surfaced 4 undispositioned tokens — the three named residuals + `wce_pm_capture`. All other 222 map to a row, the consolidated PHPUnit test-var/method-name/temp-prefix tail (incl. `test_wcepro_*_esm_transformation`, `test_wce_yml_*`, `wce_config_*` method names), the Lockfile note (`package-lock.json` hash substrings, e.g. `wcefhra`/`wceok`), the generated-`wce.js`-bundle note (minified regex artifacts like `cf-nqry`), a verified-absent placeholder, or a keep-forever/scope-boundary entry.
- **Colon-inclusive sweep:** `rg -oiI 'wce[:.]…'` surfaced the `wce:*` protocol (now rowed); dotted forms are only the already-rowed `wce.js`/`.wce.yml`; `wpce[:.]…` → 0.
- **cf- / wpce strata:** re-enumerated dry (cf-: `cf-section-editor` complex + `cf-turnstile` keep-forever + documented false positives; wpce: all 7 tokens rowed).
- **Post-edit reconcile:** all five previously-undispositioned tokens now have a ledger row; every distinct token maps to exactly one disposition.

## Ledger updates applied (all inline in `rename-ledger.md`)

- 5 new rename rows (wce stratum ×4, plus `WCE_PM_CAPTURE` in the e2e cluster and `wce_env_path` — 3 to sba-2-1, 2 to sba-2-2).
- PHP↔JS pairs atomic-change group: added `wce-global-sections-edit-form`.
- Task assignment summary: total **117 → 122**; `sba-2-1` **88 → 91**; `sba-2-2` **26 → 28**; `sba-2-3` unchanged (3).
- Sweep Record: appended the iter-5 full canonical reconcile row + the colon-inclusive completeness-sweep row.
- Frontmatter changelog: added the iter-5 entry.
- Row-count reconcile: `rg -c '\| pending \| sba-2-1 \|'`=91, sba-2-2=28, sba-2-3=3 → 122 rename rows + 1 `pending | none` = 123, matching the summary.

## Deferred Findings

None — all residuals (the approved three) fixed; the two additional same-class forms dispositioned (flagged for ratification, not deferred).

## Lesson & Template Changes

**None this round** (none recommended by re-review-2; the human decision confirmed no lesson/template scope). The modified `lessons/index.yaml` and three template files visible in `git status` are the prior iteration's uncommitted work, untouched by this session.

## Progress Documentation

Recorded `progress/session-003.md` (`type: review-fix`, status passed) and registered it in `progress/index.yaml` (total_sessions 2→3, last_session 3).

## Validation

No mechanical gates (markdown-only, empty validations array). Validated by the full-enumeration reconcile above; `git status` shows only `.context/` paths (the sole source-relevant edit this session is `rename-ledger.md`). Did NOT run `git commit` — the orchestrator commits after the documentation step.

## Recommendation

Recommend a **re-review**. The remediation is non-trivial (five added rows, one a completeness discovery) and — critically — **two of the five forms are beyond the human-decision's literally-named three** and were added to satisfy the "confirm the ledger is dry" mandate; those (`wce:*` protocol, `WCE_PM_CAPTURE`) should be explicitly ratified. The full-enumeration reconcile (canonical + colon-inclusive, across all three strata) is now dry. If the re-review's own independent enumeration confirms dryness and the two additional rows are accepted, Phase 2 (sba-2-1/2-2/2-3) is unblocked.

next_step: re-review

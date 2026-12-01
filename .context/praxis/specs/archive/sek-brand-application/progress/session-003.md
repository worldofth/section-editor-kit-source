## Session 003 - 2026-07-09T00:00:00Z

### Task: sba-1-review (review-fix, iteration 2) - Disposition the re-review-2 residual M1 tail on the rename ledger
**Status**: passed
**Type**: review-fix

### What was done

Executed review-fix iteration 2 for the sba-1-review Phase 1 RE-REVIEW (verdict REQUEST_CHANGES — light, additive rows; human decision `human-decision-result-2.md`: "fix all residuals"). Path was inline (markdown-only surface: only `rename-ledger.md` edited). No source code touched, no-rename discipline held. No lesson or template changes this round (none recommended).

Scope was the re-review's three residual undispositioned production/infra `wce` forms, PLUS an explicit human instruction to "re-run the FULL inventory-independent distinct-token enumeration (not family-seeded sub-sweeps) to confirm the ledger is dry."

**The three approved residuals — rowed and live-verified:**
- `wce-global-sections-edit-form` — PHP-emit/JS-read DOM `id` on the global-sections save `<form>` (`AdminPages.php:401` ↔ `global-sections-edit.js:4` ↔ `AdminPagesTest.php:315,317`). Rowed php-js/sba-2-1 and added to the PHP↔JS pairs atomic-change group alongside its `wce_gs_*` form-field siblings.
- `__wcePreviewCleanup` / `wceWindow` / `WceWindow` — production JS-internal window augmentation in `src/preview/preview.ts:38-47,242`. Rowed boundary-none/sba-2-1.
- `wce_env_path` — `$wce_env_path` PHP local in `tests/e2e/mu-plugin/wce-e2e-fixtures.php:13-14`. Rowed boundary-none/sba-2-2.

**Two ADDITIONAL same-class forms surfaced by the mandated full enumeration (beyond the re-review's literally-named three):**
- `wce:update` / `wce:status` / `wce:scroll` — the production live-preview postMessage protocol prefix (`src/preview/types.ts`, `preview.ts`, `usePreview.ts`, `App.tsx`; `startsWith('wce:')` guard). INVISIBLE to the canonical `wce[a-zA-Z_-]*` enumeration (the `:` delimiter is outside its char class) but hit by Phase 2's substring `rg -i wce` zero-grep — found only via a colon-inclusive sweep. Rowed boundary-none/atomic/sba-2-1.
- `WCE_PM_CAPTURE` — a Playwright postMessage-capture console-log tag in two `tests/e2e/premium/*.spec.ts` files. An underscore form present in the canonical enumeration (`wce_pm_capture`) that the re-review-2 reconcile overlooked. Rowed boundary-none/sba-2-2.

Both additional forms are flagged for explicit re-review ratification in `review-fix-result-2.md`; they were dispositioned rather than deferred to honour the human's "confirm the ledger is dry" mandate, since leaving known production/e2e brand strings undispositioned right before an ~18,600-occurrence rename would contradict the ledger's exhaustiveness contract.

Also updated: the PHP↔JS pairs atomic-change group (added `wce-global-sections-edit-form`), the Task assignment summary (total 117→122; sba-2-1 88→91; sba-2-2 26→28), the Sweep Record (appended the iter-5 full canonical reconcile + colon-inclusive sweep rows), and the frontmatter changelog (iter-5 entry).

### Validations

No mechanical gates (markdown-only). Verified by:
- Full inventory-independent enumeration driven by `git ls-files` (the repo-root `rg` walk times out): 668 included-path files → 226 distinct `wce` tokens + 7 `wpce`, reconciled row-by-row. Every token now maps to a row, the consolidated PHPUnit test-var/method-name/temp-prefix tail, the Lockfile note, the generated-`wce.js`-bundle note, a verified-absent placeholder, or a keep-forever/scope-boundary entry.
- Colon-inclusive sweep (`rg -oiI 'wce[:.]…'`) to certify no delimiter-joined form is missed — surfaced only the now-rowed `wce:*` protocol; dotted forms are the already-rowed `wce.js`/`.wce.yml`.
- `cf-` and `wpce` strata re-enumerated: dry (cf- has only the `cf-section-editor` complex + `cf-turnstile` keep-forever + documented `cf-analysis`/generated-bundle false positives).
- Row-count reconcile: `rg -c '\| pending \| sba-2-1 \|'`=91, sba-2-2=28, sba-2-3=3 → 122 rename rows + 1 `pending | none` = 123, matching the summary.
- `git status`: only `.context/` paths changed; the sole source-relevant edit this session is `rename-ledger.md` (the modified lessons/templates are the prior iteration's uncommitted work). Did NOT run `git commit` — the orchestrator commits after the documentation step.

### Lessons Applied

**`enumerate-then-reconcile-for-completeness-contracts`**: applied its core discipline and its sharpest edge — reconciled against the FULL distinct-token enumeration (git-ls-files-driven), NOT family-seeded sub-sweeps, which is precisely how the two additional forms (colon-delimited protocol + the reconcile-overlooked `wce_pm_capture`) were caught. **`spec-assumption-verification`**: every new row's existence and cited locations were live-grep verified before recording.

### Next action

Recommend a re-review (`phase-1-re-review-2.md` or successor per the pipeline). Two of the five added forms are beyond the human's literally-named three (same class, added to satisfy the dryness mandate) and warrant explicit ratification; the full-enumeration reconcile is now dry across all three strata.

---

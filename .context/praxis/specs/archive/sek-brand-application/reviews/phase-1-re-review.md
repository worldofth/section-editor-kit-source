# Code Review: sek-brand-application - Phase 1: Rename ledger (Re-Review, iteration 2)

## Summary

This is the **re-review** (verification pass) after the review-fix that remediated the first review's REQUEST_CHANGES verdict (findings H1/M1/L1, all approved for fix at the human gate, plus one new lesson and two template changes, all approved as written). The remediation lives entirely in the working tree (uncommitted) on top of phase commit `1b43c615`; every changed path is under `.context/` (ledger, lessons index + new detail file, progress index + session-002, three template files, task-folder handoffs). The no-rename discipline held — zero source/config/test/docker/docs files touched.

The remediation is strong and, on the specifics, accurate: I re-verified the highest-blast-radius new rows against live source and every one matches its cited locations exactly (`wce_gs_action`/`_id`/`_list_url` at `AdminPages.php:403-405` ↔ `global-sections-edit.js:41-43`; `wce_preview_post_id`/`_mode` at `PreviewController.php:8,36,37,43,85`; `wcepro-usage-rebuild` at `AdminPages.php:445,808`; `wpce-premium` compose `name:` at `docker/premium-site/docker-compose.yml:1`). M1 and L1 are cleanly resolved. The row count reconciles (88 + 26 + 3 = 117). The new lesson and all three template edits are in place and well-authored.

However, the inventory-independent enumeration re-sweep this re-review exists to run — the exact discipline the remediation just institutionalised as a lesson — reproducibly surfaces a **small residual set of production/infrastructure `wce`-token forms still with no ledger disposition**, of the same class as H1. Most notably `wce-global-sections-edit-form` is a genuine PHP-emit/JS-read DOM-id pair on the very same global-sections save form whose sibling identifiers WERE rowed in iter-4. The systematic bulk of H1 is genuinely closed and every form the original H1 named is now dispositioned; the residual is materially smaller and fully backstopped by Phase 2's zero-grep gate, so this is a **light REQUEST_CHANGES** — additive rows only, mirroring exactly what iter-4 did.

## Re-Review Status

### Previous Findings Verification

| Finding | Previous Severity | Status | Notes |
|---------|------------------|--------|-------|
| H1: inventory-independent completeness gap (class of production/infra `wce`/`wpce` forms with no disposition) | High | PARTIALLY_RESOLVED | 16 new rows added, each live-verified accurate; every form the original H1 named (`wce_gs_action`, the pro `admin/` JS tree, `wce_preview_*`, config-form fields, docker-compose project names, production CSS classes) is now dispositioned. But my independent re-sweep surfaces residual undispositioned production/infra forms of the same class (see M1 below) — the reconcile's own claim "confirmed no further undispositioned siblings" is not fully accurate. Bulk resolved; tail remains. |
| M1: `wce-mass-migration` BEM-block row under-specifies sibling blocks | Medium | RESOLVED | Row (ledger line 73) broadened to explicitly name the `-preview-dialog` (+ `__` elements) and `-handle` sibling blocks, states the literal `wce-mass-migration`→`sek-mass-migration` prefix replace covers all `wce-mass-migration*` identifiers, extends `locations_sample` to the two additional files, and correctly carves out `wce-mass-migration-admin` as a separate php-js mount-id row. |
| L1: Headline "Hit count" not labelled as matching-line count | Low | RESOLVED | Headline counts section (ledger line 26) now states the Hit count is `sum(rg -c)` matching lines, gives the occurrence count (≈2968 for `wce`), and states "the delta is not drift." |

### New Issues from Remediation

No regressions. The 16 added rows are internally consistent (assignments, boundaries, atomic-group memberships), the PHP↔JS pairs atomic-change group was correctly extended, and no existing row was damaged. The one new issue is not a regression but a **residual instance of H1's own class** that the reconcile did not reach (M1 below).

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.../rename-ledger.md` | +16 rows (101→117), M1/L1 edits, atomic-group + summary + sweep-record updates, changelog | WARN — remediation strong and accurate, but a small residual completeness tail of the same class remains (M1) |
| `.../progress/index.yaml` + `session-002.md` | +session-002 (review-fix) | PASS |
| `.../lessons/index.yaml` + `enumerate-then-reconcile-for-completeness-contracts.md` | +1 lesson (total 64→65, weight 2, category process) | PASS |
| `.../templates/evaluator/prompt-markdown-only.md` | +Phase E (Completeness-Contract Enumeration) | PASS |
| `.../templates/generator/audit.md` | +reconcile-companion subsection | PASS |
| `.../templates/composition-diagram.md` | Phase E + reconcile-companion sync (4 entries) | PASS |
| `.../tasks/sba-1-review/handoffs/*` | review-fix / human-decision / review-result handoffs | PASS — audit trail |

All changed paths are under `.context/`; no source/config/test/docker/docs file was touched (scope check PASS — see Validation Results).

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | markdown-only phase; no code changed |
| Lint | N/A | markdown-only phase; no code changed |
| Tests | N/A | markdown-only phase; no code changed |
| Build | N/A | markdown-only phase; no code changed |
| Scope check (remediation diff vs `1b43c615`) | PASS | `git status` shows only `.context/` paths (ledger, lessons, progress, templates, handoffs); zero source/config/test/docker/docs changes — no-rename discipline held |
| Row-count reconcile | PASS | `rg -c '\| pending \| sba-2-1 \|'`=88, sba-2-2=26, sba-2-3=3 → total **117**, matching the updated Task-assignment summary |
| New-row live-verification (spot sample) | PASS | `wce_gs_*` (AdminPages.php:403-405 ↔ global-sections-edit.js:41-43), `wce_preview_post_id`/`_mode` (PreviewController.php:8,36,37,43,85), `wcepro-usage-rebuild` (AdminPages.php:445,808), `wpce-premium` (docker/premium-site/docker-compose.yml:1) all reproduce exactly at cited lines |
| Independent re-sweep (`wce`/`wpce`/`cf-` per stratum) | WARN | `wpce` and `cf-` strata reconcile clean; `wce` stratum surfaces a residual set of undispositioned production/infra forms (see M1) |

## What's Good

- **Every form the original H1 named is now dispositioned, and the new rows are accurate — not merely present.** I re-ran the per-family confirmation greps behind the highest-risk rows and each maps to live source at the cited lines. The `wce_gs_action` php-js pair — the single most dangerous omission in the first review (partial rename silently breaks the global-sections save) — is correctly rowed with both the PHP echo sites and the JS read sites, and added to the PHP↔JS pairs atomic-change group.
- **M1's remediation adopts the right general standard**, not just a spot-fix: it names the prefix-sibling blocks explicitly rather than leaving them to an unstated substring reading, and correctly separates the CSS-only `wce-mass-migration*` block from the `wce-mass-migration-admin` php-js mount id.
- **The lesson is genuinely well-written and correctly scoped** — it distinguishes itself from `spec-assumption-verification` (verify what you assert vs. verify what you failed to assert) and correctly identifies the root cause as reconciliation, not discovery.
- **The template changes are load-bearing and paired correctly**: the generator-side `audit.md` reconcile-companion closes the root cause so the evaluator-side Phase E becomes a confirmation, and the composition-diagram sync keeps both subsection entries and the Template Reference list consistent. This is the right generator-then-evaluator layering.
- **No-rename discipline held again** across the review-fix session — the working tree contains only `.context/` artefacts.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None. (The original H1 is downgraded to PARTIALLY_RESOLVED with the residual carried as M1 below — the systematic class and every named form are resolved; what remains is a small tail, all backstopped by Phase 2 zero-grep, none an uncovered-AND-silent-break.)

### Medium (M)

**M1 — The inventory-independent re-sweep still surfaces a residual set of production/infra `wce`-token forms with no ledger disposition (same class as the original H1).** Running the re-review's defining enumeration (`rg -oiI 'wce[a-zA-Z_-]*' <included-paths> | tr A-Z a-z | sort -u`, reconciled row-by-row against the remediated ledger) leaves three genuine forms unaccounted — each confirmed to have zero mentions anywhere in the ledger:

| Residual form | Where (verified live) | Nature / disposition gap | Practical risk |
|---|---|---|---|
| `wce-global-sections-edit-form` | `wp-component-editor-pro/includes/AdminPages.php:401` echoes `<form id="wce-global-sections-edit-form">`; `admin/global-sections-edit.js:4` reads `getElementById('wce-global-sections-edit-form')`; `tests/AdminPagesTest.php:315,317` asserts it | **Genuine php-js DOM-id pair** on the SAME global-sections save form whose siblings (`wce_gs_action` trio, `wce-gs-save-error`, `wcepro-global-sections-edit` handle) WERE rowed in iter-4. Prefix-covered by the existing `wce-global-sections-edit` slug row (line 144, already php-js/sba-2-1) so a substring replace would catch it — but it is a distinct form in distinct files, not explicitly dispositioned. This is exactly the M1-class unstated-substring reliance the remediation elsewhere resolved. | Low — prefix-covered and same task/commit as the slug row; the atomic hazard bites only on an exact-string (not substring) rename |
| `__wcePreviewCleanup` / `wceWindow` / `WceWindow` | `src/preview/preview.ts:39,44,45,46,47,242` (window-augmentation property + local `const` + TS interface) | **Production JS-internal window augmentation**, boundary `none`. NOT prefix-covered by any existing row (preview.ts's rows are `data-wce-preview`, the `/wce-preview` route, and `[WCE Preview]` — none is a substring of `wceWindow`/`__wcePreviewCleanup`). Genuinely undispositioned; parallels `wce-selector-view`, which iter-4 DID add as a JS-internal production form. | Low — boundary none, single-file, no silent break; Phase 2 zero-grep catches it |
| `wce_env_path` | `tests/e2e/mu-plugin/wce-e2e-fixtures.php:13-14` (`$wce_env_path = getenv(...)`) | PHP local var in the e2e mu-plugin, boundary `none`, single-file. Outside the consolidated PHPUnit test-var row's stated scope ("both plugins' `tests/` trees"; this is `tests/e2e/mu-plugin/`). | Very low — e2e-infra local, moves with the `wce-e2e-fixtures.php` file rename (sba-2-2) |

Root cause: iter-4's sibling-family sub-sweeps (`wce[_-]gs*`, `wce[_-]?pro*`, `wce_preview*`, `wce_*_dir`, `wce-mass-migration*`) were targeted at the families it had already found, so a `wce-global-sections-edit*` family sub-sweep and a `wce.*[Ww]indow` / preview.ts window-augmentation form fell outside them. The reconcile's summary claim ("confirmed no further undispositioned siblings beyond the test-method-name/temp-prefix tail") over-states the result: my independent enumeration — the exact check the new lesson directs the reviewer to run as the last gate — falsifies it for these three.

Fix (additive, cheap, mirrors iter-4): add a row for `wce-global-sections-edit-form` (php-js DOM-id pair, sba-2-1, atomic with the global-sections form group) — or, at minimum, extend the `wce-global-sections-edit` slug row's note to state the prefix replace also covers the form-id in `AdminPages.php`/`global-sections-edit.js`; add a row for the `__wcePreviewCleanup`/`wceWindow`/`WceWindow` preview.ts window-augmentation trio (boundary none, sba-2-1); and disposition `wce_env_path` (boundary none, sba-2-2, or fold into a note on the `wce-e2e-fixtures.php` / `WCE_E2E_FIXTURES_PATH` rows). Re-run the enumerate-then-reconcile sweep to confirm no further residue.

Note on proportionality: this is a Medium, not a High, because none of the three is an uncovered-AND-silent-break form (the one php-js pair is prefix-covered; the other two are boundary-none), and all three are backstopped by Phase 2's zero-grep gate. If the human judges the zero-grep + suite backstops sufficient for a residual of this size, an APPROVE-with-residuals-logged (routed as awareness notes to sba-2-1/sba-2-2) is a defensible alternative to a fourth review-fix cycle.

### Low (L)

None beyond the residual folded into M1.

### Process Observations

#### Common Friction Points

Single implementation task (`sba-1-1`) plus a review-fix session; no cross-task friction. The review-fix process reflection (if present) is not load-bearing for this re-review's verdict. The one systemic observation is the same the first review raised: a targeted sibling-family sweep is only as complete as the families it already knows about — the residual in M1 is precisely a family (`wce-global-sections-edit*`) and a shape (production window augmentation) the targeted sub-sweeps did not enumerate.

#### Effective Patterns

- **The generator-then-evaluator template layering** (audit.md reconcile-companion feeding evaluator Phase E) is the right structural fix — it moves completeness certification to authoring time and makes downstream verification a confirmation. Worth preserving and citing as the reference shape for future completeness-contract deliverables.

#### Prompt Improvement Recommendations

- The new Phase E and audit.md subsection already prescribe the enumerate-then-reconcile discipline. The M1 residual suggests one sharpening for both: the reconcile must be driven by the **full distinct-token enumeration output**, not by targeted per-family sub-sweeps seeded from already-found families — the latter re-introduces the inventory-anchoring failure at a smaller scale (the "families I already know" become the new floor). This is a wording nuance on templates just added; capture it if a future completeness-contract task recurs, not as a standalone change now.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

`sba-1-1` prescribed `spec-assumption-verification` (weight 3); the review-fix session (`session-002`) records `lessons_applied: [enumerate-then-reconcile-for-completeness-contracts, spec-assumption-verification]`.

- **`spec-assumption-verification`**: applied genuinely again in the review-fix — every one of the 16 new rows was live-grep verified before recording, and I independently re-confirmed the highest-risk ones. Confirmed effective. No weight change (consistent with the first review's recommendation).
- **`enumerate-then-reconcile-for-completeness-contracts`** (the new lesson, applied in the same session that created it): the enumeration WAS run and reconciled for the 16 forms, so the lesson was applied — but M1 shows the application was incomplete (the reconcile was seeded from targeted sub-sweeps, not the full distinct-token output for the residual families). This is a good demonstration that the lesson is correct AND that its execution discipline (reconcile against the FULL enumeration, not a family-targeted subset) is the part that must be held exactly.

### Suggested Actions

- **No new lessons.** The M1 residual is not a new pattern — it is an incomplete application of the just-added `enumerate-then-reconcile-for-completeness-contracts` lesson, which already names "reconciled row-by-row" as the bar. No lesson change is warranted; the lesson as written is correct.
- **No weight changes.** `enumerate-then-reconcile-for-completeness-contracts` at weight 2 is appropriately calibrated for a one-occurrence process lesson; `spec-assumption-verification` stays at weight 3.
- **No summary rewrites, deprecations, or merges.** The new lesson correctly distinguishes itself from `spec-assumption-verification` in both the index summary and the detail file's counter-examples section.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

The review-fix step (not a fresh implementation task) carries no `task-creation-result.md` of its own; the assessment carries forward from the first review. The remediation confirms that first review's Section 3 diagnosis was correct: the completeness gap was a missing acceptance step (reconcile-every-distinct-token), not a wrong template selection — and the two approved template changes install exactly that step at both the generator and evaluator surfaces.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| sba-1-1 (review-fix iter-4) | inline review-fix (markdown-only surface) | none new | Remediation applied inline; no pipeline re-run — appropriate for an additive-rows markdown edit |

### Pattern Observations

Single-task phase; the one pattern is the completeness-contract verification shape, now codified in templates. No customisation-in-2+-tasks or context-removal patterns.

- **Handoff/verification format**: the approved template changes (Phase E, audit.md reconcile-companion) are the correct response to the first review's "sample cannot certify exhaustiveness" pattern. Verified present and consistent across both templates and the composition diagram.

### Specific Recommendations

**Recommendation 1** (priority: low)
- **Template**: `templates/evaluator/prompt-markdown-only.md` (Phase E) and `templates/generator/audit.md` (reconcile-companion subsection).
- **Change**: Add one clause to the reconcile step: the reconcile must iterate over the **full distinct-token enumeration output** (`rg -oi '<stem>[a-zA-Z_-]*' | sort -u`), not over targeted per-family sub-sweeps seeded from already-identified families — otherwise the known families become a new inventory floor and the same anchoring failure recurs at smaller scale.
- **Evidence**: this re-review — iter-4's family-targeted sub-sweeps (`wce[_-]gs*`, `wce_preview*`, etc.) reconciled the forms they enumerated but left `wce-global-sections-edit-form`, the `preview.ts` window augmentation, and `wce_env_path` unaccounted, all present in the full distinct-token enumeration.
- **Rationale**: closes the residual failure mode M1 identifies without adding a new template; it is a one-sentence sharpening of a step just added, best applied only if a future completeness-contract task recurs (do not churn the templates now).

---

## Phase 1-Specific Analyses

### Appendix 1 — Independent completeness re-sweep (verification)

Re-ran the per-stratum inventory-independent enumeration over the included paths (excluding `.context/`, `.frameworks/`, `.claude/`, `node_modules`, `dist`, `vendor`, `.git`, `site/web/wp/`, `site/web/app/cache/`, `wordpress-seo/`, `contact-form-7/`), reconciled against the remediated ledger.

- **`cf-` stratum — reconciles clean.** Distinct forms: `cf-section-editor` (+ `__root`, `--preview-active`) all rowed; `cf-nqry`/`cf-analysis` are the documented `acf-analysis` substring false positives; `cf-turnstile` keep-forever. No miss.
- **`wpce` stratum — reconciles clean.** Distinct forms: `wpce`/`wpce-core` (rowed), `wpce_pro` (= `WP_TESTS_LOAD_WPCE_PRO`, rowed), `wpce_text_value` (+ `_filter` test method, rowed hook), `wpce-free`/`wpce-premium` (now rowed iter-4). No miss.
- **`wce` stratum — three residual misses** (M1): `wce-global-sections-edit-form` (php-js DOM-id pair, prefix-covered but undispositioned), `__wcePreviewCleanup`/`wceWindow`/`WceWindow` (production JS-internal, uncovered), `wce_env_path` (e2e local, uncovered). All other distinct `wce` forms reconcile to a row, the consolidated PHPUnit test-var row (test-local vars, temp-dir prefixes, test-method names), a verified-absent placeholder, a keep-forever/excluded entry, or the scope-boundary section. The 16 iter-4 additions all verified live and accurate.

Verdict: the 16 named forms and the systematic H1 class are resolved; a small tail of the same class remains (M1).

### Appendix 2 — Atomic-change-group audit (delta verification)

The PHP↔JS pairs group (ledger line 212) was correctly extended in iter-4 to add the `wce_gs_*` trio, the `wce-pro-rebuild-*` ids, the `wce-section-usage-list` and `wce-mass-migration-admin` mount ids, and the `wce_preview_*` rewrite vars (flagged as boundary-none but atomic with the `/wce-preview` route). Verified against source. **Gap**: the residual `wce-global-sections-edit-form` php-js pair (M1) is a genuine additional member of this group not yet listed — it should join the group when rowed. The handshake group and three-layer env-var group are unchanged from the first review's PASS and were not disturbed.

### Appendix 3 — Task-assignment sanity (delta verification)

Every new row carries exactly one `assigned_task` (14 → sba-2-1, 2 → sba-2-2); no double-assignment introduced. Assignments match the plan's Phase-2 boundaries (runtime identity → sba-2-1; e2e fixtures + docker/infra → sba-2-2). Row-count reconcile confirmed: 88 + 26 + 3 = 117, matching the updated summary. `OPEN` rows remain 0 — no undecided target names to escalate at the human gate. **PASS.**

### Appendix 4 — M1 / L1 fix verification

- **M1 (BEM row)**: ledger line 73 now names the `-preview-dialog` (+ `__` elements) and `-handle` sibling blocks explicitly, states the literal-prefix replace over all `wce-mass-migration*` identifiers, extends `locations_sample` to `MassMigrationPreviewDialog.tsx`/`MassMigrationPage.tsx`, and correctly excludes `wce-mass-migration-admin` (separate php-js row). **RESOLVED.**
- **L1 (headline label)**: ledger line 26 now labels the Hit count as `sum(rg -c)` matching lines, gives the occurrence count (≈2968), and states the delta is not drift. **RESOLVED.**

### Appendix 5 — Lesson & template landing verification

- **Lesson**: `lessons/index.yaml` `total_lessons: 65`; entry `enumerate-then-reconcile-for-completeness-contracts` present (weight 2, category process, summary + file) matching the approved recommendation; detail file well-authored with origin story, applies-when, counter-examples (correctly distinguished from `spec-assumption-verification`), and validation. **PASS.**
- **Evaluator template**: `evaluator/prompt-markdown-only.md` Phase E (Completeness-Contract Enumeration) added at line 327, mandating inventory-INDEPENDENT enumeration with any unaccounted form a blocking finding. **PASS.**
- **Generator template**: `generator/audit.md` reconcile-companion subsection added at line 74, requiring the Sweep Record to show reconciliation not just discovery, with cross-boundary care. **PASS.**
- **Composition diagram**: `composition-diagram.md` synced — Phase E and reconcile-companion added to both subsection bodies and the Template Reference list (4 entries verified). **PASS.**

---

## Recommendation: REQUEST_CHANGES

The remediation is a strong, accurate close of the first review's findings: M1 and L1 are fully RESOLVED, the 16 new rows are each live-verified against source, the row count reconciles, and the approved lesson and three template changes all landed cleanly and are well-authored. Every form the original H1 named is now dispositioned, and the no-rename discipline held.

But the inventory-independent enumeration this re-review is defined to run — the very discipline the remediation institutionalised as a lesson — reproducibly surfaces a **residual set of production/infrastructure `wce`-token forms of the same class as H1, still with no ledger disposition**: `wce-global-sections-edit-form` (a genuine php-js DOM-id pair on the same global-sections save form whose siblings were rowed), the `__wcePreviewCleanup`/`wceWindow`/`WceWindow` production window augmentation in `preview.ts`, and `wce_env_path`. Because the ledger's entire value is its exhaustiveness claim — this is the last gate before Phase 2 renames ~18,600 occurrences against it — signing off with known-undispositioned production forms would contradict the completeness contract the remediation just strengthened.

This is **not BLOCK and not a return to High severity**: none of the three is an uncovered-AND-silent-break (the one php-js pair is prefix-covered; the other two are boundary-none), all are backstopped by Phase 2's zero-grep gate, and the fix is additive and cheap — 2-3 rows plus a re-run of the enumerate-then-reconcile sweep, exactly mirroring iter-4. Run a light review-fix on `sba-1-1` to disposition the M1 residual, then re-review (or, if the human judges the zero-grep + suite backstops sufficient for a residual of this size, APPROVE with the three forms logged as awareness notes to sba-2-1/sba-2-2). Either path is defensible; the residual is small, but it is real and reproducible.

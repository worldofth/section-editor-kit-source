# Code Review: sek-brand-application - Phase 1: Rename ledger

## Summary

Phase 1 has one implementation task, `sba-1-1`, whose sole deliverable is the rename ledger at `.context/praxis/specs/sek-brand-application/rename-ledger.md` — the authorisation contract for Phase 2's shim-free rename of the three legacy strata (`wce`/`WCE`, `wpce`/`WPCE`, `cf-`) into `sek`. The ledger was authored over three generator↔evaluator iterations (98 → 101 rename rows) and passed on iteration 3. It is a genuinely strong artefact: three strata swept separately, every recorded row live-grep verified, four stale research-inventory claims caught and marked verified-absent, several mischaracterised cross-boundary forms corrected, atomic-change groups (handshake / three-layer env / php-js pairs) enumerated with the intentional version-guard duplication preserved, and a target-prefix collision check with quoted evidence.

The review confirms the no-rename discipline and full reproducibility of every headline count and the A1 collision sweep. However, an inventory-**independent** enumeration re-sweep — the deeper pass this review exists to run as the last gate before Phase 2 renames ~18,600 occurrences against this document — surfaces a systematic completeness gap: a class of production and infrastructure `wce`/`wpce`-token forms has no ledger disposition at all, including at least one genuine PHP-emit/JS-read pair and an entire plain-JS admin surface the ledger never references. Because the ledger's own contract is "nothing gets renamed in Phase 2 unless a row here authorises it," these omissions are load-bearing. Recommendation: **REQUEST_CHANGES** — additive rows only, but they must land before the human gate.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.context/praxis/specs/sek-brand-application/rename-ledger.md` | +286 (new) | WARN — strong artefact, but a systematic long-tail completeness gap (H1) |
| `.context/praxis/specs/sek-brand-application/progress/index.yaml` | +14/-6 | PASS — session-001 registered |
| `.context/praxis/specs/sek-brand-application/progress/session-001.md` | +47 (new) | PASS |
| `.context/praxis/specs/sek-brand-application/tasks/index.yaml` | +4/-2 | PASS — sba-1-1 marked passed |
| `.../tasks/sba-1-1/handoffs/*` (10 files) | +705 | PASS — task-folder audit trail |

Phase commit: `1b43c615 [sba-1-1]: docs - Author rename ledger…`. Every path in the commit is under `.context/`; no source, config, test, docker, or docs file was touched (scope check PASS — see Validation Results).

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | markdown-only phase; no code changed (`sba-1-1` validations array empty) |
| Lint | N/A | markdown-only phase; no code changed |
| Tests | N/A | markdown-only phase; no code changed |
| Build | N/A | markdown-only phase; no code changed |
| Scope check (`git show 1b43c615`) | PASS | all 16 changed paths under `.context/`; zero source/config/test/docker/docs changes — no-rename discipline held |
| Reproducibility — headline `wce` | PASS | `rg -i -c wce <globs>` summed = **2787** matching lines / **200** files — exact match to ledger |
| Reproducibility — headline `wpce` | PASS | summed = **111** / **40** files — exact match |
| Reproducibility — headline `cf-section-editor` | PASS | summed = **112** / **33** files — exact match |
| Reproducibility — A1 collision cmd 1 (`\bsek\w*`) | PASS | **0 hits / 0 files** — exact match to ledger's "clean" verdict |
| Reproducibility — composer doubled-backslash sweep | PASS | verified by evaluator-result-3 (`rg -F 'WCE\\Tests'` → 1 hit `composer.json:34`); spot-confirmed |

Note on the headline "Hit count" column: the value 2787 is the sum of `rg -c` **matching-line** counts. An occurrence count (`rg -o | wc -l`) is 2968; both are correct for their respective methods, and the ledger's stated command reproduces 2787 exactly. See L1.

## What's Good

- **Live-verification discipline was real, not claimed.** The four verified-absent forms (`_wce_preview_sections`, `WPCE_VERSION`, `cf-input`, `wceSections`) each carry a reproducible zero-hit command; the iter-3 doubled-backslash composer.json discovery (single-backslash literal matches PHP `namespace` declarations but misses JSON-escaped `"WCE\\Tests\\"`) is a textbook `spec-assumption-verification` catch that went one layer deeper than required, into the generated `vendor/composer/autoload_*.php`.
- **Cross-boundary corrections overturned stale research framing with evidence** — `wceCurrentValues`/`wceYmlPath` correctly demoted from the inventory's "php-js pair" framing to single-language `boundary: none`; the third-party `cf-` collision correctly relocated to `contact-form-7`'s turnstile module, superseding the plan's Phase-1 gotcha which had mislocated it in the Yoast file.
- **The Yoast `.cf-section-editor` MutationObserver consumer is captured** (ledger line 176) with exact line numbers — the plan's sba-2-1 consumer list omits this file, and without the row Phase 2 would silently break the Yoast bridge.
- **Atomic-change groups match the actual source.** The handshake group correctly names the version-guard predicate duplicated at priority 10 (autoload-safety) and priority 20 (user-visible deactivation) and mandates coherent comment-block rewrite over blind find-replace — independently confirmed against `wp-component-editor-pro.php:64-89`.
- **Non-invention held**: 0 `OPEN` rows, every `new_form` traceable to Decisions Register item 2; the two derived targets (composer vendor namespace, `wcepro-*` handle variants) are flagged in-note rather than silently invented.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

**H1 — A class of production/infrastructure `wce`/`wpce`-token forms has no ledger disposition, contradicting the ledger's exhaustiveness contract.**

An inventory-independent per-stratum enumeration (`rg -io 'wce[a-zA-Z_-]*' <included-paths> | fold | sort -u`, plus the `wpce` and `cf-` equivalents) reconciled against the ledger's rows, keep-forever table, verified-absent placeholders, and scope-boundary section surfaces numerous distinct **production** forms with zero disposition — not a row, not consolidated, not verified-absent, not excluded. These are not test-local names (which the consolidated PHPUnit-variable row legitimately catches); they are live runtime/admin/infra identifiers. Highest-signal examples:

| Missed form | Where (verified live) | Nature / hazard | Ledger disposition |
|---|---|---|---|
| `wce_gs_action` | `wp-component-editor-pro/includes/AdminPages.php:403` echoes `<input name="wce_gs_action">`; `wp-component-editor-pro/admin/global-sections-edit.js:41` reads `querySelector('[name="wce_gs_action"]')` | **Genuine php-js pair** — PHP emits, JS reads a form-field name. Partial rename silently breaks the global-sections save form with no compile-time signal — exactly the atomic-change hazard the ledger exists to authorise | **NONE** |
| entire `wp-component-editor-pro/admin/` plain-JS tree (`global-sections-edit.js`, `usage-rebuild.js`) | enqueued pro admin scripts; carry `wce_gs_action`, `wce_gs_id`, `wce_gs_list_url`, `wce-gs-save-error`, `wce-pro-rebuild-button`, `wce-pro-rebuild-progress` | Un-referenced surface — the ledger focuses on the React `src/` tree and never mentions `pro/admin/*.js` | **NONE** |
| `wce_preview_post_id`, `wce_preview_mode` | `PreviewController.php:8,36,37,43,85` (`REWRITE_REDIRECT` rule, `query_vars` filter, `get_query_var`) — 77 occurrences | WP rewrite query vars — the internal backbone of the already-rowed `/wce-preview/{postId}/{mode}` route. Renaming the route row without these breaks the rewrite redirect | **NONE** |
| `wce_sections_dir`, `wce_post_types_dir` | `AdminPages.php:798-799,805-806` (`<input id/name>`) then `:842-843` (`$_POST[...]`) | PHP-emitted HTML form-field name/id round-trip; inconsistent rename breaks the config-editor setup form | **NONE** |
| `wce-empty-state` | `MetaBox.php:29` (PHP-echoed CSS class) + `MetaBoxTest.php` assertion | php-js-ish (PHP emits, test asserts) | **NONE** |
| `wce-section-usage-list` | `src/admin/section-usage-list/*.tsx` + `wp-component-editor-pro/includes/AdminPages.php` | CSS class spanning php↔js; distinct from the rowed `wcepro-section-usage-list` **handle** | **NONE** |
| `wce-selector-view` | `src/components/ComponentSelectorModal.tsx` | production CSS class | **NONE** |
| `wpce-free`, `wpce-premium` | `docker/{free,premium}-site/docker-compose.yml:1` (`name:` — Compose **project name**) | infra identifier (sba-2-2 scope); distinct from the rowed container_names / Traefik labels / `CONTAINER_PREFIX` | **NONE** |
| `wce-kitchen-sink-premium/-free` (+ `__heading/__cta/__body`) | `tests/e2e/fixtures/views/blocks/kitchen-sink-*.blade.php` | e2e fixture CSS classes | **NONE** |
| `wce_extension_registry`, `wce_global_section_data`, `wce-feature-flags`, `wcepro-usage-rebuild` | `wp-component-editor.php` / pro `AdminPages.php` / `vite-plugins/feature-flags.ts` | misc production symbols / asset-handle sibling not listed among the `wcepro-*` handle rows | **NONE** |

Additionally, the `wce-mass-migration` sibling blocks `wce-mass-migration-preview-dialog` (+ elements), `-handle`, `-admin` are covered only by an *unstated* substring reading of the BEM row (see M1).

Root cause: all three prior completeness layers (the generator's broad token sweep, the evaluator's C2 inventory cross-check, and the evaluator's C3 "independent discovery sample") keyed off `research/sek-rename-surface-inventory.md` as the floor — but the inventory itself never names these forms (the pro `admin/` JS tree, the PreviewController rewrite query vars, the config-form field names, the docker-compose project name), so an inventory-anchored check structurally could not surface them. The generator's own process reflection notes the broad `rg -oi '…wce…'` sweep "surfaced the full long tail in a single pass" — but the long tail was not then reconciled row-by-row; consolidation stopped at the forms the inventory had already flagged.

Impact: the ledger's contract — "every distinct legacy identifier form… nothing gets renamed in Phase 2 unless a row here authorises it" — is materially false. At Phase 2 either (a) these forms are left un-renamed and Phase 2's zero-grep gate FAILS and blocks closure, or (b) sba-2-1/sba-2-2 improvise renames the ledger never authorised — including the `wce_gs_action` php-js pair and the `wce_preview_*` rewrite vars, whose partial application is a silent runtime break. This is the precise failure mode the ledger exists to prevent, and this review is the last gate before it.

Severity: High (not Critical — no security/data-loss; Phase 2's downstream zero-grep + `php-test` + `browser` gates are a backstop). Fix is additive: give every enumerated distinct form a disposition (row / consolidation-row membership / verified-absent / excluded), with special care for the php-js and rewrite-var cross-boundary members. The reconciliation table in Appendix 1 lists the forms to disposition.

### Medium (M)

**M1 — The `wce-mass-migration` BEM-block row under-specifies its sibling blocks.** The row (ledger line 69) names `wce-mass-migration__*` with `new_form: sek-mass-migration__*`, note "rename the block name only, keep element/modifier suffixes," and a two-file `locations_sample` (`ScopeHandleSelect.tsx`, `mass-migration.css`). But `wce-mass-migration-preview-dialog` (+ `__delete-banner/__loading/__iframe/…`), `wce-mass-migration-handle`, and `wce-mass-migration-admin` are distinct block names sharing the textual prefix, living in additional files (`MassMigrationPreviewDialog.tsx/.css`, `MassMigrationPage.tsx`, `main.tsx`). A literal `wce-mass-migration`→`sek-mass-migration` substring replace covers them, but the row's `__`-anchored `new_form` and phrasing do not make that explicit, so sba-2-1 could reasonably rename only the `__`-element block and leave the sibling blocks. Fix: broaden the row's note to state the prefix applies to all `wce-mass-migration*` blocks (or add rows), and extend `locations_sample`. (Fold into H1's remediation.)

### Low (L)

**L1 — Headline "Hit count" column is a matching-line count, not labelled as such.** The Headline counts table cites 2787 for `wce`; that is `sum(rg -c)` (matching lines). A Phase-2 operator sanity-checking with `rg -o … | wc -l` gets 2968 (occurrences) and could misread the delta as drift or a regression. The documented command reproduces 2787 exactly, so this is a labelling nicety, not a reproducibility defect. Fix: append "(matching-line count per `rg -c`; occurrence count differs)" to the column header or the section's intro sentence.

### Process Observations

#### Common Friction Points

Only one task in the phase, so "common across tasks" is limited; friction is aggregated from `sba-1-1`'s three reflection files:

- **Quote-anchored `rg -F` silently misses bare-boolean HTML attributes.** `rg -F 'data-wce-sections"'` returned 0 and was briefly read as "form absent"; the real usage is `<div data-wce-sections>` (no `=value`). Resolved by an unquoted retry. (generator reflection 1)
- **Word-boundary env-var checks mask class-name adjacencies.** `rg -w 'WCE_E2E'` correctly returned 0 for a bare env var, but a broad pass was needed to explain *why* (the `WCE_E2E_Post_Search_Handler` class shares the prefix) and produce an auditable absence claim. (generator reflection 1)
- **A wide multi-command `rg` batch with temp-file redirection hit the 120s tool timeout once**, then ran instantly per-command on retry — a redirection/batching hiccup, not slow greps. (generator reflection 1)

#### Effective Patterns

- **Re-running the evaluator's cited `rg` commands verbatim before editing** reproduced byte-identical results with zero pattern iteration (generator reflection 2; evaluator reflection) — a strong evaluator-writes-reproducible-commands / generator-and-reviewer-replay loop.
- **A standalone table-parsing script to re-derive row counts** (rather than counting rows by eye) matched the hand-authored summary first try (generator reflection 2). Worth amplifying as the canonical way to keep the Task-assignment summary honest.
- **Targeted `rg` on a single row instead of a full Read** let the iter-3 evaluator avoid the whole-file truncation prior iterations hit (evaluator reflection).

#### Prompt Improvement Recommendations

- **The completeness verification must be inventory-independent.** All three completeness layers keyed off the research inventory floor, so H1's forms — which the inventory never names — passed through undetected. Both the generator prompt (or `deliverable-structure.md`) and the evaluator prompt should mandate a full distinct-token enumeration per stratum (`rg -io '<stem>[a-zA-Z_-]*' | fold-case | sort -u`) reconciled **row-by-row** against the ledger, with an explicit disposition for every distinct form. Supported by this review's Appendix 1 finding and by the generator's own reflection noting the broad sweep ran but the tail was not reconciled. See Section 3 Recommendations 1 and 2.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

`sba-1-1` prescribed one lesson: **`spec-assumption-verification`** (weight 3).

- **Prescribed**: verify spec-author/inventory assumptions against live source before baking them in.
- **Self-reported** (session-001 "Lessons Applied", generator-result-3): every existence claim live-verified before recording; four inventory claims caught as verified-absent; cross-boundary mischaracterisations corrected; iter-3 re-verified its own iter-2 claim from scratch and went into the generated autoloader.
- **Code evidence confirms** the self-report: the verified-absent commands reproduce (0 hits), the doubled-backslash composer discovery reproduces (evaluator-result-3), the Yoast consumer row and the version-guard duplication match source. The lesson was applied genuinely and effectively — it is the reason the ledger's *recorded* rows are trustworthy.

The gap in H1 is **not** a `spec-assumption-verification` violation: that lesson guards claims you *make*, and a form no source ever named produces no claim to verify. The failure is a distinct discipline — exhaustive enumeration-and-reconcile — that no prescribed lesson covered.

### Suggested Actions

- **New lesson (recommended), weight 2, category `process`: "Enumerate-then-reconcile for completeness contracts."** When a deliverable claims exhaustive coverage of a token/identifier surface (rename ledgers, coverage tables, zero-grep baselines), completeness cannot be established by expanding a prior inventory — the inventory is a floor whose gaps are invisible to any inventory-anchored check. The discipline: run an inventory-independent distinct-token enumeration over the included paths and give every distinct form an explicit disposition, reconciled row-by-row. Evidence: this phase — three completeness layers all keyed off the research inventory and jointly missed the pro `admin/` JS surface, the PreviewController rewrite vars, the config-form field names, and the docker-compose project names. This is adjacent to but distinct from `spec-assumption-verification` (verify what you assert) — it verifies what you *failed to assert*.
- **No weight change to `spec-assumption-verification`** — it performed exactly as intended within its scope; do not overload it with the enumeration concern.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

`sba-1-1` has a `task-creation-result.md` handoff. Assessment:

- **Prompt effectiveness**: Strong on its two named target failure modes — **non-invention** (0 OPEN rows, all targets Decisions-Register-traceable) and **no-rename discipline** (git scope clean across all iterations) both held perfectly. The `generator/audit.md` → no-rename recast and the `deliverable-structure.md` override (drawn from the `field-type-coverage.md` lineage) fit the coverage-table shape well; the evaluator confirmed section order matches the contract verbatim.
- **Prompt issues**: The completeness instruction ("research inventory is a floor not a ceiling; live greps drive the row set; the evaluator independently re-derives a discovery sample") named the right intent but stopped short of an operational **reconcile-every-distinct-token** step. The task-creation handoff even pre-identified "enumeration fatigue … a single-session sonnet generator may under-sample the long tail (asset handles, nonces, data attributes)" and named three completeness layers as the mitigation — but all three layers were inventory-anchored, so the predicted risk materialised (H1) undetected. The mitigation design, not the generator, is the gap.
- **Template catalogue usage**: `generator/audit.md` + `evaluator/prompt-markdown-only.md` were apt selections; the friction is a missing acceptance step, not a wrong template.
- **Validations accuracy**: The empty `validations` array is correct (markdown deliverable). But the evaluator's completeness check (C3 "independent discovery **sample**") was too loose for the highest-blast-radius artefact in the spec — a sample by construction cannot certify exhaustiveness. C6 reproducibility, C1 spot-checks, C2/C4/C5 audits were all sound.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| sba-1-1 | (audit-advisory generator + markdown-only evaluator) | `deliverable-structure.md` overrides audit's default 8-section report shape; evaluator Phase C re-targeted from citation-audit to live-grep row-audit; Phase Po documented-skip (project-bound identifiers) | Deliverable is a coverage table, not a findings report — intentional, well-handled |

### Pattern Observations

Single-task phase, so cross-task patterns are limited; the signal is one systemic issue:

- **Handoff/verification format candidate**: the evaluator's C3 "independent discovery sample" produced insufficient assurance for a completeness-contract deliverable — the sample passed while a systematic class of forms was uncovered. This is the one pattern worth a template change.
- No customisation-in-2+-tasks or context-removal patterns (only one task).

### Specific Recommendations

**Recommendation 1** (priority: high)
- **Template**: the markdown-only / audit **evaluator** prompt (`evaluator/prompt-markdown-only.md`, as adapted in `tasks/sba-1-1/evaluator/prompt.md` Phase C3).
- **Change**: Replace "independent discovery **sample**" with a mandated **full distinct-token enumeration per stratum**, reconciled row-by-row: `rg -io '<stem>[a-zA-Z_-]*' <included-paths> | tr A-Z a-z | sort -u`, then assert every distinct form maps to exactly one disposition (row / named consolidation-row / verified-absent / keep-forever / scope-excluded). Any unaccounted form is a blocking finding.
- **Evidence**: sba-1-1 — C3's sample passed while `wce_gs_action` (php-js pair), the entire `pro/admin/` JS tree, `wce_preview_post_id/_mode`, `wce_sections_dir/_post_types_dir`, `wpce-free/-premium` compose names, and production CSS classes went un-rowed.
- **Rationale**: for a completeness contract, sampling cannot certify exhaustiveness; only enumeration-and-reconcile can, and it is cheap (one sweep per stratum).

**Recommendation 2** (priority: high)
- **Template**: the ledger `deliverable-structure.md` (and equivalently any future coverage-table generator advisory).
- **Change**: Add an explicit acceptance step and a companion artefact: "For each stratum, paste the distinct-token enumeration and mark each token's disposition; the Sweep Record must show the enumeration was reconciled, not just run." Make the "research inventory is a floor" instruction operational by requiring the reconcile output, not just the intent.
- **Evidence**: the generator's process reflection confirms the broad `rg -oi` enumeration ran and "surfaced the full long tail," but the tail was never reconciled to dispositions — the missing step is reconciliation, not discovery.
- **Rationale**: closes H1's root cause at the generator so the evaluator's Recommendation-1 check becomes a confirmation rather than a first detection.

---

## Phase 1-Specific Analyses

### Appendix 1 — Independent completeness re-sweep

Per-stratum inventory-independent enumeration over the included paths (everything except `.context/`, `.frameworks/`, `.claude/`, `node_modules`, `dist`, `vendor`, `.git`, `site/web/wp/`, `site/web/app/cache/`, `wordpress-seo/`, `contact-form-7/`), reconciled against the ledger.

**`wpce` stratum — reconciles clean (one miss).** Distinct forms: `wpce/register_extensions`, `wpce/theme_directory`, `wpce/render_global_section`, `wpce_text_value`, `wpce-core`, `WPCE\Core\` (via `wpce_pro` = `WP_TESTS_LOAD_WPCE_PRO`), custom header fields — all rowed. **Exception**: `wpce-free` / `wpce-premium` (docker-compose `name:` project fields) — **no disposition** → rolled into H1.

**`cf-` stratum — reconciles clean.** `cf-section-editor` (+ `__root`, `--preview-active`) rowed; `cf-analysis` / `cf-nqry` are the documented `acf-analysis` substring false positives; `cf-turnstile` is keep-forever. No miss.

**`wce` stratum — multiple misses.** Reconciliation of the notable un-accounted forms:

| Form | Ledger disposition | Verdict |
|---|---|---|
| `wce_gs_action` (+ `wce_gs_id`, `wce_gs_list_url`) | none | **MISS (php-js pair)** |
| `wce-gs-save-error`, `wce-pro-rebuild-button`, `wce-pro-rebuild-progress` | none | **MISS (pro admin/ JS CSS/IDs)** |
| `wce_preview_post_id`, `wce_preview_mode` | none | **MISS (rewrite query vars)** |
| `wce_sections_dir`, `wce_post_types_dir` | none | **MISS (config-form field names)** |
| `wce-empty-state` | none | **MISS (PHP-echoed class)** |
| `wce-section-usage-list` | none (handle `wcepro-section-usage-list` ≠ this class) | **MISS (php-js class)** |
| `wce-selector-view` | none | **MISS (src class)** |
| `wce-kitchen-sink-premium/-free` (+ elements) | none | **MISS (fixture classes)** |
| `wce_extension_registry`, `wce_global_section_data` | none | **MISS** |
| `wce-feature-flags`, `wcepro-usage-rebuild` | none | **MISS (build/handle)** |
| `wce-mass-migration-preview-dialog/-handle/-admin` | BEM row (substring, unstated) | **PARTIAL — see M1** |
| test-local vars / temp-dir prefixes (`wce-theme-`, `wce-test-`, `wce-ft-*`, `wce_metabox_test_`, …) | consolidated PHPUnit test-var row | ACCOUNTED (catch-all consolidation, defensible) |
| `wCEH`/`wceFhRA`/`wceok` | none (lockfile integrity-hash substrings) | ACCOUNTED (correctly excluded) |

Research-inventory walk: every identifier *named in the inventory* has a ledger disposition (confirmed; matches evaluator C2). The misses above are forms the inventory itself never named — which is exactly why an inventory-anchored check could not catch them.

### Appendix 2 — Atomic-change-group audit

Read `wp-component-editor-pro.php` in full.

- **Free↔pro handshake**: membership matches the file — custom header fields `WPCE requires at least:` / `WPCE tested up to:` (lines 13-14), `Requires Plugins: wp-component-editor` (line 12), `WCE_PRO_REQUIRES_WCE_VERSION` (26), and the version-guard predicate `!defined('WCE_VERSION') || version_compare(WCE_VERSION, WCE_PRO_REQUIRES_WCE_VERSION, '<')` **duplicated at priority 10** (line 66) **and priority 20** (line 83), with the inline comment block (lines 42-58) explaining the intentional duplication. The ledger correctly flags this as preserve-don't-consolidate and mandates coherent comment rewrite (lesson `wp-cross-plugin-hook-contract` context). **PASS.**
- **Three-layer env vars**: `WCE_E2E_FIXTURES` / `WCE_E2E_FIXTURES_PATH` named across all three layers (Playwright host `global-setup.ts`, docker-compose `environment:`, PHP-FPM `yz-custom-pool.conf`); `WCE_E2E_FIXTURES_DIR` correctly excluded with a verified rationale. **PASS.**
- **PHP↔JS pairs**: all listed pairs carry non-`none` boundary values. **PASS for the listed set — but the group is incomplete**: `wce_gs_action` (AdminPages.php ↔ global-sections-edit.js) and the `wce_preview_post_id/_mode` rewrite-var set are genuine cross-boundary members absent from both the pairs group and the ledger entirely (H1).

### Appendix 3 — Task-assignment sanity

- Every rename row carries exactly one `assigned_task` (`sba-2-1`/`sba-2-2`/`sba-2-3`); verified-absent and cross-reference rows carry `none`/`—`. No row is double-assigned. **PASS.**
- Assignments match the plan's Phase-2 boundaries (runtime identity → sba-2-1; docker/env/Playwright/CLI/domain → sba-2-2; docs-prose/console-prefix → sba-2-3), spot-checked against `project-plan.md`. **PASS.**
- Split-form rows (`.wce.yml`, `wce/v1`, `$wceWrapper`, `wce_e2e_test`) carry the split explanation in notes. **PASS.**
- **`OPEN` rows: 0** — confirmed by direct search; the only `OPEN` mentions are the glossary definition and the summary's "0" assertion. No undecided target names to escalate at the human gate. **PASS.**

### Appendix 4 — Keep-forever, consumer, and scope-boundary audit

- **Third-party `cf-`**: `cf-turnstile` verified in `contact-form-7/modules/turnstile/turnstile.php` (evaluator C4; consistent with my `cf-` enumeration showing no other genuine third-party `cf-` class). No project-owned code references it. **PASS.**
- **Yoast consumer**: `src/integrations/yoast/index.ts` `.cf-section-editor` MutationObserver root-lookup is recorded as its own row (ledger line 176) with `:192,201` and the plan-gotcha correction — the omission the plan's sba-2-1 consumer list makes is closed here. **PASS.**
- **Scope boundary**: the "user-facing 'component' vocabulary" section (line 211) exists and names the React identifiers that keep their names — `ComponentCard`, `AddComponentButton`, `ComponentSelectorModal`, `ComponentListItem`, `ComponentGridItem`, `GreyedOutTab`'s `ctaText`, `src/components/` — as the sba-2-1 do-not-touch list. **PASS.**

### Appendix 5 — A1 disposition check

The Target-prefix collision check runs two quoted commands with quoted output: command 1 (`rg -i '\bsek\w*'` over included paths) → 0 hits; command 2 (`rg -F 'sek'`) → 1 file / 4 hits, all the substring inside "Schussek" in `composer.lock`; plus a duplicate-target scan over the ledger's own `new_form` column → none. **Verdict: clean.** I reproduced command 1 verbatim: **0 hits / 0 files** — exact match. The collision check therefore asserts "clean" *with* quoted commands and output (not a bare assertion), so no Medium finding on that axis.

spec.md AVL row **A1** ("Single `sek` prefix absorbs all three strata without collisions") is `Current Status: Pending`, `Validation Method: Ledger authoring + post-rename zero-grep and suite run`. Since the collision check is clean, A1 correctly remains `Pending` — its validation method spans this ledger *plus* Phase 2's zero-grep and suite run, so an unadvanced A1 on a clean ledger is **not** a finding (per the review scope). No collision → A1 not `Challenged`. **PASS.**

---

## Recommendation: REQUEST_CHANGES

The ledger is a strong, well-verified artefact and its no-rename discipline, reproducibility, atomic-change-group modelling, A1 collision evidence, and non-invention all pass cleanly. But it ships one load-bearing defect: **H1**, a systematic completeness gap where a class of production and infrastructure `wce`/`wpce`-token forms — including a genuine PHP-emit/JS-read pair (`wce_gs_action`), an entire un-referenced plain-JS admin surface (`pro/admin/`), the PreviewController rewrite query vars behind an already-rowed route, config-form field names, docker-compose project names, and several production CSS classes — has no ledger disposition. Because the ledger is the authorisation contract and its own claim is that nothing renames in Phase 2 without a row, these omissions would either fail Phase 2's zero-grep gate or force unauthorised improvisation on exactly the cross-boundary forms the ledger exists to protect.

This is not BLOCK: there is no security, data-loss, or crash risk in the artefact itself, and Phase 2 has downstream zero-grep + `php-test` + `browser` backstops. But it must be fixed before the human gate and before Phase 2 dispatches — the remediation is additive (disposition every enumerated distinct form per Appendix 1, resolve M1's BEM-block scope, and the L1 label nicety), and should be re-verified with the inventory-independent enumeration this review recommends institutionalising (Section 3, Recommendations 1-2). Run review-fix against sba-1-1 to close H1/M1/L1, then re-review.

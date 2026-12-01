# Code Review: sek-brand-application - Phase 7: Voice Pass

## Summary

Phase 7 is the voice pass over the Phase 3 string stores. Two implementation tasks landed:

- **sba-7-1 (violation closure)** closed the terminology/punctuation violation list over the ten stores across four families (component → section vocabulary including ddp-05's exact "Add a section"; Content Types → unhyphenated post-type vocabulary; the WCE survivor `installProCta` renamed to "Install Section Editor Kit Pro"; em dashes removed from prose under a glyph-vs-prose discriminator). Store keys and PHP method names encoding old vocabulary renamed in lockstep with ~10 consumer files. Passed iter-1 clean.
- **sba-7-2 (expressive-tier rewrite)** rewrote the caregiver moments against voice.yaml + rules.json (toasts, lost-values panel, save validator, reconciliation/migration-failure copy, empty states, upsell), plus the routed straggler in `useMigrationFailureDrain.ts` (extracting inline copy including a raw `JSON.stringify(rule)`). It failed at the three-iteration guardrail on recurring completeness-sweep gaps, then recovered on a human-extended iter-4 that closed both residual findings (`noChangesYet`, `preflightErrorMessage`) with independent per-key re-enumeration (164/164 keys).

The copy itself is high quality: the register lands, the recovery/truthfulness claims are backed by the actual data paths, the wire-contract stop-line held byte-for-byte, and the functional tier did not gain ceremony. **However**, the full Playwright run (this review's phase-exit proof) surfaces exactly the failure class the review prompt warned about: **four e2e specs across both sites carry stale assertions that the tasks' scoped/skipped Playwright dispatches never exercised** — three premium specs locate the add-section button by its pre-rename `/add component/i` text (broken by sba-7-1), and one free spec hardcodes the pre-rewrite migration-failure toast copy (broken by sba-7-2). Both are Phase-7-caused regressions in specs that were not updated in lockstep. Per `test-failures-never-out-of-scope` (weight 5), a red gate at phase exit is fail-eligible and cannot be waved through.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| src/strings/editor.ts | +96/- | PASS — key renames (7-1) + expressive rewrites (7-2); all reconcile |
| src/strings/validation.ts | +11/- | PASS — only `cannotSaveAlert` rewritten (truthfulness-pinned); four `validateRule()` defaults byte-identical |
| src/strings/fields.ts | +2/- | PASS — single em-dash→colon fix; `menuLocationsSuffix` glyph kept |
| src/admin/mass-migration/strings.ts | +70/- | PASS — post-type vocabulary (7-1) + reconciliation rewrites + `formatFailureReason` straggler (7-2); wire discriminator untouched |
| src/hooks/useMigrationFailureDrain.ts | +7/-  | PASS — straggler extraction; `JSON.stringify` removed; behaviour unchanged |
| src/admin/mass-migration/MassMigrationPage.tsx | +4/- | PASS — one line: raw `f.reason` → `formatFailureReason(f.reason)` |
| section-editor-kit/includes/Strings.php | +46/- | PASS — 4 method renames + values, hyphenation, discovered `noConfigFoundForPostType` fix, em-dash colons |
| section-editor-kit-pro/includes/Strings.php | +2/- | PASS — `massMigrationDescription` content-type → post-type |
| section-editor-kit/includes/AdminPages.php | +10/- | PASS — 5 call sites threaded to renamed methods |
| cli/lib/strings.js | +9/- | PASS — "section component" → "section" ×2, blade template colon |
| 8 `.tsx` consumers | small | PASS — renamed keys threaded; type-check green |
| 20 Vitest/PHPUnit test files | ~ | PASS — updated in lockstep, update-don't-weaken |
| tests/e2e/premium/mass-migration-admin.spec.ts | +14/- | PASS — the one e2e spec updated in lockstep |
| **tests/e2e/premium/kitchen-sink.spec.ts** | **untouched** | **FAIL — asserts `/add component/i` button (now "Add a section")** |
| **tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts** | **untouched** | **FAIL — same `/add component/i` locator** |
| **tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts** | **untouched** | **FAIL — same `/add component/i` locator** |
| **tests/e2e/free/migrations-per-page.spec.ts** | **untouched** | **FAIL — hardcodes old migration-failure toast copy** |

## Validation Results

Every command captured via logfile + `$?`. Docker preflight ran green (free brought up, both sites `isAccessible` 200). Both bundles rebuilt fresh before Playwright.

| Check | Command | Status | Notes |
|-------|---------|--------|-------|
| Type-check | `npm run type-check` | PASS | exit 0 |
| Lint | `npm run lint` | PASS | exit 0 |
| Config lint | `npm run lint:config` | PASS | exit 0 |
| Config lint (field-types) | `npm run lint:config:field-types` | PASS | exit 0 |
| Schema freshness | `npm run check:schema` | PASS | exit 0 |
| Token freshness | `npm run check:tokens` | PASS | exit 0 |
| Vitest | `npm run test --` | PASS | 131 files / 2053 tests, exit 0 |
| Build free | `npm run build:free` | PASS | exit 0 |
| Build premium | `npm run build:premium` | PASS | exit 0 |
| PHPUnit (both) | `make test` | PASS | free 467 tests (1 baseline skip); premium 261 tests, exit 0 |
| CLI suite | `cd cli && npm test` | PASS | 6 files / 51 tests, exit 0 |
| **Playwright spot-check-free** | `--project=spot-check-free` | **FAIL** | 24 passed / **1 failed** / 2 skipped — `migrations-per-page.spec.ts:356` stale toast copy |
| **Playwright spot-check-premium** | `--project=spot-check-premium` (isolated) | **FAIL** | 30 passed / **3 failed** — kitchen-sink:296, spot-check-live-preview-fragment-update:116, spot-check-relational-dropdown-data-refresh:57, all on the `/add component/i` locator |

Note on the premium run: an initial concurrent run of both projects showed 7 premium failures; four of those (net::ERR_NETWORK_CHANGED, `rest_no_route` 404, mu-plugin-missing teardown) were Docker-contention artifacts from running both suites against shared containers simultaneously and did **not** reproduce in the isolated re-run. The 3 remaining `/add component/i` failures reproduce deterministically and are Phase-7-caused. The free run was clean apart from its one deterministic copy failure.

## What's Good

- **The register lands, and it is honest.** The rewritten caregiver copy carries claim-first / care-as-equipping / first-person-ownership without manufactured enthusiasm, and every recovery claim is backed by a real data path. The migration-failure toast's "so the value stays where it was" traces cleanly through `runner.ts::migrateAfterReconcile` (both failure branches `appendFailure(...)` then `continue`, never touching source deletion). The lost-values `inactiveFieldsDescription` "value comes back automatically" is real reconciliation behaviour. The `cannotSaveAlert` truthfulness pin was honoured exactly: the surface genuinely blocks (`event.preventDefault()` at `SaveValidator.tsx:60`), so the copy names why and equips without dressing a hard gate as safe-to-fail.
- **The wire-contract stop-line held byte-for-byte.** The `'section' | 'content-type'` discriminator (7 occurrences), the `content-types-ranked` REST route, `content_types` response key, `content-type=` query params, CSS class fragments, and the `sek-config-content-types` menu slug are all unchanged in the phase diff — verified no `+`/`-` line touches any of them.
- **Functional tier did not gain ceremony (negative direction).** The four `validateRule()` defaults are byte-identical; `ValidationContext.tsx`/`.test.tsx` are absent from the diff; aria-labels, placeholders, and table headers were left matter-of-fact.
- **Straggler extraction was the right call.** Pulling the inline `JSON.stringify(rule)` off the hook and onto the store closed a live ddp-03 violation the plan explicitly flagged; `rg 'JSON.stringify' useMigrationFailureDrain.ts` now exits 1.
- **The iter-4 recovery discipline is exemplary.** The 164/164 per-key re-enumeration, the render-site re-derivation of `acceptFailedFallback`/`deleteValueFailedFallback`/`submitFailedFallback` (table-cell status words, correctly `kept`), and the explicit retirement of the stale Deviation 3 rationale are all model completeness-contract work.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

**H1 — Three premium e2e specs locate the add-section button by its pre-rename `/add component/i` text; sba-7-1's rename to "Add a section" leaves them failing at phase exit.**

`tests/e2e/premium/kitchen-sink.spec.ts:390`, `spot-check-live-preview-fragment-update.spec.ts:279`, and `spot-check-relational-dropdown-data-refresh.spec.ts:142` each define:

```ts
const addComponentButton = page.getByRole('button', { name: /add component/i }).first();
await expect(addComponentButton).toBeVisible({ timeout: 5_000 });
```

sba-7-1 renamed the button copy (`addComponentText`/`addComponentLabel` → `addSectionText: 'Add a section'` / `addASectionLabel: 'Add a section'`) and threaded the change through `AddComponentButton.tsx` / `InsertionPoint.tsx`. The rendered button's accessible name is now "Add a section", which `/add component/i` cannot match, so `toBeVisible` times out and the test cannot proceed. All three reproduce deterministically in an isolated premium run (30 passed / 3 failed), while 30 other premium tests — including ones that fully load the editor (mass-migration-admin, kitchen-sink Chain 4) — pass, confirming this is the stale locator and not an editor-load problem. None of the three specs is in the phase-7 diff. sba-7-1's scoped Playwright dispatch covered only the three premium mass-migration/content-type specs, and its evaluator explicitly reasoned "no diff-touched spec asserts editor strings outside the three named specs" — but a button-copy rename is asserted by specs that were never diff-touched, which the diff-touched heuristic cannot see. Failure scenario: at `1d7b5699` (pre-Phase-7) these specs passed; after the rename they fail. Fix: update the locator in all three specs to the new label (`/add a section/i`), in lockstep, as `test-failures-never-out-of-scope` requires.

**H2 — `tests/e2e/free/migrations-per-page.spec.ts` hardcodes the pre-rewrite migration-failure toast copy; sba-7-2's straggler rewrite leaves it failing at phase exit.**

Line 384:

```ts
const expectedToastText = 'Migration failed: target path `nonexistent_path` does not exist in the current config.';
```

sba-7-2's straggler extraction rewrote this toast (`useMigrationFailureDrain` → `editorStrings.migrationFailedTargetMissing`) to `` `Migration failed${sectionContext}: target field \`${to}\` isn't in the current config, so the value stays where it was.` ``. The rendered toast now reads "target field … isn't in the current config, so the value stays where it was.", so `getByText(expectedToastText)` finds nothing and `toBeVisible` times out (`spot-check-free`: 24 passed / 1 failed / 2 skipped). The spec is not in the phase-7 diff. sba-7-2's Vitest unit test `useMigrationFailureDrain.test.ts` WAS updated in lockstep (6 assertions), but the e2e spec was not — the generator's `tests/e2e/` sweep searched for the source-form candidate literals (which contain the `${to}` placeholder) and for iter-4's two literals, and never matched this spec, which hardcodes a concrete `nonexistent_path` value. The iter-4 evaluator therefore skipped the Playwright dispatch entirely ("no e2e-asserted string changed"), which was incorrect for the straggler rewrite committed back in iter-1. Failure scenario: pre-Phase-7 the spec passed against the old toast; after the rewrite it fails. Fix: update line 384 to the new copy.

Both H1 and H2 are the same root class — a string change (rename or rewrite) breaking e2e assertions in specs that assert the string by value but are not themselves edited — and both are the precise "stale assertion surviving the scoped dispatches surfaces exactly here" case the review prompt's Appendix D anticipated. Neither is a defect in shipped behaviour or copy (both are correct and truthful); the defect is the un-updated tests and the phase's red exit gate.

### Medium (M)

**M1 — sba-7-2's documentation steps (sessions 027 and 028) assert spec.md "has no Assumption Validation Log section" — it does; the false premise voids the AVL audit and can propagate to Phase 8's doc step.**

`session-027.md:84-86` ("The spec file … does not have an Assumption Validation Log section. This step is skipped.") and `session-028.md:148-150` ("The spec's sek-brand-application/spec.md has no Assumption Validation Log section. Step 3a skipped.") both state the AVL is absent, but spec.md carries a full Assumption Validation Log (A1–A8, lines 59–71). By contrast, sba-7-1's session-026 handled it correctly (lines 108–110: reviewed the log, noted A6/A7 remain Pending, A7 accruing, no status change this phase). No assumption row actually closes in Phase 7 (the voice pass is copy-only; A7's amber-by-absence accrues no new colour evidence here), so **no AVL edit was required** and the impact is nil this phase — hence Medium, not High. But the audit resting on a false "section absent" premise is a documentation-quality defect; the phase-review lesson `phase-review-format-drift` shows downstream doc steps pattern-match on predecessors, so Phase 8's documentation (which must engage A6/A7 substantively) should not inherit the "no AVL" claim. Fix: correct the two sessions' AVL-audit lines to reflect the real log and the "no row closes this phase" disposition.

### Low (L)

**L1 — sba-7-2's task-index `deviations` array (2 rows) diverges from the handoffs' recorded deviations (6 rows).** The index lists only the two `budget_counted: true` deviations (methodology gap, voice-register inconsistency). The Phase-8-bound observations — the `cannotSaveAlert` truthfulness/behaviour conflict, the `formatFailureReason` straggler, the `scopeHandleErrorMessage` register judgment — live only in the handoffs and session-028 prose. This is defensible convention (the index tracks budget-counted deviations), and the load-bearing `cannotSaveAlert` observation **did** survive into session-028:146 where sba-8-1 will find it (verified — not a dropped observation). Noted only so the divergence is a conscious convention, not an accident.

**L2 — `formatFailureReason`'s default branch returns the raw `reason` string for unknown reason codes.** This is a deliberate forward-compat fallback (only `target-missing`/`target-is-array` are emitted by the v1 runner), mirroring the TS/PHP `REASON_SOURCE_MISSING` pattern. In v1 the raw-string path is unreachable, so no raw enum ever reaches the editor; acceptable as written. Flagged only so a future reason-code addition remembers to add a formatted case rather than leaning on the raw fallback (which would re-introduce a mild ddp-03 smell).

### Process Observations

#### Common Friction Points

- **The completeness contract fought the sweep heuristic three times in sba-7-2, and the e2e surface is where it finally escaped.** Iter-1→3 each used a narrower search pattern (token-literal grep → call-site grep → category-blanket) and each missed a gap a later evaluator caught. Iter-4's per-key enumeration closed the in-store gaps — but the *e2e* surface was never brought under the same discipline, which is why H1/H2 slipped past all four iterations and both task evaluators.
- **The "diff-touched spec" scoping heuristic is blind to value-asserting specs.** Both sba-7-1 and sba-7-2 scoped (or skipped) their Playwright dispatch by which spec *files* the diff touched, plus a literal `rg -F` sweep of `tests/e2e/`. A rename/rewrite changes a string that untouched specs assert by value (H1 via a regex locator, H2 via a concrete-valued literal that the source-form `${to}` sweep can't match). The heuristic structurally cannot catch these.

#### Effective Patterns

- **Live-source truthfulness verification held on both sides.** Generator and evaluator repeatedly read the render sites and data paths at HEAD (HistoryContext push path, `goToEntry`, the preflight guard, `migrateAfterReconcile`) rather than trusting paraphrase — this review independently reproduced each and found them accurate.
- **Update-don't-weaken was respected everywhere it was applied.** No Vitest/PHPUnit test was deleted or loosened; `ConfigFileManagerTest.php`'s byte-pins are untouched (zero diff); the one behavioural test change (`InsertionPoint.test.tsx` `within(dialog)` scoping) strengthens the assertion.

#### Prompt Improvement Recommendations

- The evaluator prompt's Playwright-dispatch trigger should key on **the changed string values swept across the whole `tests/e2e/` tree by stable substring** (not by diff-touched spec files and not by full interpolated literals). See Section 3, Recommendation 2.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**sba-7-1** — prescribed `[sweep-table-in-handoff, handoff-runtime-read, test-failures-never-out-of-scope, enumerate-then-reconcile-for-completeness-contracts, refactors-replace, out-of-scope-validation]`.
- `sweep-table-in-handoff` (w3): applied well — the four-family candidate/disposition/reason table is complete for the *store* surface, and this review's independent re-sweep reconciles every hit. But the sweep's scope stopped at the ten stores + a `rg -F` of `tests/e2e/`; the table does not enumerate e2e-asserting specs by the changed string value, which is why H1 escaped. The lesson held for what it covered; its *boundary* is the gap.
- `handoff-runtime-read` (w5), `refactors-replace` (w3), `out-of-scope-validation` (w3): confirmed by code — Phase-3 stores read at Step 0, every value change a term/punctuation swap with structure preserved, wire contracts left byte-identical.
- `test-failures-never-out-of-scope` (w5): applied for Vitest/PHPUnit/CLI (in-scope fixes made in-diff), but **not** carried to the e2e surface the rename affects — the very lesson H1 violates.

**sba-7-2** — no prescribed lessons (Phase 7 deliberately carries none; the voice gate is evaluator judgement).
- `enumerate-then-reconcile-for-completeness-contracts` (w3) and `handoff-runtime-read` (w5): applied fully at iter-4 for the *store* keys (164/164). The same lesson, applied to the e2e surface, would have caught H2.
- `test-failures-never-out-of-scope` (w5): green for the mechanical + Vitest gates, but the phase-exit Playwright surface was skipped and is red.

Net: the prescribed lessons were genuinely applied within the store surface; the systemic miss is that neither task extended the completeness/lockstep discipline to the **e2e assertion surface** for a string change.

### Suggested Actions

- **New lesson candidate (recommend authoring): `string-rename-breaks-value-asserting-e2e-specs`** (category testing, suggested weight 3). When a task renames or rewrites a user-facing string, e2e specs that assert that string *by value* — via `getByText`/`getByRole({name})` regex locators or concrete-valued literals — break even though the spec file is not diff-touched. The lockstep sweep must therefore search the whole e2e tree by a **stable substring of the changed value** (not by diff-touched files, and not by the source-form interpolated literal, which won't match a spec that hardcodes a concrete argument). Evidence: H1 (three premium specs, `/add component/i`) and H2 (one free spec, concrete `nonexistent_path` literal) both slipped past a `rg -F` sweep that used diff-touched-file scoping and source-form literals. This is arguably a sharpening of `enumerate-then-reconcile-for-completeness-contracts` onto the e2e surface rather than a wholly new lesson — either framing is defensible; I lean to a distinct testing-category lesson because the failure mode (regex locators and concrete-argument literals defeating a full-literal grep) is specific and mechanical enough to be actionable on its own.
- **Wire-contract exemption (Section-2 lead from the prompt):** this phase demonstrated a clean vocabulary sweep with a named code-surface stop-line, held byte-for-byte. As the prompt notes, sba-2's ledger already carried `keep-forever` rows as a sibling shape. I do **not** recommend a new lesson: this is one more instance of the same "sweep-with-an-exemption-class" pattern, well within `out-of-scope-validation` + `sweep-table-in-handoff`. A one-line note in `sweep-table-in-handoff`'s detail file that "exempt-wire-contract" is a first-class disposition class alongside "exempt-code-surface" would be the most it warrants — optional.
- **Glyph-vs-prose punctuation discriminator:** one instance this phase (the em-dash pass). Below the codification threshold; a catalogue-note at most (see Section 3), not a lesson.
- **`sweep-table-in-handoff` application quality:** the evaluator's independent reconciliation did *not* catch a table gap on the store surface (the table was complete there), but neither task's sweep contract reached the e2e surface. No weight change; the signal routes to the new-lesson candidate above rather than to this lesson.
- No deprecations or merges suggested.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**sba-7-1** (`generator/general.md` + refactor.md sweep discipline; `evaluator/prompt.md` Playwright-Dispatch Variant; `documentation/deviation.md`).
- *Prompt effectiveness:* high for the store surface — the four-family sweep, the pinned wire-contract exemption, the glyph-vs-prose discriminator, and the human-approved key-rename map all produced exactly the intended output, with the collision (`addComponentLabel` → `addASectionLabel`) caught by live-read as designed.
- *Prompt issue (traceable to H1):* the evaluator's Playwright-Dispatch Variant was scoped to "the premium mass-migration/content-type specs whose assertions change (plus any diff-touched spec)." That scoping is blind to editor-string renames asserted by non-diff-touched specs. The task-creation-result even reasoned that the Vitest integration tests "assert add-section flow strings at one remove" and routed discovery "through per-literal rg sweeps rather than a fixed file list" — but the per-literal sweep was over stores + `rg -F tests/e2e/`, and a regex locator (`/add component/i`) is not a literal a value-sweep hits.
- *Validations accuracy:* the mechanical set was right; the e2e coverage rule was the miss.

**sba-7-2** (`generator/general.md` as a voice-copywriting brief; `evaluator/prompt.md` with a first-class Voice Judgement phase; `documentation/deviation.md`).
- *Prompt effectiveness:* the Voice Judgement gate worked — it caught real completeness gaps across three iterations and forced the correct recovery. The truthfulness pin and the do-not-rewrite containment list were followed precisely.
- *Prompt issue (traceable to H2):* the conditional Playwright dispatch is gated on "the generator's e2e decision rows," and the generator's e2e sweep used source-form literals (`${to}`) + iter-4's two literals, so the migration-toast spec never surfaced and the dispatch was skipped. The gate needs a value-substring sweep, not a decision-row-from-literal-sweep.
- *Validations accuracy:* Vitest lockstep for the straggler was correct and complete; the e2e lockstep for the same straggler was missing.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| sba-7-1 | templates/base/standard-pipeline.yaml | 8 (sweep discipline, key-rename pins, wire-contract exemption, glyph discriminator, post-type hyphenation, scoped Playwright variant, expanded validations, register containment) | Generator = general.md + refactor.md sweep overlay; evaluator = Playwright-Dispatch Variant |
| sba-7-2 | templates/base/standard-pipeline.yaml | 6 (voice-copywriting brief, truthfulness pin, straggler routing, functional-tier containment, Voice Judgement gate, expanded validations) | Generator = general.md reshaped into a copywriting brief (no catalogue template covers this) |

### Pattern Observations

- **Customisation candidate (2/2 tasks):** both tasks hand-built their Playwright-dispatch scoping into the evaluator prompt, and both scopings share the same blind spot (diff-touched-file / literal-sweep). A reusable evaluator sub-pattern for "string-change e2e lockstep" is warranted.
- **Handoff format:** the rewrite table and sweep table are strong Phase-8 surfaces and downstream-parseable; no format problem. Their *scope* (stores only) is the gap, addressed by the recommendations below rather than a format change.
- **Context removal / optional step:** none observed.

### Specific Recommendations

**Recommendation 1** (priority: low)
- **Template:** `templates/generator/voice-rewrite.md` (new) — or a note in `generator/general.md`'s selection guidance.
- **Change:** sba-7-2's creation handoff flagged that no catalogue template covers copywriting-over-stores, and general.md was reshaped into a voice brief. This is the **first** instance; the three-instance codification threshold is not met. Record a catalogue-note pointing at sba-7-2's reshape as the reference shape, to be promoted to a real `voice-rewrite.md` template only if the marketing-framework spec produces a second/third instance. Do not create the template now.
- **Evidence:** sba-7-2 manifest customisation #1; task-creation-result §"Template catalogue patterns referenced".
- **Rationale:** premature templating of a one-off invites drift; a note preserves the signal without the cost.

**Recommendation 2** (priority: high)
- **Template:** `templates/evaluator/prompt.md` — the Playwright-Dispatch Variant / conditional-dispatch section.
- **Change:** replace the "diff-touched spec files + generator e2e decision rows" dispatch trigger with a **changed-value substring sweep**: for every user-facing string whose *value* changed in the diff, extract a stable substring (excluding interpolation placeholders) and `rg` it across the entire `tests/e2e/` tree; any spec that matches is added to the dispatch set even if its file is untouched, and regex-locator forms (`getByRole({ name: /…/ })`, `getByText(/…/)`) are searched by the human-readable stem, not just full literals. Make a non-empty match set force a dispatch (overriding a "no e2e-asserted string changed" skip).
- **Evidence:** sba-7-1's dispatch (3 specs) missed kitchen-sink / spot-check-live-preview / spot-check-relational (H1); sba-7-2's dispatch was skipped entirely and missed migrations-per-page (H2). Both misses trace directly to the file-scoped / full-literal trigger.
- **Rationale:** this is the mechanical fix that would have surfaced H1 and H2 at task time instead of at the phase boundary, and it generalises to every future rename/rewrite phase.

**Recommendation 3** (priority: low)
- **Template:** `templates/documentation/deviation.md` — the Assumption-Validation-Log audit step.
- **Change:** instruct the doc step to *confirm the AVL's presence by reading spec.md* before recording "no AVL section," and to state the per-phase disposition ("no row closes this phase; A_n accrues/does not accrue") rather than skipping on an absence claim.
- **Evidence:** sessions 027 and 028 both falsely recorded "no AVL section" (M1); session 026 did it correctly, so the template can carry the right shape.
- **Rationale:** prevents the false-absence claim propagating to Phase 8's doc step, which must engage A6/A7 substantively.

---

## Phase 7-Specific Analyses

### Appendix A — Independent Voice Spot-Read + Truthfulness Check

Stratified sample, judged against voice.yaml (tone-by-context, signature, spectra) and rules.json directly, reading each live value from the store (not the handoff quote):

| Surface | Key (live value) | Answers to | Verdict | Reasoning |
|---|---|---|---|---|
| Toast (fix) | `copyFailed` = "Couldn't copy to clipboard" | ddp-07 / `toast` | PASS | Owns the failure first person, no passive-apology opener; matches the sibling "Couldn't X" idiom. |
| Toast (kept) | `previewUpdateFailed` = "Preview update failed" | ddp-07 / `toast` | PASS | Claim-first; a 2px inline strip with no room for an equip clause; next edit auto-retries. Keeping it is correct, not a flat miss. |
| Lost-values (fix) | `inactiveFieldsDescription` = "Lost values from fields that aren't in the current config. Re-add a field with the same handle and its value comes back automatically. …" | ddp-13 / `inactive-fields-panel` | PASS | Leads with recovery, names the mechanism (re-add same handle → value returns), canonical terms "lost values"/"handle". Truthfulness verified below. |
| Save validator (fix, pin) | `cannotSaveAlert` = "Cannot save: every section needs a label and a handle to work as a config. … Add the missing values, then save again." | ddp-10 / `save-validator` | PASS | Claim-first, names *why*, equips — and correctly does **not** claim safe-to-fail on a genuinely blocking surface. Honest. |
| Reconciliation / migration-failure (straggler, rewritten) | `migrationFailedTargetMissing` = "Migration failed{ctx}: target field \`{to}\` isn't in the current config, so the value stays where it was." | ddp-03 / `reconciliation-surfaces` | PASS | Owns it, names the mechanism, protects the work; no `JSON.stringify`. Truthfulness verified below. |
| Reconciliation (fix) | `errorFragmentBannerText` = "Preview unavailable: the template is missing or failed to render. The pending change itself is unaffected." | ddp-03 | PASS | Claim + what-it-means + protect-the-work; register now consistent across all four `{fetchError}`-slot siblings. |
| Empty state (fix) | `noChangesYet` = "No changes yet. Edits you make appear here, so you can jump back to any point." | ddp-06 / `empty-states-onboarding` | PASS | Shows the shape then predicts; both sub-claims verified against HistoryContext push + `goToEntry`. Register-consistent with its siblings. |
| Upsell (kept) | `globalSectionsUpsellDescription` = "Reusable section content edited in one place, referenced from many pages." | ddp-11 register / `button` | PASS | Grounded specificity, no hype-lift, no banned terms. Correct to keep. |

No named-rule violation found in the sample; the copy carries the register and the `kept` calls are defensible surface-fit judgements, not flat misses. The one documented taste call (`scopeHandleErrorMessage` "Could not load…" vs the "Couldn't" idiom, kept to avoid an e2e touch) is claim-first, non-passive, and equips — a lexical variant, not a violation. I concur with `kept`; it is correctly routed to Phase 8 as a maker call.

**Truthfulness trace (mandatory).** Target claim: the migration-failure toasts' "so the value stays where it was". Traced `src/lib/migrations/runner.ts::migrateAfterReconcile` (lines 217–284): on `REASON_TARGET_MISSING` (257–259) and `REASON_TARGET_IS_ARRAY` (262–264) the code calls `appendFailure(...)` then `continue`s. Source deletion (`deleteAtPath` / `deleteAtPathFromLostValues`) happens **only** after a successful apply (267–273) or on a delete rule (276–280). On a failed move the source value is left exactly where reconciliation placed it (in `values` or `lostValues`). The claim is true, not reassurance-by-assertion. Cross-checked the `cannotSaveAlert` blocking basis: `SaveValidator.tsx:60-61` runs `event.preventDefault()` then `window.alert(cannotSaveAlert(...))` — genuinely blocking, and the copy correctly does not promise safe-to-fail. The behaviour-vs-copy `cannotSaveAlert` observation recorded for Phase 8 survives into the handoffs (generator-result-1/4 Deviation 2) and session-028:146, where sba-8-1 will find it. Not dropped.

### Appendix B — Independent Violation Re-Sweep

Reproduced over the ten stores (`src/strings/{editor,fields,validation}.ts`, the four `src/admin/*/strings.ts`, both `includes/Strings.php`, `cli/lib/strings.js`) plus the straggler:

| Pattern | Expectation | Exit | Reconciliation verdict |
|---|---|---|---|
| `rg -in 'component'` | every hit a code-surface comment (React component names, module headers) | 0 (28 hits) | RECONCILED — all 28 are comment lines referencing React component identifiers (`ComponentCard`, `AddComponentButton`, …) or descriptive prose; none inside a returned string literal. Matches the exempt-code-surface disposition. |
| `rg -in 'content.type'` | every hit the wire-contract discriminator or a comment | 0 (7 hits) | RECONCILED — all 7 are the `'section' \| 'content-type'` scope-kind type annotation. Wire contract, byte-unchanged. |
| `rg -n 'WCE\|WP Component Editor'` | exit 1 | 1 (0 hits) | RECONCILED — clean, as expected. |
| `rg -Fn '—'` (stores + straggler) | only recorded glyph rows / comments | 0 | RECONCILED — the only string-literal hits are the three recorded glyph rows (`emptyValueGlyph` editor.ts:87, `titleRuleSeparator` mass-migration:120, `menuLocationsSuffix` fields.ts:126); every other hit is a comment. No prose em dash. |
| `rg -in 'powerful\|seamless\|…\|orphaned data\|stale fields'` | exit 1 | 1 (0 hits) | RECONCILED — no hype/banned terms. |
| `rg -n 'JSON.stringify' useMigrationFailureDrain.ts` | exit 1 | 1 (0 hits) | RECONCILED — the straggler fix removed the only call. |

ddp-05 exact form: `addASectionLabel` and `addSectionText` both render `'Add a section'`; the pre-existing `addSectionLabel(label)` per-item function is untouched; no rendered "Add Component"/"Add a component"/"Add a block" survives. Post-type family: "Post Types", "Post Type", "Create New Post Type", "Edit Post Type", and the normalised "Post Types Directory" are all unhyphenated; no "Content Types"/"Content type" prose remains. Every hit reconciles against both tasks' tables; no hit surfaced that a task's table did not already account for.

### Appendix C — Containment Reconciliation

1. **Wire contracts byte-unchanged.** `git diff 1d7b5699..HEAD` shows **no** added/removed line touching the scope-kind union, `content-types-ranked` REST route, `content_types` response key, `content-type=` query params, CSS class fragments, or the `sek-config-content-types` menu slug (an added/removed-line filter for those patterns returned empty). The surfaces are present and untouched in `src/`, `tests/e2e/`, and the plugins. PASS.
2. **Key-rename map complete.** Orphan sweep for all old keys/methods (`addComponentLabel|contentTypesLabel|noComponentsFound|contentTypeTabLabel|createNewContentType|editContentType|…`) across `src/` + plugins (excluding vendor) → exit 1, zero orphans. Consumers (`AddComponentButton.tsx`, `InsertionPoint.tsx`, `MassMigrationPage.tsx`, `AdminPages.php`) reference only the new keys; type-check and Vitest are green. PASS.
3. **Functional tier undisturbed.** The four `validateRule()` defaults are byte-identical; `rule.message ?? validationStrings.*` precedence intact in `ValidationContext.tsx` (263/275/287/299); `ValidationContext.tsx`/`.test.tsx` absent from the phase-7 diff; `src/strings/fields.ts` changed only the single em-dash colon (glyph kept); aria-labels/placeholders/table-headers not register-rewritten. Stale forward-routing "routed to Phase 7" markers are gone (the remaining `sba-7-1`/`sba-7-2` comments are completed-action attribution, not forward routing). PASS.

### Appendix D — Phase-Exit Gate Set

The full gate set is recorded in **Validation Results** above. All gates green **except Playwright, which is RED**:

- `spot-check-free`: 24 passed / **1 failed** (`migrations-per-page.spec.ts:356`, H2) / 2 skipped.
- `spot-check-premium` (isolated, after discarding concurrency artifacts): 30 passed / **3 failed** (`kitchen-sink.spec.ts:296`, `spot-check-live-preview-fragment-update.spec.ts:116`, `spot-check-relational-dropdown-data-refresh.spec.ts:57` — all H1).

These are precisely the "inactive-fields / clipboard / mass-migration specs assert strings this phase rewrote — a stale assertion surviving the scoped dispatches surfaces exactly here" case Appendix D was written to catch. Per `test-failures-never-out-of-scope` (weight 5), the red gate is fail-eligible and routes to REQUEST_CHANGES; it is not a pass-with-caveats.

---

## Recommendation: REQUEST_CHANGES

The voice work itself is strong and would pass on substance: the register lands, the recovery/truthfulness claims trace to real code, the wire-contract stop-line held byte-for-byte, the functional tier gained no ceremony, and the store-surface completeness contracts (sweep table, 164/164 rewrite table) reconcile independently. But the phase exits with a **red Playwright gate**: four e2e specs (three premium via the `/add component/i` button locator from sba-7-1, one free via the hardcoded old migration-toast copy from sba-7-2) assert Phase-7-changed strings and were not updated in lockstep, because both tasks' scoped/skipped dispatches keyed on diff-touched files and source-form literals rather than on the changed string values swept across the whole e2e tree. Under the standing rule, a red phase-exit gate cannot be waved through.

The fixes are small and mechanical — update the four specs' assertions/locators to the new copy (`/add a section/i` in the three premium specs; the new toast text in `migrations-per-page.spec.ts:384`), correct the two sessions' AVL-audit lines (M1), and re-run both Playwright projects green. Recommend running review-fix to address H1, H2, and M1 (L1/L2 are advisory), then a re-review confirming a clean full Playwright run. This is REQUEST_CHANGES, not BLOCK: no shipped behaviour, copy, or wire contract is wrong; the defect is the un-updated tests and the resulting red exit gate.

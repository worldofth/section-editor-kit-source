# Generator Result — sba-7-2 (Expressive-Tier Voice Rewrite)

## What was implemented

Carried the SEK voice into the expressive-tier caregiver moments: toasts, the lost-values (Inactive Fields) panel, the save validator, reconciliation-adjacent banners in the Mass Migration admin island, and the migration-failure toasts. Functional-tier strings (the four `validateRule()` defaults, HistoryPanel, loading strings, glyphs, `src/strings/fields.ts`, aria-labels, table headers, tab labels) were left untouched per the prompt's scope boundary.

Per Step 0, I read `sba-7-1`'s `generator-result-1.md` in full before any edit. It renamed store keys and closed the banned-terms/em-dash sweep across the same files this task edits; I confirmed the resulting key names and value baseline live-in-file at Step 1 rather than trusting the prompt's advisory quotes, per `handoff-runtime-read`.

### (a) Full rewrite table

Legend: `fix` = value rewritten · `kept` = judged already compliant, not touched · `new` = new store entry added (straggler extraction).

**Toasts (`toast` entry, ddp-07)**

| Key | Old copy | New copy | Surface / citation | Rationale |
|---|---|---|---|---|
| `editorStrings.copiedToClipboard` | `Copied to clipboard` | *(unchanged)* | InactiveFieldsPanel; ddp-07 | kept — already claim-first, no passive opener; e2e-asserted (`tests/e2e/free/inactive-fields.spec.ts`), do not churn |
| `editorStrings.copyFailed` | `Copy failed` | `Couldn't copy to clipboard` | InactiveFieldsPanel; ddp-07 | fix — bare event-statement didn't own the failure; aligned to the "Couldn't X" idiom `sectionCopyFailed` already used two lines away in the same store |
| `editorStrings.sectionCopiedToClipboard` | `Section copied to clipboard` | *(unchanged)* | ComponentCard; ddp-07 | kept — claim-first, already compliant |
| `editorStrings.sectionCopyFailed` | `Couldn't copy section` | *(unchanged)* | ComponentCard; ddp-07 | kept — already the canonical "couldn't X" idiom this task extends to the other clipboard/list-fetch failures |
| `editorStrings.failedToLoadGlobalSections` | `Failed to load global sections` | `Couldn't load global sections` | GlobalSectionsTab; ddp-07 | fix — same passive-event-statement issue as `copyFailed`; consistent idiom |
| `editorStrings.failedToLoadClipboardEntries` | `Failed to load clipboard entries` | `Couldn't load clipboard entries` | ClipboardTab; ddp-07 | fix — same |
| `editorStrings.failedToRemoveClipboardEntry` | `Failed to remove clipboard entry` | `Couldn't remove clipboard entry` | ClipboardTab; ddp-07 | fix — same |
| `editorStrings.previewUpdateFailed` | `Preview update failed` | *(unchanged)* | PreviewPanel; ddp-07 | kept — a 2px inline strip over the live-preview iframe with no room for equip copy; claim-first already satisfied; next edit auto-retries (no manual action to name) |
| `editorStrings.previewFailedToLoad` | `Preview failed to load` | *(unchanged)* | PreviewPanel; ddp-07 | kept — fallback-only text (real `loadError` message wins when present); no verified concrete recovery affordance in this component to equip without inventing one |
| `editorStrings.previewRequestFailed` | `Preview request failed: ${status}` | *(unchanged)* | PreviewPanel; ddp-07 | kept — same reasoning; claim + technical detail already present |

**Lost-values panel (`inactive-fields-panel` entry, ddp-13)**

| Key | Old copy | New copy | Surface / citation | Rationale |
|---|---|---|---|---|
| `editorStrings.inactiveFieldsTitle` | `Inactive Fields` | *(unchanged)* | InactiveFieldsPanel; ddp-13 | kept — canonical UI label per the prompt's explicit contract; e2e-asserted |
| `editorStrings.inactiveFieldsDescription` | "These values were saved with a previous config version. They are preserved here so you can copy or remove them before they are discarded." | "Lost values from fields that aren't in the current config. Re-add a field with the same handle and its value comes back automatically. Copy or remove any entry below in the meantime." | InactiveFieldsPanel; ddp-13 | fix — the old copy never stated ddp-13's headline recovery fact (re-adding the field restores the value automatically) and its "before they are discarded" clause reads as an automatic-expiry threat that doesn't exist (values are only ever removed by explicit user action via the Trash icon → `handleDeleteLostValue`). Verified the "comes back automatically" claim against `src/lib/sectionsDataLayer.ts`'s `reconcileFields` Step 2 (lines ~373-397): a lostValues entry whose handle reappears in config and whose current value is empty is reapplied onto `values[lostKey]` — confirmed true, not asserted |

**Save validator (`save-validator` entry, ddp-10, TRUTHFULNESS PIN)**

| Key | Old copy | New copy | Surface / citation | Rationale |
|---|---|---|---|---|
| `validationStrings.fieldMissingRequired` | `Field #${fieldNum}: ${what} is required` | *(unchanged)* | SaveValidator | kept — a data-row format feeding the `cannotSaveAlert` details block, not standalone prose; already matter-of-fact |
| `validationStrings.labelAndHandle` / `.label` / `.handle` | `Label and Handle` / `Label` / `Handle` | *(unchanged)* | SaveValidator | kept — field-name references, not prose |
| `validationStrings.cannotSaveAlert` | "Cannot save: the following fields are missing required values:\n\n{details}\n\nPlease fill in all Label and Handle fields before saving." | "Cannot save: every section needs a label and a handle to work as a config.\n\n{details}\n\nAdd the missing values, then save again." | SaveValidator | fix — TRUTHFULNESS PIN honoured: I read `SaveValidator.tsx` and confirmed `event.preventDefault()` genuinely blocks the native form submit, so I did NOT write ddp-10's "you're safe to save half-finished" claim here (that register belongs to the per-field UI flag, not this blocking alert). Applied the register honestly instead: claim first ("Cannot save"), name why (a config needs a label and a handle to work as one — this wasn't in the old copy at all), equip (which fields via `details`, then "Add the missing values, then save again"). Dropped "Please" per the direct-imperative register already used elsewhere in this pass |

**Reconciliation surfaces (`reconciliation-surfaces` entry, ddp-03) — Mass Migration admin island**

| Key | Old copy | New copy | Surface / citation | Rationale |
|---|---|---|---|---|
| `massMigrationStrings.rulesCouldNotBeEvaluated` | `${n} rule(s) could not be evaluated:` | *(unchanged)* | MassMigrationPage failures banner | kept — already claim-first, matter-of-fact banner header; the substantive ddp-03 fix on this surface is the reason-formatting straggler below |
| **`massMigrationStrings.formatFailureReason`** *(new)* | n/a — `MassMigrationPage.tsx` rendered `{f.reason}` raw (the closed-enum string `'target-missing'` / `'target-is-array'` straight from the REST response) | New formatter: `'target-missing' → 'the target field no longer exists in this config'`, `'target-is-array' → 'the target field holds a list; migrations only move single values'`, default → raw string (forward-compat) | MassMigrationPage failures banner | **fix (discovered straggler, Deviation)** — this is the same class of ddp-03 violation ("never surface raw schema/rule internals to the editor") the prompt names explicitly for `useMigrationFailureDrain.ts`, just on a second surface: the raw closed-enum reason code was rendered verbatim in the failures banner's `<li>` list. See Deviations. |
| `massMigrationStrings.errorFragmentBannerText` | `Preview unavailable: template missing or render failed.` | `Preview unavailable: the template is missing or failed to render. The pending change itself is unaffected.` | MassMigrationPreviewDialog error-fragment banner | fix — added the "what it means" clause ddp-03 asks for. Verified true: the popup preview fetch (`POST /sek-preview/{postId}/popup`) is read-only and fully decoupled from Accept/Delete/Manually Edit — a failed preview render never touches the pending change's stored data (`MassMigrationPreviewDialog.tsx` has no write path) |
| `massMigrationStrings.preflightErrorMessage` | `Preview unavailable: section id or template path missing.` | `Preview unavailable: this change is missing its section id or template path.` | MassMigrationPreviewDialog pre-flight guard | fix — same claim, more natural phrasing (was reading like a raw validation dump: "X or Y missing"). Did not add a second "unaffected" sentence here to avoid repeating the adjacent banner's reassurance verbatim in the same dialog (anti-clever / don't churn) |
| `massMigrationStrings.invalidJsonError` | `Invalid JSON: please correct the value and try again.` | `Invalid JSON: fix the value and try again.` | MassMigrationPendingChangeList inline JSON editor | fix — dropped "please" for the direct-imperative register used elsewhere in this pass; claim + equip clause already present and unchanged in shape |
| `massMigrationStrings.invalidNumberError` | `Invalid number.` | *(unchanged)* | MassMigrationPendingChangeList inline editor | kept — already terse and matter-of-fact; sibling to `invalidJsonError` but the recovery is self-evident from the still-focused numeric input field, no equip clause needed |
| `massMigrationStrings.applyAllCompleteMessage` | `Apply All complete. Processed: ${processed}, Failed: ${failed}.` | *(unchanged)* | MassMigrationPage Apply All banner | kept — already states what changed (counts). Considered adding a "failed rows are still pending" clause but verified `handleApplyAll` does NOT call `refreshPreview` after completion (`MassMigrationPage.tsx`), so the pending-changes table is not refetched and doesn't visually distinguish which rows succeeded — declined to add a claim the UI can't back up |
| `massMigrationStrings.applyAllFailedMessage` / `.applyAllFailedFallback` | `Apply All failed: ${message}` / `Apply All failed.` | *(unchanged)* | MassMigrationPage Apply All banner | kept — already claim-first with the colon convention; `message` is a WP REST API error string designed for display, not raw JSON/schema internals |
| `massMigrationStrings.acceptFailedFallback` / `.deleteValueFailedFallback` / `.submitFailedFallback` | `Accept failed.` / `Delete Value failed.` / `Submit failed.` | *(unchanged)* | MassMigrationPendingChangeList row status | kept — not named in the prompt's edit-surface list for this file; terse admin-table register matching the sibling status words (`Applied`/`Deleted`/`Edited`); left untouched to avoid unscoped churn |
| All remaining `massMigrationStrings` entries (labels, column headers, status words, glyphs) | — | *(unchanged)* | Mass Migration admin table | kept — functional-tier admin-table chrome, not named in the prompt's edit surface; ceremony budget stayed on the named caregiver moments |

**Empty states (`empty-states-onboarding` entry, ddp-06)**

| Key | Old copy | New copy | Surface / citation | Rationale |
|---|---|---|---|---|
| `editorStrings.noClipboardEntries` | `No clipboard entries yet. Copy a section from any page to start.` | *(unchanged)* | ClipboardTab | kept — already shows the shape and predicts the learning cost (how to get an entry) |
| `editorStrings.noGlobalSectionsYet` | `No global sections yet. Create one from the Global Sections admin page.` | *(unchanged)* | GlobalSectionsTab | kept — cited in the prompt itself as "close to compliant already"; confirmed compliant on read |
| `editorStrings.noSectionsMatchSearch` | `No sections match your search.` | *(unchanged)* | GlobalSectionsTab | kept — matter-of-fact, no hype, compliant |

**Upsell (GreyedOutTab + ComponentSelectorModal upsell row, ddp-11's register)**

| Key | Old copy | New copy | Surface / citation | Rationale |
|---|---|---|---|---|
| `editorStrings.globalSectionsUpsellDescription` | `Reusable section content edited in one place, referenced from many pages.` | *(unchanged)* | ComponentSelectorModal → GreyedOutTab | kept — grounded specificity, no banned terms, no hype-lift; already states what the feature does concretely |
| `editorStrings.installProCta` | `Install Section Editor Kit Pro` | *(unchanged)* | ComponentSelectorModal → GreyedOutTab | kept — verb-led, term-bank clean (rules.json `button` rule) |
| `editorStrings.learnMoreLabel` | `Learn more` | *(unchanged)* | GreyedOutTab | kept — functional link label, not a caregiver moment |

### (b) e2e decision rows (mandatory)

Swept all of `tests/e2e/` with `rg -F` for every candidate literal above (both old and new forms). Two hits, both `kept` strings — no e2e spec required a change:

- `tests/e2e/free/inactive-fields.spec.ts` asserts `'Inactive Fields'` (multiple sites) and `'Copied to clipboard'` (line 314) — both are `kept` rows above, byte-unchanged.
- No other e2e spec asserts any literal touched by this task (`spot-check-clipboard-between-pages.spec.ts` only asserts REST response shapes, not toast copy).

**e2e specs touched: none.**

### (c) The discovered straggler: migration-failure toasts (Step 3, pre-approved Deviation)

`src/hooks/useMigrationFailureDrain.ts`'s `formatFailure()` built three toast messages inline, outside the stores, and its fallback branch rendered `` `rule ${JSON.stringify(failure.rule)} could not be applied (${failure.reason})` `` — raw rule JSON reaching the editor, exactly what ddp-03 prohibits.

**Extraction**: moved all three message builders onto `editorStrings` as interpolation functions (single live consumer — the hook itself — satisfying the no-new-keys-without-a-consumer rule):

| Old inline template (in the hook) | New store key |
|---|---|
| `` `Migration failed${sectionContext}: target path \`${to}\` does not exist in the current config.` `` | `editorStrings.migrationFailedTargetMissing(sectionContext, to)` |
| `` `Migration failed${sectionContext}: target path \`${to}\` is an array field; migrations only target primitives or tabs branches.` `` | `editorStrings.migrationFailedTargetIsArray(sectionContext, to)` |
| `` `Migration failed${sectionContext}: rule ${JSON.stringify(failure.rule)} could not be applied (${failure.reason}).` `` | `editorStrings.migrationFailedGeneric(sectionContext, from, reason)` — prose-shaped, no `JSON.stringify` |

**New copy** (register: own it, name the mechanism, protect the work — all verified, not asserted):

- `migrationFailedTargetMissing`: `` `Migration failed${sectionContext}: target field \`${to}\` isn't in the current config, so the value stays where it was.` ``
- `migrationFailedTargetIsArray`: `` `Migration failed${sectionContext}: target field \`${to}\` holds a list, so migrations can't write there and the value stays where it was.` ``
- `migrationFailedGeneric` (forward-compat fallback for the reserved `REASON_SOURCE_MISSING`, never emitted by the v1 runner): `` `Migration failed${sectionContext}: moving \`${from}\` didn't work (${reason}), so the value stays where it was.` `` — the rule path and reason code stay in the copy (jargon that points precisely for a Roots/Sage dev), shaped as prose instead of dumped JSON

**Verified data-path claim behind "the value stays where it was"**: read `src/lib/migrations/runner.ts`'s `migrateAfterReconcile`. On both `REASON_TARGET_MISSING` and `REASON_TARGET_IS_ARRAY`, the code calls `appendFailure(...)` then `continue`s — neither branch calls `deleteAtPath` or `deleteAtPathFromLostValues` on the source. The source value is therefore left exactly where reconciliation put it (in `lostValues` or `values`), confirming the claim is true rather than reassurance-by-assertion.

`sectionContext` (the `` ` in section \`${handle}\`` `` prefix, or `''`) stays computed in the hook — it is failure-shape presentation logic derived from `failure.sectionPath`, not brand copy, so it is passed as a parameter into the store functions rather than baked into them.

## Files changed

- `/data/projects/wp-component-editor/src/strings/editor.ts` — `copyFailed`, `failedToLoadGlobalSections`, `failedToLoadClipboardEntries`, `failedToRemoveClipboardEntry` rewritten to the "Couldn't X" idiom; `inactiveFieldsDescription` rewritten to lead with recovery (ddp-13); three new `migrationFailed*` interpolation functions added for the straggler extraction.
- `/data/projects/wp-component-editor/src/strings/validation.ts` — `cannotSaveAlert` rewritten (claim/why/equip, truthfulness-pinned against the genuinely-blocking behaviour).
- `/data/projects/wp-component-editor/src/admin/mass-migration/strings.ts` — `invalidJsonError`, `errorFragmentBannerText`, `preflightErrorMessage` rewritten; new `formatFailureReason` formatter added (discovered straggler).
- `/data/projects/wp-component-editor/src/hooks/useMigrationFailureDrain.ts` — `formatFailure()` now calls the new `editorStrings.migrationFailed*` functions instead of building inline template literals; removed the `JSON.stringify(failure.rule)` call.
- `/data/projects/wp-component-editor/src/admin/mass-migration/MassMigrationPage.tsx` — one line: the failures-banner `<li>` now renders `massMigrationStrings.formatFailureReason(f.reason)` instead of the raw `f.reason`.

**Tests updated in lockstep:**

- `/data/projects/wp-component-editor/src/components/InactiveFieldsPanel.test.tsx` — `'Copy failed'` → `"Couldn't copy to clipboard"` (1 assertion).
- `/data/projects/wp-component-editor/src/hooks/useMigrationFailureDrain.test.ts` — 6 `toHaveBeenCalledWith`/`.toBe` assertions updated to the new `migrationFailed*` copy (target-missing ×3 incl. multi-failure-order test, target-is-array ×2); the `source-missing` fall-through test's `toContain` assertions needed no change (still true against the new generic message).
- `/data/projects/wp-component-editor/src/admin/mass-migration/MassMigrationPage.test.tsx` — the failures-banner regression test's assertion updated from `/target-missing/` (raw enum) to `/target field no longer exists in this config/` (formatted copy).
- `/data/projects/wp-component-editor/src/admin/mass-migration/MassMigrationPreviewDialog.test.tsx` — 2 assertions updated: the error-fragment-banner regex and the preflight-error regex, both to match the new copy.

**No changes needed** (verified by `rg -F` after editing) to: `ClipboardTab.test.tsx`, `ClipboardCard.test.tsx`, `GlobalSectionsTab.test.tsx`, `GreyedOutTab.test.tsx`, `ComponentCard.test.tsx`, `ComponentSelectorModal.test.tsx`, `MassMigrationPendingChangeList.test.tsx` (its `/Invalid JSON/i` regex survives the "please correct" → "fix" wording change), `src/contexts/ValidationContext.test.tsx` (confirmed: only `cannotSaveAlert`'s value changed, not the `rule.message ?? validationStrings.<x>` precedence or any of the four `validateRule()` defaults this context exercises).

## Deviations

1. **`formatFailureReason` in `massMigrationStrings` + the one-line `MassMigrationPage.tsx` render-site change (pre-approved, `budget_counted: false`).** Not named in the prompt's edit-surface list, but discovered while reading `MassMigrationPage.tsx` for context (as instructed — "the copy must fit its render"): the failures banner rendered the raw closed-enum `reason` string (`'target-missing'` / `'target-is-array'`) straight from the REST response, the same class of violation ddp-03 names and the prompt explicitly pre-approves fixing for `useMigrationFailureDrain.ts`. I fixed it under the same rationale and the "in-scope override" boundary clause ("a latent bug in a touched file that directly breaks this task's verification target may be fixed in scope with a Deviation") — `mass-migration/strings.ts` is already a touched file for this task, and this is squarely the same ddp-03 violation class the task is about, just on a second surface. The change is additive (a new formatter function) plus one line of JSX substituting the formatter's output for the raw field — no data flow, validation logic, or state-machine behaviour changed.

2. **Truthfulness-pin honesty conflict recorded for Phase 8 (as instructed).** `rules.json`'s `save-validator` entry states "Flag what's left while permitting the save; you are safe to come back" (citing ddp-10), but `SaveValidator.tsx` genuinely blocks the native form submit via `event.preventDefault()` when a section is missing its label or handle — this is NOT the "safe-to-fail, guardrails that catch you" surface ddp-10 describes; it's a hard gate. I did not change the blocking behaviour (out of scope per the Boundaries section) and did not write the "you're safe to save half-finished" claim onto this surface. If the maker judges at Phase 8 that the blocking behaviour itself contradicts the brand's safe-to-fail principle, that is a behaviour decision, not a copy decision — recording it here per the prompt's explicit instruction.

3. **`preflightErrorMessage` left without a second "unaffected" reassurance clause**, unlike its sibling `errorFragmentBannerText` in the same dialog. Both banners occupy the same UI slot (`MassMigrationPreviewDialog`'s `fetchError` display) and would read as repetitive if both stated "the pending change itself is unaffected" back-to-back across different failure paths a user might see in quick succession while clicking through Preview on different rows. Judged this a deliberate register choice (anti-clever / don't churn on an already-adequate claim), not an oversight — noting it explicitly so Phase 8 can override if the maker disagrees.

No other deviations from the prompt's approach; the per-surface register guidance, the "kept" judgement calls, and the "what you do NOT rewrite" boundary were all followed as specified.

## Lessons applied

The prescribed `lessons` array for this task is empty (Phase 7 deliberately carries no prescribed lessons — the voice gate is evaluator judgement per the phase's design). Binding universals:

- **`handoff-runtime-read`** (weight 5): read `sba-7-1`'s `generator-result-1.md` in full at Step 0 before any edit — this surfaced the exact post-rename key names (`addASectionLabel`, `postTypeTabLabel`, etc.), confirmed the em-dash sweep baseline (glyph rows pre-approved, comments exempt) I needed to not regress, and the store-shape conventions (flat `as const`, byte-identical interpolation functions) this task's new entries (`formatFailureReason`, the three `migrationFailed*` functions) had to match.
- **`test-failures-never-out-of-scope`** (weight 5): ran the full gate set after implementation — `npm run type-check` (clean), `npm run lint` (clean), `npx vitest run` (131/131 files, 2053/2053 tests green, including a full-suite run after all edits landed). No red signal was passed through.

## Verification sweeps (Step 6, run after implementation)

All four prompt-specified sweeps ran clean:

```
rg -Fn '—' src/strings/ src/admin/*/strings.ts src/hooks/useMigrationFailureDrain.ts
```
→ every hit is a code comment (module headers, `// ─── Section ───` banners) or a pre-approved glyph row (`emptyValueGlyph: '—'`, `menuLocationsSuffix`, `titleRuleSeparator: ' — '`, carried over from sba-7-1's baseline) — no reintroduced prose em dash.

```
rg -in 'powerful|seamless|frictionless|effortless|robust|game-changing|revolutionary|innovative|page builder' src/strings/ src/admin/*/strings.ts
```
→ exit=1, no hits.

```
rg -n 'JSON.stringify' src/hooks/useMigrationFailureDrain.ts
```
→ exit=1, no hits (the straggler fix removed the only call).

```
rg -n 'orphaned data|stale fields' src/strings/ src/admin/*/strings.ts
```
→ exit=1, no hits.

## Smoke check

`npm run type-check`: clean. `npx vitest run` (full repo): **131 test files passed (131), 2053 tests passed (2053)**. Re-ran the ten specifically-touched test files afterward in isolation as a final confirmation: 12 files, 224 tests, all green. `npm run lint`: clean.

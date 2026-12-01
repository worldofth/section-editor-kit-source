# Generator Result — sba-7-2 (Expressive-Tier Voice Rewrite), iteration 4

## Iteration Context

This is iter-4, running under the human-directed extended iteration cap (raised from 3 to 10 for this
task; see `.context/praxis/specs/sek-brand-application/tasks/sba-7-2/evaluator/prompt.md`'s task-scoped
override note). `evaluator-result-3.md` returned verdict `fail` with two findings, both a variant of this
task's recurring gap class: category-level blanket exclusions swallowing an individually-expressive
string. iter-3's deliverable is preserved at `generator-result-3.md`; this handoff documents only the
delta — closing both named findings and re-auditing iter-3's remaining blanket-exclusion language for a
third hidden instance, per this iteration's explicit instruction.

## What Was Fixed

### Finding 1 — `editorStrings.noChangesYet` had no rewrite-table row across all three prior iterations

Read the render site in full: `src/components/HistoryPanel.tsx:34-35` —
`{entries.length === 0 ? <p ...>{editorStrings.noChangesYet}</p> : ...}`, the popover's zero-entry state.

The evaluator's root-cause diagnosis is correct and independently re-verified: `rules.json`'s
`history-panel` component (`brandWeight: "functional"`, do-clause "Matter-of-fact change listing; recovery
always visible") governs the **populated** list — the per-entry `description` text and the
`justNow`/`secondsAgo`/`minutesAgo`/`hoursAgo` timestamp formatters, all genuinely functional data-row
formatting. `noChangesYet` is not part of that listing; it is the state rendered **instead of** a list,
before the user has made any edit — structurally the same shape as the four already-judged empty states in
this task (`noSectionsAddedYet`, `noGlobalSectionsYet`, `noClipboardEntries`, `noSectionsMatchSearch`, all
judged under `empty-states-onboarding`/ddp-06). Every prior iteration's file-level "HistoryPanel is
functional-tier" exclusion language bundled the zero-state in with the timestamp formatters without
re-examining it against its own render context, which is exactly the recurring failure mode this retry's
brief names.

Judged independently against ddp-06 ("show the full shape up front so the learning cost is predictable")
and this iteration's most direct precedent, `noSectionsAddedYet` (iter-3: old copy showed only the shape
with no equip clause; fixed by predicting what populates the empty state):

- Verified the "Edits you make appear here" claim: `src/contexts/HistoryContext.tsx`'s `_onMutationRef`
  callback (lines 35-45) calls `managerRef.current.push(...)` on every field/section mutation forwarded by
  `EditorStateContext` — this is the sole path that produces a `HistoryEntry`, confirming the empty state's
  population trigger is genuinely "any edit," not an invented mechanism.
- Verified the "jump back to any point" claim: every rendered entry (`HistoryPanel.tsx:42-58`) wires
  `onClick={() => goToEntry(actualIndex)}`, and `goToEntry` (`HistoryContext.tsx:69-74`) applies the
  manager's patches for the selected index — the recovery affordance is real and already visible once
  entries exist, not aspirational copy.

**New row — Empty states (`empty-states-onboarding` entry, ddp-06)**

| Key | Old copy | New copy | Surface / citation | Rationale |
|---|---|---|---|---|
| `editorStrings.noChangesYet` | `'No changes yet'` | `'No changes yet. Edits you make appear here, so you can jump back to any point.'` | HistoryPanel popover zero-entry state (`HistoryPanel.tsx:35`); `empty-states-onboarding`, ddp-06 | **fix** — showed only the shape, no equip clause, an inconsistent register against its own sibling empty states in the editor.ts store (`noSectionsAddedYet` et al.), which is exactly the gap iter-3 closed for `noSectionsAddedYet` one row over. Not governed by `rules.json`'s `history-panel` functional-tier classification: that component's do-clause is about the matter-of-fact **listing** (entry descriptions + timestamp formatters), which stays untouched — this string renders instead of a list, not as part of one. Both clauses of the new copy are verified claims (see above), not reassurance-by-assertion. |

### Finding 2 — `massMigrationStrings.preflightErrorMessage` was the sole un-reassured holdout among 4 sibling banners sharing one literal `{fetchError}` DOM slot

Re-read `MassMigrationPreviewDialog.tsx:109-125,153-191,256-260` in full. Confirmed the evaluator's
structural claim precisely: `fetchError = preflightError ?? activeResult?.fetchError ?? null` (line 125)
is a single variable whose three possible values (`preflightErrorMessage`, `requestFailedWithStatus(...)`,
`popupFetchFailedFallback`) all render through the identical JSX node at lines 256-260 — not merely "the
same visual slot," the same interpolation. `errorFragmentBannerText` renders in the adjacent
mutually-exclusive conditional immediately above (lines 249-251), same banner region.

iter-3 rewrote `requestFailedWithStatus`/`popupFetchFailedFallback` to align with `errorFragmentBannerText`'s
"... The pending change itself is unaffected." register specifically because leaving them terser than their
`{fetchError}`-slot sibling would read as an inconsistent voice switch depending on which failure branch
fired. That reasoning was not scoped to "these two strings" — it's a structural claim about the render slot,
and it now applies with, if anything, greater force to `preflightErrorMessage`: its guard
(`!change.sectionId || !change.templatePath`, line 110) is derived purely from the `change` prop before any
`fetch()` call is even attempted (lines 136-192) — no network request has fired, so the "unaffected" claim
is the most trivially true of the four, not merely equally true. iter-1's Deviation 3 rationale ("would read
as repetitive... back-to-back") was written when only `errorFragmentBannerText` carried the clause (1-of-2
siblings); it does not survive the shift to 3-of-4 caused by iter-3's own edits.

**Updated row — Reconciliation surfaces (`reconciliation-surfaces` entry, ddp-03) — Mass Migration admin island**

| Key | Old copy | New copy | Surface / citation | Rationale |
|---|---|---|---|---|
| `massMigrationStrings.preflightErrorMessage` | `'Preview unavailable: this change is missing its section id or template path.'` | `'Preview unavailable: this change is missing its section id or template path. The pending change itself is unaffected.'` | `MassMigrationPreviewDialog` pre-flight guard, same `{fetchError}` JSX slot as `errorFragmentBannerText`/`requestFailedWithStatus`/`popupFetchFailedFallback` | **fix (supersedes iter-1 Deviation 3)** — aligned to the register all three literal/adjacent siblings in this render slot now carry. Re-verified the truthfulness basis independently rather than reusing the sibling citation by reference: the preflight guard is derived purely from the `change` prop (`!change.sectionId \|\| !change.templatePath`) before the effect's `fetch()` call runs, so `setFetchResult` is never reached on this path at all — no read, no write, no network round-trip. The claim is at least as strong here as for its three siblings. |

Iter-1's Deviation 3 entry is retired by this change — see Deviations below.

### Beyond the two named findings — re-audit of remaining blanket-exclusion language

Per this iteration's explicit instruction, re-examined every category-level blanket-exclusion statement in
`generator-result-3.md`'s enumeration for a third hidden instance, rather than trusting the two named
findings as exhaustive on their own.

**Independent full-file re-enumeration** (not re-walking the existing tables):

```
rg -oP '^\s{2}\w+(?=:)' src/strings/editor.ts | sort -u                     # 92 keys (includes updated noChangesYet comment; key count unchanged)
rg -oP '^\s{2}\w+(?=:)' src/strings/validation.ts | sort -u                 # 9 keys
rg -oP '^\s{2}\w+(?=:)' src/admin/mass-migration/strings.ts | sort -u       # 63 keys
```

Cross-referenced every key against the cumulative disposition set (gen-result-1/2/3 tables + this
iteration's two new/updated rows). Result: **164/164 keys accounted for**, zero additional gaps.

Specifically re-examined every key swept into iter-3's blanket catch-all sentence ("column headers, tab
labels, button labels, aria-labels, placeholders, status words, glyphs, loading strings,
`acceptFailedFallback`/`deleteValueFailedFallback`/`submitFailedFallback`... HistoryPanel's timestamps")
against its own render site rather than its category label, the same discipline that surfaced
`noChangesYet`:

- **`acceptFailedFallback` / `deleteValueFailedFallback` / `submitFailedFallback`** (`MassMigrationPendingChangeList.tsx:172,200,277`) — re-read the render site (`renderStatus()`, lines 372-403): these render as `<span className="sek-mass-migration__action-error text-destructive">{rowState.message}</span>` inside a narrow table `<td>` (the Status column, ~1 line of width), directly beside the terse sibling status words `acceptedStatus`/`deletedStatus`/`editedStatus` ('Applied'/'Deleted'/'Edited') the table already renders in the same column. This is a genuinely different render context from the `MassMigrationPreviewDialog` banners (a full-width `<div>` in a modal, room for a two-clause sentence) — a table-cell status word has no room for a claim + equip clause without breaking the row layout, and its already-terse siblings in the same column set the register. Re-confirmed **kept**, same reasoning as iter-1's original row, now re-derived from the live render site rather than carried by category label.
- **`noPendingChanges`**, **`scopeHandleEmptyMessage`**, **`scopeHandleErrorMessage`** — already individually dispositioned with named rows in iter-3 (not blanket-swept); re-confirmed no change needed.
- Every other key inside the blanket sentence (column headers, tab labels, button labels, aria-labels,
  placeholders, glyphs, loading strings) — re-read each render site; all are genuinely structural/functional
  (WordPress admin-table chrome, Select placeholders, ARIA text, or loading indicators), none is a
  caregiver-register moment. No second `noChangesYet`-shaped miss found.

**Files outside this task's edit surface** (the three non-mass-migration admin-island stores —
`global-sections-list/strings.ts`, `sections-list/strings.ts`, `section-usage-list/strings.ts`) were
scanned per the prompt's discovery clause ("unless your inventory surfaces a genuinely expressive string
there") but are unchanged: they contain shape-equivalent failure/empty-state strings
(`failedToDeleteGlobalSection`, `failedToLoadUsageDataFallback`, `notUsedOnAnyPage`,
`failedToLoadSectionUsage`, `noSectionUsageIndexedYet`, etc.), but this retry's brief scopes the re-audit to
"blanket exclusion[s] in your iteration-3 enumeration" — iter-3's own enumeration covered only the three
in-scope files (`editor.ts`, `validation.ts`, `mass-migration/strings.ts`); it never enumerated or excluded
these three sibling stores, so there is no iter-3 blanket-exclusion claim about them to re-examine. Widening
the edit surface to a fourth/fifth/sixth store not named in the prompt's Step 1 edit-surface list, absent a
finding pointing at one, would be an unscoped expansion rather than a completeness fix — noted here for
visibility, not acted on.

## e2e decision rows (mandatory)

Re-swept `tests/e2e/` for both this iteration's touched literals:

```
rg -Fn 'No changes yet' tests/e2e/                                    → no hits
rg -Fn 'section id or template path' tests/e2e/                       → no hits
```

**e2e specs touched: none.** iter-1/2/3's "e2e specs touched: none" stands, now re-confirmed against this
iteration's two new rows specifically.

## Files Changed in This Iteration

| File | Change |
|------|--------|
| `/data/projects/wp-component-editor/src/strings/editor.ts` | `noChangesYet` rewritten (Finding 1 fix) |
| `/data/projects/wp-component-editor/src/admin/mass-migration/strings.ts` | `preflightErrorMessage` rewritten to add the "unaffected" clause (Finding 2 fix); iter-1's Deviation-3 comment block superseded with the new rationale |
| `/data/projects/wp-component-editor/src/components/HistoryPanel.test.tsx` | `'No changes yet'` assertion updated to the new copy (exact-match `getByText`, update-don't-weaken — same matcher strength, no loosening) |

**No test file changed for `preflightErrorMessage`**: `MassMigrationPreviewDialog.test.tsx:256` asserts
`screen.getByText(/missing its section id or template path/i)` — an unanchored substring regex that still
matches after the new trailing clause. Confirmed via `rg -Fn` (no other test hardcodes this literal) and by
the green test run below.

## No Changes to Other Files

The full cumulative deliverable from iter-1 through iter-3 — every other rewrite-table row (toasts,
lost-values panel, save validator, the rest of reconciliation surfaces, empty states, upsell, the
migration-failure-toast straggler extraction, and iter-3's `noSectionsAddedYet` fix), the "Files changed"
lists, and Deviations 1/2/4/5 — is unchanged. See `generator-result-1.md` (full), `generator-result-2.md`
(full), and `generator-result-3.md` (full) for their content verbatim. Deviation 3 is superseded by this
iteration's Finding-2 fix (see below, not carried forward unmodified).

## Deviations

1. **(Carried forward, unmodified) `formatFailureReason` straggler extraction** — see `generator-result-1.md` Deviation 1.
2. **(Carried forward, unmodified) `cannotSaveAlert` truthfulness-pin honesty conflict, recorded for Phase 8** — see `generator-result-1.md` Deviation 2.
3. **(Superseded this iteration) `preflightErrorMessage`'s missing "unaffected" clause.** iter-1's Deviation 3 declined the clause on a 1-of-2-siblings repetition-avoidance rationale. This iteration's own edits (iter-3's `requestFailedWithStatus`/`popupFetchFailedFallback` fixes) shifted the render slot to 3-of-4 siblings carrying the clause, invalidating the original rationale; Finding 2 above applies the clause to `preflightErrorMessage`, closing this deviation rather than carrying it forward. No longer an open deviation.
4. **(Carried forward, unmodified) `scopeHandleErrorMessage` judged `kept` despite a lexical idiom mismatch** — see `generator-result-3.md` Deviation 4. Re-examined during this iteration's blanket-exclusion re-audit (it sits inside the same file as this iteration's fixes) and found no reason to revisit: the deviation's rationale is a deliberate register judgment (not a category-blanket miscategorisation), independently re-confirmed sound.
5. **(Carried forward, unmodified) exhaustive-enumeration scope statement** — see `generator-result-3.md` Deviation 5.
6. **New — re-audit scope boundary.** Per this iteration's explicit instruction to re-check "any other category-level blanket exclusion in your iteration-3 enumeration," I bounded the re-audit to the three files iter-3 itself enumerated (`editor.ts`, `validation.ts`, `mass-migration/strings.ts`) rather than also auditing the three non-mass-migration admin-island stores, which were never part of iter-3's (or any iteration's) enumeration and remain out of this task's edit surface per the prompt's Step 1/Section 4 boundary. Recording this as a Deviation in the sense that it is a scope-boundary judgment call made explicit rather than left implicit — not a scope overrun.

## Lessons applied

Carry-forward: `handoff-runtime-read` (weight 5) — re-read `generator-result-3.md` and
`evaluator-result-3.md` in full at Step 0 before any edit this iteration, plus live-read
`HistoryPanel.tsx`, `HistoryContext.tsx`, and `MassMigrationPreviewDialog.tsx` at HEAD rather than trusting
either handoff's paraphrase (the "jump back to any point" and "no network request has even fired" claims
above are both grounded in this iteration's own live reads, not carried from the evaluator's prose).
`test-failures-never-out-of-scope` (weight 5) — ran the full gate set after implementation; all green, no
red signal passed through.

New this iteration (still no prescribed lessons array — Phase 7 deliberately carries none):
`enumerate-then-reconcile-for-completeness-contracts` (weight 3) — re-applied per the retry's explicit
instruction: rather than trusting the two named findings as an exhaustive fix, ran an independent
per-file key re-enumeration (164/164 keys) and re-examined every key inside iter-3's blanket
catch-all sentence against its own render site rather than its category label. This is what surfaced
that `acceptFailedFallback`/`deleteValueFailedFallback`/`submitFailedFallback` deserved a re-derived
(not just re-cited) disposition, and confirmed no third hidden gap exists.

## Verification (this iteration)

```
npm run type-check
```
→ clean.

```
npm run lint
```
→ clean.

```
npm run test --
```
→ **131 test files passed (131), 2053 tests passed (2053)** — identical file/test counts to iter-1/2/3;
zero regressions, zero new failures (one existing assertion updated in `HistoryPanel.test.tsx`, no test
added or removed).

The four prompt-specified sweeps re-run against the current tree:

```
rg -Fn '—' src/strings/ src/admin/*/strings.ts src/hooks/useMigrationFailureDrain.ts
```
→ every hit is a code comment (module headers, `// ─── Section ───` banners, this iteration's new inline
rationale comments) or a pre-approved glyph row (`emptyValueGlyph`, `titleRuleSeparator`,
`menuLocationsSuffix`) — no reintroduced prose em dash in either of this iteration's two new/rewritten
string values.

```
rg -in 'powerful|seamless|frictionless|effortless|robust|game-changing|revolutionary|innovative|page builder' src/strings/ src/admin/*/strings.ts
```
→ exit=1, no hits.

```
rg -n 'JSON.stringify' src/hooks/useMigrationFailureDrain.ts
```
→ exit=1, no hits.

```
rg -n 'orphaned data|stale fields' src/strings/ src/admin/*/strings.ts
```
→ exit=1, no hits.

`git status --short` confirms this iteration touched exactly: `src/strings/editor.ts`,
`src/admin/mass-migration/strings.ts`, `src/components/HistoryPanel.test.tsx` (plus the
pre-existing, not-generator-authored iteration-cap edit to
`.context/praxis/specs/sek-brand-application/tasks/sba-7-2/evaluator/prompt.md`, which predates this
session and was not touched by this generator). No file outside the two in-scope stores and their one
consuming test was touched.

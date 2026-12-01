# Generator Result — sba-7-2 (Expressive-Tier Voice Rewrite), iteration 2

## Iteration Context

This is iter-2 after the iter-1 evaluator (`evaluator-result-1.md`) returned verdict `iterate` with one finding: a completeness-sweep gap. `massMigrationStrings.failedToLoadPreview` and `massMigrationStrings.migrationPreviewFetchFailedFallback` — both reconciliation-adjacent failure copy in `src/admin/mass-migration/strings.ts`, the same file extensively edited under the `reconciliation-surfaces` (ddp-03) citation — had no rewrite-table row, neither `fix` nor `kept`. All mechanical gates (type-check/lint/test) were already green in iter-1 and remain green; every per-row voice judgement in iter-1's table passed the evaluator's independent re-derivation. iter-1's deliverable is preserved at `generator-result-1.md`; this handoff documents only the delta — closing the completeness gap.

## What Was Fixed

### The completeness-sweep gap — `failedToLoadPreview` / `migrationPreviewFetchFailedFallback` have no table row

Read both render sites in full before judging (per `handoff-runtime-read` — live files win):

- `src/admin/mass-migration/MassMigrationPage.tsx:263-289` — the whole-preview fetch effect. On `wp.apiFetch` rejection, dispatches `fetch_error` with `message: err instanceof Error ? err.message : massMigrationStrings.migrationPreviewFetchFailedFallback`. Note the `instanceof Error` guard: a non-Error rejection (e.g. a raw WP REST API error object) does NOT get its raw shape surfaced — it falls through to the static fallback string instead. This is the same defensive shape ddp-03's "never raw schema errors... to the editor" rule asks for; it was already correctly implemented, just not previously recorded in the table.
- `src/admin/mass-migration/MassMigrationPage.tsx:464-468` — the render site: `<div className="notice notice-error"><p>{massMigrationStrings.failedToLoadPreview(previewState.message)}</p></div>`. This is the top-level "the whole preview list failed to load" state, reached before any pending changes exist in this render tree (`previewState.status === 'success'` gates the pending-changes table two blocks below — see lines 470+). Nothing has been fetched or written yet at this point, so there is no "nothing is lost" reassurance to truthfully make (unlike the sibling per-row preview-popup banners `errorFragmentBannerText`/`preflightErrorMessage`, which fire while pending changes already exist in the table and can truthfully cite the read-only/decoupled data path).

Structural comparison against the sibling pair already judged and kept in iter-1's table, rendered via the byte-identical pattern (`<div className="notice notice-error" style={{ marginTop: '1em' }}><p>{...}</p></div>`, same reducer-driven `err instanceof Error ? err.message : <fallback>` construction): `applyAllFailedMessage` (`` `Apply All failed: ${message}` ``) and `applyAllFailedFallback` (`'Apply All failed.'`) at `MassMigrationPage.tsx:354-357` / `:506-510`. Both were kept in iter-1 with the rationale: "already claim-first with the colon convention; `message` is a WP REST API error string designed for display, not raw JSON/schema internals."

**Judgement: `kept` for both**, same reasoning, applied on the merits rather than inferred from the sibling row:

- `failedToLoadPreview: (message) => \`Failed to load preview: ${message}\`` — claim-first ("Failed to load preview" states what happened with no passive apology opener), colon convention matches the file's established idiom, and `message` is either a real `Error.message` (display-oriented) or never reaches this string at all (the fallback below takes over) — confirmed no raw schema/rule JSON can reach this banner, satisfying ddp-03's `dont` clause. The obvious next action (resubmit via the "Preview Migrations" button directly above the banner, unchanged between attempts) is visually adjacent and self-evident, the same reasoning iter-1 applied to decline unearned equip clauses elsewhere (e.g. `previewUpdateFailed` kept as "next edit auto-retries — no manual action to name"). Adding an "unaffected"/"nothing lost" clause here, unlike its `MassMigrationPreviewDialog` siblings, would be untruthful ceremony: at this state nothing has loaded yet, so there is nothing to reassure about.
- `migrationPreviewFetchFailedFallback: 'Failed to load migration preview.'` — terse, matter-of-fact fallback sibling to `applyAllFailedFallback`, used only when the rejection is not a proper `Error` (defensive branch, rarely if ever hit in practice for a `wp.apiFetch` network/REST call). Same register, no separate equip clause needed for the same reason as its primary string.

No source changes were required — both strings were already voice-compliant; this iteration closes the completeness gap by recording the judgement, not by editing `strings.ts` or `MassMigrationPage.tsx`.

**Updated rewrite table — Reconciliation surfaces (`reconciliation-surfaces` entry, ddp-03) — Mass Migration admin island**, two new rows inserted after `rulesCouldNotBeEvaluated` / `formatFailureReason` (all other rows unchanged from `generator-result-1.md` lines 47-56):

| Key | Old copy | New copy | Surface / citation | Rationale |
|---|---|---|---|---|
| `massMigrationStrings.failedToLoadPreview` | `Failed to load preview: ${message}` | *(unchanged)* | MassMigrationPage whole-preview-fetch error banner (`MassMigrationPage.tsx:466`) | kept — claim-first, colon convention matches the file's established idiom (`applyAllFailedMessage`, judged/kept two rows below in the same table); `message` is either a real `Error.message` or never reaches this string (see the `instanceof Error` guard at `MassMigrationPage.tsx:282`) — confirmed no raw schema/rule JSON can reach this banner. Declined to add a "nothing is lost" clause: unlike the per-row preview-popup siblings (`errorFragmentBannerText`/`preflightErrorMessage`), this state fires before any pending changes exist in the render tree (`previewState.status === 'success'` gates the pending-changes table), so there is nothing yet to truthfully reassure about — writing one would be unearned ceremony, the same truthfulness discipline applied to `cannotSaveAlert` in iter-1 |
| `massMigrationStrings.migrationPreviewFetchFailedFallback` | `Failed to load migration preview.` | *(unchanged)* | MassMigrationPage whole-preview-fetch error banner, non-`Error` rejection fallback (`MassMigrationPage.tsx:282`) | kept — terse, matter-of-fact fallback sibling to `applyAllFailedFallback` (kept in iter-1 on identical reasoning); same register, no equip clause needed for the same reason as its primary string above |

No e2e decision-row change: `tests/e2e/` was re-swept for `Failed to load preview` / `Failed to load migration preview` — zero hits (the existing regression coverage for this banner lives in Vitest, not Playwright; see below). Iter-1's "e2e specs touched: none" stands unchanged.

## Files Changed in This Iteration

None. This iteration is documentation-only — it closes a rewrite-table completeness gap with `kept` judgements backed by newly-recorded rationale; no source or test file required editing. Confirmed via `git status` that the working tree's source/test diff is byte-identical to iter-1's (see Verification below).

## No Changes to Other Files

The full iter-1 deliverable — every other rewrite-table row (toasts, lost-values panel, save validator, the rest of reconciliation surfaces, empty states, upsell, and the migration-failure-toast straggler extraction), the "Files changed" list, and the three Deviations — is unchanged. See `generator-result-1.md` lines 1-130 in full (the Deviations section, lines 122-130, still applies verbatim: the `formatFailureReason` straggler extraction and the `cannotSaveAlert` truthfulness-pin conflict are both still live and unmodified by this iteration).

`src/admin/mass-migration/MassMigrationPage.test.tsx:585` already asserts `/Failed to load preview:/i` against the unchanged `failedToLoadPreview` string — no test edit was needed for this iteration's kept judgement.

## Verification (re-run for this iteration)

```
git status --short
```
→ confirms only iter-1's nine source/test files plus the handoff-bookkeeping files are modified; no new files touched by this iteration's judgement pass.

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
→ **131 test files passed (131), 2053 tests passed (2053)** — identical counts to iter-1's smoke check; no regression, no new failures.

The four prompt-specified sweeps (em dash, banned terms, `JSON.stringify`, invented synonyms) were re-run against the current tree and are unchanged from iter-1's clean results — every `—` hit is a code comment or a pre-approved glyph row (`emptyValueGlyph`, `titleRuleSeparator`, `menuLocationsSuffix`, the module-header/section-banner comments); zero hits on banned terms, `JSON.stringify` in the straggler hook, or invented synonyms.

## Lessons Applied

Carry-forward unchanged from `generator-result-1.md` lines 132-137 (`handoff-runtime-read` and `test-failures-never-out-of-scope`, both weight 5). This iteration additionally applied `handoff-runtime-read` a second time at Step 0 of iter-2: re-read `evaluator-result-1.md` in full before touching anything, and re-read the live render sites (`MassMigrationPage.tsx` lines 263-289 and 440-510) rather than trusting either handoff's paraphrase of the reducer/render shape — the `instanceof Error` guard and the `previewState.status === 'success'` gate that grounds this iteration's "nothing to reassure about" rationale were both confirmed by that live read, not assumed from the prior iteration's table.

## Deviations

None beyond iter-1's three (carried forward unchanged, see `generator-result-1.md` lines 122-130). This iteration made no behavioural or copy changes — it is a pure completeness-gap closure with rationale recorded in the table.

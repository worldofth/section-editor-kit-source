# Generator Result — sba-5-2: Component-Level Remap (iteration 2)

## Iteration Context

This is iter-2 after the iter-1 evaluator (`evaluator-result-1.md`) returned verdict `iterate` with two browser-checkpoint failures (Phase 2 scenarios 7 and 8) and matching Qualitative Feedback entries. All mechanical checks (`type-check`, `lint`, `test`) and Phase R cleanup-residue sweeps passed cleanly in iter-1 — nothing in that surface needed rework. iter-1's deliverable is preserved at `generator-result-1.md`; this handoff documents only the delta: the two fixes below, plus their in-lockstep test update.

## What Was Fixed

### Checkpoint 7 / Qualitative Feedback #1 — ambient-red rest-state delete icon

**Evaluator's finding**: `ComponentCard.tsx`'s rest-state delete-trigger icon button (`text-destructive hover:text-destructive`, line 263) rendered in ambient red (`#A7382D`) at idle on every section card — unconditionally, not just on hover — reproducing the exact "retired red trash icons" anti-pattern rules.json's `button` entry names as its counter-example. iter-1's destructive-discipline pass correctly rewrote `button.tsx`'s `destructive` cva variant (rest-state neutral, red-on-hover) and correctly left `ComponentCard.tsx`'s **confirm-step** buttons untouched (they are the genuine consequence moment), but missed that the rest-state **trigger** icon in the same file independently hardcoded `text-destructive` outside the cva variant system entirely — a separate site the iter-1 audit didn't catch.

**Fix**: `src/components/ComponentCard.tsx` line 269 (was line 263 in the evaluator's citation; iter-1's Inline-badge and toast edits shifted line numbers within the file) — `className="h-6 w-6 text-destructive hover:text-destructive"` → `className="h-6 w-6 text-muted-foreground hover:text-destructive"`. Neutral at rest (matching the sibling ghost icon buttons — duplicate/copy — which carry no colour override), red only on hover, consistent with rules.json's `button` do/don't pair and with the evaluator's own suggested fix shape.

### Checkpoint 8 / Qualitative Feedback #2 — unreachable lavender info toast

**Evaluator's finding**: `sonner.tsx`'s `info` classNames entry (lavender, `bg-selection! text-selection-foreground! border-selection!`) was authored correctly in iter-1 but never invoked anywhere in the application — a codebase-wide grep for `toast.info(` / bare `toast(` returned zero call sites. Every live toast is `toast.success` (green) or `toast.error` (red), so the task's own headline deliverable ("lavender info toasts") had no live expression; scenario 8's live-DOM check confirmed the reachable clipboard-copy toast rendered green, not lavender.

**Fix**: Re-examined the two existing `toast.success` call sites (`ComponentCard.tsx:125` and `InactiveFieldsPanel.tsx:50`, both "copied to clipboard" confirmations) against rules.json's toast entry — the only rule it states is "Info toasts in lavender; error red only for consequence"; the three-way info/error/success split (with success staying green-family) is this task's own prompt-level elaboration, so both channels needed to stay reachable, not just newly-reachable info at the cost of success.

Reclassified `ComponentCard.tsx:125`'s clipboard-copy confirmation from `success` to `info`: copying a section to the clipboard doesn't mutate any application state — it's a side-effect notice ("here's what happened," per rules.json's own ddp-07 "Claim first" citation on the `toast` entry), not a save/mutation outcome. This is also the exact call site the evaluator exercised and confirmed reachable in their iter-1 browser walk, so the fix directly closes the failing repro path. `InactiveFieldsPanel.tsx:50`'s "copied to clipboard" (an inactive/orphaned-field-value debug-copy utility) was deliberately left as `toast.success` — it's a distinct, genuinely reachable real user flow (reviewing/recovering inactive field data), so the green `success` channel remains live and testable via a real feature rather than becoming dead code in the other direction.

`src/components/ComponentCard.tsx` line 125: `toast.success(editorStrings.sectionCopiedToClipboard)` → `toast.info(editorStrings.sectionCopiedToClipboard)`, with an inline comment recording the rationale and citing the evaluator finding it closes.

## Files Changed in This Iteration

| File | Change |
|------|--------|
| `/data/projects/wp-component-editor/src/components/ComponentCard.tsx` | Delete-trigger icon rest-state colour: `text-destructive` → `text-muted-foreground` (hover still `hover:text-destructive`). Clipboard-copy confirmation: `toast.success` → `toast.info`, with inline rationale comment. |
| `/data/projects/wp-component-editor/src/components/ComponentCard.test.tsx` | Test lockstep for the toast channel change: `vi.mock('sonner', …)` gained an `info: vi.fn()` entry; `beforeEach` resets it; the "Copy to clipboard button" success-path test renamed ("...shows info toast on successful copy") and its assertion changed from `expect(vi.mocked(toast.success)).toHaveBeenCalledWith(...)` to `expect(vi.mocked(toast.info)).toHaveBeenCalledWith(...)`. The error-path test (`toast.error`) is unchanged. |

No other files were touched in this iteration.

## No Changes to Other Files

Every other file in iter-1's "Files changed" list (`src/index.css`, `src/components/ui/{button,input,slider,sonner}.tsx`, `src/components/ComponentSelectorModal.tsx`, `src/components/fields/{ColorField,GalleryField}.tsx`) is unchanged — see `generator-result-1.md` lines 51–61. The `@theme inline` mapping-table ADDENDUM (`generator-result-1.md` lines 63–70), the hardcoded-colour cleanup disposition table (lines 38–49), and the one-primary-per-surface audit (lines 24–36) all carry forward unchanged — the evaluator's Phase R sweep and scope-containment check both confirmed these as clean in iter-1, and neither of the two fixes above alters any disposition, audit verdict, or mapping-table entry from iter-1.

## Verification (iteration 2)

- `npm run type-check` → exit 0, no errors.
- `npm run lint` → exit 0, no errors.
- `npx vitest run src/components/ComponentCard.test.tsx src/components/ui/sonner.test.tsx src/components/InactiveFieldsPanel.test.tsx` → 3 files, 38 tests, all passing (includes the updated toast-channel assertions).
- `npm run test -- --run` (full suite) → 131 files, 2049 tests, all passing — no other test encoded the `text-destructive` rest-state class or the `toast.success`/`sectionCopiedToClipboard` pairing, so no additional test needed updating beyond `ComponentCard.test.tsx`.
- `npm run build:free` and `npm run build:premium` (Boundaries-sanctioned smoke check, and the `bundle-rebuild-precondition-for-typescript-regressions` lesson's hard precondition for any subsequent browser re-verification) — both succeeded, zero errors, fresh `dist/assets/main-*.js` hashes postdating these edits.
- `git status --short` shows exactly the two files enumerated above plus the pre-existing `handoffs/index.yaml` bookkeeping entry (not authored by this generator step) as modified; no new files, no deletions, no `dist/` artefacts tracked.

## Deviations

None beyond iter-1's (carried forward unchanged — see `generator-result-1.md` lines 86–95). Both iter-2 fixes are direct remediations of the evaluator's named findings, not departures from the prompt: the destructive-icon fix applies rules.json's `button` do/don't pair to a site the prompt's Section 3 destructive-discipline pass should have caught within its own named scope (`ComponentCard.tsx` was already open in this task for the Inline badge); the toast reclassification is a within-scope resolution of the prompt's own Section 6 deliverable ("lavender info toasts") using an existing call site named explicitly in the evaluator's suggestion, not a new site invented beyond the task's boundaries.

## Lessons applied (iteration 2 delta)

Carry-forward unchanged from `generator-result-1.md` lines 97–103 for `handoff-runtime-read`, `refactors-replace`, `bundle-rebuild-precondition-for-typescript-regressions`, and `portal-container-radix` (no toast portal-wiring changed this iteration; sonner's non-portalling confirmation still holds).

- **`test-failures-never-out-of-scope`** (weight 5) — re-applied this iteration: the toast-channel reclassification would have left `ComponentCard.test.tsx`'s "shows success toast on successful copy" test red (asserting `toast.success` where the code now calls `toast.info`); updated the mock, the reset, and the assertion in the same diff rather than leaving it to bit-rot or weakening the assertion to dodge the mismatch. Ran the full 2049-test suite (not just the touched file) to confirm no other test encoded the old destructive-icon class or the old toast channel.

## Boundaries confirmation

`npm run build:premium` and `npm run build:free` both completed successfully as the Boundaries-sanctioned smoke check. No git staging/commit commands were run. No progress entries or task-status updates were written. No sub-agents were spawned. No Playwright spec was authored or modified. Full validation-suite execution (including browser re-verification of checkpoints 7 and 8) remains the evaluator's job.

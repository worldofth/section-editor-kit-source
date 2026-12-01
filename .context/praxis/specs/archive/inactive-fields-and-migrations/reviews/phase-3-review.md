# Code Review: inactive-fields-and-migrations — Phase 3: TS migration runner

## Summary

Phase 3 delivered the TypeScript migration runner across two implementation tasks (ifm-3-1, ifm-3-2). ifm-3-1 produced the pure-data-layer half: a `migrateAfterReconcile(values, lostValues, fieldConfigs, migrations)` runner mirroring `reconcileValues`'s return shape, a module-level `MigrationFailure` buffer with atomic `splice(0)` drain, and 16 Vitest cases covering the eleven enumerated rule scenarios plus three array-type sub-cases (7b/7c/7d) and a mutation guard. Generator iteration 1 missed the `target-is-array` guard for compound paths like `repeater.subfield` (it descended into `repeater.fields`); iteration 2 corrected `resolveFieldConfig`'s non-traversable terminal case from `return null` to `return match` so the caller's `ARRAY_FIELD_TYPES` check fires correctly, and added test 7d.

ifm-3-2 wired the runner into `src/main.tsx` between `reconcileValues` and the `<App>` mount (synchronous, with a `config.migrations ?? []` fallback), and added a post-mount drain hook (`useMigrationFailureDrain`) called from `AppContent` immediately after `useGlobalSectionOrphanReconciliation`. The hook follows the canonical StrictMode pattern (`const mountedRef = { current: true }` declared inside `useEffect`, not `useRef(true)`) and emits FR-6-verbatim toast text via sonner. Three substantive deviations surfaced during execution and were all fixed in scope: (1) PHP `ConfigLoader::assemblePostType()` silently dropped the `migrations` key — added an explicit copy; (2) `PageTypeConfig` interface missing `migrations?: MigrationRule[]` — added; (3) Sonner `<Toaster />` effect-ordering — moved from last to first child of `PortalContainerProvider` so its store-subscribe effect fires before `AppContent`'s drain effect runs. Without this last fix the toast surface silently dropped first-mount toasts because they were published to zero subscribers; the unit tests passed regardless (they mock sonner at module level), only the Playwright failure scenario caught the bug.

The Playwright spec (`tests/e2e/free/migrations-per-page.spec.ts`) is spot-check flavour with two independent fixture-isolated tests (IFM-M1 happy path, IFM-M2 target-missing failure). It applies the multi-layer assertion shape: Layer 1 (UI / toast / absence of toast), Layer 2 (hidden-input readback with wrapper-shape discrimination matching `HiddenInput.tsx` verbatim), and Layer 3 (the new sync reconcile-then-migrate invariant — the spec never observes the pre-migration state). Final dispatch passed 3/3 in 26.3 s / 120 s budget (~4.6× headroom).

Assumption Validation Log rows A6 (Confirmed for TS side; PHP deferred to Phase 5) and A7 (Confirmed) were correctly shifted by the documentation step with citations into the test and Playwright artefacts.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `src/lib/migrations/failures.ts` | +25 (new) | PASS — atomic `splice(0)` drain; `peekFailures` returns `readonly`; buffer is module-private |
| `src/lib/migrations/runner.ts` | +227 (new) | PASS — pure, no input mutation, traversal stops at non-tabs/tab types and returns match for caller's `ARRAY_FIELD_TYPES` guard |
| `src/lib/migrations/runner.test.ts` | +312 (new) | PASS — 16 tests covering 11 enumerated cases + 7b/7c/7d array-type + 11b nested source traversal + mutation guard |
| `src/hooks/useMigrationFailureDrain.ts` | +33 (new) | PASS — canonical post-mount-async shape; StrictMode-safe `{ current: true }` declared in effect body; FR-6 verbatim message |
| `src/hooks/useMigrationFailureDrain.test.ts` | +111 (new) | PASS — 6 cases incl. StrictMode double-mount; module-level sonner mock |
| `src/main.tsx` | +14/-3 | PASS — migrate call sits between reconcile+merge and `createRoot`; `config.migrations ?? []` fallback present; wrapper-shape discriminator block unchanged |
| `src/App.tsx` | +9/-2 | PASS — `useMigrationFailureDrain()` in `AppContent` after `useGlobalSectionOrphanReconciliation`; `<Toaster />` reordered first under `PortalContainerProvider` with inline comment |
| `src/types/index.ts` | +6 | PASS — `migrations?: MigrationRule[]` added to `PageTypeConfig` (and the alternate `PostTypeConfig`) with comment |
| `site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php` | +3 | PASS — conditional copy of `migrations` in `assemblePostType()`; complements the round-trip + conflict-validation work landed in ifm-1-4 |
| `tests/e2e/fixtures/post-types/wce_e2e_test.yaml` | +9 | PASS — adds `newHandle` text field + two migration rules (`ifm_migrate_ok → newHandle`, `ifm_migrate_fail → nonexistent_path`); both happy + failure scenarios live in one fixture, each test seeds only the relevant flat key |
| `tests/e2e/free/migrations-per-page.spec.ts` | +303 (new) | PASS — spot-check flavour; independent fixtures with try/finally cleanup; wrapper-shape discriminator copied verbatim into Layer-2 readback helper |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `tsc -b --noEmit` exit 0, no output |
| Lint | PASS | `eslint .` exit 0, no output |
| Tests | PASS | 116 files / 1834 tests passing (20.6s) |
| Build (free) | PASS | `✓ built in 2.63s` — `main-9bsFnu6J.js` 595 kB |
| Build (premium) | PASS | `✓ built in 2.72s` — `main-DaqaBhwN.js` 507 kB |
| Playwright (optional re-run) | SKIP | Evaluator dispatch in ifm-3-2 passed 3/3 with 4.6× headroom; bundle timestamp (17:53) matches evaluator handoff; no stale-bundle suspicion |

## What's Good

- **Atomic drain pattern correctly executed.** `drainFailures` uses `buffer.splice(0)` and returns the spliced array — a single call returns and clears, so StrictMode's unmount+remount cannot replay the same failures. The unit test `'StrictMode double-mount: total toasts equals failure count, not 2×'` pins the contract; the failure-path Playwright scenario validates it end-to-end.
- **StrictMode mountedRef shape correctly executed.** `const mountedRef = { current: true }` is declared INSIDE the effect body, not via `useRef(true)`. The cleanup returns `() => { mountedRef.current = false }`. This matches the `strict-mode-mounted-ref` lesson and `useGlobalSectionOrphanReconciliation`'s precedent.
- **Wrapper-shape detection NOT regressed.** `git diff 74859393..HEAD -- src/main.tsx` shows the discriminator block (lines 62–101) is byte-identical to its Phase 2 close form. The only changes are the post-reconcile insertion of the migrate call, a variable rename (`initialLostValues` → `mergedLostValues`), and updated props passed to `<App>`.
- **`config.migrations ?? []` fallback present.** At `src/main.tsx:176`, the fallback is in place; every existing config in the repo has no `migrations` key, so the runner receives an empty array rather than `undefined` and is a no-op.
- **FR-6 verbatim toast format.** ``Migration failed: target path `<to>` does not exist in the current config.`` — backticks around the path, exact phrasing. Confirmed in both the format function and the unit-test/Playwright assertions.
- **Pure-function discipline.** `migrateAfterReconcile` builds new objects through `{ ...record }`, `setAtPath`, `deleteAtPath` and their nested equivalents; no `delete obj[k]` or direct index assignment against inputs. The mutation-guard test (line 296) asserts the input objects retain their original keys/values after the runner returns. Test 1 also indirectly verifies the runner returns a new top-level object (the destination key `title` appears).
- **`source-missing` reserved-but-unused contract honoured.** A ripgrep of `runner.ts` returns no matches for `'source-missing'`; the runner only emits `target-missing` or `target-is-array`. The reason slot survives in `MigrationFailure` and is handled defensively in `formatFailure` per the prompt's forward-compat instructions.
- **No premature abstraction in `src/lib/migrations/`.** The directory contains exactly `failures.ts`, `runner.ts`, `runner.test.ts`, plus `path.ts`/`path.test.ts` from ifm-1-2. No `pathOptions.ts`, no `ruleValidator.ts`. The path helpers (`getAtPath`, `setAtPath`, `deleteAtPath`, `resolveFieldConfig`, `isPlainObject`) live as private functions inside `runner.ts`.
- **Drain-hook location correct.** `useMigrationFailureDrain()` lives at `src/App.tsx:71`, inside `AppContent`, immediately after `useGlobalSectionOrphanReconciliation(config.fields)` and before the `useState` body. Mirror-symmetry with the orphan-reconciliation precedent is exact.
- **No `EditorStateContext` mutation from the drain effect.** A grep of `useMigrationFailureDrain.ts` for `setLostValues|removeSectionLostValue|useEditorState` returns no matches. The hook calls only `drainFailures()` and `toast.error()`. The migration's effect on `lostValues` flows through the pre-mount runner output that becomes `initialLostValues` at provider construction.
- **Mock referential stability satisfied in hook test.** `vi.mock('sonner', () => ({ toast: { error: vi.fn() } }))` is declared once at module level; `toast` is imported after the mock; `vi.mocked(toast.error).mockClear()` in `beforeEach` keeps the mock identity stable across tests while clearing call history.
- **Playwright spec discipline.** Spot-check flavour; no `test.describe.configure({ mode: 'serial' })`; independent fixture posts per test created+deleted in try/finally; no shared `createdPostId`; wrapper-shape discriminator copied verbatim from `HiddenInput.tsx` into `readHiddenInputState`; no `page.waitForTimeout(...)` waiting for migration; the first observable post-mount state asserted is the post-migration state.
- **Bundle rebuild precondition observed.** The evaluator's Phase 1 ran both `build:free` and `build:premium` before the Playwright dispatch; bundle timestamps confirm freshness; re-verified at this review by re-running both builds (clean).
- **Mostly bug-free under pressure.** ifm-3-2 surfaced three non-obvious issues during execution: a PHP passthrough silently dropping `migrations`, a missing TypeScript field on `PageTypeConfig`, and a React effect-ordering race for the Sonner subscribe. All three were root-caused, fixed in scope, recorded as deviations with rationale, and the failure-mode lesson (effect ordering) was documented in the inline `<Toaster />` comment.
- **Documentation accuracy.** Both session entries faithfully record what happened. ifm-3-2's deviation session correctly captures all three deviations with classification; the disposition-shifts narrative correctly identifies the Toaster effect-ordering as a new emergent pattern. The Assumption Validation Log shifts for A6 and A7 are well-cited.

---

## Section 1: Code Findings

Issues found in the code changes. Findings are categorised by severity and numbered sequentially. All severities are equally actionable.

### Critical (C)

None.

### High (H)

None.

### Medium (M)

**M1. Test 11b leverages a TypeScript-cast to bypass the `Field` type to inject a nested object as a `lostValues` value, but the runner is the wrong test surface for that scenario in production data.**

The test injects `lostValues = { tabs: { seo: { meta_desc: '...' } } as unknown as string }` — i.e., it forces a `Field` slot to carry a nested plain object so the deep-path source-read can exercise `getNestedAtPath`. Locations:
- Test: `src/lib/migrations/runner.test.ts:269–294`
- Helpers being exercised: `getNestedAtPath` / `setNestedAtPath` / `deleteNestedAtPath` in `src/lib/migrations/runner.ts:63–124`

Why this matters: in production, `lostValues` is `Record<string, Field>` where `Field` is the primitive-or-section-shape union; orphaned tabs branches are stored as top-level keyed orphans, not as nested objects. The runner's deep-source-traversal helpers therefore have no production caller — they are exercised only by a test that fabricates an impossible shape via a type cast. This is a small amount of dead code paying a small maintenance cost, but it also creates an implicit "we support deep-path sources from `lostValues`" contract that the spec does not specify and the FR-5 case enumeration does not require. Test 11 (the canonical case) covers what FR-5 requires (top-level source → tabs-branch destination). Test 11b is the place where the generator's iteration-1 multi-segment-source path lives on.

This is Medium rather than High because: (a) the helpers are pure and well-tested, (b) the contract is harmless if a future feature lands that DOES write nested lostValues, and (c) the iteration-1 process reflection's prompt-clarification suggestion identifies the right pre-emptive fix at the prompt level (clarify whether the runner is expected to handle multi-segment source reads). The runner code is correct; the gap is in the spec/prompt's silence on the multi-segment-source contract.

Suggested resolution: pick one of (a) remove `getNestedAtPath`/`setNestedAtPath`/`deleteNestedAtPath` and test 11b, narrowing the runner to single-segment source / multi-segment destination, OR (b) extend FR-5 (or a Phase 4 spec addendum) to declare that source paths support full dotted-path traversal too. Either resolution removes the silent contract. Defer to Phase 4 review.

**M2. Playwright spec's data-handle selector is dead; the field-visible wait is best-effort via a swallowed catch.**

At `tests/e2e/free/migrations-per-page.spec.ts:206`:

```ts
await page.waitForSelector('[data-handle="newHandle"], input[name="newHandle"]', { ... })
  .catch(() => { /* If data-handle selector not present, fall through to toast/Layer-2 check. */ })
```

A ripgrep of `src/components/` for `data-handle` returns zero hits — no React component emits that attribute. The `input[name="newHandle"]` branch may or may not match (the editor's input naming convention is not `name="<handle>"` at the top-level field — the hidden input is `name="wce_data"`). The selector being best-effort with a catch-and-continue is acceptable because the assertion that actually carries weight is Layer 2 (`values['newHandle'] === movedValue` at line 222–224). But: a future code-search for `data-handle` will return zero hits, leading a reviewer to either delete the wait (potentially destabilising the spec's timing) or hunt for a missing attribute.

This is Medium because: (a) the test passes today, (b) the Layer-2 readback is the load-bearing assertion, but (c) the swallowed catch + non-existent selector + non-matching input[name] selector together amount to a no-op wait. A reader cannot tell from the spec whether the wait was meaningful at any point.

Suggested resolution: either (a) remove the dead selector and rely solely on `.cf-section-editor__root > *` visibility (which the failure test already uses successfully at line 266) before the Layer-2 readback, OR (b) add a `data-handle` attribute on the actual field input/wrapper element in `TopLevelFields` / `FieldRenderer` so the selector becomes real. Option (a) is the smaller change and more consistent with the failure test.

**M3. The wiring-sites prompt did not warn about the Sonner `<Toaster />` effect-ordering trap, costing four debug iterations during generator execution.**

`ifm-3-2/handoffs/process-reflection-generator.md:8` records four iteration cycles diagnosing why the toast never appeared. The root cause was that `<Toaster />` was the LAST child of `PortalContainerProvider`, so its store-subscribe effect fired after `AppContent`'s drain effect, and the toast was published to zero subscribers. The fix is one line (reorder children); the discovery was non-obvious because the unit tests (mocking sonner at module level) and the type system give no signal.

This is a code finding only insofar as the wiring-sites static context file is part of the deliverable: a future task that uses similar effect-ordering coordination across providers will hit the same trap. The fix is now documented in the `<Toaster />` inline comment at `src/App.tsx:170–177`, which is good. But the lesson here is broader than this one file: a generator wiring any module-level store consumer needs to know that depth-first effect ordering applies. See Section 2 for the proposed lesson.

This is Medium rather than High because: (a) the bug was caught at integration test time, not production, (b) the fix is small and the documentation is now in place, (c) the deviation entry in `tasks/index.yaml` captures it.

Suggested resolution: address via Section 2's new lesson, plus an addition to `wiring-sites.md` for future tasks.

### Low (L)

**L1. `tasks/index.yaml` migrations field has a comment at `src/types/index.ts:1183` referring to "the migration runner (Phase 3)" while the field is on `SectionConfig` (per-section migrations), but Phase 3 actually only wires top-level migrations.**

At `src/types/index.ts:1183–1186`, the comment on the section-level `migrations` field reads: "Optional list of field-handle migrations to apply when loading saved data for this section. Evaluated by the migration runner (Phase 3) in order." But Phase 3's runner is called once at the top level (`main.tsx:176–182`); section-level migrations are not yet invoked anywhere. The runner accepts only the top-level fieldConfigs; per-section invocation is presumably a Phase 4 or later task.

This is Low because (a) the field is optional and harmless if set, (b) the runner can be invoked per-section by a future task without code change, (c) the comment overstates what Phase 3 actually does but does not affect runtime behaviour.

Suggested resolution: tighten the comment to "Evaluated by the migration runner when applied to this section's values (Phase 3 invokes it at the top level; per-section invocation lands in a later phase)." Or defer to Phase 4 when section-level migrations actually get wired.

**L2. `MigrationFailure.sectionPath` is always `[]` in the v1 runner; no test or production caller populates it.**

`src/lib/migrations/failures.ts:5` declares `sectionPath: Path`, but every `appendFailure` call in `runner.ts` (lines 199, 204) passes `sectionPath: []`. The format function at `useMigrationFailureDrain.ts:6–16` does not surface `sectionPath` in the toast text. Like `source-missing`, this is a reserved-but-unused slot — it exists for a future runner that walks per-section field configs and emits failures with the section's path included. The generator's coordination note flagged this at handoff time.

This is Low because (a) the type slot is harmless, (b) a future per-section invocation will populate it correctly, (c) ripgrep confirms no consumer reads it. But unlike `source-missing` (which has the defensive fall-through in `formatFailure`), `sectionPath` has no consumer at all — even the defensive path doesn't use it. The asymmetry is mildly confusing: a reader of `MigrationFailure` may infer that `sectionPath` is load-bearing in v1 when it is not.

Suggested resolution: either (a) document that `sectionPath` is reserved-but-unused at v1 in a comment on the type declaration, OR (b) defer until Phase 4/5 when per-section invocation lands and the slot is consumed. Option (a) costs one comment.

**L3. The `<Toaster />` ordering fix lacks a dedicated regression test.**

The fix at `src/App.tsx:170–177` is correct and well-documented inline, but no test enforces it. The unit tests mock sonner at the module level and so cannot exercise this ordering. The Playwright failure spec (IFM-M2) IS the regression net — but a future refactor that moves `<Toaster />` back under another subtree will pass type-check, lint, build, and unit tests, only failing at IFM-M2's toast-visible assertion. The signal is there but it is at the slowest layer.

This is Low because the regression net does exist (IFM-M2). A faster signal would be an integration test that renders `<App>` with a non-empty failures buffer pre-mount and asserts the toast renders in the DOM — but this requires un-mocking sonner, which is a larger refactor.

Suggested resolution: leave as-is. The Playwright spec is the canonical regression net per the multi-layer assertion shape lesson; faster signals can be added later if the Toaster ordering shifts again.

**L4. `MigrationFailure.rule` is typed as `MigrationRule` (a discriminated union); `formatFailure` discriminates via `'to' in failure.rule` rather than via `rule.delete`.**

At `src/hooks/useMigrationFailureDrain.ts:7,10`, the discriminator is `'to' in failure.rule`. This works correctly because `MigrationRule` is `{from, to}` xor `{from, delete}`. But the symmetric discriminator on `'delete' in failure.rule` (or a switch on a hypothetical `kind` tag) would be marginally more idiomatic if the union ever grows. This is a stylistic note only.

This is Low because the current discriminator is correct, exhaustive, and the union is small.

Suggested resolution: leave as-is unless the union expands.

### Process Observations

#### Common Friction Points

- **Sonner effect-ordering trap (ifm-3-2 generator, 4 iterations).** The depth-first effect-firing semantics of React are non-obvious; the unit tests mock sonner and so silently pass; the integration test surfaces the bug. Cost: four iteration cycles to root-cause.
- **PHP passthrough silently drops new YAML keys (ifm-3-2 generator, 1 iteration).** `ConfigLoader::assemblePostType()` is a whitelist-copy function; any new top-level config key must be explicitly added. The trap was diagnosed via PHP-rendered HTML analysis.
- **Test 11's source-traversal ambiguity (ifm-3-1 generator, 1 iteration).** The prompt's "tabs dotted-path traversal" wording was ambiguous between fieldConfig validation (which is what FR-5 requires) and full source-side multi-segment path reads (which test 11b exercises via a type cast). Resolved by implementing both — leaving the M1 finding as an artefact.
- **Bash output exceeding preview size (ifm-3-1 + ifm-3-2 evaluators).** Both evaluators had to Read the persisted output file separately to see the full test summary. Process-reflection-evaluator entries call this out; recurring across two tasks indicates a templating gap.
- **`repeater.fields` traversal error in iteration 1 (ifm-3-1).** The non-traversable terminal case returned `null` rather than the matched field config, so a path like `repeater.subfield` surfaced as `target-missing` rather than the correct `target-is-array`. Caught by the evaluator; fixed in iteration 2 with the additional test 7d.

#### Effective Patterns

- **Eleven-case enumeration as auditable contract (ifm-3-1).** The generator and evaluator both referenced the same numbered enumeration. The iteration-1 finding was a gap that the case enumeration did not cover (compound paths into repeaters) — the evaluator named the gap by case number, the iteration-2 fix added test 7d, both with clear traceability.
- **Predecessor-output static context as composite file (ifm-3-1).** Lifting the API surface from ifm-1-1 / ifm-1-2 / ifm-1-3 / ifm-2-1 into a single file kept the generator prompt body about behaviour, not signatures. The pattern stable across three+ tasks now (ifm-2-1, ifm-3-1, ifm-3-2).
- **Wiring-sites architectural-decision-context file (ifm-3-2).** The split between `predecessor-output.md` (API reference) and `wiring-sites.md` (architectural decisions: call-site, hook shape, StrictMode discipline, toast format) made each file's purpose self-evident. Both files were genuinely load-bearing — the generator referenced them at runtime per the process-reflection handoff.
- **FR-6 verbatim toast format pinned in prompt (ifm-3-2).** The generator's `formatFailure` matched the user-facing surface contract byte-identically because the prompt pinned the phrasing. The unit test and the Playwright test both assert on the exact string.
- **Layer 3 invariant as new audit dimension (ifm-3-2).** Naming "the spec does NOT see the pre-migration state at any frame" as a discrete audit dimension worked — the spec author wrote the test such that the first observable assertion is the post-migration state, with no `waitForTimeout` waiting for migration.
- **All deviations fixed in scope, none deferred (ifm-3-2).** Three deviations (PHP passthrough, TypeScript field, Sonner ordering) all closed within ifm-3-2 rather than punted as "infrastructure" or "out-of-scope". The `test-failures-never-out-of-scope` lesson held under pressure.
- **Bundle rebuild precondition observed at both task layers (ifm-3-2 evaluator).** `build:free` and `build:premium` ran in Phase 1 before Playwright dispatch; bundle timestamps newer than source edits; no false negatives.

#### Prompt Improvement Recommendations

- **Sonner `<Toaster />` ordering must be in `wiring-sites.md`.** Whenever a new module-level-store-consumer hook lands in `AppContent`, the wiring-sites file should warn that subscribe effects fire depth-first. The generator's process-reflection recommendation is exactly right; address by updating either the static context file or a new lesson (Section 2).
- **PHP `assemblePostType()` is the silent-drop trap for new YAML keys.** When a task adds a new top-level config key, the generator prompt must call out the PHP passthrough explicitly. ifm-3-2's process-reflection suggestion identifies this. The cheap fix is a wiring-sites entry: "If you add a new top-level config key consumed by the React side, verify `ConfigLoader::assemblePostType()` copies it; the function is a whitelist."
- **Test 11 source-traversal contract should be clarified at the prompt level.** ifm-3-1's process-reflection identifies the ambiguity. The prompt could clarify: "The runner's source paths are top-level keys only; only destination paths traverse the fieldConfigs via tabs/tab branches." If a future task DOES need source-traversal, declare it explicitly and add a runner method or test.
- **Large-output Read pattern for evaluator.** Both ifm-3-1 and ifm-3-2 evaluators noted Bash preview truncation. A short evaluator-prompt addendum — "If Bash returns 'output saved to <path>', Read that file with offset near the end (or with `tail -n 50`-equivalent)" — would save one Read cycle per evaluator dispatch when test output is large.
- **Compound-path coverage in test-case enumeration.** The eleven canonical cases caught the single-segment array-type guard via tests 7a/7b/7c but missed the compound-path variant (`repeater.subfield`). The iteration-1 gap was an absence-of-test, not a code defect; adding "for each array-type field, include a compound-path variant" to test-case enumeration discipline would have caught it pre-iteration-1.

---

## Section 2: Lesson Recommendations

Assessment of lesson prescription and application, plus specific recommendations for lesson evolution.

### Prescribed vs Applied Analysis

**ifm-3-1**: `lessons` array in `tasks/index.yaml` is empty (`[]`). Universal lessons (`test-failures-never-out-of-scope`, `handoff-runtime-read`, `out-of-scope-validation`, `fix-all-errors`, `agent-git-discipline`, `premature-abstraction`) load via the harness. Session-008 cites `test-failures-never-out-of-scope` as applied (full test suite ran after every change). The progress reflection does NOT explicitly cite `premature-abstraction`, but the deliverable is correct on that dimension (no `pathOptions.ts` or `ruleValidator.ts` was extracted), so the discipline was applied implicitly. Audit-trail gap is Low severity; the code evidence holds.

**ifm-3-2**: prescribed lessons in `tasks/index.yaml`: `post-mount-async-reconciliation` (weight 3). Universal lessons load via the harness. Session-009 cites all five lessons that landed in the lessons-applied array: `post-mount-async-reconciliation`, `test-failures-never-out-of-scope`, `bundle-rebuild-precondition-for-typescript-regressions`, `playwright-spec-multi-layer-assertion-shape`, `mock-referential-stability`. Each citation is concrete (line numbers, file references, specific behaviours), not boilerplate.

- `post-mount-async-reconciliation` — Code evidence: `useMigrationFailureDrain` is a post-mount `useEffect` in `AppContent`, NOT folded into `migrateAfterReconcile` or `reconcileValues`. ✓
- `strict-mode-mounted-ref` — Not cited in session-009's lessons-applied list, but the code applies it correctly (`{ current: true }` declared in effect body). ✓ Audit-trail gap (Low).
- `bundle-rebuild-precondition-for-typescript-regressions` — Cited correctly; evaluator's Phase 1 ran both builds before Playwright dispatch. ✓
- `playwright-spec-multi-layer-assertion-shape` — Cited correctly; Layer 1+2+3 all satisfied per evaluator audit and review. ✓
- `mock-referential-stability` — Cited correctly; module-level `vi.mock('sonner', ...)` with `mockClear` in `beforeEach`. ✓
- `test-failures-never-out-of-scope` — Cited correctly; the PHP and TypeScript fixes were absorbed in scope rather than deferred. ✓
- `premature-abstraction` — Not cited but applied correctly (the new code is one hook + one inline format function; no extraneous abstraction). ✓ Audit-trail gap (Low).
- `handoff-runtime-read` — Not cited but applied correctly (ifm-3-2's process-reflection records that ifm-3-1's generator-result-2.md was read at runtime to confirm signature). ✓ Audit-trail gap (Low).

All lessons whose code evidence matters were applied correctly. Three lessons were not cited in the lessons-applied array despite being demonstrably load-bearing (`strict-mode-mounted-ref`, `premature-abstraction`, `handoff-runtime-read`). This is an audit-trail gap, not a code defect — Low severity.

### Suggested Actions

**Recommendation L-1** (priority: medium)

- **New lesson candidate**: `module-store-subscribe-before-publish-effect-ordering` (or similar)
- **Rationale**: The Sonner `<Toaster />` ordering trap that bit ifm-3-2 for four iterations is generalisable. Any module-level store with a subscribe-on-mount pattern (sonner, react-hot-toast, possibly some Radix singletons, future event emitters) is subject to React's depth-first effect-firing order. A consumer effect that fires before the store has subscribers silently no-ops. The fix is to position the `<Provider>` / `<Toaster>` / mount point as a first-child or to subscribe synchronously rather than in an effect.
- **Evidence**: ifm-3-2 four-iteration debug cycle (`process-reflection-generator.md:8`). The fix is documented inline at `src/App.tsx:170–177`.
- **Categorisation**: Category `react`. Weight 2 (emerging — one observed instance; promote to 3 if seen again).
- **Counter-pattern**: Mocking the toast surface at module level (which both ifm-3-2 and the existing `useMigrationFailureDrain` test do) hides this bug. Tests give a false-green; only the integration layer catches it.

**Recommendation L-2** (priority: medium)

- **Sharpen**: `strict-mode-mounted-ref` (weight 2)
- **Rationale**: The lesson is cited in three places now (the lesson detail file, `useGlobalSectionOrphanReconciliation`'s comment, and ifm-3-2's `useMigrationFailureDrain`). Three concrete applications across two task spans suggest promotion from weight 2 to weight 3 (repeated → established). The ifm-3-2 task-creation-result.md anticipated this exact promotion: "consider promoting from weight 2 to weight 3 if another task in the spec or beyond hits the same pitfall."
- **Evidence**: lessons/index.yaml weight 2; ifm-3-2's correct application (`const mountedRef = { current: true }` declared in effect body, not `useRef(true)`); precedent in `useGlobalSectionOrphanReconciliation`; ifm-3-2 task-creation-result.md's explicit recommendation.
- **Action**: Increment weight in `lessons/index.yaml` and update the detail file to add ifm-3-2's `useMigrationFailureDrain` as the third concrete application.

**Recommendation L-3** (priority: low)

- **Sharpen**: `post-mount-async-reconciliation` (weight 3)
- **Rationale**: The lesson's load-bearing rule for ifm-3-2 was "drain the failures buffer post-mount, do not fold into the sync runner." This is a refinement of the original lesson (which was about network-resolution reconciliation). The drain hook is NOT async (no fetch, no debounce, no promise) but it is post-mount because the toast surface is post-mount. The lesson currently describes "network resolution" as the trigger; the broader pattern is "synchronous-pre-mount work that produces UI side effects must drain to UI surfaces in post-mount effects." Worth a one-line summary refinement.
- **Evidence**: ifm-3-2's drain hook is synchronous (no `await`), but still post-mount because `toast.error` requires the sonner subscriber. The original lesson summary ("Editor-side reconciliation that requires network resolution belongs in a post-mount async effect / custom hook") is narrower than the pattern's actual applicability.
- **Action**: Refine the summary to "Pre-mount synchronous work that produces UI side effects (toasts, modals, focus shifts) must drain to UI surfaces in a post-mount effect — including network-resolved reconciliation AND synchronous buffer drains. Reason: UI primitives (sonner, focus, portals) are not subscribed at pre-mount."

**Recommendation L-4** (priority: low)

- **Audit-trail discipline reminder**: when applying multiple universal lessons in a deviation session, list every load-bearing lesson in the `lessons_applied` block — including those that are obvious. Session-009 omitted `strict-mode-mounted-ref`, `premature-abstraction`, and `handoff-runtime-read` despite applying them. This is captured in the existing `handoff-runtime-read` (weight 5) which already covers the discipline; no new lesson needed, but a process-template reminder may help.
- **Action**: Defer to template-level guidance in `templates/documentation/standard.md` or `deviation.md`'s lessons-applied section. Could add a checklist: "list every lesson cited in the prompt that the code applies, even universals."

**Recommendation L-5** (priority: low)

- **Possible new lesson candidate (defer)**: `whitelist-passthrough-as-silent-drop-trap` — when adding a new top-level config key consumed by the React side, the PHP `assemblePostType()` passthrough is the canonical place a key silently drops. Generalisable to any whitelist-copy pattern.
- **Rationale**: ifm-3-2 hit this exactly once; needs another instance before being worth a dedicated lesson. A wiring-sites template entry is the lighter-weight intervention (see Section 3).
- **Defer**: do not codify yet; revisit at Phase 4 review when MigrationsEditor lands and the PHP passthrough is exercised again.

---

## Section 3: Template Catalogue Recommendations

Assessment of task design quality and recommendations for template catalogue evolution.

### Task Design Assessment

**ifm-3-1 (advisory_template: `generator/general.md`)**

- Was `general.md` the right choice? Yes. The deliverable is pure-TypeScript module work with no React, no JSX, no UI. The customisations (predecessor-output static context, eleven-case enumeration, "no premature abstraction" + "no source-missing emission" rules) addressed the specific risks. The evaluator catch on iteration 1 (the `repeater.fields` traversal gap) was a legitimate code defect, not a prompt design failure — the eleven canonical cases enumerated single-segment array-type destinations (7a/7b/7c) but not compound-path destinations (added as 7d in iteration 2).
- Were the eleven enumerated cases sufficient? Almost. The case enumeration covered the 11 FR-5 scenarios + 3 array-type sub-cases, but missed the compound-path array-type variant (`repeater.subfield`). Iteration 2 added the missing case. A future iteration of the test-enumeration discipline could include "for each array-type field, include a compound-path variant" as a default.
- Were the validations correct? Yes. `[type-check, lint, test]` matches the deliverable; no build or browser needed; PHP was correctly excluded.

**ifm-3-2 (advisory_template: `generator/react-component.md`)**

- Was `react-component.md` + the wiring-sites architectural-decision-context the right combination? Yes. The task touched main.tsx (data flow), App.tsx (provider tree mutation), a new hook, and a new Playwright spec — the full React-component template surface. The split into two static context files (predecessor-output + wiring-sites) was correctly applied per the ifm-1-3 / ifm-2-1 precedent.
- Did the Layer 3 invariant audit dimension work? Yes — explicitly named, audited by the evaluator (browser_checkpoints + Phase 3 audit citations), and satisfied by the spec (no `waitForTimeout` for migration; first observable assertion is post-migration state).
- Were the validations correct? Yes. `[type-check, lint, test, browser]` matches the deliverable; build correctly captured by the evaluator's Phase 1 precondition rather than the array.
- Was `deviation.md` the right documentation template? Yes — the task-creation-result.md anticipated two design-space deviations (hook vs inline; format function inline vs builder), and three unanticipated infrastructure deviations actually occurred. The deviation template absorbed all five cleanly.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ifm-3-1 | `templates/base/standard-pipeline.yaml` | 6 customisations | None — `general.md` fits pure-TS utility work; predecessor-output static context + eleven-case enumeration are reused patterns |
| ifm-3-2 | `templates/base/standard-pipeline.yaml` | 6 customisations | None — `react-component.md` fits the wiring + hook + Playwright spec composition; deviation.md anticipated design-space choices; Layer 3 invariant is a new audit dimension layered on multi-layer assertion shape |

### Pattern Observations

- **Predecessor-output static context is now stable across three task spans (ifm-2-1, ifm-3-1, ifm-3-2).** Each task lifted predecessor API surfaces into a separate file rather than inlining them in the prompt body. The pattern is consistent enough that it could move from "pattern observation" to "standard recommendation" in the composition diagram or the `templates/generator/predecessor-output.md` reference shape. The customisation entry on every recent manifest cites the same shape — this is a strong signal.
- **Architectural-decision-context (wiring-sites) is stable across two task spans (ifm-1-3, ifm-2-1, ifm-3-2).** Each task with non-trivial integration choices used a wiring-sites file separate from the predecessor-output file. The ifm-3-2 wiring-sites file resolved four orthogonal decisions (call-site location, hook shape, StrictMode discipline, toast format). This is mature pattern worth codifying explicitly.
- **Test-case-enumeration-in-prompt discipline (eleven cases for ifm-3-1, six cases for ifm-3-2's hook) worked.** The case enumeration is the contract the evaluator audits against. For ifm-3-1, the enumeration missed the compound-path array-type variant; for ifm-3-2, the enumeration captured all hook cases correctly. The discipline is sound; the enumeration coverage could include "compound-path variants for each enumerated single-segment case" as a default.
- **Layer 3 invariant as audit dimension is novel for Phase 3.** The synchronous-state invariant (the spec does NOT observe the pre-migration state) is the third layer added to the multi-layer assertion shape. It is task-specific: not every feature has a synchronous-state invariant to defend. But it generalises: any feature where the initial render must reflect a transformation rather than a transition (e.g., a future feature where pre-mount auth filtering replaces post-mount role-checking, or pre-mount theme application replaces post-mount theme animation) would apply the same Layer 3 audit.
- **Effect-ordering as a load-bearing wiring concern is new.** The Sonner `<Toaster />` placement bit ifm-3-2 because the wiring-sites file framed call-site location (where) but not effect ordering (when). A wiring-sites template addendum on "effects fire depth-first; module-level-store-consumer effects must be ordered with their subscribe sites" would have caught the trap pre-iteration.

### Specific Recommendations

**Recommendation N1** (priority: medium)

- **Template**: `templates/generator/wiring-sites.md` (or whatever the architectural-decision-context reference shape is named)
- **Change**: Add a "Provider / store-subscriber ordering" section. When a new effect in a child component consumes a module-level store (sonner, react-hot-toast, event emitters), the `<Provider>` mounting the subscribe-on-mount effect must precede the consumer in document order under React's depth-first effect-firing rule.
- **Evidence**: ifm-3-2 generator process reflection records four iteration cycles diagnosing this. The fix is now inline-documented at `src/App.tsx:170–177`. A wiring-sites entry would have caught the trap pre-iteration.
- **Rationale**: The trap is non-obvious, the unit tests give false-green (module-level mocks bypass the subscribe), and the only signal is the integration layer. A pre-emptive wiring-sites bullet would save four iterations.

**Recommendation N2** (priority: medium)

- **Template**: `templates/generator/wiring-sites.md` (or `templates/generator/react-component.md`'s "What you must not skip" section)
- **Change**: Add a "PHP passthrough check" section. When adding a new top-level YAML config key consumed by the React side, verify `site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php::assemblePostType()` includes a copy of the key. The function is a whitelist-copy pattern; unknown keys are silently dropped.
- **Evidence**: ifm-3-2 generator process reflection records one iteration diagnosing this (`config.migrations` always `undefined` because YAML wasn't propagating). The fix added three lines to `ConfigLoader.php`. Defer codification until another instance — but document in `wiring-sites.md` now.
- **Rationale**: The trap is silent (no error; the key just doesn't arrive); the only signal is the integration test failure. A pre-emptive check in `wiring-sites.md` saves debug cycles for future config-key additions.

**Recommendation N3** (priority: low)

- **Template**: `templates/generator/playwright-spec-multi-layer.md` (per the existing multi-layer assertion shape lesson)
- **Change**: Document the Layer 3 invariant pattern as an optional third layer. The pattern is: for features where the post-mount initial render must reflect a pre-mount transformation (not a post-mount transition), the spec must assert the post-transformation state as the FIRST observable frame, without `waitForTimeout` or staging assertions on intermediate state.
- **Evidence**: ifm-3-2 task-creation-result.md named the Layer 3 invariant explicitly; the spec author wrote the test to match; the evaluator audited it as a discrete dimension. The pattern is novel for Phase 3 but generalises to any sync-transform-then-mount feature.
- **Rationale**: The Layer 3 invariant is task-specific but the pattern recurs. Documenting it in the multi-layer assertion shape reference lifts a useful audit dimension into the template catalogue.

**Recommendation N4** (priority: low)

- **Template**: `templates/evaluator/prompt.md` Phase 2 (Playwright dispatch) preamble
- **Change**: Add a "Large output handling" note. When Bash returns "output saved to <path>" because the test/build output exceeds preview size, Read the persisted file with `offset` near end-of-file or `limit` for the last 50 lines.
- **Evidence**: ifm-3-1 and ifm-3-2 evaluator process reflections both noted the friction. Recurring across two tasks suggests the gap is template-level, not task-level.
- **Rationale**: The friction is small per occurrence but cumulative; a one-paragraph addendum addresses it.

**Recommendation N5** (priority: low)

- **Template**: `templates/generator/general.md` (or whichever template owns test-case enumeration discipline)
- **Change**: Add a "compound-path coverage" sub-rule. For each enumerated single-segment case that touches a typed field (array-type guards, repeater detection, sections traversal), include a compound-path variant in the test enumeration.
- **Evidence**: ifm-3-1 iteration 1 missed `repeater.subfield` as a compound-path destination case; iteration 2 added test 7d. The eleven canonical cases enumerated single-segment array-types but not their compound-path variants.
- **Rationale**: One additional test case per typed-field-with-guard would have caught the iteration-1 gap pre-evaluator. Defer to Phase 5 review if the same gap recurs in PHP runner tests; codify if it does.

---

## Phase 3-Specific Analyses

Four appendices specific to Phase 3's deliverables.

### Appendix A: Runner Purity Audit

For each of the eleven enumerated rule cases (and the additional sub-cases) in `src/lib/migrations/runner.test.ts`, verifying that input objects are not mutated:

1. **Move from lostValues to a primitive in values** (`runner.test.ts:53–64`) — input `lostValues` not mutated: Y (implicit — destination `title` ends up in `out.values`, `heading` removed from `out.lostValues`; the mutation-guard test at line 296 confirms input identity preservation in the equivalent case). Input `values` not mutated: Y (returned a new object via spreads in `setAtPath`/`deleteAtPath`).
2. **Move from values to a primitive in values** (`runner.test.ts:66–77`) — Y.
3. **Delete from lostValues** (`runner.test.ts:79–90`) — Y.
4. **Delete from values** (`runner.test.ts:92–103`) — Y.
5. **Source missing entirely (no-op return)** (`runner.test.ts:105–116`) — Y. Buffer remains empty (`peekFailures()).toHaveLength(0)`): Y.
6. **Target missing in fieldConfigs** (`runner.test.ts:118–133`) — Y. Buffer has one `target-missing` failure: Y.
7. **Target is a repeater (single segment)** (`runner.test.ts:135–147`) — Y. Buffer has one `target-is-array` failure: Y.
7b. **Target is a sections field (single segment)** (`runner.test.ts:149–160`) — Y.
7c. **Target is a children field (single segment)** (`runner.test.ts:162–173`) — Y.
7d. **Target is a compound path through a repeater (`repeater.subfield`)** (`runner.test.ts:175–197`) — Y (added in iteration 2; confirms `target-is-array` fires for compound-path destinations).
8. **Multi-rule chain (a→b then b→c)** (`runner.test.ts:199–214`) — final state has `c` populated AND `a`+`b` absent: Y (explicit negative assertions at lines 211–212).
9. **Multi-rule with mixed success and failure** (`runner.test.ts:216–233`) — first rule's effect preserved AND second rule's failure recorded: Y.
10. **Empty migrations array** (`runner.test.ts:235–245`) — inputs returned structurally unchanged: Y.
11. **Dotted-path traversal into a tabs branch** (`runner.test.ts:247–267`) — Y.
11b. **Dotted-path source traversal from nested lostValues tabs structure** (`runner.test.ts:269–294`) — Y. NOTE: this test exercises code paths (`getNestedAtPath`/`setNestedAtPath`/`deleteNestedAtPath`) whose production caller is not established by FR-5 — see Finding M1.
12. **Mutation guard** (`runner.test.ts:296–310`) — input `values.old_field` and `lostValues.orphan` retain original values AND `'orphan' in lostValues` is still `true` after the runner returns. Y.

**Source-mutation grep**: `rg "delete |\b\w+\[\w+\]\s*=\s*" src/lib/migrations/runner.ts` shows zero mutations of input objects. The runner uses spreads and recursive copies exclusively. `delete copy[head]` (lines 95, 116) operates on local copies, not inputs. ✓

All twelve verified cases pass. No High findings from this appendix.

### Appendix B: Buffer Atomicity Trace

1. **Append**: `appendFailure(failure)` pushes to the module-level buffer at `failures.ts:12–14`. Verify the buffer is a single module-scoped array (NOT a class instance, NOT inside a singleton wrapper): Y (`const buffer: MigrationFailure[] = []` at `failures.ts:10`). Verify the array is not exported directly (accessor functions only): Y (no `export buffer` or equivalent; only `appendFailure`, `drainFailures`, `peekFailures`).
2. **Drain**: `drainFailures()` at `failures.ts:18–20` uses `return buffer.splice(0)` — atomic return-and-clear in one call. Y. Verify the StrictMode double-mount unit test asserts that total `toast.error` calls equal failure count, not 2× count: Y (`useMigrationFailureDrain.test.ts:72–96` — explicit "still exactly 2 total" assertion).
3. **Peek**: `peekFailures()` at `failures.ts:22–24` returns the current contents WITHOUT clearing. Y. Verify the `peekFailures` return type is `readonly MigrationFailure[]`: Y (`failures.ts:22` — `: readonly MigrationFailure[]`).
4. **Test isolation**: `beforeEach(() => drainFailures())` at `runner.test.ts:7–9` drains the buffer between tests. Y. Equivalent in `useMigrationFailureDrain.test.ts:14–17`. Y.

All four verifications pass. No findings from this appendix.

### Appendix C: Wiring Trace

1. **Main.tsx call-site**: `migrateAfterReconcile` called at `main.tsx:177–182`, between the `mergedLostValues` merge (line 170) and `createRoot(rootElement).render(...)` (line 184). Y. The call passes `config.migrations ?? []` (with the nullish fallback) at line 176. Y. The runner's output flows through `<App>` props as `initialValues={migratedValues}` / `initialLostValues={migratedLostValues}` at lines 188–189. Y.

2. **Wrapper-shape detection NOT regressed**: `git diff 74859393..HEAD -- src/main.tsx` shows the discriminator block (lines 62–101 / `isWrapperShape` logic) is unchanged. The only changes are: (a) one import added (line 9: `migrateAfterReconcile`), (b) variable rename `initialLostValues` → `mergedLostValues` (line 170), (c) addition of the migrate-call block (lines 172–182), (d) updated prop names in the `<App>` render (lines 188–189). Y.

3. **App.tsx hook location**: `useMigrationFailureDrain()` is at `src/App.tsx:71`, inside `AppContent`, immediately after the `useGlobalSectionOrphanReconciliation(config.fields)` call (line 67–70). Y. NOT in `App` (outside `EditorStateProvider`). Y. (Note: the orphan-reconciliation call is gated by `__FEATURE_FIELD_GLOBAL_SECTION__` compile-time constant; the migration drain hook runs unconditionally. The unconditional placement is correct — migrations are a free feature.)

4. **No EditorStateContext mutation from drain effect**: ripgrep of `useMigrationFailureDrain.ts` for `setLostValues|removeSectionLostValue|useEditorState` returns zero matches. The hook calls only `drainFailures()` and `toast.error(formatFailure(f))`. Y.

5. **StrictMode discipline**: `useMigrationFailureDrain.ts:19–32` — `const mountedRef = { current: true }` declared at line 22 INSIDE the `useEffect` body, NOT via `useRef(true)` outside. Y. The cleanup return sets `mountedRef.current = false` at lines 29–31. Y.

All five verifications pass. No findings from this appendix.

### Appendix D: Playwright Multi-Layer Audit (with Layer 3 invariant)

Auditing `tests/e2e/free/migrations-per-page.spec.ts`:

- **Layer 1 — happy-path test (IFM-M1, lines 179–240)**:
  - Migrated field's value visible at the destination handle: Y (best-effort wait at line 206 with swallowed catch; assertion is via Layer 2 readback at lines 220–224 — see Finding M2 on the dead `data-handle` selector).
  - No toast surfaces (assert via explicit `expect(toastVisible).toBe(false)`): Y (lines 214–216).
  - InactiveFieldsPanel does NOT list the source handle: Implicit via Layer 2 (`expect(lostValues).not.toHaveProperty('ifm_migrate_ok')` at lines 226–229). The spec does not directly assert on the InactiveFieldsPanel UI for the happy path, which is acceptable because the panel is empty when there are no lostValues. Y (acceptable).

- **Layer 1 — failure test (IFM-M2, lines 242–302)**:
  - Toast surfaces with the FR-6 verbatim message format: Y (lines 270–273 — exact string ``Migration failed: target path `nonexistent_path` does not exist in the current config.``).
  - InactiveFieldsPanel still lists the source handle (no data destruction): Implicit via Layer 2 (`expect(lostValues).toHaveProperty('ifm_migrate_fail')` at lines 278–281). Spec does not directly assert on InactiveFieldsPanel UI but Layer 2 covers the assertion. Y.

- **Layer 2 — happy-path readback** (lines 219–229): hidden input parsed via `readHiddenInputState`, wrapper-vs-flat discrimination applied (the helper function at lines 133–170 copies the discriminator from `HiddenInput.tsx` verbatim). `parsed.values` contains the new handle: Y. `parsed.lostValues` does NOT contain the old handle: Y.

- **Layer 2 — failure readback** (lines 276–291): parsed `lostValues` still contains the old handle: Y. `parsed.values` does NOT contain the declared non-existent destination: Y. Source value preserved: Y.

- **Layer 3 — synchronous invariant** (NEW for Phase 3):
  - The happy-path test does NOT observe the pre-migration state at any frame. The spec's first assertion on the destination field reads its moved value, NOT empty / undefined: Y (Layer 2 `values['newHandle']` assertion at lines 222–224; no preliminary assertion on empty state).
  - The spec's first assertion on the source handle (if any) is that it is absent: Y (Layer 2 `lostValues.not.toHaveProperty('ifm_migrate_ok')` at lines 226–229).
  - No `page.waitForTimeout()` is used to "wait for migration to complete": Y (ripgrep of the spec returns zero matches for `waitForTimeout`).

- **Spec independence**:
  - No `test.describe.configure({ mode: 'serial' })` invocations: Y (line 177 explicit comment "No test.describe.configure({ mode: 'serial' }) — each test is independent.").
  - Each test creates and tears down its own fixture in try/finally: Y (lines 191/230–239, 255/292–301).
  - No shared `createdPostId` variable across tests: Y (`postId` is local to each test).

- **Cleanup**: Each test's `finally` block deletes the throwaway post via `DELETE /wp-json/wp/v2/wce_e2e_test/${postId}?force=true`. Y (lines 230–239, 292–301). No `git checkout -- <path>` because the fixture YAML changes are committed (the migration rules live in the shared fixture; no per-test fixture mutation).

- **Bundle precondition**: Playwright dispatched after `npm run build:free && npm run build:premium` in the most recent iteration loop. Y (evaluator-result-1.md Phase 1 mechanical-check section confirms both builds ran at 17:53; bundle filename `main-9bsFnu6J.js` matches the timestamp). At review time, re-running both builds clean confirms freshness.

Layer 1 happy-path / failure: PASS with one Medium finding (M2: dead `data-handle` selector + swallowed catch on best-effort wait). Layer 2 happy-path / failure: PASS. Layer 3 invariant: PASS. Spec independence / cleanup / bundle precondition: PASS.

No High findings from this appendix; one Medium (M2) noted.

---

## Recommendation: APPROVE

Phase 3 delivered the TypeScript migration runner and its post-mount toast drain integration with all critical contracts honoured: pure-function purity, atomic buffer drain, StrictMode-safe `{ current: true }` mountedRef, FR-6 verbatim toast format, synchronous reconcile-then-migrate sequencing, `config.migrations ?? []` fallback, wrapper-shape detection preserved, drain hook in `AppContent` with no `EditorStateContext` mutation, multi-layer Playwright assertions including the new Layer 3 invariant. All five validation gates pass cleanly. Three deviations during ifm-3-2 (PHP passthrough, TypeScript field, Sonner ordering) were caught, root-caused, fixed in scope, and documented with rationale; the Sonner ordering fix is well-inline-commented.

Three Medium findings (M1 multi-segment-source helpers without a clear production caller, M2 dead `data-handle` selector with swallowed catch, M3 Sonner effect-ordering trap not in wiring-sites template) are minor concerns: M1 is dead-code/dead-contract on a small helper set; M2 is a comprehension gap not a runtime defect; M3 is documentation/template debt that the inline comment at `src/App.tsx:170–177` partially mitigates. Four Low findings (L1–L4) are documentation or stylistic. None blocks closing the phase.

Section 2 surfaces five lesson recommendations: one new lesson candidate (module-store subscribe-before-publish effect ordering), one weight promotion (`strict-mode-mounted-ref` 2 → 3), one summary sharpening (`post-mount-async-reconciliation` broadened beyond network resolution), one audit-trail discipline reminder, one deferred lesson candidate. Section 3 surfaces five template recommendations: two medium-priority wiring-sites additions (provider/store-subscriber ordering, PHP passthrough check), one Layer 3 invariant codification, one evaluator large-output Read pattern, one compound-path coverage discipline for test-case enumeration.

Recommend APPROVE with optional cleanup actions (M1 dead helpers, M2 dead selector, L1 misleading comment) addressable in a Phase 3 review-fix pass or deferred to Phase 4 where the per-section migration invocation and MigrationsEditor land and these contracts will be exercised again.

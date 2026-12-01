# Code Review: inactive-fields-and-migrations — Phase 7: Per-change interactive surface

## Summary

Phase 7 extends the Mass Migration admin page (delivered in Phase 6) with a per-row interactive surface: the single "Apply" button per row is replaced by four peer actions — Accept, Delete Value, Manually Edit, and Preview — and the Preview action opens a Radix Dialog containing a srcdoc-rendered iframe of the post-migration section via the existing `/wce-preview/{postId}/fragments` endpoint. Two implementation tasks shipped:

- **ifm-7-1** (3 iterations): new `MassMigrationPendingChangeList` React component owning per-row state for the first three actions plus a stable Preview placeholder; refactor of `MassMigrationPage.tsx` removing the predecessor single-Apply scaffold (`rowApplyStates`, `handleApplyRow`, `RowApplyStatus`); Playwright spec refresh (Test 4 unconditional + 3 new tests). Iteration 3 also fixed an in-scope production bug in `RestController::handleMigrationsApply` (missing section-scope routing branch) surfaced by a Layer 2 readback assertion.
- **ifm-7-2** (3 iterations): new `MassMigrationPreviewDialog` Radix component; server-side `PendingChange` extension adding three required fields (`sectionId`, `templatePath`, `proposedValues`); PHPUnit coverage; Playwright spec extension (Tests 7 and 8). Iteration 3 created a fixture-companion Blade template (`blocks/mass-migration-test.blade.php`).

Both tasks reached `pass` with all six mechanical checks green; the Playwright suite ends at 17/17 across both project variants. The four-action row is coherent, the predecessor scaffold is fully removed, the iframe is sandboxed defense-in-depth, and PHP array copy-on-write guarantees the `proposedValues` computation does not mutate stored data. Two High and three Medium findings are surfaced below; none block approval. Assumption A5 ("Per-change 'manually edit' action is genuinely useful UX") is reconciled to **Refined** (see Appendix A — the documentation step's "Confirmed" verdict is generous; the affordance lands cleanly but its real-world usefulness still rests on post-merge usage signal).

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `src/admin/mass-migration/MassMigrationPendingChangeList.tsx` | +511 (new) | PASS |
| `src/admin/mass-migration/MassMigrationPendingChangeList.test.tsx` | +569 (new) | PASS |
| `src/admin/mass-migration/MassMigrationPreviewDialog.tsx` | +304 (new) | PASS |
| `src/admin/mass-migration/MassMigrationPreviewDialog.test.tsx` | +284 (new) | PASS |
| `src/admin/mass-migration/MassMigrationPage.tsx` | +172/-258 (refactor) | PASS |
| `src/admin/mass-migration/MassMigrationPage.test.tsx` | +38/-? | PASS |
| `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` | +245 | PASS (one M-finding on apply-all gap) |
| `site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php` | +7 | PASS |
| `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php` | +254 | PASS |
| `site/web/app/themes/sage/resources/views/blocks/mass-migration-test.blade.php` | +10 (new) | PASS (fixture companion) |
| `tests/e2e/premium/mass-migration-admin.spec.ts` | +610 | PASS |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Docker preflight (`make ps`, `make isAccessible`) | PASS | Premium site HTTP 200; all four containers running |
| Type-check (`npm run type-check`) | PASS | exit 0, no output |
| Lint (`npm run lint`) | PASS | exit 0, no output |
| Vitest (`npm run test --`) | PASS | 122 files, 1939 tests, all green |
| Build (`npm run build`, premium profile default) | PASS | `massMigrationAdmin-*.js` emitted at 32.42 kB; vendor-react/main bundles unchanged. Free-build leak audit: zero matches for `MassMigrationPreviewDialog` or `MassMigrationPendingChangeList` in `dist/assets/*.js` of the free plugin. |
| PHP tests (`make test`) | PASS | 207 tests, 1052 assertions (premium); includes the two new PendingChange-extension tests and the two new section-scope-apply tests |
| Browser (Playwright) | PASS at task close | 17/17 in iter-3 of ifm-7-2 (re-confirmed by the iter-3 evaluator handoff). Not re-dispatched in this review pass — the iter-3 result was within hours of this review and no source files have changed since. |

## What's Good

- **Clean predecessor-scaffolding cleanup** (refactors-replace + predecessor-scaffolding-cleanup-at-contract-shift). The four `rg` sweeps for `rowApplyStates`, `handleApplyRow`, `RowApplyStatus`, and `'Apply'` in `MassMigrationPage.tsx` all return zero hits at HEAD. The cross-task contract-shift discipline from Phase 6's review M1/M2 is being applied as designed.
- **Multi-layer assertion discipline** is now genuinely codified in the spec file. Every new test (Tests 4–8) has an unconditional Layer 1 + Layer 2 pair; no `if (count > 0)` fallthroughs survive; the docker-exec teardown is in `try/finally`. Test 6's Layer 2b `wp post meta get` against the section-scope write path is the assertion that surfaced the section-scope routing bug in iter-3 — a textbook win for `regression-net-layer-2-surfaces-real-production-bugs`.
- **Pre-pinning the cross-boundary computation server-side** (rather than client-side) was load-bearing. Putting `proposedValues` computation on the PHP side keeps the React component a pure renderer, the fragment endpoint receives a fully-resolved values record, and the iframe srcdoc is just static HTML. The task-creation handoff for ifm-7-2 documents this decision explicitly with a sound rationale (PHP has the section-tree walk and transform helpers; React island lacks YAML loading); the implementation matches the intent.
- **Portal-container threading** (portal-container-radix, weight 2). The provider wraps `MassMigrationPreviewDialog` at the list level (single location, not per-dialog instance); `DialogPortal` reads from `PortalContainerContext` via the existing `dialog.tsx` wiring. No `container={…}` prop is threaded explicitly. The lesson's pattern is applied cleanly.
- **Iframe defense-in-depth.** `sandbox="allow-same-origin"` blocks script execution inside the srcdoc iframe even though the fragment HTML comes from a trusted endpoint. The browser console warning ("Blocked script execution in 'about:srcdoc'") is informational and confirms the sandbox is active.
- **PHP array copy semantics validated.** PHP's array-assignment-as-copy plus the existing `setValueAtPath`/`removeValueAtPath` helpers (both return modified copies via `$copy = $record` at recursive entry points, see RestController.php:1929 and 1959) ensure the `proposedValues` computation cannot leak back into the source section's values. No critical mutation defect.
- **Iter-3 production bug fix in scope.** ifm-7-1's iter-3 discovered `handleMigrationsApply` had no section-scope routing branch (it only handled the content-type wrapper shape). The fix added the section-scope branch, extracted a `writePostData` helper, and shipped two new PHPUnit tests (`test_apply_section_scope_writes_to_section_entry`, `test_apply_section_scope_value_override_writes_to_section_entry`). This is exactly the response the `regression-net-layer-2-surfaces-real-production-bugs` lesson prescribes.
- **The 600ms `setTimeout` indicator delay** (iter-3 of ifm-7-1) is a defensible UX choice — operators see "Applied"/"Deleted"/"Edited" for ~600ms before the background refresh removes the row. It also incidentally unblocks Playwright's polling. The deviation is documented; both Vitest (via `vi.useFakeTimers()` + `vi.advanceTimersByTime(600)`) and Playwright tests are stable around it.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

#### H1 — Apply All has the same section-scope routing gap that ifm-7-1 iter-3 fixed in handleMigrationsApply

**File:** `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` (`handleMigrationsApplyAll` around line 1732).

`handleMigrationsApplyAll` (lines 1754–1773) still uses the content-type wrapper-shape discriminator unconditionally:

```php
$topLevelKeys   = array_keys($data);
$isWrapperShape = count($topLevelKeys) === 2
    && in_array('values', $topLevelKeys, true)
    && in_array('lostValues', $topLevelKeys, true)
    && is_array($data['values'])
    && is_array($data['lostValues']);

if ($isWrapperShape) {
    $values     = $data['values'];
    $lostValues = $data['lostValues'];
} else {
    $values     = $data;
    $lostValues = [];
}
```

For a section-scope `_wce_data` shape (`{"sections":[{handle,values,lostValues}]}`), this discriminator is false, the `else` branch fires, `$values = $data` becomes the whole envelope `{"sections":[…]}`, and the runner looks for `heading` at the top of `{"sections":…}` — never finding it — producing a silent no-op. Worse, `applyMigrationToPost` then writes `$dataToWrite['values'] = $result['values']` and `$dataToWrite['lostValues'] = $result['lostValues']` (lines 1815–1816 in `applyMigrationToPost`), adding spurious top-level `values`/`lostValues` keys ALONGSIDE the existing `sections` key. The post's `_wce_data` ends up structurally corrupted: a hybrid envelope with both shapes simultaneously.

The handoff trail explicitly acknowledges this gap as a deferred deviation (ifm-7-1 generator-result-3.md "applyMigrationToPost retained for apply-all backward compatibility"; the documentation step's deviation #9 is `pre_approved: false, budget_counted: false`). The rationale given was "no Playwright test exercises apply-all with section scope, and fixing apply-all's section-scope routing requires additional PHPUnit coverage that is out of scope." That rationale is reasonable for not blocking the task, but at phase-review time the gap is a real production defect that the next operator-driven section-scope "Apply All" click will trigger — silent data corruption in the post's `_wce_data` is a High-severity outcome even though no live customer can reach it today.

**Recommendation:** Fix in a follow-up. Either (a) lift the section-scope-vs-content-type branching out of `handleMigrationsApply` into a shared helper and have `handleMigrationsApplyAll` use the same helper, or (b) add the same branch in `handleMigrationsApplyAll` and ship one or two new PHPUnit tests mirroring `test_apply_section_scope_writes_to_section_entry` at the apply-all level. The latter is the smaller-radius fix.

**Cross-reference:** Appendix B — State-machine coordination notes a related concern about Apply All not disabling per-row actions during its run.

#### H2 — Apply All does not disable per-row actions while bulk-applying, creating a racing-actions surface

**Files:** `src/admin/mass-migration/MassMigrationPage.tsx` (line 469), `src/admin/mass-migration/MassMigrationPendingChangeList.tsx` (per-row buttons at lines 428–466).

When `handleApplyAll()` is running (`applyAllStatus.status === 'applying'`), only the Apply All button itself is disabled (page.tsx:470). The per-row Accept / Delete Value / Manually Edit / Preview buttons remain interactive. A user clicking Apply All and then immediately clicking a per-row Accept produces two parallel `wp.apiFetch` calls against `/wce/v1/migrations/apply` and `/wce/v1/migrations/apply-all` for overlapping post IDs. The server's `apply` handler has no idempotency check against an in-flight apply-all; both writes race against the same `_wce_data` and the same usage index entry.

The four-action row's per-row state (`RowActionState`) only guards against same-row racing (siblings disable when `isSubmitting || isDone`); it does not coordinate with page-level Apply All state.

**Recommendation:** Thread `applyAllStatus.status === 'applying'` (or a derived `applyingAll: boolean`) down to `MassMigrationPendingChangeList` and into `PendingChangeRow`'s `disabled` predicates for all four buttons. A row's actions should disable during bulk Apply All for its duration; on completion the rows that succeeded should show their Applied indicator (the bulk apply-all writes don't emit per-row indicators today, so the visible affordance is just a successful refresh).

Severity: High because the race exposes a real data-write conflict (two server-side writers, same post, no transaction or row-level lock); the surface is real even if the operator UX rarely reaches it. The lesson `playwright-spec-multi-layer-assertion-shape` weight 4 suggests a future Playwright test exercising this race could be added (Layer 2 readback against the post meta to confirm the final state matches one of the two writes' expected outputs, not a hybrid).

### Medium (M)

#### M1 — Spec.md Assumption A5 row was not updated post-Phase-7

**File:** `.context/praxis/specs/inactive-fields-and-migrations/spec.md` line 63.

The Assumption Validation Log still reads:

```
| A5 | Per-change "manually edit" action is used in practice | Assumed (medium confidence) | Pending | - | - | - |
```

But ifm-7-2's documentation-result-1.md asserts A5 is **Confirmed** (lines 195–204). The task-level audit trail and the spec-level audit trail are out of sync; future readers cannot see the closure. Per the canonical review-template guidance ("An unchanged 'Pending' row for a now-validated assumption is a finding — the spec is the contract, and future readers need to see which assumptions held"), this is a Medium finding.

This finding also has an independent dimension: I disagree with the documentation step's "Confirmed" verdict (see Appendix A). My independent assessment is **Refined**, not Confirmed. The reconciliation needs both sides to align before spec.md is updated.

**Recommendation:** Update spec.md's A5 row to reflect the verdict the human-decision step chooses (Confirmed, Refined, Invalidated, or Pending). Refined is recommended — see Appendix A's evidence walk.

#### M2 — Iframe receives full theme stylesheet via srcdoc, costing one extra HTTP request per preview open

**File:** `src/admin/mass-migration/MassMigrationPreviewDialog.tsx` lines 178–184.

The srcdoc strategy injects `<link rel="stylesheet" href="${themeStylesheetUrl}">` inside the iframe's document. Every Preview-button click opens a fresh iframe whose document downloads the theme's `style.css` again (browsers may cache it, but the cache hit is best-case; in CI environments and after cache eviction it's a fresh HTTP round-trip per preview). For a row-by-row review loop ("preview each of N changes"), the operator pays N stylesheet downloads.

This is a minor performance concern and the srcdoc strategy was a documented decision point; the cost may be acceptable. But the dialog also doesn't expose a way to display the operator's existing admin stylesheet, the `<head>` doesn't include `<meta name="viewport">`, and there's no `lang` attribute on `<html>`. Cumulatively this is a future-proofing miss rather than a defect today.

**Recommendation:** Document the cache-reliance and viewport-meta absence in the component's header comment as future-iteration candidates. If the dialog evolves to support multi-section preview comparison, switching to a blob URL + persistent iframe would amortise the stylesheet fetch.

#### M3 — Test fixture is brittle against parallel Playwright workers

**File:** `tests/e2e/premium/mass-migration-admin.spec.ts` (Tests 4–7).

Tests 4–7 each insert a row into `wp_wce_section_usage` (via `wp eval` + `$wpdb->insert`) but **none of the `try/finally` blocks delete that usage-index row.** The `try/finally` only deletes the post (`wp post delete --force`), which cascades to remove post meta but NOT the usage-index row (it has no foreign-key constraint to `wp_posts` that I can see). Across many parallel-worker runs of the same spec, the `wp_wce_section_usage` table accumulates orphaned rows pointing to deleted post IDs. The subsequent preview endpoint's `findAffectedPagesByHandle('mass-migration-test')` still returns those stale post IDs; `readPostEditorData` then returns `null` for the deleted posts and the loop skips them — so the tests still pass today, but the table grows monotonically and produces noisy logs.

This is also a Medium because the test fixture coupling to a specific schema (`'wce_section_usage'`, `'is_global'`, `'path'`, `'updated_at'`) makes the spec fragile against a schema-evolution event without breaking immediately — the insert may silently succeed with the wrong column set and the symptom is "the test passes when it shouldn't."

**Recommendation:** Add a teardown step `docker exec wce_premium_php_cli wp eval "global \\$wpdb; \\$wpdb->delete(\\$wpdb->prefix . 'wce_section_usage', ['post_id' => ${postId}], ['%d']);"` inside each test's `finally` block. Lesson `fixture-isolation-for-round-trip-tests` (weight 5) prescribes per-test isolation; this is a partial gap.

### Low (L)

#### L1 — `aria-label="Preview"` on Preview button duplicates the visible text

**File:** `src/admin/mass-migration/MassMigrationPendingChangeList.tsx` line 463.

```tsx
<button
  type="button"
  className="button button-small wce-mass-migration__preview-btn"
  onClick={() => onPreview?.(change)}
  disabled={isSubmitting || isDone}
  aria-label="Preview"
>
  Preview
</button>
```

The `aria-label` shadows the button's visible text content; screen readers will announce "Preview" once (from aria-label) rather than reading the button text. For consistency with Accept / Delete Value / Manually Edit (which have no aria-label), drop the attribute.

#### L2 — `MassMigrationPreviewDialog.tsx` declares `portalContainer` prop but doesn't use it

**File:** `src/admin/mass-migration/MassMigrationPreviewDialog.tsx` lines 55–59, 78–80.

The dialog accepts `portalContainer: HTMLElement | undefined` as a required prop but the destructuring at line 78–80 omits it (`{ change, onClose }` only) and the body never references it. The comment explains why ("the provider wraps at the list level"), but the prop is dead — it could be removed from the interface entirely. Keeping it as documented future-flex is acceptable; consider tightening to a comment-only TODO or annotating with `// eslint-disable-line @typescript-eslint/no-unused-vars` to make the intent explicit at the destructuring site.

#### L3 — Inline styles dominate over CSS classes in both new components

**Files:** Both `MassMigrationPendingChangeList.tsx` and `MassMigrationPreviewDialog.tsx`.

Every banner, indicator, button-group container, and editor wrapper uses inline `style={{…}}` attributes alongside stable CSS classes. The classes exist (and are correctly stable for Playwright Layer 1 selectors), but the inline-style discipline means visual customisation requires editing TSX rather than the (presumably forthcoming) admin stylesheet. This is consistent with the existing `MassMigrationPage.tsx` style — not a regression — but worth surfacing as a Phase-7 deferrable polish item.

### Process Observations

#### Common Friction Points

- **Permission-sandbox blocking `docker exec` and `make up SITE=premium`** (evaluator, ifm-7-1 iter-2). Required the evaluator to fall back to `docker compose -f docker/premium-site/docker-compose.yml up -d` and to skip independent permalink / env-var checks (relying instead on implicit confirmation from Tests 1–3 passing). The fallback worked but the evaluator prompt did not document it; the iter-2 evaluator surfaced this as a process-improvement suggestion (process-reflection-evaluator.md iteration_2_suggestions).
- **PHPUnit binary discovery** (evaluator, ifm-7-2 iter-1). The premium plugin directory has no `vendor/`; the correct invocation is `cd /var/www/html/web/app/plugins/wp-component-editor && WP_TESTS_LOAD_WPCE_PRO=1 vendor/bin/phpunit --bootstrap tests/bootstrap.php ../wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php`. The prompt advisory is misleading; the iter-1 evaluator had to discover the correct path. This recurred in iters 2 and 3 (the evaluator reused the discovered command without prompt update).
- **Briefing line numbers ~500 off** (generator, ifm-7-2 iter-1). `predecessor-output.md` said "around line 1700+" for `buildPendingChange`; actual line was 1198. The `handoff-runtime-read` lesson covered the recovery; the friction was real but bounded (one `Grep` call confirmed the actual position).
- **React 18 auto-batching + fast refresh effect race** (generator, ifm-7-1 iter-3). The `onApplied` call dispatched in the same auto-batch as the indicator state-set meant the background preview refresh completed before Playwright could observe the indicator. Required diagnosis-and-mitigation (`setTimeout(…, 600)`) in iter-3 — a non-obvious React-18-specific failure mode.
- **Vitest mock queue leakage between tests** (generator, ifm-7-1 iter-3). `vi.clearAllMocks()` does not reset the `mockResolvedValueOnce` queue; only `vi.resetAllMocks()` does. A leftover queued mock from one test corrupted the next test's call sequence. The fix is one word (`clear` → `reset`) but the diagnostic was non-trivial.

#### Effective Patterns

- **Cleanup sweeps as audited deliverables.** The evaluator's iter-1 audit for ifm-7-1 ran four named `rg` sweeps verbatim; the generator's handoff documented the same four sweeps with results. The double-verification (independent reviewer reproduces generator's claim) is exactly what `predecessor-scaffolding-cleanup-at-contract-shift` prescribes.
- **Layer 2 readback as production-bug surfacer.** The iter-3 fix to `handleMigrationsApply`'s missing section-scope branch was driven by the Layer 2 preview re-GET assertion failing — the regression-net working as designed. Both the generator's diagnosis and the evaluator's audit cite `regression-net-layer-2-surfaces-real-production-bugs` as the load-bearing lesson.
- **Pre-pinning cross-boundary decisions at the prompt level.** ifm-7-2's prompt pre-pinned server-side `proposedValues` computation (vs client-side YAML loading) AND named the three iframe-rendering options with their tradeoffs. The generator picked srcdoc with the prompt-supplied rationale in iter-1 and never re-litigated the choice. The "decision points are documented in the prompt; the generator picks and documents" pattern saved at least one iteration.
- **Reading PreviewController.php directly instead of trusting the evaluator's snippet.** The iter-3 generator (ifm-7-2) read PreviewController line 252 and confirmed the Blade variable is `$data` not `$values` — overriding the iter-2 evaluator's advisory snippet. `handoff-runtime-read` (weight 5) earned its keep.

#### Prompt Improvement Recommendations

- **Document the docker fallback in the evaluator prompt.** The Phase 2 Playwright-Dispatch Variant's "Docker preflight" section should include `docker compose -f docker/{site}/docker-compose.yml up -d` as the approved fallback when `make up SITE=…` is denied by the sandbox, and explicitly note the free site must be running too (global-setup validates both). Two iterations cited this as friction.
- **Pin the PHPUnit invocation in the evaluator template.** Replace any "`vendor/bin/phpunit` in the premium plugin directory" guidance with the verified-correct command (`cd /var/www/html/web/app/plugins/wp-component-editor && WP_TESTS_LOAD_WPCE_PRO=1 vendor/bin/phpunit --bootstrap tests/bootstrap.php ../wp-component-editor-pro/tests/<TestFile>.php`). Three iterations across two tasks hit this.
- **Codify the iter-N-to-iter-N+1 process-reflection-file pattern.** The iter-2 evaluator hit "Write blocked because file already exists" when trying to write `process-reflection-evaluator.md`. The prompt should say: "If the file already exists from a prior iteration, Edit-append a new section keyed by iteration number; do not overwrite." This is a low-friction change to the evaluator prompt template.
- **Add a contract-shift cleanup check to `templates/evaluator/prompt.md`.** ifm-7-1's evaluator ran four `rg` sweeps as a first-class qualitative check (not just because the prompt named them; because the prompt named the lesson and the prompt also embedded the sweep). The pattern is reusable for future contract-shift tasks; promote it to a named qualitative-audit subsection in the evaluator template.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**ifm-7-1 prescribed:** `playwright-spec-multi-layer-assertion-shape`, `regression-net-layer-2-surfaces-real-production-bugs`, `bundle-rebuild-precondition-for-typescript-regressions`.

- `playwright-spec-multi-layer-assertion-shape` (weight 4): Applied as designed. Test 4 was refreshed from `if (applyCount > 0)` fallthrough to unconditional Layer 1 + Layer 2; Tests 5–7 ship with the same unconditional shape. The contract-shift refresh sub-clause is exactly what was applied.
- `regression-net-layer-2-surfaces-real-production-bugs` (weight 4): **Load-bearing.** The iter-3 Layer 2 preview re-GET failure surfaced the `handleMigrationsApply` section-scope routing bug; the fix was applied in scope per the lesson's prescription. This is a textbook application — note also that the same lesson should have prevented the apply-all gap surfacing as H1, but no Playwright test exercises apply-all with section scope (so the Layer 2 net never deployed there).
- `bundle-rebuild-precondition-for-typescript-regressions` (weight 5): Applied. The evaluator's iter-1 mechanical phase ran `npm run build` before browser dispatch; the iter-2 evaluator verified bundle freshness via timestamp comparison.

**ifm-7-1 additional cross-task contract-shift lessons (not prescribed; applied):** `refactors-replace` (weight 3) and `predecessor-scaffolding-cleanup-at-contract-shift` (weight 2). The cleanup sweep (`rowApplyStates`, `handleApplyRow`, `RowApplyStatus`, `'Apply'`) was run by both generator and evaluator; zero hits at HEAD. Both lessons were applied as designed.

**ifm-7-2 prescribed:** `bundle-rebuild-precondition-for-typescript-regressions`.

- Applied. Iter-1 evaluator verified the bundle was fresh; the `PendingChange` interface extension required the bundle rebuild before Playwright could see the new fields.

**ifm-7-2 additional lessons (applied):** `portal-container-radix` (weight 2), `playwright-spec-multi-layer-assertion-shape` (weight 4), `wp-cross-plugin-hook-contract` (weight 3), `test-failures-never-out-of-scope` (weight 5), `out-of-scope-validation` (weight 5), `handoff-runtime-read` (weight 5), `agent-git-discipline` (weight 3).

- `portal-container-radix`: Applied cleanly; provider wraps at the list level.
- `wp-cross-plugin-hook-contract`: Applied. The premium dialog calls the free fragment endpoint; no free-plugin code was modified; free-build leak audit at HEAD confirms zero matches.
- `handoff-runtime-read`: Iter-3 generator overrode the iter-2 evaluator's incorrect Blade variable suggestion (`$values` → `$data`) by reading PreviewController.php directly. Exactly the "advisory not authoritative" discipline the lesson prescribes.

No discrepancies between prescribed/self-reported/code-evidence.

### Suggested Actions

#### New lesson candidate: `pre-pinned-server-side-resolution-for-cross-boundary-fields` (weight 2)

The prompt-level decision to extend `PendingChange` server-side (PHP populates `sectionId`, `templatePath`, `proposedValues`) rather than client-side (React island computes them) was load-bearing for keeping the dialog a pure renderer. Generalises to: when a feature needs data that flows across the PHP / React boundary and one side already has the helpers (path traversal, transform, config loading), pre-pin computation on that side at task-creation time rather than letting the generator weigh options at iter-1. ifm-7-2's task-creation handoff names this explicitly as a pre-pinning decision; the generator implemented it without re-litigation; iter-1 shipped without iteration on the placement choice.

Recommend authoring at weight 2 (repeated) — once Phase 7 closes this is the second instance (the first being ifm-6-1's server-side PendingChange shape decision in Phase 6). The lesson generalises beyond mass-migration to any future task that crosses the PHP/React boundary with derived data.

#### Reinforcement: `playwright-spec-multi-layer-assertion-shape` weight 4 → consider 5

The lesson's contract-shift refresh sub-clause (added in ifm-6-review M2) was exercised again in ifm-7-1 (Test 4 was refreshed in lockstep with the four-action row contract shift). Test 6's Layer 2b surfaced a real production bug. The lesson has now demonstrated load-bearing value across three consecutive phases (5, 6, 7). Promotion from weight 4 to weight 5 (fundamental) is defensible, though weight 4 is also reasonable; defer to the compact-lessons cycle.

#### Reinforcement: `portal-container-radix` weight 2 → no change

The lesson was applied cleanly without friction. No promotion warranted yet; the pattern is well-known enough that weight 2 reflects its established status.

#### No new lessons for iframe-in-dialog or fragment-endpoint-error-shape-ux

The iframe strategy decision (srcdoc) and the "Preview unavailable" banner discipline are documented in ifm-7-2's deviation set, but they are decision-points rather than codified reusable patterns. If a second iframe-in-dialog task arises (other preview surfaces, embed dialogs), the pattern can be promoted to a lesson then; for now the deviation record is sufficient.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**ifm-7-1 (PendingChange list UI):**

- **Prompt effectiveness:** The generator produced what the task-creation reasoning intended. The three things the prompt was optimised for — filepath correction (`src/admin/mass-migration/…`, not `src/premium/…`), refactor-not-add discipline (cleanup sweep), and no-pass-by-fallthrough in Playwright — all landed in iter-1. The three iterations consumed were on (iter-1) a single unused-import lint failure, (iter-2) the test-fixture data-shape gap, and (iter-3) a production bug discovered via Layer 2.
- **Prompt issues:** None traceable to ambiguous prompt instructions. The fixture-data-shape gap (iter-2) was a genuine test-environment edge that the prompt could not have prevented without inlining the full WP-CLI fixture protocol (out of reasonable prompt scope).
- **Template catalogue usage:** `templates/generator/react-component.md` + `templates/generator/refactor.md` (combination). The prompt explicitly notes the "wrapper-component bridging" section of `react-component.md` was stripped (this is not a field component); the `refactor.md` "deletion-completeness audit" was tightened into a specific `rg` sweep. The combination shape worked.
- **Validations accuracy:** `[type-check, lint, test, browser, build]` was correct. `php-test` was excluded because the task started TS-only; the iter-3 production-bug fix added PHP tests but those were caught by `make test` independently of the task's explicit validations array.

**ifm-7-2 (Preview popup):**

- **Prompt effectiveness:** Excellent. The four decision points (iframe rendering / delete-rule UX / `wp.apiFetch` vs raw `fetch` / theme stylesheet URL) were named explicitly with options and tradeoffs; the generator picked all four in iter-1 with no re-litigation. The pre-pinning of server-side computation prevented an iter-1 burn on placement choice.
- **Prompt issues:** Two minor friction points: (a) line numbers in the predecessor-output briefing were ~500 off (recovered via Grep); (b) the evaluator's iter-2 suggested Blade template snippet used `$values` instead of `$data` (recovered by `handoff-runtime-read`). Neither was a prompt defect per se; the briefing's line numbers were authored before iter-1 ran, and the evaluator's snippet was advisory not authoritative.
- **Template catalogue usage:** `templates/generator/react-component.md` alone (no combination). The "Confirm primitive availability before prescribing a Radix shape" discipline drove the upfront `ls src/components/ui/dialog.tsx` verification. The "wrapper-component bridging" section did NOT apply (the dialog is a self-contained component). The selection was right-sized for the task shape.
- **Validations accuracy:** `[type-check, lint, test, browser, build, php-test]` was correct. The six-element array reflects the cross-boundary nature of the task (TS interface extension + PHP method extension + PHPUnit coverage + Playwright spec extension).

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|---------------|----------------|---------------------|
| ifm-7-1 | `templates/base/standard-pipeline.yaml` | react-component + refactor combination; cleanup-sweep audit promoted to first-class evaluator check | Stripped wrapper-component-bridging section of react-component; tightened refactor's deletion-completeness audit into specific `rg` commands |
| ifm-7-2 | `templates/base/standard-pipeline.yaml` | react-component only; portal-container audit + proposedValues mutation-vs-copy audit + iframe sandbox audit added to evaluator's qualitative checks | Primitive-availability-check section of react-component applied (`ls src/components/ui/dialog.tsx`); wrapper-component-bridging section omitted (not a field component) |

### Pattern Observations

- **Customisation candidates:** Both tasks added the same kind of evaluator qualitative-audit subsections (cleanup sweeps in ifm-7-1; portal-container audit + iframe sandbox audit in ifm-7-2). These are reusable for future tasks of similar shape — see Specific Recommendations below.
- **Context removal candidates:** None apparent. Both `generator/predecessor-output.md` and `generator/integration-sites.md` were used by the generator in both tasks (cited in process-reflection-generator.md).
- **Optional step candidates:** None. Both tasks used the standard pipeline shape.
- **Handoff format candidates:** The iter-N-to-iter-N+1 generator-result-N.md pattern (where iter-1 has full content, iter-2 has "what changed" + cite-by-reference) worked cleanly in both tasks. Recommend codifying this as the canonical multi-iteration handoff format in `templates/generator/prompt.md`.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template:** `templates/evaluator/prompt.md`
- **Change:** Add a named qualitative-audit subsection "Cross-Task Contract-Shift Cleanup Audit" that prescribes the `rg` sweep pattern (zero-hits-for-old-discriminator) as a first-class check when the task's prompt cites `refactors-replace` or `predecessor-scaffolding-cleanup-at-contract-shift`. Embed example sweep commands the generator and evaluator can both reuse.
- **Evidence:** ifm-7-1 generator and evaluator both ran the four-sweep pattern; the audit was load-bearing for catching the `handleApplyAll` inner-scope shadow (caught by generator) and for confirming zero `'Apply'` survivors (verified by evaluator). The same shape would have applied in ifm-6-review's M1/M2 had it been codified earlier.
- **Rationale:** The pattern is now applied in 2+ tasks (ifm-6-review fixes + ifm-7-1); a template entry prevents re-derivation in future contract-shift tasks.

**Recommendation 2** (priority: medium)
- **Template:** `templates/evaluator/prompt.md` (or a new `templates/evaluator/qualitative-audits/portal-container-radix.md` sub-fragment).
- **Change:** Codify the portal-container audit as a named qualitative check: "For any task that mounts a Radix Dialog/overlay primitive, verify (a) the consumer wraps `PortalContainerProvider container={portalContainer}` at the consumer-list level (single location, not per-instance), (b) the Dialog component itself does not pass `container=` explicitly (it should read from context via `usePortalContainer()`), and (c) the portal-container prop is threaded from the page-level component down to the consumer."
- **Evidence:** ifm-7-2's evaluator ran this audit as a first-class check (evaluator-result-1.md "Portal-container audit"); the same shape applied in ifm-6-2 (per its progress session). The pattern is reusable for any future Radix consumer.
- **Rationale:** Two confirmed applications across two phases; codifying prevents re-derivation.

**Recommendation 3** (priority: low)
- **Template:** `templates/generator/react-component.md`
- **Change:** Add a "primitive availability check" subsection that prescribes the `ls src/components/ui/<primitive>.tsx` verification step before drafting Radix-consuming JSX. Name the escalation path if absent (declare a deviation; do NOT self-install).
- **Evidence:** ifm-7-2 ran this check at iter-0 and confirmed Radix Dialog was already installed; the prompt's discipline prevented an iter-1 npm-install attempt.
- **Rationale:** Repeats the discipline applied in ifm-4-1 (Radix Select primitive). Codifying makes the pattern visible to future tasks.

**Recommendation 4** (priority: low)
- **Template:** `templates/generator/prompt.md` (handoff section).
- **Change:** Add explicit guidance for multi-iteration handoffs: "If this is iter-N>1, write `generator-result-N.md` with (a) an Iteration Context section citing the prior iter's verdict and what was fixed, (b) a What Was Fixed section keyed by finding ID from the evaluator's prior result, (c) a Files Changed in This Iteration table (delta-only), and (d) a 'No Changes to Other Files' section citing the prior generator-result-N-1.md for the full record."
- **Evidence:** Both ifm-7-1 and ifm-7-2 spontaneously adopted this pattern across all three iterations; the format is clearly an effective discipline.
- **Rationale:** Codify a pattern that emerged organically; reduces friction for future multi-iteration tasks.

---

## Phase 7-Specific Analyses

### Appendix A — Assumption A5 Closure Verdict

```
A5 verdict: Refined
Documentation step decision: Confirmed
Reconciliation: disagree — recommend changing spec.md from "Pending" to "Refined" (NOT "Confirmed")
Evidence: see below
```

**Evidence walk:**

The documentation step for ifm-7-2 (documentation-result-1.md lines 195–204) decided A5 is **Confirmed** with the rationale that (1) Manually Edit's Playwright test exercises a meaningful value-override, (2) Preview's Layer 2 confirms the fragment endpoint renders correctly, (3) both dialogs open reliably, (4) the four-action row is coherent, (5) no real-world usage friction surfaced during testing.

My independent assessment:

- **(1) is true** — Test 6 (`Manually Edit action writes custom value_override to post meta`) creates a fixture post with `_wce_data.sections[0].values.heading`, opens the inline editor, types `'manually-edited-value'`, submits, and asserts via `wp post meta get` that `sections[0].values.title === 'manually-edited-value'`. That's a meaningful end-to-end override, not a trivial happy path. **Confirms the affordance is well-formed and exercised.**
- **(2) is true** — Test 7 confirms the fragment endpoint renders valid HTML in the iframe.
- **(3) is true** — 17/17 Playwright tests pass.
- **(4) requires unpacking** — see Appendix B. The row is coherent on visual styling and state-machine semantics within a single row, but cross-action coordination (Apply All vs per-row, racing actions) has gaps surfaced as H2. Coherent enough for closure, but the verdict should reflect the gap.
- **(5) is overstated.** A5's question is "is the per-change manually-edit action **used in practice**" — the spec.md row literally reads "is used in practice", not "is well-formed". The documentation step's evidence is that the affordance is **landed cleanly and exercises a meaningful override**, NOT that it is used in practice. The latter requires real operator usage that hasn't happened yet. The documentation step's "no real-world usage friction surfaced during testing" sentence conflates "no friction in test fixtures" with "no friction in operator workflow"; these are different claims.

Additionally, the spec.md "Review Triggers" section explicitly names A5 as a cut candidate: *"Real usage reveals the per-change 'manually edit' action is never used; cut it."* This framing presumes A5's validation requires post-merge usage data, not test evidence alone.

**Refined verdict rationale:** the affordance is implemented and exercised at the component and end-to-end levels, but its real-world usefulness ("used in practice") is not yet observable. The Refined status captures both halves accurately: the implementation lands cleanly AND the assumption is sharper now (specifically: "the affordance is technically usable and well-formed; whether operators reach for it instead of editing in the post editor depends on usage signal we don't yet have").

A "Pending" verdict would also be defensible (the implementation provides no new evidence beyond test-fixture exercise), but Refined captures the implementation's contribution more honestly.

**Surfaced as Section 1 finding M1** — spec.md was not updated post-Phase-7. The reconciliation needs both the documentation-step decision and this reviewer's verdict to align before spec.md is edited; the human-decision step is the natural reconciliation point.

### Appendix B — Per-Row Action Coherence Audit

**Visual consistency:** PASS-WITH-MINOR-NOTE. All four buttons share `className="button button-small wce-mass-migration__<action>-btn"`, are rendered in a single flexbox container (`display: 'flex', gap: '0.3em', flexWrap: 'wrap'`), and have consistent sizing. The four status indicators (`__applied`, `__deleted`, `__edited`, `__action-error`) all use a `<span>` with `color: '#00a32a'` (green for success) or `color: '#d63638'` (red for error) plus `fontWeight: 500`. The Preview button has no status indicator (it doesn't change row state), which is correct semantically; minor: a hover-state visual signal might help future operators distinguish "this opens a dialog" from "this commits a change". L-severity at most; not a finding.

**State-machine coordination:** PASS for same-row siblings; FAIL for cross-row coordination — see H2 in Section 1. Within a single row, `isSubmitting || isDone` correctly disables Accept / Delete Value / Manually Edit (Preview disabled too, even though it doesn't change state — this is over-cautious but harmless). The cross-row gap is the page-level Apply All; threaded down properly it would close H2.

**Error channel consistency:** PASS. All three per-row action errors land in `.wce-mass-migration__action-error` (a single `<span>` adjacent to where the indicator would render). The Manually Edit inline editor's JSON-parse error lands in `.wce-mass-migration__inline-edit-error` (intentionally separate: it's a pre-submit guard, not a post-submit failure). The Preview dialog's network errors land in `.wce-mass-migration-preview-dialog__fetch-error`; its template errors land in `.wce-mass-migration-preview-dialog__error-banner`. Four distinct error channels with stable selectors; documented in the CSS class registry; Playwright tests target them.

**Keyboard / focus management:** PASS with one nit. Tab cycles through Accept → Delete Value → Manually Edit → Preview in DOM order (matches visual left-to-right). The inline editor's Submit and Cancel buttons receive focus after open. Radix Dialog handles focus return to the Preview button on close (default behaviour, not overridden). Manually Edit's Submit button is type="button" not type="submit" — Enter key won't submit by default; this is a UX miss for operators who expect Enter to commit, but acceptable for v1.

**Bulk vs per-row alignment:** FAIL — see H2 in Section 1. Apply All disables itself only; per-row actions remain interactive during bulk. The expected coherent shape is "Apply All disables ALL per-row actions across all rows for its duration."

Per the appendix instructions, Visual / State-machine / Error / Keyboard findings have already been cross-linked to Section 1 (Apply All gap → H2; minor visual nits → L-severity not raised). The cross-row coordination gap (H2) is the dominant finding from this appendix.

### Appendix C — Multi-Layer Assertion Discipline Verification

Verified at HEAD:

```bash
$ rg -n 'if \(\w+Count > 0\)' tests/e2e/premium/mass-migration-admin.spec.ts
(no hits)

$ rg -n 'await applyBtns.first\(\).click' tests/e2e/premium/mass-migration-admin.spec.ts
(no hits)
```

Per-test verification:

- **Test 4 refresh (Accept):** Layer 1 asserts `.wce-mass-migration__applied` on the testRow (post-ID-based locator); Layer 2 unconditionally re-GETs `/wce/v1/migrations/preview?section=mass-migration-test` and asserts the test post is absent from `pending_changes`. Fixture setup creates a post + meta + usage-index row in `try`; `wp post delete --force` in `finally`. PASS.
- **Test 5 (Delete Value):** Layer 1 asserts `.wce-mass-migration__deleted`; Layer 2a asserts preview absence; Layer 2b runs `wp post meta get` and asserts the `heading` key was removed from `sections[0].values`. PASS.
- **Test 6 (Manually Edit):** Layer 1 asserts `.wce-mass-migration__edited`; Layer 2a asserts preview absence; Layer 2b asserts `sections[0].values.title === 'manually-edited-value'`. PASS.
- **Test 7 (Preview happy path):** Layer 1a asserts Preview button visible + enabled; Layer 1b asserts the Radix Dialog opens and the iframe is visible; Layer 2 asserts `POST /wce-preview/{postId}/fragments` → status 200, fragments keyed by sectionId, HTML non-empty, no `wce-preview-error`. PASS.
- **Test 8 (Preview error-fragment):** Layer 1 is documented-as-skipped in the spec source with the fixture-intractability rationale; Layer 2 unconditionally asserts the fragment endpoint returns HTTP 200 + `wce-preview-error` for a known-bad `templatePath`. The Layer 1 skip is appropriate per the integration-sites guidance and is documented. PASS-WITH-DOCUMENTED-SKIP.

All five tests use `try/finally` teardown. The committed `mass-migration-test.yaml` fixture is not mutated. Multi-layer assertion discipline is **fully applied at HEAD**.

The only sub-clause that the audit surfaces as a partial gap is the teardown's failure to clean up the `wp_wce_section_usage` rows — see M3 in Section 1. This is a `fixture-isolation-for-round-trip-tests` gap, not a multi-layer-assertion-shape gap.

### Appendix D — Cross-Task Contract-Shift Cleanup Verification

Per lesson `predecessor-scaffolding-cleanup-at-contract-shift` (weight 2), verified at HEAD:

```bash
$ rg -n 'rowApplyStates|handleApplyRow|RowApplyStatus' src/admin/mass-migration/MassMigrationPage.tsx
(no hits)

$ rg -n "'Apply'" src/admin/mass-migration/MassMigrationPage.tsx
(no hits)
```

The `'Apply'` button label appears in `MassMigrationPage.tsx` ONLY as part of the Apply All button text (lines 467–473): `{applyAllStatus.status === 'applying' ? 'Applying…' : 'Apply All'}`. The `rg -n "'Apply'"` pattern doesn't match `'Apply All'` because the search string is `'Apply'` with closing quote — appropriately scoped. The string `'Apply All'` is the page-level bulk action, which is acceptable per the lesson (the per-row `'Apply'` is what was removed; the page-level `'Apply All'` is its own contract). The cleanup is **complete and correctly scoped**.

The `MassMigrationPendingChangeList.tsx` (new file) uses "Accept" as the button label, not "Apply" — consistent with the prompt's framing and the four-action contract. Class-name `.wce-mass-migration__applied` is preserved as the indicator class because it's a stable Playwright selector contract (the indicator is shown after Accept's apply succeeds). The class name and the button label diverge intentionally; this is documented in the generator handoff.

There are no surviving single-Apply paths. The cleanup is **complete**; no deviation declared for any retained scaffold (the only mention is the documented coordination note that `handleApplyAll` retains its current shape — which is the H1 finding, not a scaffold survival).

Note: the `MassMigrationPage.tsx` line 193 contains a comment `// Replaces the old pass-by-fallthrough \`if (applyCount > 0)\` pattern.` — this is a historical reference comment, not surviving scaffold. The comment is acceptable.

---

## Recommendation: APPROVE

Phase 7 delivers a coherent four-action per-row UX with end-to-end validation across the Playwright suite. All mechanical checks pass at HEAD (type-check, lint, vitest 1939/1939, vite build, PHP tests 207/207). The predecessor-scaffolding cleanup is complete; the multi-layer assertion discipline is exercised in every new test; the iter-3 production-bug fix to `handleMigrationsApply` demonstrates the regression-net working as the lessons prescribe. The Radix Dialog portal-container threading and the iframe sandbox attribute show defense-in-depth has been applied appropriately. The cross-plugin call (premium consuming free's `/wce-preview/`) preserves the desired free→premium-imports-free direction.

The two High findings (H1: apply-all section-scope gap; H2: cross-row coordination during Apply All) are real but bounded — H1 is a deferred deviation explicitly acknowledged in the handoff trail, with a clear scope (one branch + 1–2 PHPUnit tests); H2 is a coordination gap that becomes a race only if an operator clicks per-row actions during Apply All (low frequency in practice but a real data-write conflict). Both are appropriate review-fix candidates rather than blockers. The three Medium findings (M1 spec.md A5 row; M2 srcdoc viewport / cache; M3 usage-index teardown) are documentation / future-proofing / fixture-hygiene; none block merge.

Assumption A5's status should be reconciled at the human-decision step: I recommend **Refined** (the affordance is well-formed and exercised but its real-world usefulness requires post-merge signal); the documentation step's **Confirmed** is too strong. Updating spec.md to either status closes M1.

Recommended follow-up issues (not blocking):

1. **review-fix candidate (High):** Fix `handleMigrationsApplyAll` section-scope routing gap; add `test_apply_all_section_scope_*` PHPUnit coverage.
2. **review-fix candidate (High):** Thread `applyingAll: boolean` from MassMigrationPage down to per-row buttons; disable all per-row actions during Apply All.
3. **review-fix candidate (Medium):** Update spec.md's A5 row to Refined (or whatever the human-decision step chooses).
4. **review-fix candidate (Medium):** Add `wp_wce_section_usage` row teardown to Tests 4–7's `finally` blocks.
5. **template-catalogue updates:** Recommendations 1–4 from Section 3 (evaluator template additions for cleanup-sweep and portal-container audits; primitive-availability check in react-component; multi-iteration handoff format).

Phase 7 is approved.

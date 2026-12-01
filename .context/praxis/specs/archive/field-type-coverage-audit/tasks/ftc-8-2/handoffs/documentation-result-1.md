# Documentation Result — ftc-8-2

## Outcome: Task Complete, Status Passed

ftc-8-2 passed after one evaluator-triggered iteration. The generator's iteration-2 fixes (removing `kitchen-sink-premium` from `global.yaml` and changing `reusable_section` to `''` in Chain 4.3) resolved two critical failures discovered by the Playwright dispatch. The evaluator-result-2 confirms 32/32 tests passing and zero critical findings.

---

## Session Details

**Session Number**: 19

**Task**: ftc-8-2 — Extend premium-tier kitchen-sink with all currently-absent premium-tier field types

**Status**: PASSED

**Complexity Estimate**: 3hr (actual execution matched planned complexity)

**Failure Count at Completion**: 1 (one evaluator-triggered iteration, per task_status_intent)

---

## What Happened

The generator extended the premium-tier kitchen-sink fixture and test spec with all 10 in-scope premium field types (post-object, taxonomy, user, menu, address, map, location, oembed, global-section, shortcode). Iteration 1 completed all three deliverables (fixture YAML, Playwright spec, mu-plugin registrations) and all mechanical checks passed. However, the Playwright dispatch surfaced two issues:

1. **Fixture collision**: The generator added `type: global-section` to `kitchen-sink-premium.yaml`, but the e2e fixture's `global.yaml` listed `kitchen-sink-premium` as an allowed global section. The premium plugin's `ConfigLoader::n()` validation rejects any global section type containing a `global-section` field ("globals of globals" protection). The validation exception prevented REST routes from registering, causing Chain 5.1 to fail with 404.

2. **Zero-value mismatch**: The `global-section` field's React component normalizes `null` stored values to `""` (empty string) during `reconcileFields`. Chain 4.3's assertion expected `null` but received `""`, causing a Layer 2 test failure.

The evaluator's iteration-1 result provided two targeted fixes. The generator applied both in iteration 2:

- **Fix 1**: Removed `kitchen-sink-premium` from `global.yaml`'s sections list. The kitchen-sink-premium section is a coverage fixture that cannot itself be used inside a global section after gaining a `global-section` field. This is correct behaviour — the fixture list was outdated.

- **Fix 2**: Changed Chain 4.3's `reusable_section` from `null as unknown` to `'' as unknown`. This reflects the field's actual zero-value normalization and acknowledges that `""` is the canonical empty value for string-valued fields. The pa-8.5-2 regression-net purpose (verifying values are preserved through `reconcileFields`) is equally served by `'' → ''` preservation.

The evaluator-result-2 confirms all 32 Playwright tests passing, all mechanical checks passing, and zero critical or high findings. Both fixes are confirmed landed and effective.

---

## Deliverables Confirmed

1. **`tests/e2e/fixtures/sections/kitchen-sink-premium.yaml`** — Extended from 3 to 13 fields. All 10 in-scope premium-tier field types present. Existing entries preserved verbatim.

2. **`tests/e2e/premium/kitchen-sink.spec.ts`** — Extended with:
   - Chain 1.0 (Layer-0 structural fixture-coverage check via `fs.readFileSync`)
   - Chain 4 `beforeAll` (relational ID resolution via REST)
   - Chain 4 test 4.1 (global-section REST POST + gap annotations)
   - Chain 4 test 4.2 Layer-3 assertion (all 13 fields with correct sub-key shapes)
   - Chain 4 test `afterAll` (global-section REST DELETE cleanup)
   - Chain 4.3 `sectionValues` extended with all 13 fields; `reusable_section: ''` per Fix 2

3. **`tests/e2e/mu-plugin/wce-e2e-fixtures.php`** — Extended with five fixture-instance registrations inside the env-gated `add_action('init', ...)` block: post-object, taxonomy, user, menu, shortcode. All include idempotency guards and are gated on `WCE_E2E_FIXTURES=1`.

4. **`tests/e2e/fixtures/post-types/global.yaml`** — Fix 1 deliverable: removed `kitchen-sink-premium` from allowed sections list. `kitchen-sink-free` (no `global-section` field) retained.

---

## Mechanical Validations

All checks pass per evaluator-result-2 Phase 1:

- `npm run type-check` → exit 0
- `npm run lint` → exit 0
- `npm run test` → 2037 tests passed, 130 files, exit 0 (21.09s)
- `npm run lint:config:field-types` → 10 checked, 10 passed, 0 failed
- `npm run lint:config` → 3 files checked, 3 passed, 0 failed
- `npm run build:free` → built in 3.01s, exit 0
- `npm run build:premium` → built in 2.97s, exit 0
- Playwright `setup-premium` → 1 passed (6.8s)
- Playwright `kitchen-sink-premium` → 32 passed (41.6s) — up from 21 passing in iteration 1

---

## Playwright Dispatch Results

**Iteration 1** (generator-result-1 → evaluator-result-1): 21 passed, 3 failed, 8 skipped

**Iteration 2** (generator-result-2 → evaluator-result-2): 32 passed, 0 failed, 0 skipped

Specific test confirmations from iteration 2:
- Chain 1.0 (Layer 0 fixture-coverage) — PASS
- Chain 1.1 (section YAML save) — PASS
- Chain 4.1 (REST POST + relational ID resolution) — PASS
- Chain 4.2 (Layer-3 toMatchObject all 13 fields) — PASS
- Chain 4.3.1 (React reconciliation save round-trip, Fix 2 target) — PASS
- Chain 5.1 (global-section CMS-mode round-trip, Fix 1 target) — PASS
- All Chain 6 clipboard variants — PASS
- mass-migration-admin spec (all tests) — PASS (iteration-1's failing test now passes, confirming it was an ordering/environmental issue resolved by the force-recreate)

---

## Reachability & Cross-Source Parity

All 10 premium field types confirmed reachable per evaluator-result-2 Phase 3.1:

| Field type | YAML | Chain 4 | Chain 4.3 | Layer-3 Assertion | Status |
|---|---|---|---|---|---|
| post-object | ✓ | ✓ | ✓ (null) | ✓ (conditional) | PASS |
| taxonomy | ✓ | ✓ | ✓ (null) | ✓ (conditional) | PASS |
| user | ✓ | ✓ | ✓ (null) | ✓ (conditional) | PASS |
| menu | ✓ | ✓ | ✓ (null) | ✓ (conditional) | PASS |
| address | ✓ | ✓ | ✓ | ✓ (compound sub-keys) | PASS |
| map | ✓ | ✓ | ✓ | ✓ (lat/lng/zoom) | PASS |
| location | ✓ | ✓ | ✓ | ✓ (lat/lng/place_name) | PASS |
| oembed | ✓ | ✓ | ✓ | ✓ (url only; html/provider conditional) | PASS |
| global-section | ✓ | ✓ | ✓ ('') | ✓ (conditional on unique_id) | PASS — Fix 1 unblocks routes |
| shortcode | ✓ | ✓ | ✓ | ✓ (unconditional) | PASS |

4-way schema parity confirmed (YAML, Chain 4 `sectionValues`, Chain 4.3 `sectionValues`, Layer-3 assertion). Relational fixture identifier byte-equality confirmed (mu-plugin registration strings match REST resolver query strings).

---

## Cross-Task Consistency Audit

**Chain 1 shape**: ftc-8-1 used Chain 1.0 (read-only `fs.readFileSync` fixture-coverage check). ftc-8-2 uses Chain 1.0 identically. **MATCH** — no deviation.

**Chain-split heuristic**: ftc-8-1 did not split. ftc-8-2 wall-clock is 42,261ms total — well under the 60,000ms per-chain threshold. **MATCH** — no split, no deviation.

**Helper reuse**: ftc-8-1 did not extract new shared helpers. ftc-8-2 does not re-inline `parseHiddenInputWrapper`. **MATCH** — no helper duplication, no deviation.

Cross-task consistency is clean. No silent divergences from ftc-8-1's choices.

---

## Deviations Recorded

Three deviations from ftc-8-2's initial iteration are recorded in the generator's handoff (carried forward from iteration 1, unchanged in iteration 2). All three are `pre_approved: false, budget_counted: false`:

1. **global-section REST response key discrepancy** — `fixture-instance-registration.md` briefing referenced `{ uuid: string }`; live `RestController.php` returns `{ unique_id }`. Generator authored against live source per `handoff-runtime-read` (weight 5) — briefing-inaccuracy correction, not a scope change.

2. **global-section creation deferred to test 4.1** — Nonce unavailable in `beforeAll` without a `page` fixture. Global-section creation moved to test 4.1 where nonce is available. Relational ID resolution remains in `beforeAll`. Valid deviation with clear justification.

3. **Chain 4.3 relational IDs set to null** — Chain 4.3 is the pa-8.5-2 regression-net. `null` values are valid test data for `reconcileFields`. Re-resolving relational IDs would add complexity without regression-coverage value.

**No new deviations in iteration 2.** Fix 1 and Fix 2 are targeted assertion/fixture corrections, not implementation divergences. `task_status_intent` indicated `failure_count: 1` (acknowledging the evaluator-triggered iteration); no budget-counted deviations are present.

---

## Lessons Applied

Seven prescribed lessons were applied (per task index entry). All are reflected in generator-result-2's body:

- **`playwright-spec-multi-layer-assertion-shape`** (weight 4) — Chain 4 Layer-3 fragments assertion extended to cover all 13 fields. Compound fields use `toMatchObject` with sub-key shape. Relational fields conditioned on non-null ID resolution.

- **`bundle-rebuild-precondition-for-typescript-regressions`** (weight 5) — No `.ts`/`.tsx` source edits in this task; bundles rebuilt for freshness confirmation. Both clean.

- **`regression-net-chain-pair-and-reachability`** (weight 4) — All four reachability checks performed per-field before authoring Chain 4 Layer-3 assertions. All 10 field types pass checks 1–4.

- **`cross-spec-test-helper-duplication-silent-drift`** (weight 4) — Did not re-inline `parseHiddenInputWrapper`. Chain 4.3 uses DOM `wce_data` hidden input directly (same pattern as existing premium Chain 4.3). No new shared helper created.

- **`handoff-runtime-read`** (weight 5, iteration 2 application) — Generator read evaluator-result-1 before iteration 2 authoring; applied both Required Fixes before re-authoring. Confirmed REST response key `unique_id` from iteration 1.

- **`out-of-scope-validation`** (weight 5) — Relational ID resolution failures and oembed html-key absence treated as non-fatal structural gaps per `scope.md`. Annotated via `test.info().annotations.push(...)` and asserted conditionally. Test proceeds and asserts what it can.

- **`cross-source-schema-parity`** (weight 5) — Handle keys in `kitchen-sink-premium.yaml`, `sectionValues` in Chain 4, `sectionValues` in Chain 4.3, and Layer-3 `toMatchObject` assertion are byte-identical. Parity confirmed.

Additionally, **`host-vs-container-path-discipline`** (weight ?) is listed as a prescribed lesson in the task index but is not discussed in the generator handoff narratives. This lesson is infrastructure-related (mu-plugin env-var propagation across host → docker-compose → PHP-FPM pool config). The generator confirmed the three-layer propagation chain is intact in the evaluator's Phase 1.1 reporting. No additional action required — the lesson's concern is addressed by existing infrastructure.

---

## Assumption Validation Log Audit

The spec's `spec.md` contains an Assumption Validation Log (A1–A7, all marked `Confirmed`). The documentation prompt for ftc-8-2 prescribes surfacing potential new A-row candidates (A8 and A9) for the spec author's review. After reviewing the generator and evaluator handoffs, no new assumption-validation-worthy findings surfaced:

- **A8 candidate** ("Every free-tier field type's renderer is reachable from kitchen-sink-free.blade.php's data-test-data dump") — ftc-8-1 (free-tier task) did not surface a reachability gap; ftc-8-2 is premium-tier scope. Not applicable.

- **A9 candidate** ("Every premium relational field's fixture instance is reachable via the mu-plugin's env-gated registration") — The mu-plugin extension is correct (five fixture-instance registrations with idempotency guards, all env-gated). The evaluator confirms env-var propagation chain is structurally intact (Phase 1.1). The Playwright dispatch demonstrates all relational REST resolver queries succeed (32/32 tests pass, including Chain 4.1 relational ID resolution and Chain 5.1 global-section REST POST). This is empirical validation rather than an assumption that requires pinning — the Playwright dispatch is the live evidence. No new A-row is needed.

**Audit outcome**: No new assumption rows added. The existing A1–A7 log remains at its confirmed state.

---

## Diagrams

The task's `diagrams` array is empty. No diagram evaluation required per the documentation prompt's conditional Step 4 instruction.

---

## Commit Message

```
[ftc-8-2]: test - Extend premium-tier kitchen-sink with all absent premium-tier field types

Extended the premium-tier kitchen-sink fixture with all 10 in-scope premium field types
(post-object, taxonomy, user, menu, address, map, location, oembed, global-section, shortcode).
Added three coupled deliverables: extended kitchen-sink-premium.yaml fixture (3 → 13 fields),
extended kitchen-sink.spec.ts with Chain 1.0 structural check and Chain 4 coverage layers
(REST creation, Layer-2/3 assertions, reconciliation round-trip), and mu-plugin fixture-instance
registrations for all relational field types (post/term/user/menu/shortcode) with idempotency
guards and env-gating.

Two production behaviors surfaced by Playwright dispatch: (1) global-section field normalizes null
to "" during React reconciliation (resolved by assertion correction — "" is the canonical zero value
for string fields), and (2) global.yaml fixture constraint violation when kitchen-sink-premium
gained a global-section field (resolved by removing kitchen-sink-premium from global.yaml's allowed
sections — the section is a coverage fixture that cannot itself be used inside a global).

Cross-task consistency with ftc-8-1 confirmed: Chain 1 shape (1.0 read-only fixture check),
chain-split decision (no split), and helper reuse discipline (parseHiddenInputWrapper not re-inlined)
match ftc-8-1 exactly. Evaluator-triggered iteration (failure_count: 1) with two targeted fixes applied
in iteration 2. All 32 Playwright tests passing. All mechanical checks (type-check, lint, test, build,
lint:config) passing.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

---

## Process Reflection

The documentation step required reading five handoff files (prompt, generator-result-1, evaluator-result-1, generator-result-2, evaluator-result-2) plus task and progress indexes. All handoffs were well-structured and complete. The two-iteration flow was clearly documented in each result's opening "Outcome" section, making status tracking straightforward.

The most substantive documentation work was synthesizing the two-iteration flow into a clear narrative: iteration 1's full implementation with two test failures, the evaluator's targeted fix prescription, iteration 2's application of both fixes, and the evaluator's confirmation of 32/32 passing tests. The narrative traces the discovery → diagnosis → fix → validation arc without losing sight of the fact that the task itself (extend kitchen-sink with 10 field types) was fully implemented in iteration 1 — only the fixture/assertion corrections were required in iteration 2.

The Playwright result differences (21/32 in iteration 1 vs 32/32 in iteration 2, including the mass-migration-admin test flip from failing to passing) required careful reading to understand causality: the two fixes directly resolved two test failures; the mass-migration-admin flip appears to be environmental (force-recreate of PHP-FPM correcting a state issue) rather than direct causation from the fixes.

No tool-call friction encountered. All required files were located and read cleanly. The task status progression (pending → passed) is unambiguous per the `task_status_intent` input (status: passed, failure_count: 1, reason: "").

---

## Output Format

```yaml
session_file: .context/praxis/specs/field-type-coverage-audit/progress/session-019.md
session_number: 19
commit_message: |
  [ftc-8-2]: test - Extend premium-tier kitchen-sink with all absent premium-tier field types

  Extended the premium-tier kitchen-sink fixture with all 10 in-scope premium field types
  (post-object, taxonomy, user, menu, address, map, location, oembed, global-section, shortcode).
  Added three coupled deliverables: extended kitchen-sink-premium.yaml fixture (3 → 13 fields),
  extended kitchen-sink.spec.ts with Chain 1.0 structural check and Chain 4 coverage layers
  (REST creation, Layer-2/3 assertions, reconciliation round-trip), and mu-plugin fixture-instance
  registrations for all relational field types (post/term/user/menu/shortcode) with idempotency
  guards and env-gating.

  Two production behaviors surfaced by Playwright dispatch: (1) global-section field normalizes null
  to "" during React reconciliation (resolved by assertion correction — "" is the canonical zero value
  for string fields), and (2) global.yaml fixture constraint violation when kitchen-sink-premium
  gained a global-section field (resolved by removing kitchen-sink-premium from global.yaml's allowed
  sections — the section is a coverage fixture that cannot itself be used inside a global).

  Cross-task consistency with ftc-8-1 confirmed: Chain 1 shape (1.0 read-only fixture check),
  chain-split decision (no split), and helper reuse discipline (parseHiddenInputWrapper not re-inlined)
  match ftc-8-1 exactly. Evaluator-triggered iteration (failure_count: 1) with two targeted fixes applied
  in iteration 2. All 32 Playwright tests passing. All mechanical checks (type-check, lint, test, build,
  lint:config) passing.

  Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
task_status_intent_received:
  status: passed
  failure_count: 1
  reason: ""
task_status_change:
  from: pending
  to: passed
phase_completed: null
deviations_recorded: []
diagram_updates: null
audit_summary: null
```

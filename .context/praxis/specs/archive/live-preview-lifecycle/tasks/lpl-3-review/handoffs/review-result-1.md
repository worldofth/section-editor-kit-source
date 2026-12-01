# Phase 3 Review Result — lpl-3-review

**Report**: `.context/praxis/specs/live-preview-lifecycle/reviews/phase-3-review.md` (fresh review —
no prior report existed).
**Recommendation**: **APPROVE** — proceed to Phase 4.

## Decision 1 — A8 outcome for the human

**Outcome B (degraded).** The spec Review Trigger ("A8 resolves to broken → human scope decision")
**does NOT fire** (it fires only on Outcome C). No scope-decision gate blocks Phase 3. The A8
diagnostic was cleanly evidenced and independently verified — lpl-3-2 succeeded; the Outcome-B letter
is not grounds for changes.

## Validation gate — all green

| Check | Result |
|---|---|
| type-check | PASS (exit 0) |
| lint | PASS (exit 0) |
| test (Vitest) | PASS — 2076 passed / 131 files (exit 0) |
| build:free | PASS (exit 0) |
| build:premium | PASS (exit 0) |
| make test (PHPUnit) | PASS — free 476 tests (1 pre-existing skip, no PHP diff this phase); premium 261 tests (exit 0) |

Old-model sweeps (`outerHTML`, `firstElementChild`, bare `querySelectorAll('[data-section-id]')`),
plus `renderEnvelope`/`include_envelope` — all zero. `types.ts` zero diff (postMessage contract
unchanged).

## Independent verification performed

- **Independent agent-browser reality test** on premium page 5 (discovered, not hardcoded): confirmed
  iframe-loads-via-POST (no `src`), anchors-on-template-roots (no wrapper divs), update→destroy(attached)→init(attached)-in-place,
  insert→single-init, remove→single-destroy, temp-wrapper-is-the-hook-container, bubbling CustomEvents,
  zero fallback warnings, consumed `{fragments}` shape. **All client-rewrite acceptance criteria MET.**
  DB never mutated (client-only edits, no save). Reorder-no-lifecycle corroborated via the passing
  Vitest identity test + the evaluator's recorded live drag (empty `__sekLog`, `{"sections":[]}`),
  not re-driven via the fragile dnd-kit drag (tree unchanged since that evidence).
- **Read `preview.ts`/`usePreview.ts` in full** — the four forward-load-bearing properties (hook
  fire-time lookup, temp-wrapper container, batch ordering, tracked-id removal scoping) are all
  correctly implemented.
- **A8 deliverable end-to-end**, AVL per-row audit, dual-recording heading + `deviations[0]` flags,
  fixture-cleanup confirmation.

## Findings

- **No Critical, no High.** The two would-be-High checks (client stays at top-level granularity;
  dual-recording convention) both held.
- **M1** (medium): the severe out-of-scope crash from §6 of the A8 deliverable — `Section config not
  found for handle: __global_wrapper__` unmounts the entire React editor root — is pre-existing and
  correctly left unfixed, but has **no tracked follow-up task**. A full-editor-unmount bug should not
  live only in a diagnostic deliverable + deviations; add a tracked task (or spec closure-disposition
  note) so it survives spec closure.
- **M2** (medium): lpl-3-1's iter-2 id-keyed dirty-tracking reduced `GlobalSectionField`'s "Refresh"
  control to a silent no-op (content-equality excludes the byte-identical re-emit) and left a stale
  inline comment. Bounded to the already-Outcome-B-degraded global-wrapper path; forward-deferrable —
  fold into the same follow-up as M1.
- **L1–L3** (low): `sectionValuesEqual` JSON.stringify key-order sensitivity (theoretical); reorder
  re-appends all tracked elements on any order change (immaterial perf); an init fires on an
  effectively-empty wrapper for a text-only fragment (matches accepted limitation — Phase-4 `sekInit`
  should tolerate it).

None of the findings touch the lifecycle contract Phase 4 codifies, so nothing incorrect is baked
into the reference implementation if deferred.

## Lessons (Section 2)

All six prescribed lessons applied and confirmed by code/evidence; no claimed-but-contradicted
applications. Suggested: (a) **new lesson (w2, react)** — "content-equality dirty-tracking silently
neuters force-refresh affordances" (generalises M2); (b) consider **`three-outcome-diagnostic-framework`
4 → 5** (clean fourth+ application, plus the out-of-scope-severe-finding-kept-out-of-outcome discipline).

## Templates (Section 3)

- **Rec 1 (medium)**: add the wp-cli-TLS-incompatibility + DB-query fallback to `config/commands.json`
  (both lpl-3-2 generator and evaluator independently rediscovered it).
- **Rec 2 (medium)**: codify the dnd-kit sortable manual-mouse-drag pattern in the agent-browser
  skill / evaluator template (lpl-3-1 evaluator; cross-refs `dnd-kit-accessible-name-scope-hazard`).
- **Rec 3 (low)**: amendment-authoring guidance to name read-only dependency files + flag existing-test
  reconstruction (lpl-3-1 generator reflections).

## Human action

APPROVE is my recommendation; the only human decision surfaced is whether to open a tracked follow-up
task for the global-wrapper fragment-path gap + the §6 editor-crash (M1/M2) before or after Phase 4.
Neither blocks Phase 4. Process reflection written to
`tasks/lpl-3-review/handoffs/process-reflection-review.md`.

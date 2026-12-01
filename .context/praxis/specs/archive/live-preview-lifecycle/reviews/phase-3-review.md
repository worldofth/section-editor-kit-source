# Code Review: live-preview-lifecycle — Phase 3: Client rewrite + lifecycle

## Summary

Phase 3 rewrites `src/preview/preview.ts` from the one-element-per-id `outerHTML`-swap model to
set-based mutations and ships the public theme-JS lifecycle contract; it also records the
global-wrapper fragment path (A8) as a three-outcome diagnostic. Two tasks:

- **lpl-3-1** (implementation centrepiece, 2 iterations): a section is now the ordered set of the
  `[data-sek-sections]` container's DIRECT CHILDREN carrying its id. Removal is scoped to
  tracked-and-absent ids (closing the global-child removal hazard structurally); updates preserve
  position via a placeholder-wrapper; inserts position via a live sibling search; reorder moves
  element groups without re-init. The lifecycle contract ships as `window.sekInit`/`window.sekDestroy`
  (optional, fire-time lookup), bubbling `sek:init`/`sek:destroy` CustomEvents on a temp wrapper,
  all-destroys → all-inserts → all-inits batch ordering, and a feature-detected jQuery `post-load`
  rider. FR5's `warnings` fragments channel is now consumed. The Vitest suite was rewritten/extended
  and the mass-migration dialog's popup fixtures re-shaped to marker-on-root. An iter-1 browser
  checkpoint surfaced a drag-reorder lifecycle misfire root-caused to `usePreview.ts`'s index-based
  dirty-tracking (out of iter-1 scope); a human-approved surface amendment (iter-2) replaced it with
  id-keyed baseline comparison so reorder-only batches produce an empty `sections` array.
- **lpl-3-2** (A8 diagnostic, no-fix): direct exercise on the premium Docker site recorded **Outcome
  B (degraded)** — `PreviewController::renderFragments` skips a `__global_wrapper__` instance (empty
  `templatePath` → `continue` guard), returning `{"fragments":[]}` with no error/warning; the client
  takes no action, the wrapper's own preview goes stale (recoverable via full reload), siblings and
  the rest of the surface keep working across 3 cycles. Deliverable `a8-global-wrapper-findings.md`
  + AVL row A8 → `Refined`.

**Security is near-vacuous here** and remains so: the client inserts server-rendered HTML into the
preview iframe via `innerHTML` exactly as the old model did (server-side render + escape is
unchanged; `types.ts` has zero diff). The one net-new surface is `console.warn` of server-supplied
`warnings[].message` strings — logged, never parsed or injected into the DOM. **Performance**: set
addressing costs one `container.querySelectorAll(':scope > [data-section-id=…]')` per fragment id
per mutation phase (a handful of shallow direct-child queries per batch) plus an O(n) re-append of
tracked elements on any order-changing batch — negligible at realistic section counts.

An **independent agent-browser reality test** (page 5, premium) confirmed the update/insert/remove
lifecycle contract end-to-end (see Appendix A); all four validation-gate suites and both builds are
green; the three must-be-zero old-model sweeps and the `include_envelope` sweep are all clean.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| src/preview/preview.ts | +225/-55 | PASS — set-based rewrite; scoped removal; lifecycle batching |
| src/preview/preview.test.ts | +728/-40 | PASS — 4 kept blocks + rewritten + 6 new describe blocks |
| src/hooks/usePreview.ts | +59/-29 | PASS — iter-2 id-keyed dirty-tracking (pre-approved amendment) |
| src/hooks/usePreview.test.ts | +127/-20 | PASS — 7 reconstructed + 3 new tests |
| src/admin/mass-migration/MassMigrationPreviewDialog.test.tsx | +5/-2 | PASS — popup fixtures re-shaped to marker-on-root; component untouched |
| src/preview/types.ts | 0 | PASS — postMessage contract unchanged (zero diff) |
| .context/.../a8-global-wrapper-findings.md | +300 (new) | PASS — 7-section diagnostic deliverable |
| .context/.../spec.md | +6/-6 | PASS — AVL rows A5/A8/A9 updated |
| .context/praxis/diagrams/preview/live-update-cycle.md | +1/-1 | PASS — flagged outdated; refresh scheduled lpl-5-1 |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check (`npm run type-check`) | PASS | exit 0, zero errors |
| Lint (`npm run lint`) | PASS | exit 0, zero errors/warnings |
| Tests (`npm run test`) | PASS | exit 0 — 2076 passed (131 files) |
| Build free (`npm run build:free`) | PASS | exit 0 |
| Build premium (`npm run build:premium`) | PASS | exit 0 |
| PHP tests (`make test`) | PASS | exit 0 — free 476 tests/1438 assertions (1 pre-existing skip, no PHP diff this phase); premium 261 tests/1369 assertions |

Docker preflight was green (`make ps` free+premium up; `make isAccessible SITE=premium` → HTTP 200).
Must-be-zero sweeps (re-run independently): `outerHTML` in `src/preview/` → 0; `firstElementChild`
in `preview.ts` → 0; `querySelectorAll('[data-section-id]')` in `preview.ts` → 0;
`renderEnvelope`/`include_envelope` in `src/ site/ tests/` → 0. All printed `exit=1` (no match).

## What's Good

- **The removal hazard is closed by construction, not by defence-in-depth alone.** Every mutation
  path queries `:scope > [data-section-id="…"]` with `CSS.escape`, so a hand-written nested anchor is
  structurally unreachable *independent* of the tracked-id set; removal then targets only
  `trackedIds − allSectionIds`. Two orthogonal guarantees, each sufficient — verified by both the
  Vitest `tracked-id removal scoping` block (late-added container child + nested anchor both survive)
  and my independent browser pass.
- **The placeholder-wrapper position mechanism is a genuinely elegant solution** to concurrent
  multi-section batches: the destroy-side wrapper stays attached as a dedicated position marker that
  no other section's mutation can invalidate, sidestepping the stale-sibling-reference trap a
  captured `nextElementSibling` would hit. Well-reasoned in the handoff and the inline comments.
- **Test quality is high.** Lifecycle-order assertions capture attachment state *inside* the hook
  stubs (`document.contains(c)`) — the correct discipline given jsdom has no layout engine; there is
  not a single measurement-based assertion in the suite. Multi-root is covered across all four paths;
  the reorder test asserts node identity (`children[0]).toBe(el3)`); the hooks-absent test asserts
  both no-throw and that CustomEvents still dispatch.
- **The iter-1 → iter-2 handling is exemplary process.** The evaluator correctly declined to iterate
  blindly on an out-of-scope root cause (`usePreview.ts`), escalated for a scope decision, and the
  amendment was surgically bounded to id-keyed dirty-tracking with a reload-reseed correctness rider
  the generator flagged as in-scope-because-introduced-by-this-fix.
- **The A8 diagnostic is disciplined and honest.** Observe-before-explain throughout, verbatim
  payloads, a B-vs-C repeat-cycle discriminator, and — most notably — a severe adjacent crash
  correctly recorded as an out-of-scope observation rather than folded into the fragment-path verdict
  (folding it would have misattributed causation).

---

## Section 1: Code Findings

Scope note: I read the shipped `preview.ts` and `usePreview.ts` in full, re-ran every prescribed
sweep, and independently exercised the lifecycle in-browser. I found **no Critical or High findings**
— the four forward-looking load-bearing properties (hook fire-time lookup, temp-wrapper container
semantics, all-destroys→all-inserts→all-inits ordering, tracked-id removal scoping) are all
correctly implemented and independently confirmed. The findings below are Medium/Low and
forward-deferrable.

### Critical (C)

None.

### High (H)

None. The two claimed-but-contradicted-would-be-High checks both held: the client stays at
`walkSectionArrays`/`extractSections` (top-level) granularity — no deeper addressing was introduced
(`section-callsites-must-mirror-reconciliations-recursive-descent` honoured as the named exception);
and lpl-3-2's dual-recording convention held (heading + `deviations[0]` flags + AVL mapping all
consistent).

### Medium (M)

**M1 — Severe adjacent crash (`__global_wrapper__` re-add unmounts the editor root) is recorded only
in a diagnostic deliverable, with no tracked follow-up task.**
`a8-global-wrapper-findings.md` §6 documents a reproducible uncaught error — `Section config not
found for handle: __global_wrapper__`, thrown from `addSectionWithPatches` — that unmounts the
entire React editor root (`iframe` count → 0, `.sek-editor__root` innerHTML → `""`) when a *second*
`__global_wrapper__` reference is added via the "Add a section" picker's Global Sections tab. It is
pre-existing (not introduced by Phase 3) and correctly left untouched under lpl-3-2's no-fix
discipline. The finding is not the bug — it is that a full-editor-crash bug now lives only inside a
Phase-3 diagnostic deliverable and three `deviations[]` entries, with no row in `tasks/index.yaml`
and no spec Review-Trigger firing (Outcome was B, not C). A full-editor unmount deserves an
explicitly tracked triage/fix task so it is not lost when this spec closes. *Failure scenario:* the
bug survives spec closure untracked; a future user hits an editor-wide crash with no owning task.
*Fix:* add a follow-up task (client-side section-add config resolution for `__global_wrapper__`) to
the backlog, or note it in the spec's closure disposition per `spec-trajectory-decisions-in-spec-durable-records`.

**M2 — lpl-3-1's id-keyed dirty-tracking silently reduced `GlobalSectionField`'s "Refresh" control
to a no-op, and its inline comment is now stale.**
`a8-global-wrapper-findings.md` §4.2 documents that after the iter-2 `sectionValuesEqual` change,
clicking "Refresh" (whose sole documented purpose is "re-trigger the preview") re-fires
`onChange({ unique_id })` with a byte-identical value, so the id-keyed comparison excludes it from
`sectionData` — the wrapper is never resent. The behaviour change is a real (if bounded) regression
introduced by this phase's amendment, and the comment at `GlobalSectionField.tsx:85-93` describing
the old index-based behaviour is now misleading. *Failure scenario:* a user edits a global section in
its own tab, returns, clicks Refresh to update the reference's preview, and nothing happens — the
control is dead. *Bounded impact note:* for a `__global_wrapper__` the fragment would be dropped
anyway (Outcome B), so the net user-visible effect overlaps the already-known degradation; the
independent defect is the dead affordance + stale comment. *Fix (forward-deferrable):* delete the
now-nonfunctional Refresh affordance and its stale comment, or give `GlobalSectionField` a dirtying
mechanism the content-equality gate does not swallow. Fold into the same follow-up as M1's larger
fragment-path gap.

### Low (L)

**L1 — `sectionValuesEqual`'s `JSON.stringify` fallback is key-order-sensitive.**
`JSON.stringify(a) === JSON.stringify(b)` treats two content-equal objects with differing key
insertion order as unequal, which would spuriously re-include a section. In practice the `===` fast
path handles the immer common case and immer preserves source key order, so this is theoretical; the
generator explicitly framed the fallback as a safety net, not the primary mechanism. Acceptable as
shipped — noting only so a future maintainer who leans on the fallback for a genuinely reordered-key
payload knows its limit.

**L2 — `reorderSections` re-appends every tracked element on any order-changing batch.**
When `isOrdered` is false, the function `appendChild`s every id's element set in expected order,
moving all tracked nodes to the container tail even if a single section moved. It is O(n) DOM moves
(no lifecycle, listeners preserved) and correct; at realistic section counts it is immaterial. A
minimal-move diff would be tidier but is not worth the complexity.

**L3 — A brand-new section whose fragment yields zero anchored element children fires an `init` on an
effectively empty wrapper.** `insertFragment` sets `innerHTML`; if the fragment is text-only (the
accepted top-level-text-node limitation) the wrapper has no element carrying the id, yet `init`
still fires and `replaceWith(...childNodes)` unwraps whatever is there. No crash, and it matches the
documented limitation; flagged only as a boundary the Phase-4 reference implementation's `sekInit`
should tolerate (it receives a container that may hold no anchored section root).

### Process Observations

#### Common Friction Points

- **wp-cli DB access fails with a TLS self-signed-cert error on this Docker environment** — reported
  independently by BOTH the lpl-3-2 generator and the lpl-3-2 evaluator. `docker exec … wp db query`
  errors `ERROR 2026 (HY000): TLS/SSL error: self-signed certificate in certificate chain`;
  `--skip-ssl` is not a valid flag on this wp-cli version. Two viable fallbacks were found
  independently (mysql-container-direct-query with the compose root password; `wp eval` against
  `$wpdb`). This is a recurring, cross-agent rediscovery cost.
- **agent-browser's `console` and `network requests` surfaces returned nothing** despite real errors
  and traffic (lpl-3-2 generator) — the commands attach a listener at invocation rather than
  replaying a buffer, so pre-command events are lost. Both were worked around with `eval`-installed
  listeners / the `sek-preview-payload-capture` fetch-patch. I hit the same limitation and used the
  same eval-instrumentation approach in Appendix A.
- **dnd-kit drag is not reliably driveable via agent-browser's native `drag` subcommand** (lpl-3-1
  evaluator) — `@ref` args fail to resolve against the sortable container; the working pattern is a
  manual `mouse move (to `.cursor-grab` grip) / down / move ×4–5 small steps / up`. Cross-references
  existing lesson `dnd-kit-accessible-name-scope-hazard`.

#### Effective Patterns

- **Runtime handoff re-reads gated the amendment correctly** — the iter-2 generator read
  `evaluator-result-1.md` in full and quoted its root-cause verbatim rather than re-deriving it.
- **The `sek-preview-payload-capture` fetch-patch survived a `document.write()`-based iframe reload**
  (contentWindow identity preserved) — a reusable, robust capture idiom (confirmed again in Appendix A).
- **Pre-pinned design decisions prevented iter-1 latitude burn** — lpl-3-1's three maker-approved
  decisions (tracked-id seeding, `:scope >` addressing, element-only membership) were adopted
  verbatim by the generator; none were re-litigated.

#### Prompt Improvement Recommendations

- For **amendment-scoped iterations that add a new editable file mid-task**, name the likely
  read-only dependency files up front (the lpl-3-1 generator spent 3 Explore dispatches discovering
  `historyManager.ts` / `EditorStateContext.tsx` / `sectionsDataLayer.ts` / `PreviewPanel.tsx`
  semantics). Supports: lpl-3-1 process-reflection-generator suggestion 1.
- For **test-file amendments that flip a selection mechanism** (index → content-equality), the prompt
  should flag that *existing* tests asserting the old mechanism's output will need reconstruction, not
  just new tests appended (7 pre-existing `usePreview.test.ts` tests broke). Supports: lpl-3-1
  process-reflection-generator suggestion 2.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**lpl-3-1** — prescribed `[refactors-replace, section-callsites-must-mirror-reconciliations-recursive-descent,
handoff-runtime-read, string-rename-breaks-value-asserting-e2e-specs,
playwright-concurrent-dispatch-shared-docker-race]`:

- `refactors-replace` (w4) — **confirmed by code.** The three sweeps (`outerHTML`,
  `firstElementChild`, bare `querySelectorAll('[data-section-id]')`) return zero; the old model is
  removed in the same diff, not left alongside. Iter-2 deleted the index-based selection outright.
- `section-callsites-must-mirror-reconciliations-recursive-descent` (w5) — **confirmed, and this is
  the would-be-High check.** The client stays at top-level (`extractSections`/`walkSectionArrays`)
  granularity; every mutation path is `:scope >`-scoped direct-child; no MutationObserver, no deeper
  addressing. The recursive-descent named exception (client rides the render-side descent) is
  honoured, not violated.
- `handoff-runtime-read` (w5) — **confirmed, with an honest nuance.** Iter-1 read both Phase-2
  handoffs in full to source the `{ fragments, warnings? }` shape. Iter-2 honestly disposed
  lpl-2-1/lpl-2-2 as "not re-read — not load-bearing" (the amendment surface is upstream of the
  fragments contract) and instead read the iter-1 evaluator handoff, which *was* load-bearing. This
  is the lesson applied correctly, including the discipline of naming what was NOT re-read and why.
- `string-rename-breaks-value-asserting-e2e-specs` (w3) — **applied (preventive).** No user-facing
  string values changed; the one fixture-shape change (anchor moved wrapper → root) is unit-internal.
- `playwright-concurrent-dispatch-shared-docker-race` (w2) — **applied (informational).** The single
  spot-check spec was dispatched sequentially.

**lpl-3-2** — prescribed `[three-outcome-diagnostic-framework]`:

- `three-outcome-diagnostic-framework` (w4) — **confirmed.** Probe-before-source discipline held;
  Outcome B selected with verbatim payloads; A and C rejected with one-sentence rationales; the
  dual-recording convention held verbatim (`## Outcome decision: B` in both the deliverable §3 and
  the generator handoff line 3; `deviations[0]` with `pre_approved: true, budget_counted: false`);
  the B-vs-C repeat-cycle discriminator (§4.5) is the exact mechanism the framework prescribes.

No prescribed lesson was claimed-but-contradicted. No non-prescribed lesson was violated in the diff.

### Suggested Actions

- **New lesson (weight 2, category react): "content-equality dirty-tracking silently neuters
  force-refresh affordances."** Finding M2 is a specific instance of a reusable pattern: when
  index/reference-based change detection is replaced by content-equality comparison, any UI control
  whose semantics are "re-emit the same value to force a refresh" (a "Refresh" button, a re-select of
  the current option, a no-op toggle) becomes a silent no-op — and any inline comment describing the
  old propagation becomes stale. The mitigation is to audit for re-emit-the-same-value affordances
  when landing a content-equality selection change. Emerging (one instance), hence weight 2.
- **Weight bump consideration `three-outcome-diagnostic-framework` 4 → 5.** lpl-3-2 is a clean
  fourth+ consecutive application (after ifm-7.6-3 / ifm-7.7-1 / ifm-7.7-2), and it added a
  genuinely new stress: an out-of-scope *severe* finding was correctly kept OUT of the outcome
  decision, demonstrating the framework's causation-attribution discipline scales beyond the happy
  path. Defensible +1; I flag it for the human's judgment rather than asserting it (it is already
  core at 4).
- No deprecations or merges recommended. `handoff-runtime-read` (w5) is worth preserving verbatim —
  lpl-3-1 iter-2's "named what I did NOT re-read and why" is a model application worth citing if the
  lesson body is ever revised.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**lpl-3-1** (`generator/refactor.md` backbone, `evaluator/prompt.md`, `documentation/deviation.md`):

- **Prompt effectiveness — high.** The generator produced exactly what the task-creation reasoning
  intended: set-based model with the three sweeps enforced, the lifecycle contract as a titled
  handoff subsection (the Phase-4/5 contract), and FR5's warnings channel turned on. The three
  pre-pinned decisions held without re-litigation.
- **Prompt issues — none blocking; two refinements** surfaced in reflections (name read-only
  dependency files for mid-task amendments; flag existing-test reconstruction when flipping a
  selection mechanism) — see Section 1 Process Observations.
- **Template usage — correct.** `refactor.md` fit the rewrite; `react-component.md` was correctly
  rejected (no JSX/hooks/apiFetch in `preview.ts`). The one iteration was driven by an out-of-scope
  root cause the evaluator surfaced, not a template gap.
- **Validations accuracy — earned their cost.** The preview-chunk bundle-freshness gate (island-chunk
  discriminator, not `main-*`) confirmed the compiled surface; the one-spec sequential Playwright
  scope closed A9. No over- or under-checking.

**lpl-3-2** (`generator/audit.md` + `generator/architectural-question.md`,
`evaluator/prompt-markdown-only.md`, `documentation/deviation.md`):

- **Prompt effectiveness — high.** The audit.md no-fix / deliverable-IS-the-work-product discipline
  plus the three-outcome composition fit the diagnostic exactly; the generator adapted Probe 1's
  literal instruction (no in-place reference picker exists) honestly and documented both the adaptation
  and the incidental Refresh-no-op and editor-crash findings.
- **Prompt issues — none.** The one deliberate convention exception (non-empty context array carrying
  `architectural-question.md`) is documented in the manifest.
- **Template usage — correct.** The empty-validations posture was right (a markdown deliverable +
  one AVL row); evidence-completeness was the real gate and the evaluator enforced it.
- **Validations accuracy — the empty array held.** A `git status` beyond the two permitted files is a
  failure the evaluator checks; document-grounded adjudication avoided doubling browser wall-clock.

Both generators genuinely runtime-read their predecessors (`predecessor_reads` populated and
substantive in every process reflection). Both AVL row edits were verified by the documentation step
rather than re-authored.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| lpl-3-1 | templates/base/standard-pipeline.yaml (gen `refactor.md`, eval `prompt.md`, doc `deviation.md`) | 7 | Removal-discipline adaptation of refactor.md + 5 lessons as first-class sections; 3 pre-pinned design decisions; deviation doc variant; preview-chunk bundle-freshness gate; one-spec Playwright scope. No structural deviation from expected handoff shape. |
| lpl-3-2 | templates/base/standard-pipeline.yaml (gen `audit.md`, eval `prompt-markdown-only.md`, doc `deviation.md`) | 6 | audit.md no-fix + three-outcome A/B/C framing via `architectural-question.md`; inlined browser procedure; throwaway-fixture create/delete lifecycle; generator edits AVL row + doc verifies; one deliberate non-empty-context-array exception. |

### Pattern Observations

- **Customisation candidates:** both tasks used `documentation/deviation.md` and both produced
  pre-approved, budget-uncounted deviations for exactly the reasons the deviation variant anticipates
  — no new customisation needed; the variant fit.
- **Context removal candidates:** none. Every context artefact named was runtime-read (per
  `predecessor_reads`); lpl-3-1 iter-2 explicitly recorded which it did NOT consult and why (an honest
  non-use, not an unused-context signal).
- **Optional step candidates:** none skipped across either pipeline.
- **Handoff format candidates:** the `## Outcome decision: <letter>` heading + `deviations[0]`
  dual-recording parsed cleanly at both the evaluator and documentation steps — the format worked as
  designed.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `.context/praxis/config/commands.json` (docker section)
- **Change**: add a documented wp-cli-TLS-incompatibility note plus a working DB-query fallback
  (mysql-container-direct-query with the compose root password, or `wp eval` against `$wpdb`).
- **Evidence**: lpl-3-2 generator AND lpl-3-2 evaluator both independently hit the
  `ERROR 2026 … self-signed certificate` failure and each rediscovered a fallback from archived
  session notes; both process reflections request this exact addition.
- **Rationale**: two independent rediscoveries in one task is the recurrence threshold; a config-level
  note eliminates the cost for every future Docker-DB-touching dispatch on this repo.

**Recommendation 2** (priority: medium)
- **Template**: the agent-browser skill (`.claude/skills/agent-browser`) or `templates/evaluator/prompt.md`
  browser-procedure section
- **Change**: codify the dnd-kit sortable drag pattern — the native `drag @ref @ref` subcommand does
  not resolve refs against the sortable container; the working sequence is manual `mouse move (to the
  `.cursor-grab` grip icon) / down / move ×4–5 small steps past the target centre / up`.
- **Evidence**: lpl-3-1 evaluator process reflection (2 failed `drag` + 1 mistargeted manual attempt);
  cross-references lesson `dnd-kit-accessible-name-scope-hazard`.
- **Rationale**: any future task verifying a live drag-reorder in this admin UI will recur on it;
  the evaluator explicitly asked to carry the pattern forward.

**Recommendation 3** (priority: low)
- **Template**: `templates/documentation/deviation.md` (or the amendment-authoring prompt guidance)
- **Change**: when a mid-task surface amendment adds a new editable file, prompt the author to (a)
  name the likely read-only dependency files the fix must be understood against, and (b) flag that
  existing tests asserting the old mechanism will need reconstruction, not just new tests.
- **Evidence**: lpl-3-1 process-reflection-generator suggestions 1 and 2 (3 Explore dispatches + 7
  broken pre-existing tests).
- **Rationale**: efficiency only; both were absorbed correctly, but the guidance would save discovery
  cycles on the next amendment-shaped iteration.

---

## Phase 3-Specific Analyses

### Appendix A — Client-Rewrite Reality Test (independent agent-browser pass)

Run on the premium Docker site against a **discovered** section-bearing page (never a hardcoded id):
`wp post list --post_type=page` → probe `_sek_data` → **page 5** ("SEK Section Editor Test Page"), 4
top-level sections (`hero`/`blocks.header-5`, `cta`/`blocks.cta-1`, `feature-layout-3`,
`showcase`/`sections.showcase`). Viewport 1280×900; logged in via `wp-login-flow`. The iframe had **no
`src`** (`iframeSrc: NO_SRC`, `hasContentDoc: true`) — preview loads via POST, confirmed. Lifecycle was
instrumented from the **iframe realm** before editing (stubbed `contentWindow.sekInit`/`sekDestroy`
pushing `[phase, attached, tag, isOuterContainer]`; document-level `sek:init`/`sek:destroy` listeners;
fetch-patch + `console.warn` capture). Content edits were client-only — **the DB was never mutated**
(no Update click; post-pass `wp post meta get 5` shows 4 sections, CTA text still `''`).

| Acceptance criterion | Verdict | Evidence |
|---|---|---|
| Preview loads via POST (no iframe `src`) | **MET** | `iframeSrc: NO_SRC`, `hasContentDoc: true` |
| Anchors sit on template roots, no plugin wrapper divs | **MET** | direct children carry `data-section-id` on `HEADER.section_header5`, `SECTION.section_cta1`, `SECTION.section_layout3`; error fragment carries the anchor directly on `DIV.sek-preview-error` (FR4 error-fragment contract intact) |
| Edit a field → destroy(attached) → init(attached), in place | **MET** | log `[destroy,true,DIV,false] → [evt:destroy,true(bubbles)] → [init,true,DIV,false] → [evt:init,true(bubbles)]`; child count stayed 4, order unchanged, CTA updated in place |
| Container passed to hooks is the temp wrapper, not `[data-sek-sections]` | **MET** | hook arg tag `DIV`, `isOuterContainer=false` on every fire |
| CustomEvents bubble with `detail.container` | **MET** | `evt:init`/`evt:destroy` both `bubbles=true`, detail.container present |
| Zero fallback warnings on marked templates | **MET** | `warnings: []` across every mutation |
| Consumed fragments shape is `{ fragments, warnings? }` | **MET** | captured POST `/fragments` req `{"sections":[{…"templatePath":"blocks.cta-1"…}]}`, res `{"fragments":{"279c393a…":"<section class=\"section_cta1\" data-section-id=\"279c393a…\">…"}}` |
| Add a section → single init, no re-created siblings | **MET** | duplicate CTA → log exactly `[init,true,DIV] → [evt:init]`, zero destroys, child count 4→5 |
| Remove a section → single destroy, attached | **MET** | confirm-remove duplicate → log exactly `[destroy,true,DIV] → [evt:destroy]`, zero inits, child count 5→4, original order restored |
| Reorder produces NO lifecycle entries / no re-created nodes | **MET (corroborated)** | not re-driven via drag here (dnd-kit `drag` fragility; tree unchanged since evidence recorded). Corroborated by (a) the passing Vitest `reorder identity preservation` test — asserts zero destroy/init/post-load and `children[i]).toBe(elN)` node identity — and (b) lpl-3-1 iter-2 evaluator's recorded live drag: `__sekLog` empty array, request `{"sections":[]}`, response `{"fragments":[]}` |

**Verdict: all Phase-3 client-rewrite acceptance criteria MET.** The set-based model and lifecycle
semantics are real and correctly implemented; Phase 4's reference `sekInit`/`sekDestroy` can be
written against them with confidence. (Methodology note: instrumented `eval` captures were used in
place of screenshots — for lifecycle-order and attachment-state assertions the JSON log is strictly
more precise than a screenshot, and it mirrors the recorded `sek-preview-payload-capture` idiom.)

### Appendix B — A8 Outcome Verification

Read `a8-global-wrapper-findings.md` end-to-end. **Outcome letter: B (degraded).** This is stated
prominently because Decision 1 presents it to the human — and **the spec Review Trigger does NOT
fire** (it fires only on Outcome C "broken"). A cleanly-evidenced Outcome B is lpl-3-2 succeeding.

| Check | Verdict |
|---|---|
| Recorded evidence supports Outcome B's empirical signature (per `architectural-question.md`) | **PASS** — verbatim `{"fragments":[]}` payloads for the wrapper id; sibling edits render normally (§4.3); full-reload recovery (§4.4); 3-cycle repeat check with zero error/unhandledrejection entries (§4.5) is the B-vs-C discriminator |
| Dual-recording convention held | **PASS** — `## Outcome decision: B` heading in the generator handoff (line 3) AND deliverable §3; `deviations[0]` carries `pre_approved: true, budget_counted: false` |
| Spec A8 row matches the outcome mapping (B → Refined) | **PASS** — A8 Current Status `Refined`, Validated When `Phase 3 (lpl-3-2)`, Outcome cell names B with the one-sentence signature |
| Throwaway fixture deleted | **PASS** — page 286 deleted (`wp post get 286` → not found); global-section row deleted (`SELECT COUNT(*)` → 0); verified independently by the evaluator via `wp eval` |
| No fix applied under any outcome | **PASS** — `git status` at handoff shows only the deliverable, the one spec.md hunk, and task-folder artefacts; no `src/`/`site/` change |

**Evidence-outcome match: confirmed (no mismatch).** The mechanism is correctly root-caused to the
`empty($templatePath) → continue` guard at `PreviewController.php:386-388`, cross-verified against
`preview.ts`'s `handleUpdate` partitioning ids purely from `Object.keys(data.fragments)`.

### Appendix C — AVL Per-Row Audit

| Row | Status in spec.md | Expected | Verdict |
|---|---|---|---|
| A1 | Pending | Pending WITH a Phase-3-half disposition note | **OK** — note present in lpl-3-1 documentation handoff (`avl_audit_notes`: "Phase 3 half satisfied … remains Pending until Phase 4 road test") and session-007; multi-root proven in Vitest, road-test half outstanding. The would-be-finding (missing note) does not apply. |
| A2 | Refined (Phase 2) | Unchanged | **OK** — untouched by Phase 3 |
| A3 | Pending | Unchanged | **OK** — untouched (Phase 4 measuring widget) |
| A4 | Confirmed (Phase 2) | Unchanged | **OK** — untouched |
| A5 | Confirmed | Confirmed (Phase 2 PHPUnit half + Phase 3 tracked-id removal scoping) | **OK** — Outcome cell names both lpl-2-1 `$sekAttr=''` recursion and lpl-3-1 seeded-and-grown Set logic |
| A6 | Pending | Unchanged | **OK** — untouched (Phase 4 + docs) |
| A7 | Pending | Unchanged | **OK** — untouched (Phase 4 deliberate-unmarked) |
| A8 | Refined | Match lpl-3-2 Outcome B | **OK** — see Appendix B |
| A9 | Confirmed | Confirmed (4 specs unedited in lpl-2-2 + spot-check re-run in lpl-3-1) | **OK** — Outcome cell names all four lpl-2-2 specs + the lpl-3-1 spot-check; unedited passing re-run ⇒ Confirmed (not Refined), correct |

No premature advancement of A2/A3/A4/A6/A7 (the inverted lpl-1-review check). All rows correct.

### Appendix D — Old-Model Removal & Contract-Survival Sweep

Re-run independently (double verification):

- `rg -Fn 'outerHTML' src/preview/` → no match (`exit=1`)
- `rg -Fn 'firstElementChild' src/preview/preview.ts` → no match (`exit=1`)
- `rg -n "querySelectorAll\('\[data-section-id\]'\)" src/preview/preview.ts` → no match (`exit=1`)
- `rg -Fn 'include_envelope' src/ site/ tests/` → no match (`exit=1`)
- `rg -Fn 'renderEnvelope' src/ site/ tests/` → no match (`exit=1`)

`src/preview/types.ts` has **zero diff** — the `sek:update`/`sek:scroll`/`sek:status` postMessage
contract and `sek-preview-error` handling are unchanged. The `sek-preview-error` consumer
(`MassMigrationPreviewDialog`) is untouched; only its test fixture shape moved to marker-on-root.

### Appendix E — Vitest-Rewrite Audit

The four kept blocks (`initPreview`, `origin validation`, `type prefix filtering`, `navigation
prevention`) are genuinely unrewritten. The rewritten + new coverage includes: multi-root sets across
update/remove/reorder/scroll; lifecycle order via **attachment-state assertions captured inside hook
stubs** (`document.contains(c)` — zero measurement-based assertions, correct for layout-less jsdom);
CustomEvent shape (bubbles + `detail.container`); untracked-anchor survival in **both** placements
(late-added container child + nested inside a fragment); fallback single-wrapper fragments;
`post-load` with a stubbed jQuery global (and no-throw when absent, and not-for-reorder-only);
hooks-absent no-op with events still dispatching; `warnings` `console.warn` consumption (2 entries →
2 prefixed warns; absent key → no warn); and reorder node-identity preservation. The dialog fixtures
(`POPUP_HTML_HAPPY`, the `:227` fixture) mirror marker-on-root (`<section class="section_hero"
data-section-id=…>`), not the dead wrapper shape.

### Appendix F — E2E Dispatch-Evidence Audit

From lpl-3-1's iter-2 evaluator handoff and session-007: the changed-value substring sweep was run
(no user-facing string values changed → correctly recorded as empty-input, not assumed); exactly one
spec (`spot-check-live-preview-fragment-update.spec.ts`) was dispatched alone with
`--project=spot-check-premium` and its own `--output` dir; wall-clock recorded (9.5s, 2/2);
edited/unedited disposition captured (**unedited** → feeds A9 = Confirmed). Evidence is complete, not
thin — I did **not** re-dispatch the spot-check (tree unchanged since; recorded evidence adequate per
the prompt's guidance), and audited it instead.

---

## Recommendation: APPROVE

The set-based mutation model and the theme-JS lifecycle contract are sound, and I verified the
four forward-looking load-bearing properties directly rather than trusting the handoffs:

- **hook fire-time lookup** (`win.sekInit?.(…)` at fire, not a cached reference) — confirmed in code
  and by the independent browser pass (a hook stubbed *after* init still fired);
- **temp-wrapper container semantics** (hooks receive a `DIV` wrapper, never `[data-sek-sections]`) —
  confirmed live (`isOuterContainer=false` on every fire);
- **all-destroys → all-inserts → all-inits batch ordering** — confirmed by the mixed-batch Vitest
  test and the live edit/insert/remove sequences;
- **tracked-id removal scoping** (`:scope >` + `CSS.escape`, `trackedIds − allSectionIds` only) —
  confirmed by the sweeps, the untracked-survival test, and the live pass.

These are exactly the semantics Phase 4's reference `app.js` implementation and Phase 5's theme-author
guide will be written against; nothing in the hook timing, container semantics, batch ordering, or
tracked-id scoping is wrong, so nothing incorrect gets baked into the reference implementation.

There are **no Critical or High findings** and no unscoped-removal or broken-preview surface that
would warrant BLOCK. The two Medium findings (M1: the out-of-scope editor-unmount crash lacks a
tracked follow-up task; M2: the id-keyed change reduced the "Refresh" control to a no-op with a stale
comment) are real but **forward-deferrable** — both concern the already-Outcome-B-degraded
global-wrapper path, neither touches the lifecycle contract Phase 4 codifies, and both were correctly
left unfixed under the no-fix discipline. They should be captured as a tracked follow-up (a single
"global-wrapper fragment-path + section-add crash" task) so they survive spec closure. lpl-3-2's
Outcome-B letter is not itself grounds for changes — the diagnostic succeeded — and the Review Trigger
does not fire.

Phase 3 is approved to proceed to Phase 4.

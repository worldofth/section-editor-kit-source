# Feature: Live Preview Lifecycle & Free-Tier Enablement

## Problem Statement

Live preview is currently a premium-only capability, and its DOM contract undermines the one promise a preview must keep: fidelity. Today the preview surface wraps every section in a plugin-emitted `<div data-section-id>` (string-concatenated around fragments in `PreviewController::renderFragments`, and emitted by the theme partial `sek-section.blade.php` on full-page renders), while a theme author's production markup may carry no such wrapper. The extra element breaks relational CSS (`.section1 + .section2 { margin-top: 50px }` no longer matches), so the preview can lie about spacing and layout. Separately, fragment swaps use `el.outerHTML = html`, which destroys any JavaScript behaviour a theme attached to section DOM — sliders, accordions, maps go dead the moment a user edits a field, and there is no hook by which theme JavaScript could re-initialise them.

This spec does three things as one coherent change. First, it enables live preview in the free tier (a two-line change — the PHP preview surface already ships ungated in the free plugin; only the compile-time `__FEATURE_LIVE_PREVIEW__` flag blocks the editor side). Second, it inverts the anchor contract: no wrapper divs anywhere; instead, render entry points thread a `$sekAttr` variable into section template includes and templates place `{!! $sekAttr !!}` on their top-level element(s), which renders ` data-section-id="…"` only in preview context and empty string on live pages — making preview DOM byte-faithful to live DOM. Third, it defines a public theme-JavaScript lifecycle contract — `window.sekInit(container)` and `window.sekDestroy(container)` plus bubbling `sek:init`/`sek:destroy` CustomEvents and a jQuery `post-load` compatibility rider — so interactive elements survive fragment swaps.

The redesign also fixes two latent defects discovered during research: the kitchen-sink template already double-emits `data-section-id` (violating the client's single-element-per-id assumption today), and resolved global-section children carry anchors that are absent from `allSectionIds`, so the current client's removal step can delete them on any fragment update in premium.

## Epistemic Humility

### What We Know (HIGH confidence)

- There are exactly four render entry points that must thread `$sekAttr`: `SectionRenderService::renderSection` (fragments), `SectionRenderService::renderSectionInstance` (REST `render-content`, must stay id-free), the Sage `sek-section.blade.php` include (covers full-page preview, popup, live pages, and the recursive global-section re-entry automatically), and the plugin-owned error-fragment markup. Verified against source in the render-threading research artefact.
- The free-tier gate is solely the compile-time `live-preview` flag in `build-profiles/free.yaml`. No PHP-side, license, or premium-plugin gating of preview exists anywhere; `preview.ts` is already built in free builds; there is no upsell UI to remove. One rider: `src/integrations/yoast/index.ts` ties its analysis debounce to the flag (free tightens 1000ms → 500ms on flip).
- The fragment system addresses top-level section instances only. `walkSectionArrays` stops at section arrays; nested child sections render inside their parent's fragment and never receive their own fragment entries. The lifecycle contract is therefore per-top-level-section.
- Init must fire after live insertion and teardown before removal while the node is still attached. This is unanimous across prior art (Turbo `turbo:load`, htmx `htmx:load`/`htmx:beforeCleanupElement`, Stimulus `connect()`/`disconnect()`, Elementor `element_ready`) and matches direct experience with `offsetWidth === 0` on detached nodes.
- Preview-context detection can hang off existing state: `SectionRenderer::$overrides` is set for exactly the full-page and popup preview renders and cleared in `finally` blocks. A static predicate (`SectionRenderer::isPreviewContext()`) over it is pure and Blade-readable.
- The change surface is concentrated: one core TS module (`src/preview/preview.ts`) and its Vitest suite, `PreviewController.php` and its PHPUnit suite, `SectionRenderService.php`, three Sage blade files plus the e2e fixture blades, and verification re-runs of the value-asserting e2e specs. Full inventory in the blast-radius research artefact.
- Event listeners survive node moves (`insertBefore`/`replaceWith` relocate nodes without re-serialisation), so the temporary-wrapper insert/unwrap sequence preserves everything theme init attaches.

### What We're Assuming (MEDIUM confidence)

- Single-root section templates are the norm; multi-root templates work by the author placing `{!! $sekAttr !!}` on each root (all carrying the same id), and the client treating a section as an element set.
- No live sites depend on `data-section-id` or the wrapper div being present in frontend markup. Removing them from live output is the fidelity repair, but it is a behaviour change for any consumer keyed on those attributes.
- Layout measurements taken inside the temporary block-level wrapper during `sekInit` are usable (wrapper width equals container content width for block-flow contexts). Flex/grid-container edge cases may misreport during that instant; sibling-adjacent CSS is momentarily not applied. No paint occurs during the wrapped state (the sequence is synchronous).
- Popup mode emitting anchors is harmless (it calls `setOverride`, so the predicate is true there; no reload script is injected into popups).
- Resolved global-section children need no anchors in preview — only the tracked `__global_wrapper__` instance itself. Threading `$sekAttr = ''` into the recursive re-entry makes the removal hazard structurally impossible.
- Themes that both listen for jQuery `post-load` and define `sekInit` can tolerate double-invocation via the documented idempotency-marker pattern (`data-sek-initialized`).
- The wrapper-div fallback for unmarked templates (detection finds no `data-section-id` in rendered output → wrap that fragment in the legacy `<div data-section-id>` and warn) is an acceptable degraded mode: preview keeps working, fidelity degrades only for the offending section, and the console warning names the template and the fix.

### What We Don't Know (Questions to resolve)

- Whether editing a `__global_wrapper__` reference currently produces a correct, usable fragment at all — the fragment path renders by `templatePath`, which a global wrapper does not straightforwardly have. This may be a pre-existing premium gap. Surfacing it is in scope for Phase 3; fixing it may warrant a human scope decision.
- Whether real-world theme init code measures anything the temporary wrapper distorts (equal-height calculations, flex-item sizing against the true parent).
- Whether the four value-asserting e2e fragment specs survive the fragment-shape change without edits (none assert the wrapper opening tag literally, so risk is moderate, not certain — they must be re-run regardless).

### How We'll Learn

- Phase 4's reference implementation road test (agent-browser against the Docker site) exercises a real interactive widget across all four mutation paths — update, insert, remove, reorder — and is the reality test for the temp-container, lifecycle-ordering, and measurement assumptions.
- Detection warnings surface unmarked templates immediately during any dev preview session.
- The Phase 3 client rewrite will exercise the global-wrapper fragment path directly and record what actually happens (three-outcome framing: works / degraded / broken).

### Assumption Validation Log

| ID | Assumption | Initial Status | Current Status | Validated When | Validation Method | Outcome |
|---|---|---|---|---|---|---|
| A1 | Single-root templates are the norm; multi-root works via marker-on-each-root and set-based client ops | Assumed (medium) | Confirmed | Phase 3 (lpl-3-1) + Phase 4 (lpl-4-1) | Vitest multi-root cases across all four mutation paths (lpl-3-1) + road test against the two-root kitchen-sink template (lpl-4-1) | In-repo multi-root section (kitchen-sink's two-root widget) exercised across insert/update/remove/reorder with both roots carrying the same id and moving as an ordered set; multi-root and single-root sections coexist in road test with identical lifecycle behavior |
| A2 | No live-site consumers of `data-section-id`/wrapper markup exist | Assumed (medium) | Refined | Phase 2 (lpl-2-1, lpl-2-2) | Repo-wide consumer grep (evaluator, categorised table); live-page byte-clean validation (lpl-2-2 evaluator) | In-repo: no live-page consumers of data-section-id/wrapper markup; out-of-repo consumers unknowable by design — release-note callout scheduled in Phase 5. Live-page byte-clean check (lpl-2-2): curl confirmed zero data-section-id occurrences on migrated templates' live output, confirming $sekAttr correctly resolves to empty string outside preview context. **Completion note (lpl-5-1):** the scheduled release-note callout shipped as the "Upgrade Note: Live Pages No Longer Emit Preview Markup" subsection of the theme-author guide (`site/web/app/plugins/section-editor-kit/docs/live-preview-theme-guide.md`), plus a corresponding paragraph in the new README "Live Preview" section. |
| A3 | Temp-wrapper layout measurements are usable during `sekInit` | Assumed (medium) | Confirmed | Phase 4 (lpl-4-1) | Road test with measuring widget (at-init readout vs settled getBoundingClientRect width) | At-init readout: 442. Settled getBoundingClientRect().width: 442. Parent content width: 442. All four measurements identical — zero drift between at-init (temp-wrapper-adjacent) and fully-laid-out state; block-flow measurements confirmed usable |
| A4 | Popup mode emitting anchors is harmless | Assumed (medium) | Confirmed | Phase 2 (lpl-2-1) | PHPUnit test_popup_renders_with_preview_marker, test_popup_emit_data_section_id_in_preview_context + isPreviewContext() truth table | Popup renders emit anchors with no reload script. All popup assertions pass; isPreviewContext() correctly true in popup mode. |
| A5 | Global children need no anchors; `$sekAttr=''` in recursion fixes the removal hazard | Assumed (medium) | Confirmed | Phase 2 (lpl-2-1) + Phase 3 (lpl-3-1) | PHPUnit `''`-recursion tests (lpl-2-1) + Vitest tracked-id removal scoping (lpl-3-1) | Resolved global children carry no anchors per lpl-2-1's `$sekAttr=''` threading contract; client removes only tracked ids per lpl-3-1's seeded-and-grown Set logic, making the removal hazard structurally impossible. Both late-added container-child anchors and nested anchors within section markup survive removal-heavy batches (lpl-3-1 test coverage). |
| A6 | Idempotency-marker pattern suffices for double-invocation (post-load + sekInit) | Assumed (medium) | Confirmed | Phase 4 (lpl-4-1) | Road test double-invocation leg (redundant sekInit call against already-initialised widget; marker prevents re-init) — jQuery post-load rider path validated via guard, not exercisable on this fixture | Direct double-invocation mechanism validated: `data-sek-initialized` marker unchanged after redundant `sekInit` call, one click → one slide advance (not two), confirming no duplicate listener. jQuery absent in this fixture's front-end render (post-load rider structurally inert) — an honest fixture fact. Marker-based idempotency proven sound; post-load rider sub-path method documented as inert-on-fixture rather than defective. **Human context (lpl-4-review Decision 1):** jQuery-absent is the expected normal case (this project uses plain JavaScript only, no jQuery); the `post-load` rider is feature-detected legacy compatibility only (Jetpack-style infinite scroll emits a jQuery `post-load` event), zero-cost when jQuery is absent, and its unexercised status on this fixture is expected — not a deficiency. **lpl-5-1 guide obligation (L1):** present the rider as a defensive path for jQuery-present legacy themes and state that the marker — not the rider firing — is what was empirically validated (do not over-claim live rider coverage). |
| A7 | Wrapper-div fallback is an acceptable degraded mode for unmarked templates | Assumed (medium) | Confirmed | Phase 2 (lpl-2-1) + Phase 4 (lpl-4-1) | PHPUnit detection/fallback/warning tests (lpl-2-1) + deliberate-unmark road-test leg (lpl-4-1) exercising both full-page warn-only and fragments wrap+warn channels | Full-page: console.warn names template and fix verbatim, section rendered unwrapped (no anchor, no wrapper) per spec.md FR5 warn-only contract. Fragment: fallback-wrapped output, same verbatim warning text, section keeps working. Restoration byte-identical. Both channels match shipped PreviewController.php contract exactly |
| A8 | Editing a global reference produces a usable fragment today | Assumed (low) | Refined | Phase 3 (lpl-3-2) | direct exercise on premium Docker site, three-outcome recording | Outcome B (degraded): `renderFragments` skips a `__global_wrapper__` instance entirely (`templatePath` is always empty, tripping the `empty($templatePath) → continue` guard), returning `{"fragments":[]}` with no error and no warning; the client takes no action for the missing id, so the wrapper's own preview content silently goes stale (recoverable via any full reload) while sibling edits and the rest of the preview surface keep working; no crash, no poisoning across 3 repeated cycles. |
| A9 | Value-asserting e2e fragment specs survive the shape change without edits | Assumed (medium) | Confirmed | Phase 2 (lpl-2-2) + Phase 3 (lpl-3-1) | Sequential Playwright re-runs: all four value-asserting fragment specs in lpl-2-2 (free kitchen-sink, premium kitchen-sink, mass-migration-admin, spot-check-live-preview); postMessage spot-check re-run in lpl-3-1 | All specs passed unedited across both phases. lpl-2-2 evaluated all four with lpl-2's server-side anchor-inversion contract (thread `$sekAttr` on template roots, remove wrapper divs, migration of section blades); lpl-3-1 re-confirmed spot-check with lpl-3's client-side lifecycle contract (set-based mutations, wrapper-container temp lifecycle, CustomEvents). No spec assertions required changes. |

**Status Lifecycle:**
- **Assumed (low/medium/high confidence)** -> Initial state
- **Confirmed** -> Evidence supports assumption
- **Challenged** -> Evidence questions assumption but not conclusive
- **Invalidated** -> Evidence contradicts assumption, requires plan change
- **Refined** -> Assumption partially true, needs qualification

**Update Frequency:**
- Review during contemplative pauses (every N tasks)
- Update when deviations occur that relate to assumptions
- Review during `/review-spec` invocations
- Final review at project completion

## Implementation Phases

| # | Phase | Description | Status | Depends | Plan |
|---|-------|-------------|--------|---------|------|
| 1 | Free-tier enablement | Flip `live-preview: true` in `build-profiles/free.yaml`, update the free-manifest assertion in `vite-plugins/feature-flags.test.ts`, document the Yoast debounce rider (general config work; lightweight evaluation — but run the full gate set since the flag un-tree-shakes editor code) | complete | - | project-plan.md |
| 2 | Server anchor contract | Thread `$sekAttr` at all four render points; add `SectionRenderer::isPreviewContext()`; remove wrapper emission from `renderFragments` and `sek-section.blade.php`; migrate all section templates (Sage partials, `kitchen-sink.blade.php` including its double-emission fix, e2e fixture blades) to `{!! $sekAttr !!}`; `$sekAttr=''` for global-child recursion and REST render-content; per-id detection with wrapper-div fallback + console warning; remove dead `renderEnvelope`/`include_envelope` code (refactor template — old approach removed; full-suite evaluation; the two render engines must emit identical root markup — cross-source parity checked at evaluator time) | complete | 1 | project-plan.md |
| 3 | Client rewrite + lifecycle | Rewrite `preview.ts` mutation paths as set-based operations keyed on tracked ids (update/insert/remove/reorder, scroll-to-first-element, removal scoped to tracked ids only); implement lifecycle sequencing (destroys → inserts → inits; temp-wrapper insert/init/unwrap via `replaceWith(...childNodes)`; destroy-side symmetric wrapper); `window.sekInit`/`window.sekDestroy` calls, `sek:init`/`sek:destroy` CustomEvents, jQuery `post-load` rider; preserve `sek-preview-error` contract; rewrite/extend the Vitest suite incl. multi-root and lifecycle-order cases; exercise and record the global-wrapper fragment path (A8) (general TypeScript; full-suite + browser evaluation) | complete | 2 | project-plan.md |
| 4 | Reference implementation + live validation | Reference `sekInit`/`sekDestroy` implementation in Sage `app.js` with an interactive element in a kitchen-sink template; agent-browser road test on the Docker site across all four mutation paths incl. a measuring widget (A3) and a deliberately unmarked template (A7); sequential re-run of the value-asserting e2e fragment specs (browser-gate is agent-browser per lesson `live-user-reproductions-belong-to-agent-browser-not-playwright`; any new Playwright regression spec is a separate downstream task) | complete | 3 | project-plan.md |
| 5 | Documentation | Theme-author guide (marker, container attribute, lifecycle contract, idempotency pattern, zero-integration story for Alpine/Stimulus, documented limitations); README updates; refresh preview diagrams (`live-update-cycle`, `initial-load-sequence`); spec closure (documentation template; lightweight evaluation) | complete | 4 | project-plan.md |

## Requirements

**FR1 — Free-tier enablement.** The free build profile enables `live-preview`. Per-post-type activation via `preview: true` in post-type config remains required — the flag makes the capability available, not on. The Yoast debounce change (1000ms → 500ms in free) is accepted and documented.

**FR2 — `$sekAttr` threading.** Every section-template render receives a `sekAttr` view variable: ` data-section-id="{id}"` (escaped) when rendering in preview context, `''` otherwise. Fragments populate it directly in `renderFragments` (the endpoint is inherently preview); the Blade partial gates on `SectionRenderer::isPreviewContext()`; REST `render-content` always passes `''`; resolved global-section children always receive `''`.

**FR3 — Template marker convention.** Section templates place `{!! $sekAttr !!}` on each top-level element. All templates in the Sage reference theme and the e2e fixture blades are migrated. `kitchen-sink.blade.php`'s hardcoded `data-section-id` is replaced by the marker (fixing the double emission). The `data-sek-sections` container attribute remains required, documented as "place it on an element your layout already has".

**FR4 — Wrapper removal.** `renderFragments` and `sek-section.blade.php` stop emitting wrapper divs. Live page output becomes byte-identical to raw template output. Plugin-owned error fragments keep the `sek-preview-error` class (a cross-layer contract consumed by the mass-migration dialog and e2e specs) and carry the anchor attribute directly on the error div.

**FR5 — Detection with fallback.** After rendering, the preview surface verifies each expected `data-section-id="{id}"` appears in the output (`str_contains`, no parsing). A fragment missing its anchor is wrapped in the legacy `<div data-section-id>` as a functional fallback, and a console warning in the preview iframe names the template and the fix (`{!! $sekAttr !!}` on the top-level element). Nothing is emitted on live pages. Full-page detection reports per-section warnings through the same console channel.

**FR6 — Set-based client mutations.** `preview.ts` treats a section as the ordered set of elements bearing its id. Update: capture position → destroy lifecycle → remove all → insert new set at position → init lifecycle. Insert and remove follow the same shape. Reorder moves element groups preserving intra-section order, without re-init. Scroll targets the group's first element. Removal only ever targets ids the client tracks (from `allSectionIds` and fragment keys) — unknown anchors are never removed.

**FR7 — Lifecycle contract.** On insertion, after the new DOM is live: call `window.sekInit(container)` if defined and dispatch `CustomEvent('sek:init', { detail: { container }, bubbles: true })` on the container. Before removal, while attached: `window.sekDestroy(container)` if defined and `sek:destroy` likewise. The container is a temporary wrapper (insert → `innerHTML` → init → `replaceWith(...childNodes)` unwrap; destroy-side mirrors by moving outgoing elements into a temp wrapper). Batch ordering: all destroys → all inserts → all inits. When jQuery is present, fire `jQuery(document.body).trigger('post-load')` after each batch. Both hooks are optional; absence is a silent no-op. Idempotency is the theme's obligation, documented with the marker-attribute pattern.

**FR8 — Scope and hygiene.** The lifecycle applies to top-level sections only (see Architecture Overview). Dead `renderEnvelope`/`include_envelope` code and its test references are removed.

## Architecture Overview

The design inverts anchor ownership: instead of the plugin decorating theme markup with wrapper elements, templates self-mark via a plugin-supplied variable that is inert outside preview. Fidelity is achieved by construction — the only byte difference between preview and live output is the attribute itself, exactly where the author placed it, plus the injected preview scripts. Two render engines produce section HTML (the fragment path through `SectionRenderService::renderSection` and the full-document path through the Blade partial); they must emit identical root markup and are migrated in the same phase, with parity verified at evaluator time (lesson `cross-source-schema-parity`).

**Recursive descent contract note.** This feature consumes section data but deliberately does not introduce a new recursive descent: it rides the existing preview granularity, in which `usePreview`/`walkSectionArrays` address top-level section instances only and nested children render inside their parent's fragment. The Blade partial's recursion (including the `__global_wrapper__` re-entry) is the render-side descent, and `$sekAttr` threading flows through it automatically. This is a named, intentional exception to mirroring `reconcileFields`' full descent: the fragment system's addressing stops above nested section instances by existing design, and the lifecycle contract inherits that boundary. If fragment granularity ever deepens, the lifecycle and anchor contracts must deepen with it (see Review Triggers).

Alternatives considered and rejected: server-side attribute injection by HTML parsing (`DOMDocument` round-tripping breaks byte-fidelity; a bespoke tokenizer is real machinery in the render hot path) — the explicit marker with a string-concat fallback wrapper achieves the goal without a parser; a persistent wrapper with `display: contents` (does not affect selector matching, breaks `scrollIntoView`, changes flex/grid item structure); MutationObserver auto-init as the contract (asynchronous, cannot provide attached-node teardown, needs double-init defence — noted in docs as the zero-integration path for Alpine/Stimulus themes instead); event-only or function-only lifecycle (ecosystems split between the idioms; bridging costs two lines).

Accepted limitations, documented rather than engineered around: interactive widget state resets on every fragment swap of its section; embedded iframes reload when a section is reordered (a future opt-in re-init flag is possible); top-level text nodes in multi-root templates cannot carry anchors; WordPress Interactivity-API blocks do not survive swaps (no public rehydration API); cleanup relies on garbage collection — element-attached listeners die with their elements, and `sekDestroy` exists for the vectors GC cannot reach (document/window listeners, timers, observers).

## Data Models

**`$sekAttr` (server → template contract).** String view variable, either `''` or ` data-section-id="{escaped-id}"` (leading space included so templates write `<section class="…"{!! $sekAttr !!}>`). Threaded explicitly through every include; never a global.

**Preview DOM contract (server → client).** A section is the ordered set of top-level elements carrying its `data-section-id` within the `[data-sek-sections]` container. Fragments payload shape is unchanged: `{ fragments: Record<sectionId, html> }`, where `html` is now raw template output (multi-root possible) rather than a wrapped single element. Fallback-wrapped fragments (FR5) degrade to the legacy single-wrapper shape for that section only. The `sek:update`/`sek:scroll`/`sek:status` postMessage contract is unchanged.

**Lifecycle contract (client → theme).** `window.sekInit(container: HTMLElement)` — container holds the section's new DOM as children; called synchronously after live insertion. `window.sekDestroy(container: HTMLElement)` — container holds the section's outgoing DOM; called while attached, before removal. CustomEvents `sek:init`/`sek:destroy` with `detail.container`, bubbling, dispatched on the container. jQuery `post-load` on `document.body` per batch when jQuery exists. Themes must treat init as at-least-once (idempotency marker pattern).

## Testing Strategy

Vitest: rewrite the `sek:update handling` and `section topology management` blocks of `preview.test.ts` to the set-based model; add multi-root-per-id cases, lifecycle invocation-order assertions (destroy-before-removal-attached, init-after-insertion-attached, batch ordering), tracked-id removal scoping (unknown anchors survive), fallback-fragment handling, and CustomEvent dispatch. `usePreview.test.ts` is payload-only and untouched.

PHPUnit: `$sekAttr` threading at all four points (populated/empty per context), `isPreviewContext()` truth table across full/popup/fragments/live, detection + fallback wrapper + warning emission, error-fragment shape, envelope-code removal, and the `TestablePreviewController` stub updated to mirror the new production shape rather than hardcoding the old wrapper.

E2E: sequential re-run of the value-asserting fragment specs (free and premium kitchen-sink, mass-migration-admin, spot-check-live-preview) per lessons `string-rename-breaks-value-asserting-e2e-specs` and `playwright-concurrent-dispatch-shared-docker-race`; fixture blades migrated in Phase 2 so specs exercise the new contract.

Browser (the decisive layer): agent-browser road test on the Docker site — edit/insert/remove/reorder against the reference interactive widget, verifying listeners survive, measurements are sane (A3), the deliberately unmarked template degrades with a visible console warning and working fallback (A7), and preview DOM matches live DOM for sibling-selector CSS. All validation gates green per `test-failures-never-out-of-scope`; no dev harness — WordPress Docker or Vitest only.

## Acceptance Criteria

- Free build renders the preview panel for a post type with `preview: true`, and the full gate set (type-check, lint, both test suites, both builds, config lint) is green.
- Live page output for every migrated template contains no `data-section-id`, no plugin wrapper divs, and is byte-identical to raw template output; preview output differs only by the anchor attributes and injected preview scripts.
- Every section template under the Sage views/blocks directory and every e2e fixture blade carries `{!! $sekAttr !!}` on each top-level element; the sibling-selector CSS case (`.a + .b` margin rule) renders identically in preview and live.
- All four client mutation paths work against multi-root and single-root sections in the road test; theme-attached listeners survive updates; `sekInit`/`sekDestroy`/events/`post-load` fire in the specified order; unknown anchors are never removed.
- An unmarked template yields a functioning fallback-wrapped preview plus a console warning naming the template.
- `renderEnvelope`/`include_envelope` and their test references are gone; `sek-preview-error` consumers are unbroken.
- Theme-author documentation exists and the preview diagrams reflect the new sequence.

## Review Triggers

- After Phase 2 (reality-test the anchor inversion before the client rewrite builds on it)
- A3 or A7 challenged in the Phase 4 road test → revisit init-container mechanics / fallback decision before Phase 5
- A8 resolves to "broken" → human scope decision on the global-wrapper fragment path
- Any future deepening of fragment granularity below top-level sections → the anchor and lifecycle contracts must be re-reviewed together
- When 3+ tasks deviate from plan
- User request

## Deferred Follow-ups (post-spec backlog)

Durable record per lesson `spec-trajectory-decisions-in-spec-durable-records` so these survive spec closure. Recorded at the Phase 3 review (lpl-3-review, human Decision 1 "fix all"). Neither is in scope for this spec, and both are confined to the already-degraded global-wrapper path; they are captured here so closure does not silently drop them.

- **`__global_wrapper__` section-add editor-unmount crash (out-of-scope, pre-existing).** Adding a *second* `__global_wrapper__` reference via the "Add a section" picker's Global Sections tab throws an uncaught `Section config not found for handle: __global_wrapper__` from `addSectionWithPatches`, which unmounts the entire React editor root (iframe count → 0, `.sek-editor__root` innerHTML → `""`). Root cause lives in **client-side section-add config resolution** — a different subsystem that never reaches `PreviewController::renderFragments` or any fragment POST — so it did not decide lpl-3-2's A8 outcome and was correctly left unfixed under that task's no-fix discipline. Evidence: `a8-global-wrapper-findings.md` §6; lpl-3-2 `deviations[3]`. This is a full-editor crash and warrants a tracked triage/fix task in a future spec or backlog, not deferral inside a diagnostic deliverable.
- **A8 global-wrapper fragment path returns `{"fragments":[]}` (accepted degradation this spec).** `renderFragments` skips a `__global_wrapper__` instance via the `empty($templatePath) → continue` guard, so its own preview goes stale until a full reload (Outcome B — see AVL A8). This spec accepted the degradation (the "broken" Review Trigger did not fire). A proper fix — rendering the wrapper by resolving its inner sections, or emitting a fallback warning — is a candidate future improvement, not a Phase 3/4/5 obligation.

## Closure Disposition

Durable record per lesson `spec-trajectory-decisions-in-spec-durable-records` of the three
spec-trajectory human decisions that shaped this spec's outcome, recorded here in the spec's own
record (not only in a task handoff or progress session) so they survive spec closure. Each entry
cross-references the handoff/session where the dialogue lives rather than duplicating it.

**1. The A8 Outcome-B acceptance.** `lpl-3-2` exercised the global-wrapper fragment path and
recorded **Outcome B (degraded)** — see AVL row A8 above for the observed behaviour. The
acceptance DECISION (not authorising a fix, letting the degradation stand as this spec's shipped
behaviour) was recorded at `tasks/lpl-3-review/handoffs/human-decision-result-1.md`, Decision 1:
*"A8 scope decision: not applicable — Outcome B, Review Trigger did not fire."* — i.e. the
spec's own Review Trigger ("A8 resolves to broken → human scope decision") only fires on Outcome
C, so Outcome B proceeded without requiring a Fix-now/Defer/Descope choice; the human's
concurrent "fix all" verdict on that same review's M1 finding is what routed the *editor-crash*
observation (a distinct, out-of-scope subsystem bug found alongside A8, not the A8 degradation
itself) into the Deferred Follow-ups entry above. The diagnostic EVIDENCE for both — the
`{"fragments":[]}` response shape, the request/response payloads, and the separately-discovered
crash — lives in `lpl-3-2`'s deliverable, `a8-global-wrapper-findings.md` (see its §6 for the
crash; see AVL row A8 and the Deferred Follow-ups entries above for the degradation's disposition
— not duplicated here).

**2. The Phase 4 review's Decision-1 arc → this task's L1/L2 guide obligations.** The Phase 4
review's own recommendation was a clean **APPROVE** (`reviews/phase-4-review.md`, "Recommendation:
APPROVE" — no Critical/High/Medium findings, all four road-test rows A1/A3/A6/A7 Confirmed with
reviewer concurrence, the A3/A7 Review Trigger did not fire). The human escalated to **REQUEST_
CHANGES — "fix all"** (`tasks/lpl-4-review/handoffs/human-decision-result-1.md`, Decision 1) on
the review's two Low findings — both documentation-only obligations, not defects in the shipped
reference implementation (the reviewer's own words: "not grounds for any change" / "adequate for
a reference"). Those two findings became the **L1** (post-load rider framing) and **L2**
(cleanup-registry generalisation) obligations recorded in `tasks/lpl-4-1/handoffs/generator-result-1.md`'s
"Phase 5 guide obligations" section, binding on this task. Both are now fulfilled: **L1** by the
theme-author guide's "The jQuery `post-load` Rider — Legacy Compatibility Only" section, and
**L2** by its "Cleaning Up: The Teardown Registry" section (see this task's Acceptance Reasoning
for the exact fulfilment mapping).

**3. The A6 human context — jQuery-absent is the expected norm.** Recorded verbatim at
`tasks/lpl-4-review/handoffs/human-decision-result-1.md`'s "Human context note": the project uses
plain JavaScript only, jQuery-absence is the normal case (not a gap), and the `post-load` rider
exists solely as feature-detected legacy compatibility for jQuery-present themes. This context
is folded into AVL row A6's Outcome cell above and into the theme-author guide's framing of the
rider (see Acceptance Reasoning); it is recorded here as the third trajectory decision because it
directly shaped how this task was required to write the guide's L1 subsection, not merely how a
single AVL cell reads.

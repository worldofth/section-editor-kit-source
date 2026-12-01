# Task Creation Result — wpi-4-2

## Task overview

`wpi-4-2` is Phase 4's second and final implementation task in the `wordpress-integrations` spec. It expands the `wpi-4-1` skeleton at `src/integrations/yoast/index.ts` into the full Yoast SEO content-analysis bridge, then validates the integration via a dual-path agent-browser test on the free docker site.

Three architectural anchors:

1. **Synchronous content modification callback** — `YoastSEO.app.registerModification('content', cb, 'WPComponentEditor', 10)` requires `cb` to be a synchronous function returning `string`. The callback reads a module-level `cachedHtml: string = ''` and returns `data + cachedHtml`. NO `await`, NO `async`, NO fetch inside the callback.

2. **Asynchronous debounced subscriber** — a separate subscriber listens for editor-data change events (via `MutationObserver` on `.cf-section-editor` by default, or a custom event if `EditorStateContext` already dispatches one). On each event, the subscriber resets a debounce timer; when the timer fires, it calls `wp.apiFetch` against `POST /wce/v1/render-content/{postId}` (consumed unchanged from `wpi-2-2`), updates `cachedHtml`, and calls `YoastSEO.app.refresh()` to trigger Yoast to re-analyse with the new content.

3. **Defensive boundary** — every external API call (`window.YoastSEO.app.*`, jQuery, `wp.apiFetch`) is try/catch-wrapped. The free build must not throw under any circumstance when Yoast is absent or shape-mismatched. The dual-path browser test (Path A Yoast active + Path B Yoast deactivated) verifies this directly.

The task depends solely on `wpi-4-1` (the integration scaffold: Vite entry, AssetLoader gate, skeleton module, wp-component-editor.php wiring, script_loader_tag filter). Transitively, the task consumes:

- `wpi-2-2`'s `POST /wce/v1/render-content/{postId}` REST route.
- `wpi-2-1`'s `SectionRenderService::render` indirectly (via the REST route).
- `wpi-1-1` and `wpi-1-2`'s Bedrock plugin installs (Yoast SEO must be active for Path A; CF7's presence is informational).

The task's `requires_human_review` flag is `true` in the index, signalling that the phase review (`wpi-4-review`) is mandatory after it lands. The spec's Review Triggers section names Phase 4 explicitly as a review boundary: "the Yoast integration's defensive posture and free-build-without-Yoast no-op path warrant explicit verification before further work."

Five lessons are prescribed: `module-store-subscribe-before-publish-effect-ordering` (weight 2; bootstrap ordering: registerPlugin + registerModification BEFORE subscriber attaches), `wp-apifetch-parse-false-rejects` (weight 2; if parse:false used, catch via `err instanceof Response`; mocks use `mockRejectedValueOnce(new Response(...))`), `acceptance-criteria` (weight 4; the dual-path browser test actually verifies Yoast analysis updates, not just page-loaded), `test-failures-never-out-of-scope` (weight 5; baseline failures fixed in scope, never deferred), `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4; agent-browser is the browser-gate; no Playwright spec authored).

## Template catalogue patterns referenced

### Generator: combining `templates/generator/react-component.md` + `templates/generator/architectural-decision-context.md` (static context)

The generator prompt uses `react-component.md` as the base despite the deliverable having no JSX or React components. The choice is deliberate: `react-component.md` carries the load-bearing disciplines for this task:

- The `wp-apifetch-parse-false-rejects` lesson reference and the associated `try/catch (err instanceof Response)` discipline (it inherits this from the project's React ecosystem of apiFetch consumers, but the discipline applies equally to non-component TS modules).
- The `module-store-subscribe-before-publish-effect-ordering` lesson reference and its framing.
- The type-check + lint + test before declaring done loop.
- The precedent for Vitest tests against module-level mocks with the `mock-referential-stability` discipline.
- The PortalContainerProvider requirement check (not relevant here, but the template's discipline of "read existing component conventions first" generalises to "read existing TS module conventions first").

The `general.md` template would carry less of the specific discipline. The `refactor.md` template is wrong-shaped (no old code is being replaced; the skeleton is being expanded).

The static-context file `generator/yoast-bridge-architecture.md` is authored using the `architectural-decision-context.md` shape from `composition-diagram.md`. The architectural decision overridden is the natural-instinct site for the async fetch: a naive implementation would fetch inside the registered `content` modification callback. The static context explicitly rejects this and prescribes the correct shape (sync callback reads module-level `cachedHtml`; separate debounced subscriber updates `cachedHtml` then calls `refresh()`).

The static context's anti-pattern list (six entries) is the evaluator's Phase 3 audit target. Each anti-pattern has a corresponding evaluator dimension.

The static-context file `generator/predecessor-output.md` carries:

- The runtime-read protocol for the wpi-4-1 handoff (the handle name and method name are recorded there).
- The REST route shape from `wpi-2-2`.
- The verified runtime state from Phases 1, 2, and 4-scaffold.

Adaptations beyond the base templates:

- **Lessons enumeration discipline embedded explicitly** — the task's `lessons` array is non-empty (five lessons). The prompt requires the Lessons Applied section to enumerate each by id verbatim with concrete grounding artefacts. The deprecated "No lessons were prescribed" phrasing is named as a fail-eligible audit gap.
- **Sync-callback discipline named as non-negotiable** — the prompt explicitly forbids `await`, `async`, `.then(...)` chains in the callback, and any fetch inside. The evaluator's dimension 3.1 audits each forbidden pattern.
- **Bootstrap order canonical** — the prompt names the five-step order (feature-detect → on(ready) → registerPlugin → registerModification → subscriber). The evaluator's dimension 3.2 audits the order.
- **Debounce window selection rule** — 500ms when `__FEATURE_LIVE_PREVIEW__` true, 1000ms otherwise. The selection mirrors `usePreview`'s window and matches the spec's Phase 4 requirements.
- **postId/values reader latitude explicit** — the prompt names three options (DOM hidden input + global write of values; global write of both; custom event) and asks the generator to choose and record. The choice is a budget-counted deviation candidate.
- **Build both free and premium before browser** — the prompt names both builds as required pre-browser-test. The premium build is in the validations array because the premium AssetLoader may need to handle the Yoast bundle (cross-build path correctness).
- **Working-directory placeholder** substituted with the literal `/data/projects/wp-component-editor/` across the prompt.

### Evaluator: adapting `templates/evaluator/prompt.md` (general evaluator)

The evaluator uses the general `evaluator/prompt.md`. The `php-evaluator.md` template would be wrong-shaped (no PHP source change). Adaptations:

- **Phase 1 strips `php-test` and `lint-config`** — neither in validations.
- **Phase 1 includes both `build:free` and `build:premium`** — both in validations (build:premium added during authoring-phase review).
- **Phase 2 dual-path scenario** — Path A (Yoast active) + Path B (Yoast deactivated). Path A verifies fetch + cachedHtml + refresh; Path B verifies zero JS errors + full functionality. Each path has specific evidence requirements (network panel inspection for Path A; console error inspection for Path B).
- **Phase 3 has TEN dimensions** — sync-callback discipline (CRITICAL gate), bootstrap order (HIGH gate), apiFetch rejection-shape, defensive-coding posture, debounce window selection, Vitest test coverage, predecessor reality, lessons enumeration, boundary-violation audit, Assumption A3 status. Each dimension is tied to a specific lesson or architectural anchor.
- **Anti-pattern audit** — the evaluator reads the architectural-decision-context's anti-pattern list and audits each against the live code. The six anti-patterns map to dimensions 3.1, 3.2, 3.3, 3.4 (verbatim).
- **A3 latency criterion sharpened during authoring-phase review** — dimension 3.10 now specifies a concrete ≤1000ms keystroke-to-visible-change latency budget on a ≥5-section page (was originally subjective "normal time on a realistic page"). The decision tree maps latency bands to A3 verdicts (Confirmed ≤1000ms / Refined 1000–2000ms / Refined-with-symptom or Pending >2000ms or no-≥5-section-page). The measurement mechanism (agent-browser timestamped snapshot + Yoast sidebar element poll) is named explicitly.
- **Working-directory placeholder** substituted with the literal `/data/projects/wp-component-editor/`.

### Documentation: adapting `templates/documentation/deviation.md`

The documentation prompt uses `deviation.md` (NOT `standard.md`) because the task has significant authoring latitude:

- Boundary mechanism choice (DOM observer vs custom event vs other).
- Post-ID and values reader mechanism (DOM hidden input vs global write vs custom event).
- apiFetch parse mode (true vs false).
- File split (Option A single-file vs Option B three-file).

Each choice is a budget-counted deviation candidate (pre-approved by the architectural-decision-context if it stays within the recommended options; not pre-approved otherwise).

Adaptations beyond `deviation.md`:

- **Assumption A3 update embedded** — the documentation prompt's section (4) directs the agent to update Assumption A3 in spec.md based on the evaluator's Path A evidence. The exact row revision is specified (current status, validated when, validation method, outcome).
- **Diagram update assessment** — the spec's Diagram Impact section names `architecture/overall-architecture.md` as affected by `wpi-4-2` (the Yoast integration's full runtime path is now wired). The documentation prompt directs the agent to assess and update if abstraction level supports it.
- **Phase boundary signalling** — after `wpi-4-2` passes, ALL Phase 4 implementation is complete; `wpi-4-review` is the next pending task. The session explicitly signals this.
- **Pre-baked commit message** — the documentation prompt includes a complete commit message body naming the chosen file split, the chosen boundary mechanism, and the A3 outcome.
- **Working-directory placeholder** substituted with the literal `/data/projects/wp-component-editor/`.

## Validations rationale

The task's `validations` array is `[type-check, lint, test, build:free, build:premium, browser]`.

- `type-check` — applies. The new TS module changes + tests must type-check.
- `lint` — applies. ESLint pass over changed/new `.ts` files.
- `test` (Vitest) — applies. The five test cases for the bridge module.
- `build:free` — applies. The bridge module must be tree-shake-safe and bundle correctly in the free build.
- `build:premium` — applies. Added during authoring-phase review by human approval, replacing the project-plan.md's narrower `[type-check, lint, test, build:free, browser]` declaration. Rationale: the spec's Acceptance Criteria section requires "With Yoast deactivated, the editor loads without JS errors and behaves identically to before this spec landed" — this applies on BOTH free and premium builds, not just free. A premium-specific defect (e.g., the premium AssetLoader's dequeue-and-rebind pattern not handling the Yoast handle) would not be caught by build:free alone. The phase review's Appendix A could also catch it, but a build:premium gate during evaluation is the earlier and cheaper signal.
- `browser` — applies. The dual-path agent-browser scenario is the spec's Phase 4 acceptance criterion's gate.

`php-test` and `lint-config` are NOT in scope (no PHP, no YAML changes).

## Prompt design choices

The generator prompt is optimised for six failure modes:

1. **Sync-callback violation (CRITICAL)** — the most common iter-1 misshape would be making the registered callback `async` and fetching inside. The architectural-decision-context's recommended-architecture diagram, anti-pattern list, and the prompt's explicit prohibition all converge on this. The evaluator's dimension 3.1 is a CRITICAL gate.

2. **Bootstrap order inversion (HIGH)** — attaching the subscriber before registerModification completes would trigger the first fetch + refresh against an unregistered modification. The prompt's bootstrap-order section and the `module-store-subscribe-before-publish-effect-ordering` lesson reference cover this. Evaluator dimension 3.2 audits.

3. **apiFetch rejection-shape mismatch (HIGH)** — if parse:false is used, a `mockResolvedValueOnce({status: 500, ...})` mock in tests passes while production crashes. The prompt's rejection-shape section and the `wp-apifetch-parse-false-rejects` lesson cover this. Evaluator dimension 3.3 audits.

4. **Defensive-coding gap (HIGH/CRITICAL)** — an unwrapped external API call would throw into the editor host when Yoast is absent (Path B failure mode). The prompt's defensive-coding section is explicit; evaluator dimension 3.4 audits each external call.

5. **Wrong tool choice (Playwright instead of agent-browser)** — per `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4), the validation surface is the live free docker site. Playwright would burn three iterations on fixture mechanics. The prompt's Boundaries section forbids Playwright; the evaluator's boundary-violation audit (dimension 3.9) checks `tests/e2e/` for new specs.

6. **Lessons enumeration drift** — the task has five prescribed lessons. Opening Lessons Applied with "No lessons were prescribed" or paraphrasing lesson ids is a Medium audit gap. The prompt's Output Format section and the evaluator's dimension 3.8 enforce verbatim enumeration with grounding artefacts.

Static context files placed in the task folder:

- `generator/yoast-bridge-architecture.md` — the architectural-decision-context override. Recommended architecture (sync callback + async subscriber + module-level cache); bootstrap order; where the new code lives; what does NOT change; anti-pattern list.
- `generator/predecessor-output.md` — runtime-read protocol for wpi-4-1's handoff; REST route shape from wpi-2-2; verified runtime state from Phases 1, 2, and 4-scaffold.

No evaluator-side static context files. The evaluator reads the architectural-decision-context directly (via the generator's static context references) and the live code.

## Concerns and risks

The principal risk is **sync-callback violation**. The architectural pull toward "make the callback async and fetch inside" is strong — it's the natural shape for any TS programmer accustomed to async fetch patterns. The architectural-decision-context document is the load-bearing pre-emption; without it, the generator is likely to make this mistake on iter-1. The mitigation: the static context's recommended-architecture diagram is explicit; the anti-pattern list names the violation directly; the prompt's section (3) explicitly prohibits await/async/then-chain/fetch; the evaluator's dimension 3.1 is a CRITICAL gate.

A secondary risk is **postId/values reader mechanism choice**. The prompt names three options but defaults to none — the generator chooses. Each option has tradeoffs: DOM hidden input is reliable but only works on the post-edit screen; global write requires a small React-tree change but is the cleanest read; custom event is heaviest. A generator who picks a non-obvious option without recording the rationale creates an audit gap. The mitigation: the prompt requires the choice be recorded in the handoff's Deviations section with `pre_approved: false` (since the architectural-decision-context didn't pre-approve a specific choice) and `budget_counted: <true|false>` per the spec's deviation budget.

A tertiary risk is **debounce window magic numbers without inline comments**. 500ms and 1000ms are pinned to `__FEATURE_LIVE_PREVIEW__` state. A reader six months later would benefit from a one-line comment naming the rationale (e.g., `// matches usePreview's 500ms when live preview enabled; 1000ms otherwise to keep Yoast-only fetch cheap`). The mitigation: the prompt's section (4)'s debounce-window paragraph names the rationale; the generator can copy it as a comment. The evaluator's dimension 3.5 audits the values but does not require the comment; a magic-number Low finding is acceptable.

A quaternary risk is **`__FEATURE_LIVE_PREVIEW__` read pattern**. The constant is injected by Vite at build time (was at `vite.config.ts:63` at task-creation time). At Vitest runtime, it needs to be stubbed via `vi.stubGlobal('__FEATURE_LIVE_PREVIEW__', <bool>)`. A generator who reads it without the stub will see `ReferenceError: __FEATURE_LIVE_PREVIEW__ is not defined` in tests. A separate failure mode: if the constant has been renamed or removed since task creation, the generator's reference fails type-check (the `vite-plugins/feature-flags.d.ts` ambient declaration is the type-check-side half of the two-place feature-flag discipline per `react-component.md`). The mitigation: the prompt's debounce-window-selection paragraph (added during authoring-phase review) requires runtime verification of the constant's presence in `vite.config.ts`'s `define` block AND a paired entry in `vite-plugins/feature-flags.d.ts`. If absent or renamed, the generator surfaces a deviation and picks one of three fallbacks (inline the constant in the ambient declaration file, read a runtime source, or hardcode 1000ms with a deviation comment). The evaluator's dimension 3.6 audits the test mock setup; dimension 3.5 audits the debounce-window selection logic including the inline-rationale-comment magic-number discipline.

A quinary risk is **wpi-4-1 handle-name drift**. The wpi-4-1 generator chose a handle name (suggested `wce-yoast-integration`; may have differed). The wpi-4-2 generator's code does NOT reference the handle directly (the bridge module is the enqueued payload; it does not know its own handle). But if the wpi-4-1 generator chose a non-standard name, the `script_loader_tag` filter in wp-component-editor.php may not match — and the bundle loads as a classic script with parse-time failures. The mitigation: the runtime-read of wpi-4-1's handoff confirms the handle; the evaluator's dimension 3.7 audits the wpi-4-1-to-wpi-4-2 contract; Path A's network panel inspection surfaces any drift (the request URL would not match the manifest if the handle is wrong).

A senary risk is **Assumption A3 invalidation**. If Path A's browser test reveals that Yoast's analysis sluggishly updates against large rendered HTML, A3 is invalidated. The fallback options are: (a) extend the debounce window further (reduces analysis frequency); (b) truncate the cachedHtml to the first N kilobytes (reduces Yoast's parse load); (c) accept the sluggish behaviour and document it. Each fallback is a deviation candidate. The mitigation: the prompt's Assumption A3 section directs observation during Path A; the documentation step updates A3 with the outcome.

Risk overall is moderate-to-high — Phase 4 is the spec's highest-deviation-risk phase per the project plan ("Phase 4's Yoast integration touches an external API with documented breaking-change history"). The deviation budget is 3-4 across the 15 tasks (current count is 2 from Phases 2-1 and 2-2). This task may consume 1-3 of the remaining budget on architectural choices. The phase review (`wpi-4-review`) does the architectural sanity-check at the boundary and is the spec's named review trigger.

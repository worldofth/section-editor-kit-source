# Playwright spec multi-layer assertion shape

**What we learned**: Save-path Playwright specs (and any spec asserting that a UI action produces a downstream side effect) must layer their assertions across the full propagation chain — typically UI-redirect-and-notice (Layer 1), on-disk artefact (Layer 2), and optional REST/DB readback (Layer 3). A UI-only assertion fails fast on render bugs but silently passes when the save handler accepts the form, redirects to the success notice, and then drops the data on the floor downstream (filesystem permissions, env-var propagation gaps, transformer regressions). Each layer catches a distinct failure mode the prior layer cannot see; together they form a regression net that production save bugs cannot slip through.

**Origin story**: automated-e2e-tests Phase 6 (e2e-6-1). The four save-path spot-check specs (free + premium section YAML save, free + premium post-type YAML save) each implemented the three-layer shape: Layer 1 fills the form and verifies the success notice; Layer 2 reads the YAML the save wrote to disk via `fs.readFileSync` + `toContain` / `toMatch` against structural markers (handle, label, category, fields:); Layer 3 (premium-only) makes a REST `GET` against the post-type endpoint to confirm the post type is queryable. The shape was load-bearing in iter-2 → iter-3: the UI-and-notice path remained green throughout the env-var propagation gap because the save handler returned successfully; only the Layer-2 on-disk read caught the missing YAML. Without Layer 2, the entire e2e-3-3 carry-forward S7 propagation failure would have been invisible to the spec suite.

**When it applies**:
- Save-path specs (form fill + submit + verify side effect).
- Round-trip specs (load → edit → save → reload → diff against original).
- Specs whose stated guarantee is a side effect outside the rendered HTML — filesystem writes, DB inserts, REST-meta updates, message-queue publishes, postMessage emissions to other windows.
- Multi-environment specs where an environmental gap (Docker volume mount, FPM pool env, plugin activation) might shift the failure layer between runs.

**Counter-examples**:
- Pure-render specs ("does this component appear?") — Layer 1 is the entire contract; layering would be theatre.
- Specs whose only side effect is browser-local state (localStorage, sessionStorage, in-memory React state) — Layer 1 plus a follow-up `page.evaluate()` read covers the contract.
- Specs whose Layer 2 read would itself be expensive enough to dominate wall-clock budget (rare; prefer to layer anyway and tune fixture topology if budget pressure is real).

**Layer-2 shape discrimination — wrapper vs flat readback.**

When the Layer-2 on-disk artefact is JSON that the production code emits in *more than one shape*, the readback must discriminate which shape was emitted before keying into the parsed value. A Layer-2 read that types the parsed JSON as one fixed shape (e.g., always-flat, always-wrapper) passes for whichever shape the current fixture produces and silently fails for a future fixture that produces the other shape. The failure mode is confusing: assertions like `expect(parsed[FIELD_HANDLE]).toBeDefined()` either crash on `undefined` lookups (when the shape is wrapper but the read assumed flat — `parsed.values[FIELD_HANDLE]` is correct, not `parsed[FIELD_HANDLE]`) or false-positive-absence (when the test asserts a key is missing and the parse misses the whole subtree).

Worked example: `inactive-fields-and-migrations` ifm-2-1 spec reads `wce_data` hidden input. `HiddenInput.tsx` (lines 162–164) writes the FLAT shape `{ <fieldHandle>: [...] }` when top-level `lostValues` is empty (the common case) and the WRAPPER shape `{ values: { <fieldHandle>: [...] }, lostValues: {...} }` when top-level `lostValues` is non-empty. The Layer-2 readback must discriminate before reading `wceData[FIELD_HANDLE]` so it works for both fixture shapes.

The discrimination predicate (use this exact shape; it mirrors `HiddenInput.tsx`'s dev-mode parse on lines 178–198):

```ts
const parsed: unknown = JSON.parse(rawValue ?? '{}');
let wceData: <ExpectedFieldShape>;
if (parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed)) {
  const parsedObj = parsed as Record<string, unknown>;
  const topLevelKeys = Object.keys(parsedObj);
  const isWrapperShape =
    topLevelKeys.length === 2 &&
    topLevelKeys.includes('values') &&
    topLevelKeys.includes('lostValues') &&
    parsedObj.values !== null && typeof parsedObj.values === 'object' && !Array.isArray(parsedObj.values) &&
    parsedObj.lostValues !== null && typeof parsedObj.lostValues === 'object' && !Array.isArray(parsedObj.lostValues);
  wceData = (isWrapperShape ? parsedObj.values : parsedObj) as <ExpectedFieldShape>;
} else {
  wceData = {} as <ExpectedFieldShape>;
}
```

The predicate must be byte-identical to the production discriminator (count keys, check key names, check value typeof + not-null + not-Array). A loose predicate (`'values' in parsed`) will misclassify shapes that coincidentally have a `values` key for unrelated reasons. The key-count check is the firewall.

The rule: any Layer-2 readback against a JSON artefact whose producer has a discriminator must apply the same discriminator on the consumer side. Don't replicate the discrimination logic ad-hoc — extract a `parseHiddenInputWrapper(raw)` helper (or copy the predicate verbatim with a comment crosslinking to the producer's lines) so the read shape matches the write shape mechanically. When the producer's discrimination changes, both sides must be updated; the crosslinked comment makes the dependency visible.

**Contract-shift refresh sub-clause.**

When a predecessor task scaffolds the UI surface against an interim contract (e.g., a `preview_only: true` envelope returned during a scope-boundary phase) and a successor task changes the contract (e.g., to `applied: true` once the write strategy lands), the spec's Layer 1 assertion MUST be refreshed in lockstep with the contract change — not relied on to "still pass" because of a conditional fall-through. A pass-by-fallthrough is not a passing layer.

Diagnostic shape: a Layer 1 assertion targets a UI element (`.wce-mass-migration__preview-only-banner`) that the new server contract never triggers; the assertion is guarded by a conditional (`if (applyCount > 0) await expect(banner).toBeVisible()`); under the current fixture topology the conditional is false (no pending changes), so the assertion is skipped via the else branch and the test reports green. The Layer 1 layer is dead-on-arrival; only the Layer 2 REST assertion is exercised, and if Layer 2 accepts a wide status range (200/400/404 — all "not 500"), the spec is silent against the actual contract.

Worked example: inactive-fields-and-migrations Phase 6 (ifm-6-2 → ifm-6-3 contract shift). ifm-6-2's Playwright Test 4 was authored against the `preview_only: true` envelope from ifm-6-1's scope-boundary scaffold; ifm-6-3 replaced the envelope with `applied: true`; Test 4's `.wce-mass-migration__preview-only-banner` assertion remained structurally present but pointed at a dead UI surface (the React island's branch had been removed during the ifm-6-review M1 cleanup, and even before that the banner could not render against the new server response). Phase 6 review M2 surfaced the gap; the review-fix replaced the banner assertion with one targeting `.wce-mass-migration__applied` against the post-ifm-6-3 contract.

Discipline:

- When a successor task changes the producer's response shape, the successor's task-creation prompt MUST include an explicit cleanup-obligation pointer for the predecessor's Layer 1 assertions. The pointer names the spec file + the specific assertion lines + the new contract's intended UI surface. See `predecessor-scaffolding-cleanup-at-contract-shift` (companion lesson) for the broader cleanup pattern.
- When authoring a Layer 1 assertion that depends on a conditional fixture path (e.g., `if (applyCount > 0) ...`), prefer Layer 2 contract assertions that exercise unconditionally — a 200 response MUST include the contract-named keys with the contract-named values (`applied === true`, `failures: []`), not just "any 2xx/4xx response is fine". The conditional-fixture-path Layer 1 assertion is acceptable as a UI-surface check, but the Layer 2 unconditional contract check is what catches the dead-on-arrival shape.
- When refactoring a producer's response shape, search the codebase for the producer's response-shape constants (`preview_only`, `applied`) and refresh every Layer 1 assertion that targets the changed surface — same discipline as the cross-source-schema-parity grep-at-evaluator-time pattern, but oriented at the spec layer rather than the spec/test/schema parity layer.

**Validation**: Four concurrent applications across automated-e2e-tests Phase 6 (free + premium × section + post-type) plus the live-preview spec (Phase 6 review-fix M1) which extends the shape to a postMessage-contract Layer 2 alongside the DOM-render Layer 1. Codified in the new template `templates/generator/playwright-spec-multi-layer.md` (Phase 6 review-fix T1) and referenced from the existing `templates/generator/playwright-spec.md`. Future Phase 7 kitchen-sink scenario work should re-validate the shape at scale across dozens of fields. Wrapper-vs-flat shape-discrimination rule codified in inactive-fields-and-migrations Phase 2 review (ifm-2-review M1): the spec passed today's flat-shape fixture but did not discriminate and would silently misread a future combined-top-level-and-per-section fixture; the discriminator was added inline in the same fix. Contract-shift refresh sub-clause codified in inactive-fields-and-migrations Phase 6 review (ifm-6-review M2): Test 4's banner assertion was dead under the post-ifm-6-3 contract; the review-fix replaced the assertion with one targeting the live UI surface, paired with an unconditional Layer 2 contract assertion.

**Phase 7 reinforcement (queue for compact-lessons weight bump 4 → 5)**: ifm-7-1's Test 4 was refreshed in lockstep with the four-action row contract shift (the predecessor's single-Apply UI surface was replaced; the Layer 1 banner assertion was retargeted to `.wce-mass-migration__applied` with an unconditional Layer 2 preview re-GET asserting the test post is absent from `pending_changes`). Tests 5–7 ship with the same unconditional shape from authoring. Test 6's Layer 2b `wp post meta get` assertion against `sections[0].values.title` surfaced the section-scope routing bug in `handleMigrationsApply` (the regression-net's Layer 2 working as designed — see `regression-net-layer-2-surfaces-real-production-bugs`). The lesson has now demonstrated load-bearing value across three consecutive phases (5, 6, 7) — Phase 7 review (ifm-7-review) recommended promotion from weight 4 (core) to weight 5 (fundamental). Defer the actual `weight` field edit to the next compact-lessons cycle per the established lessons-system discipline (this note records the recommendation; the bump runs at compact-lessons time).

**Phase 7.7 reinforcement (clean re-application)**: ifm-7.7-1's Test 10 (content-type scope Playwright spec for the `ScopeHandleSelect` refactor) applied the multi-layer shape cleanly: Layer 1 (UI dropdown click against the content-type scope kind) + Layer 2 (REST readback against `/wce/v1/usage/content-types-ranked`). The test passed first iteration with 31/31 in `spot-check-premium` (39.4s / 120s budget, ~3× headroom). No fixture-burn iterations. Confirmed in ifm-7.7-review (L-rec-5) as a clean re-affirmation — the discipline is now well-internalised across Playwright spec authoring in this project. Continues to support the weight bump 4 → 5 recommendation at the next compact-lessons cycle.

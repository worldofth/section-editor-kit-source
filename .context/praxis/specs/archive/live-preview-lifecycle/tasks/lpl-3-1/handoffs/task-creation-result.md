# Task Creation Result — lpl-3-1

## Task overview

lpl-3-1 is Phase 3's implementation centrepiece in the live-preview-lifecycle spec: it rewrites
`src/preview/preview.ts` from the one-element-per-id `outerHTML`-swap model to set-based mutations
(a section is the ordered set of container direct children bearing its id), scopes removal to
tracked ids only (closing the global-section-children removal hazard structurally), and ships the
spec's public theme-JS lifecycle contract — `window.sekInit`/`window.sekDestroy`, bubbling
`sek:init`/`sek:destroy` CustomEvents with temp-wrapper containers, all-destroys → all-inserts →
all-inits batch ordering, and the jQuery `post-load` rider. It also turns on FR5's fragments-path
warning channel (the `warnings` payload key lpl-2-1 shipped and the old client ignored) and
rewrites the affected Vitest blocks plus the mass-migration dialog's popup fixtures. Phase 4's
reference implementation and road test are written against this task's handoff, which is why the
output format demands the shipped lifecycle semantics as a titled subsection.

## Template catalogue patterns referenced

The backbone is `generator/refactor.md`, adapted: the load-bearing discipline is that the
outerHTML-swap model, the `firstElementChild` single-element parse, and the untracked removal
sweep are removed in the same diff that lands the set-based model — enforced by three must-be-zero
sweeps in the acceptance gate. `react-component.md` was considered and rejected (upholding the
plan's explicit rejection): `preview.ts` has no JSX, no hooks, no apiFetch, and no component
tests — the react template's patterns would be carried noise. The five prescribed lessons are
layered as first-class sections rather than copied bodies: `handoff-runtime-read` becomes Step 0
(a mandatory pre-source read of both Phase 2 generator-results with Glob-for-latest-iteration),
`section-callsites-must-mirror-reconciliations-recursive-descent` becomes the granularity boundary
(tracked ids are top-level only; no MutationObserver; no deeper addressing),
`refactors-replace` shapes the removal sweeps, and the two e2e lessons shape the evaluator's
one-spec sequential dispatch plus run-never-assume substring sweep.

## Validations rationale

The array is `[type-check, lint, test, build:free, build:premium, php-test, browser]`, unchanged
from the tasks index and all confirmed present in `.context/praxis/config/commands.json`. The TS
gates and full Vitest suite are the primary net (the diff is pure TypeScript + tests). Both
builds run because the browser phase executes compiled chunks — and the evaluator's
bundle-freshness gate deliberately targets `dist/assets/preview-*.js` in BOTH plugin dists, since
`preview.ts` is its own Rollup entry and a `main-*`-only check would false-pass (island-chunk
discriminator). `php-test` runs with the Docker preflight even though zero PHP changes are
expected — a red `make test` proves surface leakage and is never skip-eligible. `browser` carries
two evidence layers: an agent-browser scenario that instruments `sekInit`/`sekDestroy`/events from
the iframe realm and exercises update/insert/remove/reorder against a DISCOVERED section-bearing
page (no hardcoded post ids — posts 222/224 do not exist; container names resolved via
`make ps`), and the Playwright-Dispatch Variant scoped to a single sequential re-run of
`spot-check-live-preview-fragment-update.spec.ts` (the postMessage-contract spec — the only one
the client rewrite can affect; the kitchen-sink/mass-migration specs assert fragment payloads via
direct POST and were re-proven against this server tree in lpl-2-2). The re-run is A9's closing
evidence.

## Prompt design choices

The prompt is optimised for three things. First, contract fidelity to what Phase 2 actually
shipped: the Predecessor Output section quotes the fragments payload `{ fragments, warnings? }`,
the fallback wrapper's `htmlspecialchars` byte shape, and the popup/error shapes from the lpl-2-1
handoff — and Step 0 forces a runtime re-read of those handoffs so the handoffs, not this brief,
are authoritative. One phase-2-review carry-forward was verified already resolved at
task-creation time: the L1 `include_envelope` comment no longer exists — the tree-wide sweep
returns zero hits — so the prompt pins keep-it-zero rather than repeating a stale reword
obligation. Second, pre-pinned design decisions where the plan left latitude that would burn
iterations: tracked-id semantics (seed from container direct children at init — covering the
delete-as-first-action case — grown from every message's ids), `:scope >` direct-child element
addressing (making nested hand-written anchors structurally unreachable independent of the
tracked-id defence), and element-only set membership with the top-level-text-node limitation
recorded as a disposition. All three maker-approved at task creation (2026-07-16). Third, handoff
quality as the Phase 4/5 contract: the output format requires a titled lifecycle-semantics
subsection (signatures, container meaning, batch order, seeding rule, both-shapes disposition,
post-load rule) because lpl-4-1's reference implementation and lpl-5-1's theme guide are written
against it. The evaluator mirrors the generator's contracts as first-class checks (re-run sweeps,
tracked-id code-read, lifecycle code-read, fixture stub-mirroring, attachment-state test-quality
check) and carries the phase-2 review's two systemic corrections (fixture discovery by property,
container-name resolution). The documentation prompt uses the deviation variant with MECHANICAL
per-row AVL rules: A5 → Confirmed (completing lpl-2-1's recorded half), A9 → Confirmed only on an
unedited passing re-run (Refined if edited), A1 → explicitly Pending with a Phase-3-half note
(the row's method spans the Phase 4 road test), all others → explicit no-evidence dispositions,
with A8 named as lpl-3-2's row to prevent pre-emption.

## Concerns and risks

Three worth naming. First, the reorder path's position mechanics interact with multi-root sets in
ways jsdom tests can approximate but the browser must confirm — the agent-browser reorder check
exists, but no in-repo template is multi-root yet, so multi-root reorder reality arrives only
with Phase 4's road test (A1 stays Pending by design). Second, the browser lifecycle
instrumentation defines `sekInit` inside the iframe realm before the client checks for it — if
the generator implements hook lookup against a cached reference captured at init time rather than
`window.sekInit?.()` at fire time, the instrumentation (and any late-defining theme) breaks; the
evaluator's code-read names the at-fire-time lookup explicitly. Third, the tracked-id DOM-seeding
rule assumes post-Phase-2 preview DOM carries anchors only on top-level roots — true for the
migrated in-repo templates, but a future theme hand-writing a nested `data-section-id` would enter
the seed if it sat as a container direct child; the `:scope` addressing bounds the blast radius
and the Vitest untracked-anchor cases pin the intended behaviour for the nested placement.

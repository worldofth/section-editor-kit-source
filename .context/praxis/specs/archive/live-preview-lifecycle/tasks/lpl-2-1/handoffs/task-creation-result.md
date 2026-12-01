# Task Creation Result — lpl-2-1

## Task overview

lpl-2-1 is the first of Phase 2's two implementation tasks in the live-preview-lifecycle spec: it
inverts the anchor contract in both render engines on the server side. The plugin stops decorating
theme markup with wrapper `<div data-section-id>` elements; instead every section-template render
receives a `$sekAttr` view variable — ` data-section-id="{id}"` in preview context via a new
`SectionRenderer::isPreviewContext()` predicate, `''` on live pages, REST render-content, and
resolved global-section children — threaded explicitly at the four entry points the research
mapped. A detection-with-fallback mechanism (per-id `str_contains`, legacy wrapper on miss,
warnings naming the template and the fix) keeps the preview functional through the deliberate
intermediate state in which no template is yet migrated (that migration is lpl-2-2's frozen
inventory). The dead `renderEnvelope`/`include_envelope` code is removed with its tests, and the
PHPUnit suite is updated including the `TestablePreviewController` stub, which must mirror the new
production shape rather than pinning the old wrapper. The task exists so the Phase 2 review can
reality-test the anchor inversion before Phase 3's client rewrite builds on the exact fragment
shapes this task ships.

## Template catalogue patterns referenced

The backbone is `generator/refactor.md`, adapted: the load-bearing discipline is that the wrapper
emission and envelope code are removed in the same diff that adds the new path, never kept
alongside. The prompt then layers the three prescribed lessons as first-class sections rather than
copied lesson bodies — `cross-source-schema-parity` becomes the byte-identical attr-construction
rule (`esc_attr` in both engines, leading space, no Blade-interpolation drift),
`section-callsites-must-mirror-reconciliations-recursive-descent` becomes the detection helper's
contract (mirror `walkSectionArrays`' stop-at-section-array granularity; hardcoded-path sweeps
must return zero), and `refactors-replace` shapes the removal sweeps in the acceptance gate. No
second template was combined in: the surface is PHP + one Blade partial with no React, no shell,
no YAML authoring, so the refactor variant covers the whole shape.

## Validations rationale

The array is `[php-test, type-check, lint, test, build:free, build:premium, browser]`, all
confirmed present in `.context/praxis/config/commands.json` (`make test`, `npm run type-check`,
`npm run lint`, `npm run test --`, `npm run build:free`, `npm run build:premium`, agent-browser
for browser). `php-test` is the primary gate — the diff is PHP/Blade plus PHPUnit. The full TS
gate set runs even though zero TypeScript changes are expected, precisely because a Vitest or
build failure would prove the diff leaked outside its surface (`test-failures-never-out-of-scope`
applies regardless of blame). `browser` carries the intermediate-state reality check on the
premium site: preview functional via fallback wrappers, warnings naming each unmarked template,
live page byte-clean. `lint-config` is omitted under the adjacency rule the phase applies
consistently: none of this task's touched directories (plugin `includes/`, theme `partials/`,
plugin `tests/`) contains config YAML, so the gate adds no signal — lpl-2-2, whose targets live
beside the section-config YAMLs in `views/blocks/`, keeps it. The four value-asserting
Playwright specs are deliberately NOT dispatched here; they belong to lpl-2-2, which changes the
markup the fragment payloads carry.

## Prompt design choices

The prompt is optimised for three things. First, current-state accuracy: every line reference was
re-verified at HEAD at task-creation time, and two plan drifts are corrected inline — the
override-clearing method is `clearOverride` (singular, `SectionRenderer.php:18`), not the plan's
`clearOverrides`, and the fragments error divs already carry `data-section-id` directly (FR4's
required end state), so the prompt frames them as kept, not added. Second, pre-pinned design
decisions where the plan left latitude that would otherwise burn generator iterations (lesson
`pre-pinned-server-side-resolution`): the fragments warning channel is a new optional top-level
`warnings` array in the JSON payload, because a script tag inside fragment HTML would never
execute through the client's innerHTML/outerHTML insertion — full-page warnings use the
`injectPreviewScripts` script-injection idiom and are live immediately, while the payload key is
inert until Phase 3's client consumes it; and full-page detection excludes
`handle === '__global_wrapper__'` instances, which render via the premium resolution action with
no template of their own and whose children deliberately carry `''` — an unexceptioned scan would
false-warn on every page using globals. Both decisions were maker-approved at task creation
(2026-07-16). Third, handoff quality as a Phase 3 contract: the output-format section requires the
generator to state the fragments payload shape and attr contract explicitly, because lpl-3-1's
prompt directs a runtime read of this task's generator-result as its fragment-shape ground truth
(`handoff-runtime-read`). Context arrays are empty by design — the prompt carries an annotated
runtime-read list (the two research artefacts at their stable paths, the seven code/test files,
`walkSectionArrays` read-only, the spec's FR and Data Models sections), per the
self-contained-prompt convention. The evaluator prompt mirrors the generator's contracts as
first-class checks (double-run removal sweeps, attr-parity grep, descent-shape read, stub-
mirroring check), carries the two lpl-1-1 evaluator corrections (target `post_type=page`, verify
the iframe via network-log + `contentDocument`, never `src`), and adds the A2 in-repo consumer
grep whose categorised table the documentation step reads for the AVL disposition. The
documentation prompt uses the deviation variant with MECHANICAL per-row AVL rules — each row's
action is decided by a readable condition, not open-ended judgment, because the documentation
step runs on haiku: A4 → `Confirmed` when the popup/truth-table tests pass; A2 → `Refined` when
the evaluator's consumer-grep table is clean of live-page consumers; A5/A7 → status unchanged
with a required disposition note (their methods span Phases 3–4); A1/A3/A6/A8/A9 stay `Pending`
with explicit no-evidence dispositions. It also pre-writes the two diagram-outdated flags so the
lpl-5-1 refresh has a clean audit trail.

## Concerns and risks

Three worth naming. First, the intermediate-state browser evidence depends on the premium site
having a section-bearing page whose templates are all unmarked — kitchen-sink's hardcoded line-1
anchor (the latent double-emission, untouched until lpl-2-2) will show up in both the preview DOM
and the live-page grep, so both prompts carve it out explicitly as the known exception; if the
evaluator picks a kitchen-sink-only page, the "no anchors on live" sweep needs the carve-out
applied rather than read as a failure. Second, Blade scoping around the `$sekAttr ??` caller-
override idiom is subtle (includes inherit parent scope; `??` fires on null, not `''`) — the
prompt states the mechanism and the constraint (children always `''`) and leans on the PHPUnit
truth-table and browser evidence to catch a leak, but a scoping surprise could cost an iteration.
Third, the `warnings` payload key is a fragment-shape extension the current client silently
ignores; if Phase 3's task authoring misses it, FR5's fragments-path console warning never
materialises — mitigated by requiring it in the generator handoff's first section and naming it in
the documentation session prose, both of which Phase 3's context loading reads.

# Task Creation Result — lpl-2-2

## Task overview

lpl-2-2 completes Phase 2's server anchor contract by migrating the template side: all six section
blades in the Sage reference theme plus both e2e fixture blades gain `{!! $sekAttr !!}` on each
top-level element, and `kitchen-sink.blade.php`'s hardcoded line-1 `data-section-id` is replaced
by the marker — fixing the latent double-emission that has violated the client's
single-element-per-id assumption since before this spec. lpl-2-1 landed the threading and the
detection fallback, so until this task runs every template is an "unmarked template" degrading
gracefully; after it, preview anchors sit on the template roots themselves, fallback warnings go
silent, and live pages become byte-identical to raw template output — the spec's fidelity repair,
completed. The four value-asserting e2e fragment specs are force-re-run sequentially even though
none is diff-touched, because the fragment payload markup they parse changes shape.

## Template catalogue patterns referenced

`generator/refactor.md`, adapted as a frozen-inventory total migration — the closest catalogue
shape is the ledger-authorised sweep variant: the 8-file list is frozen at task creation as a
table with each file's verified top-level element, the migration must be total (a completion grep
listing exactly 8 files is the acceptance gate), and the one genuine replacement
(kitchen-sink's hardcoded anchor) carries an inline old/new pair. The prompt deliberately does
NOT reuse lpl-2-1's heavier structure: no threading, no PHP, no detection design — the whole task
is eight marker insertions done exactly, so the prompt's weight goes into the traps instead (the
`sectionId` FIELD red herring at kitchen-sink lines 8–11, the `_test-data-dump.blade.php`
included-partial exclusion, the no-`?? ''`-guards rule that preserves the designed
undefined-variable audit property, and the single-quote requirement for brace-bearing rg sweeps).

## Validations rationale

The array is `[php-test, lint-config, browser]`, all confirmed in
`.context/praxis/config/commands.json`. `php-test` (`make test`) guards the render paths the
blades feed (PHPUnit renders through these templates in integration-shaped tests); `lint-config`
is included under an explicit adjacency rule applied consistently across the phase: this task's
edit surface (`views/blocks/` and the e2e fixture tree) is the directory family that also holds
the section-config YAMLs, so an accidental YAML edit would be caught, whereas lpl-2-1 omits the
gate because none of its touched directories (plugin `includes/`, theme `partials/`, plugin
`tests/`) contains config YAML; and
`browser` carries the real acceptance evidence in two parts — agent-browser fidelity checks
(zero fallback warnings, anchors on roots, live page byte-clean, and the STRICT cross-engine
root-markup parity check that lpl-2-1's evaluator deferred as an intermediate-state asymmetry)
plus the Playwright-Dispatch Variant for the four value-asserting specs, dispatched sequentially
with per-spec `--output test-results/<name>` dirs per the shared-Docker race lesson. The TS gate
set is omitted: the diff cannot touch TypeScript, and lpl-2-1 just proved the full set green on
the unchanged client.

## Prompt design choices

The prompt is optimised for total, byte-minimal execution against a runtime-verified ground
truth. Its first instruction is a runtime read of lpl-2-1's latest generator-result handoff
(`handoff-runtime-read` as a first-class step, not a footnote): the attr shape, the fragments
`warnings` payload extension, and any lpl-2-1 deviations are consumed from the handoff because
lpl-2-1 edited the very files this brief describes. The inventory table pins each file's
top-level element as verified at task creation (including the fixture blades' roots sitting after
leading comment blocks, at approximate lines 26 and 17), while directing the generator to
re-enumerate roots at runtime — single-root was verified for all eight, but multi-root discovery
is a legitimate deviation path, not a failure. The threading-gap protocol threads the needle
between `out-of-scope-validation` (flag blockers, don't absorb) and practicality: a fatal
undefined `$sekAttr` is lpl-2-1's gap, recorded as a deviation, with a minimal fix permitted only
where the established pattern makes it a one-liner. The evaluator prompt carries the
force-dispatch rule prominently — the sweep may legitimately find zero value-asserting couplings
(the research says none asserts the wrapper literally) and the dispatch happens anyway, because
"no e2e-asserted string changed" is exactly the skip rationale that let sba-7-review's findings
reach a red phase-exit gate. Context arrays are empty; the runtime-read list is annotated.

## Concerns and risks

Modest. First, A9 is genuinely unresolved: the four specs parse fragment payloads whose shape
changes from wrapped-single-element to raw-root-with-anchor, and while the research found no
literal wrapper assertions, a `firstElementChild`-shaped parsing assumption inside a spec helper
could still fail — the evaluator's taxonomy-first triage and the quoted-assertion deviation path
keep that a one-iteration cost. Second, the strict parity check is the first byte-level
cross-engine comparison in the spec; if lpl-2-1 shipped a subtle escaping asymmetry that its own
evaluator's intermediate-form check couldn't see, it surfaces here as a High finding against
ALREADY-COMMITTED lpl-2-1 code — the right outcome (the phase review is the designed catch-point)
but potentially confusing attribution for the generator; the evaluator prompt names it a finding
rather than an iterate-loop item for this task's generator. Third, the Playwright wall-clock is
the phase's longest single cost (four sequential dispatches with container force-recreation
between them); the per-spec wall-clock recording keeps the budget conversation grounded for the
phase review.

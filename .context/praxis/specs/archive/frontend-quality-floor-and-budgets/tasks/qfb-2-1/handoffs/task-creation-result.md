# Task Creation Result — qfb-2-1

## Task overview

`qfb-2-1` opens Phase 2 (Detector floor integration). It pins the borrowed Apache-2.0 "Impeccable"
detector with its runtime deps installed and builds `scripts/design-floor.mjs` — a Node wrapper that
flattens a rendered playground variant's computed styles (via hand-authored `agent-browser eval` JS),
writes the flattened DOM to a temp file, builds the detector's design-system object from the Phase-1
`design-contract.md`, and invokes the detector against the flattened file. It ships a Vitest test
against a committed known-bad fixture (expects fundamentals findings, load-bearing on a WCAG-contrast
assertion that proves the full engine is live) and a clean fixture (expects `[]`). The successor
qfb-2-2 wires this wrapper into the `design` route's Phase 3 gate, so the wrapper is authored as a
clean single-variant-in → findings-JSON-out contract. This is the framework's first executable-script
surface and the first live exercise of the spec's riskiest assumption (A1 — the flatten step feeds
the detector rendered DOM cleanly).

## Template catalogue patterns referenced

The generator adapts `generator/node-subprocess-wrapper.md` rather than the plan's advisory
`generator/general.md`. The wrapper's defining property is that it shells to `agent-browser` and
imports an external engine, so the four-pattern subprocess discipline (`execFile` / args-array /
no-shell / no-Sync — lesson `subprocess-injection-via-args-array`) is the load-bearing backbone; the
purpose-built template encodes it (inline-comment convention, `maxBuffer` guidance, evaluator-side
`rg -F` audit) where `general.md` would have forced the generator to re-derive it. Three of the
template's sections are stripped or left un-engaged: the binary-fixture redaction protocol (the
known-bad fixture is plain text HTML, not a committed binary), the cross-source schema-parity section
(the wrapper exposes no cross-source schema), and the wall-clock-budget assertion (no timing
contract). A drift-guard discipline from lesson
`inline-embedded-infra-copy-drifts-without-a-seed-directory` is layered on, but conditionally — it
fires only if the generator vendors `cli/` inline rather than pinning the published npm package.

The evaluator composes `evaluator/prompt.md`'s Phase 1 (mechanical), Phase 2 (browser) and Phase 3
(qualitative) with two task-specific audits foregrounded — a Subprocess-Injection Audit and a
Full-Engine-Live Audit. No `generative-artefact-pipeline-verification` overlay: unlike the Phase-1
generator, this deliverable is a wrapper, not a freshness-guarded artefact, so there is no T0–T5
idempotence/freshness surface to verify.

The documentation step uses `documentation/deviation.md` because the task carries genuine design
latitude (the flatten mechanism, the deps-pin shape, the design-system injection resolution), and the
deviation budget explicitly concentrates on this task's A1/A4 unknowns.

## Validations rationale

`[type-check, lint, test, browser]` — matches the task's index entry. It is a TypeScript/node
deliverable, so `type-check`, `lint`, and `test` apply (all confirmed present in `commands.json`);
the known-bad/clean fixture assertions run under `test`. `browser` applies because the wrapper
genuinely drives a live browser to flatten computed styles — the evaluator runs a live agent-browser
smoke of the flatten-and-invoke path (not a behavioural-validation recording; that shape belongs to
qfb-2-2). `build` and `php-test` are not applicable (no bundle impact, no PHP).

## Prompt design choices

The generator prompt is optimised against the two documented risks. First, the deps-less-degradation
gotcha: the prompt makes pinning the detector WITH deps a top-level deliverable, names the empty
`node_modules` at the external checkout explicitly, and requires the test to assert a WCAG-contrast
finding fires as the mechanical proof that the full ~55-rule engine is live rather than the 2-rule
regex subset. Second, the plan's unresolved explicit-path-vs-resolver unknown: rather than leave the
generator to discover it from ~1000 lines of `design-system.mjs`, the static context
`generator/detector-api.md` resolves it at authoring time — `detectHtml(filePath, options)` takes a
file path and receives the design system explicitly as `options.designSystem`, and the walk-up
resolver only recognises `DESIGN.md` filenames so it cannot discover `design-contract.md`; the
wrapper therefore reads the contract itself and injects the normalized object. The static context
also corrects the plan's finding-shape shorthand (findings additionally carry `description`/`file`,
and `line` is always `0` for static-html findings) so the wrapper emits the engine's real output
faithfully. The design-contract, the detector engine files, and qfb-1-1's evaluator handoff are all
declared runtime-reads (not frozen snapshots) so the wrapper resolves against live state.

## Concerns and risks

The load-bearing risk is A1 itself: whether inlined computed styles reliably feed the detector across
arbitrary variants. The unit test exercises the detector path with pre-flattened fixtures (removing
the browser from the unit loop), and the evaluator's Phase 2 smoke exercises the live flatten step
end-to-end — but a single smoke is partial evidence, which is why the spec schedules a contemplative
pause after Phase 2 and the documentation step is instructed to apply the partial-evidence AVL
disposition rather than overclaiming a full A1 close. Second, the deps-pin is a real fork in the road
(npm package vs vendored `cli/`); the prompt accepts either but attaches the drift-guard discipline to
the vendored path and the full-engine-live assertion to both, so whichever the generator picks, the
evaluator can prove the engine is not degraded. Third, there is no built-in agent-browser
"flatten computed styles" command, so the flatten JS is hand-authored and its coverage of the
declarations the detector reads (color, background, font-size, font-family, border-radius, padding,
shadow) is the generator's judgement call — the evaluator spot-checks that the flattened DOM carries
resolved inline styles with no `var(` residue.

## Revisions (Phase 2 review — REQUEST_CHANGES, fix-all)

The Phase 2 authored-prompts review surfaced three qfb-2-1 items, all applied:

- **Navigation responsibility pinned (Medium).** The wrapper's input contract was ambiguous (a
  caller-navigated URL vs a variant id the wrapper resolves). It is now pinned to
  **wrapper-owns-navigation**: the wrapper takes the variant's direct URL and navigates itself, so
  qfb-2-2 wires a single self-contained call (`node scripts/design-floor.mjs <variant-url>` →
  findings JSON) that does not depend on ambient agent-browser session state. The evaluator's Phase 2
  smoke was aligned to this (pass the URL, the wrapper navigates — no pre-navigation / double-nav).
- **Browser-gate verdict reconciled (Low–Medium).** The evaluator's restricted-perms fallback
  previously read as "lower confidence and pass"; it now resolves an un-executable live smoke to
  `iterate` (or an environmental-blocker escalation) — never `pass` — since this task's browser gate
  is the evaluator's own live smoke with no recorded evidence to fall back to (unlike qfb-2-2).
- **Fundamentals-assertion scope noted (Low).** The generator prompt now states the fixture asserts
  the statically-visible fundamentals (contrast load-bearing) and that bounce-easing is deliberately
  out of scope (a Phase-4 motion concern the static-html path cannot measure), and qfb-2-review's
  prompt carries the matching authoring-scope note so the narrower assertion is not read as a gap.
- **`typography` key wording tightened (Low).** The Predecessor Output section now names `typography`
  (with `scale` nested) as the top-level frontmatter key `normalizeDesignSystem` reads, rather than
  the imprecise `typography.scale`.

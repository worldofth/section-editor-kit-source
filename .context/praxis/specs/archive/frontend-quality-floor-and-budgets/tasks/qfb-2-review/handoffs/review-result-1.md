# Code Review: frontend-quality-floor-and-budgets - Phase 2: Detector floor integration

## Summary

Phase 2 is the first live exercise of the mechanism the whole spec hangs on: borrow the
Apache-2.0 "Impeccable" fundamentals detector, feed it a *flattened* (computed-styles-inlined)
rendered variant, and surface its findings to the human at the design route's Phase 3 gate as
input to taste — never as a gate. Two tasks deliver it:

- **qfb-2-1** pins `impeccable@3.5.0` (npm, deps installed — not a deps-less checkout), authors
  `scripts/design-floor.mjs` (the `agent-browser`-driven flatten-and-invoke wrapper), a Vitest test
  against pre-flattened known-bad/clean fixtures, an `impeccable.d.ts` ambient shim, and a
  `puppeteer.skipDownload` supply-chain guard in `package.json`. One iterate cycle (iter-1 →
  `iterate` on two disclosure/transcript findings → iter-2 `pass`).
- **qfb-2-2** wires the wrapper into `.frameworks/frontend/routes/design/SKILL.md` Phase 3 as a
  per-variant call between navigation and screenshot, with an explicit sharpens-never-gates
  boundary, determinism-envelope placement, and a runtime-re-read instruction. Passed first cycle.

This is also the spec-designated **contemplative pause** reality-test of the borrow-and-flatten
assumption (A1, A4). I did not trust the task evaluators' recorded passes: I re-ran the validation
gates, re-ran the subprocess-injection sweep, and independently invoked the detector against both
fixtures. The mechanism works end-to-end. The phase is a clean pass; the only observations are Low
(a stale task-input doc, already mitigated inline) and a Section-3 catalogue gap that the task
authors deliberately teed up for this review.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `scripts/design-floor.mjs` | +257 (new) | PASS — clean subprocess discipline, explicit designSystem injection, real flatten, temp-file cleanup in `finally` |
| `scripts/design-floor.test.ts` | +101 (new) | PASS — load-bearing `low-contrast` full-engine assertion; honest documentation of what the static path can/can't see |
| `scripts/impeccable.d.ts` | +79 (new) | PASS — scoped ambient shim, matches the live module surface |
| `scripts/__fixtures__/design-floor/bad-hero.html` | +11 (new) | PASS — pre-flattened, no `var(`, trips contrast/gradient/tiny-text/glow |
| `scripts/__fixtures__/design-floor/clean-hero.html` | +11 (new) | PASS — pre-flattened, on-token, returns `[]` |
| `package.json` | +4 | PASS — exact `impeccable: 3.5.0` pin + `puppeteer.skipDownload` |
| `package-lock.json` | +494/-46 | PASS — impeccable + runtime deps + puppeteer optional subtree; disclosure corrected in iter-2 |
| `src/test/setup.ts` | +34/-24 | PASS — `typeof Element` guard, behaviour-preserving for jsdom tests |
| `tsconfig.node.json` | +1/-1 | PASS — adds `scripts/impeccable.d.ts` to includes |
| `.frameworks/frontend/routes/design/SKILL.md` | +8/-2 | PASS — single Phase-3 hunk; gate sentences byte-identical; sharpens-never-gates explicit |
| `spec.md` (AVL A1/A4) | +2/-2 | PASS — rows updated with honest partial-evidence disposition, Current Status correctly left `Pending` |

## Validation Results

All commands re-run by the reviewer (not read off the handoffs), exit codes captured off the
command directly.

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `npm run type-check` → exit 0, empty output |
| Lint | PASS | `npm run lint` → exit 0, empty output |
| Tests | PASS | `npx vitest run` → exit 0, **133 files / 2083 tests passed**; `scripts/design-floor.test.ts` 3/3 in isolation |
| Build | N/A | markdown + node-script deliverable; no bundle impact (matches manifest `not-applicable`) |

`test-failures-never-out-of-scope` satisfied: green is green, independently reproduced.

## What's Good

- **The deps-pinned invariant is genuinely held.** `impeccable@3.5.0` is pinned *exact* (not `^`) in
  `package.json`, and all six runtime deps (`css-select`, `css-tree`, `domutils`, `fflate`,
  `htmlparser2`, `marked`) are present in `node_modules`. The wrapper imports from the npm package
  root, never the bare deps-less checkout — and its module doc calls out exactly why that checkout
  must never be imported.
- **Explicit design-system injection, verified.** `loadDesignSystem()` reads the live
  `design-contract.md`, runs `parseDesignFrontmatter` → `normalizeDesignSystem`, and injects the
  result as `options.designSystem`. The walk-up resolver (which only recognises `DESIGN.md`) is
  never relied on — the wrapper's doc comment names this trap precisely.
- **Subprocess discipline is uniform.** Every `agent-browser` call funnels through one
  `runAgentBrowser(args)` helper: `execFile` + `promisify`, args as array literals, no shell, no
  Sync variant, `maxBuffer` 32 MB on every call. Zero partial application.
- **The sharpens-never-gates boundary is realised in prose, not just asserted.** The Phase 3 edit
  states in its own sentence that the floor "never gates," that findings "do not block, auto-reject,
  or auto-advance a variant," and that the two human gates "stay the only gates in this loop."
- **Honest scoping under a contemplative pause.** Both tasks leave A1/A4 at `Pending` with
  partial-evidence dispositions rather than overclaiming a full close — exactly what the spec's
  Phase-2 review trigger asks for.
- **iter-2 supply-chain remediation was substantive.** The puppeteer optional-dependency subtree
  (2.5 GB Chromium download risk) was caught, root-caused, and fixed via puppeteer's own
  `skipDownload` config, with the lockfile disclosure table corrected row-by-row and independently
  re-derived by the evaluator.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None. The four load-bearing High-risk failure modes the review prompt names were all checked and
all clear: deps-less degrade (deps present + `low-contrast` fires), resolver reliance (explicit
injection), unflattened DOM (real flatten proven), and auto-gate (sharpens-only prose). Details in
Appendix A.

### Medium (M)

None. Notably, the AVL rows the phase touched (A1, A4) **were** updated in `spec.md` with grounded
partial-evidence dispositions — the usual "unchanged Pending row for a now-validated assumption"
Medium does not apply here; the rows are correctly `Pending` by contemplative-pause design.

### Low (L)

**L1 — `generator/detector-api.md` documents an import subpath that throws against the pinned npm
package.** The task's static-context briefing
(`tasks/qfb-2-1/generator/detector-api.md`, "The design system is passed EXPLICITLY" section)
tells the generator to `import { parseFrontmatter, normalizeDesignSystem } from
'<detector>/cli/engine/design-system.mjs'`. Against `impeccable@3.5.0`'s `exports` map (only `"."`
and `"./browser"`), that deep import throws `ERR_PACKAGE_PATH_NOT_EXPORTED`, and `parseFrontmatter`
is only reachable root-level under the alias `parseDesignFrontmatter`. The generator discovered
this, worked around it correctly, and documented the drift both in `design-floor.mjs`'s header and
in its handoff — so there is **no live defect**. This is a documentation-accuracy Low: the briefing
file remains inaccurate for any future reader (e.g. qfb-4-1, which also authors a node-subprocess
detector wrapper). *Failure scenario:* a future task reusing `detector-api.md`'s call shape verbatim
re-discovers `ERR_PACKAGE_PATH_NOT_EXPORTED` from scratch. *Disposition:* optional — either annotate
`detector-api.md` with the exports-map correction or leave it as a consumed, superseded artifact.
Routed to Section 2 / Process Observations as a prompt-improvement rather than a review-fix blocker.

### Process Observations

#### Common Friction Points

- **jsdom-vs-node environment for library feature-detection (qfb-2-1).** The detector computes a
  `typeof window !== 'undefined'` browser/static branch at import; under this repo's default jsdom
  Vitest environment it took the real-DOM branch and threw on its own pseudo-elements. Resolved with
  a per-file `// @vitest-environment node` override plus a `typeof Element` guard in the shared
  `src/test/setup.ts`. Diagnosed from the stack trace, not trial-and-error — a clean debug.
- **Optional-dependency install side effects (qfb-2-1).** `optionalDependencies` only means "install
  failure doesn't block"; the postinstall download still runs. The 2.5 GB Chromium download was the
  headline iter-1 → iter-2 finding.
- **Dev-server lifecycle confirmation (both tasks).** `pkill` returns non-zero even on a successful
  kill; both agents correctly confirmed server-down via a `curl` port probe (exit 7), matching the
  project's documented memory note. qfb-2-2 also hit the stale-nav-artefact trap (`design:nav` only
  regenerates on server start, not on fixture removal) and cleaned it up.

#### Effective Patterns

- **Live probe before wiring (qfb-2-1).** The generator ran `node -e` detector probes and an
  isolated `agent-browser eval` double-JSON-encoding probe *before* writing wrapper code, so those
  gotchas never reached committed code — zero rework at the live-browser layer.
- **Handoff-runtime-read caught the real contract (qfb-2-2).** The generator read qfb-2-1's *iter-2
  passing* handoff (not iter-1) and cross-checked the live `design-floor.mjs`, which is what surfaced
  the dual CLI + `runDesignFloor()` contract rather than trusting the task prompt's paraphrase.
- **Don't-trust-unreproduced-transcripts, applied to itself (qfb-2-1 iter-2).** The generator re-ran
  its own subprocess sweep live and disclosed the comment-line false-positives explicitly rather
  than implying a clean zero-match — the exact discipline that fixed iter-1's finding 2.

#### Prompt Improvement Recommendations

1. **Correct `detector-api.md`'s import subpath** (L1). Both the generator reflection and the
   evaluator flagged that the exports-map restriction should be pushed back into the briefing so the
   next detector-wrapper task (qfb-4-1) doesn't re-derive it. Cite: qfb-2-1
   `process-reflection-generator.md` suggestion 1.
2. **Warn about optional-dependency downloads in node-subprocess briefings.** Add a one-line pointer
   (to `puppeteer.skipDownload`-style config) in the `node-subprocess-wrapper.md` template or its
   pinning guidance, so a future pin of a package with an optional browser-automation dependency
   doesn't re-discover the multi-GB download the hard way. Cite: qfb-2-1
   `process-reflection-generator.md` suggestion 3.
3. **Flag the default Vitest environment for library-under-test node tests.** When a phase adds
   node-side unit tests against a library that feature-detects `typeof window`, note upfront that
   this repo's default environment is jsdom and a per-file `// @vitest-environment node` override
   may be needed. Cite: qfb-2-1 suggestion 2 (relevant to qfb-4-1's motion-manifest unit tests).
4. **Note the `design:nav`-after-fixture-removal step in throwaway-fixture task prompts.** Cite:
   qfb-2-2 `process-reflection-generator.md` suggestion 1.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**qfb-2-1** — prescribed: `subprocess-injection-via-args-array`,
`inline-embedded-infra-copy-drifts-without-a-seed-directory`, `test-failures-never-out-of-scope`.

- `subprocess-injection-via-args-array` (weight 3) — **applied, code-confirmed.** My independent
  sweep (`rg -F` for `exec(`/`execSync(`/`execFileSync(`/`spawnSync(`/`spawn(`/`shell: true`) returned
  matches **only** on the module-doc comment lines (71, 75) enumerating the forbidden patterns — zero
  in executable code. Every call site (lines 175, 176, 180, 181, 183) passes array literals through
  the single `runAgentBrowser` funnel (line 166); `execFile` imported once (line 83); no Sync
  variant. Effective, uniform.
- `inline-embedded-infra-copy-drifts-without-a-seed-directory` (weight 2) — **correctly did NOT
  fire.** The generator pinned the npm package rather than vendoring `cli/`, so there is no inline
  infra copy to drift. Recorded as not-fired in the session with matching rationale. This is the
  correct disposition per the review prompt (fires only if `cli/` was vendored).
- `test-failures-never-out-of-scope` (weight 5) — **applied, three times.** In-scope fixes for the
  pre-existing `@types/node` ERESOLVE (`--legacy-peer-deps`) and the `Element is not defined`
  setup.ts crash (minimal guard), plus a fresh full-suite re-run after iter-2. Green independently
  reproduced.

**qfb-2-2** — prescribed: `conversational-skill-validation-discipline`.

- `conversational-skill-validation-discipline` (weight 4) — **applied, all three bound disciplines
  fired.** (1) Main-thread execution — the behavioural validation ran in the generator's own thread,
  no subagent dispatch. (2) Verbatim-recording — five `rg -F` confirmatory greps against the live
  SKILL, byte-exact. (3) Sharpens-not-gates realised structurally — the recorded scenario surfaces
  findings then proceeds unconditionally to the screenshot, ending at the unchanged gate sentence
  with no simulated approval turn. The evaluator's Phase Behavioural-S independently re-verified the
  quote sources. Effective.
- `handoff-runtime-read` (weight 5, universal — the review prompt asks this be confirmed for
  qfb-2-2) — **fired and load-bearing.** The generator's `process-reflection-generator.md`
  `predecessor_reads` records reading qfb-2-1's `generator-result-2.md` (the iter-2 passing handoff)
  and cross-checking the live `design-floor.mjs` before authoring any prose — which is what matched
  the wired invocation to the wrapper's real dual contract rather than the task prompt's paraphrase.

No self-report contradicts the code evidence in either task.

### Suggested Actions

- **No new lessons recommended.** Phase 2 is a textbook application of the four lessons the spec
  pre-loaded for exactly this shape; none of them needed sharpening under exercise, and no new
  recurring pattern surfaced that isn't already covered. The two supply-chain gotchas (optional-dep
  downloads, ambient-import exports maps) are real but are better handled as the Section-1 /
  process-observation prompt improvements above than as new lessons — they are briefing-accuracy
  issues, not durable cross-spec disciplines.
- **No weight adjustments.** `subprocess-injection-via-args-array` (weight 3) was applied cleanly to
  its first executable-script surface in this framework; one clean application is not grounds for a
  bump — reassess if qfb-4-1 applies it again cleanly.
- **No deprecations or merges.**

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**qfb-2-1** (generator `node-subprocess-wrapper.md`, evaluator `prompt.md`, documentation
`deviation.md`):

- **Prompt effectiveness:** High. The generator produced exactly what the task-creation reasoning
  intended — a deps-pinned, explicitly-injected, self-navigating flatten-and-invoke wrapper with the
  full-engine-live assertion as the load-bearing test. The `node-subprocess-wrapper.md` selection
  (over the plan's advisory `general.md`) was correct: the four-pattern subprocess discipline is the
  wrapper's backbone and the template encoded it rather than forcing re-derivation.
- **Prompt issues:** One traceable friction — the `detector-api.md` static context named an import
  subpath that the exports map rejects (L1). Low-cost course correction, not a generator defect.
- **Validations accuracy:** The `[type-check, lint, test, browser]` array was correct and complete.
  The evaluator's two task-specific audits (Subprocess-Injection, Full-Engine-Live) caught the right
  things; iter-1 correctly returned `iterate` on a real supply-chain disclosure gap rather than
  passing with caveats.

**qfb-2-2** (generator `skill-implementation.md`, evaluator `prompt-markdown-only.md` + borrowed
Phase Br, documentation `deviation.md`):

- **Prompt effectiveness:** High. Surgical single-hunk Phase-3 edit; gate sentences byte-identical;
  sharpens-never-gates and determinism placement both landed as authored. The empty-`context` +
  annotated-runtime-read adaptation was the right call for editing a live SKILL against a
  just-authored predecessor script.
- **Prompt issues:** None internal. The only friction is the template-fit tension below.
- **Validations accuracy:** The `[browser]` gate, realised as a generator-recorded / evaluator-
  verified road-test (the fr-6-1 shape), was the correct and only meaningful gate for a markdown
  deliverable that nonetheless must prove a live call fires.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| qfb-2-1 | `templates/base/standard-pipeline.yaml` | 5 | Generator swapped to `node-subprocess-wrapper.md`; binary-fixture / cross-source-parity / wall-clock sections stripped as N/A; two task-specific evaluator audits added; no Phase-T (wrapper, not freshness artefact) |
| qfb-2-2 | `templates/base/standard-pipeline.yaml` | 5 | Evaluator `prompt-markdown-only.md` **overrides its own empty-`validations` precondition** to carry a `[browser]` road-test gate borrowed from fr-6-1; Phase-1 mechanical checks N/A except a `npm run test` no-regression guard; Phase Po narrower token set |

### Pattern Observations

- **Customisation candidates:** The `prompt-markdown-only.md` precondition override in qfb-2-2 is now
  the **second** task to re-derive the same override (fr-6-1 was the first) — this crosses the
  "2+ tasks" threshold and is a genuine template-catalogue gap (see Specific Recommendation 1). This
  gap is acknowledged in-prompt by the task author and the evaluator, and the review prompt directs
  it be filed here in Section 3 rather than as a Section-1 defect.
- **Context removal candidates:** None. qfb-2-2's context array was already empty by design; qfb-2-1's
  runtime-read contexts (`detector-api.md`, the design-contract, the engine files, qfb-1-1's handoff)
  were all consumed.
- **Optional step candidates:** None (Phase-T correctly absent for the wrapper; not a skip pattern to
  generalise).
- **Handoff format candidates:** None — the handoff formats parsed cleanly downstream (qfb-2-2 read
  qfb-2-1's iter-2 handoff without friction).

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `.context/praxis/templates/evaluator/prompt-markdown-only.md` § routing/precondition
  section (the block that requires an empty `validations` array and routes any `browser` validation
  to the standard evaluator) — and/or a new sibling
  `.context/praxis/templates/evaluator/prompt-markdown-with-browser-roadtest.md`.
- **Change**: Add a first-class "markdown deliverable + behavioural-browser road-test verification"
  variant (or an explicit documented sub-mode of `prompt-markdown-only.md`) that composes Phases
  S/P/Q + Phase Behavioural-S with the fr-6-1 **Phase Br** (verify generator-recorded road-test
  evidence + independently confirm cleanup, do not re-run) and legitimises a `[browser]`
  `validations` entry for a markdown deliverable. Fold in the narrower Phase-Po token set for
  SKILL-edit tasks that legitimately name framework infra (`playground`, `design:dev`,
  `agent-browser`, script paths).
- **Evidence**: fr-6-1 authored this override once; qfb-2-2 independently re-derived the identical
  override (manifest customisation 2; evaluator `evaluator-result-1.md` "Section-3 template-catalogue
  observation"; task-creation `task-creation-result.md` Revisions block). Two independent
  re-derivations of the same override is the customisation-candidate signal.
- **Rationale**: Neither base evaluator template fits a conversational-SKILL edit whose gate is a
  behavioural browser road-test; a named variant removes the per-task override-and-justify overhead
  and gives the next such task (qfb-3-2, qfb-4-2, qfb-5-1, qfb-6-1 are all conversational SKILL edits
  in this same spec) a template to select rather than re-derive.

**Recommendation 2** (priority: low)
- **Template**: `.context/praxis/templates/generator/node-subprocess-wrapper.md` § pinning /
  external-dependency guidance.
- **Change**: Add a one-line caution that pinning a package with an optional browser-automation
  dependency (`puppeteer`/`playwright`) may trigger a large postinstall browser download, and point
  at the package's own `skipDownload`-style config as the scoped suppression (not a project-wide
  `omit=optional`, which strips required platform binaries).
- **Evidence**: qfb-2-1 iter-1 → iter-2 burned a full install cycle + a real 2.5 GB download
  discovering this (`generator-result-2.md` Finding 1; `process-reflection-generator.md` suggestion
  3). qfb-4-1 will author another node-subprocess wrapper in this same spec.
- **Rationale**: Cheap prophylactic against a costly, network-dependent, silent side effect on the
  next subprocess-wrapper task.

---

## Phase 2-Specific Analyses

### Appendix A — Borrow-and-Flatten Reality-Test & AVL Closure

This is the spec-designated contemplative-pause reality-test (Review Triggers: "after Phase 2 —
reality-test the borrow-and-flatten assumption (A1, A4)"). Each check below was run by the reviewer
independently, not read off the task evaluators' recorded passes. Commands shown so the audit is
replayable.

**A.1 — The detector is the full engine (not the 2-rule regex degrade). PASS.**
- Deps present: `for d in css-select css-tree domutils fflate htmlparser2 marked; do ... done` →
  all six **PRESENT** in `node_modules`. `node_modules/impeccable/package.json` → `"version":
  "3.5.0"`, `exports` = `"."` + `"./browser"` only.
- Pin is exact: `package.json` line 43 → `"impeccable": "3.5.0"` (no `^`).
- Full-engine finding fires: an independent `detectHtml(bad-hero.html, { designSystem })` run
  returned `low-contrast` with real WCAG maths in the snippet — `"2.4:1 (need 4.5:1) — text #9c9c9c
  on #f4f0e9"`. The `low-contrast` rule computes relative-luminance + contrast ratio and exists only
  on the dep-backed engine; the regex-degrade path cannot produce it. The committed unit test
  asserts the same (`expect(ids).toContain('low-contrast')`) and passes 3/3 in isolation.

**A.2 — The flatten step feeds real resolved DOM (no `var(` residue). PASS (with correctly-scoped
partial evidence).**
- The wrapper's `FLATTEN_SCRIPT` walks `document.querySelectorAll('*')`, reads `getComputedStyle`
  for the detector-relevant property set, writes them back to inline `style=""`, strips linked
  stylesheets, and returns `outerHTML` — the mandatory A1 flatten. The unit fixtures are *pre-
  flattened* (the test asserts `not.toContain('var(')` and no `<link rel="stylesheet">`), so the
  unit test exercises `detectHtml` but **not** the live flatten. The live flatten is evidenced by
  qfb-2-1's evaluator smoke (reconstructed FLATTEN_SCRIPT, confirmed fully-resolved inline styles,
  zero `var(` in returned DOM, detector fired real contrast findings) and qfb-2-2's live road-test
  (9 real findings incl. `low-contrast 1.1:1`). This split is honest and by-design — the reason A1
  stays `Pending` pending a broader dogfood, not a coverage gap.

**A.3 — The design system is injected explicitly from the live contract. PASS.**
- My independent run of `loadDesignSystem()` against the committed
  `.context/frontend/subjects/wp-component-editor/design-contract.md` returned
  `present=true, hasColors=true, hasRadii=true, hasFontSizes=true`. The bad fixture additionally
  fired `design-system-color` and `design-system-font-size` drift findings (off-token values), and
  the **clean fixture returned `[]`** — proving the injected allow-lists discriminate on-token from
  off-token. The walk-up resolver (DESIGN.md-only) is never invoked; injection is via
  `options.designSystem`, confirmed by direct read of `runDesignFloor`.

**A.4 — Clean variant returns empty. PASS.** `detectHtml(clean-hero.html, { designSystem })` → `0`
findings, `[]`.

**Sharpens-never-gates (qfb-2-2) — PASS.** The Phase-3 diff surfaces findings to the human "before
they judge" and states in its own sentence that the floor "never gates" and its findings "do not
block, auto-reject, or auto-advance a variant"; the human-selects-the-reference gate and the phase
gate "stay the only gates." All four `wait for user to explicitly approve` gate sentences are intact
(one per phase) and the Phase-3 gate sentence is byte-identical pre/post edit. Determinism placement
is correct — the floor sits *inside* the Phase-3 determinism envelope (reads computed styles, not
motion) and is explicitly distinguished from the Phase-4 motion pass that must sit outside it.

**AVL row audit:**

| Row | Status in spec.md | Audit verdict |
|-----|-------------------|---------------|
| **A1** (flatten feeds rendered DOM across arbitrary variants) | `Pending`; `Validated When: Phase 2 (qfb-2-1, qfb-2-2) — partial`; Outcome names two variants' live flatten paths and states full cross-variant certification remains Pending | **CORRECT.** Grounded and honestly scoped. The transition is not over-claimed: two live single-variant exercises are genuinely partial evidence for "arbitrary variants." The disposition to hold at `Pending` through the contemplative pause is right — a full dogfood across a real N-variant fan-out (Phase 3+) is the missing evidence, not a missed closure. This review's independent reality-test strengthens the *mechanism* evidence but does not itself broaden the variant sample, so it does not supply grounds to advance the row without a wider exercise. **Recommend leaving A1 `Pending`.** |
| **A4** (dual-audience contract coexists with the detector's YAML-subset parser) | `Pending`; `Validated When: Phase 1 (qfb-1-1) — partial, Phase 2 (qfb-2-1, qfb-2-2) — partial`; Outcome traces the `normalizeDesignSystem` code path + live findings | **CORRECT, and arguably the stronger of the two.** Phase 1 proved parse + unknown-key inertness; Phase 2 proved the contract's frontmatter round-trips into a working `designSystem` object that discriminates on-token/off-token under real `detectHtml` execution (my `loadDesignSystem()` run + the fixture drift findings independently confirm this). The coexistence property is well-evidenced. The `Pending` hold is defensible (the spec explicitly deferred the A4 close to this pause); **if the human wishes, A4 has sufficient grounds to advance to Confirmed** on the coexistence claim specifically — I flag this as a human-decision option rather than asserting it, per the review-template AVL discipline. My recommendation: A4 may be closed; A1 should not. |

**Reality-test verdict:** The borrow-and-flatten mechanism works end-to-end and is honestly scoped.
Nothing here blocks the phase.

---

## Recommendation: APPROVE

Phase 2 is a clean, well-scoped pass. Independently reproduced: all four validation gates green
(133 files / 2083 tests), the subprocess-injection sweep clean (comment-line false-positives only),
the detector proven to be the full dep-backed engine (`low-contrast` WCAG finding fires on the bad
fixture, `[]` on the clean one), the design system injected explicitly from the live contract, and
the Phase-3 wiring sharpens-never-gates with byte-identical gate sentences and correct determinism
placement. The one Low finding (a stale task-input briefing subpath) is already mitigated inline and
carries no live defect. No Critical, High, or Medium findings.

Two follow-ups, neither blocking:
- **AVL disposition (human decision):** leave **A1 `Pending`** (partial variant sample is correct);
  optionally **advance A4** to Confirmed on the coexistence claim, which this review found
  well-evidenced. Either way the spec.md rows are already honestly recorded.
- **Section-3 catalogue gap (medium priority, deferrable):** formalise the "markdown deliverable +
  behavioural-browser road-test" evaluator variant now re-derived by two tasks (fr-6-1, qfb-2-2),
  ahead of the four remaining conversational-SKILL-edit tasks in this spec.

All open coordination notes: **none** (sweep returned zero). Recommend marking qfb-2-review passed
and proceeding to Phase 3 (qfb-3-1).

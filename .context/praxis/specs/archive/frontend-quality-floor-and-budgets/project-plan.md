# Implementation Plan: Frontend Quality Floor and Expressive Budgets

**Spec**: `.context/praxis/specs/frontend-quality-floor-and-budgets/spec.md`
**Created**: 2026-08-07
**Complexity**: ~34hr aggregate across 11 tasks in 6 sequential phases (individual tasks 2hr–4hr)

## Approach

We raise a mechanical quality floor beneath the human eye and add an expressive-budget layer to the shipped `frontend` framework, both hanging off a single compiled design-contract derived from brand. The spine is built first (Phase 1), the floor and budgets consume it (Phases 2–3), motion gets a measurement path the static gate can't otherwise see (Phase 4), and the two "sharpening" mechanisms land last (Phases 5–6). Nothing is deferred.

We're compiling a single dual-audience `design-contract.md` (generated, freshness-guarded) because:
- Brand already ships the exact generator+freshness-test pattern to clone: `scripts/generate-tokens.mjs` (pure `computeArtifacts` export at lines 419-448), `scripts/check-tokens-freshness.js` (exit-1 stale / exit-2 computation-failed at lines 32-58 / 16-28), and `scripts/generate-tokens.test.ts` (shells the checker at line 11). Cloning this keeps the contract deterministic and drift-guarded.
- The Impeccable detector reads a `DESIGN.md`-shaped frontmatter (`colors` accepting hex, `typography.scale`, `rounded`) — a compiled export of our tokens is the natural fit, and it colocates the prose craft-floor the model reads at fan-out.
- Brand stays the source of truth; the contract regenerates when brand changes, and it is the pivot for the Phase 6 feedback loop.

We're borrowing Impeccable's detector (Apache-2.0, `main` export `./cli/engine/detect-antipatterns.mjs`, deps `css-select`/`css-tree`/`domutils`/`fflate`/`htmlparser2`/`marked`, Node ≥22.18) rather than reimplementing, because a research spike ran it and it caught real fundamentals; ~55 of its 59 rules need zero config.

### Alternatives Considered

- **Point the detector at brand's `tokens.json` directly**: Rejected — brittle, wrong format; the detector wants normalized `DESIGN.md` frontmatter.
- **Hand-author the contract**: Rejected — it would drift from brand; generation + freshness test is the established discipline (`schema-generation-invariant`).
- **Build our own contrast/floor checks via agent-browser `eval` only**: Rejected as the primary path — simpler wiring but forfeits ~55 ready-made rules; borrow-and-flatten wins on coverage. (We DO use agent-browser `eval` for the motion manifest in Phase 4, where no borrowed rule exists.)
- **Rebuild Impeccable's live-mode SSE/injection stack for motion**: Rejected — its live mode is a human preview, not measurement; a deterministic `getAnimations()` manifest via `agent-browser eval` is far lighter.

## Implementation Phases

### Phase 1: Compiled design-contract

**Goal**: A generated, freshness-guarded `design-contract.md` — detector-facing frontmatter value layer plus a transcluded prose craft-floor — compiled from brand. The spine everything else reads.
**Complexity**: 8hr
**Dependencies**: None

**Tasks**:
1. **qfb-1-1**: Author the generator + freshness-test trio for the contract's value layer.
   - Files: create `scripts/generate-design-contract.mjs`, `scripts/check-design-contract-freshness.js`, `scripts/generate-design-contract.test.ts`; write generated output to `.context/frontend/subjects/{subject}/design-contract.md` (confirm the subject-scoped frontend-context path — `init` scaffolds `.context/frontend/subjects/{subject}/targets/{target}/`, so the subject dir is the parent); add `"generate:design-contract"` and `"check:design-contract"` to `package.json` scripts (after line 18) and a `check-design-contract` entry to `.context/praxis/config/commands.json` validation block.
   - Pattern: Follow `scripts/generate-tokens.mjs` — pure `computeArtifacts({...})` export (lines 419-448) that `main()` (452-481, is-main guard 483-490) writes to disk; clone the checker's exit-code contract from `scripts/check-tokens-freshness.js:16-58`; clone the vitest shell from `scripts/generate-tokens.test.ts:11-33`. Read brand `tokens.json` (`.context/brand/subjects/wp-component-editor/system/tokens.json`) and emit frontmatter: `colors` from `sek.color.*` (hex), `typography.scale` from `sek.font.size`, `rounded` from `sek.radius` (0/2/4/9999).
   - Validation: `npm run generate:design-contract && npm run check:design-contract` (expect clean tree); `npm run test -- scripts/generate-design-contract.test.ts`; `npm run type-check`; `npm run lint`.
   - Generator template: `coding/general.md` — node build script (`.mjs`/`.js`), not React, not a skill.
   - Evaluator template: `evaluator/prompt.md` — full suite for scripts; apply the `generative-artefact-pipeline-verification` overlay (T0–T5: perturbation-sanction, idempotence, inner-gate-fires-on-synthetic-violation, freshness-tripwire exit-1-vs-exit-2, write-back integrity, scope containment).
   - Context files:
     - `scripts/generate-tokens.mjs` — the generator pattern to clone (`computeArtifacts` export, surgical write-back, is-main guard)
     - `scripts/check-tokens-freshness.js` — the exit-1/exit-2 checker pattern
     - `scripts/generate-tokens.test.ts` — the vitest-shells-checker pattern
     - `.context/brand/subjects/wp-component-editor/system/tokens.json` — the compile source (DTCG, hex, no spacing tokens)
     - `/home/tom/projects/frontend-ai-examples/impeccable/cli/engine/design-system.mjs` — the exact frontmatter shape the detector parses (must satisfy its YAML subset; verifies A4)
     - `.context/praxis/research/frontend-quality-floor-and-budgets-research.md` — decisions + gotchas
     - `.context/praxis/templates/evaluator/generative-artefact-pipeline-verification.md` — the evaluator overlay
2. **qfb-1-2**: Extend the generator to transclude the prose craft-floor layer into the contract body.
   - Files: extend `scripts/generate-design-contract.mjs` (re-read qfb-1-1's generator handoff at runtime — line numbers shift); read brand `rules.json`, `voice.yaml`, and `.context/brand/subjects/wp-component-editor/sessions/distilled-principles-v1.md`.
   - Pattern: Deterministic transclusion (Decision A) — copy verbatim blocks (the `rules.json` `_global` + component do/dont statements, the `voice.yaml` `terminology-bank.banned` list, the four distilled principles) into the contract's prose body; because it is a copy, `check:design-contract` still verifies it. Do NOT paraphrase — verbatim is what keeps it freshness-checkable.
   - Validation: `npm run generate:design-contract && npm run check:design-contract`; `npm run test -- scripts/generate-design-contract.test.ts`; confirm idempotence (second run → zero `git status` lines).
   - Generator template: `coding/general.md` — extends the node generator script.
   - Evaluator template: `evaluator/prompt.md` — pipeline-verification overlay; assert the transcluded blocks are byte-identical to the named brand sources.
   - Context files:
     - `.context/brand/subjects/wp-component-editor/system/rules.json` — do/dont statements to transclude
     - `.context/brand/subjects/wp-component-editor/system/voice.yaml` — banned-vocabulary block
     - `.context/brand/subjects/wp-component-editor/sessions/distilled-principles-v1.md` — the four principles
     - qfb-1-1's generator handoff (dynamic, `from:generator` of predecessor) — current generator structure
     - `.context/praxis/research/frontend-quality-floor-and-budgets-research.md`

**Gotchas**:
- The detector's frontmatter parser is a constrained YAML subset (flat maps; `colors`/`typography.scale`/`rounded` only). Keep the value layer in exactly that shape and put the budget block + prose below it; verify unknown keys are ignored, not fatal (A4). Mitigation: qfb-1-1 reads `design-system.mjs` to match the parser exactly and asserts a round-trip parse in its test.
- Brand has **no spacing tokens by decision** — do not fabricate a spacing set in the contract.

### Phase 2: Detector floor integration

**Goal**: The borrowed detector runs against each variant's rendered/flattened DOM at the Phase 3 gate, surfacing fundamentals findings to the human.
**Complexity**: 6hr
**Dependencies**: Phase 1

**Tasks**:
1. **qfb-2-1**: Pin the detector and build the flatten-and-invoke wrapper.
   - Files: add the detector dependency (either `npm i impeccable` pinned, or vendor `cli/` under a repo path with deps installed — never a deps-less checkout); create `scripts/design-floor.mjs` (the wrapper) and `scripts/design-floor.test.ts`; reuse the research fixture at the scratchpad `bad-hero.html` as a committed known-bad fixture.
   - Pattern: The wrapper drives `agent-browser eval` (form `agent-browser eval "(() => { ... return JSON.stringify(...); })()"`, see `.claude/skills/agent-browser/SKILL.md:116-120`) to inline computed styles on a rendered variant, then feeds the flattened DOM to the detector's `.` export (`detectHtml` from `/home/tom/projects/frontend-ai-examples/impeccable/cli/engine/detect-antipatterns.mjs`) with the Phase-1 `design-contract.md` as design-system input. Emit findings JSON (`{antipattern, name, severity, category, line, snippet}`). Subprocess calls use `execFile` with an args array (never string concatenation).
   - Validation: `npm run test -- scripts/design-floor.test.ts` (known-bad fixture → expects contrast/gradient-text/tiny-text/glow/bounce findings; clean variant → expects `[]`); a live agent-browser smoke run against a playground variant.
   - Generator template: `coding/general.md` — node wrapper script.
   - Evaluator template: `evaluator/prompt.md` — unit fixtures + agent-browser as the live browser-gate.
   - Context files:
     - `/home/tom/projects/frontend-ai-examples/impeccable/package.json` — exports/bin/deps/engines (lines 26-86)
     - `/home/tom/projects/frontend-ai-examples/impeccable/cli/engine/design-system.mjs` — how design-system input is loaded (resolver vs explicit path)
     - `.claude/skills/agent-browser/SKILL.md` — the `eval`→JSON form (lines 102-120)
     - `playground/playground.css`, `playground/determinism.css` — the render surface the floor runs under
     - `.context/praxis/research/frontend-quality-floor-and-budgets-research.md` — the two gotchas
2. **qfb-2-2**: Wire the detector call into the design-route Phase 3 gate.
   - Files: edit `.frameworks/frontend/routes/design/SKILL.md` Phase 3 section (lines 89-93) to call `scripts/design-floor.mjs` per variant, between direct-URL navigation and screenshot, and surface findings to the human before they judge; produce `generator/validation-evidence.md`.
   - Pattern: Behavioural validation runs in the MAIN conversation thread (the SKILL is a conversational runtime). Follow the evaluator precedent `.context/praxis/specs/frontend-framework/tasks/fr-6-1/evaluator/prompt.md` (Phase Behavioural-S, lines 41-49; recording-vs-source, not re-execution, line 11).
   - Validation: `npm run test` (no source regressions); behavioural-validation evidence recorded and cross-checked; phase-gate verbatim check (`rg -i "wait for user to explicitly approve moving forward"`).
   - Generator template: `coding/skill-implementation.md` — modifies a praxis route SKILL (markdown prompt content).
   - Evaluator template: `evaluator/prompt.md` — adds Phase Behavioural-S per the fr-6-1 precedent.
   - Context files:
     - `.frameworks/frontend/routes/design/SKILL.md` — the route being edited (Phase 3 lines 89-93)
     - `.context/praxis/specs/frontend-framework/tasks/fr-6-1/evaluator/prompt.md` — behavioural-validation precedent
     - qfb-2-1's wrapper handoff — the script contract being wired
     - `.context/praxis/research/frontend-quality-floor-and-budgets-research.md`

**Gotchas**:
- The light detector engine only reads inline styles / `<style>` and **skips any value containing `var(`** — scanning the raw authored variant sees almost nothing. Mitigation: the wrapper MUST run against the rendered/flattened DOM (computed styles inlined), never the raw file. This is the riskiest unknown (A1).
- A **deps-less checkout silently degrades to a 2-rule regex subset**. Mitigation: pin the npm package or vendor `cli/` with `npm install` run; qfb-2-1's test asserts a known contrast finding fires (proving the full engine is live).
- Confirm whether `detectHtml` accepts an explicit design-system path or requires `design-contract.md` be resolver-discoverable (walk-up from the scanned file). If the latter, the wrapper writes the flattened DOM to a temp file colocated with a generated `DESIGN.md`. Resolve in qfb-2-1.

### Phase 3: Expressive-budget layer

**Goal**: The five expressive axes are defined in the contract, declared per-variant at fan-out, and recorded on the pin under four-source parity.
**Complexity**: 6hr
**Dependencies**: Phases 1, 2

**Tasks**:
1. **qfb-3-1**: Add the five-axis budget vocabulary to the contract generator.
   - Files: extend `scripts/generate-design-contract.mjs` (re-read its latest handoff at runtime) to emit a budget block defining `color-strategy`, `typographic-expression`, `depth-materiality`, `motion`, `delight` with leveled values; regenerate + freshness-check.
   - Pattern: Additive to the Phase-1 generator; ground the axis levels in brand `rules.json` `brandWeight` (substrate/functional/expressive). Keep the block below the detector frontmatter so the parser is unaffected.
   - Validation: `npm run generate:design-contract && npm run check:design-contract`; `npm run test -- scripts/generate-design-contract.test.ts`.
   - Generator template: `coding/general.md` — generator extension.
   - Evaluator template: `evaluator/prompt.md` — pipeline-verification overlay.
   - Context files:
     - qfb-1-2's generator handoff — current generator structure (re-read at runtime; line numbers shift)
     - `.context/brand/subjects/wp-component-editor/system/rules.json` — `brandWeight` grounding
     - `.context/praxis/research/frontend-quality-floor-and-budgets-research.md` — the five-axis rationale
2. **qfb-3-2**: Add the per-variant budget declaration + direction-contract comment at fan-out.
   - Files: edit `.frameworks/frontend/routes/design/SKILL.md` Phase 2 section (lines 81-87) — each variant carries an HTML-comment direction-contract (thesis + budget-profile across the five axes + in/out-of-box basis); out-of-box = maxed expressive budgets, fundamentals intact; behavioural-validation evidence.
   - Pattern: Main-thread behavioural validation (fr-6-1 precedent); comments must not break the "complete literal Tailwind class strings" guardrail (they won't — they're comments).
   - Validation: behavioural-validation evidence recorded + cross-checked; `npm run test`.
   - Generator template: `coding/skill-implementation.md` — route SKILL edit.
   - Evaluator template: `evaluator/prompt.md` — Phase Behavioural-S.
   - Context files:
     - `.frameworks/frontend/routes/design/SKILL.md` — Phase 2 lines 81-87
     - the generated `design-contract.md` (budget block from qfb-3-1) — the axis vocabulary variants declare against
     - `.context/praxis/specs/frontend-framework/tasks/fr-6-1/evaluator/prompt.md` — behavioural precedent
3. **qfb-3-3**: Evolve the pin schema with an additive `budget-profile` key across all four parity sources.
   - Files: edit `.frameworks/frontend/templates/pin-meta.yaml` (add key after `provenance`, keeping `variant-basis` as the coarse anchor), `.frameworks/frontend/templates/pin-rationale.md` (if a rationale section is warranted), `.frameworks/frontend/routes/design/SKILL.md` Element 4 (lines 136-144), `.frameworks/frontend/routes/library/SKILL.md` Element 3 (line 109), and this spec's `spec.md` Data Models — in lockstep.
   - Pattern: Four-source byte-symmetry (`cross-source-schema-parity`, weight 5) — templates + Data Models are canonical; the two SKILLs align to them. Hyphenation is load-bearing (`budget-profile`, never underscored).
   - Validation: four-source parity audit (grep the key across all four sources; assert byte-symmetric); `npm run test`.
   - Generator template: `coding/skill-implementation.md` — touches SKILLs + templates + spec.
   - Evaluator template: `evaluator/prompt.md` — Pin-Parity phase per fr-6-1.
   - Context files:
     - `.frameworks/frontend/templates/pin-meta.yaml` (keys, lines 10-22) and `pin-rationale.md` (sections, lines 15-38)
     - `.frameworks/frontend/routes/design/SKILL.md` Element 4 (lines 136-144)
     - `.frameworks/frontend/routes/library/SKILL.md` Element 3 (line 109)
     - `.context/praxis/specs/frontend-quality-floor-and-budgets/spec.md` — Data Models section

**Gotchas**:
- Even an *additive* key is a coordinated four-source change (the parity contract governs the whole key set). Mitigation: qfb-3-3 edits all four in one task, evaluator runs the parity audit.

### Phase 4: Motion-measurement pass

**Goal**: A deterministic per-variant motion manifest, measured outside the determinism envelope, evaluated against the motion-budget caps.
**Complexity**: 6hr
**Dependencies**: Phase 3

**Tasks**:
1. **qfb-4-1**: Build the motion-manifest node script.
   - Files: create `scripts/design-motion.mjs` and `scripts/design-motion.test.ts`.
   - Pattern: `agent-browser eval` → `document.getAnimations()` → per-variant JSON (durations, easings, iterations, animated-element count, longest duration, infinite count, reduced-motion respected). Trigger the moment (load/hover/scroll) before reading. Optional reduced-motion on/off screenshot-diff render-proof via `agent-browser set media reduced-motion`. Port Impeccable's bounce/marquee/pulse heuristics (from `/home/tom/projects/frontend-ai-examples/impeccable/cli/engine/engines/regex/detect-text.mjs` bounce/bezier + `cli/engine/rules/checks.mjs` marquee/pulse) from source-text to rendered-computed matching. `execFile` + args array.
   - Validation: `npm run test -- scripts/design-motion.test.ts` (deterministic manifest output + cap evaluation); live agent-browser smoke run.
   - Generator template: `coding/general.md` — node script.
   - Evaluator template: `evaluator/prompt.md` — unit fixture + agent-browser live.
   - Context files:
     - `.claude/skills/agent-browser/SKILL.md` — `eval`, `set media reduced-motion`, `record`
     - `playground/determinism.css` — why this pass must run OUTSIDE its envelope
     - `/home/tom/projects/frontend-ai-examples/impeccable/cli/engine/engines/regex/detect-text.mjs` — bounce/bezier heuristic to port
     - `.context/praxis/research/frontend-quality-floor-and-budgets-research.md` — the three motion approaches
2. **qfb-4-2**: Wire the motion pass into the route as a separate non-deterministic pass.
   - Files: edit `.frameworks/frontend/routes/design/SKILL.md` (Phase 3 area) to run the motion pass separately from the determinism-governed screenshot gate, evaluate the manifest against the motion-axis budget cap, and surface it; behavioural-validation evidence.
   - Pattern: Keep it strictly segregated from the byte-identical screenshot gate (determinism.css zeroes motion); main-thread behavioural validation.
   - Validation: behavioural-validation evidence; `npm run test`.
   - Generator template: `coding/skill-implementation.md`.
   - Evaluator template: `evaluator/prompt.md` — Phase Behavioural-S.
   - Context files:
     - `.frameworks/frontend/routes/design/SKILL.md`
     - `playground/determinism.css` — the envelope boundary
     - qfb-4-1's script handoff
     - `.context/praxis/specs/frontend-framework/tasks/fr-6-1/evaluator/prompt.md`

**Gotchas**:
- `getAnimations()` only sees currently-active WAAPI/CSS animations — you must trigger the moment first; `rAF`/canvas motion is invisible to it. Note this limitation in the manifest.
- `determinism.css` is imported unconditionally by `playground.css` (line 7). Mitigation: serve the motion pass with a non-determinism stylesheet or an override layer that re-enables animation.

### Phase 5: Adversarial pre-read

**Goal**: A fresh-context reviewer hands the human a sharpened per-variant read before the (still human) commit.
**Complexity**: 4hr
**Dependencies**: Phase 4

**Tasks**:
1. **qfb-5-1**: Author the fresh-context reviewer subagent and wire it into the gate.
   - Files: create the reviewer subagent prompt (under the design route's task/agent structure) and edit `.frameworks/frontend/routes/design/SKILL.md` to dispatch it before the human commit; behavioural-validation evidence.
   - Pattern: The reviewer runs in a fresh context (cannot inherit the builder's optimism), consumes the floor findings + budget adherence + motion manifest, and returns a non-softenable per-variant read the parent surfaces verbatim; the human still owns the commit. Model the fresh-context / non-softenable-verdict discipline on Impeccable's `/home/tom/projects/frontend-ai-examples/impeccable/skill/agents/impeccable-finish-reviewer.md`. The subagent dispatch must be a first-level Task call (`conversational-vs-autonomous`).
   - Validation: behavioural-validation evidence (the pre-read surfaces, the human can override); `npm run test`.
   - Generator template: `coding/skill-implementation.md` — SKILL + subagent prompt authoring.
   - Evaluator template: `evaluator/prompt.md` — Phase Behavioural-S.
   - Context files:
     - `.frameworks/frontend/routes/design/SKILL.md`
     - `/home/tom/projects/frontend-ai-examples/impeccable/skill/agents/impeccable-finish-reviewer.md` — the fresh-context non-softenable-verdict archetype
     - qfb-2-1 / qfb-4-1 handoffs — the findings/manifest the pre-read consumes
     - `.context/praxis/specs/frontend-framework/tasks/fr-6-1/evaluator/prompt.md`

**Gotchas**:
- The pre-read must never read as a replacement for the human gate. Mitigation: the SKILL frames it explicitly as "sharpens, never replaces," and the human-commit node stays the sole gate.

### Phase 6: Frontend→brand feedback loop

**Goal**: A formal mechanism for proposing discovered budget/token pressure back to brand, with brand keeping authority.
**Complexity**: 4hr
**Dependencies**: Phases 1, 3

**Tasks**:
1. **qfb-6-1**: Formalize the proposal-back mechanism.
   - Files: edit `.frameworks/frontend/routes/design/SKILL.md` (the existing soft token-pressure edge, lines 18/152/168 read-only boundary) to define what a proposed pressure looks like, where it lands (a proposal artifact/location under the frontend context), and the frontend-proposes / brand-authors boundary; behavioural-validation evidence.
   - Pattern: The contract is the pivot — a proposal names the pressure against the contract's compiled values; brand adjudicates and regenerates. Frontend never writes brand artifacts. Main-thread behavioural validation.
   - Validation: behavioural-validation evidence; `npm run test`.
   - Generator template: `coding/skill-implementation.md`.
   - Evaluator template: `evaluator/prompt.md` — Phase Behavioural-S.
   - Context files:
     - `.frameworks/frontend/routes/design/SKILL.md` — the read-only brand boundary (lines 18/152/168)
     - the generated `design-contract.md` — the pivot the proposal references
     - `.context/brand/subjects/wp-component-editor/system/` — the brand target of the proposal (read-only reference)
     - `.context/praxis/specs/frontend-framework/tasks/fr-6-1/evaluator/prompt.md`

**Gotchas**:
- Brand authority is absolute; a proposal is not an edit. Mitigation: qfb-6-1 asserts the frontend writes only a proposal artifact, never a brand file, and the behavioural validation exercises the boundary.

## Diagram Impact

- `.context/praxis/diagrams/architecture/frontend-quality-floor-flow.md`: the primary diagram for this spec (prescriptive). Flip status `prescriptive → implemented` at spec close; touched conceptually by all phases (contract → floor → budget → motion → pre-read → feedback). No structural change expected during implementation.
- `.context/praxis/diagrams/architecture/frontend-framework-flow.md`: the parent flow. Tasks qfb-2-2, qfb-3-2, qfb-4-2 modify the design route it depicts at a high level; review for accuracy, likely no edit needed.

## Lesson Suggestions

- **Phase 1**: `schema-generation-invariant` (weight 3) — both tasks author a generator+freshness-test producing a committed artefact; the discipline (regenerate, never hand-edit; idempotence as proof) is directly load-bearing. `handoff-runtime-read` (weight 5) for qfb-1-2 — it re-touches qfb-1-1's generator, line numbers shift.
- **Phase 2**: `subprocess-injection-via-args-array` (weight 3) for qfb-2-1 — the wrapper shells to agent-browser and the detector. `inline-embedded-infra-copy-drifts` (weight 2) if `cli/` is vendored inline. `conversational-skill-validation-discipline` (weight 4) for qfb-2-2 — a conversational route SKILL edit.
- **Phase 3**: `handoff-runtime-read` + `schema-generation-invariant` for qfb-3-1 (re-touches the generator). `conversational-skill-validation-discipline` for qfb-3-2. `cross-source-schema-parity` (weight 5) for qfb-3-3 — the four-source pin-schema change is the canonical trigger.
- **Phase 4**: `subprocess-injection-via-args-array` for qfb-4-1. `conversational-skill-validation-discipline` for qfb-4-2.
- **Phase 5**: `conversational-skill-validation-discipline` + `conversational-vs-autonomous` (weight 4) for qfb-5-1 — the subagent dispatch must be first-level.
- **Phase 6**: `conversational-skill-validation-discipline` for qfb-6-1.
- **All phases**: `test-failures-never-out-of-scope` (weight 5) — green is green; no baseline-failing pass-through.

## NO_PRIOR_KNOWLEDGE_TEST Checklist

- [x] All patterns have file:line references from actual codebase — e.g. `scripts/generate-tokens.mjs:419-448` (`computeArtifacts`), `check-tokens-freshness.js:16-58` (exit codes), `design/SKILL.md:89-93` (Phase 3), `agent-browser/SKILL.md:116-120` (`eval`→JSON), impeccable `package.json:33` (`main` export).
- [x] No placeholders or TODOs — every task names concrete files to create/edit and the pattern file to follow.
- [x] Every task has an executable validation command — e.g. `npm run check:design-contract`, `npm run test -- scripts/design-floor.test.ts`, four-source parity grep.
- [x] Integration points mapped to specific files — package.json:17-18/23-24, commands.json validation block, design SKILL lines 81-99 / 136-144, library SKILL line 109, the four parity sources.
- [x] Gotchas documented with mitigation — `var(` skip → flatten DOM; deps-less degrade → pin+assert; determinism.css zeroes motion → separate pass; parser YAML subset → match `design-system.mjs`.
- [x] External dependencies have versions — `impeccable` deps `css-select@^7`, `css-tree@^3.2.1`, `htmlparser2@^12`, etc.; Node ≥22.18; `@material/material-color-utilities@0.4.0` already present.
- [x] Edge cases listed with test approaches — known-bad/known-good detector fixtures; idempotence (zero git-status); `getAnimations()` blind to rAF/canvas motion noted; out-of-box variant must pass the floor.
- [x] Template selections have rationale — `general.md` for node scripts, `skill-implementation.md` for route SKILL edits, each stated per task.
- [x] Context files reference actual codebase paths — every context entry is a verified path (brand system dir, playground infra, fr-6-1 evaluator, impeccable engine files).

## Codebase Patterns Identified

- **Generator + freshness test**: `scripts/generate-tokens.mjs` (pure `computeArtifacts` export, is-main write guard) + `scripts/check-tokens-freshness.js` (exit-1 stale / exit-2 computation-failed) + `scripts/generate-tokens.test.ts` (vitest shells the checker). Mirrored by the schema pipeline. This is the Phase 1 template.
- **Conversational-SKILL validation**: `.context/praxis/specs/frontend-framework/tasks/fr-6-1/evaluator/prompt.md` — main-thread behavioural validation with Phase Behavioural-S (record-vs-source, not re-execute), phase-gate verbatim grep, Pin-Parity phase. The template for every SKILL-edit task here.
- **Four-source pin parity**: templates canonical, SKILLs align; `design/SKILL.md:143-144`, `library/SKILL.md:109`, the two templates, spec Data Models.
- **Playground render surface**: `playground/playground.css` imports `determinism.css` (motion-zeroing) + `tokens.generated.css`; agent-browser gate uses fixed viewport 1280×800 + direct-URL navigation.
- **agent-browser scripting**: `eval "(() => { ... return JSON.stringify(...); })()"` for JS-in-page→JSON; `set media reduced-motion`, `record`, `wait --fn` available.

## Deviation Budget

**Expected deviations**: 3–4 across the 11 tasks.
**Reasoning**: Slightly above the 2-4/10 baseline. Two genuine unknowns concentrate risk: the flatten step (A1 — whether inlined computed styles feed the detector cleanly across arbitrary variants) and the contract's parser coexistence (A4). This is also the framework's first executable-script surface and its first cross-framework (frontend→brand) contract, both of which historically surface bounded in-scope fixes.

## Dependencies & Integration Points

**External dependencies**:
- `impeccable` (Apache-2.0): detector engine via `main` export `./cli/engine/detect-antipatterns.mjs`; runtime deps `css-select@^7`, `css-tree@^3.2.1`, `domutils@^4`, `fflate@^0.8.3`, `htmlparser2@^12`, `marked@^18`; Node ≥22.18. `puppeteer` optional — NOT needed (file-based scanning only).
- `@material/material-color-utilities@0.4.0`: already a devDependency (used by `generate-tokens.mjs`); no new install for the contract's value layer.

**Integration points**:
- `package.json:17-18` — add `generate:design-contract` / `check:design-contract` scripts next to the tokens pair; `package.json:23-24` — the `design:nav`/`design:dev` playground scripts the floor/motion passes run against.
- `.context/praxis/config/commands.json:2-15` — add `check-design-contract` to the validation block.
- `.frameworks/frontend/routes/design/SKILL.md` — Phase 2 (81-87), Phase 3 (89-93), Element 4 (136-144); the primary integration surface.
- `.frameworks/frontend/routes/library/SKILL.md:109` — pin-schema consumer (parity).
- Brand system dir `.context/brand/subjects/wp-component-editor/system/` — read-only compile source and Phase 6 proposal target.

## Risk Assessment

**High risk areas**:
- The flatten step (A1): if inlined computed styles don't feed the detector cleanly, Phase 2 falls back to agent-browser-eval-based contrast checks (forfeiting some borrowed rules). Mitigation: qfb-2-1 spikes it first with committed fixtures before the SKILL wiring in qfb-2-2.
- Detector deps-less degradation: silent 2-rule fallback. Mitigation: pin + a test that asserts a full-engine finding fires.

**Unknown complexity**:
- Whether `delight` can be budgeted meaningfully beyond motion + compositional boldness (A6, low confidence). We'll learn at qfb-3-2/qfb-4; if it proves too fuzzy, the axis stays declared-and-recorded but lightly graded.
- Whether the detector accepts an explicit design-system path or requires resolver-discovery. Resolve in qfb-2-1.

## Success Criteria

- [ ] The detector floor catches known fundamentals on a rendered bad variant and returns empty on a clean one, invoked against flattened DOM, never deps-less.
- [ ] `design-contract.md` regenerates deterministically from brand; `check:design-contract` fails on drift with the exit-1-vs-exit-2 contract intact; idempotent.
- [ ] Each fanned-out variant carries a five-axis budget declaration + direction-contract comment; the winner's `budget-profile` is on its pin with four-source parity holding.
- [ ] An out-of-box variant passes the floor while demonstrably spending the expressive budgets.
- [ ] The motion pass emits a deterministic manifest and evaluates it against the motion caps, outside the determinism envelope.
- [ ] The adversarial pre-read returns a per-variant read the human can override at the still-human commit gate.
- [ ] A discovered pressure can be proposed back to brand without the frontend authoring brand artifacts.
- [ ] All validations passing (type-check, lint, test, build); no regression in the shipped frontend routes.

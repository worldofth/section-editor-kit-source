# Implementation Plan: Frontend Flow Restructure

**Spec**: `.context/praxis/specs/frontend-flow-restructure/spec.md`
**Created**: 2026-08-17
**Complexity**: ~16hr aggregate across 9 phases (largest single spec-restructure to date; reopens two closed governing specs)

## Approach

We migrate the render surface to **Astro in build-then-serve mode**: author `.astro` components and per-variant pages, run `astro build` to emit static `.html` into a `dist/` output, and point the existing gate scripts at that built output. This is the load-bearing decision of the plan, and it is chosen deliberately over an Astro dev-server-direct model.

We're using build-then-serve because:
- It preserves the gate's two hardest-won assumptions verbatim: a served URL still maps 1:1 onto an **on-disk `.html` file** (now in `dist/`), which is exactly what `scripts/design-motion.mjs` depends on for its sibling temp-writes (`design-motion.mjs` `urlToLocalPath`/`prepareMotionCaptureHtml`), and the output is **static with no client JS**, which keeps screenshots deterministic (Astro ships zero JS for the plain-`class`/`<slot>` subset we've fenced ourselves to).
- Composition and slots resolve at **build time**, so the flattened DOM the floor walks (`design-floor.mjs` `querySelectorAll('*')` + `getComputedStyle` + strip-linked-stylesheets) is a normal static document, not a hydrated component tree.
- It keeps the token layer injection unchanged: built pages link the same generated `playground.css`/`tokens.generated.css` chain at first paint.

### Alternatives Considered

- **Astro dev-server-direct (serve `src/pages/*.astro` at clean routes)**: Rejected. The served route has no on-disk `.html` at the served path, so `design-motion.mjs`'s sibling-write logic breaks; the dev server also injects an HMR client script, muddying determinism. Build-then-serve sidesteps both.
- **Keep raw standalone HTML, add a bespoke include step**: Rejected in the spec (research: a custom include-plugin can't express true swappable slots, the load-bearing requirement).
- **Vue SFC / web components**: Rejected in the spec (SPA runtime costs addressability + determinism; Shadow-DOM slots can't carry Tailwind).

## Implementation Phases

### Phase 1: Astro Playground Foundation

**Goal**: Migrate `playground/` to Astro build-then-serve and prove the visual gate survives before any route is touched.
**Complexity**: 12hr (phase)
**Dependencies**: None

**Tasks**:

1. **ffr-1-1**: Install Astro, scaffold the Astro playground project (components/pages structure, `astro.config` with output to a served `dist/`, port pinned to 5173 to match the scripts), and preserve the token + determinism layers. Prove a placeholder page builds, is direct-URL addressable, and screenshots byte-identical via agent-browser.
   - Files: new `playground/` Astro project files; `playground/vite.config.ts` (`playground/vite.config.ts:17-28`) reconciled or replaced by `astro.config.mjs`; keep `playground/playground.css` (`@import` chain to `../src/styles/tokens.generated.css`) and `playground/determinism.css:30-38` intact and linked from built pages.
   - Pattern: preserve the token/determinism contract documented in `.frameworks/frontend/routes/design/SKILL.md:34`; mirror the current placeholder shape at `playground/website/placeholder-page/placeholder-variant.html`.
   - Validation: `npm run build` (astro build) succeeds; `npx astro preview` (or `npm run design:dev`) serves; agent-browser screenshots of an unchanged page are byte-identical across two captures.
   - Generator template: `generator/general.md` — TS/config + build-tool work, no JSX components or praxis prose.
   - Evaluator template: `evaluator/prompt.md` — runs build + browser determinism check via the task's `validations`.
   - Context files:
     - `playground/vite.config.ts` — current dev-server config being replaced/reconciled
     - `playground/playground.css` — token-layer `@import` chain to preserve
     - `playground/determinism.css` — the animation/transition neutralisation to preserve and keep regex-matchable
     - `playground/website/placeholder-page/placeholder-variant.html` — current on-disk variant contract
     - `.frameworks/frontend/routes/design/SKILL.md` — Context Loading step 7 documents the infra contract the gate drives
     - `.context/praxis/research/frontend-flow-restructure-research.md` — the PRESERVE/BREAK lists (section 2)

2. **ffr-1-2**: Rework `scripts/generate-playground-nav.mjs` for the built-output model and the deeper altitude nesting, and update its expectations.
   - Files: `scripts/generate-playground-nav.mjs` (currently `.html` extension filter + fixed 3-level scan at `:37-42`, `:58-67`, hard-coded hrefs at `:85`); its Vitest coverage.
   - Pattern: keep the "regenerate, never hand-edit" invariant; scan the built `dist/` tree.
   - Validation: `npm run design:nav` regenerates the index without error; `npm run test -- scripts/` green.
   - Generator template: `generator/general.md` — Node build script.
   - Evaluator template: `evaluator/prompt.md` — test + script-run validation.
   - Context files:
     - `scripts/generate-playground-nav.mjs` — the script being reworked
     - `.context/praxis/research/frontend-flow-restructure-research.md` — nav-scan break points (section 2)

3. **ffr-1-3**: Rework `scripts/design-floor.mjs` for built Astro pages (navigate by direct built-`.html` URL; flatten still yields a standalone document) and update `scripts/design-floor.test.ts`.
   - Files: `scripts/design-floor.mjs` (`:130-158`, `:214-226`); `scripts/design-floor.test.ts` (`:43-44` standalone-`.html` fixtures).
   - Validation: `npm run test -- scripts/design-floor.test.ts` green; `node scripts/design-floor.mjs <built-page-url>` returns a findings array against a built page.
   - Generator template: `generator/general.md`.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `scripts/design-floor.mjs`, `scripts/design-floor.test.ts` — module + spec being reworked

4. **ffr-1-4**: Rework `scripts/design-motion.mjs` — the riskiest integration — for built output, and update `scripts/design-motion.test.ts`.
   - Files: `scripts/design-motion.mjs` (URL→on-disk-file `urlToLocalPath` `:761-764`; single-`playground.css`-link fetch/rewrite `:742-758`,`:787-804`; determinism-rule strip `:719-740`; sibling temp-write `:801-809`); `scripts/design-motion.test.ts` (`:165,172-173,177` hard-coded `playground/website/home/variant-a.html`).
   - Pattern: with build-then-serve the served URL maps to a `dist/` `.html` file, so the sibling-write model is preserved; update the path math for `dist/` + altitude depth.
   - Validation: `npm run test -- scripts/design-motion.test.ts` green; `node scripts/design-motion.mjs <built-page-url>` returns a motion manifest against a built page.
   - Generator template: `generator/general.md`.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `scripts/design-motion.mjs`, `scripts/design-motion.test.ts` — module + spec being reworked
     - `.context/praxis/research/frontend-flow-restructure-research.md` — the on-disk-sibling break analysis (section 2)

**Gotchas**:
- Astro's default dev port is 4321; the scripts hard-code `http://localhost:5173`. Pin Astro to 5173 (config) OR update the port in the scripts and `design/SKILL.md` — pick config-pinning to avoid touching the scripts' URL constants.
- Astro dev injects an HMR client script; use `astro build` + preview for the gate so captures are pure static output (the whole reason for build-then-serve).
- The determinism CSS must remain a **regex-matchable** rule in the built stylesheet (`design-motion.mjs` `DETERMINISM_RULE_RE` strips it to escape it) — confirm the build doesn't minify it out of shape.
- **Phase-1 boundary is the go/no-go gate** (spec Review Triggers): if ffr-1-4 can't be made green at acceptable cost, stop and rethink before Phase 2.

### Phase 2: Composition & Altitude Architecture

**Goal**: Author the composition-and-reference conventions, validate them live, and record the architecture narrative in both specs.
**Complexity**: 8hr (phase)
**Dependencies**: Phase 1

**Tasks**:

1. **ffr-2-1**: Author a new framework reference doc `.frameworks/frontend/references/composition-model.md` — page→section→element via swappable, re-pointable Astro slots; the altitude folder structure (pages/sections/elements; elements design-only); the two-tree split (rendered in the Astro tree, durable text in `.context/`) and its link key; restyle-propagates-by-reference.
   - Files: new `.frameworks/frontend/references/composition-model.md`; cross-link from `.frameworks/frontend/references/context-consumption.md`.
   - Pattern: match the prose conventions of `.frameworks/frontend/references/context-consumption.md`.
   - Validation: markdown structural review; internal cross-references resolve.
   - Generator template: `generator/praxis-reference-or-template-authoring.md` — authoring a framework reference doc.
   - Evaluator template: `evaluator/prompt.md` (markdown-only variant applies internally).
   - Context files:
     - `.frameworks/frontend/references/context-consumption.md` — sibling reference doc pattern
     - `.context/praxis/specs/frontend-flow-restructure/spec.md` — Architecture Overview + Data Models
     - `.frameworks/frontend/references/communication-style.md` — prose conventions

2. **ffr-2-2**: Validate the composition model with a live playground example — build a real page that references a section that references an element, swap a child variant by re-pointing a slot, and confirm restyle-propagates-by-reference via agent-browser.
   - Files: example `.astro` components/pages under the Phase-1 Astro tree (throwaway/example scope).
   - Validation: `astro build` + agent-browser: re-pointing a slot changes the rendered child; editing a child's style propagates to the page render.
   - Generator template: `generator/general.md` — Astro authoring + browser validation, not praxis prose.
   - Evaluator template: `evaluator/prompt.md` — browser spot-check via `validations`.
   - Context files:
     - `.frameworks/frontend/references/composition-model.md` — the conventions being validated (produced by ffr-2-1)
   - Notes: validates AVL A2 (recomposition automatic-by-reference) and A6 (re-pointable slot mechanism). This proof gates the Phase-3 schema lock.

3. **ffr-2-3**: Record the composition/altitude/two-tree architecture narrative in both governing specs' Architecture Overview sections (reopening both), without yet touching the pin-schema Data Models (Phase 3 owns those).
   - Files: `.context/praxis/specs/frontend-framework/spec.md` Architecture; `.context/praxis/specs/frontend-quality-floor-and-budgets/spec.md` Architecture; note the reopened status.
   - Validation: markdown structural review; both specs consistently describe the new architecture.
   - Generator template: `generator/skill-implementation.md` — praxis markdown/YAML authoring.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `.context/praxis/specs/frontend-framework/spec.md`, `.context/praxis/specs/frontend-quality-floor-and-budgets/spec.md` — the two specs
     - `.frameworks/frontend/references/composition-model.md` — canonical narrative to mirror

### Phase 3: Pin-Schema Graph Migration

**Goal**: Migrate the pin schema to the graph model byte-symmetric across all six parity sources, in one lockstep change.
**Complexity**: 4hr (phase)
**Dependencies**: Phase 2

**Tasks**:

1. **ffr-3-1**: Migrate the pin schema across all six byte-symmetric sources in a single change: add section/element reference keys and the two-tree link key, reconcile altitude-as-folder with the `pin-id` scheme, split pin files across the two trees, and fix the pre-existing five-vs-six-keys drift.
   - Files (all six, lockstep): `.context/praxis/specs/frontend-framework/spec.md` Data Models; `.context/praxis/specs/frontend-quality-floor-and-budgets/spec.md` Data Models; `.frameworks/frontend/templates/pin-meta.yaml`; `.frameworks/frontend/templates/pin-rationale.md`; `.frameworks/frontend/routes/design/SKILL.md` Element 4 (fix "five keys" at `:113` vs "six keys" at `:156`); `.frameworks/frontend/routes/library/SKILL.md` Element 3.
   - Pattern: the anchor-split discipline — original keys anchor to the framework spec, `budget-profile` to the quality-floor spec, new reference/link keys to *this* spec; templates are canonical, SKILLs align to templates.
   - Validation: byte-symmetric parity audit across all six sources (evaluator parity check); `rg` for each key across all six returns consistent shapes.
   - Generator template: `generator/cross-source-schema-parity-briefing.md` (+ `generator/cross-source-parity-table.md` for the reconciliation table) — the purpose-built six-source migration templates.
   - Evaluator template: `evaluator/prompt.md` — parity-audit variant applies internally.
   - Context files:
     - `.frameworks/frontend/templates/pin-meta.yaml`, `.frameworks/frontend/templates/pin-rationale.md` — canonical templates
     - `.frameworks/frontend/routes/design/SKILL.md` (Element 4, `:152-160`), `.frameworks/frontend/routes/library/SKILL.md` (Element 3) — the two SKILL sources
     - `.context/praxis/research/frontend-flow-restructure-research.md` — the six-source enumeration + anchor split (section 3)

### Phase 4: content-hierarchy Route

**Goal**: Extract the text-only stage into its own `content-hierarchy` route (page-only).
**Complexity**: 4hr (phase)
**Dependencies**: Phase 2

**Tasks**:

1. **ffr-4-1**: Author the new `content-hierarchy` route SKILL (text-only, page-only; the current wireframe route's priority-guide half), and register it in the route catalogue.
   - Files: new `.frameworks/frontend/routes/content-hierarchy/SKILL.md`; update `.frameworks/frontend/routes.md`; the priority-guide half of `.frameworks/frontend/routes/wireframe/SKILL.md` is the source of the content stage; template `.frameworks/frontend/templates/priority-guide.md` stays owned here.
   - Pattern: mirror the phase-gated conversational shape and Context Loading of `.frameworks/frontend/routes/sitemap/SKILL.md`.
   - Validation: markdown structural review; route dispatches from `routes.md`; boundaries state text-only + page-only.
   - Generator template: `generator/skill-implementation.md` — new praxis route SKILL authoring.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `.frameworks/frontend/routes/wireframe/SKILL.md` — the priority-guide half being extracted
     - `.frameworks/frontend/routes/sitemap/SKILL.md` — sibling conversational-route shape
     - `.frameworks/frontend/templates/priority-guide.md` — the content-stage template
     - `.frameworks/frontend/routes.md` — catalogue to register into

### Phase 5: Rendered wireframe Route

**Goal**: Rewrite `wireframe` to render neutral-token grayscale variants into the Astro playground, cheap and divergent.
**Complexity**: 8hr (phase)
**Dependencies**: Phases 3, 4

**Tasks**:

1. **ffr-5-1**: Rewrite the `wireframe` route SKILL to render neutral-token (restrained-every-axis) grayscale variants into the Astro playground at low fidelity — deliberately omitting the detector floor, motion pass, expressive-budget apparatus, and adversarial pre-read — writing loose ideas into altitude `wireframes/` folders, with bidirectional-loop support. Retire the `page-scaffold.md` template's textual-layout role.
   - Files: `.frameworks/frontend/routes/wireframe/SKILL.md` (rewrite; currently asserts "Does not render HTML variants or touch the `playground/` tree" at `:167`); retire `.frameworks/frontend/templates/page-scaffold.md`; update `.frameworks/frontend/routes.md` description.
   - Pattern: reuse the design route's playground-drive + agent-browser mechanics (`.frameworks/frontend/routes/design/SKILL.md` Phase 2), minus the floor/motion/budget/adversarial apparatus; neutral tokens = the `restrained` level of every expressive axis from the live `design-contract.md`.
   - Validation: markdown structural review; agent-browser spot-check that a wireframe variant renders grayscale/neutral into the Astro playground.
   - Generator template: `generator/praxis-route-update.md` — rewriting an existing praxis route SKILL.
   - Evaluator template: `evaluator/prompt.md` (browser-roadtest variant applies internally for the render spot-check).
   - Context files:
     - `.frameworks/frontend/routes/wireframe/SKILL.md` — the route being rewritten
     - `.frameworks/frontend/routes/design/SKILL.md` — playground-drive mechanics to reuse (Phase 2 / Element 3)
     - `.frameworks/frontend/references/composition-model.md` — altitude folders + Astro conventions
     - `.frameworks/frontend/templates/page-scaffold.md` — the template being retired

### Phase 6: design Route Rework

**Goal**: Rework `design` to consume selected wireframe ideas, apply style via the composition model, and pin into the graph schema.
**Complexity**: 10hr (phase)
**Dependencies**: Phases 3, 5

**Tasks**:

1. **ffr-6-1**: Rework the `design` route SKILL to take selected wireframe ideas as starting variants (instead of a textual scaffold), apply visual style via the Astro composition model, pin into altitude-keyed `design/` folders under the graph pin schema, and support the bidirectional loop back to wireframe.
   - Files: `.frameworks/frontend/routes/design/SKILL.md` (Context Loading step 5 wireframe-ingestion, Phase 2 fan-out, Phase 4 pin-write, Element 4 pin schema).
   - Pattern: preserve the see→react→refine gate structure and the human-selects-the-reference gate; swap the render primitive to Astro `.astro` variants; pin per the Phase-3 graph schema.
   - Validation: markdown structural review; full agent-browser gate spot-check (fan-out → screenshot → compare → pin) on Astro built output.
   - Generator template: `generator/praxis-route-update.md` — rewriting an existing praxis route SKILL.
   - Evaluator template: `evaluator/prompt.md` (browser-roadtest variant internally).
   - Context files:
     - `.frameworks/frontend/routes/design/SKILL.md` — the route being reworked
     - `.frameworks/frontend/references/composition-model.md` — Astro conventions + altitude
     - `.frameworks/frontend/templates/pin-meta.yaml`, `.frameworks/frontend/templates/pin-rationale.md` — the migrated pin schema (Phase 3)

2. **ffr-6-2**: Update `design/adversarial-pre-read.md`'s input contract to reference the Astro variant primitive and the built-output path shape.
   - Files: `.frameworks/frontend/routes/design/adversarial-pre-read.md` (`:17` `{target}/{page}/{variant}.html` open reference; input contract `:5-14`).
   - Validation: markdown structural review; the four-input contract matches the reworked design route's handover.
   - Generator template: `generator/praxis-reference-or-template-authoring.md` — reviewer-prompt authoring.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `.frameworks/frontend/routes/design/adversarial-pre-read.md` — the reviewer prompt being updated
     - `.frameworks/frontend/routes/design/SKILL.md` — the dispatching route (produced/updated by ffr-6-1)

### Phase 7: init Route Rework

**Goal**: Rescaffold `init` for the altitude structure + the Astro playground project, updating the drift-guarded inline mirrors.
**Complexity**: 4hr (phase)
**Dependencies**: Phases 1, 3

**Tasks**:

1. **ffr-7-1**: Rework the `init` route SKILL to scaffold the altitude structure (pages/sections/elements; elements design-only) plus the Astro playground project, and update the inline drift-guarded mirrors of the now-Astro playground infra (Step 3, Files 1–5).
   - Files: `.frameworks/frontend/routes/init/SKILL.md` (Step 2 scaffold `:102`; File 1 placeholder variant `:118-153`; Files 2–5 inline infra mirrors `:157-437`; verification/report `:476,498,508`).
   - Pattern: the inline mirrors must byte-match the real Phase-1 Astro infra files (the DRIFT-GUARD lockstep at `init/SKILL.md:112`).
   - Validation: markdown structural review; a dry `/frontend init` scaffolds the altitude tree + a buildable Astro placeholder; inline mirrors match the real files.
   - Generator template: `generator/praxis-route-update.md` — rewriting an existing praxis route SKILL with embedded infra.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `.frameworks/frontend/routes/init/SKILL.md` — the route being reworked
     - the Phase-1 Astro infra files (the real sources the inline mirrors must match)
     - `.frameworks/frontend/references/composition-model.md` — the altitude structure to scaffold

### Phase 8: Support Routes — library + sitemap

**Goal**: Make `library` graph-aware (light v1) and align `sitemap` page ids with the `pages/` directories.
**Complexity**: 3hr (phase)
**Dependencies**: Phases 3, 6

**Tasks**:

1. **ffr-8-1**: Make the `library` route graph-aware — read the graph pin schema, surface the reference mechanism, and explicitly defer (and log as deferred) the rich browse-across-altitudes UI.
   - Files: `.frameworks/frontend/routes/library/SKILL.md` (Context Loading `:31`, Element 1 grouping `:91-97`, reuse-by-path-reference `:71,105`).
   - Validation: markdown structural review; library reads the migrated pin schema and states the v1 scope + deferral.
   - Generator template: `generator/praxis-route-update.md`.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `.frameworks/frontend/routes/library/SKILL.md` — the route being reworked
     - `.frameworks/frontend/templates/pin-meta.yaml` — the migrated schema it consumes
     - `.frameworks/frontend/references/composition-model.md` — the graph/reference model

2. **ffr-8-2**: Touch up the `sitemap` route so its `page` ids key the new `pages/{page}/` directories.
   - Files: `.frameworks/frontend/routes/sitemap/SKILL.md` (Element 4 page-id join `:136`; boundary `:162`).
   - Validation: markdown structural review; page ids consistently key `pages/` across sitemap, content-hierarchy, wireframe, design.
   - Generator template: `generator/praxis-route-update.md`.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `.frameworks/frontend/routes/sitemap/SKILL.md` — the route being touched up
     - `.frameworks/frontend/references/composition-model.md` — the altitude/page-id keying

### Phase 9: Diagrams, Cross-Spec Reconciliation & Closure

**Goal**: Update both flow diagrams, reconcile the two governing specs, and close.
**Complexity**: 4hr (phase)
**Dependencies**: Phases 6, 7, 8

**Tasks**:

1. **ffr-9-1**: Update both frontend flow diagrams to the three-stage/altitude/Astro shape (reopening them from `implemented`).
   - Files: `.context/praxis/diagrams/architecture/frontend-framework-flow.md` (status `:4`, flow `:40-113`); `.context/praxis/diagrams/architecture/frontend-quality-floor-flow.md` (status `:6`, fan-out/flatten nodes `:51-96`).
   - Validation: mermaid renders; nodes/edges reflect content-hierarchy⇄wireframe⇄design + altitude + Astro.
   - Generator template: `generator/praxis-reference-or-template-authoring.md` — diagram/markdown authoring.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `.context/praxis/diagrams/architecture/frontend-framework-flow.md`, `.context/praxis/diagrams/architecture/frontend-quality-floor-flow.md` — the diagrams to update
     - `.frameworks/frontend/references/composition-model.md` — the new shape

2. **ffr-9-2**: Reconcile the two governing specs — restate the quality-floor↔framework relationship (the quality-floor spec had promised not to reopen the framework spec), reconcile acceptance across both, and write the closure disposition for this spec.
   - Files: `.context/praxis/specs/frontend-quality-floor-and-budgets/spec.md` (relationship note `:9`); `.context/praxis/specs/frontend-framework/spec.md` closure; `.context/praxis/specs/frontend-flow-restructure/spec.md` closure disposition; move the active.yaml entry to completed.yaml at closure.
   - Validation: markdown structural review; both specs consistently describe the reopened-and-reconciled relationship; closure disposition records the trajectory decision durably.
   - Generator template: `generator/skill-implementation.md` — praxis spec markdown authoring.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `.context/praxis/specs/frontend-quality-floor-and-budgets/spec.md`, `.context/praxis/specs/frontend-framework/spec.md` — the two specs to reconcile
     - `.context/praxis/specs/frontend-flow-restructure/spec.md` — this spec's closure section

## Diagram Impact

- `.context/praxis/diagrams/architecture/frontend-framework-flow.md`: rewritten by **ffr-9-1** (three-stage pipeline, altitude, Astro); conceptually driven by Phases 4/5/6.
- `.context/praxis/diagrams/architecture/frontend-quality-floor-flow.md`: updated by **ffr-9-1** (fan-out/flatten nodes reflect Astro built output; floor/motion stay design-only).

## Lesson Suggestions

- **Phase 1**: `bundle-rebuild-precondition-for-typescript-regressions` — the rendered surface executes built output, not source; the gate must screenshot the `astro build` result, and freshness is confirmed on the built artefact (direct parallel to the plugin-bundle-rebuild discipline).
- **Phase 3**: `cross-source-schema-parity` (weight 5) — THE lesson for the six-source byte-symmetric pin migration and its anchor split; `enumerate-then-reconcile-for-completeness-contracts` — the migration must reconcile every key form across all six sources row-by-row, not sample.
- **Phase 5**: `conversational-skill-validation-discipline` — the wireframe route is a conversational SKILL; any behavioural validation must run main-thread, not as a subagent dispatch; `deterministic-dispatch-vs-dynamic-execution` — keep the route's dispatch decision separate from the dynamic playground drive.
- **Phase 6**: `conversational-skill-validation-discipline` — same, for the design route; `content-equality-dirty-tracking-neuters-force-refresh` — watch re-emit-the-same-value affordances if the design route gains a refresh/re-point control.
- **Phase 7**: `inline-embedded-infra-copy-drifts-without-a-seed-directory` — init mirrors the playground infra inline with no automated sync; the drift-guard lockstep must be honoured; `schema-generation-invariant` — the nav is a generated artefact, regenerate rather than hand-edit.
- **Phase 9**: `spec-trajectory-decisions-in-spec-durable-records` — the reopen-both-closed-specs decision and its reconciliation must be written into spec.md durable records, not left in handoffs; `cross-source-schema-parity` — acceptance reconciliation across both specs.

## NO_PRIOR_KNOWLEDGE_TEST Checklist

- [x] All patterns have file:line references from actual codebase (playground infra, gate scripts, route SKILLs, pin sources all cited with paths/lines)
- [x] No placeholders or TODOs in implementation steps
- [x] Every task has an executable validation command (`npm run build`, `npm run test -- scripts/...`, `npm run design:nav`, agent-browser spot-checks) or a structural-review gate for markdown tasks
- [x] Integration points mapped to specific files (six-source parity list; init inline mirrors; the two diagrams)
- [x] Gotchas documented with mitigation (Astro port, HMR-vs-build determinism, determinism-rule regex, sibling-write via built output)
- [x] External dependencies specified (Astro — NOT currently installed; install in ffr-1-1)
- [x] Edge cases noted (determinism byte-identical captures; re-pointable slot swap; propagation-by-reference)
- [x] Template selections have rationale (per task)
- [x] Context files reference actual codebase paths (verified to exist)

## Codebase Patterns Identified

- **Praxis route SKILLs**: phased conversational dialogue with explicit user-approval gates, Context-Loading-on-startup, runtime-re-read-the-live-file discipline — see `.frameworks/frontend/routes/design/SKILL.md` and `sitemap/SKILL.md`.
- **Gate scripts**: URL-owned navigation + DOM-flatten (`design-floor.mjs`) and fetch-rewrite-sibling-write (`design-motion.mjs`); regenerate-not-hand-edit nav (`generate-playground-nav.mjs`).
- **Generated-artefact freshness**: `generate:tokens`/`check:tokens`, `generate:design-contract`/`check:design-contract` — generator emits, freshness test enforces.
- **Six-source pin parity**: templates canonical, SKILLs align, specs anchor-split — `design/SKILL.md` Element 4, `library/SKILL.md` Element 3, `pin-meta.yaml`, `pin-rationale.md`, both specs' Data Models.
- **Drift-guarded inline mirrors**: `init/SKILL.md` embeds the five playground infra files inline with a DRIFT-GUARD lockstep note.

## Deviation Budget

**Expected deviations**: 4–6 across ~15 tasks (above the 2–4/10 baseline).
**Reasoning**: Phase 1's Astro integration carries the most unknowns (build-vs-dev determinism, the motion script's on-disk-sibling model, port/HMR specifics) — the spike is expected to surface course-corrections. The six-source schema migration is high-friction but well-bounded. Route rewrites are lower-risk markdown authoring.

## Dependencies & Integration Points

**External dependencies**:
- `astro@latest`: the render primitive; NOT currently installed (`package.json` has no astro dep). Installed in ffr-1-1. Pin the version at install time and record it.

**Integration points**:
- `scripts/design-floor.mjs`, `scripts/design-motion.mjs`, `scripts/generate-playground-nav.mjs`: the gate scripts, reworked in Phase 1.
- The six pin-schema sources: migrated in lockstep in Phase 3.
- `init/SKILL.md:112-437`: the drift-guarded inline infra mirrors, updated in Phase 7.
- `package.json` scripts `design:nav`/`design:dev`: reconciled to the Astro build-then-serve flow in Phase 1.

## Risk Assessment

**High risk areas**:
- Phase 1 `design-motion.mjs` rework — mitigated by build-then-serve (preserves the on-disk-`.html` sibling-write model) and gated by the Phase-1 go/no-go review.
- Six-source byte-symmetric migration — mitigated by the purpose-built cross-source-parity generator + parity-audit evaluator and the weight-5 lesson.

**Unknown complexity**:
- Exact Astro project layout and the built-output path math for the deeper altitude nesting — resolved empirically in ffr-1-1/1-2 and validated in ffr-2-2 before the schema locks in Phase 3.
- Whether wireframe renders reuse design's Astro conventions or a lighter variant — resolved in ffr-5-1 against the ffr-2-1 conventions doc.

## Success Criteria

- [ ] Three routes exist and are correctly scoped (content-hierarchy text-only/page-only; wireframe rendered/neutral-token; design styled), with non-enforced bidirectional movement documented.
- [ ] In the playground, a page references a section references an element; re-pointing a slot swaps the rendered variant; restyling a child propagates by reference.
- [ ] The altitude folder structure scaffolds from `init`; rendered artefacts live in the Astro tree, durable text in `.context/`, bound by the link key.
- [ ] The visual gate runs end-to-end on Astro built output with determinism intact byte-for-byte.
- [ ] The pin schema holds byte-symmetric across all six sources under the parity audit; the five-vs-six-keys drift is fixed.
- [ ] Both flow diagrams and both governing specs are reconciled to the new shape.
- [ ] All validations passing; no regression in the gate scripts' Vitest suites.

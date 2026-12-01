# Full-Spec Review: frontend-flow-restructure

## Executive Summary

`frontend-flow-restructure` is a coherent, complete, and unusually well-disciplined nine-phase spec that restructured the frontend framework's render-and-explore pipeline into three bidirectional stages (`content-hierarchy` → `wireframe` → `design`), migrated the render primitive from plain-Vite static HTML to an Astro build-then-serve project constrained to the static plain-`class`/`<slot>` subset, promoted altitude (`pages/`/`sections/`/`elements/`) to a first-class folder dimension, and evolved the pin from a flat four-file directory into a graph node with two new keys (`child-references`, `render-link`) held byte-symmetric across six parity sources. All four mechanical gates are green at HEAD (2123/2123 tests, including the three load-bearing Phase-1 gate-script specs), the six-source parity contract holds under an independent re-grep, the Astro determinism evidence is internally coherent, both flow diagrams parse and tell the new story, and the Closure Disposition is substantive — recording the reopen-two-closed-specs trajectory decision, the reconciliation across four surfaces, and a criterion-by-criterion acceptance walk. No Critical or High findings survived verification across all nine phases. The spec is ready to leave `active.yaml`.

## Changes Overview

File inventory from `git diff 4203c5c6~1..HEAD --stat` (spec's first commit through HEAD), excluding the `tasks/`, `progress/`, and `reviews/` bookkeeping trees:

| File | Changes | Assessment |
|------|---------|------------|
| `.frameworks/frontend/routes/init/SKILL.md` | +610 / heavy | PASS — altitude scaffold + drift-guarded Astro infra mirrors |
| `.frameworks/frontend/routes/content-hierarchy/SKILL.md` | +166 (new) | PASS — text-only, page-only stage |
| `.frameworks/frontend/routes/wireframe/SKILL.md` | ±146 | PASS — rendered grayscale-variant rewrite |
| `.frameworks/frontend/routes/design/SKILL.md` | ±112 | PASS — Astro composition, altitude-keyed pin write |
| `.frameworks/frontend/references/composition-model.md` | +138 (new) | PASS — page→section→element slots, two-tree split |
| `.frameworks/frontend/routes/library/SKILL.md` | ±40 | PASS — graph-aware read-location |
| `.frameworks/frontend/routes/sitemap/SKILL.md` | ±7 | PASS — page ids key `pages/` dirs |
| `.frameworks/frontend/routes/design/adversarial-pre-read.md` | ±8 | PASS — Astro input contract |
| `.frameworks/frontend/routes.md` | ±12 | PASS — six routes, init entry repointed to altitude folders |
| `.frameworks/frontend/templates/pin-meta.yaml` | ±46 | PASS — eight-key canonical schema |
| `.frameworks/frontend/templates/pin-rationale.md` | ±19 | PASS — eight-key schema |
| `.frameworks/frontend/templates/page-scaffold.md` | −39 (deleted) | PASS — retired textual-layout half |
| `.frameworks/frontend/templates/priority-guide.md` | ±5 | PASS |
| `.context/praxis/specs/frontend-framework/spec.md` | ±71 | PASS — reconciled, reopened |
| `.context/praxis/specs/frontend-quality-floor-and-budgets/spec.md` | ±41 | PASS — reconciled, no-reopen promise superseded |
| `.context/praxis/specs/frontend-flow-restructure/spec.md` | +162 | PASS — Closure Disposition added |
| `.context/praxis/diagrams/architecture/frontend-framework-flow.md` | ±95 | PASS — three-stage/altitude/Astro, parses |
| `.context/praxis/diagrams/architecture/frontend-quality-floor-flow.md` | ±59 | PASS — parses |
| `scripts/generate-playground-nav.mjs` | ±272 | PASS — recursive built-`dist/` scan, 14 tests green |
| `scripts/design-motion.mjs` | ±102 | PASS — served-model retarget, 26 tests green |
| `scripts/design-floor.mjs` | ±31 | PASS — near-no-op, 3 tests green |
| `scripts/generate-playground-nav.test.ts` | +198 (new) | PASS |
| `scripts/design-motion.test.ts` | ±95 | PASS |
| `playground/astro.config.mjs` | +87 (new) | PASS — build-then-serve, `build.format:'file'` |
| `playground/src/**` (`.astro`, components) | +131 (new) | PASS — static-subset placeholder |
| `playground/vite.config.ts`, `playground/index.html` | −78 (deleted) | PASS — retired Vite/static-slab surface |
| `playground/.gitignore`, `determinism.css`, `playground.css` | ±21 | PASS |
| `.context/praxis/templates/**` (composition-diagram, deviation, evaluator, generator/diagram-authoring, handoff) | +~300 | PASS — new `diagram-authoring.md`, override machinery |
| `.context/praxis/lessons/**` (index + 3 lesson files) | +53 | PASS — two lessons authored, one applied |
| `package.json`, `package-lock.json`, `eslint.config.js`, `tsconfig.node.json` | large (lockfile) | PASS — Astro deps; type-check/lint green |

53 files changed, +11811 / −6025. All PASS.

## What's Good

- **The parity contract is real and holds.** The eight-key pin schema (`page`, `altitude`, `variant-basis`, `interactivity-flags`, `provenance`, `budget-profile`, `child-references`, `render-link`) is described identically across its four canonical carriers (both pin templates, `design` and `library` SKILLs), with the two governing specs anchoring their own key subsets and cross-referencing the rest by an explicit, consistently-stated three-way anchor split. An independent per-key `rg -Fc` sweep and an underscored-variant anti-grep reproduce the audit with zero drift.
- **Substrate migration was proven before it was trusted.** Phase 1 stood up Astro behind a genuine human-decision go/no-go gate, with the reviewer independently reproducing the byte-identical determinism md5 and live floor/motion runs. The three gate-script Vitest specs are green at HEAD — this is not a docs-only spec, and the mechanical backstop is intact.
- **Coordination-note discipline is exemplary.** Every out-of-scope drift was surfaced as a greppable `COORDINATION-NOTE (open):` line, carried forward across phases with verbatim origin text, and dispositioned to closure. No live open note survives in `.frameworks/`.
- **The trajectory decision is durably recorded.** Reopening two closed specs and voiding the quality-floor spec's own no-reopen promise is written into the Closure Disposition (not only handoffs), and the quality-floor Problem Statement frames the retired promise as superseded history rather than asserting it as current truth — exactly what `spec-trajectory-decisions-in-spec-durable-records` prescribes.
- **Process friction fell monotonically.** Phases 1–3 documentation reflections are dense with AVL/deviation/coordination-note hesitation; Phases 6–9 read "friction-free." The Astro substrate hazards were internalised into a stable house pattern (empty-`context[]` + runtime-read; "curl exit 7 is the success signal") by Phase 5–6.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None. No cross-phase inconsistency, completeness gap, or boundary problem rose to High. The six-source parity, the altitude write-path, the determinism evidence, the diagram content, the Closure Disposition, and the closure boundary all verified clean.

### Medium (M)

None. The candidate Medium items from phase reviews (Phase 1 M1 — AVL A1 still Pending after GO; Phase 3 M1 — coordination-note carry-forward paraphrase drift) were both dispositioned and resolved downstream (A1 flipped to Confirmed with live evidence; the note family closed faithfully at Phase 7). Nothing Medium survives at HEAD.

### Low (L)

- **L1 — The literal `COORDINATION-NOTE (open)` grep returns dispositioned-but-verbatim origin notes.** By a documented, human-approved convention, origin notes stay verbatim `(open)` in their append-only origin session while closure is recorded in a consolidating `(closed: …)` line elsewhere (e.g. `progress/session-024.md:41` carries `COORDINATION-NOTE (closed: ffr-9-2)` while `session-023.md:68`'s `[ffr-8-2]` origin still reads `(open)`). The convention is coherent and every note is genuinely dispositioned, but a naive closure grep cannot be trusted at face value — it must cross-check each `(open)` origin against its consolidating `(closed:)` line. The ffr-9-review review-result already flagged this cross-check requirement for this very sweep. Non-blocking; a future refinement could append a `→ see (closed: …)` back-pointer to each origin note.
- **L2 — Phase-7 inline-mirror comment genericisation is inconsistent.** In `init/SKILL.md`'s drift-guarded infra mirrors, Files 1/2 were genericised while Files 3/6 retain `ffr-*` / "research §" provenance references. Purely cosmetic (no functional effect on the drift-guard); flagged "address opportunistically" at Phase 7 and still open. Nice-to-have.
- **L3 — ffr-2-3 documentation-result AVL narrative inaccuracy (handoff-only).** The Phase-2 documentation handoff described auditing the wrong spec's AVL; because the framework spec's AVL was never actually edited, no shipped deliverable was corrupted. Left as-is on the APPROVE verdict. Handoff-narrative only.

### End-to-End Data Flow Analysis

The spec's primary data object is the pin as a graph node; it was traced across every phase:

- **Produced (schema):** Phase 2 (`ffr-2-1`) authored the composition/altitude model in `composition-model.md` (page→section→element slots, two-tree split, link key). Phase 3 (`ffr-3-1`) locked the two new keys — `child-references` (a list of `{ altitude, id, variant }` triples, three unhyphenated scalar sub-fields) and `render-link` (scalar path binding the durable `.context/` half to the rendered `.astro` half) — into all six parity sources.
- **Written (routes):** Phase 5 (`wireframe`) writes loose notes into `pages/{page}/wireframes/` and renders grayscale `.astro` variants into the Astro tree; Phase 6 (`design`) pins into altitude-keyed `pages/{page}/design/{pin-id}/`, `sections/{section}/design/{pin-id}/`, `elements/{element}/design/{pin-id}/`, each pin carrying the eight-key `meta.yaml`.
- **Read (consumers):** Phase 8 (`library`) reads pins across all three altitudes via altitude-keyed globs matching design's write paths exactly (AVL A5 Confirmed); Phase 8 (`sitemap`) keys page ids to `pages/{page}/` dirs.
- **Depicted (diagrams):** Phase 9 both flow diagrams depict the graph two-tree pin (three durable `.context` files + a rendered `.astro` bound by `render-link`, eight-key `meta.yaml`, `child-references` edges).

The `render-link` two-tree binding and the `child-references` triple read identically at every touchpoint. The altitude vocabulary (`page`/`section`/`element`, `layout` retired) is consistent across folder names, the `meta.yaml` `altitude` scalar, and the `pin-id` `{page}-{altitude}-{nn}` scheme. No break where data is produced but never consumed, or consumed but never produced. (Full replay in Appendix B.)

### Cross-Phase Consistency

- **Altitude write-path.** Phases 4/5/6 each created their per-page/per-section altitude subdirectories ad hoc "pre-Phase-7," each explicitly citing the prior route's precedent rather than rediscovering the pattern. Phase 7 (`init`) scaffolds the three collection folders (`pages/`/`sections/`/`elements/`, created empty); the per-page `wireframes/`/`design/` subdirs are deliberately created on demand by the consuming routes. The interim ad-hoc approach and the Phase-7 scaffold agree on the final shape (elements design-only), and the SKILLs handle a missing per-page subdir gracefully. No route points at a retired `wireframes/`-flat or `library/{pin-id}`-flat location after Phase 7/8/9 reconciled them — verified by grep.
- **Anchor-split consistency.** The three-way anchor split reads identically in `frontend-framework/spec.md:248`, `frontend-quality-floor-and-budgets/spec.md:111`, `frontend-flow-restructure/spec.md:108`, and both consuming SKILLs (`design/SKILL.md:164`, `library`).
- **Frontmatter-override idiom.** Phases 5/6/7 each took the same authorised `description`/trigger rewrite (substrate genuinely changed), preserving identity keys; Phases 8-1/8-2 deliberately declined it (nature unchanged) and documented the non-application. Consistent and self-aware.

### Completeness Check

All eight Acceptance Criteria are met by shipped work (see the Closure Disposition walk, spot-verified in Appendices A–D):

1. Three routes correctly scoped — `content-hierarchy` (P4), rendered `wireframe` (P5), `design` (P6). Met.
2. Non-enforced bidirectional movement documented in the SKILLs and `routes.md`. Met (verified in `design/SKILL.md` and `wireframe/SKILL.md`).
3. Page→section→element reference with slot swap + restyle-propagation — live-proven at P2 (AVL A2/A6). Met.
4. Altitude folder structure scaffolds from `init` (elements design-only) — P2 model + P7 scaffold + P9 routes.md repoint. Met.
5. Two-tree split bound by the link key — P2 model + P3 `render-link`. Met.
6. Visual gate end-to-end on Astro, determinism byte-for-byte — P1 GO gate (AVL A1). Met.
7. Pin schema byte-symmetric across six sources, five-vs-six-keys drift fixed — P3 (AVL A4). Met.
8. Both diagrams + both governing specs reconciled, relationship restated — P9. Met.

Planned scope (~15 tasks) landed as 17 implementation tasks + 9 review tasks. The one deliberate deferral — the rich cross-altitude `library` browse UI — is logged durably in the SKILL's Boundaries and "What This Route Does NOT Do" sections (AVL A5, "light v1 acceptable"). No unplanned drift; no dangling capability reference.

### Component Boundary Analysis

Clean handoffs across the six routes. `content-hierarchy` owns text; `wireframe` owns rendered grayscale layout; `design` owns styled variants + the pin write; `library` reads (never writes) pins; `init` owns the scaffold + drift-guarded infra mirrors; `sitemap` owns the IA. The `design` SKILL correctly states it "does not author the sitemap, the content hierarchy, the wireframe, or browse the library," and `library` explicitly aligns to the templates as canonical ("never edit the templates or Data Models to match the SKILL"). No overlapping responsibilities, no gaps, no stale cross-references — the P6→P8 read-location reconciliation (library flat → altitude-keyed) closed the one boundary drift the spec introduced.

### Previous Review Integration

All nine canonical phase reviews read; every deferred finding traced to disposition:

- **P1** M1 (A1 Pending post-GO) resolved by P6; L1 (non-canonical inline note marker) closed at P7; L2 (unstyled nav shell) recorded as accepted standing deviation.
- **P2** L1 (handoff AVL conflation) left as handoff-only inaccuracy (this review's L3).
- **P3** M1 (note carry-forward drift) superseded by P7's faithful closure; L1 (governing-spec residual prose) resolved at P9.
- **P4/P5/P6** all APPROVE with no code findings; every carried note resolved at its target phase (P5→P6→P7→P8→P9).
- **P7** L1 (mirror-comment genericisation) still open (this review's L2); L2 (tsconfig `vite.config.ts` include) verified NOT live at HEAD — the include resolves to the existing root `./vite.config.ts` (where vitest is configured), not the deleted `playground/vite.config.ts`; `type-check` is green.
- **P8** L1 (Phase-9 reconciliation load) resolved by the consolidated `(closed: ffr-9-2)` note + both underlying fixes; L2 cosmetic.
- **P9** L1 (framework-spec epistemic-humility/architecture present-tense assertions of the retired model) **resolved** by the ffr-9-review review-fix (session-028): inline reconciliation hedges landed at all three spots.

The three integration claims the review prompt named all verify PASS: (1) `generator/diagram-authoring.md` was authored by session-028 — it exists at `.context/praxis/templates/generator/diagram-authoring.md` (the prompt's `.frameworks/frontend/templates/generator/` path is a prompt typo; the actual location matches the P9 review recommendation and session-028); (2) the frontend-framework hedge reconciliation is present; (3) the composition-diagram registration of `diagram-authoring.md` landed (three registration points). The `[ffr-8-2]` routes.md note is flipped `(closed: ffr-9-2)` in the consolidated register, and routes.md's init entry now names the altitude collection folders. No un-dispositioned open note survives (see L1 for the convention caveat).

### Spec Fidelity

The implementation matches the specification with no silent drift. Every deviation is recorded in a progress session (19 of 29 sessions are typed `deviation` or `review-fix`, all with rationale). The most consequential deviation — reopening two closed specs — is recorded as a durable trajectory decision in the Closure Disposition (spec.md §"The trajectory decision") and reflected in the quality-floor Problem Statement's superseded-history framing (line 9) and Architecture "Reopened by" note (line 84). Per `spec-trajectory-decisions-in-spec-durable-records` (weight 3), this is exactly the durable-record placement the lesson prescribes; the lesson's own summary now cites this spec's Closure Disposition as an instance. Fidelity: clean.

### Process Observations

#### Systemic Friction Points

Three recurring shapes across the nine phases (aggregated from 55 process reflections):

1. **Astro build-then-serve live-verification (Phase 1, densest node).** Chasing the determinism regex through two failed build configs (`@tailwindcss/vite`'s unconditional lightningcss `optimize()` collapsing `::before`), `npm ERESOLVE`/`--legacy-peer-deps`, an Astro-major↔Vite version pivot, ANSI-injecting aliased `ls` feeding `readFileSync`, `rg -F '--…'` parsing `--` as a flag, and Astro silently building zero routes from an `_`-prefixed `src/pages/` dir. **Mostly an expected consequence of the substrate migration** — discovering these surfaces was the spike's stated purpose — but a pre-emptable subset (name the lightningcss `::before` hazard, pre-pin Astro to the repo's Vite, document the `_`-prefix route exclusion, add ANSI-`ls`/`rg --` command-hygiene notes) recurred and was called out by the generators/evaluators themselves.
2. **Pre-Phase-7 ad-hoc altitude-directory creation (Phases 4/5/6).** **Expected, deliberately-sequenced planning artifact, not friction** — Phase 7 had to follow Phase 3 (schema lock) and needed the consuming routes to exist first. The coordination-note mechanism handled it cleanly; each task cited the precedent. Only latent cost: three routes creating the same dir three ways, fully retired at 7-1.
3. **Frontmatter-override of `praxis-route-update.md`'s no-frontmatter rule (Phases 5/6/7).** **The one genuine template friction the author worked around repeatedly.** Three tasks took the authorised `description`/trigger rewrite (substrate changed); two (8-1/8-2) deliberately declined and had to document the non-application. The template still says frontmatter is preserved "under any circumstance" — verified at HEAD (the +2-line change this spec made to that template was about coordination-note origin text, not the override). A clean catalogue gap (see Section 3, Recommendation 1).

#### Phase-over-Phase Improvement

Strong and monotonic. Port-probe-exit-noise recurred (1-4, 5-1, 6-1) but was increasingly anticipated ("curl exit 7 is the success signal"); by 6-1 the full build→serve→agent-browser→floor/motion→pin→cleanup road-test "ran without a single tool retry." Documentation-step friction dropped from dense hesitation (P1–3) to "friction-free" (P6–9). A dedicated task-authoring review on Phases 4–7 caught real prompt defects pre-dispatch (its density peaking at the two heaviest tasks, 5-1 and 6-1). Named drift-shapes (the `ffr-3-review M1` paraphrase miss, the `qfb-5-review` producer/consumer shape) were carried forward as institutional memory and pre-empted specifically in later prompts.

#### Step-Specific Patterns

The evaluator "run-it-myself, verify-not-trust" discipline was consistent from ffr-1-1 (evaluator re-ran the determinism proof; reviewer re-ran it again at the GO gate). Documentation-step reflections carried the highest recurring friction (the AVL "partial-evidence third disposition" tripped five doc steps: 1-1, 1-2, 2-2, 3-1, 5-1), each asking for a worked before/after example in `deviation.md` Step 3a. Generator reflections centred on substrate discovery; evaluator reflections on command-hygiene and independent reproduction.

#### Prompt Improvement Recommendations

1. **`documentation/deviation.md` Step 3a — add a worked AVL partial-evidence before/after example.** Evidence: five documentation steps (ffr-1-1, 1-2, 2-2, 3-1, 5-1) independently hesitated on the "Confirmed vs Pending vs partial" third disposition. Highest-frequency documentation-template friction in the spec.
2. **`generator/praxis-route-update.md` — add a substrate-changed frontmatter-override branch** (see Section 3, Recommendation 1). Evidence: 5-1, 6-1, 7-1 took the manual override; 8-1, 8-2 declined and documented the non-application.
3. **`composition-model.md` — document the Astro `_`-prefix `src/pages/` route-exclusion** as a first-class caveat. Evidence: it bit ffr-2-2 and its avoidance was then hand-encoded into the design/wireframe SKILLs (lesson `astro-underscore-prefix-excludes-pages-routing` predicted the recurrence). The SKILLs already carry the guardrail; the reference doc is the missing canonical home.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

Lessons prescribed across the spec's tasks (from the progress index `lessons_applied` fields) and their confirmation:

- **`cross-source-schema-parity` (weight 5)** — prescribed and applied in Phases 3/5/6/7/8/9. Code confirms: the six-source anchor-split parity holds under an independent re-grep (Appendix B). The spec is a textbook application (six-source byte-symmetric schema with a three-way anchor split); the lesson's operational shape (author-time cross-check + evaluator-time re-grep + underscored-variant anti-grep) was followed at every touchpoint.
- **`handoff-runtime-read` (weight 5)** — applied across most sequential-edit tasks (1-2, 1-3, 1-4, 5-1, 6-1, 6-2, 8-1, 8-2, 9-1, 9-2). Confirmed by the "empty-`context[]` + runtime-read the live deliverable" house convention that crystallised at ffr-2-1 and never regressed.
- **`test-failures-never-out-of-scope` (weight 5)** — applied in Phases 1/7. Confirmed: all four gates green at HEAD; Phase-1 tasks widened validations to add `type-check`/`lint` citing this lesson.
- **`out-of-scope-validation` (weight 5)** — applied 1/7/8. Confirmed by the coordination-note-instead-of-silent-fix discipline throughout.
- **`conversational-skill-validation-discipline` (weight 4)** — applied 5/6. Confirmed: the `design`/`wireframe` SKILL rewrites used main-thread behavioural validation with agent-browser as the live gate.
- **`spec-trajectory-decisions-in-spec-durable-records` (weight 3)** — applied Phase 9. Confirmed by the Closure Disposition (this review's What's-Good item 4).
- **`bundle-rebuild-precondition-for-typescript-regressions` (weight 5)** — applied Phase 1; confirmed as the "build-then-serve, never source-served" determinism proof (ffr-1-1 built `dist/`, checked served-body md5 == on-disk md5 before capture).

No prescribed lesson was contradicted by the shipped code.

### Suggested Actions

- **New lessons — already authored, no action.** The spec authored two lessons directly from its own experience: `migration-deleted-fixture-implicit-ordering-edge` (weight 2, from Phase 1 — the Astro migration deleted a fixture a sibling test read, making the fixture-fix task an implicit predecessor of a DAG-parallel sibling) and `astro-underscore-prefix-excludes-pages-routing` (weight 2, from Phase 2). Both are appropriately "Emerging (one instance)."
- **Weight bump candidate: `astro-underscore-prefix-excludes-pages-routing` 2 → 3.** Rationale (cross-phase evidence): the lesson's own summary predicted recurrence "in Phases 5/6/7," and the prediction held — the `_`-prefix guardrail was hand-encoded into the `design`, `wireframe`, and (via `composition-model.md` reference) init surfaces across three later phases. That is a second, third, and fourth de-facto application within the same spec, which is stronger than "one instance." Defer to a human decision, but the recurrence is documented.
- **No deprecations or merges.** Every prescribed lesson was live and applied within recent phases; none went un-prescribed-and-un-violated.
- **`inline-embedded-infra-copy-drifts-without-a-seed-directory` (weight 3)** got a clean second real application at ffr-7-1 (init's inline Astro-infra mirrors gained reciprocal drift-guards). No weight change needed yet, but a third application would justify 3 → 4.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

#### Per-Task Analysis (cross-phase synthesis)

Prompt effectiveness improved monotonically. Early phases (1–3) relied on widened validations and reactive substrate discovery; by Phases 5–9 the prompts pre-loaded the Astro hazards, the named drift-shapes, and the coordination-note carry-forwards, and documentation reflections went quiet. The task-authoring review that ran on Phases 4–7 materially tightened prompts before dispatch (e.g. 4-1 L1–L4 explicit-count/deterministic-filename fixes; 6-1's contradictory `index.html`-sweep scope correction) — a visible, escalating quality loop whose density peaked at the two heaviest tasks. Model selection was explicit and consistent (opus for high-unknown/schema-sensitive/wholesale-rewrite: 1-1, 1-4, 3-1-gen, 5-1, 6-1, 9-2; sonnet for mechanical parity/targeted edits; haiku for documentation). Validations were accurate — the evaluators caught real issues (the determinism regex, the served-model risk surfaces, the parity drift) and no task passed with a red gate.

#### Cross-Phase Task Design Patterns

- **Prompt quality evolution:** clearly improving. The empty-`context[]` + runtime-read house convention crystallised at ffr-2-1 and held for the rest of the spec, justified identically in every later handoff ("live-drifting sources; a frozen snapshot goes stale by dispatch"). This spec authored **zero** static `context-references.md` files.
- **Task-creation handoff usefulness:** high. Later phases explicitly cited earlier handoffs as precedent (5-1/6-1/7-1 each frame their frontmatter override as "the same authorised override ffr-5-1 took"; 6-1/6-2 frame their work against the `qfb-5-review` producer/consumer shape).
- **create-next-tasks review loop effectiveness:** the "preserve the three-section spine; inject phase focus as an appendix (or deliberately omit it, and record the omission)" idiom — anchored to the `phase-review-format-drift` feedback — was the pivotal review-prompt discipline. 4-review's recorded no-appendix decision precisely prevented a downstream reviewer from reading the absence as drift; it scaled cleanly to this four-appendix full-spec review.
- **Systemic patterns:** two durable template gaps surfaced (the missing diagram-authoring template and the un-codified frontmatter-override branch); the first was self-remediated within the spec, the second remains open.

### Manifest Summary

26 manifests (18 standard-pipeline, 8 review-pipeline). Condensed:

| Task | Phase | Base Pipeline | Customisations | Template Deviations |
|------|-------|--------------|----------------|---------------------|
| ffr-1-1..1-4 | 1 | standard | 4–5 each | Astro-build + agent-browser determinism gate; risk-surface framing; validations widened `[type-check,lint,test,build,browser]` |
| ffr-2-1 | 2 | standard | 5 | **combine** praxis-ref + skill-impl (new reference doc from scratch) |
| ffr-2-2 | 2 | standard | 5 | general.md browser-evidence; throwaway example |
| ffr-2-3 | 2 | standard | 5 | skill-impl + surgical sections-to-touch; standard.md (no latitude) |
| ffr-3-1 | 3 | standard | 6 | **combine** two purpose-built six-source parity templates; seventh anchor file; two drift fixes |
| ffr-4-1 | 4 | standard | 6 | skill-impl adapted; Po runs (portable content); two-surface routes.md registration |
| ffr-5-1 | 5 | standard | 8 | **combine** praxis-route-update + skill-impl; **frontmatter override**; browser-roadtest eval; page-scaffold.md deleted |
| ffr-6-1 | 6 | standard | 8+ | **combine** + **frontmatter override**; four-source index.html→.astro lockstep; altitude pin-write |
| ffr-6-2 | 6 | standard | 6 | praxis-ref-authoring; standard.md; runtime dependency on 6-1 |
| ffr-7-1 | 7 | standard | 5 | praxis-route-update two-static-context scaffolding; **frontmatter override**; mirror-parity |
| ffr-8-1 / 8-2 | 8 | standard | 5–6 | praxis-route-update; **frontmatter override declined (departure)**; hard NOT-touch eight-key block |
| ffr-9-1 | 9 | standard | 6 | **combine + documented depart**: praxis-ref disclaims mermaid → graft general.md self-check |
| ffr-9-2 | 9 | standard | 8 | skill-impl + surgical; four TOUCH surfaces; hard NOT-touch Data Models; explicit no-migration boundary |
| ffr-final | 999 | standard | 5 | general.md inline edits; Option-1 entry-migration-only (not yet run) |
| ffr-review-full | 999 | review | 7 | full-spec-review.md; four replayable appendices |
| ffr-*-review | 1–9 | review | 4–7 | phase-review three-section spine; appendix present (1/2/3/7/8/9) or deliberately omitted-and-recorded (4/5/6) |

### Cross-Phase Template Usage

- **`generator/general.md`** (6 tasks: 1-1/1-2/1-3/1-4/2-2/ffr-final) — well-fitted for the Phase-1 substrate work; no deviation beyond widened validations.
- **`generator/praxis-route-update.md`** (5 tasks: 5-1/6-1/7-1/8-1/8-2) — **poorly-evolved on one axis.** Three tasks overrode its no-frontmatter rule; two declined. The repeated override + reviewer-reassurance never became a template affordance (Recommendation 1).
- **`generator/skill-implementation.md`** (3 standalone + 3 combined) — the combining (2-1, 3-1, 5-1, 6-1, 9-1) signals two missing archetypes.
- **`evaluator/prompt-markdown-only.md`** (11), **`evaluator/prompt.md`** (5, all Phase-1 + 2-2), **`evaluator/prompt-markdown-with-browser-roadtest.md`** (2: 5-1/6-1) — well-matched to the docs-vs-render split.
- **`documentation/deviation.md`** (15) vs **`standard.md`** (3) — deviation.md was the de-facto default because latitude was routinely deferred to the task.
- **`review/phase-review.md`** (9) + **`human-decision.md`** (10) + **`review-fix.md`** (10) — consistent; the three-section-spine-plus-appendix idiom held.

### Customisation Frequency

| Customisation | Occurrences | Tasks | Recommendation |
|--------------|-------------|-------|----------------|
| Empty `context[]` + annotated runtime-read list ("live-files-win") | ~all standard tasks | 2-1, 3-1, 4-1, 5-1, 6-1, 6-2, … | Codify as a first-class generator-template mode (Recommendation 2) |
| `deviation.md` over `standard.md` | 15 | most | Make deviation.md the default for latitude-bearing tasks |
| Frontmatter `description`/trigger override of praxis-route-update | 5 (3 taken, 2 declined) | 5-1, 6-1, 7-1 / 8-1, 8-2 | Add an explicit substrate-changed branch (Recommendation 1) |
| Validations widened to add type-check/lint | 4 | 1-1..1-4 | Consider default validation set citing `test-failures-never-out-of-scope` |
| Predecessor-Output runtime-read of the *live deliverable* | 8 | 1-2/1-3/1-4/2-3/4-1/6-2/8-2/9-2 | Codify the "read the live file, not the handoff" step |
| `Phase Po` skipped/narrowed with project-bound rationale | ~7 | 2-1/2-3/3-1/6-2/7-1/8-1/8-2/9-1/9-2 | A codified Po-disposition rubric would remove per-task re-derivation |
| Combining two generator templates | 5 | 2-1/3-1/5-1/6-1/9-1 | Two missing archetypes (Recommendation 3) |

### Composition Diagram Accuracy

One genuine misselection surfaced and was self-remediated within the spec: **ffr-9-1** named `praxis-reference-or-template-authoring.md` as base, but that template explicitly disclaims Mermaid-diagram deliverables — there was no diagram-authoring generator template, so the author grafted `general.md`'s mermaid parse self-check by hand. The ffr-9-review review-fix (session-028) closed this gap: `.context/praxis/templates/generator/diagram-authoring.md` now exists and is registered in `composition-diagram.md` with correct selection guidance (three registration points, verified at HEAD). No other systematic misselection landed in a deliverable — the combining discipline caught each mismatch before it shipped; the only cost was repeated hand-composition.

### Specific Recommendations

**Recommendation 1** (priority: medium, scope: single-template)
- **Template:** `.context/praxis/templates/generator/praxis-route-update.md`
- **Change:** add an explicit "substrate-changed → authorised `description`/trigger-phrase rewrite, preserve the identity-key set (`name`/`argument-hint`/`user-invocable`/`model`/`effort`)" branch alongside the existing no-frontmatter-change discipline.
- **Evidence:** ffr-5-1, ffr-6-1, ffr-7-1 (phases 5/6/7) each took this override manually and framed it as "the same authorised override ffr-5-1 took"; ffr-8-1, ffr-8-2 (phase 8) declined it and had to record the non-application. The template still forbids frontmatter change "under any circumstance" (verified at HEAD).
- **Rationale:** converts a recurring per-task manual override + reviewer-reassurance into a template affordance; removes the ambiguity that made three tasks escalate and two tasks defensively document a non-event.

**Recommendation 2** (priority: medium, scope: cross-template/diagram)
- **Template:** the standard generator templates + the composition diagram's context-selection guidance.
- **Change:** codify "empty `context[]` + annotated runtime-read list (live-files-win)" as a first-class, named generator mode rather than a per-task customisation.
- **Evidence:** this spec authored **zero** static `context-references.md` files; the mode is explicitly named in 2-1, 3-1, 4-1, 5-1, 6-1, 6-2 and de-facto in every standard task.
- **Rationale:** it is the spec's single most-repeated deviation and it never regressed once crystallised at ffr-2-1 — a strong signal it should be a default affordance for specs authoring live-drifting framework artefacts.

**Recommendation 3** (priority: low, scope: cross-template)
- **Template:** two new generator archetypes — a "wholesale route rewrite / substrate migration" template and a "from-scratch framework reference doc" template.
- **Evidence:** five tasks (2-1 from-scratch reference doc; 3-1 six-source parity; 5-1/6-1 identical wholesale route-rewrite combine; 9-1 diagram — now covered by `diagram-authoring.md`) hand-composed a two-template combine.
- **Rationale:** 5-1 and 6-1 built the identical combine by hand; a named archetype would remove the repeated hand-composition. Low priority — the combining discipline caught every mismatch, so this is efficiency, not correctness.

---

## Appendix A — Full-Gate Run at HEAD

All four commands run from the repo root, exit code captured off a logfile (not a `| tail` pipe):

| Gate | Command | Exit | Result |
|------|---------|------|--------|
| type-check | `npm run type-check` | 0 | PASS |
| lint | `npm run lint` | 0 | PASS |
| test | `npm run test --` | 0 | PASS — 135 test files, 2123/2123 tests |
| build | `npm run build` | 0 | PASS |

The three Phase-1 gate-script Vitest specs — the spec's direct build-tooling deliverables — are all green:
- `scripts/design-motion.test.ts` — 26 tests ✓
- `scripts/design-floor.test.ts` — 3 tests ✓
- `scripts/generate-playground-nav.test.ts` — 14 tests ✓

No non-zero exit; no baseline failure to surface. **PHP/e2e:** this spec touched no PHP or Playwright source; a full PHP/Playwright run is not part of the spec's standing surface and was not run — its omission is stated here rather than silently skipped. Changes-Overview file inventory recorded above from `git diff 4203c5c6~1..HEAD --stat` (first spec commit `4203c5c6`).

## Appendix B — Six-Source Pin-Schema Parity Re-Grep

Reproduced independently (not trusting ffr-3-review's recorded pass). Six sources: both governing specs' Data Models, both pin templates (`pin-meta.yaml`, `pin-rationale.md`), the `design` and `library` SKILLs.

1. **Eight-key set — PASS (as an anchor-split, per the contract).** Per-key `rg -Fc` sweep. The four canonical carriers (both templates, both SKILLs) each carry all eight keys — `page`, `altitude`, `variant-basis`, `interactivity-flags`, `provenance`, `budget-profile`, `child-references`, `render-link`. The two governing specs carry their *anchored* subset plus explicit cross-references: `frontend-framework` carries the five original keys (and `budget-profile`=0, `child-references`=0, `render-link`=0 — correctly anchored elsewhere), `frontend-quality-floor` carries `budget-profile` (and the two new keys=0). This is the designed three-way anchor split, not drift — the anchor blocks were read directly (`frontend-framework/spec.md:248`, `frontend-quality-floor/spec.md:111`) to confirm the definitions read consistently rather than merely that a substring appears.
2. **Three-way anchor split — PASS.** Stated identically in all three anchoring documents: five original keys → `frontend-framework`; `budget-profile` → `frontend-quality-floor-and-budgets`; `child-references` + `render-link` → `frontend-flow-restructure`. Verified in `frontend-framework/spec.md:248`, `frontend-quality-floor/spec.md:111`, `frontend-flow-restructure/spec.md:108`, and echoed in `design/SKILL.md:164` and `library/SKILL.md`.
3. **Underscored-variant anti-grep — PASS.** `rg -n "child_references|render_link"` scoped to the six sources returns zero hits. (A broad sweep over `.context/praxis/specs/ .frameworks/frontend/` returns hits only in task-handoff/prompt prose *describing* the anti-grep itself — no live underscored schema key exists; every real key is hyphenated.)
4. **Altitude vocabulary — PASS.** `layout` is retired as an altitude value; `page`/`section`/`element` reads consistently across the folder names (`pages/`/`sections/`/`elements/`), the `meta.yaml` `altitude` scalar (singular), the `pin-id` `{page}-{altitude}-{nn}` scheme, and the reference triple's `altitude` sub-field. No `layout`-as-altitude hit in the `design` or `library` SKILLs.

No drift across the six sources — the join key is intact.

## Appendix C — Astro Visual-Gate Determinism Verification

1. **Evidence coherence — PASS.** AVL rows A1/A2/A3/A6 read against the cited md5 evidence in the ffr-1-1 / ffr-2-2 / ffr-5-1 handoffs:
   - **A1 (determinism):** md5 `19daed96b31056bf1a933463ea338439` — *equal* across two captures of the unchanged built page, and matching cross-session (generator + evaluator + reviewer). Equality → determinism. Coherent.
   - **A3 (grayscale determinism):** md5 `4112aa3525a204c86c7ce237f322856f` — *equal* across two successive captures; `nonGrayCount:0`, `sekPrimaryTokenDefined:false`. Equality → determinism. Coherent.
   - **A6 (slot swap):** md5 `fe7f776be737a13f7b86294f5655a298` (before) → `70b78eb14b2a136b3773d4fa02dc43cd` (after). *Inequality* → the one-reference frontmatter swap changed the render. Coherent.
   - **A2 (restyle propagation):** md5 `70b78eb14b2a136b3773d4fa02dc43cd` (pre-restyle page) → `e03a0b2a95bb1a88cd66c2ca6d0bd44c` (after a child-only edit). *Inequality* → propagation by reference. Coherent.
   - The chained values in `ffr-2-2/handoffs/validation-evidence.md` (`fe7f776…` initial/determinism-equal → `70b78eb…` after swap → `e03a0b2…` after restyle) are internally consistent, and the spec.md AVL's 7-char prefixes are exact prefixes of these full hashes. No row's cited md5 contradicts its verdict.
2. **Optional live re-capture — NOT run.** I did not run `npm run design:build` + `design:preview` + agent-browser re-capture; the evidence-coherence check above is the closure floor and it passes. No live re-run is implied. (`npm run build` — which includes the Astro build — is green at HEAD per Appendix A.)

## Appendix D — Diagrams, Closure Disposition, and the Closure Boundary

1. **Diagram parse — PASS.** mermaid-cli re-run on both diagrams:
   - `frontend-framework-flow.md` → exit 0.
   - `frontend-quality-floor-flow.md` → exit 0.
   Both tell the three-stage / altitude / Astro story (content-hierarchy → wireframe → design bidirectional; `pages`/`sections`/`elements`; Astro build-then-serve gated against `dist/`; graph two-tree pin with `render-link`/`child-references`/eight-key `meta.yaml`). The only Vite / raw-Tailwind / four-file mentions are in explicit changelog/reconciliation lines narrating the migration *away* from those, and one contrastive assertion ("the pin itself is a graph node, not a flat four-file"). No live (non-changelog) line asserts the retired model as current. PASS.
2. **Closure Disposition — PASS (substantive).** `rg "^## Closure Disposition" spec.md` hits (line 128). The section records the reopen-both-closed-specs trajectory decision (voiding the quality-floor no-reopen promise), the four-surface reconciliation, a criterion-by-criterion acceptance walk (all eight Met, closing phase/task cited per criterion), and the AVL cross-reference (A1–A6 all Confirmed, none flipped without live evidence). Not summary-only.
3. **Closure boundary — PASS.** `frontend-flow-restructure` is STILL in `.context/praxis/specs/active.yaml` (lines 6–7) and NOT in `completed.yaml` (grep rc=1). No premature migration; the `active → completed` step is correctly reserved for `ffr-final` after this review. This review does not itself close the spec.
4. **Dual-Write retroactive sweep — PASS.** All nine canonical phase reviews present:
   ```
   phase-1: OK  phase-2: OK  phase-3: OK  phase-4: OK  phase-5: OK
   phase-6: OK  phase-7: OK  phase-8: OK  phase-9: OK
   ```
   No phase review survives only in a per-task handoff.

---

## Recommendation: APPROVE

The spec is coherent and complete as a whole. All eight Acceptance Criteria are met by shipped, spot-verified work; the six-source pin-schema parity — the spec's central data-model claim — holds under an independent re-grep with zero drift; the Astro determinism evidence is internally coherent; all four mechanical gates (including the three Phase-1 gate-script specs) are green at HEAD with no baseline failure; both flow diagrams parse and carry the new story; the Closure Disposition is substantive and records the reopen trajectory decision durably; the closure boundary is correct (spec still active); and every deferred phase-review finding is dispositioned. No Critical, High, or Medium finding survived verification. The three Low items (a documented-but-grep-opaque coordination-note convention, a cosmetic mirror-comment inconsistency, and a handoff-only AVL narrative inaccuracy) are all non-blocking and deferrable. The Template Catalogue recommendations (chiefly the un-codified frontmatter-override branch in `praxis-route-update.md`) are process improvements for future specs, not gaps in this one — and the highest-value catalogue gap the spec exposed (the missing diagram-authoring generator template) was already self-remediated within Phase 9.

The spec is ready to leave `active.yaml`. Proceed to `ffr-final` for the `active → completed` migration.

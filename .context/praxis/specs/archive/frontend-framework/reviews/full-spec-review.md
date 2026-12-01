# Full-Spec Review: frontend-framework

## Executive Summary

The `frontend-framework` spec ships the fifth sibling praxis framework — a convergent, human-in-the-loop, design-only descent (init → sitemap → wireframe → design → library) — as a coherent, portable whole. Across seven implementation phases (six markdown/SKILL-authoring phases plus one runtime-code playground phase) the framework holds a single design-only boundary, keeps its culminating pin schema byte-symmetric across all four sources, and carries the Phase 2 code green at HEAD (type-check / lint / build / test all pass, 2073 tests). No Critical or High findings surfaced at closure; the pin-schema four-way parity holds, the diagram accurately depicts the shipped flow, and the AVL closes honestly with A3/A5 Confirmed and A1/A2/A4/A6/A7 deferred-by-design pending the first real dogfood descent. Recommendation: **APPROVE**.

## Changes Overview

The spec's changed-file set (from first fr-commit `c25cb9a6~1..HEAD`) is dominated by praxis pipeline artefacts (task folders, handoffs, progress sessions, reviews). The load-bearing shipped deliverables:

| File | Changes | Assessment |
|------|---------|------------|
| `.frameworks/frontend/routes/init/SKILL.md` | +516 | PASS — deterministic scaffold, idempotence refusal, DRIFT-GUARD lockstep note |
| `.frameworks/frontend/routes/sitemap/SKILL.md` | +170 | PASS — conversational, 4 phase gates, paired boundaries |
| `.frameworks/frontend/routes/wireframe/SKILL.md` | +175 | PASS — two-stage taste-free content gate, 4 phase gates |
| `.frameworks/frontend/routes/design/SKILL.md` | +168 | PASS — core loop, owns pin schema, visual-gate discipline |
| `.frameworks/frontend/routes/library/SKILL.md` | +151 | PASS — suggestion-driven, zero-write, no phase gate |
| `.frameworks/frontend/templates/{pin-meta.yaml,pin-rationale.md,sitemap.md,priority-guide.md,page-scaffold.md}` | +179 | PASS — pin schema canonical source; design-artefact shape |
| `.frameworks/frontend/references/{context-consumption.md,communication-style.md}` | +117 | PASS — runtime re-read discipline embedded |
| `.frameworks/frontend/{routes.md,docs/README.md}` | +44 | WARN (L1) — `## Status` prose stale at closure |
| `.frameworks/README.md` | +6 | PASS — frontend registered as fifth sibling |
| `.claude/skills/frontend/SKILL.md` | (new) | PASS — three-section dispatcher, fail-fast, no fuzzy-match |
| `playground/{vite.config.ts,playground.css,determinism.css,index.html,website/*}` | +202 | PASS — isolated dev surface, ELOOP guard, token consumption |
| `scripts/generate-playground-nav.mjs` | +163 | PASS — target→page→variant nav generator |
| `package.json` | +4/-2 | PASS — `design:nav` / `design:dev` scripts wired |
| `.context/praxis/diagrams/architecture/frontend-framework-flow.md` | (edited) | PASS — accurate; brownfield edge redirected LIB→DES (43d6ba8a) |

### Validation Results (code gate at HEAD)

Run directly by this review (logfile + `$?`, not piped):

| Gate | Command | Exit | Result |
|------|---------|------|--------|
| type-check | `npm run type-check` | 0 | PASS |
| lint | `npm run lint` | 0 | PASS |
| build | `npm run build` | 0 | PASS (premium profile built, manifest unaffected) |
| test | `npm run test -- --run` | 0 | PASS — 131 files, 2073 tests passed |

The browser surface (playground render + `agent-browser` visual gate) was validated behaviourally in Phase 2 (fr-2-2 dual-path road-test) and Phase 6 (fr-6-1 determinism md5 + diff-and-fix loop); it is recorded as **validated in Phases 2/6, not re-run at closure**. Appendices A–E plus the seven passed phase reviews are the remainder of the verification surface. This satisfies spec Acceptance Criterion 8 (all gates green at close; no baseline-red pass-through).

## What's Good

The framework reads as one system, not seven bolted-on phases. The two route archetypes are cleanly separated and consistently shaped: the three conversational workshop routes (sitemap, wireframe, design) carry identical frontmatter, a four-phase gated flow with the verbatim praxis gate sentence, a four-element contract, and paired `## Boundaries` / `## What This Route Does NOT Do` sections; the deterministic `init` and the suggestion-driven `library` correctly omit the phase gate that would be wrong for their archetype. The runtime re-read discipline ("the live file wins") is embedded in every conversational route and in `context-consumption.md`, faithfully applying `spec-assumption-verification`'s two-level sub-pattern. The pin schema — the spec's culminating cross-source contract — is byte-symmetric across its four sources with hyphenated keys and correct list-vs-scalar shapes throughout. The Phase 2 playground was reality-tested first (the spec's own "How We'll Learn" sequencing) and its scoping gotcha resolved empirically rather than assumed. Deviation hygiene is exemplary: every one of the nine generator tasks recorded its planner-delegated shape resolutions as `pre_approved: true, budget_counted: false` deviations, keeping the budget signal clean (count 0). The `inline-embedded-infra-copy-drifts-without-a-seed-directory` risk (fr-3) was caught at phase review and mitigated with reciprocal DRIFT-GUARD headers on both the inline copies and the live source files.

---

## Section 1: Code Findings

No Critical or High findings. Two Medium-adjacent portability observations are recorded as Low (they mirror the spec's own approved framing and do not break resolution or reuse). All severities are equally actionable; none blocks APPROVE.

### Critical (C)

None.

### High (H)

None.

### Medium (M)

None.

### Low (L)

**L1 — `routes.md` `## Status` section is stale at closure.** `.frameworks/frontend/routes.md:9` still reads: "At the time this catalogue was authored, no route SKILL directories exist under `.frameworks/frontend/routes/` — every link below dangles until its owning phase lands. `init` lands in Phase 3; … `library` lands in Phase 7." At closure all five route SKILLs exist and none of the links dangle, so a fresh adopter copying the portable tree reads a factually inaccurate status. This mirrors the sibling brand/marketing "written once ahead" precedent (the same house pattern likely carries the same residue), so it is inherited convention rather than a frontend-specific regression — but it is genuinely stale portable prose. Fix by rewriting the `## Status` paragraph to describe the shipped state. Routed to review-fix as optional polish.

**L2 — Portable route prose names the authoring project's downstream production stack ("Blade / SEK YAML config") as THE downstream.** The five route SKILLs and the `.frameworks/README.md` registry entry describe the design-only boundary as "authors no Blade templates, no SEK YAML config" and "the eventual praxis theme build translates into a real Blade/SEK theme" (e.g. `design/SKILL.md:20,158`, `sitemap/SKILL.md:20,158`, `wireframe/SKILL.md:20,163`, `library/SKILL.md:135`). The durable `pin-rationale.md` template already genericised this to "translated to the project's production templating language" and "future production-templating-port session," demonstrating the portable form. The `three-layered-portability-discipline` lesson explicitly names "downstream production-stack names" as part of the canonical layer-3 token set, so there is a real, if low, inconsistency. Counter-weight: the spec's own Problem Statement, Requirements, and Architecture repeatedly frame the boundary this exact way as approved framing, all seven phase reviews and the four-way parity audit accepted it, and a reader in any project understands "no Blade/SEK config" as an illustrative example of the production boundary — reuse is not mechanically broken. Disposition (genericise route/registry prose to match pin-rationale.md, or accept as the spec's approved framing) belongs to the human gate. `--sek-*` token references are the framework's design-token contract (explicitly permitted) and are NOT part of this finding.

**L3 — Portable route prose cross-references sibling routes by this spec's phase numbers.** `sitemap/SKILL.md:160`, `wireframe/SKILL.md:14,165`, and `design/SKILL.md:14,160` name sibling routes as "`design` (Phase 6)", "`library` (Phase 7)", etc. Those phase numbers are frontend-framework spec-authoring coordinates with no meaning in a copied project. Cosmetic; fold into the L1/L2 portability-polish pass if review-fix runs. Non-blocking.

### End-to-End Data Flow Analysis

The convergent design descent is intact producer→consumer at every touchpoint:

- **init → conversational routes**: `init` scaffolds `.context/frontend/subjects/{subject}/targets/{target}/` with `wireframes/` and `library/` empty and deliberately withholds `sitemap.md` (the `sitemap` route's own artefact) plus a `playground/{target}/placeholder-page/`. Every conversational route probes exactly this tree and routes to Pre-init Refusal when it is absent. Consumed as produced.
- **sitemap → wireframe**: `sitemap.md` writes per-page YAML with `page` as the load-bearing cross-reference id; `wireframe` reads that entry (soft input) and sets `sitemap-ref` to it. Match.
- **wireframe → design**: `wireframes/{page}.md` composes the priority-guide content section plus one-or-more page-scaffold variant sections; `design` reads those content blocks and section groupings as "what the variants render" (soft input, with a documented no-wireframe degrade path). Match.
- **design → library (the pin)**: `design` Element 4 writes `library/{pin-id}/{index.html,rationale.md,content.md,meta.yaml}`; `library` Element 3 reads exactly that shape, grouping by the `meta.yaml` `page` field (not the `pin-id` string) — the identical discipline `design` Element 1 uses. Byte-symmetric (Appendix B.1).
- **library → design (brownfield)**: `library` dispatches reuse to `/frontend design {target} {page}` and honestly scopes it — it names "refine an existing pin" as one of the three routing options `design`'s live Element 1 actually offers, and for cross-page reuse it explicitly declines to claim `design` will auto-pick the pin (since `design`'s re-entry is keyed on `page`), naming the source `index.html` as a manual reference instead. No overclaim against the live `design` SKILL.
- **playground token/nav flow**: `playground.css` consumes the generated `src/styles/tokens.generated.css` `--sek-*` layer via a `@theme` map and never imports the scope-nested `src/index.css`; the nav generator scans `playground/{target}/{page}/{variant}.html` two levels deep and regenerates `playground/index.html`, which both a human roams and `agent-browser` navigates by direct URL. Producer→consumer intact.

No data produced-but-never-consumed or consumed-but-never-produced. The one soft-degrade seam (design usable without a wireframe; wireframe usable without a sitemap) is deliberate and documented on both sides.

### Cross-Phase Consistency

Frontmatter is consistent across the archetypes (conversational routes: `model: opus`, `effort: max`, `argument-hint`, `user-invocable: true`; `library`: `model: sonnet` suggestion-driven; `init`: `model: sonnet` deterministic). Gate-polarity is correct on both sides (Appendix B.2): the verbatim gate sentence appears in sitemap/wireframe/design and is absent from library/init. Every route carries paired `## Boundaries` and `## What This Route Does NOT Do`. Hyphenated YAML keys are used uniformly (`variant-basis`, `interactivity-flags`, `primary-cta`, `sitemap-ref`, `built-from`). Prose-over-lists communication style holds across all SKILLs. The design-only boundary ("no Blade, no SEK YAML config, no interactivity implementation; raw Tailwind only; JS flagged not authored") is repeated identically in all five routes. The dispatch SKILL routes all five routes and fails fast with no fuzzy-match.

### Completeness Check

All five routes shipped (init, sitemap, wireframe, design, library) plus the Phase 2 playground infra, the five design-artefact templates, and `context-consumption.md`. All eight Acceptance Criteria re-affirm MET (Appendix C). No planned capability was dropped. The Blade/SEK theme build is correctly held out of scope — no route authors Blade or SEK config (Appendix B.4). No gap where a route references a capability nothing provides.

### Component Boundary Analysis

Five clean seams: `init` (scaffold) → `sitemap` (IA) → `wireframe` (content+layout) → `design` (fan-out+gate+pin) → `library` (browse/reuse+dispatch-back). `design`'s pin-write shape matches `library`'s read contract; `library`'s reuse dispatch aligns with `design`'s live Element 1 "refine an existing pin" landing (no behavioural overclaim); `wireframe`'s scaffold sections are what `design` descends from; `init`'s scaffolded tree is what the conversational routes write into. `library` correctly holds zero write scope and drives none of the render infrastructure `design` drives. fr-7-review already certified the library→design producer-consumer contract and redirected the diagram's brownfield edge (LIB→WF2 → LIB→DES) to match the authored dispatch; that redirect remains consistent at closure. No overlapping responsibilities, no gaps, no stale cross-references (except the cosmetic L3 phase-number references).

### Previous Review Integration

All seven phase reviews (phase-1 through phase-7) exist canonically under `reviews/` (Appendix A) and each closed passed. Across the seven reviews there were zero Critical and zero High findings; the Medium/Low findings raised were each either fixed in the review-fix step or explicitly kept with rationale:

- **Phase 1** (fr-1-review): portability + catalogue-shape checks; review-fix landed, no carried-forward open items.
- **Phase 2** (fr-2-review): playground code gates green; the Tailwind-scoping resolution and config-separation deviations verified; no open items.
- **Phase 3** (fr-3-review): raised the inline-embedded-infra drift risk (M1) → review-fix added reciprocal DRIFT-GUARD headers on the four live files and a Step 3 lockstep note; the lesson `inline-embedded-infra-copy-drifts-without-a-seed-directory` was authored. Confirmed landed (headers present in `playground/vite.config.ts`, `playground.css`, `determinism.css`, `scripts/generate-playground-nav.mjs`).
- **Phase 4** (fr-4-review): four-element re-derivation and defer-to-human commit choice accepted as within-latitude deviations; no open items.
- **Phase 5** (fr-5-review): two Low findings (throwaway-fixture-quote inlining discipline in the validation-evidence surface) carried forward as review-awareness prose, not as greppable open markers; the codification landed and no residue remains.
- **Phase 6** (fr-6-review): visual-gate evidence shape and pin-schema third-source parity certified; browser-leg absolute-screenshot-path and port-probe cleanup notes recorded to memory/lessons trail; no open items.
- **Phase 7** (fr-7-review): certified the four-way pin-schema parity (library as fourth source) and the library→design contract; redirected the diagram brownfield edge; no open items.

**Open coordination-note sweep** (run directly): `rg 'COORDINATION-NOTE'` / `n (open):` across the whole spec's `progress/` and `tasks/` returned only instruction-string hits in prompt files and prior closure-confirmation prose — **zero live open coordination notes** anywhere in the spec. Nothing fell through the cracks.

### Spec Fidelity

The `meta.deviation_tracking` block records `current_count: 0` and `tasks_with_deviations: []`. A direct grep confirms zero `budget_counted: true` entries across `tasks/index.yaml`; every recorded deviation is `pre_approved: true, budget_counted: false` — the planner-delegated shape resolutions (artefact-weight, the `@theme` plain-vs-inline mode, the nav-generation on-demand-script approach, the four-phase decompositions, the `{page}-{altitude}-{nn}` pin-id scheme, the defer-to-human commit choices, the library zero-write scope). `current_count` (0) matches the count of `budget_counted: true` entries (0). No silent drift between spec and implementation was found: the shipped routes, pin schema, playground infra, registry entry, and dispatch skill match the spec's Requirements, Data Models, and Architecture Overview.

### Process Observations

#### Systemic Friction Points
The recurring cross-phase friction was the **four-element contract re-derivation**: the brand/session-skill archetype's generic four elements (question corpus + coverage lenses) do not map onto frontend's routes, so every conversational route (fr-4-1, fr-5-1, fr-6-1) and the library route (fr-7-1) re-derived task-appropriate elements. This surfaced as a recorded deviation in all four — a strong 3+-occurrence signal (see Section 3). The second recurring friction was the **browser-leg operational hygiene** (absolute screenshot paths; port-probe cleanup false-positives) from fr-6-1, already codified into project memory/lessons.

#### Phase-over-Phase Improvement
Later phases visibly incorporated earlier precedent: fr-5-1 and fr-6-1 cite the fr-4-1 four-element re-derivation and defer-to-human commit precedent explicitly; fr-7-1 mirrored `design`'s live Element 1 re-entry discipline by reading it at authoring time. The pin-schema parity thread strengthened monotonically (fr-1-3 seed → fr-6-1 third source → fr-7-1 fourth source + audit). No friction persisted un-addressed across phases.

#### Step-Specific Patterns
Generator reflections consistently flagged planner-delegated latitude resolutions (recorded as deviations); evaluator reflections consistently confirmed the AVL-row and coordination-note sweeps matched the review's independent runs (zero reconciliation needed). Documentation-step reflections repeatedly noted the `n (open):` sweep returned only instruction-string hits — evidence the coordination-note discipline was clean throughout.

#### Prompt Improvement Recommendations
Two cross-phase signals: (1) `generator/session-skill.md`'s generic four-element contract is a poor fit for non-facilitation conversational routes and was re-derived every time it was used (Section 3 Recommendation 1); and (2) `session-skill.md` carries no behavioural-validation-evidence guidance, so all three conversational tasks (fr-4-1, fr-5-1, fr-6-1) grafted `general.md`'s "Conversational-vs-Autonomous Validation" section — the strongest template-gap signal (Section 3 Recommendation 2). Several operational frictions were raised in reflections but never codified and recurred: the absolute-screenshot-path requirement (recurred phase 2 → phase 6), the Edit-before-Read tool-guard (a Bash `cat`/`sed` view does not satisfy the Read precondition; phases 2, 6, 6-review), and the reviewer habit of naming Section-3 template guidance by descriptive label rather than `file.md` + `## Heading` (review phases 4, 5, 6). None blocks closure; each is a documentation-hygiene follow-up (Section 3 Recommendation 3).

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

The lessons prescribed across the spec's tasks — `three-layered-portability-discipline`, `deterministic-dispatch-vs-dynamic-execution`, `cross-source-schema-parity`, `conversational-skill-validation-discipline`, `spec-assumption-verification`, `test-failures-never-out-of-scope`, `handoff-runtime-read`, `inline-embedded-infra-copy-drifts-without-a-seed-directory`, and the global `agent-git-discipline` — were each applied and the code confirms the self-reports:

- `three-layered-portability-discipline` — the portable tree carries zero project-identifier leaks (Appendix D); confirmed.
- `cross-source-schema-parity` (weight 5) — pin schema byte-symmetric across four sources (Appendix B.1); the culminating demonstration of this lesson, confirmed.
- `conversational-skill-validation-discipline` (weight 4) — the route SKILLs got main-thread behavioural validation with independent evaluator re-read (validation-evidence files intact); confirmed.
- `spec-assumption-verification` — the runtime re-read instruction is embedded in every conversational route and `context-consumption.md`; the template-author-embeds-runtime-reverification two-level sub-pattern is exactly realised. Confirmed.
- `test-failures-never-out-of-scope` (weight 5) — Phase 2 gates green at HEAD; confirmed.
- `inline-embedded-infra-copy-drifts-without-a-seed-directory` (weight 2, authored this spec) — the DRIFT-GUARD reciprocal headers are the direct realisation; confirmed.

### Suggested Actions

**No new lessons recommended, and no weight change recommended.** The one candidate pattern — the four-element re-derivation recurring across four routes — is a *template* signal, not a lesson signal (a lesson would over-generalise a session-skill-template idiosyncrasy), and is routed to Section 3. `inline-embedded-infra-copy-drifts-without-a-seed-directory` remains at weight 2 (emerging, one instance — this spec is its origin; no second instance yet to justify a bump). `cross-source-schema-parity` at weight 5 is well-anchored by this spec's four-way audit and needs no change. No lesson was prescribed-but-unapplied, none was violated, and none is stale enough to deprecate or merge on this spec's evidence.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

#### Per-Task Analysis
Nine generator tasks plus seven phase-review tasks. The template selections matched task shape well: `generator/skill-implementation.md` for the deterministic/markdown routes (init, library, Phase 1 tasks), `generator/session-skill.md` for the three conversational workshop routes (sitemap, wireframe, design), `generator/general.md` for the Phase 2 playground infra, and `review/phase-review.md` for the seven phase reviews. No systematic mis-selection: notably, `library` was correctly steered to `skill-implementation.md` (suggestion-driven) rather than `session-skill.md` (phase-gated workshop) — a deliberate, correct archetype call recorded in the plan's Alternatives Considered.

#### Cross-Phase Task Design Patterns
Prompt quality was high from Phase 1 and stayed high; the task authors consistently pre-flagged the delegated-latitude resolutions the generators would need to make and directed them to record each as a deviation, which is why the deviation log reads as clean planner-delegation rather than drift. Task-creation handoffs from earlier phases were demonstrably useful downstream (fr-5-1/fr-6-1/fr-7-1 each cite prior-phase precedent). The create-next-tasks review gate caught the one real cross-file risk (fr-3 inline-infra drift) before it could compound.

### Manifest Summary (base templates in play)

| Template | Tasks | Notes |
|----------|-------|-------|
| `generator/skill-implementation.md` | fr-1-1, fr-1-2, fr-1-3, fr-3-1, fr-7-1 | markdown/SKILL authoring |
| `generator/session-skill.md` | fr-4-1, fr-5-1, fr-6-1 | conversational phase-gated routes |
| `generator/general.md` | fr-2-1, fr-2-2, fr-final | runtime infra + closure bookkeeping |
| `review/phase-review.md` | fr-1-review … fr-7-review | seven phase reviews |
| `review/full-spec-review.md` | fr-review-full | this review |

### Customisation Frequency

| Customisation | Occurrences | Tasks | Recommendation |
|---------------|-------------|-------|----------------|
| Four-element contract re-derived from the session-skill generic set to domain-specific elements | 4 (3+) | fr-4-1, fr-5-1, fr-6-1, fr-7-1 | Add a template note that domain-specific re-derivation is the expected resolution |
| Self-commit → defer-to-human resolution | 4 | fr-4-1, fr-5-1, fr-6-1, fr-7-1 | Keep as customisation (spec-silent choice, correctly deferred) |
| Four-phase decomposition of the workshop flow | 3 | fr-4-1, fr-5-1, fr-6-1 | Keep as customisation (route-specific) |

### Composition Diagram Accuracy
Template selections were consistently correct; the composition diagram's criteria chose the right template every time, including the non-obvious `library` → `skill-implementation.md` call.

### Specific Recommendations

**Recommendation 1** (priority: medium, scope: single-template)
- **Template**: `.context/praxis/templates/generator/session-skill.md`
- **Change**: Add an explicit note that when a route is not a question-corpus/coverage-lens facilitation, re-deriving the four-element contract into task-appropriate elements is the *expected* resolution, not a deviation to be counted — and that the discipline to preserve is "four independently spot-checkable elements," not the specific generic element names.
- **Evidence**: fr-4-1, fr-5-1, fr-6-1, fr-7-1 each recorded this exact re-derivation as a `pre_approved` deviation; the template already tacitly sanctions it (the generators cite it as "the expected resolution the template sanctions"), so formalising the note would remove four redundant deviation records and clarify author intent.
- **Rationale**: Turns a recurring hand-worked adaptation into template-default guidance; reduces deviation-log noise for future non-facilitation conversational routes.

**Recommendation 2** (priority: medium, scope: single-template)
- **Template**: `.context/praxis/templates/generator/session-skill.md`
- **Change**: Add a behavioural-validation-evidence section (or an explicit pointer to `general.md`'s "Conversational-vs-Autonomous Validation" section), since `session-skill.md` carries none and every conversational-validation task needs it.
- **Evidence**: fr-4-1, fr-5-1, and fr-6-1 each grafted `general.md`'s validation-evidence guidance onto the `session-skill.md` backbone because the base template lacked it (three consecutive tasks — a firm 3+ signal). This is the spec's clearest template-gap, distinct from Recommendation 1.
- **Rationale**: Removes a repeated hand-graft for the exact task shape the template exists to serve.

**Recommendation 3** (priority: low, scope: cross-template documentation hygiene)
- **Templates**: `.context/praxis/templates/review/phase-review.md`; `.context/praxis/templates/generator/general.md` (+ the documentation-step template); the project's agent-browser MEMORY notes; `.context/praxis/templates/documentation/deviation.md`.
- **Change**: (a) require each Section-3 review recommendation to cite a concrete `file.md` + `## Heading` the way findings cite file+line (removes the recurring review-fix target-resolution overhead seen at fr-4/5/6-review); (b) note that a Bash `cat`/`sed`/`grep` view does not satisfy the Edit/Write read-before-write precondition (recurred fr-2-1, fr-6-1, fr-6-review); (c) record the absolute-screenshot-path requirement and the kill-then-port-probe teardown discipline in the agent-browser MEMORY notes (recurred phase 2 → phase 6, still un-codified); (d) change `deviation.md`'s AVL grep example from the `^## `-anchored pattern to a plain substring, since this project's specs use a level-3 `### Assumption Validation Log` heading the anchored grep false-negatives on.
- **Evidence**: Aggregated from the 41 process reflections; each item recurred across 2+ phases without being codified.
- **Rationale**: These are the residual, un-codified frictions the phase reviews surfaced but did not close; folding them into the named templates closes the loop.

No other template catalogue changes are recommended — the base pipeline template selections were correct throughout (all 19 tasks carry populated manifests; the one deliberate de-selection, `library` → `skill-implementation.md` over `session-skill.md`, was the correct archetype call), and the templates otherwise fit this spec's task shapes well.

---

## Phase 999-Specific Analyses

### Appendix A — Dual-Write Retroactive Sweep

Command run directly:
```
for phase in 1 2 3 4 5 6 7; do test -f reviews/phase-${phase}-review.md && echo "OK phase-${phase}" || echo "MISSING phase-${phase}"; done
```
Result: **OK phase-1, OK phase-2, OK phase-3, OK phase-4, OK phase-5, OK phase-6, OK phase-7** — all seven canonical phase reviews present. Vacuous-PASS: no MISSING, so no review-fix propagation required. Phase 999 is this closure phase and has no separate phase review.

### Appendix B — Framework Schema Self-Consistency Audit

**B.1 — Four-way pin-schema parity (the culminating audit).** Read all four sources: pin templates (`pin-meta.yaml` + `pin-rationale.md`), design SKILL Element 4, library SKILL Element 3 read contract, and spec Data Models.

| schema element | pin templates | design SKILL Element 4 | library SKILL Element 3 | spec Data Models | match? |
|---|---|---|---|---|---|
| Four-file set `index.html`, `rationale.md`, `content.md`, `meta.yaml` at `library/{pin-id}/` | ✓ | ✓ | ✓ | ✓ | MATCH |
| `page` (scalar; authoritative page-membership key, not pin-id) | ✓ | ✓ (named "load-bearing cross-reference key") | ✓ (grouped by, "authoritative match") | ✓ | MATCH |
| `altitude` (scalar: layout/section/element) | ✓ | ✓ | ✓ | ✓ | MATCH |
| `variant-basis` (scalar: in-box/out-of-box; hyphenated) | ✓ | ✓ | ✓ | ✓ | MATCH |
| `interactivity-flags` (list; hyphenated; empty when none) | ✓ | ✓ | ✓ | ✓ | MATCH |
| `provenance` (list of resolved sibling-context paths) | ✓ | ✓ | ✓ | ✓ | MATCH |
| `rationale.md` four `##` sections in order: Why this one won / Tokens and decisions it embodies / Interactivity carried forward / Provenance | ✓ | ✓ | ✓ | ✓ (narratively grounded) | MATCH |
| `pin-id` scheme `{page}-{altitude}-{nn}` | ✓ (design + library agree) | ✓ | ✓ | (not enumerated; scheme is a route resolution) | MATCH |

Underscored-variant anti-grep run directly:
```
rg -n 'variant_basis|interactivity_flags' .frameworks/frontend/routes/design/SKILL.md .frameworks/frontend/routes/library/SKILL.md
```
Result: **zero matches** (exit 1). No de-hyphenated key form in either SKILL. **Four-of-four verdict: PASS** (spec AC7 MET). The `page` field is named as the authoritative page-membership key (not `pin-id`) in both the design and library routes.

**B.2 — Route-archetype conformance (two-sided gate-polarity).** Gate grep run directly:
```
rg -in "wait for user to explicitly approve moving forward" .frameworks/frontend/routes/{sitemap,wireframe,design,library,init}/SKILL.md
```
Result: 4 real gate sentences in `sitemap`, 4 in `wireframe`, 4 in `design` (12 total); **zero** in `library` and **zero** in `init`. The three conversational workshop routes carry the verbatim gate and the four-element contract; `library` is suggestion-driven (single-response state-summary-plus-suggestion, recommend-don't-auto-dispatch, no gate); `init` is deterministic (idempotence refusal, scaffold, verification table, no gate). No missing gate in a workshop route and no fabricated gate in library/init. **PASS.**

**B.3 — Playground-infra self-consistency.** The nav generator (`scripts/generate-playground-nav.mjs`) produces `playground/index.html` with the `./{target}/{page}/{variant}.html` direct-route shape the `design` route and `agent-browser` navigate. `playground/vite.config.ts` keeps `server.watch.ignored: ['**/site/**']` (ELOOP guard), `root: __dirname`, `base: './'`, and the react+tailwindcss plugin pair only — it does not import the root config and does not perturb the plugin manifest build (build gate green). `playground/playground.css` imports `tailwindcss` + `./determinism.css` + `../src/styles/tokens.generated.css` and a plain `@theme` map — it consumes the generated token layer and never the scope-nested `src/index.css`. `package.json` wires `design:dev` = `design:nav` (nav pre-step) + `vite --config playground/vite.config.ts`. Cross-checked against `init`'s inline scaffold copies (Files 2–5): the live files and the inline mirrors are functionally equivalent (same root/base/plugins/watch-ignore; same import order and `@theme` map; same determinism neutralisation; same nav-scan logic), and both the live files and the SKILL carry reciprocal DRIFT-GUARD headers per the fr-3-review remediation. **No drift. PASS.**

**B.4 — Design-only boundary sweep.** No route authors Blade / SEK YAML / interactivity implementation. Variant HTML is raw Tailwind only, authored as complete literal class strings (design guardrail 1); JS interactivity is flagged in `meta.yaml`'s `interactivity-flags` and re-authored downstream, never authored (design guardrail 2). All five routes repeat the design-only boundary in both `## Boundaries` and `## What This Route Does NOT Do`. **No boundary breach. PASS.**

### Appendix C — Acceptance-Criteria Closure Re-Affirmation

| AC | Criterion (abbrev) | Re-affirmation source | Verdict |
|---|---|---|---|
| AC1 | `/frontend` dispatches; catalogue on empty-arg; unknown route fails fast, no fuzzy-match | dispatch SKILL prose (`## Dispatch` / `## Empty Arg` / `## Unknown Route`, "Do not autocomplete to the closest match") | MET |
| AC2 | `/frontend init` scaffolds `.context/frontend/` + a playground for a target; refuses non-empty | `init` SKILL Steps 1–4, idempotence refusal on non-empty tree | MET |
| AC3 | playground serves via `design:dev`; nav roams target→page→variant; `--sek-*` tokens load; agent-browser navigates + screenshots deterministically | Phase 2 evidence (fr-2-2 road-test) + playground infra at HEAD (B.3) | MET |
| AC4 | each conversational route loads sibling context by subject, phase-gated, writes its artefact per the four-element contract | sitemap/wireframe/design SKILLs + Appendix B.2 | MET |
| AC5 | design fans out N variants, attaches a recommendation, runs the model-judged agent-browser visual gate, pins a committed artefact | design SKILL Phases 2–4 + Phase 6 evidence (fr-6-1 diff-and-fix loop) | MET |
| AC6 | frontend registered in README; dispatch skill present; house-style conformant | `.frameworks/README.md` `### frontend` + `.claude/skills/frontend/SKILL.md` | MET |
| AC7 | pin schema byte-symmetric across design / library / pin template / Data Models | Appendix B.1 four-of-four | MET |
| AC8 | all validation gates green at each phase close; no baseline-red pass-through | Validation Results at HEAD (type-check/lint/build/test all exit 0) | MET |

No DRIFTED verdict. All eight ACs re-affirm MET.

### Appendix D — Cross-Spec Portability Residue

Scoped to the portable tree only (`playground/`, `scripts/`, `package.json` are project-local by design and not graded here). Commands run directly:
```
rg -in "wp-component-editor|wce-config|site/web/app|sek\.dev|tom-hopkins" .frameworks/frontend/   → zero matches
rg 'TODO|FIXME|XXX' .frameworks/frontend/                                                          → zero matches
rg -in "wp-component-editor" .claude/skills/frontend/SKILL.md                                       → zero matches
```
Zero project-identifier matches and zero in-flight markers in the portable tree; zero project-identifier matches in the dispatch SKILL. Illustrative tokens verified: every `website`/`starterkit`/`home` mention in the portable route SKILLs is explicitly flagged "illustrative examples only — e.g. …" or given as a generic slug example (`starter-kit`, `docs`) — none is a baked instruction target. The infra-driving-route carve-out applies to `design` (the tokens `playground`, `design:dev`, `agent-browser` are framework-standard infra names, permitted, and the SKILL carries the positive Boundaries statement naming the infra it drives). The `/frontend` slash-command surface and `--sek-*` token references are framework-standard, not leaks. **No genuine residue. PASS.** The "Blade / SEK YAML config" downstream-stack naming (L2) and the "Phase 5/6/7" cross-references (L3) are Low portability-polish items, not subject-id leaks, and do not invalidate the reuse promise.

### Appendix E — Assumption Validation Log Closure Disposition

Recommended closure-disposition text (source for `fr-final`'s `## Closure Disposition` write; this appendix does not edit spec.md):

- **A3** (one generated nav index serves both human roaming and agent-browser determinism) — **Confirmed** at Phase 2 / fr-2-review: fr-2-2's dual-path browser road-test drove one generated nav index via both a human `@ref` roam and a direct `agent-browser open .../variant-b.html`, with determinism CSS zeroing transitions unconditionally and two byte-identical screenshots. Grounding is specific, not boilerplate.
- **A5** (`templates/` holds design-artefact templates, not the question-corpus shape) — **Confirmed** at Phase 1 / fr-1-review: fr-1-3's five `.frameworks/frontend/templates/` files carry zero `categories`/`frameworks`/`questions` keys and are genuinely design-artefact-shaped. Grounding specific.
- **A1** (route decomposition sitemap/wireframe/design/library + init is the right split) — **Partial / Pending, deferred-by-design.** All five route/init seams authored cleanly against their archetypes with no merge/split pressure observed at the authoring level; the row's own outstanding evidence — a real non-fixture end-to-end dogfood descent — remains unexercised. Not overclaimed.
- **A2** (content stage derives per-page messaging from a thin marketing layer) — **Partial / Pending, deferred-by-design.** The derive-not-consume behaviour held for one page's content stage on a fixture (fr-5-1 Scenario 1); a real dogfood run accrues the rest.
- **A4** (model-judged visual diff suffices for v1) — **Partial / Pending, deferred-by-design.** The model-judged diff loop held for one page / one fix cycle on a throwaway fixture (fr-6-1); a real non-fixture run and a contested-judgement case remain.
- **A6** (raw Tailwind HTML ports near-mechanically to Blade under the two guardrails) — **Partial / Pending, deferred-by-design.** Render-surface and authoring-under-guardrails evidence only; the Blade-port half stays open until a pin is actually ported to a theme — a **downstream** praxis theme-build spec.
- **A7** (interactivity judged statically + flagged as re-authored downstream) — **Partial / Pending, deferred-by-design.** The flag mechanism round-trips for the absence case (`interactivity-flags: []`) only; the positive-flagging case for a genuinely JS-dependent variant is unexercised.

None of A1/A2/A4/A6/A7 can close without a **real non-fixture end-to-end dogfood descent**, which the spec's `## Review Triggers` and `### How We'll Learn` explicitly schedule ("Dogfood the first real end-to-end run on the `website` / `starterkit` targets"). Marking any as a failure, or silently flipping one to Confirmed without dogfood evidence, would be a finding — none is present. Carry-forward first-cycle watch-items: the real-dogfood-descent reality test (A1/A2/A4), the Blade-port hypothesis (A6, downstream theme-build spec), and the positive interactivity-flag case (A7). These are watch-items, not findings.

### Diagram Accuracy (feeds the closure flip)

The prescriptive diagram at `.context/praxis/diagrams/architecture/frontend-framework-flow.md` accurately depicts the shipped framework flow: the read-only sibling-context cylinders grounding IA/messaging; the `init → .context/frontend scaffold + playground/{target}/` bootstrap; the `sitemap → wireframe (content B&W) → wireframe (layout) → design` descent (the WF1/WF2 split matches wireframe's two-stage Phase 2/Phase 3 gate); `design → playground variants → machine recommendation → agent-browser visual gate → human commits pin → pin(index.html+rationale.md+content.md+meta.yaml) → library`; the dotted `library → design` brownfield edge (redirected from LIB→WF2 to LIB→DES by fr-7-1 in commit 43d6ba8a, matching the authored `/frontend design {target} {page}` dispatch); the dotted `design → wireframe` restructure feedback; the dotted deferred `design → brand` token-pressure proposal; and the out-of-scope `library → praxis Blade/SEK theme build` handoff. Every edge corresponds to authored behaviour. **The diagram is accurate and the closure flip to `implemented` is warranted.** (This review does not perform the flip — the documentation step owns it.)

---

## Recommendation: APPROVE

The spec is coherent and complete as a whole. The Phase 2 code gates are green at HEAD (type-check/lint/build/test all exit 0; 2073 tests pass) with no baseline-red pass-through (AC8). The pin schema is four-of-four byte-symmetric (AC7, Appendix B.1). Both route archetypes are correctly shaped with two-sided gate-polarity intact (Appendix B.2). The design-only boundary holds everywhere (Appendix B.4). The portable tree carries no project-identifier residue and no in-flight markers (Appendix D). All eight Acceptance Criteria re-affirm MET (Appendix C). All seven canonical phase reviews exist (Appendix A), every phase-review finding was remediated or explicitly kept, and there are zero open coordination notes across the spec. A1/A2/A4/A6/A7 remain Partial/Pending by design, with the dogfood run scheduled by the spec's Review Triggers — the honest closure disposition, not a gap. The prescriptive diagram is accurate and warrants the `implemented` flip.

The only findings are three Low portability-polish items (L1 stale `routes.md` Status prose; L2 "Blade/SEK" downstream-stack naming in route prose vs the genericised pin-rationale.md; L3 spec-phase-number cross-references in portable prose). All three mirror the spec's own approved framing or an inherited sibling-house pattern, none breaks resolution or the reuse promise, and all are addressable in a future portability pass or optional review-fix. They do not block closure.

Closure proceeds: `fr-final` may advance the spec from `active.yaml` to `completed.yaml` and write the closure disposition (Appendix E is its source), and the documentation step may flip the diagram to `implemented`.

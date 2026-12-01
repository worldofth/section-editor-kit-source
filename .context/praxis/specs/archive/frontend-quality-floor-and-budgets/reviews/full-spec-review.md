# Full-Spec Review: frontend-quality-floor-and-budgets

## Executive Summary

This spec raises a mechanical quality floor and an expressive-budget layer beneath the shipped `frontend` design workshop, both hanging off a single compiled `design-contract.md` derived from brand — the spine every downstream mechanism reads. Across six sequential phases (11 implementation tasks, all `passed`) the spine, the detector floor, the five-axis budget layer, the motion-measurement pass, the adversarial pre-read, and the frontend→brand feedback loop were delivered coherently, with every producer/consumer touchpoint matching field-for-field and every prior-phase review finding resolved in-phase via its review-fix. Independently re-run at HEAD, all four validation gates are green (type-check, lint, 2109 tests, build), the design-contract is idempotent with the exit-1/exit-2 freshness contract intact, four-source pin-schema parity is byte-symmetric, subprocess discipline is uniform (`execFile` + args array, no shell), and the detector runs full-engine (a computed WCAG `low-contrast` finding fires — never the deps-less 2-rule degrade). The spec is coherent and complete: **APPROVE**, with the A1/A2/A3/A5/A6 assumption rows correctly remaining Pending-by-design (deferred to the first live design-session fan-out per the spec's own Review Triggers), and the prescriptive flow diagram accurate and warranted for the `prescriptive → implemented` flip.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `scripts/generate-design-contract.mjs` | +451 (new) | PASS — pure `computeArtifacts`, fixed-order emission, no timestamp, idempotent; transcludes brand verbatim |
| `scripts/check-design-contract-freshness.js` | +47 (new) | PASS — exit-1 stale / exit-2 computation-failed; source read inside the try (Phase-1 M1 fixed) |
| `scripts/generate-design-contract.test.ts` | +168 (new) | PASS — freshness shell + in-process idempotence + self-contained A4 subset-parser proof |
| `scripts/design-floor.mjs` | +257 (new) | PASS — flatten-and-invoke wrapper; explicit `designSystem` injection; `execFile`/args-array; temp cleanup in `finally` |
| `scripts/design-floor.test.ts` | +101 (new) | PASS — load-bearing full-engine `low-contrast` (WCAG) assertion vs deps-less degrade |
| `scripts/design-motion.mjs` | +1020 (new) | PASS — getAnimations manifest outside determinism envelope; self-contained media reset (Phase-4 M1 fixed); ported bounce/marquee/pulse |
| `scripts/design-motion.test.ts` | +398 (new) | PASS — deterministic manifest + cap-evaluation fixtures |
| `scripts/generate-tokens.mjs` | +7/-1 | PASS — additive `resolveAlias` export only (pre-approved reuse deviation), no behavioural change |
| `scripts/impeccable.d.ts` | +79 (new) | PASS — scoped ambient shim matching the live module surface |
| `scripts/__fixtures__/**` | +170 (new) | PASS — pre-flattened floor fixtures + motion manifest fixtures |
| `.context/frontend/subjects/wp-component-editor/design-contract.md` | +321 (new, generated) | PASS — dual-audience: detector frontmatter + prose craft-floor + five-axis budget block; byte-deterministic |
| `.frameworks/frontend/routes/design/SKILL.md` | +50/-… | PASS — floor (inside envelope) + motion (outside) + pre-read dispatch + feedback-loop section; 4 gate sentences byte-unchanged |
| `.frameworks/frontend/routes/design/adversarial-pre-read.md` | +43 (new) | PASS — fresh-context reviewer, four-input contract, load-bearing `limitations` caveat |
| `.frameworks/frontend/routes/library/SKILL.md` | +7 | PASS — six-key pin enumeration + hyphenation guard extended to `budget-profile` + 5 axes |
| `.frameworks/frontend/templates/brand-proposal.md` | +62 (new) | PASS — canonical six-field proposal shape; SKILL points at it (no drift-prone duplicate) |
| `.frameworks/frontend/templates/pin-meta.yaml` | +16 | PASS — additive `budget-profile:` map after `provenance`; anchor-split comment |
| `.frameworks/frontend/templates/pin-rationale.md` | +10 | PASS — anchor-split note + rationale-prose extension |
| `.context/praxis/diagrams/architecture/frontend-quality-floor-flow.md` | +112 (new) | PASS — prescriptive flow, accurate to shipped contract→floor→budget→motion→pre-read→feedback |
| `.context/praxis/config/commands.json` | +1 | PASS — `check-design-contract` in validation block |
| `package.json` / `package-lock.json` | +6 / +494 | PASS — exact `impeccable@3.5.0` pin + runtime deps + `puppeteer.skipDownload` guard |
| `src/test/setup.ts`, `tsconfig.node.json` | +34/-24, +1/-1 | PASS — `typeof Element` guard (node-env floor test), impeccable shim include |
| praxis templates/lessons (composition-diagram, node-subprocess-wrapper, prompt-markdown-only, etc.) | additive | PASS — catalogue evolution captured during the spec |

## What's Good

- **The spine is genuinely load-bearing and self-consistent.** `design-contract.md` is compiled deterministically from brand (verbatim transclusion, no timestamp, fixed emission order), guarded by a side-effect-free freshness gate, and consumed at three distinct touchpoints (floor design-system input, budget vocabulary, motion easing/curve source) with identical field names at each. The generate↔check↔test loop is a coherent regenerate-never-hand-edit machine, independently re-proven idempotent at HEAD.
- **First executable-script surface, disciplined from the start.** All four node scripts funnel every subprocess through a single `runAgentBrowser`/`execFileAsync('agent-browser', args, …)` entry — args-array, no shell, no `Sync`, explicit `maxBuffer` — with the forbidden patterns named in each file's own doc comment. The detector is a pinned exact npm dep (not a deps-less checkout), and the floor test asserts a full-engine WCAG contrast finding to fail loudly if the pin ever silently degrades.
- **Determinism-envelope segregation is exactly right and empirically proven.** The floor runs *inside* the `determinism.css` envelope (it reads resolved styles, not motion); the motion pass runs *outside* it (the non-zeroed authored durations ARE the proof), with the script owning its own media state end-to-end so no caller can leak `prefers-reduced-motion` into it.
- **Every phase-review finding was resolved in-phase, not deferred to closure.** Phase 1 M1 (missing-source exit code) and M2 (dangling diagram) fixed; Phase 4 M1 (motion self-containment) and L1 (stagger grouping) fixed in the Phase-4 review-fix; Phase 5 M1 (variant-HTML handover) fixed in the Phase-5 review-fix; Phase 6 L1 (spec Data Models omission) fixed. The closure review inherits a clean slate.
- **Authority boundaries are stated redundantly and hold.** Frontend-proposes/brand-authors is asserted at three independent SKILL sites plus the template; the read-only stance on sibling `.context/{brand,marketing,discovery}/` trees is preserved; the design-contract stays generated-only (regenerates from brand, never hand-edited).
- **Honest AVL discipline throughout.** Generators repeatedly proposed "Confirmed (partial)"; documentation steps conservatively held rows at Pending on partial evidence. No row was over-advanced.

---

## Section 1: Code Findings

Findings are categorized by severity and numbered sequentially. All severities are equally actionable.

### Critical (C)

None.

### High (H)

None. Every High-risk closure surface named in the review scope was independently re-verified and holds: end-to-end spine data flow (no break, no field-name mismatch at any touchpoint); four-source `budget-profile` byte-parity (hyphenation intact, zero underscore forms); subprocess `execFile`/args-array discipline (no shell/`Sync`/injection); detector consumed as a pinned dep with a full-engine WCAG finding proving it is not the deps-less degrade; motion pass segregated outside the determinism envelope with the session-media reset present (and stronger than originally wired — now script-owned); frontend→brand propose-never-author boundary intact and subject-scoped.

### Medium (M)

None.

### Low (L)

**L1 — The `qfb-4-2` deviation record (and the AVL/session narrative) describes the session-media reset as SKILL-prose-instructed, but the shipped mechanism is script-owned self-containment.** (`tasks/index.yaml` qfb-4-2 deviation; `.frameworks/frontend/routes/design/SKILL.md:101`)

- **Defect**: qfb-4-2's recorded deviation says "SKILL prose now instructs `agent-browser set media light` reset before every motion-pass invocation." The Phase-4 review-fix subsequently moved the reset *into* `scripts/design-motion.mjs` (`captureOnce` forces `light` before the primary pass; `captureAnimations` resets to `light` in a `finally`), and the SKILL prose now correctly frames an explicit caller reset as "optional belt-and-suspenders, not required." The historical deviation record therefore describes a superseded mechanism.
- **Failure scenario**: A future reader consulting `tasks/index.yaml` to understand the current motion-reset contract is told the reset lives in SKILL prose, when in fact the script owns it — a mild misdirection with no runtime impact.
- **Why Low**: Deviation records are point-in-time audit entries of what happened during that task, not living contracts; the live SKILL and the live script are both correct and mutually consistent. No code or acceptance-criterion impact. Noted for completeness; no action required to close the spec (a one-line note could be folded into `qfb-final` if desired).

### End-to-End Data Flow Analysis

The primary artefact chain was traced touchpoint-by-touchpoint and every producer has a matching consumer with identical field names/shapes:

1. **brand (`tokens.json`/`rules.json`/`voice.yaml`/distilled-principles) → `generate:design-contract` → `design-contract.md`.** Producer: `computeArtifacts`. Consumers of the spine: (a) `design-floor.mjs`'s `loadDesignSystem()` reads the frontmatter value layer, runs `parseDesignFrontmatter` → `normalizeDesignSystem`, and injects it as the detector's `designSystem` (verified: the floor test resolves the *live* committed contract, so a frontmatter-shape drift would fail there); (b) the Phase-2 fan-out declares budget-profiles against the `budget-axes:` block + `## Expressive-budget axes` body; (c) `design-motion.mjs`'s `isEaseOutFamily` uses the contract's named ease-out family (with `tokens.generated.css` as the second live curve source — a deliberate, documented deviation, since the prose carries no literal bezier numbers by design). All three read the live file at runtime; none freezes a snapshot.
2. **Phase-2 direction-contract `budget-profile` → pin `meta.yaml`.** The five-axis map declared at fan-out is persisted "without transformation" onto the winning pin's additive sixth key, under the four-source byte-parity contract. Verified byte-symmetric across `design` SKILL Element 4, `library` SKILL Element 3, `pin-meta.yaml`, `pin-rationale.md`, and this spec's Data Models; hyphenation intact; zero underscore forms.
3. **floor findings + budget adherence + motion manifest → adversarial pre-read.** The pre-read's input contract expects exactly the three data artefacts *plus the variant HTML* (the Phase-5 M1 fix); the SKILL handover sentence now hands all four. Field shapes are consumed live (the pre-read re-reads each script's own public-contract comment rather than trusting a frozen field list).
4. **discovered pressure → `brand-proposal.md` → brand regenerates → contract regenerates.** The proposal names the pressure against the compiled contract's values (the pivot), lands subject-scoped under the frontend context, and never authors a brand artefact. The loop closes back through `generate:design-contract`, never a hand-edit.

No data is produced-but-never-consumed, and nothing is consumed-but-never-produced. The one place two live sources feed one consumer (contract prose + `tokens.generated.css` for easing) is deliberate and documented.

### Cross-Phase Consistency

Naming and pattern conventions established early are followed throughout. The `generate:X`/`check:X`/`generate-X.test.ts` trio (Phase 1) clones the brand `generate:tokens` precedent faithfully. The `runAgentBrowser` subprocess funnel (Phase 2) is reused identically by the motion script (Phase 4). The "sharpens, never gates" framing is stated verbatim for the floor (Phase 2), the motion pass (Phase 4), and the pre-read (Phase 5), each preserving the two existing human gates without adding a mandatory gate sentence (gate count independently confirmed unchanged). The pin-schema anchor-split (five original keys → frontend-framework spec; `budget-profile` → this spec) is stated identically across all four parity sources. `budget-axes` (the contract vocabulary/menu) vs `budget-profile` (the per-variant chosen levels) is a deliberate, consistently-honoured naming distinction. No drift where a later phase re-implements an earlier concept differently.

### Completeness Check

Every planned capability shipped; nothing was dropped. Phase 1 spine + freshness gate; Phase 2 pinned detector + flatten wrapper + gate wiring; Phase 3 five-axis vocabulary + per-variant declaration + four-source pin key; Phase 4 motion manifest + cap evaluation outside the envelope; Phase 5 fresh-context pre-read + first-level dispatch; Phase 6 proposal mechanism + authority boundary. Unplanned-but-in-scope additions: the two-illustrative-variant demonstration (qfb-3-2, to evidence axis orthogonality) and the script-owned media reset (Phase-4 review-fix), both improvements within stated latitude. The optional reduced-motion screenshot-diff render-proof was consciously scoped out in v1 (the cheaper two-pass getAnimations timing probe answers `reducedMotionRespected`), with the deferral recorded. No skill references a capability that nothing provides.

### Component Boundary Analysis

Clean handoffs between the design route, the four scripts, the pre-read subagent, and the pin/library templates. No overlapping responsibilities (the floor owns fundamentals; the motion pass owns what the static gate cannot see; the pre-read owns synthesis; the human owns the commit). No gaps (the `limitations` caveat explicitly covers the getAnimations blind spots — rAF/canvas motion, fast finite load animations — by handing the reviewer the variant HTML to weigh an empty manifest against). No stale references — the Phase-6 reconciliation removed the now-contradictory "out of scope for a design session's writes" phrasing rather than leaving it standing beside the new proposal write.

### Previous Review Integration

All six phase reviews were read; every deferred/non-blocking finding was tracked to resolution:

- **Phase 1 M1** (missing `tokens.json` → exit 1 not exit 2): FIXED — the source read is now inside the try in `check-design-contract-freshness.js` (exit-2 path independently re-verified at HEAD).
- **Phase 1 M2** (dangling `frontend-quality-floor-flow.md` referenced by 12 tasks): FIXED — the diagram now exists at the shared root and a spec-local mirror.
- **Phase 1 L1–L3** (handoff miscount, reflection-format, AVL wording nits): documentation-only, non-propagating.
- **Phase 3 L1** (ambiguous `diagrams:` path resolution): resolved by the `tasks/index.yaml` header note documenting resolution against the shared `.context/praxis/diagrams/` root.
- **Phase 4 M1** (motion script not self-contained re: session media) and **L1** (whole-variant stagger grouping): BOTH FIXED in the Phase-4 review-fix (`design-motion.mjs` +91/-21 — explicit per-pass set-media + `finally` reset; identity-grouped stagger detection). Independently confirmed at HEAD.
- **Phase 5 M1** (SKILL handover omitted the variant HTML the pre-read contract requires): FIXED in the Phase-5 review-fix (SKILL:105 now hands the variant's own HTML/markup; the diagram changelog records the same). **L1** (validation record over-supplied an input) dispositioned forward as a validation-record note, not a deliverable defect.
- **Phase 6 L1** (spec Data Models omitted the brand-proposal artefact class): FIXED — `spec.md` Data Models now carries the six-field brand-proposal paragraph with its subject-scoped home.

Nothing fell through the cracks. The qfb-6-review's "A1/A2/A3/A5/A6 inherited-open for closure" framing is correct and is discharged in Appendix E below (it is not a Phase-6 miss).

### Spec Fidelity

The implementation matches the specification. All deviations are recorded in progress sessions and the `tasks/index.yaml` deviation arrays with rationale; none is silent drift. The deviation-budget overrun (`current_count: 10` vs `expected_per_10_tasks: 4`; plan expected 3–4 across 11 tasks) concentrates in `qfb-2-1` (3 budget-counted), `qfb-4-1` (6 budget-counted), and `qfb-4-2` (1). Assessed individually, these are legitimate in-scope discoveries, not scope creep: qfb-2-1's are blocking-latent-bug allowances (the `--legacy-peer-deps` peer conflict, the node-env `Element`/`window` polyfill guards, the `@vitest-environment node` annotation the detector's browser-feature-detection requires) plus one pre-approved fixture-authoring choice; qfb-4-1's six are threshold/precedence translations of the invited genuine-unknown envelope-escape design judgement (the Phase-4 analogue of Phase-2's flatten step) plus live-discovered root-cause fixes (computed-style easing preference, the NUL-byte sort-key fix); qfb-4-2's one is the live-discovered media-leak reset. Each was validated live and left the delivered pipeline correct. No budget-counted deviation was actually silent scope drift, so there is no Spec-Fidelity finding — the overrun is a legitimate reflection signal (this being the framework's first executable-script surface and first cross-framework contract, both flagged in the plan's Deviation Budget as historically surfacing bounded in-scope fixes) rather than a fidelity breach.

### Process Observations

#### Systemic Friction Points

Across the 14 process-reflection sets, the dominant cross-phase friction was **`agent-browser 0.9.1` environmental discovery** (Phases 2 and 4): the `var(`-skip flatten requirement, the cross-invocation `reduced-motion` media persistence, `network route --body` being silently non-functional, and Vite serving compiled CSS as `text/javascript` without `?direct`. These are genuine tool discoveries (not agent errors) and each was recorded into the script module-doc or SKILL prose so the next task inherited it. A secondary recurring friction was **presence-vs-count grep ambiguity** for axis names that are also ordinary English words (`motion`, `delight`) — benign, resolved by reading context, and flagged for a template note.

#### Phase-over-Phase Improvement

Friction decreased markedly over the arc. Phases 1–4 (the executable surface) carried the environmental-discovery cost; Phases 5–6 (pure conversational-SKILL edits) reported near-empty `tool_friction` with first-try surgical Edits, because the `handoff-runtime-read` + copy-paste-anchored-Edit discipline was by then routine. The `conversational-skill-validation-discipline` three-layer contract (generator records → evaluator re-derives → reviewer reconciles) demonstrably worked as designed four times, and it was the live road-test layer (not the unit fixtures) that surfaced the Phase-4 session-media leak — a validation-design success.

#### Step-Specific Patterns

Generator reflections centred on environmental/tooling discovery; evaluator reflections centred on independent-re-derivation mechanics (ESM bare-specifier resolution requiring the scratch script live inside the project tree; the `normalizeDesignSystem({ frontmatter, sourcePath })` wrapper-object call shape failing silently). Documentation reflections centred on AVL-disposition discipline (resisting the pull to close rows on review-trigger-discharge evidence). These are distinct, consistent, step-specific signatures — each routed to a targeted template note in Section 3.

#### Prompt Improvement Recommendations

1. Add an **"upstream shared-session state pre-flight"** step to `templates/generator/skill-implementation.md` — probe emulated `matchMedia`/`set media` state before authoring wiring prose for any second script sharing an `agent-browser` session (evidence: qfb-4-2 discovered the media leak only via the full road-test; the gap would have recurred at the Phase-5 pre-read wiring).
2. Add to `templates/evaluator/prompt-markdown-only.md` an **independent-re-derivation constraint** that scratch scripts importing project wrappers must live inside the project tree (evidence: qfb-5-1 evaluator's `ERR_MODULE_NOT_FOUND` from the scratchpad path) and a **presence-not-count grep** note for common-word identifiers (evidence: qfb-3-2 evaluator, recurring in Phase-3 Appendix B).
3. Add a top-of-file framing sentence to `templates/documentation/deviation.md` clarifying the deviation-vs-review-trigger distinction and the AVL-disposition scope (evidence: qfb-6-1 documentation reflection).

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

Every prescribed lesson was applied and code-confirmed across the spec, with no claimed-but-contradicted instance and no non-prescribed lesson violated:

- **`schema-generation-invariant` (w3)** — Phases 1, 3. Regenerate-never-hand-edit + idempotence-as-proof held on every generator touch; independently re-proven idempotent at HEAD. Applied a fourth+ time cleanly.
- **`handoff-runtime-read` (w5)** — Phases 1–6. Same-file sequential edits sited by structural marker off the predecessor's *latest*-iteration handoff, not stale line numbers. Zero stale-anchor retries in the conversational phases.
- **`subprocess-injection-via-args-array` (w3)** — Phases 2, 4. Independently re-swept: zero `execSync`/`execFileSync`/`spawnSync`/`shell:true` executable hits; the sole subprocess site in each script is `execFileAsync('agent-browser', args, …)`.
- **`inline-embedded-infra-copy-drifts-without-a-seed-directory` (w2)** — Phase 2. The detector was pinned as an exact npm dep rather than vendored inline, sidestepping the seed-directory concern; the reciprocal drift-guard reappears correctly as the brand-proposal template↔SKILL bidirectional pointer (Phase 6).
- **`cross-source-schema-parity` (w5)** — Phase 3, the culminating instance. Four-source byte-symmetry independently re-verified (Appendix B); the underscore anti-finding held at zero.
- **`conversational-skill-validation-discipline` (w4)** — Phases 2, 3, 5, 6. Main-thread behavioural validation with three-layer cross-check; effective four times, including its first subagent-dispatch subject (Phase 5).
- **`conversational-vs-autonomous` (w4)** — Phase 5. Both pre-read dispatches confirmed depth-one first-level `Task` calls (`tool_uses: 0`, no intermediary orchestrator).
- **`test-failures-never-out-of-scope` (w5)** — all phases. Green at every gate; re-confirmed green at HEAD (2109 tests).
- **`spec-assumption-verification` (w3)** — Phases 3, 6. Template-embeds-runtime-reverification sub-pattern honoured (live-re-read instructions embedded rather than frozen snapshots).

### Suggested Actions

- **No new lessons required.** The spec's candidate patterns (in-repo reproduction of an external parser's subset to prove coexistence; marker-guarded verbatim transclusion with throwing boundaries; the agent-browser-driving-script subprocess shape) are real but already captured operationally in prompts/templates or covered by existing lessons; none has the cross-spec recurrence that warrants a standalone lesson.
- **One sharpening candidate for `conversational-skill-validation-discipline` (w4)** — surfaced by the Phase-5 review: when the validated behaviour is a subagent dispatch, the recorded dispatch's inputs must match the SKILL wiring's literal handover list exactly (no convenience extras), so the dispatched agent's own runtime-read instructions are genuinely exercised. This is a one-line clause sharpening an existing weight-4 lesson, not a new lesson. Route to the human-decision gate; not blocking.
- **No weight adjustments, deprecations, or merges recommended.** Every prescribed lesson applied at its current weight without strain.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

#### Per-Task (aggregate)

Prompt effectiveness was high across all 11 implementation tasks. Generators produced what the task-creation reasoning intended; the few substantive gaps traced to task-prompt latitude rather than template defects — most notably the Phase-5 M1 (the reviewer's handover input list was given latitude "without pinning an exact input list," which let the SKILL's three-item handover drift from the reviewer prompt's four-input contract). The create-tasks review loop demonstrably caught a real contract defect pre-dispatch (qfb-4-1's unsatisfiable "read caps from the number-less axis block" was corrected to "scan the live numeric ladder, emit measured facts + ladder-adherence flags, no level verdict" — and the delivered script implements exactly that). Validations arrays were accurate: `[type-check,lint,test,browser]` on the script tasks, `[]` (with main-thread behavioural evidence) on the conversational-SKILL tasks, matching each deliverable's real surface.

#### Cross-Phase Task Design Patterns

- **Prompt quality was high from Phase 1 and stayed high**; later tasks visibly incorporated earlier handoffs (the Phase-6 generator re-read the Phase-5 generator handoff for the same-file SKILL lineage).
- **Task-creation handoffs were useful downstream** — the flatten-step and envelope-escape design-judgement framings established a repeatable "invited genuine-unknown design judgement" idiom the later motion task reused.
- **The create-next-tasks review loop was effective** (the qfb-4-1 caps-source correction) and surfaced no repeated same-type problem suggesting a catalogue gap.
- **Systemic signal**: five consecutive tasks (qfb-2-2, qfb-3-2, qfb-4-2, qfb-5-1, qfb-6-1) customised the same two templates the same way — the main-thread conversational-SKILL-edit shape — which is the catalogue's own signal to name it a variant.

### Manifest Summary

| Task | Phase | Base Pipeline | Customisations | Template Deviations |
|------|-------|--------------|----------------|---------------------|
| qfb-1-1 | 1 | standard-pipeline (`generator/general.md`) | 5 (overlay T2-skip/T4-augment; `frontmatter-contract` static context; deviation.md) | none structural |
| qfb-1-2 | 1 | standard-pipeline (`generator/general.md`) | 5 (Predecessor-Output section; T4-as-transclusion-audit; empty context) | none structural |
| qfb-2-1 | 2 | standard-pipeline (`node-subprocess-wrapper.md`) | ~7 (subprocess-wrapper adaptation; detector-api context; deviation docs) | departs advisory `general.md` → `node-subprocess-wrapper.md` |
| qfb-2-2 | 2 | standard-pipeline (`skill-implementation.md`) | main-thread behavioural validation; `[browser]` precondition override | markdown deliverable + `[browser]` realised as recorded road-test |
| qfb-3-1 | 3 | standard-pipeline (`general.md` + pipeline overlay) | 3 (INNER_GATE=none; T4 budget/value-layer audit) | additive generator extension |
| qfb-3-2 | 3 | standard-pipeline (`skill-implementation.md`) | 4 (Phase Behavioural-S, no browser leg) | two illustrative variants vs one (within latitude) |
| qfb-3-3 | 3 | standard-pipeline (`skill-implementation.md`) | 5 (cross-source-parity three-layer directive; Pin-Parity phase) | extended existing rationale prose vs new section (delegated judgement) |
| qfb-4-1 | 4 | standard-pipeline (`node-subprocess-wrapper.md`) | 8 (motion-manifest static context; cap-source clarification; 4-audit evaluator) | departs advisory `general.md`; no Full-Engine-Live phase (in-script heuristics) |
| qfb-4-2 | 4 | standard-pipeline (`skill-implementation.md`) | 7 (Phase Br borrowed; `[browser]` precondition override) | markdown deliverable + `[browser]` override |
| qfb-5-1 | 5 | standard-pipeline (`skill-implementation.md`) | 5 (first-level-dispatch + boundary-reconciliation + runtime-re-verification checks; empty context) | `[]`-validation whose subject is a first-level dispatch |
| qfb-6-1 | 6 | standard-pipeline (`skill-implementation.md`) | 6 (Authority-Boundary check; combined skill-edit + from-scratch template authoring) | none structural |

### Cross-Phase Template Usage

**`generator/general.md` (+ generative-artefact-pipeline-verification overlay)** — 3 tasks (qfb-1-1, qfb-1-2, qfb-3-1). Evolution: well-evolved; both Phase-1 tasks and qfb-3-1 skipped the inner gate (INNER_GATE=none) and augmented T4 identically — a candidate to name the parameterisation explicitly.

**`generator/node-subprocess-wrapper.md`** — 2 tasks (qfb-2-1, qfb-4-1), both departing from advisory `general.md`, both re-deriving the same four-pattern subprocess funnel + pure/impure split. Candidate for a named "agent-browser-driving playground script" variant.

**`generator/skill-implementation.md` + `evaluator/prompt-markdown-only.md`** — 5 tasks (qfb-2-2, qfb-3-2, qfb-4-2, qfb-5-1, qfb-6-1). The single strongest cross-phase signal — same customisation five times (empty `context[]` + annotated runtime-read list; main-thread behavioural validation with a task-specific load-bearing check substituting for the dispatch-reconciliation check; the `[browser]`-as-recorded-road-test precondition override on three of them).

### Customisation Frequency

| Customisation | Occurrences | Tasks | Recommendation |
|--------------|-------------|-------|----------------|
| Main-thread conversational-SKILL-edit validation (empty context + Behavioural-S + task-specific check) | 5 | qfb-2-2, qfb-3-2, qfb-4-2, qfb-5-1, qfb-6-1 | Name a `skill-implementation.md` variant + `prompt-markdown-only.md` sub-pattern |
| `[browser]` on a markdown deliverable realised as recorded road-test | 3 | qfb-2-2, qfb-4-2 (+ fr-6-1 precedent) | Sanction the precondition path explicitly in `prompt-markdown-only.md` |
| node-subprocess-wrapper for an agent-browser-driving script (departing `general.md`) | 2 | qfb-2-1, qfb-4-1 | Name the first-class variant with the four-pattern funnel + pure/impure split |
| INNER_GATE=none + T4-augment on the pipeline-verification overlay | 3 | qfb-1-1, qfb-1-2, qfb-3-1 | Parameterise the overlay's staleness-only path + scripted verbatim-transclusion audit |

### Composition Diagram Accuracy

Template selections were consistently correct. The one systematic departure (advisory `general.md` → `node-subprocess-wrapper.md` for the two agent-browser-driving scripts) was a *correct* upgrade both times, indicating the composition diagram's selection criteria should route agent-browser-driving node scripts to `node-subprocess-wrapper.md` directly rather than to `general.md`.

### Specific Recommendations

**Recommendation 1** (priority: medium, scope: cross-template)
- **Template**: `templates/generator/skill-implementation.md` § Content-Authoring Adaptation + `templates/evaluator/prompt-markdown-only.md` § Phase Behavioural-S
- **Change**: Name a "Main-thread conversational-SKILL edit" sub-pattern — empty `context[]` + annotated runtime-read list, a main-thread behavioural validation with a task-specific load-bearing check (Authority-Boundary / First-Level-Dispatch / equivalent) substituting for the dispatch-reconciliation check when no subagent is spawned, plus a dispatch-wiring producer/consumer input-contract reconciliation check.
- **Evidence**: five same-shape customisations (qfb-2-2, qfb-3-2, qfb-4-2, qfb-5-1, qfb-6-1); the missing input-contract reconciliation is exactly why Phase-5 M1 slipped past both evaluator and documentation.
- **Rationale**: reduces per-task manifest re-derivation and closes the producer/consumer-drift blind spot.

**Recommendation 2** (priority: medium, scope: single-template)
- **Template**: `templates/generator/node-subprocess-wrapper.md`
- **Change**: Codify the "agent-browser-driving playground script" variant — the four-pattern subprocess funnel, the pure/impure split (exported pure decision functions + fixture tests; browser only in the evaluator smoke), and the determinism-envelope relationship (floor inside, motion outside).
- **Evidence**: qfb-2-1 and qfb-4-1 both re-derived the same adaptation.

**Recommendation 3** (priority: low, scope: single-template) — the three prompt-note additions in Section-1 Process Observations (shared-session pre-flight; in-project scratch-script constraint + presence-not-count grep note; deviation.md framing sentence). Each is a one-line briefing note removing a predictable, self-recovered friction.

---

## Phase 999-Specific Analyses

### Appendix A — Dual-Write Retroactive Sweep

Mechanical sweep of `reviews/` against `tasks/index.yaml` `meta.phases`:

```
for phase in 1 2 3 4 5 6; do test -f "reviews/phase-${phase}-review.md" || echo "MISSING: ..."; done
→ OK: phase-1..6-review.md   (zero MISSING)
```

All six canonical `reviews/phase-{N}-review.md` files are present; no phase review lives only at the per-task `handoffs/review-result-1.md` path. The dual-write discipline holds retroactively across every phase. **Verdict: PASS.**

### Appendix B — Framework/Script Schema Self-Consistency

- **B.1 — Four-source `budget-profile` byte-parity.** Independently re-grepped across `design` SKILL Element 4, `library` SKILL Element 3, `pin-meta.yaml`, `pin-rationale.md`, and spec Data Models. All five carry `budget-profile` (hyphenated), the five axes (`color-strategy`/`typographic-expression`/`depth-materiality`/`motion`/`delight`) and the three levels (`restrained`/`considered`/`maxed`) hyphenated exactly; `rg budget_profile .frameworks/frontend/` returns zero. `pin-rationale.md` deliberately references `budget-profile` as a whole (per qfb-3-3's scoping decision) — consistent, not a gap. **PASS.**
- **B.2 — Generate↔check↔freshness-test pipeline.** The checker recomputes what the generator emits (`computeArtifacts`) and byte-diffs the committed file; the test shells the checker; regeneration at HEAD produced zero `git status` lines (idempotent); exit-1 (stale) and exit-2 (computation-failed) are distinct code paths, both independently re-fired. **PASS.**
- **B.3 — Gate wiring points.** Floor call sits inside the determinism envelope between direct-URL navigation and screenshot (SKILL:97 — "belongs inside this phase's determinism envelope alongside the screenshot"); motion pass sits outside it as a distinct step (SKILL:101); adversarial pre-read dispatches after the motion pass and before the still-human commit gate (SKILL:105). No new mandatory gate sentence added; the two human gates are byte-unchanged. **PASS.**
- **B.4 — `brand-proposal.md` field set canonical in the template, SKILL points at it.** The template header states the SKILL "mirrors it… rather than re-deriving the field set inline"; the SKILL section (`## Frontend→Brand Feedback Loop`) says "mirrors the live `.frameworks/frontend/templates/brand-proposal.md` shape — read that template live… rather than re-deriving its field set here," then gives a compressed prose outline, not a duplicated field-by-field spec. Bidirectional pointer, no drift-prone duplicate. **PASS.**
- **B.5 — Verdict:** framework/script self-consistency holds across all four sub-checks.

### Appendix C — Acceptance-Criteria Closure Re-Affirmation

| Acceptance Criterion | Status at HEAD | Evidence |
|----------------------|----------------|----------|
| Detector floor catches known fundamentals on a bad rendered variant; empty on a clean one; never deps-less | MET | `design-floor.test.ts` asserts full-engine `low-contrast` (WCAG maths the 2-rule degrade cannot produce) + `gradient-text`/`tiny-text`/`dark-glow` on the bad fixture, `[]` on clean; `impeccable@3.5.0` pinned exact with runtime deps installed |
| Design-contract regenerates deterministically; freshness fails on drift; exit-1-vs-exit-2 intact | MET | Idempotent regen (zero `git status`); stale → exit 1, corrupt source → exit 2, both re-fired independently this review |
| Each fanned-out variant carries a five-axis budget declaration + direction-contract; winner's `budget-profile` on its pin with four-source parity | MET (infrastructure) | SKILL Phase-2 direction-contract requirement + pin `budget-profile` key; four-source parity byte-symmetric (Appendix B.1). Full behavioural proof needs a live fan-out (Appendix E, A2/A3) |
| Out-of-box variant passes the floor while spending the budgets | MET-at-infrastructure-level | qfb-3-2's out-of-box illustrative variant walked a four-fundamental floor-check table; full proof deferred to a live floor run against a rendered maxed variant (A5 Pending) |
| Motion pass emits a deterministic manifest, evaluated vs caps, outside the determinism envelope | MET | `design-motion.mjs` + `design-motion.test.ts`; live two-variant road-test returned real non-zeroed 400ms/1000ms durations (outside-envelope proof) |
| Adversarial pre-read returns an overridable per-variant read at the still-human commit gate | MET | `adversarial-pre-read.md` + first-level dispatch wiring; two real dispatches recorded; human owns commit, may override every word |
| Discovered pressure proposable back to brand without frontend authoring brand artifacts | MET | `brand-proposal.md` + `## Frontend→Brand Feedback Loop`; propose-never-author asserted at three SKILL sites; boundary re-verified (Appendix E discharge of the Phase-6 trigger) |
| All validations green; no regression in shipped frontend routes | MET | type-check/lint/test/build all exit 0 at HEAD (2109 tests); the four gate sentences of the design route byte-unchanged |

Every AC is MET; the ACs whose *full* behavioural proof requires a live multi-variant design session are MET-at-infrastructure-level and cross-referenced to Appendix E.

### Appendix D — Cross-Spec Portability Residue

The canonical stratum grep was run over the changed portable surface `.frameworks/frontend/` (`design/SKILL.md`, `library/SKILL.md`, `pin-meta.yaml`, `pin-rationale.md`, `brand-proposal.md`, `adversarial-pre-read.md`):

- **Stratum 1 (subject/project identity — `wp-component-editor|wce-config|site/web/app|sek.dev|section-editor-kit`)**: zero hits across all six files. Hard-ban clean.
- **Stratum 2 (infra names)**: `agent-browser`, `playground`, `design:dev`/`design:nav` appear only as the infra the design route legitimately drives, backed by the SKILL's positive Boundaries statement ("it legitimately drives two pieces of framework infrastructure… driving them is this route's job, not a boundary violation"). Permitted per the infra-driving-route carve-out — not stratum-2 leaks.
- All identity references in the portable surface are `{subject}`/`{target}`/`{page}`/`{variant}`/`{pin-id}`/`{proposal-id}` placeholders.

The node `scripts/` and the generated `design-contract.md` are project-bound infrastructure authored **at** this project **for** this project — they legitimately name the brand subject, npm scripts, and paths, and are **not** portable-surface deliverables; a portability grep over them surfaces the project's own identifiers by design. That is project-bound-by-design, not leakage. **Verdict: no portability finding.**

### Appendix E — AVL Closure Disposition

This is the authoritative source text `qfb-final` will transcribe into `spec.md`'s `## Closure Disposition`. Each row of the `### Assumption Validation Log` (H3 under `## Epistemic Humility`) is dispositioned against delivered evidence:

- **A4 (dual-audience contract coexists with the detector's YAML-subset parser; unknown keys ignored) — CONFIRMED.** Phase 1 round-trip through the real detector `parseFrontmatter`/`normalizeDesignSystem` + unknown-key/list/prose-body inertness (self-contained subset-parser test AND real-detector round-trip); Phase 2 live `normalizeDesignSystem` on-token/off-token discrimination; re-verified at the Phase-2 contemplative pause. This closure review re-confirms: the floor test resolves the *live* committed contract, so a frontmatter-shape drift would fail there, and the budget block below the frontmatter fence is inert to the parser.
- **A1 (flatten feeds rendered DOM across arbitrary variants) — PENDING (by design).** Partial evidence across Phases 2–4 (two variants' flatten paths confirmed live; the detector processed real resolved DOM and fired 9 real findings including WCAG low-contrast). Full cross-variant certification awaits a lived multi-variant fan-out.
- **A2 (five axes are the right orthogonal set) — PENDING (by design).** Declared in the contract + first-exercised by two illustrative variants with independent per-axis allocation (Phase-3 Appendix A confirmed floor-safe orthogonality). Full certification awaits a real N-variant fan-out with human/model grading.
- **A3 (leveled budget values reliably producible + gradeable) — PENDING (by design).** Producibility shown at the illustrative level; gradeability (human + model judging adherence across a real fan-out) not yet exercised.
- **A5 (out-of-box = maxed-with-fundamentals-intact, no floor drift) — PENDING (by design).** The framing is expressible and was walked against a four-fundamental floor-check table; full proof needs a live floor run against a rendered maxed variant and a concentration-narrow variant.
- **A6 (delight budgetable beyond motion + compositional boldness) — PENDING (by design).** The motion-measurement arm is confirmed working (Phase 4) and the pre-read's per-axis budget-adherence synthesis was first exercised (Phase 5); full delight allocation grading awaits a live fan-out.

This is deferred-by-design, not a gap: the spec authored infrastructure exercised by downstream real design-session fan-outs, not a live fan-out within the spec — exactly as the spec's Review Triggers prescribe ("After Phase 3 — confirm the five-axis set holds in practice"; the contemplative pause after Phase 2). A closure record that silently flipped any of A1/A2/A3/A5/A6 to Confirmed on authoring-only or partial evidence would itself be a finding; none was so flipped.

**E-verdict:** the AVL closes with exactly **one row Confirmed (A4)** and **five Pending-by-design (A1/A2/A3/A5/A6)**. This is the disposition `qfb-final` writes durably into `spec.md`.

### Diagram-Flip Warrant

`.context/praxis/diagrams/architecture/frontend-quality-floor-flow.md` was verified against the shipped contract. It accurately depicts the full flow: the four read-only brand cylinders → `generate:design-contract` → the dual-audience spine + freshness gate; the Phase-2 fan-out carrying a direction-contract `budget-profile` across the five named axes with 1–2 out-of-box variants; the Phase-3 gate flattening rendered DOM before the pinned Impeccable detector; the motion pass explicitly outside the `determinism.css` envelope; floor findings + budget adherence + motion manifest feeding the fresh-context adversarial pre-read (its notes correctly enumerate all four inputs including the variant HTML, per the Phase-5 M1 fix); the human commit as the sole gate; the pin carrying the additive `budget-profile` key under four-source parity; and the dotted feedback loops (proposal → regenerate; library → fan-out brownfield reuse). The mermaid graph folds "budget adherence" into the floor-findings label and does not draw the variant-HTML as a separate node, but the accompanying prose notes enumerate all four pre-read inputs — an acceptable flowchart-granularity simplification, not an inaccuracy.

**Warrant: the diagram is accurate and the flip to `implemented` is warranted.** The DOCUMENTATION step (`qfb-final`) performs the `/mermaid-diagram update-status … implemented` flip on this warrant; this review does not flip it.

The parent flow `.context/praxis/diagrams/architecture/frontend-framework-flow.md` (touched at a high level by qfb-2-2/qfb-3-2/qfb-4-2) depicts the design route at an altitude the new floor/motion/pre-read mechanisms sit *inside*; it requires no structural edit (consistent with the Phase 2/3/4 reviews). No change needed.

---

## Recommendation: APPROVE

The spec is coherent, complete, and closes cleanly. The compiled design-contract is a genuinely load-bearing spine with every producer/consumer touchpoint matching field-for-field; the detector floor runs full-engine against flattened rendered DOM (never deps-less); the five-axis budget layer is declared, per-variant-carried, and pinned under byte-symmetric four-source parity; the motion pass is correctly segregated outside the determinism envelope and self-contained about its own session-media state; the adversarial pre-read is a first-level dispatch that sharpens without gating; and the frontend→brand feedback loop proposes-never-authors with brand's authority intact. All four validation gates are green at HEAD with no regression in the shipped frontend routes, the freshness exit-1/exit-2 contract and idempotence were independently re-fired, and all six canonical phase reviews are present with every prior finding resolved in-phase.

There are no Critical, High, or Medium findings. The single Low (a historical deviation record describing a mechanism the Phase-4 review-fix superseded) has no runtime impact and needs no action to close. The A1/A2/A3/A5/A6 assumption rows remaining Pending is the **expected correct closure outcome** — deferred by design to the first real design-session fan-out per the spec's own Review Triggers — and is not a reason to withhold approval. The prescriptive flow diagram is accurate and the `prescriptive → implemented` flip is warranted.

- **APPROVE**: Spec is coherent and complete; the single Low is optional polish. Proceed to `qfb-final` (transcribe the Appendix-E AVL disposition into `spec.md`'s `## Closure Disposition`, flip the diagram to `implemented`, and move the spec from active to completed).

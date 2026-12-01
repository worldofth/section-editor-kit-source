# Code Review: frontend-framework - Phase 6: design route

## Summary

Phase 6 authored the **third** conversational route in the `frontend` framework tree — `.frameworks/frontend/routes/design/SKILL.md` — plus its main-thread behavioural-validation record with a **live `agent-browser` road-test** (`tasks/fr-6-1/generator/validation-evidence.md` + five cited screenshots under `handoffs/screenshots/`). The `design` route is the framework's **core loop**: a phase-gated, single-voice, main-thread workshop that, for one page of one build target at a chosen altitude (layout / section / element), fans out N raw-Tailwind-HTML variants (in-box + out-of-box) into the Phase 2 `playground/{target}/{page}/` render surface, attaches an **advisory** machine-written recommendation, closes the fan-out at the **human-selects-the-reference** gate, runs a model-judged `agent-browser` visual gate against that human-selected reference, and pins the chosen variant to `library/{pin-id}/` as the four-file pin (`index.html` + `rationale.md` + `content.md` + `meta.yaml`). It reads the sibling `.context/{brand,marketing,discovery}/` trees, the target's `sitemap.md`, and the page's `wireframes/{page}.md`; it writes only variant HTML under `playground/{target}/{page}/` and the pin. Uniquely among the route SKILLs, it **legitimately drives** two pieces of framework infrastructure (`playground/` via `design:dev`, and `agent-browser`), and the SKILL states this positively so the infra references are not mistaken for authoring-project leaks. **fr-6-1 owns the pin schema** — the third of four `cross-source-schema-parity` sources (weight 5).

The single implementation task (fr-6-1) is a markdown SKILL with `validations: [browser]` (the browser gate is the generator's main-thread `agent-browser` road-test, not a code build). It passed its evaluator with **zero** findings across every phase, and carried four `pre_approved: true`, `budget_counted: false` planner-delegated deviations (core-loop phase decomposition, four-element contract shape, `pin-id` naming scheme, self-commit deferral). The fr-6-1 documentation step wrote the first partial-evidence AVL entries for A1/A4/A6/A7 in `spec.md`, all correctly left at `Pending`.

This review **independently re-ran every appendix command** — the gate grep, the three narrower portability sweeps, the three throwaway-surface cleanup `ls`/`find`, the determinism `md5sum` and the pre/post-fix `md5` inequality, the three verbatim quote-source checks against live sibling sources, the runtime-re-read embedding grep, and the three-source pin-schema parity — rather than trusting the fr-6-1 evaluator's recorded results. Every check reproduces clean: the four gate sentences are present verbatim one per phase (final closing without a forward pointer), the human-selection gate structurally precedes the visual gate, the two authoring guardrails are present as hard rules, portability carries zero project-identity residue (the single `website` hit is the phase's own illustrative carve-out), the five `meta.yaml` keys + four `rationale.md` sections + four-file set byte-match all three parity sources, and all three throwaway surfaces were cleaned up. No Critical, High, Medium, or Low findings. **Recommendation: APPROVE.**

This is a first review (no prior `phase-6-review.md` / `phase-6-re-review.md` exists), so the Re-Review Status section is omitted.

## Changes Overview

Phase 6 landed in commit `529ebbb7` (`[fr-6-1]: docs - author design route SKILL + behavioural validation`); the phase-start marker is `4b199b02` (`[fr]: chore - Create task folders for frontend-framework phase 6`). The working tree is clean (`git status --short` empty). Diff scope against the Phase-5 end (`16887e37..HEAD`):

| File | Changes | Assessment |
|------|---------|------------|
| `.frameworks/frontend/routes/design/SKILL.md` | +169 (new) | PASS — the deliverable; conversational-archetype conformant, four gates present, human-selection gate load-bearing, both guardrails present, portable, three-source pin parity clean |
| `tasks/fr-6-1/generator/validation-evidence.md` | new | PASS — two-scenario main-thread behavioural record with a real browser road-test; three sibling excerpts re-verified verbatim; determinism md5 reproduced; fixture inlined before cleanup; three surfaces cleaned |
| `tasks/fr-6-1/handoffs/screenshots/*.png` | new (5 files) | PASS — cited visual-gate evidence, all present; retained deliberately as evidence, not repo state |
| `.context/praxis/specs/frontend-framework/spec.md` | +4/-4 (AVL A1/A4/A6/A7) | PASS — partial first-exercise evidence, all four correctly left at `Pending`; no other line touched |
| `tasks/index.yaml` | fr-6-1 status→passed, 4 `pre_approved` deviations, `next_task: fr-6-review` | PASS — task-folder bookkeeping |
| `tasks/fr-6-1/handoffs/*`, `progress/session-014.md`, `progress/index.yaml` | new | PASS — handoffs and session record |

No `.ts`/`.tsx`/`.php` touched. The Phase 1–5 deliverables and the Phase 2 playground infra (`vite.config.ts`, `playground.css`, `determinism.css`, `generate-playground-nav.mjs`) are untouched. No writes into the sibling `.context/{brand,marketing,discovery}/` trees or brand `tokens.json`. No real (non-fixture) pin authored.

## Validation Results

**N/A (code-build sense)** — markdown SKILL deliverable; the `browser` gate is the generator's main-thread `agent-browser` render → screenshot → pin road-test, reconciled in Appendix A (not a code gate). The verification surface is the fr-6-1 evaluator's Phase Behavioural-S / Phase Br / Phase Pin-Parity / Phase Po (narrower) / Runtime-Re-verification-Embedding check, re-run independently in Appendix A/B below. There is no runtime type-check / lint / test / build to tabulate; `commands.json`-driven gates are `not-applicable` for a markdown deliverable. Every appendix command in this review was executed by the reviewer, not inherited from the evaluator's recorded output.

## What's Good

- **The human-selects-the-reference gate is load-bearing and enforced by construction.** The Phase 2 gate (SKILL line 87) closes the fan-out and requires the human to "Name the reference variant your eye lands on — the one the visual gate will compare the others against"; Phase 3 (line 91) opens "Only after the human has selected the reference variant: run the see → react → refine loop against `agent-browser`." The visual gate structurally **cannot** open against a machine-chosen reference. This is exactly the taste-in-the-loop discipline the whole framework exists to protect, and it is guaranteed by sequencing, not merely asserted.
- **The behavioural validation is a genuine main-thread recording with a real browser road-test, not a static-prose audit.** The determinism `md5sum` (`5b5a29d8…`) reproduced exactly on the still-present screenshots; the pre/post-fix `variant-c` hashes differ (`4aa9089b…` vs `252bfce7…`), corroborating a real edit rather than a relabelled duplicate; all five cited screenshots exist; a concrete diff-and-fix loop (the `w-fit` CTA correction) is recorded, not just "screenshots taken."
- **Both authoring guardrails are present as explicit hard rules** in Element 3 — (1) only complete literal Tailwind class strings with the silent-production-break rationale, and (2) JS interactivity flagged in `meta.yaml`, never assumed to port, with the Alpine-only-if-genuinely-static-unjudgeable carve-out. Both are load-bearing to the A6/A7 port hypothesis every downstream theme build depends on, and both held in the recorded variants (complete-literal class strings; `interactivity-flags: []`).
- **The narrower portability discipline is handled exactly right.** The SKILL carries zero `wp-component-editor` / `wce-config` / `sek.dev` / `tom-hopkins` residue, and the `playground` / `design:dev` / `agent-browser` references are correctly retained as framework infra with a positive Boundaries statement ("driving them is this route's job, not a boundary violation") — the route would break if they were scrubbed.
- **The three-source pin schema byte-matches all three present sources** — five `meta.yaml` keys with correct list-vs-scalar shapes, four `rationale.md` sections in order, the four-file set — and Element 4 names `page` as the load-bearing downstream cross-reference key and instructs the runtime to read both templates **live** rather than re-derive from prose.
- **The runtime re-read ("the live file wins") discipline is embedded in two places** — Context Loading (line 38) and Element 2 (line 123) — so the future runtime re-reads live sibling artefacts, playground infra, and pin templates rather than a frozen snapshot.
- **Honest AVL disposition.** A4 was proposed "Confirmed (partial)" by the generator's evidence file and correctly **overruled** to `Pending` by the documentation step per the partial-evidence third disposition; A6's port half is explicitly kept open; A7 is scoped honestly to the absence case only.
- **The fr-5-1 Low finding (L1) was closed in-phase.** fr-5-1's fixture-quote-unverifiable-after-cleanup gap does not recur: fr-6-1's generator inlined the throwaway `wireframes/fr6-page.md` literal content into the evidence file's Fixture Setup section before cleanup, so the fixture-sourced quotes stay independently re-checkable.

---

## Section 1: Code Findings

No Critical, High, Medium, or Low findings. The fr-6-1 evaluator surfaced zero findings across all eight phases; this review independently re-ran the load-bearing checks (gate grep, three portability sweeps, three cleanup probes, determinism + inequality md5, three verbatim quote-source checks, runtime-re-read grep, three-source pin parity) and reproduces every result clean. The two Low findings carried by the closest sibling (fr-5-1) do not recur here: L1 (fixture-quote-unverifiable-post-cleanup) was closed by the generator inlining the fixture content before cleanup; the L2-shape handoff misattribution is absent (fr-6-1's handoff correctly names the Phase 7 four-way pin-schema audit as the parity target, which is the schema this task actually owns).

### Critical (C)

None.

### High (H)

None.

### Medium (M)

None.

### Low (L)

None. (One trivial cross-source wording nuance — the `pin-rationale.md` template and the SKILL use the portable phrasing "the project's production templating language" / "after the HTML is ported", while spec Data Models line 218 retains the tech-specific "even after Blade translation" — is **not** a finding: it is not a schema-parity drift (the keys/sections/files all match), the SKILL's own phrasing is the portable form, and "Blade/SEK" is the framework's actual target technology, legitimately named in the spec's internal Data Models. See Appendix B for the rationale-in-full. No action.)

### Process Observations

#### Common Friction Points

The phase has one implementation task, so "multiple agents across different tasks" cannot arise. Within fr-6-1's generator reflection, two tool-call frictions recurred internally, both in the `agent-browser` road-test leg and neither affecting the deliverable:

1. **`agent-browser screenshot` with a repo-relative path failed silently** (exit 1, no file written) because the screenshot resolves against the browser session's working directory, not the shell cwd. Two capture rounds were lost before switching to absolute paths, which worked first try. This is a genuine gap in the project's agent-browser memory notes (which cover snapshot/`@ref` discipline and the default tmp dir, but not the explicit-path relative-path failure mode). Routed to Section 3, Recommendation 2.
2. **`pkill -f "playground/vite.config.ts"` inside a compound `&& … ; rm -rf` aborted the cleanup**, and `pgrep -f` false-positived on its own command line; a `curl` port-liveness probe was the reliable stop-confirmation. A dev-server-teardown discipline note, routed to Section 3, Recommendation 2.

#### Effective Patterns

- **Main-thread self-validation with a live browser leg** produced evidence the evaluator (and this reviewer) could independently reproduce byte-for-byte — the determinism `md5sum` re-computed identical, the pre/post-fix hashes re-confirmed different, and reading the actual PNGs corroborated the recorded visual diff by eye. The `conversational-skill-validation-discipline` main-thread requirement again demonstrated its value over a subagent-dispatched static-prose audit (which would additionally have auto-denied the `agent-browser` calls under restricted browser-testing-agent permissions).
- **Fixture-inline-before-cleanup** — the exact fr-5-review Recommendation 1 fix — was applied by the generator, closing fr-5-1's L1 gap on the first attempt.
- **Authoring-time pin-schema parity** (not deferred to Phase 7) meant the weight-5 schema was byte-symmetric with the templates and Data Models before the evaluator's confirmatory grep even ran.
- **Batched parallel Reads and `rg -F` verbatim checks** resolved first try (both generator and evaluator reflections report clean runs).

#### Prompt Improvement Recommendations

- The narrower-portability divergence (permit `playground` / `design:dev` / `agent-browser`, ban only subject/project-identity tokens) was correctly threaded through the generator prompt, the evaluator's Phase Po, and this review prompt — no agent mis-flagged the permitted infra. This three-surface consistency is worth preserving as the model for any future route that legitimately drives framework infra (see Section 3, Recommendation 1).
- The two agent-browser frictions above are memory-note gaps, not prompt-instruction ambiguities; the fix is a two-line addition to the project's agent-browser notes (Section 3, Recommendation 2), not a template edit.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

fr-6-1's `lessons` array in `tasks/index.yaml` (line 245) is `[conversational-skill-validation-discipline, spec-assumption-verification, cross-source-schema-parity]`. All three were woven into the deliverables (not merely cited), and the code/evidence confirms genuine application:

- **`conversational-skill-validation-discipline` (weight 4)** — *Prescribed*: run the validation main-thread, record verbatim from SKILL prose, three-layer cross-check, and (new this phase) drive a real `agent-browser` road-test. *Self-reported* (session-014 "Lessons Applied" + generator handoff): the generator ran main-thread as the SKILL's runtime including the live browser leg, recorded each scenario response verbatim with source citations, and inlined the fixture content before cleanup. *Code/evidence — confirmed*: `validation-evidence.md` records two scenarios with simulated `"yes"`/`"variant-a"` turns and a no-auto-dispatch wait at the human-selection gate; the determinism md5 reproduces; the three quoted grounding excerpts re-verify verbatim against the live sources (Appendix A.2). The three-layer cross-check (generator → evaluator → reviewer) is intact and all three layers agree. **Effective.**
- **`spec-assumption-verification` (weight 3)** — *Prescribed*: two-level — verify seams against live sources at authoring time AND embed a runtime re-read instruction. *Self-reported*: both levels applied — authoring-time verification of playground infra shape, pin templates, and sibling paths, plus the "the live file wins" embedding in Context Loading and Element 2. *Code — confirmed*: the runtime re-read instruction is present in both locations (grep re-run: lines 38, 123), and the authoring-time parity holds (Appendix B). **Effective.**
- **`cross-source-schema-parity` (weight 5)** — *Prescribed*: author Element 4 byte-symmetric with `pin-meta.yaml` + `pin-rationale.md` + spec Data Models at authoring time; fix direction is SKILL→templates, never the reverse. *Self-reported*: authored byte-symmetric with a parity table in the handoff; no template or Data Models edit made. *Code — confirmed*: the reviewer's independent three-source parity table (Appendix B) shows all five keys, four sections, and the four-file set match with no dropped/renamed/added/reordered element; `page` named as the cross-reference key. **Effective.**

No lesson was claimed-but-contradicted, no non-prescribed lesson was violated, and all three prescribed lessons are demonstrably reflected in the diff. `agent-git-discipline` and `out-of-scope-validation` (universal) are visibly present — read-only git, and the fr-7-1 mirroring obligation carried as a Phase 7 coordination note rather than pulled into scope.

### Suggested Actions

- **No weight change recommended.** `conversational-skill-validation-discipline` (weight 4) is now on its fifth clean behavioural application (df2-6-1, bcf-7-1, fr-4-1, fr-5-1, now fr-6-1) and scaled to a route that additionally drives a live `agent-browser` leg without modification — the weight is correct. `cross-source-schema-parity` (weight 5) is already at ceiling and its authoring-time-parity subdiscipline held cleanly for the schema-owning source. `spec-assumption-verification` (weight 3) held at both levels.
- **No new lesson recommended.** The one novel shape this phase surfaced — a route that legitimately drives framework infra, requiring a *narrower* portability sweep that permits the infra tokens — is best captured as a **template/guidance** sharpening (Section 3, Recommendation 1), not a standalone lesson: it is a mechanical portability-check calibration for a specific route class, not a cross-spec pattern of judgment. If a second infra-driving route recurs in a later spec and re-derives the narrower sweep from scratch, revisit whether it deserves promotion.
- **Optional sharpening candidate (defer):** `conversational-skill-validation-discipline` could gain a one-clause note that a behavioural validation with a **browser leg** must record a determinism assertion (a reproducible `md5sum` equality) and a concrete diff-and-fix loop, not merely "screenshots taken." This overlaps with the evaluator template's Phase Br (already present here) — prefer landing it once in the template before a lesson-text edit; do not do both preemptively.
- No deprecation or merge suggestions.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**fr-6-1** (the phase's only task; `task-creation-result.md` present):

- **Prompt effectiveness** — High. The prompt reused the fr-4-1/fr-5-1 two-job structure and the load-bearing main-thread constraint, pointed the generator at the live fr-5-1 `wireframe` SKILL as the house-style precedent, and concentrated its task-specific guidance on the three real departures (the core-loop phase flow with the human-selection gate as the Phase 2/3 boundary; the two authoring guardrails; the weight-5 pin schema fr-6-1 owns). The generator produced exactly what was intended: a conversational-archetype-conformant route whose defining structure is the see → react → refine loop gated behind human reference-selection, and it resolved all four delegated-latitude decisions soundly and recorded them as `pre_approved` deviations. Each resolution is genuinely reflected in the SKILL body — verified: four phases with the human-selection gate at the 2→3 boundary (lines 87/91); the re-derived four-element contract (each an independent H3); the byte-symmetric Element 4; the defer-the-commit Boundaries + Phase 4 statements.
- **Prompt issues** — None material. The only frictions (the two agent-browser tool-call issues) are environment/memory-note gaps, not prompt-instruction ambiguities.
- **Template catalogue usage** — Correct. The generator **combined** `session-skill.md` (conversational archetype backbone) with `general.md`'s Conversational-vs-Autonomous Validation section (behavioural recording) **plus a new `agent-browser` road-test leg** — the same fr-4-1/fr-5-1 composition extended for the browser gate. The session-skill template explicitly sanctions re-deriving the four-element contract, so the contract adaptation is an expected resolution, not a mismatch. Documentation used `deviation.md` (correct — genuine planner-delegated latitude) with a haiku→sonnet override matching fr-4-1/fr-5-1 (the doc step also runs the AVL audit and the diagram evaluation).
- **Validations accuracy** — `validations: [browser]` is correct (confirmed against `commands.json`): the SKILL is markdown so type-check/lint/test/build are `not-applicable`, but the design route's defining surface is a live `agent-browser` road-test, so the browser gate is real and load-bearing. The evaluator's Phase Br verified the recorded evidence and independently reproduced the determinism md5 and the playground cleanup rather than re-running the loop (correct — a dispatched subagent has restricted browser perms and re-execution introduces drift). Good calibration.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|---------------|----------------|---------------------|
| fr-6-1 | `templates/base/standard-pipeline.yaml` | 8 (main-thread execution + live agent-browser leg; generator COMBINES session-skill + general.md + browser road-test; design-route core-loop/two-guardrails/pin-schema content; NARROWER portability sweep permitting playground/design:dev/agent-browser; self-contained runtime-read list, empty `context[]`; evaluator markdown-only + grafted Phase Br + Phase Pin-Parity + Phase Po narrower + Runtime-Re-verification; documentation `deviation.md` + haiku→sonnet) | Generator combines two templates plus a browser leg (not verbatim); four `pre_approved` planner-delegated latitude resolutions recorded as deviations; documentation is `deviation.md` not `standard.md`; **evaluator authored against `prompt-markdown-only.md` where the plan named `evaluator/prompt.md` — see the template-provenance note below** |

### Pattern Observations

- **Customisation candidates:** The **main-thread-execution** and **generator-combines-session-skill+general.md** customisations now recur identically across fr-4-1, fr-5-1, and fr-6-1 (all three conversational frontend routes). fr-6-1 extends the pattern with the **live agent-browser road-test leg**. This is a stable, deliberate composition for behaviourally-validated conversational-SKILL tasks — a candidate for being named as a recognised composition in the session-skill template's guidance (with the browser-leg variant for routes that drive a render surface) so fr-7-1 (library) does not re-derive it from scratch. Priority low — it already works; naming it is a convenience.
- **Context removal candidates:** None. The manifest carries an empty `context: []` (self-contained prompt with a runtime-read list), which is the intended shape for a runtime-re-read-disciplined task — a static snapshot would actively undermine the "live file wins" discipline and risk the exact drift `cross-source-schema-parity` warns about. No unused static context to remove.
- **Optional step candidates:** None. All three pipeline steps ran and produced substantive output.
- **Handoff format candidates:** The evaluator's Phase Br browser-evidence-verification format (screenshots-present + reproduced-determinism-md5 + recorded-diff-and-fix-loop + independent cleanup `ls`) is sound and strengthened by the evaluator additionally viewing the PNGs by eye — worth preserving as the canonical browser-road-test verification shape.

### Specific Recommendations

**Template-provenance note (record for the audit trail — not a defect).** The project-plan (project-plan.md Phase 6, line 214) named fr-6-1's evaluator template as `evaluator/prompt.md` (conversational + browser). The task instead authored against the adapted `templates/evaluator/prompt-markdown-only.md`, dropping Phase 1 Mechanical Checks and grafting **Phase Br** (Browser-Road-Test Evidence Verification), **Phase Pin-Parity** (the weight-5 cross-source parity grep), Phase Po (narrower token set), and a Runtime-Re-verification-Embedding check in place of Phase C. This divergence is recorded in the manifest as a customisation. **Assessment: this is an improvement, not a drift.** The deliverable is a markdown SKILL with no code build, so the standard `prompt.md`'s type-check/lint/test/build machinery would be all-`not-applicable` and would bury the load-bearing behavioural / browser-evidence / pin-parity verification under vacuous mechanical rows. The markdown-only base + grafted browser/parity phases puts the actual verification surface front-and-centre. The divergence is surfaced here (per the review prompt's instruction) so it is on the audit trail rather than implied.

**Recommendation 1** (priority: low)
- **Template**: `templates/generator/session-skill.md` (portability-check guidance) and the evaluator Phase Po guidance.
- **Change**: Name the **infra-driving route** portability variant explicitly: when a conversational route legitimately drives framework-standard, project-agnostic infra (a render surface via an `init`-added npm script, a generic CLI such as `agent-browser`), the Po sweep bans only subject/project-identity tokens and baked literal target/page/pin-id, and **permits** the infra tokens — with a one-line note that scrubbing them would break the route. Cite the positive-Boundaries-statement pattern (the SKILL states driving the infra is the route's job) so the exemption is self-documenting rather than left to the reviewer to reconstruct.
- **Evidence**: fr-6-1 is the first route to drive framework infra; the narrower sweep was threaded correctly through the generator prompt, Phase Po, and this review prompt, and no agent mis-flagged `playground`/`design:dev`/`agent-browser`. Naming the variant prevents fr-7-1 or a future infra-driving route from re-deriving the calibration.
- **Rationale**: Converts a per-task prose customisation into named template guidance, removing a re-derivation step for the next infra-driving route.

**Recommendation 2** (priority: low)
- **Template**: the project's agent-browser memory notes (`Agent-Browser Patterns` in `MEMORY.md`), and — for browser-road-test-bearing tasks — the generator `general.md` browser-leg guidance.
- **Change**: Add two lines: (a) always pass `agent-browser screenshot` an **absolute** output path — a repo-relative path resolves against the browser session's working directory, not the shell cwd, and fails silently (exit 1, no file written); (b) tear down a background dev server by separating the `pkill`/`rm` into independent statements and confirming the port is down with a `curl` liveness probe, not `pgrep -f` (which false-positives on its own command line).
- **Evidence**: fr-6-1 generator reflection documents both frictions; two screenshot capture rounds were lost to the relative-path failure before switching to absolute paths.
- **Rationale**: Removes two recurring one-round-lost frictions from every future browser road-test; both are environment facts, not prompt ambiguities, so a memory-note addition is the right surface.

**Recommendation 3** (priority: low)
- **Template**: `templates/generator/session-skill.md` behavioural-validation section (or the `conversational-skill-validation-discipline` lesson text — prefer the template).
- **Change**: For a behavioural validation that includes a **browser leg**, require the evidence record to carry a reproducible determinism assertion (an `md5sum` equality across two captures of an unchanged variant) **and** a concrete diff-and-fix loop (the specific edit and the re-screenshot), not merely "screenshots taken" — mirroring the evaluator's Phase Br verification so the generator authors what the evaluator will check.
- **Evidence**: fr-6-1's evidence file did exactly this (determinism md5 + the `w-fit` fix cycle), and the evaluator's Phase Br verified it — codifying it on the generator side closes the loop for the next browser-leg task rather than relying on the generator to infer it.
- **Rationale**: Aligns the generator's authored evidence shape with the evaluator's verification shape, preventing a thin "screenshots taken" record that Phase Br would then have to bounce.

---

## Phase 6-Specific Analyses

Two appendices, per the review prompt's adaptation of the base template's appendix pattern. Every command below was **run by this reviewer**; the fr-6-1 evaluator's recorded results were not trusted.

### Appendix A — Conversational-Archetype Conformance & Behavioural + Browser-Road-Test Reconciliation

#### A.1 — Archetype conformance (incl. the human-selection gate + the two guardrails)

The SKILL carries the full conversational-workshop shape in the canonical order:

| Archetype element | Present? | Location |
|---|---|---|
| Full user-invocable frontmatter (`argument-hint: <target> <page>`, `user-invocable: true`, `model: opus`, `effort: max`) | Yes | lines 1–8 |
| Philosophy & Lifecycle — single-voice main-thread, no sub-agent dispatch, **AND** "drives playground + agent-browser as framework infra" | Yes (both halves) | lines 12–22 ("You are a single-voice facilitator… This route does not spawn sub-agents…" + "it legitimately drives two pieces of framework infrastructure… driving them is this route's job, not a boundary violation") |
| Context Loading with pre-init probe ordered first | Yes | lines 24–38 (probe at step 3, ahead of sibling reads at steps 4–8) |
| Pre-init Refusal with its three elements | Yes | lines 40–65 (tree-absent explanation / `/frontend init` recovery path / "No variant HTML and no pin were written.") |
| Phase-Gated Session Flow, gate-collapse-forbidding preamble | Yes | line 69 ("Do not collapse any gate into an autonomous transition, even when the conversation feels like it is flowing in one direction") |
| Every phase ends in the verbatim gate sentence | Yes | see gate grep below |
| Named four-element contract (each an independent H3) | Yes | lines 105–144 (Re-entry Detection / Wireframe + Sibling-Context Ingestion & Runtime Re-read / Variant Fan-out & Visual-Gate Discipline / Pin-Artefact Format) |
| Boundaries | Yes | lines 146–154 |
| What This Route Does NOT Do | Yes | lines 156–168 |

**Gate-sentence grep (reviewer-run):**

```
$ rg -i "wait for user to explicitly approve moving forward" .frameworks/frontend/routes/design/SKILL.md
… "Ready to move into the variant fan-out… Wait for user to explicitly approve moving forward, then proceed to Phase 2."  (line 79)
… "Name the reference variant your eye lands on… Wait for user to explicitly approve moving forward, then proceed to Phase 3."  (line 87)
… "The variants have been compared to the reference you selected… Wait for user to explicitly approve moving forward, then proceed to Phase 4."  (line 93)
… "Pin written to …/library/{pin-id}/ with its four files. Close the session, or keep refining the pin? Wait for user to explicitly approve moving forward."  (line 99)
$ rg -c "Wait for user to explicitly approve moving forward" … → 4
```

Four hits, one per phase (this route IS gated). The final phase's gate (line 99) correctly omits the forward pointer.

**Human-selects-the-reference gate — confirmed load-bearing.** The Phase 2 gate (line 87) closes the fan-out and requires the human to name the reference variant *before* Phase 3 opens; Phase 3 (line 91) begins "Only after the human has selected the reference variant: run the see → react → refine loop against `agent-browser`." The visual gate structurally cannot open against a machine-chosen reference. The **machine-written-recommendation-is-advisory** rule is present in Phase 2 (line 85, "It is advisory — the human's eye decides") and Element 3 (line 127, "but it is **advisory**: the human's eye decides"). The Phase-Gated Session Flow preamble (line 71) states the load-bearing sequencing rule explicitly ("the fan-out (Phase 2) MUST close and the human MUST select the reference variant before the visual gate (Phase 3) opens").

**The two authoring guardrails — confirmed present as hard rules** (Element 3, lines 131–134): (1) "Only complete literal Tailwind class strings" with the silent-production-break rationale; (2) "JS interactivity is flagged, never assumed to port" with the `interactivity-flags` mechanism and the Alpine-only-if-genuinely-static-unjudgeable carve-out (spec A7).

**Main-thread / no-sub-agent-dispatch statement AND the infra-positive statement** appear in both Philosophy (lines 16) and Boundaries (line 148). **No findings.**

#### A.2 — Three-layer reconciliation, incl. the browser road-test (generator records → evaluator re-read → reviewer independent re-read)

**Verbatim quote-source checks (reviewer-run against live sources):**

- **Brand voice** (`.context/brand/subjects/wp-component-editor/system/voice.yaml`, line 35): `punctuation: "no em dashes, ever (an AI-writing tell for this audience); …"` — matches the evidence's no-em-dash grounding excerpt verbatim.
- **Brand tokens** (`.context/brand/subjects/wp-component-editor/system/tokens.json`, line 57): neutral 95 `$description: "The cream field; never pure white"` — matches the evidence's `bg-surface` grounding excerpt verbatim.
- **Marketing conversion role** (`.context/marketing/subjects/wp-component-editor/cycles/2026-h2/sessions/conversion-hub-v1.md`, line 11): "**the starter kit becomes the primary conversion path and the main entry point.**" — present verbatim; grounds the recorded CTA "Install the starter kit".
- The **throwaway `wireframes/fr6-page.md`** excerpt was **inlined** into the evidence file's Fixture Setup section before cleanup (per the fr-5-review Recommendation 1 discipline), so the two quoted content-block lines remain independently checkable against the inlined block after the fixture was removed — closing fr-5-1's L1 gap.
- The four recorded gate sentences are byte-identical to the authored SKILL (A.1 grep, same line numbers 79/87/93/99).

**No-auto-dispatch at the human-selection gate:** the recorded Scenario 1 emits the Phase 2 gate, then records the simulated `"variant-a"` reference-selection turn as a distinct event, and only then opens Phase 3 — no auto-advance into the visual gate. The evidence explicitly treats the advisory recommendation and the human selection as separate events even though they coincided here (both variant-a), so the advisory-not-authoritative discipline is visible.

**Browser road-test integrity (reviewer-run):**

- **All five cited screenshots exist** under `handoffs/screenshots/`: `variant-a-cap1.png`, `variant-a-cap2.png`, `variant-b.png`, `variant-c.png`, `variant-c-fixed.png`. No cited-but-absent screenshot.
- **Determinism reproduced independently:** `md5sum` on the still-present files gives `variant-a-cap1.png` = `variant-a-cap2.png` = `5b5a29d8491e06ad7e5dc2facac245d9` — byte-identical, matching the recorded hash exactly (reproduced, not re-read from the evidence file).
- **The diff-and-fix loop is real, not a relabelled duplicate:** `variant-c.png` (`4aa9089b640ee4203e31d750e5223562`) and `variant-c-fixed.png` (`252bfce7a49adc24ab84baa6847d5159`) differ — a real edit occurred (the `w-fit` CTA correction). The evidence records three concrete diffs (field colour/energy, layout, CTA shape/width) and one fix-and-re-screenshot cycle, corroborated by the hash inequality and the evaluator's by-eye PNG inspection.

**The two guardrails honoured in the recorded variants:** the recorded variant-a CTA class string `class="mt-8 inline-block rounded-md bg-primary px-6 py-3 text-on-primary"` and the fix-cycle `class="… inline-block w-fit rounded-full bg-surface …"` are both complete literals — no `${…}` interpolation anywhere (guardrail 1). The recorded pin `meta.yaml` carries `interactivity-flags: []`, the correct empty-list form for a static pin (guardrail 2, absence case).

**All three throwaway surfaces cleaned up (reviewer-run):**

```
$ ls .context/frontend/subjects/wp-component-editor/targets/fr6-fixture/  → No such file or directory (exit 2)
$ ls playground/fr6-fixture/                                              → No such file or directory (exit 2)
$ find .context/frontend playground -iname "*fr6*"                        → (empty)
```

The throwaway target tree, the `playground/fr6-fixture/` subtree, and the pin (which lived under the target tree's `library/`) are all absent; no `fr6` reference lingers in `playground/index.html` (the nav regenerated back to `1 target(s), 2 variant(s)`). The `targets/` directory is empty (no real pin authored).

**Three-layer verdict:** the generator's records, the evaluator's Phase Behavioural-S / Phase Br verdicts, and this reviewer's independent re-read all agree. Every quoted excerpt re-verifies against its live source (or the inlined fixture block), the scenario waited at the human-selection gate, the browser road-test genuinely ran with a reproduced determinism assertion and a real diff-and-fix loop, and all three fixtures are gone. **No Critical/High/Medium/Low findings under Appendix A.**

### Appendix B — Portability Residue Sweep (narrower) & three-source Pin-Schema Parity

**Portability sweep (reviewer-run, scoped to the portable SKILL only; `validation-evidence.md` and the throwaway fixture ids exempt). Per the phase's calibration, `npm run` / `design:dev` / `playground` / `agent-browser` / `docker` were NOT grepped — they are framework-standard infra the design route legitimately drives, and flagging them would be a false positive.**

| Identifier class | Present? | Verdict |
|---|---|---|
| `wp-component-editor` | 0 hits (exit 1) | PASS — subject appears only as `{subject}` |
| `wce-config` \| `sek.dev` \| `tom-hopkins` | 0 hits (exit 1) | PASS — no project-identity residue |
| `\bwebsite\b` | 1 hit (line 28) | PASS — the illustrative carve-out "e.g. `website` for the target, `home` for the page", not a baked-in literal; `{target}`/`{page}`/`{subject}`/`{pin-id}` are parameters everywhere else |
| `playground` / `design:dev` / `agent-browser` | present (correctly retained) | PASS — permitted framework infra; NOT a leak. Flagging these would be a review error, not a fix. |

No project-identity residue and no baked literal target/page/pin-id are in the SKILL — the `pin-id` scheme appears only as `{page}-{altitude}-{nn}` / `{page}-layout-01` illustrative forms. **No findings.**

**Three-source pin-schema parity** (reviewer read `.frameworks/frontend/templates/pin-meta.yaml`, `.frameworks/frontend/templates/pin-rationale.md`, and spec Data Models lines 216–224, and compared against SKILL Element 4, lines 136–144). This certifies **3 of 4** parity sources — the fourth (the `library` SKILL, fr-7-1) is not yet authored, and the four-way audit is the Phase 7 boundary.

| Schema element | In `pin-meta.yaml`? | In `pin-rationale.md`? | In spec Data Models? | In SKILL Element 4? | Match? |
|---|---|---|---|---|---|
| `meta.yaml` `page` (scalar; cross-ref key) | Yes (line 10) | — | Yes (line 220) | Yes (line 140, "a scalar string, the load-bearing cross-reference key") | ✅ |
| `meta.yaml` `altitude` (scalar: layout/section/element) | Yes (line 11) | — | Yes (line 220) | Yes (line 140, "a scalar — `layout`, `section`, or `element`") | ✅ |
| `meta.yaml` `variant-basis` (scalar: in-box/out-of-box) | Yes (line 12) | — | Yes (line 220) | Yes (line 140, "a scalar — `in-box` or `out-of-box`") | ✅ |
| `meta.yaml` `interactivity-flags` (**list**) | Yes (line 14, list) | — | Yes (line 220) | Yes (line 140, "a **list**, each entry …, empty when …") | ✅ |
| `meta.yaml` `provenance` (**list**) | Yes (line 19, list) | — | Yes (line 221) | Yes (line 140, "a **list** of the resolved sibling-context artefact paths") | ✅ |
| `rationale.md` `## Why this one won` | — | Yes (line 15) | (described, line 217) | Yes (line 142, 1st) | ✅ |
| `rationale.md` `## Tokens and decisions it embodies` | — | Yes (line 21) | (described) | Yes (line 142, 2nd) | ✅ |
| `rationale.md` `## Interactivity carried forward` | — | Yes (line 28) | (described) | Yes (line 142, 3rd) | ✅ |
| `rationale.md` `## Provenance` | — | Yes (line 34) | (described) | Yes (line 142, 4th) | ✅ |
| Four-file set `index.html` + `rationale.md` + `content.md` + `meta.yaml` at `library/{pin-id}/` | (implied dir) | (implied dir) | Yes (lines 216–221) | Yes (line 138) | ✅ |

No dropped, renamed, added, or reordered key or section; the list-vs-scalar shapes match. The **`page` id is named as the load-bearing downstream cross-reference key** in Element 4 (line 140, "equal to the wireframe's `page` / `sitemap-ref` and the `sitemap.md` `page` id") and restated in Phase 4 (line 97) — matching the Data Models framing and the `pin-meta.yaml` template comment. **Fix direction correct:** the generator handoff states "No template or Data Models edit was made — the SKILL was aligned to them as canonical," consistent with the required direction (templates + Data Models authoritative; the SKILL changes on drift). No drift found. **No findings.**

**Runtime-re-read embedding — confirmed** present in two places (Context Loading line 38 "Runtime re-read — the live file wins"; Element 2 line 123), directing the future runtime to re-read live sibling artefacts, playground infra, and pin templates and treat the live file as authoritative. Satisfies the `spec-assumption-verification` two-level discipline for a template deliverable.

**Cross-source wording nuance (not a finding).** The `pin-rationale.md` template (lines 8–13) and the SKILL Element 4 (line 142) use the portable phrasing "the project's production templating language" / "after the HTML is ported", while spec Data Models line 218 retains the tech-specific "even after Blade translation". This is **not** a schema-parity drift — every key, section, and file matches — and it is **not** a portability defect in the deliverable, because the SKILL's own phrasing is the portable form and "Blade/SEK" is the framework's actual target technology, legitimately named in the spec's internal Data Models (not the shipped SKILL). No action; recorded for completeness only.

**AVL disposition (audit-and-confirm, per the fr-6-1 documentation step's ownership note).** This review confirms the fr-6-1 documentation step's `spec.md` write landed correctly and does not re-derive or duplicate it. The AVL rows read (spec.md lines 108/111/113/114):

- **A4** (first exercised this phase): `Current Status` remains **Pending**; `Validated When` = "Phase 6 (fr-6-1) — partial"; the `Validation Method` cites Scenario 1 observations 6, 9 and the Browser road-test log, naming the concrete `w-fit` fix cycle and the determinism md5. The generator's evidence proposed "Confirmed (partial)"; the documentation step **correctly overruled** it to `Pending` per the partial-evidence third disposition — not overclaimed on one fixture page. **Phase 6 adds partial supporting evidence to A4; the row remains open.**
- **A6** (render half at Phase 2, authoring half now): `Current Status` remains **Pending**; records both guardrails' concrete exercise and explicitly keeps the **port half open** (not exercised until a pin is ported to a theme, a downstream praxis spec). **Partial support; port half stays open.**
- **A7** (first exercised this phase): `Current Status` remains **Pending**; scoped honestly to the *absence* case (`interactivity-flags: []`), the positive flagging case not yet exercised. **Partial support; row remains open.**
- **A1** (continued): `Current Status` remains **Pending**; `Validated When` = "Phase 4-6 — partial"; three of five route/init seams exercised cleanly, the library (Phase 7) seam and a real non-fixture dogfood run remain. **Continued partial support, not a close.**
- **A2, A5** correctly note no new evidence this phase; **A3** remains `Confirmed` (Phase 2) with this phase's determinism reuse noted as a consistency data point only. No row over-claimed. The documentation step owns the spec.md AVL write; this review confirms it and does not re-write it.

**Open coordination-note sweep:** `rg -n 'COORDINATION-NOTE (open):' <spec>/progress <spec>/tasks` returns only prior closure-confirmation prose ("None found …") and prompt-instruction strings — no live open marker. Nothing to disposition. The fr-7-1 pin-schema mirroring obligation is correctly carried as a Phase 7 boundary note (session-014 "Lessons Applied"), not a greppable open marker.

---

## Recommendation: APPROVE

Phase 6 is sound. The `design` SKILL is fully conversational-archetype conformant; its defining **human-selects-the-reference gate** is load-bearing and enforced by construction (the visual gate cannot open against a machine-chosen reference); the two authoring guardrails are present as explicit hard rules and held in the recorded variants; the narrower portability sweep is airtight (zero project-identity residue, the permitted infra correctly retained); and the pin schema byte-matches all three present parity sources with the `page` cross-reference key named and the runtime-re-read discipline embedded. The behavioural validation is a genuine main-thread recording with a real `agent-browser` road-test whose determinism `md5sum` and diff-and-fix loop this reviewer independently reproduced, whose quoted sibling excerpts re-verify verbatim, and whose three throwaway surfaces were all cleaned up. The A1/A4/A6/A7 AVL writes are honest partial-evidence entries correctly left at `Pending` — including the documentation step's correct overrule of the generator's proposed "Confirmed" for A4.

There are **no Critical, High, Medium, or Low findings** — a stronger result than the closest sibling (fr-5-1, which carried two Low findings); fr-5-1's L1 (fixture-quote-unverifiable-post-cleanup) was closed in-phase by inlining the fixture content before cleanup, and no L2-shape handoff misattribution recurred. The template-provenance note (evaluator authored against `prompt-markdown-only.md` where the plan named `evaluator/prompt.md`) is recorded in Section 3 as a deliberate improvement, not a drift. The three template recommendations (name the infra-driving portability variant; add the two agent-browser environment notes; require the browser-leg determinism+diff-fix evidence shape) and the two lesson observations are forward-looking, not blockers. No open coordination note. No task should be marked `failed`. Phase 6 may proceed to the human decision gate and closure.

- **APPROVE**: Changes are sound; there are no findings to fix, and the forward-looking template/lesson observations can be absorbed as convenience improvements rather than blocking the phase.

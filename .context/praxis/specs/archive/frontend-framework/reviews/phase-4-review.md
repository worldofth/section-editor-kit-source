# Code Review: frontend-framework - Phase 4: sitemap route

## Summary

Phase 4 authored the first **conversational** route SKILL in the `frontend` tree via a single implementation task, `fr-4-1`. Two markdown deliverables landed (commit `b1c59424`):

1. `.frameworks/frontend/routes/sitemap/SKILL.md` — a phase-gated, main-thread whole-site IA workshop that reads the sibling `.context/{brand,marketing,discovery}/subjects/{subject}/` context as a pushable starting position and writes exactly one artefact, `.context/frontend/subjects/{subject}/targets/{target}/sitemap.md`. It mirrors the sibling conversational archetype `.frameworks/brand/routes/brand-framework/SKILL.md`.
2. `tasks/fr-4-1/generator/validation-evidence.md` — a main-thread behavioural-validation record: a fresh-target scenario reaching the first sitemap gate (Phase 1 → Phase 2) plus a paired pre-init-refusal negative, each recorded verbatim with live-source citations.

The task carried genuine planner-delegated latitude, resolved and recorded as three `pre_approved: true` deviations (phase decomposition; four-element contract shape; self-commit-vs-defer). The deliverable is markdown-only (`validations: []`), so the verification surface is behavioural conformance, three-layer behavioural-evidence reconciliation, portability, and `sitemap.md` schema-parity — all re-run independently below. Every independent re-run confirmed the fr-4-1 evaluator's recorded results with no divergence. The SKILL conforms to the archetype, the gates are verbatim, the schema byte-matches the fr-1-3 template, portability is clean, and every quoted sibling excerpt verified byte-for-byte against its live source.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.frameworks/frontend/routes/sitemap/SKILL.md` | new file (+171) | PASS |
| `.context/praxis/specs/frontend-framework/tasks/fr-4-1/generator/validation-evidence.md` | new file | PASS |
| `tasks/fr-4-1/handoffs/{generator-result-1,evaluator-result-1,process-reflection-generator,process-reflection-evaluator,documentation-result-1}.md` + `handoffs/index.yaml` | task bookkeeping | PASS |
| `progress/session-010.md` + `progress/index.yaml` | session record | PASS |

No `.ts`/`.tsx`/`.php`/config source changed. The Phase 1–3 deliverables (`routes/init/SKILL.md`, `references/`, `templates/`) and Phase 2 playground infra are untouched — confirmed via `git diff --stat` scope and the diff being confined to the two deliverables plus task/progress bookkeeping.

## Validation Results

N/A — markdown-only phase (`validations: []`); the verification surface is the fr-4-1 evaluator's Phase Behavioural-S / Phase Po / Runtime-Re-verification-Embedding check, re-run independently in Appendix A/B below. There is no type-check / lint / test / build / browser runtime gate to tabulate for a SKILL + validation-record deliverable set.

## What's Good

- **Clean archetype transplant.** The SKILL reproduces the brand archetype's H2/H3 spine exactly (Philosophy and Lifecycle Role → Context Loading on Startup → Pre-init Refusal → Phase-Gated Session Flow → The Four-Element Contract → Boundaries → What This Route Does NOT Do) while dropping the brand runner's question-corpus / coverage-lens / per-framework-versioning machinery that has nothing to track for a sitemap route. The generalisation from `brand` to `frontend` is faithful without being a copy.
- **Load-bearing gates authored correctly.** Four phases, each closing on the verbatim canonical gate sentence, the closing phase correctly omitting the forward pointer, plus the gate-collapse-forbidding preamble ("Do not collapse any gate into an autonomous transition…"). The gates are framed as re-entry infrastructure, not ceremony.
- **Genuine main-thread behavioural validation.** `validation-evidence.md` is a real recording — verbatim SKILL responses with by-file+structural-marker source citations, an observation checklist per scenario, and a paired positive/negative pair exercising both branches of Context Loading step 3 (tree-present → fresh Phase 1; tree-absent → Pre-init Refusal) from a single main-thread pass. Not a static-prose audit.
- **Two-level runtime re-read discipline embedded.** The SKILL instructs its own future runtime to re-read live sibling artefacts ("the live file wins") in both `## Context Loading on Startup` and Element 2 — the `spec-assumption-verification` template-author-embeds-runtime-reverification sub-pattern, correctly applied to a template deliverable.
- **Honest AVL discipline.** A1 (route decomposition) is proposed as `Confirmed (partial)` in the evidence and correctly left `Pending` by the documentation step — one route's evidence is not over-claimed as a full close.

---

## Section 1: Code Findings

No Critical, High, Medium, or Low code findings. Every phase-specific focus area (archetype conformance, behavioural-validation integrity, design-only boundary, portability, schema-parity) verified clean under independent re-run; see Appendix A and Appendix B for the replayed evidence.

### Critical (C)
None.

### High (H)
None.

### Medium (M)
None.

### Low (L)
None. Two candidates were considered and dismissed on the merits rather than recorded as findings:

- **Marketing primary-conversion-door excerpt strips bold + trailing period.** The evidence records `the starter kit becomes the primary conversion path and the main entry point` where the live source (`conversion-hub-v1.md` line 11) bolds the clause and closes it with a period inside a longer sentence (`…and then went further: **the starter kit becomes the primary conversion path and the main entry point.**`). The stripping is declared in the evidence ("bold markup stripped in the recording, as declared") and the inner text is byte-identical — under `conversational-skill-validation-discipline`'s recording-vs-paraphrase severity scheme this is the whitespace/punctuation tier (Low-eligible only), and being declared-and-faithful it is not an actionable finding. Confirmed independently in Appendix A.
- **A1 not written to spec.md this phase.** The documentation step deliberately left A1 `Pending`; flipping it on one route's evidence would over-claim. Correct behaviour, not a gap. This review confirms A1 remains open (see Section 1 AVL note below).

### AVL row disposition (A1)

Phase 4 is the first **conversational** route and touches **A1** — "Route decomposition (sitemap/wireframe/design/library + init) is the right split." Authoring and behaviourally validating one route out of the four-plus-`init` split is **partial supporting evidence** for A1: the `sitemap↔init` seam (clean pre-init refusal when `init` has not scaffolded the tree) and the `sitemap↔downstream` boundary (the route cedes wireframe/design/library altitudes cleanly in `## What This Route Does NOT Do`) are exercised; the wireframe/design/library seams that Phases 5–7 will exercise are not. No counterexample surfaced — the split held for the slice tested — so the honest disposition is **partial supporting evidence added; A1 remains open (`Pending`)**. It does **not** flip to `Confirmed` on one route's evidence, and it is **not** `Refined` (a `Refined`/`Invalidated` verdict would require a counterexample quoting what the source describes vs. does not, which did not occur). The documentation step owns the spec.md AVL write and correctly left the row `Pending`; this review endorses that and re-carries A1 open to the Phase 5+ reviews. A2, A4, A7 remain later-phase (`design`/`wireframe`) instruments untouched here; A3 and A5 are already `Confirmed` from Phases 2 and 1; A6 remains `Pending` (partial from Phase 2). No AVL row required an update this phase, so there is no "unchanged-Pending-for-a-now-validated-assumption" finding.

### Process Observations

#### Common Friction Points
Only one implementation task in the phase, so cross-task friction aggregation is N/A. The sole process reflection (`process-reflection-generator.md`) reports tool-call friction only: one wasted `rg -F` call because a candidate excerpt (the marketing primary-conversion-door line) was first matched *with* its surrounding `**…**` bold markers and trailing period, which failed; the inner text matched on retry. This is a real, reusable tripwire for the next conversational-validation author — see Section 3 Recommendation 2.

#### Effective Patterns
- The empty `context[]` runtime-read-list arrangement (no frozen snapshots staged; the generator reads the archetype, `context-consumption.md`, the `sitemap.md` template, and the live sibling artefacts at runtime) "worked as designed" and is exactly what the two-level runtime re-read discipline requires — a staged snapshot would have actively undermined it.
- The fixture discipline was frictionless: `mkdir -p` built the throwaway `init`-mirroring tree, and because `.context/frontend/` did not pre-exist in this dogfooding repo, cleanup was a single `rm -rf` plus `ls`/`git status` confirmation. No lingering empty parents, no stray git entries.

#### Prompt Improvement Recommendations
The `rg -F` bold-marker tripwire is worth codifying in the session-skill / behavioural-validation prompt guidance (quote the *inner* text of a bolded source phrase and note the markers separately, rather than matching emphasis punctuation byte-for-byte). Routed to Section 3 Recommendation 2 as the concrete template change.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

fr-4-1's `lessons` array (`tasks/index.yaml` line 181): `[conversational-skill-validation-discipline, spec-assumption-verification]`. Session-010 `lessons_applied`: `[conversational-skill-validation-discipline, spec-assumption-verification, agent-git-discipline]`.

- **`conversational-skill-validation-discipline` (weight 4)** — Prescribed, self-reported applied at the behavioural-validation level, and the evidence confirms it. All three sub-disciplines are genuinely exercised: (1) **main-thread execution** — the generator ran as the SKILL's own runtime, not a subagent dispatch (the manifest customisation, index.yaml comment, and generator prompt all carried the boundary; a subagent would have collapsed the validation into a static-prose audit); (2) **verbatim-recording-from-SKILL-prose** — every quoted sibling excerpt is cited by file + structural marker and was `rg -F`-verified before recording; I independently re-verified all four against their live sources (Appendix A.2) with zero drift; (3) **three-layer cross-check** — generator records → evaluator Phase Behavioural-S re-read → this review's Appendix A reconciliation, all three agreeing. The simulated-input vocabulary anchor is honoured (`yes` for acceptance; explicit stop-at-refusal for the negative scenario). **Effective** — the discipline prescription demonstrably produced independently-re-verifiable evidence.
- **`spec-assumption-verification` (weight 3, two-level sub-pattern)** — Prescribed, self-reported, and confirmed at both levels. Authoring-time: the sibling seams were verified against live sources (active cycle `2026-h2`, session `conversion-hub-v1.md`, each excerpt verbatim). Runtime: the SKILL embeds a "the live file wins" re-read instruction in two places (`## Context Loading on Startup` and Element 2), so its future runtime re-checks live sources rather than a frozen snapshot. **Effective.**
- **`agent-git-discipline` (universal)** — Not prescribed but self-reported and confirmed: no `git add`/`git commit` in the generator/evaluator flow (only `git status`/`git diff`), and the SKILL extends the same discipline to its own runtime (Boundaries: "Does not commit its own artefact"). No contradiction.

No discrepancies: nothing was claimed-but-contradicted, no prescribed lesson went unmentioned, no non-prescribed lesson was violated.

### Suggested Actions

- **No new lessons recommended.** The phase surfaced no un-captured pattern that rises to a lesson. The bold-marker `rg -F` tripwire is a template/prompt-guidance nuance (Section 3), not a standalone lesson.
- **No weight adjustments.** `conversational-skill-validation-discipline` (w4) applied cleanly on its now-fourth spec surface (after df2, bcf); no evidence it needs to move. `spec-assumption-verification` (w3) two-level sub-pattern applied exactly as written; no adjustment.
- **No summary rewrites, deprecations, or merges.** Both prescribed lesson summaries guided implementation precisely (the generator's handoff quotes the disciplines near-verbatim).

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

fr-4-1 has a `task-creation-result.md` handoff. Assessment:

- **Prompt effectiveness.** High. The task-creation reasoning intended a two-job deliverable (author the conversational SKILL + behaviourally validate it main-thread) combining `templates/generator/session-skill.md` (structural backbone) with `templates/generator/general.md`'s Conversational-vs-Autonomous Validation section (the three disciplines), mirroring the mf-8-1 wiring precedent. The generator produced exactly that: the archetype-shaped SKILL and the two-scenario evidence record, with the main-thread constraint honoured. No misinterpretation.
- **Prompt issues.** None traceable to prompt ambiguity. The one friction (the `rg -F` bold-marker retry) is a tooling nuance, not a prompt defect. The three delegated-latitude decisions were named explicitly in the prompt and resolved-and-recorded exactly as directed — the prompt's redundant signalling of the main-thread boundary (index.yaml comment + prompt role statement + manifest customisation) is a strength, mitigating the chief operational risk (subagent dispatch voiding the validation).
- **Template catalogue usage.** The **combining** approach (session-skill backbone + general.md validation graft) matched the task shape. The one genuine mismatch is the session-skill template's generic four-element contract (re-entry / skip-with-reason logging / coverage-map tracking / session-artefact format), which does not map onto a route with no question corpus and no coverage lenses — the generator correctly re-derived task-appropriate elements (Re-entry Detection / Sibling-Context Ingestion and Runtime Re-read / Whole-Site Map Ownership / Sitemap-Artefact Format). This is the second conversational route to hit this (brand being the first), signalling a template-clarity gap (Recommendation 1).
- **Validations accuracy.** `validations: []` is correct — both deliverables are markdown with no runtime surface. The evaluator's adaptation (Phase S/P/Q always-on, Phase Behavioural-S load-bearing, Phase Po RUN scoped to the portable SKILL with the evidence record + throwaway tree exempt, Runtime-Re-verification-Embedding check in place of Phase C) caught exactly what it should; my independent re-runs surfaced nothing the evaluator missed. Neither too strict nor too loose.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| fr-4-1 | `templates/base/standard-pipeline.yaml` | 6 customisations (main-thread departure; generator combines session-skill + general.md; empty-`context[]` runtime-read list; evaluator adapts prompt-markdown-only with Phase Behavioural-S load-bearing + Phase Po RUN + Runtime-Re-verification check; documentation uses deviation.md + model haiku→sonnet; `validations: []` confirmed) | Generator re-derived the four-element contract (generic session-skill elements do not map); documentation on `deviation.md` not `standard.md` (3 planner-delegated latitude decisions); model overrides (generator opus, documentation sonnet) |

### Pattern Observations

Single-task phase, so the 2+-task recurrence thresholds do not trigger within Phase 4. Cross-phase, one pattern is worth noting:

- **Customisation candidates:** The session-skill four-element contract mismatch is now a **cross-spec** recurrence (brand's `brand-framework` route derived its own elements; fr-4-1 did the same). Not a within-phase 2+ signal, but a real cross-route pattern — see Recommendation 1.
- **Context removal candidates:** None. The empty-`context[]` runtime-read arrangement is deliberate and load-bearing; nothing to prune.
- **Optional step candidates:** None skipped.
- **Handoff format candidates:** None. Every downstream step parsed its predecessor cleanly (generator → evaluator → documentation, all `status: complete`).

### Specific Recommendations

**Recommendation 1** (priority: low)
- **Template**: `.context/praxis/templates/generator/session-skill.md`
- **Change**: Note explicitly that the four-element contract is a **discipline** (four independently spot-checkable elements), not a literal element set — a route whose domain has no question corpus / coverage lenses should re-derive task-appropriate element names while preserving the count and independent-checkability. Point at both realised instances (`brand/routes/brand-framework/SKILL.md` and `frontend/routes/sitemap/SKILL.md`) as worked examples.
- **Evidence**: fr-4-1 resolved this as a recorded `pre_approved` deviation and the generator's own process reflection frames the four-element shape as "a discipline… not a literal template." The brand route hit the same gap earlier. Two conversational routes have now re-derived the contract.
- **Rationale**: The upcoming fr-5-1 (wireframe) and fr-6-1 (design) run under the same advisory template and will face the identical mismatch; codifying the discipline-not-literal framing turns a recurring recorded deviation into an anticipated, prompt-guided resolution.

**Recommendation 2** (priority: low)
- **Template**: `.context/praxis/templates/generator/general.md` (Conversational-vs-Autonomous Validation section) and/or the behavioural-validation guidance the session-skill task prompt draws on.
- **Change**: Add a one-line `rg -F` verbatim-verification tip: when verifying an excerpt that is emphasised in the source (`**…**`, `_…_`), match the *inner* text and note the emphasis markers separately, rather than including the markdown emphasis punctuation (and any trailing period inside it) in the matched span.
- **Evidence**: `process-reflection-generator.md` records exactly this: the marketing primary-conversion-door excerpt failed its first `rg -F` because the bold markers + trailing period were included in the quoted span; the inner text matched on retry. "Two calls where one would have done."
- **Rationale**: Every conversational-validation author who quotes a bolded source phrase hits this predictable tripwire; a one-line tip eliminates the wasted verification round-trip.

---

## Phase 4-Specific Analyses

### Appendix A — Conversational-Archetype Conformance & Behavioural-Evidence Reconciliation

**A.1 Archetype conformance.** The SKILL carries the full conversational-workshop shape, verified by an independent `rg '^## |^### '` structural read against the brand archetype:

| Archetype element | brand-framework/SKILL.md | sitemap/SKILL.md | Verdict |
|---|---|---|---|
| Full user-invocable frontmatter | yes | `name`/`description`(triggers)/`argument-hint`/`user-invocable: true`/`model: opus`/`effort: max` | MATCH |
| Philosophy and Lifecycle Role (main-thread, no sub-agent) | `## Philosophy and Lifecycle Role` | `## Philosophy and Lifecycle Role` (line 12) — "single-voice facilitator dialoguing directly with the user in the main conversation thread. This route does not spawn sub-agents…" | MATCH |
| Context Loading (pre-init probe first) | `## Context Loading on Startup` | `## Context Loading on Startup` (line 26); pre-init probe at step 3, ahead of sibling reads at steps 4–7 | MATCH |
| Pre-init Refusal (three elements) | `## Pre-init Refusal` | `## Pre-init Refusal` (line 44) | MATCH |
| Phase-Gated Session Flow (verbatim gates + collapse-forbidding preamble) | `## Phase-Gated Session Flow` (3 phases) | `## Phase-Gated Session Flow` (line 70, 4 phases); preamble line 72 forbids gate collapse | MATCH (phase count differs by design — see phase-decomposition deviation) |
| Named four-element contract | `## The Four-Element Contract` | `## The Four-Element Contract` (line 102), four H3 elements | MATCH (elements re-derived, see below) |
| Boundaries | `## Boundaries` | `## Boundaries` (line 144) | MATCH |
| What This Route Does NOT Do | `## What This Route Does NOT Do` | `## What This Route Does NOT Do` (line 156) | MATCH |

The brand archetype's `## Future direction` H2 is not carried — appropriate; it is brand-specific and not part of the required spine. The main-thread / no-sub-agent-dispatch statement is present in **both** Philosophy ("does not spawn sub-agents, does not delegate to sibling routes, does not orchestrate parallel work") and Boundaries ("Runs in the main conversation thread as a single-voice facilitator. Does not spawn sub-agents.").

**Gate-sentence grep (independently re-run):**
```
$ rg -i "wait for user to explicitly approve moving forward" .frameworks/frontend/routes/sitemap/SKILL.md
80: …then proceed to Phase 2."
86: …then proceed to Phase 3."
92: …then proceed to Phase 4."
100: (closing phase — "Wait for user to explicitly approve moving forward." with NO forward pointer)
```
Four hits, one per phase, this route IS gated. The closing phase (line 100) correctly omits the "then proceed to Phase N" forward pointer per the closing-phase convention. No missing gate, no renamed gate, no collapsed gate. **PASS.**

**Three delegated-latitude resolutions — soundness check.** (a) **Phase decomposition** (4 phases: Target load/re-entry → Sibling-context convergence → Per-page IA loop → Artefact close) — sound; the per-page loop (Phase 3) produces exactly the per-page YAML blocks Element 4 mirrors, and each phase maps to a natural approval boundary. Reflected in the SKILL body (lines 74–100). (b) **Four-element contract shape** — sound; the generic session-skill elements (skip-logging, coverage-map) have nothing to track for a route with no question corpus, so task-appropriate elements were authored while preserving the four-independently-checkable discipline. Reflected (lines 106–142). (c) **Self-commit vs defer** — sound; the frontend spec is silent on route self-commit, and deferring to the human present in the main-thread session matches the human-in-the-loop framing. Reflected in Boundaries (line 154, "Does not commit its own artefact") and Phase 4 (line 98, "Do not commit the file — leave the commit to the user"). All three are recorded as `pre_approved: true, budget_counted: false` deviations in `tasks/index.yaml` and the session; all three are genuinely present in the SKILL body.

**A.2 Three-layer reconciliation** (`conversational-skill-validation-discipline`). Layers: (a) generator's recorded excerpts in `validation-evidence.md`; (b) evaluator's Phase Behavioural-S re-read verdicts; (c) this review's independent re-read. Spot-checked verbatim fidelity myself against the live sources:

| Recorded excerpt | Live source (independently re-read) | Match |
|---|---|---|
| Discovery intent — "The WP Component Editor exists to align the shared mental model of sections in a WordPress environment so that agency is distributed and flow is promoted across the levels of dev, editor, and customer." | `.context/discovery/subjects/wp-component-editor/foundation.md` line 7 (`## Brand purpose`), `rg -F` hit (source appends "(← identity synthesis)" annotation, outside the quoted span) | VERBATIM |
| Marketing primary conversion door — "the starter kit becomes the primary conversion path and the main entry point" | `.context/marketing/subjects/wp-component-editor/cycles/2026-h2/sessions/conversion-hub-v1.md` line 11, `rg -F` hit (source bolds the clause + trailing period inside a longer sentence; inner text byte-identical, stripping declared) | VERBATIM (inner text) |
| Marketing forward contract — "route toward the **starter-kit page**, not a generic homepage and not straight to wp.org" | same file line 13, `rg -F` hit (bold markers preserved in the recording) | VERBATIM |
| Brand voice cue — "idea-led and grounded; no hype-lift; the hype belongs to the reader and is produced by comprehension" | `.context/brand/subjects/wp-component-editor/system/voice.yaml` line 50 (`tone-by-context:` → `marketing:`), `rg -F` hit | VERBATIM |
| Phase-1 gate sentence recorded in the evidence | SKILL line 80 | BYTE-IDENTICAL |

**Marketing active-cycle resolution (independently re-run):**
```
$ for f in .context/marketing/subjects/wp-component-editor/cycles/*/cycle.yaml; do rg -i status "$f"; done
.../cycles/2026-h2/cycle.yaml → status: active   (only cycle; sole active cycle)
```
The active cycle resolves to `2026-h2` and the conversion-hub session is `conversion-hub-v1.md` (confirmed the sole `conversion*` file in that cycle's `sessions/`) — matching the evidence's claim.

**No-auto-dispatch wait at the gate.** The evidence records the simulated user turn `yes` *before* "the route advances to Phase 2" — a genuine wait at the first gate, no auto-advance. Scenario 2 (Pre-init Refusal) records no user turn because the refusal fires before any gate, which is correct per Context Loading step 3 ordering. All three layers agree; no recorded auto-dispatch.

**Throwaway-target-tree cleanup (independently re-run):**
```
$ ls .context/frontend/subjects/wp-component-editor/targets/fr4-fixture/
→ No such file or directory (os error 2)
$ ls .context/frontend
→ No such file or directory (os error 2)
```
The throwaway scaffold and the entire `.context/frontend/` tree it created are absent; no lingering scaffold. `git status --short .context/` shows only expected task/progress bookkeeping.

**Reconciliation outcome:** all three layers agree with zero divergence. No quoted excerpt is absent from its live source (would be High/Critical → Section 1); no recorded auto-dispatch and no lingering scaffold (would be Critical). **No findings.**

### Appendix B — Portability Residue Sweep & sitemap.md Schema-Parity

Independently re-run, scoped to the portable SKILL only (`validation-evidence.md` and the throwaway tree exempt as project-state records — not grepped):

| Identifier class | Command | Present? | Verdict |
|---|---|---|---|
| Baked subject `wp-component-editor` | `rg -i "wp-component-editor" …/sitemap/SKILL.md` | No (exit 1, zero hits) | PASS |
| Project tooling (`wce-config`/`sek.dev`/`tom-hopkins`/`npm run`/`make up\|down\|ps`/`docker`/`wp-admin`) | `rg -i "wce-config\|sek\.dev\|tom-hopkins\|npm run\|make up\|make down\|make ps\|docker\|wp-admin" …/sitemap/SKILL.md` | No (exit 1, zero hits) | PASS |
| Bare `website` baked into an instruction | `rg -in "\bwebsite\b" …/sitemap/SKILL.md` | One hit, line 30 — "illustrative examples only — e.g. `website` or `starterkit`" | PASS (illustrative carve-out for `{target}`, not a baked literal) |

Subject and target appear throughout only as `{subject}` / `{target}` parameters. The single `website` hit is the phase criterion's explicitly-permitted illustrative form. Any residue baked into the SKILL would be a High finding routed to Section 1; none is present. **No portability findings.**

**sitemap.md schema-parity.** Read `.frameworks/frontend/templates/sitemap.md` (the fr-1-3 canonical template) and spec.md Data Models (lines 210–214, "`sitemap.md` (whole-site IA; light Markdown + small YAML blocks)"), and compared against the SKILL's Element 4 (lines 129–142):

| Schema key / surface | In fr-1-3 template? | In SKILL Element 4? | Match? |
|---|---|---|---|
| H1 `# Sitemap — {target}` | yes (line 1) | yes ("H1 title: `# Sitemap — {target}`") | MATCH |
| Intro paragraph (converges marketing inventory + discovery foundation; wireframe/design descend) | yes (lines 3–7) | yes ("Intro paragraph: … converges marketing's page inventory and discovery's foundation…") | MATCH |
| Per-page `## {Page name}` + 1–2 sentences prose | yes (line 9) | yes ("Per-page sections: one `## {Page name}` section per page… one or two sentences of prose") | MATCH |
| Fenced ` ```yaml ` block | yes | yes | MATCH |
| `page` (id) | yes | yes — named the "load-bearing cross-reference key… priority-guide's `sitemap-ref` and the pin `meta.yaml`'s `page`… a stable, downstream-referenceable id (slug), not a display title" | MATCH |
| `purpose` (one sentence) | yes | yes | MATCH |
| `intent` (one sentence) | yes | yes | MATCH |
| `primary-cta` | yes | yes | MATCH |
| `user-flow` → nested `entry` / `exit` | yes | yes (object with nested `entry`/`exit`) | MATCH |
| Key ordering (page → purpose → intent → primary-cta → user-flow{entry,exit}) | as listed | identical order | MATCH |

Element 4 mirrors the template byte-for-byte, including key set and ordering, and explicitly names the `page` id as the downstream cross-reference key (priority-guide `sitemap-ref`, pin-meta `page`) — cross-checked against spec Data Models line 220, which names `page` as a `meta.yaml` field. No drift (a drift would be a High finding). Element 4 also instructs its runtime to "Read the template live at Context Loading step 6 and mirror it — do not re-derive the shape from this prose," and states "Any divergence between this element and the fr-1-3 template is a finding; resolve it by aligning to the template, which is the canonical source" — the runtime-re-read embedding is present (also confirmed in `## Context Loading on Startup`'s "Runtime re-read — the live file wins" paragraph and Element 2). **Schema-parity PASS; runtime-re-read embedding present.**

**Open coordination-note sweep.** `rg -n 'COORDINATION-NOTE \(open\)'` over `progress/` and `tasks/` returned only instruction-string hits in review/documentation prompt files and prior confirmations that none were found (session-007, fr-2-review documentation-result-1). No open coordination note exists for Phase 4 to disposition — the generator's Coordination notes section reports "None," and none was carried forward from Phases 1–3. Nothing to close, route, or re-carry.

---

## Recommendation: APPROVE

Phase 4 is a clean, well-executed markdown-only phase. The `sitemap` route SKILL faithfully transplants the brand conversational archetype (full spine, verbatim gates one-per-phase with the closing phase correctly pointer-free, gate-collapse-forbidding preamble, main-thread / no-sub-agent statement in both Philosophy and Boundaries), stays inside the design-only boundary (writes only `targets/{target}/sitemap.md`, reads-never-writes the sibling trees), is fully portable (zero baked `wp-component-editor`, zero project tooling, only the permitted illustrative `website`), and its Element 4 schema byte-matches the fr-1-3 template and spec Data Models with the `page` id correctly named as the downstream cross-reference key and the runtime-re-read discipline embedded. The behavioural-validation record is a genuine main-thread recording; all three reconciliation layers (generator → evaluator → this review) agree, every quoted sibling excerpt verified verbatim against its live source under independent re-run, the gate wait was genuine (no auto-dispatch), and the throwaway target tree was cleaned up. The two prescribed lessons applied effectively. A1 correctly gains partial supporting evidence and remains open. No Critical, High, Medium, or Low code findings; two low-priority template-catalogue recommendations (four-element-contract-as-discipline clarity; `rg -F` bold-marker verification tip) are captured for the upcoming conversational routes but do not gate approval.

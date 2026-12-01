# Code Review: marketing-framework - Phase 2: Categories 1–2 definitions & corpora

## Summary

Phase 2 authored the first consumers of the canonical schemas mf-1-3 established: nine framework definitions (situation-objectives × 5, strategy × 4) under `.frameworks/marketing/templates/frameworks/`, and nine matching question corpora (62 questions across 44 lenses) under `.frameworks/marketing/templates/questions/`. mf-2-1 held registry-id finalisation authority under a File-1 backport contract; it exercised that authority to keep all nine proposed ids, so no backport was triggered. mf-2-2 authored the corpora lens-bound to mf-2-1's coverage maps.

This is a markdown/YAML-only phase (`validations: []` on both tasks per the plan's uniform Evaluator Selection decision). The load-bearing verification is schema-parity and lens-reconciliation, independently re-run in the two appendices below. Every mechanical audit passed with zero drift: the five-H2 definition spine, the four-key index schema, the six-key entry shape, the four-H2 detail spine with no frontmatter, the three-way registry match, the per-framework lens reconciliation, the portability sweep, and the donor-key anti-grep all reconcile exactly against the canonical schemas. The authored content satisfies its two contract requirements (Requirement 4 capacity enforcement, Requirement 9 consumption contract) as written, with the capacity cost table and referral figures matching spec.md line 20/119 verbatim. Source citations are honest and accurate. The A3 question-shaped discipline holds below the grep surface — no question embeds a platform or cadence as a premise.

One Low observation (conversion-hub is the only definition declaring no hard-gate Consumes entry) is a defensible design choice worth a note for the Phase 4 runner author. No Critical, High, or Medium findings.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `frameworks/*.md` (9 definitions) | +9 files | PASS |
| `questions/*/index.yaml` (9 indexes) | +9 files | PASS |
| `questions/*/*.md` (62 detail files) | +62 files | PASS |
| `.frameworks/marketing/routes/init/SKILL.md` (File 1 registry) | unchanged (no id backport triggered) | PASS |
| `spec.md` (Assumption Validation Log) | unchanged (0 rows edited) | PASS |

Phase diff (`git diff 5a08a065..HEAD`): 98 files changed, 2963 insertions, 9 deletions — all deliverable files plus task handoffs/indexes/progress sessions. No source-code changes; no spec.md changes.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | Markdown-only phase (validations [] per plan) |
| Lint | N/A | Markdown-only phase (validations [] per plan) |
| Tests | N/A | Markdown-only phase (validations [] per plan) |
| Build | N/A | Markdown-only phase (validations [] per plan) |

Mechanical verification for this phase is the schema-parity and lens-reconciliation re-run in Appendices A and B; both passed independently of the task evaluators' recorded passes.

## What's Good

- **Zero schema drift across 80 files.** The nine definitions carry exactly the five canonical H2s in order; the nine indexes carry exactly the four hyphenated top-level keys; the 62 detail files carry exactly the four-H2 spine with no frontmatter. The donor-key anti-grep (`framework_id`, `coverage_lenses`, `total_questions`, `weight_scale`) returned zero hits — the Requirement-11 hyphenated convention was applied cleanly and the brand donor's underscored/extra keys were correctly kept out.
- **Exact registry three-way match.** Nine definition filenames, nine registry `id:`/`file:` pairs, and nine corpus directory names byte-match. The id-finalisation authority was exercised conservatively (no renames), so the registry never drifted from its Phase 1 seed.
- **Perfect lens reconciliation.** For all nine frameworks the corpus `coverage-lenses` set equals the definition `## Coverage map` set, every question's `lens:` is in that set, and every lens is reached by ≥1 question. No orphan lenses, no orphan `file:` pointers.
- **Contract fidelity to the spec's numbers.** The per-activity cost table in `capacity-envelope.md` (newsletter 2–4h, blog ~4h, LinkedIn 30–60min plus commenting, derivative 15–30min; 3–8 hrs/week, 30-min floor; 1→3–6 repurposing) and the referral figures in `tactical-mandate.md` (~75–84% top source, ~70% unsystematised, highest-converting/fastest-payback) match spec.md line 20/119 verbatim.
- **The A3 discipline holds below the grep surface.** All 62 question H1 texts are platform-neutral. Channel words (newsletter, blog, podcast, social post) appear only as illustrations inside Expectation/Deployment-hints bodies — never as premises in a question. No hard platform brand name appears anywhere.
- **Honest, accurate source attribution.** PR Smith/SOSTAC, Dave Chaffey/RACE, Chaffey & Smith/Digital Marketing Excellence, April Dunford/Obviously Awesome (2019), Ries & Trout/Positioning (1981) are all real and correctly cited; the project's own capacity and referral figures are honestly flagged as synthesised from the discovery research corpus rather than dressed in a borrowed citation.
- **The Phase-1 review fixes held.** conversion-hub carries the workshop framing ("The session is a working-through, not a definitional exercise") and its Facilitator notes explicitly disclaim redefining the term (the L2 fix was not reintroduced as a definitional entry). The referral-first placement was recorded as a mechanically-parseable single-line key, and the hardened handshake worked.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None.

### Medium (M)

None.

### Low (L)

**L1 — `conversion-hub.md` is the only definition declaring no hard-gate Consumes entry.** Eight of the nine definitions hard-gate on at least one `foundation-section:`; `conversion-hub.md` declares two soft gates only (`brand-artefact: messaging-hierarchy-v1.md` soft, `discovery-session: jobs-to-be-done-v1.md` soft) and no hard gate. This is schema-legal (File 2 permits discovery-session entries to be hard or soft, and brand artefacts are always soft) and defensible in intent: conversion-hub is a strategy workshop downstream of positioning, and the discovery-foundation prerequisite is enforced at subject entry (`init-subject` / the runner), not re-declared per framework. The observation matters only because a naive reader of conversion-hub's Consumes alone would conclude the workshop can run with no foundation present. **Recommendation:** carry this forward as a note for the Phase 4 runner author — confirm the subject-level foundation hard-gate is the enforcement point for conversion-hub, since its own Consumes block declares none. No edit to the Phase 2 deliverable is required.

### Process Observations

#### Common Friction Points

Two single-occurrence tool-friction items, each self-resolved within the same task, and neither systemic:
- **mf-2-2 generator**: a lens-coverage verification via shell-interpolated `rg` regex hit ripgrep's "literal newline not allowed" error; the generator switched to an inline Python parse and it worked first time.
- **mf-2-1 generator**: an initial `foundation.md` H2 grep used `^#` without a trailing-space anchor and returned nothing; re-ran with `^##? ` and got the expected 8 titles.

Neither warrants a prompt or template change.

#### Effective Patterns

- **Runtime predecessor-read over handoff-restatement.** Both generators read the immediate predecessor's live deliverable (mf-2-2 read all nine definition files, not just mf-2-1's handoff summary) and cross-checked — "both matched exactly, no drift found." This is the mechanism behind the zero lens/registry drift.
- **Named-key cross-task handshake.** The referral-first placement was passed as a single-line parseable key with an `rg` fallback rather than prose in a handoff — a direct product of the Phase-1 review fix, and it eliminated the prose-parsing fragility.
- **Anti-grep as a self-check, not just an evaluator gate.** Both generators ran the portability and donor-key anti-greps themselves, so the evaluator's re-run replayed a check already performed rather than discovering a defect.

#### Prompt Improvement Recommendations

None traceable to observed friction. The one substantive prompt-shaping observation (the recurring reshape of `generator/general.md` into a static-content brief) is a template-catalogue matter, routed to Section 3.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**mf-2-1** — prescribed `cross-category-schema-parity-via-predecessor-read`, `spec-assumption-verification`, `two-pass-acceptance-audit`.
- *cross-category-schema-parity-via-predecessor-read* (weight 4): **Applied and confirmed by evidence.** The nine definitions carry the exact File-2 five-H2 spine and short-label Consumes shape; the code shows zero drift from mf-1-3's schema. The predecessor-read is what produced that parity.
- *spec-assumption-verification* (weight 3): **Applied and confirmed.** Every Consumes path resolves to a live artefact — foundation H2 titles, the five sanctioned discovery sessions, and the two brand artefacts all verified present; no out-of-scope discovery session was cited even though others exist on disk. Independently re-confirmed in Appendix A's citation spot-check.
- *two-pass-acceptance-audit* (weight 3): **Applied and confirmed.** The generator handoff pairs each claim with the exact grep, and this review replayed those greps (Appendix A/B) with matching results — the audit was genuinely replayable, not asserted.

**mf-2-2** — prescribed `cross-category-schema-parity-via-predecessor-read`, `two-pass-acceptance-audit` (with `three-layered-portability-discipline` also applied per the process reflection).
- *cross-category-schema-parity-via-predecessor-read* (weight 4): **Applied and confirmed.** The nine indexes conform to File 5 and the 62 detail files to File 6, with the donor-key anti-grep clean — the explicit "File 5 wins over the brand donor's underscored keys" pin held.
- *two-pass-acceptance-audit* (weight 3): **Applied and confirmed.** The per-framework lens/count table in the handoff is exactly what Appendix B independently re-derived.
- *three-layered-portability-discipline*: **Applied.** Zero portability hits across all 62 files, confirmed independently.

No lesson was claimed-but-contradicted; no prescribed lesson went unmentioned; no non-prescribed lesson was violated.

### Suggested Actions

- **New lessons:** None. The phase's success is fully explained by existing lessons applied well; no uncaptured pattern surfaced.
- **Weight adjustments:** None required. `cross-category-schema-parity-via-predecessor-read` (weight 4) earned its keep across both tasks this phase with zero drift — it is already high-weight; no change. `two-pass-acceptance-audit` (weight 3) continues to pay off as a review-replay enabler; hold at 3.
- **Summary rewrites / deprecations / merges:** None.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**mf-2-1** (`task-creation-result.md` present):
- *Prompt effectiveness:* High. The generator produced exactly the intended nine-definition set with the five-H2 spine, the three spec-anchored role anchors (market-landscape-scan required-live-research, capacity-envelope cycle.yaml writer, kpi-definition kpis.yaml writer), and the referral-first placement. No misinterpretation.
- *Prompt issues:* None traceable to prompt ambiguity; the two friction items were mechanical grep-syntax, self-resolved.
- *Template catalogue usage:* `generator/general.md` reshaped into a static-content brief (bcf-2-1 / mf-1-2 archetype); `evaluator/prompt-markdown-only.md`; `documentation/deviation.md` (chosen deliberately for the pre-identified registry-id backport site). Selection matched the task shape.
- *Validations accuracy:* `validations: []` is correct for a markdown/YAML deliverable; the schema-parity and portability greps that stood in for mechanical gates were correctly specified and independently reproducible.

**mf-2-2** (`task-creation-result.md` present):
- *Prompt effectiveness:* High. The generator produced nine schema-conformant corpora bound to mf-2-1's coverage maps with 100% lens coverage. The authoritative-id-set-from-disk rule (prompt ids labelled a proposal, corrected by `ls`) correctly made the task robust to any rename mf-2-1 might have made.
- *Prompt issues:* None. The donor-vs-canonical pin ("File 5 wins; brand donor is register-only") pre-empted the exact drift Requirement 11 retired.
- *Template catalogue usage:* Same reshaped-`general.md` generator + `prompt-markdown-only` evaluator + `documentation/standard.md` (returning to the non-deviation variant since no design authority was delegated). Correct.
- *Validations accuracy:* `validations: []` correct; the lens-reconciliation contract was the real gate and it was specified precisely.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| mf-2-1 | templates/base/standard-pipeline.yaml | 8 (markdown-only evaluator; Phases Po/C/A active; general.md reshaped to static-content brief; deviation documentation variant; embedded lessons; referral-first named-key) | None structural — all customisations are documented adaptations, not deviations |
| mf-2-2 | templates/base/standard-pipeline.yaml | 7 (markdown-only evaluator; Phase Po/A active; general.md reshaped to static-content brief; embedded lessons; donor-vs-canonical pin; hardened referral handshake) | None structural |

### Pattern Observations

- **Customisation candidates:** The reshape of `generator/general.md` into a "static-markdown content brief" (coding disciplines stripped; schema + content-authoring requirements substituted) has now recurred across four tasks (bcf-2-1, mf-1-2, mf-2-1, mf-2-2). This is a stable, repeated customisation — a candidate for a dedicated catalogue template.
- **Context removal candidates:** None. Both tasks ran with an empty `context` array and a runtime-read list, and the generators used exactly what they read.
- **Optional step candidates:** None — the standard pipeline's steps were all exercised.
- **Handoff format candidates:** None. The named-key referral handshake resolved the one prior cross-task handoff-parsing fragility; downstream parsing was mechanical and clean.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template:** new `templates/generator/markdown-content-authoring.md` (or a documented variant of `generator/general.md`).
- **Change:** Capture the recurring reshape as a first-class template: keep batched read-before-writing, minimalism, handoff enumeration, and the facts-are-hypotheses framing; strip all coding/build/test disciplines; provide slots for a schema-conformance contract and a portability/anti-grep self-check. Each of the four adopting tasks re-derived this reshape from scratch in its task-creation reasoning.
- **Evidence:** mf-2-1 and mf-2-2 manifests both cite "general.md reshaped as a static-content brief (… archetype)"; mf-1-2 and bcf-2-1 are named as the prior instances of the same reshape.
- **Rationale:** A named template would remove four (and counting — Phase 3's mf-3-1/mf-3-2 will repeat it) rounds of re-derivation and standardise the schema-conformance + anti-grep self-check surface that has proven load-bearing.

**Recommendation 2** (priority: low)
- **Template:** `templates/review/phase-review.md` (reuse guidance only).
- **Change:** Note the two-appendix "Schema-Parity + Lens-Reconciliation" shape (below) as a reusable pattern for future first-consumer schema-anchor phases, alongside the existing four-appendix worked examples.
- **Evidence:** This review needed exactly these two appendices to operationalise the "Phase 3 runtime-reads this phase as its schema anchor" concern; the spine alone would not have surfaced the per-framework lens contract.
- **Rationale:** Cross-phase uniformity — Phase 3's review will re-run the same two audits and benefits from a named precedent.

---

## Phase 2-Specific Analyses

### Appendix A — Schema-Parity Audit (first-consumer re-run)

Independently re-verified against the canonical schemas in `.frameworks/marketing/routes/init/SKILL.md`, not trusting the task evaluators' passes.

**(a) Definitions vs File 2.** All nine files carry exactly the five H2s in canonical order (`## Purpose`, `## Coverage map`, `## Facilitator notes`, `## Consumes`, `## Primary sources`) — verified via `rg -n '^## '` per file, zero extras, zero reorderings. All Consumes entries use the three citation prefixes (`foundation-section:`, `discovery-session:`, `brand-artefact:`) with an explicit gate posture stated per line. Gate postures reconcile with the "discovery hard, brand soft" default: every `brand-artefact:` is soft; `foundation-section:` entries are hard; `discovery-session:` entries are hard or soft as stated (audience-positioning-inputs mixes both, legally). **Verdict: PASS.**

**(b) Registry sync vs File 1.** Three-way byte-match confirmed: the nine definition filenames, the first nine registry `id:`/`file:` pairs (`audience-positioning-inputs` … `tactical-mandate`), and the nine corpus directory names are identical. The task index records the id-backport deviation site as NOT TRIGGERED (no renames); verified that the registry is unchanged from its Phase 1 seed and matches the on-disk filenames — this is correct, not drift. The `positioning`-is-a-substring-of-`audience-positioning-inputs` hazard was avoided (anchored full-token comparison). **Verdict: PASS.**

**(c) Corpus indexes vs File 5.** All nine `index.yaml` files carry exactly the four hyphenated top-level keys in order (`framework-id`, `framework-category`, `coverage-lenses`, `questions`). Every question entry carries exactly the six File-5 fields (`id`, `weight`, `lens`, `status`, `summary`, `file`) — verified 62/62 for each of `file`/`lens`/`status`/`summary`/`weight` plus `id`. Values uniform: `weight: 3`, `status: active` across all 62. **Verdict: PASS.**

**(d) Detail files vs File 6.** All 62 files carry exactly one H1 plus the four H2s in fixed order (`## Purpose`, `## Expectation`, `## Deployment hints`, `## History`) — a per-file spine check found zero mismatches. Zero YAML frontmatter across all 62. **Verdict: PASS.**

**(e) Anti-finding greps.** `rg 'framework_id|framework_category|coverage_lenses|total_questions|weight_scale'` across both trees: **0 hits.** Portability sweep (`wp-component-editor`, `section-editor-kit`, `tom-hopkins`, `wce-config`, word-bounded `sek`, `npm run|make up|make down|make ps|docker|wp-admin`) across both trees: **0 hits.** **Verdict: PASS.**

No drift found. No Section 1 finding arises from this appendix.

### Appendix B — Lens-Reconciliation Audit (cross-file contract re-run)

Per-framework independent reconciliation of definition `## Coverage map` lens ids, corpus `coverage-lenses`, and per-question `lens:` tags.

| Framework | Lenses in definition | Lenses in corpus | Questions per lens | Verdict |
|---|---|---|---|---|
| audience-positioning-inputs | 5 | 5 (=def) | audience-tiers 2, message-carryover 2, positioning-anchor 1, unresolved-tensions 1, voice-fit-check 1 (7) | PASS |
| market-landscape-scan | 5 | 5 (=def) | competitor-landscape 2, market-conditions 2, channel-viability 1, opportunity-gaps 1, pricing-and-framing-signals 1 (7) | PASS |
| objective-setting | 5 | 5 (=def) | current-baseline 2, input-vs-outcome-framing 2, assumption-surfacing 1, objective-to-race-mapping 1, capacity-sanity-check 1 (7) | PASS |
| capacity-envelope | 5 | 5 (=def) | time-inventory 2, envelope-arithmetic-pushback 2, activity-costing 1, sustainable-floor 1, budget-ceiling 1 (7) | PASS |
| kpi-definition | 5 | 5 (=def) | objective-to-kpi-mapping 2, source-of-truth 2, race-stage-tagging 1, kpi-type-classification 1, baseline-and-target 1 (7) | PASS |
| positioning | 5 | 5 (=def) | consistency-guard 2, emphasis-selection 2, differentiation-check 1, audience-fit 1, category-framing 1 (7) | PASS |
| conversion-hub | 5 | 5 (=def) | destination-mapping 2, segment-to-action 2, convert-engage-mechanics 1, reach-act-to-hub-flow 1, friction-audit 1 (7) | PASS |
| race-structuring | 4 | 4 (=def) | stage-vocabulary-fix 2, stage-balance-check 2, primary-secondary-tagging 1, plan-stage-dissolution 1 (6) | PASS |
| tactical-mandate | 5 | 5 (=def) | referral-partnership-priority 2, non-goals 2, mandate-synthesis 1, channel-content-campaign-steer 1, capacity-alignment-check 1 (7) | PASS |

**Contract:** For every framework the corpus lens set equals (hence ⊆) the definition lens set; every question's lens is in the corpus set; every definition lens is covered by ≥1 question (minimum observed = 1, no zero-question lens). **All nine PASS.**

**Sizing:** Eight corpora at 7 questions, one (race-structuring) at 6 — all within the 6–10 band. race-structuring's 6 reflects its 4-lens coverage map (one fewer lens than its 5-lens siblings), maintaining the same "roughly half the lenses get a second question" density; this is a coverage-map-driven count, not corpus thinness, and needs no Phase-3 guidance change and no review-fix. Total = 62. No floor-hugging pattern.

**`file:` pointer resolution:** Every `file:` entry in all nine indexes resolves to a present detail file; every detail file (excluding `index.yaml`) is referenced. Zero orphans in either direction.

**Coverage-map friction disposition (Focus area 4):** mf-2-2 recorded exactly one friction item — the race-structuring 6-vs-7 sizing note — into its handoff/session rather than editing a definition, per the record-don't-fix rule. No coverage map surfaced as too broad/narrow to route questions; there is no unaddressed friction that will bind Phase 3 or the runner.

No lens mismatch, zero-question lens, or orphan pointer found. No Section 1 finding arises from this appendix.

---

## Recommendation: APPROVE

Phase 2 is sound and requires no remediation. Every mechanical contract — schema parity (Appendix A), registry three-way match, lens reconciliation (Appendix B), portability, donor-key exclusion — reconciles with zero drift, independently re-run. The authored content satisfies Requirement 4 (capacity enforcement, with the cost table and envelope arithmetic matching spec numbers verbatim) and Requirement 9 (consumption contract, every Consumes path verified live with correct hard/soft postures). Source citations are honest and accurate; the A3 question-shaped discipline holds below the grep surface; the Phase-1 review fixes (conversion-hub workshop framing, referral-first named-key handshake) held. Prescribed lessons were applied and confirmed by code evidence.

The single Low finding (L1: conversion-hub declares no hard-gate Consumes entry) is a defensible design choice, not a defect — it is carried forward as an awareness note for the Phase 4 runner author, not a change request. The two Section 3 template recommendations (medium: name the recurring static-content-authoring generator reshape; low: record the two-appendix schema-anchor review pattern) are catalogue improvements for future phases, addressable later.

Since Phase 3 authors the remaining eight definitions and corpora by runtime-reading this phase as its immediate schema anchor, the zero-drift result here is exactly the condition that keeps that propagation clean.

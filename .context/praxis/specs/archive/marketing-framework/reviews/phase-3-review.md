# Code Review: marketing-framework - Phase 3: Categories 3–6 definitions & corpora

## Summary

Phase 3 completes the framework content surface. mf-3-1 authored the eight remaining framework definitions — `channel-plan` (channel-plans, repeatable), the four content-system workshops (`pillar-cluster-architecture`, `repurposing-engine`, `production-workflow`, `editorial-calendar`), `campaign-plan` (campaigns, repeatable), and the two measurement workshops (`measurement-setup`, `reporting-rhythm`) — taking the registry to its full 17. mf-3-2 authored the eight matching question corpora (56 questions across 40 lenses) under `.frameworks/marketing/templates/questions/`, lens-bound to mf-3-1's coverage maps, with ONE shared instance-neutral corpus per repeatable framework realising assumption A3's structural and content halves.

mf-3-1 held registry-id finalisation authority under a File-1 backport contract; it exercised that authority to keep all eight proposed ids, so no backport to `.frameworks/marketing/routes/init/SKILL.md` was triggered (verified: the registry is untouched by any Phase 3 commit). mf-3-1 took one within-task iteration — iteration-1's evaluator returned four findings, iteration-2 resolved three in-scope (gate-posture schema fix, lens-count fold 6→5 on `channel-plan`, filename-citation parity on `campaign-plan`) and correctly deferred the fourth as an out-of-scope coordination note (a contradiction in the Phase-1 `measurement.md` category file). That deferred coordination note is the one substantive item this review surfaces and routes (M1 below); it is a pre-existing Phase-1 documentation defect newly exposed by the Phase-3 definitions, not a defect in the Phase-3 deliverable.

This is a markdown/YAML-only phase (`validations: []` on both tasks per the plan's uniform Evaluator Selection decision). The load-bearing verification is the schema-parity, lens-reconciliation, instance-neutrality, and A2 re-check independently re-run in Appendices A–C below. Every mechanical audit passed with zero drift: the five-H2 definition spine across all 17 files, the nine Phase-2 files byte-untouched, the three-way registry match, the four-key index schema, the four-H2 detail spine with no frontmatter, the per-framework lens reconciliation, the two repeatable corpora's instance-neutrality (all 14 questions), the portability sweep, and the donor-key anti-grep. The spec's named post-Phase-3 review trigger (re-check the 17-count and category boundaries against A2) fires here and is discharged in Appendix C with a **Confirmed** disposition recommendation.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `frameworks/*.md` (8 new definitions) | +8 files | PASS |
| `frameworks/*.md` (9 Phase-2 definitions) | unchanged (0 Phase-3 commits) | PASS |
| `questions/*/index.yaml` (8 new indexes) | +8 files | PASS |
| `questions/*/*.md` (56 new detail files) | +56 files | PASS |
| `.frameworks/marketing/routes/init/SKILL.md` (File 1 registry) | unchanged (no id backport triggered) | PASS |
| `.frameworks/marketing/templates/categories/measurement.md` | unchanged (out of Phase-3 scope) | WARN — see M1 |
| `spec.md` (Assumption Validation Log) | unchanged (A2 closure is this review's gate) | PASS |

Phase diff (`git diff 83047365..HEAD`, two commits `d728673b` mf-3-1 and `1de07872` mf-3-2): 72 deliverable files (8 definitions + 8 indexes + 56 question details) plus task handoffs, indexes, and progress sessions. No source-code changes; no spec.md changes; scope holds (`git show --stat` on both commits confirms only `.frameworks/marketing/templates/{frameworks,questions}/` deliverables plus task bookkeeping). mf-3-1 carries `failure_count: 1` reflecting iteration-1's `iterate` verdict, cleanly remediated in iteration-2 — a normal within-task retry, not an unresolved failure.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | markdown-only phase (validations [] per plan) |
| Lint | N/A | markdown-only phase (validations [] per plan) |
| Tests | N/A | markdown-only phase (validations [] per plan) |
| Build | N/A | markdown-only phase (validations [] per plan) |

Mechanical verification for this phase is the schema-parity (Appendix A), lens-reconciliation and instance-neutrality (Appendix B), and A2 re-check (Appendix C) — all re-run independently of the task evaluators' recorded passes.

## What's Good

- **Zero schema drift across the full 17-definition / 17-corpus surface.** All 17 definitions carry exactly the five canonical H2s in order (`## Purpose`, `## Coverage map`, `## Facilitator notes`, `## Consumes`, `## Primary sources`); all 17 indexes carry exactly the four hyphenated top-level keys in order; every new detail file carries the four-H2 spine with zero frontmatter. The donor-key anti-grep (`framework_id`, `framework_category`, `coverage_lenses`, `total_questions`, `weight_scale`) returned zero hits across both trees.
- **Nine Phase-2 files provably untouched.** `git log --oneline d728673b..HEAD` shows zero Phase-3 commits touching any of the nine Category 1–2 definitions — the schema anchor Phase 3 mirrored was not perturbed.
- **Exact registry three-way match, no rename, no drift.** The 17 definition filenames, the 17 registry `id:`/`file:` pairs, and the 17 corpus directory names byte-match; category counts are 5/4/1/4/1/2; `repeatable: true` appears on exactly `channel-plan` and `campaign-plan`. The id-finalisation authority was exercised conservatively (all eight kept), so the registry never drifted from its Phase-1 seed — verified by confirming `init/SKILL.md` is absent from both phase commits.
- **Perfect lens reconciliation.** For all eight new frameworks the corpus `coverage-lenses` set equals the definition `## Coverage map` set, every question's `lens:` is in that set, and every lens is reached by ≥1 question. No orphan lenses, no orphan `file:` pointers. Uniform 5-lens / 7-question density across all eight, matching the landed Phase-2 density.
- **The A3 shared-corpus bet holds below the platform-name surface.** Every H1 and summary in the `channel-plan` and `campaign-plan` corpora reads verbatim for any instance — 14/14 instance-neutral. Platform names (`email`, `linkedin`, `podcast`, `launch`) appear only inside Deployment-hints illustrations explicitly framed as illustrations, never as premises.
- **Tactics three-way boundary held in prose.** Each file polices its own side: `channel-plan` disclaims content-making ("not what gets made — that is Content System's job"); `campaign-plan` is explicitly borrowing-not-building ("a campaign never stands up its own channel cadence or its own repurposing engine"); `editorial-calendar` disclaims single-piece scheduling. Terminology discipline is exact — "content cluster" is defined only in `pillar-cluster-architecture.md`; "conversion hub" is referenced there and defined only in Category 2's `conversion-hub.md`; "content hub" appears only as a negative instruction; instance-parameterisation framing appears in exactly the two repeatable files; RACE stays strictly four-stage everywhere.
- **Honest source attribution at the highest-risk site.** The content-system files (pillar/cluster, repurposing, production, editorial) — the spec's named likeliest invented-authority site — all attribute their ground honestly to "this project's own synthesis from its discovery research corpus" rather than inventing an external canon. Chaffey/RACE and Chaffey & Smith/Digital Marketing Excellence are cited correctly where they genuinely apply. `repurposing-engine`'s restated 3–6 multiplier and 15–30-minute figures are byte-accurate to `capacity-envelope.md`'s statement of the same numbers (verified).
- **Predecessor-read prevented a real stale-count drift.** mf-3-2 read mf-3-1's iteration-2 handoff (not the stale iteration-1) and the live `channel-plan.md`, catching the 6→5 lens fold and authoring all eight corpora against the corrected count — the mechanism behind the zero lens drift.

---

## Section 1: Code Findings

Issues found in the changes. Categorised by severity and numbered sequentially. All severities are equally actionable.

### Critical (C)

None.

### High (H)

None.

### Medium (M)

**M1 — `measurement.md` category guidance file contradicts the Phase-3 definition set on which measurement framework reads `kpis.yaml`.** The Phase-1 category file `.frameworks/marketing/templates/categories/measurement.md` (authored by mf-1-2, untouched since) states at line 7: *"Measurement's **second** framework reads `kpis.yaml`…"*. But the registry orders `measurement-setup` first (6a) and `reporting-rhythm` second (6b), and the Phase-3 definitions pin this down decisively: `measurement-setup.md` is the `kpis.yaml` reader ("it reads `kpis.yaml`, never redefines a KPI id"), while `reporting-rhythm.md`'s only Consumes entry is `foundation-section: Brand purpose` and never mentions `kpis.yaml`. The same category file even contradicts itself at line 13, which correctly says *"Measurement-infrastructure setup runs **first**…"* — so the kpis.yaml-reader (setup) is simultaneously described as the "second framework" (line 7) and the one that "runs first" (line 13). This is a genuine ordinal contradiction between the category map and the framework set it describes, of exactly the cross-file-drift kind the spec's schema-parity discipline names as a finding regardless of which file is "at fault."

  - **Failure scenario**: a reader or the Phase-4 orchestrator uses `measurement.md` as the category map, looks to the *second* framework (`reporting-rhythm`) for `kpis.yaml` consumption, does not find it there, and misses that the actual consumer (`measurement-setup`, listed first) goes unmentioned by that description.
  - **Provenance**: correctly identified by mf-3-1's iteration-1 evaluator as out of the task's edit scope (category files are outside mf-3-1's boundaries), correctly deferred as a coordination note, and preserved through `generator-result-2.md`'s Coordination notes → session-010 → this review. This is the review acting as the designated backstop for that deferred note.
  - **Routing recommendation**: a small follow-up/backport task with edit authority over `.frameworks/marketing/templates/categories/measurement.md` — change line 7's "second framework" to "first framework" (or reword to name `measurement-setup` directly), reconciling it with line 13 and the definition set. Cheapest to fix now, before Phase 4 builds the orchestrator that surfaces category guidance. Does not block Phase 3's deliverable, which is itself correct.

### Low (L)

None new. (The standing L1 from mf-2-review — `conversion-hub.md` being the only definition with no hard-gate Consumes entry — is carried context for the Phase-4 runner author, not a Phase-3 finding; it is not rediscovered here. All eight new definitions declare at least one hard `foundation-section:` gate except the two whose only Consumes are brand/discovery soft gates by design: `repurposing-engine` and `editorial-calendar` each declare a single `brand-artefact:` soft gate — schema-legal, and their foundation prerequisite is enforced at subject entry, the same posture the L1 note already covers.)

### Process Observations

#### Common Friction Points

No systemic friction. Two isolated, self-resolved tooling items across the phase, neither warranting a prompt or template change:
- **mf-3-2 generator**: a Python lens-coverage self-check regex initially omitted `re.MULTILINE`, so it captured only the first `coverage-lenses` item per corpus and produced eight false-positive "invalid lens" reports; diagnosed by printing the raw captured block and fixed by adding the flag. Single occurrence.
- **mf-3-1 iteration-2**: zero tool friction recorded — the fix pass (4 findings, 3 files, 3 Edit calls) ran clean.

#### Effective Patterns

- **Latest-iteration predecessor read.** mf-3-2 read mf-3-1's *iteration-2* handoff and verified the live `channel-plan.md` directly, catching the 6→5 lens fold that iteration-1's handoff would have carried stale. This is the concrete mechanism that kept the corpus lens counts drift-free; it is the "latest predecessor wins" extension of `cross-category-schema-parity-via-predecessor-read` doing real work.
- **Coordination-note carry-forward for out-of-scope findings.** The `measurement.md` contradiction (out of mf-3-1's edit scope) was preserved as a named coordination note through the generator handoff and session rather than being silently dropped or wrongly force-fixed outside the task's mandate — the correct disposition, and the reason this review could pick it up as M1.
- **Anti-grep as self-check, not just evaluator gate.** Both generators ran the portability and donor-key anti-greps themselves, so the evaluator (and this review) replayed already-performed checks rather than discovering fresh defects.

#### Prompt Improvement Recommendations

None traceable to observed friction. The one carry-forward observation (a formalised register for cross-scope coordination notes) is a template-catalogue matter, routed to Section 3.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**mf-3-1** — prescribed `cross-category-schema-parity-via-predecessor-read`, `spec-assumption-verification`, `two-pass-acceptance-audit`.
- *cross-category-schema-parity-via-predecessor-read* (weight 4): **Applied and confirmed by evidence.** The eight new definitions carry the exact File-2 five-H2 spine and the short-label Consumes citation shape; the code shows zero drift from mf-2-1's nine landed siblings (Appendix A). The predecessor-read of mf-2-1's live definitions is what produced that parity.
- *spec-assumption-verification* (weight 3): **Applied and confirmed.** Every Consumes path resolves to a live artefact (foundation H2 titles, `cx-journey-v1.md`, `voice.yaml`, `messaging-hierarchy-v1.md`), and the Primary-sources attributions honour the cite-only-what-you-can-attribute rule — the content-system files honestly flag project synthesis rather than fabricating a canon (Appendix A citation spot-check).
- *two-pass-acceptance-audit* (weight 3): **Applied and confirmed.** The generator handoffs pair each claim with the exact grep; this review replayed those greps with matching results. The iteration-1→2 cycle (evaluator flags four, generator fixes three in-scope + defers one) is the audit working as designed.

**mf-3-2** — prescribed `cross-category-schema-parity-via-predecessor-read`, `two-pass-acceptance-audit` (with `three-layered-portability-discipline`, `handoff-runtime-read`, `agent-git-discipline` also applied per the session).
- *cross-category-schema-parity-via-predecessor-read* (weight 4): **Applied and confirmed.** The eight indexes conform to File 5 and the 56 detail files to File 6, donor-key anti-grep clean; the "latest predecessor iteration wins" read caught the stale 6-lens count.
- *two-pass-acceptance-audit* (weight 3): **Applied and confirmed.** The per-framework lens/count table in the handoff is exactly what Appendix B independently re-derived.
- *three-layered-portability-discipline / handoff-runtime-read / agent-git-discipline*: **Applied.** Zero portability hits across all 64 files (Appendix A); the iteration-2 predecessor read was load-bearing; no git state was changed by the generator.

No lesson was claimed-but-contradicted; no prescribed lesson went unmentioned; no non-prescribed lesson was violated.

### Suggested Actions

- **New lessons:** None. The phase's success is fully explained by existing lessons applied well; no uncaptured pattern surfaced.
- **Weight adjustments:** None required. `cross-category-schema-parity-via-predecessor-read` (weight 4) again earned its keep — the latest-iteration read that caught the 6→5 lens fold is precisely the drift it exists to prevent; hold at 4 (already high). `two-pass-acceptance-audit` (weight 3) continues to pay off as a review-replay enabler; hold at 3.
- **Summary rewrites:** Optional, low-priority — the "latest predecessor *iteration* wins (not just latest predecessor task)" nuance is now demonstrated twice (this phase and implicitly Phase 2). If `cross-category-schema-parity-via-predecessor-read`'s one-liner does not already name the iteration dimension, a one-clause sharpening would capture the stale-count-avoidance mechanism concretely. Not required.
- **Deprecations / merges:** None.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**mf-3-1** (`task-creation-result.md` present):
- *Prompt effectiveness:* High. The generator produced exactly the intended eight-definition set with the five-H2 spine, the instance-parameterisation framing on exactly the two repeatable files, the Tactics boundary discipline, the KPI reference-never-redefine posture, and Category 4's ownership of "content cluster." The one iteration was driven by an isolated schema slip (a soft gate where the schema mandates hard) and two parity nits, all surgically fixed.
- *Prompt issues:* None traceable to prompt ambiguity. The prompt's up-front settlement of mf-2-1's three predecessor deviations (ids kept, short-label Consumes form, referral-first placement) correctly pre-empted re-derivation. The added Consumes-boundary clarification (upstream marketing sessions route to facilitator-notes prose, not a fourth Consumes namespace) held — no invented namespace appeared.
- *Template catalogue usage:* First prescribed use of `generator/markdown-content-authoring.md` (the template mf-2-review Recommendation 1 codified from the mf-2-1/mf-2-2 reshape) + `evaluator/prompt-markdown-only.md` + `documentation/deviation.md`. Selection matched the task shape exactly.
- *Validations accuracy:* `validations: []` correct for a markdown/YAML deliverable; the schema-parity, registry-sync (with both substring caveats), portability, and Tactics-boundary greps that stood in for mechanical gates were correctly specified and reproducible. The evaluator caught the one real schema violation (soft/hard gate) — validations were neither too loose nor too strict.

**mf-3-2** (`task-creation-result.md` present):
- *Prompt effectiveness:* High. The generator produced eight schema-conformant corpora bound to mf-3-1's coverage maps with 100% lens coverage and 14/14 instance-neutrality on the repeatable pair. The authoritative-id-set-from-disk rule (prompt ids labelled a proposal, corrected by `ls`) made the task robust to any rename mf-3-1 might have made.
- *Prompt issues:* None. The three-layer instance-neutrality contract (paired positive/negative examples in the prompt, generator Acceptance-Reasoning verification, evaluator P.4 read-every-H1) is exactly what a judgment-bounded, grep-resistant requirement needs — and it worked: no platform-premised question survived.
- *Template catalogue usage:* Same `markdown-content-authoring.md` generator + `prompt-markdown-only` evaluator + `documentation/standard.md` (correctly the non-deviation variant, since no design authority was delegated). Correct.
- *Validations accuracy:* `validations: []` correct; the lens-reconciliation and instance-neutrality contracts were the real gates and were specified precisely.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| mf-3-1 | templates/base/standard-pipeline.yaml | 9 (markdown-content-authoring generator [first prescribed use]; markdown-only evaluator; Phases Po/C/A active; registry-sync two-substring-caveat greps; deviation documentation variant; inherited predecessor deviations; embedded lessons) | None structural — all customisations are documented adaptations |
| mf-3-2 | templates/base/standard-pipeline.yaml | 9 (markdown-content-authoring generator; markdown-only evaluator; Phase Po/A active, no Phase C; instance-neutrality contract [new surface]; brand-donor read dropped [third-sibling rule]; standard documentation variant with deviation switch-rule; embedded lessons) | None structural |

### Pattern Observations

- **Customisation candidates:** None new. The recurring "static-markdown content brief" reshape that mf-2-review flagged (Recommendation 1) was **implemented** as `generator/markdown-content-authoring.md` and used as first prescribed use by both Phase-3 tasks — the recommendation landed and paid off. No further template extraction is needed for this shape.
- **Context removal candidates:** None. Both tasks ran with an empty `context` array and a runtime-read list; generators used exactly what they read.
- **Optional step candidates:** None — the standard pipeline steps were all exercised (mf-3-1 ran a full S/P/Po/C/A/Q; mf-3-2 ran S/P/Po/A/Q).
- **Handoff format candidates:** The coordination-note mechanism for out-of-scope findings worked (M1 reached this review intact), but it relies on prose in the generator handoff's Coordination-notes section and a reader downstream remembering to look. See Recommendation 1.

### Specific Recommendations

**Recommendation 1** (priority: low)
- **Template:** `templates/documentation/deviation.md` and/or `templates/review/phase-review.md` (a small addition, reuse guidance).
- **Change:** Add an explicit "coordination-note carry-forward register" convention: when an evaluator defers a finding as out-of-scope (a cross-file drift a task cannot fix within its edit boundaries), the documentation step records it in a named, greppable line (not only free prose), and the next phase review's context-loading procedure explicitly checks for open coordination notes and dispositions each one to closure.
- **Evidence:** mf-3-1 iteration-1's Finding 2 (the `measurement.md` contradiction) was correctly deferred and did reach this review — but only because the session prose named it and this reviewer read the evaluator handoffs in full. A named register would make the carry-forward mechanical rather than reliant on prose-reading, so a deferred cross-scope finding cannot be silently lost across phases.
- **Rationale:** The mechanism already works informally; formalising it prevents the failure mode where a legitimately-deferred out-of-scope finding evaporates because no downstream reader happens to re-read the right handoff.

**Recommendation 2** (priority: low — confirmation, no change)
- **Template:** `templates/review/phase-review.md` (the two-appendix Schema-Parity + Lens-Reconciliation pattern; mf-2-review Recommendation 2).
- **Change:** None. Recording that the pattern was re-used here (extended with an instance-neutrality sub-audit in Appendix B and an A2-trigger appendix C) as the second demonstration in this spec — the named precedent let this review mirror rather than re-derive the audits, exactly the cross-phase uniformity the recommendation intended.
- **Evidence:** This review's Appendices A–C mirror mf-2-review's Appendices A–B and add the spec-mandated A2 re-check as Appendix C.
- **Rationale:** Confirmation that the codified pattern is load-bearing and reused; no catalogue change required.

---

## Phase 3-Specific Analyses

### Appendix A — Schema-Parity Audit (full-set re-run)

Independently re-verified the complete 17-file / 17-corpus surface against the canonical schemas in `.frameworks/marketing/routes/init/SKILL.md`, not trusting the task evaluators' passes.

**(a) Definitions vs File 2.** All 17 files carry exactly the five H2s in canonical order (`## Purpose`, `## Coverage map`, `## Facilitator notes`, `## Consumes`, `## Primary sources`) — verified via `rg -n '^#{1,2} '` per file, zero extras, zero reorderings. Every Consumes entry uses one of the three citation prefixes (`foundation-section:`, `discovery-session:`, `brand-artefact:`) with an explicit gate posture stated per line; every `foundation-section:` reads `hard gate` (the mf-3-1 iteration-1 soft/hard slip was fixed and re-swept registry-wide), every `brand-artefact:` reads `soft gate`, `channel-plan`'s `discovery-session:` reads soft as stated. The nine Phase-2 files are byte-identical to their Phase-2-approved state: `git log --oneline d728673b..HEAD -- <file>` returns zero commits for each of the nine. **Verdict: PASS.**

**(b) Registry sync vs File 1.** Three-way byte-match confirmed: the 17 definition filenames, the 17 registry `id:`/`file:` pairs, and the 17 corpus directory names are identical (`diff` of def-names vs registry-ids, vs registry-file-pointers, vs dir-names all empty after ANSI-stripping). The two named substring caveats were handled by full-token line comparison, not `rg -c`: `channel-plan` ⊄ a false match on category id `channel-plans`, and category id `measurement` ⊄ `measurement-setup`. Category counts are 5/4/1/4/1/2 (`situation-objectives` 5, `strategy` 4, `channel-plans` 1, `content-system` 4, `campaigns` 1, `measurement` 2). `repeatable: true` appears on exactly two entries, read in context as `channel-plan` (line 220 under id at 216) and `campaign-plan` (line 262 under id at 258); all fifteen others are `false`. The task index records the id-backport site as NOT TRIGGERED (no renames) — verified: `init/SKILL.md` is absent from both Phase-3 commits (`git log 83047365..HEAD -- init/SKILL.md` empty), so the registry is unchanged from its seed and matches on-disk reality. This is correct, not drift. **Verdict: PASS.**

**(c) Corpus indexes vs File 5.** All 17 `index.yaml` files carry exactly the four hyphenated top-level keys in order (`framework-id`, `framework-category`, `coverage-lenses`, `questions`). Every `framework-category` value matches the registry's category assignment for that framework (spot-checked all eight new: `channel-plan`→channel-plans, four content-system→content-system, `campaign-plan`→campaigns, two measurement→measurement). **Verdict: PASS.**

**(d) Detail files vs File 6.** All 56 new detail files carry exactly one H1 plus the four H2s in fixed order (`## Purpose`, `## Expectation`, `## Deployment hints`, `## History`) — a per-file spine check found zero mismatches. Zero YAML frontmatter across all 56 (no file begins with `---`). **Verdict: PASS.**

**(e) Anti-finding greps.** `rg 'framework_id|framework_category|coverage_lenses|total_questions|weight_scale'` across both trees: **0 hits** (exit 1). Portability sweep (`wp-component-editor`, `section-editor-kit`, `tom-hopkins`, `wce-config`, word-bounded `sek`; and `npm run|make up|make down|make ps|docker|wp-admin`) across both trees: **0 hits** (exit 1). Neutral instance-id examples (`email`, `linkedin`, `launch`) present only in Deployment-hints illustrations are correctly not hits. **Verdict: PASS.**

No drift found. No Section 1 finding arises from this appendix.

### Appendix B — Lens-Reconciliation and Instance-Neutrality Audit

**Per-framework lens reconciliation** (definition `## Coverage map` ids vs corpus `coverage-lenses` vs per-question `lens:` tags):

| Framework | Lenses in definition | Lenses in corpus | Questions per lens | Verdict |
|---|---|---|---|---|
| channel-plan | 5 | 5 (=def) | channel-fit 2, cadence-and-format 1, race-stage-tagging 1, capacity-cost-check 2, time-to-results-expectation 1 (7) | PASS |
| campaign-plan | 5 | 5 (=def) | campaign-objective 1, timeframe-and-window 1, borrowed-infrastructure-mapping 2, capacity-cost-check 1, assumption-tagging 2 (7) | PASS |
| pillar-cluster-architecture | 5 | 5 (=def) | pillar-selection 2, cluster-mapping 1, derivative-genuineness-check 2, pillar-to-mandate-alignment 1, conversion-hub-cross-reference 1 (7) | PASS |
| repurposing-engine | 5 | 5 (=def) | anchor-selection 1, derivative-mapping 2, adaptation-discipline 2, per-derivative-costing 1, channel-fit-per-derivative 1 (7) | PASS |
| production-workflow | 5 | 5 (=def) | idea-intake 1, stage-progression 2, capacity-paced-cadence 2, log-and-calendar-handoff 1, backlog-hygiene 1 (7) | PASS |
| editorial-calendar | 5 | 5 (=def) | pillar-and-channel-mix 2, frontmatter-discipline 1, generated-views-only 1, campaign-and-derivative-slotting 1, publishing-rhythm-check 2 (7) | PASS |
| measurement-setup | 5 | 5 (=def) | source-wiring 2, baseline-confirmation 1, target-confirmation 1, kpi-type-split 1, candidate-kpi-routing 2 (7) | PASS |
| reporting-rhythm | 5 | 5 (=def) | cadence-selection 1, review-content-shape 1, abandonment-risk-check 2, recovery-framing 2, decision-closure 1 (7) | PASS |

**Contract:** For every framework the corpus lens set equals (hence ⊆) the definition lens set; every question's `lens:` is in the corpus set; every definition lens is covered by ≥1 question (minimum observed = 1, no zero-question lens). **All eight PASS.**

**Sizing:** All eight corpora at 7 questions against a 5-lens map — inside the 6–10 band and matching the landed Phase-2 density ("roughly half the lenses get a second question"). No floor-hugging pattern; the counts track lens count, not corpus thinness. Total new = 56.

**`file:` pointer resolution:** Every `file:` entry in all eight indexes (7 per corpus) resolves to a present detail file; every detail file is referenced. Zero orphans in either direction.

**Instance-neutrality re-read (the two repeatable corpora, every H1 + summary read in full):**

| Question id | Corpus | Neutral / premised | Evidence |
|---|---|---|---|
| audience-already-there | channel-plan | neutral | "Where does your audience already spend attention on this problem…" — audience-presence framing, no channel-type premise; works for acquisition, retention, or partnership channels |
| channel-fit-disconfirmation | channel-plan | neutral | "What would tell you this channel isn't actually right for this audience…" — generic fit disconfirmation |
| cadence-and-format-commitment | channel-plan | neutral | "What cadence and format is this channel instance committing to…" — cadence/format apply to any channel |
| cadence-against-envelope | channel-plan | neutral | weekly-cost-vs-envelope arithmetic, channel-agnostic |
| primary-and-secondary-race-stage | channel-plan | neutral | RACE-stage tagging applies to any channel |
| honest-time-to-results | channel-plan | neutral | "how many weeks or months before this channel is likely to show anything…" — any channel |
| sustainable-floor-for-cadence | channel-plan | neutral | lowest-worthwhile-frequency, channel-agnostic |
| objective-and-race-stage | campaign-plan | neutral | "What specific objective is this campaign meant to move…" — any campaign |
| window-boundary-reasoning | campaign-plan | neutral | start/end-window reasoning, any campaign |
| borrowed-versus-built-fresh | campaign-plan | neutral | borrow-vs-build mapping, any campaign |
| strip-the-borrowing | campaign-plan | neutral | borrowing-discipline test, any campaign |
| burst-cost-against-window-envelope | campaign-plan | neutral | capacity arithmetic for the window, any campaign |
| evidence-or-guess | campaign-plan | neutral | assumption-tagging, any campaign |
| what-would-prove-it-wrong | campaign-plan | neutral | disconfirmation of a tagged assumption, any campaign |

All 14 questions in the two shared corpora work verbatim for any instance — none names a platform outside Deployment hints, and none premises a channel type or campaign type (no broadcast-mechanics premise that would fail for a referral/retention channel; no audience-growth framing that would fail for a retention channel). The `channel-plan` opener (`audience-already-there`) leans on audience-presence framing but stays instance-neutral — it asks *where the audience is*, which is a valid move for a retention or partnership channel decision, not just an acquisition one. The A3 shared-corpus contract holds. **No instance-premised question in either shared corpus.**

**Coverage-map friction disposition (Focus area 4):** mf-3-2's prompt directed authoring friction against mf-3-1's coverage maps — including the named new shape, *a lens that resists instance-neutral questions* — into the handoff/session rather than definition edits (record-don't-fix). What was recorded: one Python tooling friction (the `re.MULTILINE` self-check bug), and **no** coverage-map or lens-neutrality friction. This reviewer's independent instance-neutrality re-read (above) corroborates that no lens resisted instance-neutral questions — all 40 new lenses routed cleanly. There is no unaddressed friction that will bind Phase 4's question-deployment loop. No Section 1 finding arises from this appendix.

### Appendix C — A2 Re-Check (the spec's named post-Phase-3 review trigger)

The spec's Review Triggers section (spec.md line 194) fires here: *"After Phase 3 (all 17 definitions authored): re-check workshop count and category boundaries against A2 before machinery is built on top."* This appendix discharges that trigger with the complete 17-definition surface in front of it. AVL row A2 is currently `Pending` (spec.md line 56) — its closure is this review's gate.

**(a) Count right-sizing — walking the 17 as a solo practitioner's workshop sequence.**

The sequence walks cleanly: S+O (audience-positioning-inputs → market-landscape-scan → objective-setting → capacity-envelope → kpi-definition), Strategy (positioning → conversion-hub → race-structuring → tactical-mandate), then the three Tactics categories (channel-plan ×instances; the content-system quartet; campaign-plan ×instances), closing on Measurement (measurement-setup → reporting-rhythm). Each of the 17 carries a substantive 5-lens (or 4-lens, for race-structuring) coverage map and non-thin facilitator notes — none is too thin to sustain a session.

- **Densest cluster / most-plausible merge site:** the four content-system workshops (`pillar-cluster-architecture`, `repurposing-engine`, `production-workflow`, `editorial-calendar`). Their grounds are genuinely distinct as authored — vocabulary/pillars vs adaptation mechanics vs stage-progression/pacing vs calendar conventions — but a solo practitioner may in live use compress them, most plausibly `repurposing-engine` + `production-workflow` (both about "sustainably turning anchors into shipped derivatives"), and possibly `pillar-cluster-architecture` folding its output straight into repurposing. This is exactly the "some may merge; the brand precedent was ±5" prior the spec named. It is a **live-use signal to watch at the first cycle**, not a seam in the authored content — each file today holds its own distinct lens set with no overlap in the coverage maps.
- **Adjacent-but-distinct pairs:** `measurement-setup` (source-wiring infrastructure) and `reporting-rhythm` (review cadence + recovery posture) are adjacent but clearly separable — setup produces the infrastructure the rhythm reads. No merge pressure beyond the general solo-compression tendency.
- **Gaps:** none. The six categories cover SOSTAC S-O-S-T-T-T-C with no uncovered ground; distribution/paid activity folds into `channel-plan` instances rather than needing a separate workshop, consistent with the repeatable-framework design.

**(b) Category boundaries — testing the Tactics three-way split against the authored content.**

The boundary rules hold in practice. Each Tactics file polices its own side explicitly (evidenced in What's Good and the terminology greps): channels = always-on stage-tagged activity (`channel-plan` disclaims content-making); content system = the cluster/repurposing engine feeding channels (the quartet stays on content, never absorbing channel or campaign planning); campaigns = time-boxed bursts borrowing always-on infrastructure (`campaign-plan` is explicitly borrowing-not-building). No authored content was left without a natural home, and nothing claimed two homes. The one coordinated overlap — `channel-plan`'s `cadence-and-format` lens and `editorial-calendar`'s `publishing-rhythm-check` lens both touch cadence — is a deliberate handoff, not a seam: `channel-plan` *commits* a channel's cadence; `editorial-calendar` *schedules against* the committed cadences and cross-checks them. That is coordination by design, not a boundary failure.

**A2 disposition recommendation: Confirmed** — the walk of all 17 as a solo workshop sequence finds each workshop substantive enough to sustain a session, no gap in the six-category coverage, and the Tactics three-way boundary holding cleanly in the authored content with only coordinated (not overlapping) handoffs. The single live-use watch-item (the content-system quartet, most plausibly `repurposing-engine` + `production-workflow`, may compress under a solo practitioner's real cadence) is exactly the ±5 merge possibility the spec's own prior anticipated and is a first-cycle reality-test, not a restructure to make now — restructuring before the machinery assumes the count would be premature given the boundaries hold. No merge/split/re-home is recommended, so no Section 1 finding arises from this appendix. The human-decision gate ratifies or overrides; on ratification the documentation step records `A2 → Confirmed` in spec.md's AVL (Validated When: Phase 3 review; Validation Method: 17-definition solo-sequence walk + Tactics-boundary test against authored content; Outcome: right-sized, boundaries hold, content-system quartet flagged as the first-cycle merge watch-item).

---

## Recommendation: APPROVE

Phase 3 completes the 17-definition / 17-corpus content surface and every mechanical contract reconciles with zero drift, independently re-run: the five-H2 definition spine across all 17 (Appendix A), the nine Phase-2 files byte-untouched, the three-way registry match with correct 5/4/1/4/1/2 counts and the two repeatable flags, the four-key index schema, the four-H2 detail spine with no frontmatter, the per-framework lens reconciliation (Appendix B), the 14/14 instance-neutrality of the two shared corpora, the portability sweep, and the donor-key anti-grep. The authored content satisfies its contract requirements as written — Requirement 9's consumption contract (Consumes short-label citations with correct hard/soft postures; `measurement-setup` referencing `kpis.yaml` under reference-never-redefine; the capacity cost table referenced not restated in both repeatable files) and Requirement 4's capacity continuity into the Tactics workshops. Source attribution is honest at the highest-risk (content-system) site; the Tactics three-way boundary and terminology discipline hold. The spec's named A2 review trigger is discharged with a **Confirmed** disposition (Appendix C).

The one substantive finding, **M1**, is a pre-existing Phase-1 documentation contradiction in `measurement.md` newly exposed by the correct Phase-3 definitions — not a defect in the Phase-3 deliverable, and correctly deferred as an out-of-scope coordination note that this review now surfaces and routes to a small category-file backport. It does not block Phase 3 and can be fixed in a follow-up before Phase 4 builds the orchestrator. The two Section 3 recommendations (low: formalise a coordination-note carry-forward register; low: confirmation that the two-appendix review pattern was reused) are catalogue refinements addressable later. Prescribed lessons were applied and confirmed by code evidence, and the latest-iteration predecessor read demonstrably prevented a real stale-lens-count drift.

APPROVE, with M1 routed to a follow-up category-file fix and the A2 `Confirmed` disposition put to the human-decision gate for ratification.

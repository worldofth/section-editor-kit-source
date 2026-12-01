# Code Review: discovery-framework-v2 - Phase 3: Author per-category guidance files

## Summary

Phase 3 authored eight new static markdown guidance files arranged as four byte-identical pairs — a portable template half at `.frameworks/discovery/templates/categories/{identity,positioning,audience,messaging}.md` (init will scaffold these into new projects in Phase 5) and a corpus placement at `.context/discovery/categories/{cat}.md` (this project's already-bootstrapped corpus). Each file carries an H1 with the category name, an `## Character` paragraph extracted from the v1 SKILL's Philosophy and Lifecycle Role section, and a `## Default ordering` paragraph extracted from the v1 SKILL's Phase 2 Framework Filter and Ordering rationale, with frameworks named in registry order. The extraction discipline (verbatim with light naturalising edits) held throughout; the byte-identity contract held; registry-order conformance held; the framework registry and the four v1 source SKILLs were untouched. The phase landed clean in a single generator iteration, with no evaluator-to-generator retry loop.

## Changes Overview
| File | Changes | Assessment |
|------|---------|------------|
| .frameworks/discovery/templates/categories/identity.md | +9 | PASS |
| .frameworks/discovery/templates/categories/positioning.md | +9 | PASS |
| .frameworks/discovery/templates/categories/audience.md | +9 | PASS |
| .frameworks/discovery/templates/categories/messaging.md | +9 | PASS |
| .context/discovery/categories/identity.md | +9 | PASS |
| .context/discovery/categories/positioning.md | +9 | PASS |
| .context/discovery/categories/audience.md | +9 | PASS |
| .context/discovery/categories/messaging.md | +9 | PASS |

## Validation Results
| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | markdown-only deliverable |
| Lint | N/A | markdown-only deliverable |
| Tests | N/A | markdown-only deliverable |
| Build | N/A | markdown-only deliverable |

## What's Good

The verbatim-extraction discipline held cleanly across all four categories. Audience's canonical positive case (the v1 line-18 oscillation-between-abstraction-and-specificity paragraph) reached the new file with the full lens-by-lens characterisation and the three-part facilitation discipline intact, including the resisting-the-organisation's-hoped-journey close that is the load-bearing audience-specific facilitation rule. Positioning and messaging carried their v1 category-specific Philosophy paragraphs forward with only the substantive self-reference adjustments needed for standalone-guidance context. Identity's correspondingly thin Character paragraph faithfully reflects v1's lack of category-specific Philosophy substance — no manufactured framing was added to compensate for v1's brevity, which is the correct discipline. The byte-identity pair contract held (all four `diff`s returned zero output). Registry-order conformance held in all four categories; the one substantive deviation (positioning Phase 2 paragraph order jobs-to-be-done-first vs registry order dunford-positioning-first) was correctly resolved by registry order winning, with the rationale rewritten in the same rationale-style prose form. The single-paragraph-per-H2 discipline held; no bullets or numbered lists appear anywhere in the new files; communication-style prose-over-lists adherence is clean. The generator's pre-publish seven-step self-verification pre-empted the evaluator's structural sweeps — every Phase S sub-check passed first-try, and the evaluator returned a single-iteration pass verdict. Scope containment was strict: zero edits to the four v1 source SKILLs, zero edits to the framework registry, zero edits to subject artefacts.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None.

### Medium (M)

None.

### Low (L)

**L1 — Framework identifier `three-word-brief-voice` lost its backtick code-formatting in the messaging file's Character paragraph compared to v1 source.**

Severity: Low. Location: `.frameworks/discovery/templates/categories/messaging.md:5` and `.context/discovery/categories/messaging.md:5`. Evidence: v1's `discovery-messaging/SKILL.md:18` reads "the per-framework facilitator guidance for `three-word-brief-voice` develops it in full" (backticks around the framework id); the new file reads "the per-framework facilitator guidance for three-word-brief-voice develops it in full" (no backticks). Assessment: the new files are stylistically consistent within themselves — no framework identifier carries backticks anywhere in the eight new files (the identity Character paragraph references `ikigai, dharma, golden-circle, archetypes` without backticks; the audience Character paragraph references `ideal-client`, `empathy-map`, `cx-journey` without backticks). The lost backticks therefore reflect a consistent stylistic choice across the eight files rather than an oversight in messaging specifically. Recommendation: no fix required for Phase 3. If a future review prefers framework-identifier consistency with the v1 source, the discipline could be tightened to "preserve backtick code-formatting around framework identifiers where v1 used it" but this is a stylistic preference rather than a substance-preservation concern.

### Process Observations

#### Common Friction Points

The generator's process reflection (`process-reflection-generator.md`) named two specific friction patterns:

1. **Registry-order vs v1-SKILL-order divergence requiring rationale rewrite.** The positioning v1 Phase 2 paragraph placed jobs-to-be-done first (empirical-grounding-then-structuring chain), but the registry lists dunford-positioning first. The extraction-targets.md discipline requires registry order to win, which meant rewriting the rationale to construct a dunford-opens-then-three-word-brief-compresses-then-jtbd-grounds chain. This was the only case where substantive new prose was authored; the other three categories matched registry order exactly. The generator handled this correctly per the discipline but flagged that the discipline could be sharpened by pre-noting the divergence in the static context file.
2. **Identity category-specific substance absent from Philosophy section.** The v1 identity SKILL's Philosophy section carries only generic meta-paragraphs (long-arc accretion, read-widely-write-narrowly); the new identity Character paragraph is correspondingly thin. The generator handled this correctly per the documented discipline ("if the v1 SKILL's Philosophy section has no category-specific substantive paragraph, the Character paragraph is shorter and acknowledges that per-category coaching value sits mostly in the framework choice and the Default ordering rationale"), but the reflection notes this is the kind of judgment call that would benefit from explicit pre-classification in the static context file.

The evaluator's process reflection (`process-reflection-evaluator.md`) reported zero tool friction — all bash commands, all `rg` searches, and all `Read` calls returned correct results on first attempt with no working-directory errors, no pattern-escaping issues, and no path confusion. The cd-prefix discipline held throughout.

#### Effective Patterns

Three patterns deserve explicit naming as load-bearing successes:

1. **The static `generator/extraction-targets.md` briefing pre-empted a discovery round.** The generator reflection's clean-runs list opens with three of four extractions matching registry order exactly with minimal naturalising edits; the file's per-category source-paragraph anchors removed the need for the generator to re-derive them at authoring time.
2. **The seven-step pre-publish self-verification caught the contract before the evaluator could.** All structural sweeps (H1, H2, v1-SKILL-name absence, no bullets/lists) returned clean results on first attempt during the generator's pre-publish run, so the evaluator's identical Phase S sweeps were a confirmation rather than a discovery loop.
3. **Byte-identity by `cp` rather than dual-write.** The generator authored the template-half files first, then `cp`-copied each to the context-half path. This is the load-bearing mechanism for the byte-identity contract — a dual-`Write` approach would invite invisible drift (trailing newline, whitespace).

#### Prompt Improvement Recommendations

Two specific changes to `generator/extraction-targets.md` would reduce friction in future similar tasks (each cites the reflection text supporting it):

1. **Pre-note registry-vs-v1-ordering divergences by category in the briefing.** The generator's first suggestion: "For future per-category extraction tasks where registry order and v1 ordering diverge, the extraction-targets.md briefing could pre-note the specific divergence by category (e.g., 'positioning: registry order is dunford then three-word-brief then jtbd; v1 SKILL Phase 2 places jtbd first — rewrite the rationale to open with dunford'). This would remove the need for the generator to cross-check registry vs SKILL-prose ordering for each category independently and would make the divergence-handling decision explicit rather than requiring inference from the general discipline." Authoring cost is bounded; reduces a per-category cross-check round to a per-category briefing read.

2. **Pre-classify each category's Philosophy section as "category-specific substantive" or "meta-only" up front.** The identity-category thin-paragraph outcome was correct per the discipline but required the generator to inspect the v1 source, judge whether category-specific substance was present, and decide to compose-from-meta-paragraphs rather than manufacture substance. A briefing line like "identity Philosophy: meta-paragraphs only, no category-specific paragraph — Character compresses to the framework-list sentence plus the two meta-discipline sentences" would convert a judgment call into a briefed instruction. Friction reference: the generator's clean-runs list specifically called out positioning/audience/messaging as having "a clear category-specific coaching paragraph" while identity required the meta-paragraph-composition pattern; pre-classification would surface this distinction at briefing-read time.

These are sharpening recommendations, not gap recommendations. The discipline as written produced the correct outcome on a single iteration with no evaluator-loop retry; the recommendations would tighten the discipline for future verbatim-extraction tasks rather than fix a defect in this one.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

Phase 3 has no prescribed lessons for `df2-3-1` — the plan's Phase 3 Lessons subsection reads "None — static markdown data files, no specific risk pattern matches a lesson's 'when it applies' section." The generator confirmed no lesson application was needed; the evaluator confirmed no unprescribed-but-clearly-violated lessons were observed.

The most likely unprescribed-but-could-have-helped lesson candidates were checked and ruled out:

- **`refactors-replace`** (weight 4, process): the lesson would apply if the generator carried v1 SKILL prose with the SKILL-name self-references intact (rather than scrubbing them per the deletion list). The evaluator's Phase S7 sweep confirmed zero hits for any of the four v1 SKILL names across all eight new files. The generator's pre-publish step 5 ran the same sweep and returned zero hits. The lesson would not have helped because no violation occurred — the discipline was followed at authoring time.
- **`three-layered-portability-discipline`** (weight 3, process): the lesson applies when a deliverable must be project-portable. The template-half files at `.frameworks/discovery/templates/categories/` carry the portability contract; the context-half files at `.context/discovery/categories/` do not (they are project-corpus). The evaluator's Phase Po run against the template half returned zero project-identifier hits; the context-half skip rationale documented the byte-identity-collapses-redundancy argument with all five required elements. The lesson's discipline was honoured at the template authoring stage and the evaluator did the second-layer audit; no gap to surface.
- **`out-of-scope-validation`** (weight 5, process): the lesson applies when a task encounters out-of-scope blockers that should fail rather than pass with caveats. Phase 3's scope was strict (eight new files plus task-folder bookkeeping); no out-of-scope discoveries arose; the lesson was not triggered.

### Suggested Actions

**No new lessons recommended.** Two candidate lessons were considered and judged premature:

1. **A `verbatim-extraction-with-naturalising-edits` lesson** — the discipline is well-named in this task's extraction-targets.md and a candidate generalisable pattern. However, a one-shot application is not yet enough signal for codification. If the same verbatim-extraction pattern recurs (e.g., a future spec collapses another set of v1 SKILLs into per-category guidance files, or extracts canonical paragraphs from a documentation source into multiple downstream files), the lesson becomes warranted. For now the discipline is best left as a static-context-file pattern in this spec's task-folder.
2. **A `byte-identical-file-pair-contract` lesson** — the split-Phase-Po treatment (run against the portable seed; skip against the byte-identical corpus copy with documented rationale) is novel for this task and could plausibly generalise to other contexts where a portable template seeds an at-this-project corpus. However, like the extraction discipline, one application is insufficient signal. If a Phase 5 init update generates a similar pair pattern (template at `.frameworks/.../templates/`, corpus copy at `.context/.../`) and the Phase Po treatment recurs, lesson codification becomes warranted.

The Phase 3 outcome supports a "patterns watched but not yet promoted" posture. The Section 3 Pattern Observations subsection records the same observation from the template-catalogue angle.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**Prompt effectiveness.** The generator produced what the task-creation reasoning intended on a single iteration with no evaluator retry loop. The static `generator/extraction-targets.md` file was load-bearing — the generator reflection's clean-runs list cites the briefing's per-category source-paragraph anchors as the reason three of four extractions matched registry order with minimal effort. The seven-step pre-publish self-verification pattern documented in the briefing was load-bearing for the evaluator's first-iteration pass — every Phase S sub-check found a clean result because the generator had already run the equivalent check before publishing.

**Prompt issues.** Two prompt-design choices were judgment-bound and produced correct outcomes here, but the generator reflection flagged both as candidates for tightening: the registry-vs-v1-order divergence handling (currently a general "registry wins" rule, could be pre-noted per category) and the "v1 Philosophy section is meta-only" recognition (currently a generator judgment call, could be pre-classified per category in the briefing). Neither caused a defect in df2-3-1; both would reduce friction in future similar tasks.

**Template catalogue usage.** `generator/general.md` was the right generator template for this static-markdown data-file deliverable — the alternative templates (`skill-implementation.md` for SKILL authoring, `refactor.md` for old-approach removal, `react-component.md` for UI) do not fit. `general.md`'s TypeScript-flavour guidance was stripped and the task-creation handoff substituted the file-pair byte-identity contract, the verbatim-extraction discipline, and the registry-order conformance rule. The `prompt-markdown-only.md` evaluator variant was correct (validations array is empty; deliverable is markdown). The split Phase Po treatment (run against template half; skip with documented rationale against context half due to byte-identity) was novel for this task — Phase Po skips are generally rare, and the byte-identity-collapses-to-redundancy rationale is a precise and well-formed argument.

**Validations accuracy.** The `validations: []` array was correct. The evaluator's Phase S sub-checks (file presence, byte-identity diff, H1/H2 spine, no SKILL-name leak, no bullets/lists, scope containment, predecessor-artefact existence) caught every structural concern; no `type-check`, `lint`, `test`, or `build` command in `.context/praxis/config/commands.json` applies to markdown data files. The Phase P parity audit and Phase Q faithfulness audit covered the qualitative concerns that automated tooling cannot. The empty validations array honoured the project convention in `tasks/index.yaml` `meta.rules`.

### Manifest Summary
| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| df2-3-1 | templates/base/standard-pipeline.yaml | 8 customisations | Generator adapts `general.md` for static-markdown verbatim-extraction; static context file `extraction-targets.md` carries per-category source anchors plus the seven-step pre-publish discipline; evaluator uses `prompt-markdown-only.md` with df2-3-1-specific Phase S sub-checks (S1–S10) and a Phase P parity audit; Phase Po split into template-half run + context-half skip with documented byte-identity-redundancy rationale; Phase Q tuned to static-data faithfulness dimensions; no prescribed lessons; documentation uses `standard.md` |

### Pattern Observations

This is a single-task phase — pattern analysis across tasks is limited. Three single-task signals deserve naming:

1. **A `generator/static-data-extraction.md` variant may be emerging as a recurring need.** The `general.md` template adapted cleanly here, but the adaptation required eight customisation lines in the manifest. If a future task in this codebase produces a similar shape — markdown data files extracted verbatim from a source corpus with naturalising edits and a byte-identity-pair contract — the customisation cost is high enough that a dedicated variant could be warranted. The trigger for codification would be a second similar task; for now this is a "pattern watched, not yet promoted" observation.

2. **The split-Phase-Po treatment (run against portable seed; skip with documented rationale against byte-identical corpus copy) is a coherent extension to the markdown-only evaluator variant.** The skip rationale's five-element shape (deliverable role; project-bound framing; standard-grep prediction; redundancy avoidance argument; three-layered-portability-discipline exemption claim) is well-formed and reusable. If a Phase 5 init update generates a similar byte-identity pair (template at `.frameworks/.../templates/` plus init-scaffolded corpus copy), the same Phase Po treatment would apply. An evaluator-template extension that documents the pattern explicitly could be considered if the pattern recurs.

3. **The "no lessons prescribed" decision matched the task's risk profile.** Static-data file authoring with a verbatim-extraction discipline does not match any current lesson's "when it applies" trigger. The plan's explicit "None" annotation for Phase 3 was correct, and no unprescribed-but-clearly-violated lessons were observed at execution time. This validates the plan-author's lesson-prescription decision.

### Specific Recommendations

**No mandatory template-catalogue changes recommended.** Two optional considerations:

1. **`templates/generator/extraction-targets.md`-style static context briefing pattern** could be codified as a generalisable static-context-file pattern if a second extraction task lands. Pattern shape: per-category source anchors with file paths and canonical headings, plus a discipline section (verbatim vs naturalising edits, ordering rules), plus a numbered pre-publish self-verification sequence that mirrors the evaluator's structural sweeps. Evidence: df2-3-1's extraction-targets.md was load-bearing for the single-iteration pass per the generator reflection; the seven-step pre-publish discipline pre-empted the evaluator's Phase S retry loop entirely. Rationale: extracting documentation substance from a primary corpus into downstream guidance files is a recurring shape across praxis specs.

2. **`templates/evaluator/prompt-markdown-only.md`'s Phase Po section** could document the split-Phase-Po treatment pattern explicitly. Pattern shape: when the deliverable is a byte-identical pair (template half plus byte-identical corpus half), the portability grep runs against the portable seed and is skipped with documented rationale against the corpus copy, citing the byte-identity contract as the redundancy-avoidance argument. Evidence: the df2-3-1 evaluator's context-half skip rationale enumerated all five required elements and the evaluator-result handoff records the pattern. Rationale: byte-identical-pair contracts are likely to recur in future praxis specs where a portable template seeds an at-this-project corpus.

Both recommendations are "consider if a second instance appears" rather than "promote now." A single instance is insufficient signal for template codification.

---

## Phase 3-Specific Analyses

### Appendix A — Eight-File Presence and Byte-Identity Audit

All eight files present at the exact prescribed paths:

```
.frameworks/discovery/templates/categories/identity.md
.frameworks/discovery/templates/categories/positioning.md
.frameworks/discovery/templates/categories/audience.md
.frameworks/discovery/templates/categories/messaging.md
.context/discovery/categories/identity.md
.context/discovery/categories/positioning.md
.context/discovery/categories/audience.md
.context/discovery/categories/messaging.md
```

`ls` returned all eight paths without error.

Each pair `diff`:

- `diff .frameworks/discovery/templates/categories/identity.md .context/discovery/categories/identity.md` — zero output (byte-identical)
- `diff .frameworks/discovery/templates/categories/positioning.md .context/discovery/categories/positioning.md` — zero output (byte-identical)
- `diff .frameworks/discovery/templates/categories/audience.md .context/discovery/categories/audience.md` — zero output (byte-identical)
- `diff .frameworks/discovery/templates/categories/messaging.md .context/discovery/categories/messaging.md` — zero output (byte-identical)

Verified against git object hashes from `git diff`: each pair shares the same blob hash (`72873806` for identity; `c3c49ce2` for positioning; `213a1c54` for audience; `c0dc94f4` for messaging), which is the byte-identity contract's strongest possible structural witness.

Result: pass. The Phase 5 init scaffold's template-half copy will propagate the same byte content as this project's corpus carries today; no drift seed risk.

### Appendix B — H1/H2 Spine and Anti-Pattern Sweep

Reviewer-independent re-runs of the evaluator's structural sweeps:

**H1 spine** — each `rg -n '^# {Category}$'` returned two hits per pair (one per file), eight hits total. The H1 contents match the prescribed capitalisation (`# Identity`, `# Positioning`, `# Audience`, `# Messaging`).

**H2 spine** — `rg -n '^## Character$'` against both directories returned eight hits total (four per directory). `rg -n '^## Default ordering$'` returned eight hits total. The spellings match exactly — no `## character`, no `## Default Ordering`, no `## Default-Ordering`.

**Total H2 count** — `rg -n '^## '` returned exactly sixteen hits across both directories (two per file × eight files). No additional H2 sections beyond the two prescribed.

**SKILL-name anti-pattern sweep** — `rg -F 'discovery-identity'`, `rg -F 'discovery-positioning'`, `rg -F 'discovery-audience'`, `rg -F 'discovery-messaging'` each returned zero hits across both directories. The eight new files do not re-seed the surface the spec is removing in Phase 5.

**Bullet/numbered-list anti-pattern sweep** — `rg -n '^[*-] '` and `rg -n '^[0-9]+\. '` each returned zero hits. The single-prose-paragraph-per-H2 discipline held; the communication-style prose-over-lists convention is honoured throughout.

Result: pass. All expected hit counts matched; all anti-pattern sweeps returned zero.

### Appendix C — Verbatim-Extraction Parity Audit

**Identity Character paragraph.** The v1 identity SKILL's Philosophy and Lifecycle Role section (`.frameworks/discovery/routes/discovery-identity/SKILL.md:14, 16`) carries only generic meta-paragraphs (long-arc accretion; the skill-reads-widely-writes-narrowly discipline). The new file's `## Character` paragraph composes from the long-arc-accretion opening, the framework-list sentence, and the reads-widely-writes-narrowly discipline, with naturalising edits applied: "this route" → "this category"; "The skill facilitates" → "Sessions in this category facilitate"; "The skill reads" → "The category reads"; dropped "and skip-log entries on the framework registry" (skip-log is removed in v2); dropped "You are a single-voice facilitator dialoguing directly with the user in the main conversation thread, not a dispatcher orchestrating sub-agents" (SKILL self-instruction that does not apply to a standalone-guidance file); dropped "Question weights, framework definitions, and the question corpus itself are read-only from the session's perspective; those are the retrospective and review-questions routes' concerns, not this route's" (another SKILL self-scoping clause). The substance preserved is exactly what v1 carried; no manufactured framing; the relative brevity of the identity Character paragraph reflects v1's lack of category-specific Philosophy substance. Faithful preservation; not a finding.

**Positioning Character paragraph.** The v1 positioning SKILL's Philosophy section (`discovery-positioning/SKILL.md:18`) carries the category-specific paragraph "Positioning conversations tend to converge toward a single articulation rather than holding tensions open the way identity sessions do…". The new file's `## Character` paragraph lifts this paragraph verbatim with no edits required — the original v1 paragraph is already in third-person framing and uses no SKILL self-references. The full decisional-vs-contemplative closing texture is preserved. Faithful preservation.

**Audience Character paragraph (canonical positive case).** The v1 audience SKILL's Philosophy section (`discovery-audience/SKILL.md:18`) carries the category-specific paragraph "Audience conversations tend to oscillate between abstraction and specificity more than other categories…". The new file's `## Character` paragraph lifts this paragraph verbatim. The three-lens characterisation (ideal-client toward abstraction; empathy-map toward interiority; cx-journey toward sequence) is preserved exactly. The three-part facilitation discipline at the close (grounding generic ideal-client claims; keeping empathy-map quadrant-work anchored; resisting the cx-journey tendency to describe the journey-the-organisation-hopes) is preserved exactly. The canonical positive case passes — the substance v1 carries at line 18 reaches the new file unaltered.

**Messaging Character paragraph.** The v1 messaging SKILL's Philosophy section (`discovery-messaging/SKILL.md:18`) carries the category-specific paragraph "Messaging conversations tend to converge across two registers simultaneously — the structural register (narrative, fit model) and the textural register (voice, tone)…". The new file's `## Character` paragraph lifts this paragraph with one minor edit: the v1 source uses backticks around `three-word-brief-voice`; the new file uses the framework identifier without backticks. This is consistent with the unmarked-framework-identifier style used throughout the eight new files. The substance (the IS-vs-SOUNDS split between positioning category and messaging category; the per-framework-facilitator-guidance reference) is preserved exactly. Faithful preservation; the backtick loss is documented as L1.

**Default ordering paragraphs.** All four files draw their Default ordering paragraphs from the corresponding v1 SKILL's Phase 2 Framework Filter and Ordering rationale. Identity (`ikigai then dharma then golden-circle then archetypes`), audience (`ideal-client then empathy-map then cx-journey`), and messaging (`storybrand then value-proposition then three-word-brief-voice`) match registry order exactly and lift their v1 Phase 2 paragraphs faithfully. Positioning required the one substantive edit explicitly permitted by the discipline: the v1 Phase 2 paragraph placed jobs-to-be-done first, but the framework registry (`.context/discovery/frameworks/index.yaml` rows 5–7) lists dunford-positioning, three-word-brief, jobs-to-be-done in that order. The new positioning Default ordering paragraph follows registry order (dunford-positioning opens, three-word-brief compresses, jobs-to-be-done closes) with the rationale rewritten in the same rationale-style prose form. This is the one class of substantive edit explicitly permitted by the registry-order-wins discipline.

**Naturalising-edit appropriateness.** Every naturalising edit observed was a self-reference adjustment (replacing "this route", "the skill", "this skill" with "the category" or "Sessions in this category"), a v2-removed-concept drop (skip-log; question-ledger), or a SKILL self-instruction drop (the "You are a single-voice facilitator…" sentence). No edits substantively rewrote v1 prose for clarity or flow; no edits manufactured framing v1 did not carry. The "preserve substance, edit phrasing only" discipline held.

Result: pass. All four files preserve v1 substance faithfully; the one substantive edit (positioning Default ordering rewrite for registry order) is explicitly permitted by the discipline.

### Appendix D — A5 Assumption-Validation-Log Supporting Evidence

The spec's Assumption Validation Log row A5 reads:

> | A5 | The per-category guidance file's Character + Default ordering paragraphs preserve enough coaching value to replace the per-category SKILL content | Assumed (medium confidence) | Pending | Phase 6 | Read the four authored guidance files; user-reviewed against memory of the deleted category SKILLs' content | - |

(Source: `.context/praxis/specs/discovery-framework-v2/spec.md:55`)

The row's `Validated When` field names Phase 6; the `Validation Method` field names "user-reviewed against memory of the deleted category SKILLs' content". The validation window is Phase 6, not Phase 3.

The documentation step's handoff (`tasks/df2-3-1/handoffs/documentation-result-1.md`) explicitly applied the discipline: A5 remains Pending; the structural prerequisite (the new files carry v1's substance) is recorded in the Assumption Log audit notes; no edit was applied to spec.md. The handoff text reads: "the new files carry v1's substance as a necessary prerequisite for A5… A5's structural prerequisite is met (the new files carry v1's substance), but the row remains Pending until Phase 6's user review confirms the coaching-value preservation."

Verified against the spec on disk: A5's `Current Status` field still reads `Pending`; no silent advancement to `Confirmed`. The documentation step's discipline was honoured.

This phase's structural evidence (the eight new files preserve v1 substance per the verbatim-extraction discipline; the byte-identity contract holds; the registry-order conformance holds; the Phase P parity audit passed) is a necessary precondition for A5 but is not the validation. The validation requires Phase 6's user review against memory of the deleted category SKILLs' content; the spec deletes those SKILLs in Phase 5 (df2-5-2), so the user-reviewed validation can only happen at or after Phase 5 close.

Result: A5 remains correctly Pending. Phase 3's structural evidence cited under the documentation handoff's Assumption Log audit notes is the correct disposition.

---

## Recommendation: APPROVE

Phase 3's deliverable is structurally sound. All eight files are present at the exact prescribed paths; each pair is byte-identical (verified via reviewer-independent `diff` and git blob-hash inspection); the H1/H2 spine is intact at exact spellings with exactly sixteen H2 hits and no additional H2 sections; no v1 SKILL names appear inside the new files; no bullets or numbered lists appear anywhere; the framework registry and the four v1 source SKILLs were not touched. The verbatim-extraction discipline produced faithful preservation across all four categories — including the audience canonical positive case, the identity correspondingly-thin paragraph that reflects v1's lack of category-specific Philosophy substance, and the positioning registry-order rewrite that is the one class of substantive edit explicitly permitted by the discipline. The byte-identity pair contract holds, so Phase 5's init scaffold will propagate the same byte content into new projects that this project's corpus carries today; no drift seed risk. A5 remains correctly Pending with the structural prerequisite recorded in the documentation handoff; Phase 6 user review is the validation window.

The single Low finding (L1: backtick loss on `three-word-brief-voice` in the messaging Character paragraph) reflects a consistent stylistic choice across all eight new files rather than a defect specific to messaging; no fix required for Phase 3, and the discipline could be tightened in a future review if framework-identifier backtick preservation becomes a project norm.

Section 2 recommends no new lessons — the verbatim-extraction-with-naturalising-edits pattern and the byte-identical-file-pair-contract pattern are candidate generalisable patterns watched for recurrence but not yet codified. Section 3 recommends no mandatory template-catalogue changes — two optional considerations (a `static-data-extraction.md` generator variant; explicit Phase Po split-treatment documentation in `prompt-markdown-only.md`) are deferred to "if a second instance appears."

The next phase (Phase 4: Sweep-delete dangling concepts) is unblocked and ready to dispatch.

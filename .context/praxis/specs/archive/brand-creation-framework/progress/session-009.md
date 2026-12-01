## Session 009 - 2026-06-05T14:30:00Z

### Task: bcf-3-2 - Author 9 Visual question corpora (index.yaml + per-question detail files)
**Status**: passed
**Complexity**: 4hr

### What was done

Nine Visual question corpora were authored under `.frameworks/brand/templates/questions/{framework-id}/`, expanding the question-corpus archive from the Verbal 9 (Phase 2 close) to Visual 9 (Phase 3 close). A total of 49 questions were authored across nine frameworks, structured as one `index.yaml` plus N per-question detail markdown files per corpus.

The deliverables are distributed as:

- **semiotic-positioning**: 6 questions, coverage_lenses anchored at five Greimas/Semprini square lenses (a-corner, not-a-corner, b-corner, not-b-corner, square-articulation)
- **aaker-visual-bridge**: 6 questions, coverage_lenses anchored at four Aaker-dimension-to-visual translation lenses (dimension-to-colour, dimension-to-shape, dimension-to-type, dimension-to-density)
- **visual-spectra**: 6 questions, coverage_lenses anchored at three axis-position lenses (axis-positions, directional-space, tension-notes)
- **reference-gathering**: 3 questions, coverage_lenses anchored at three reference-lens categories (aspirational-references, adjacent-references, anti-references)
- **pattern-surfacing**: 6 questions, coverage_lenses anchored at five pattern-discovery lenses (recurring-qualities, connotative-patterns, tensions-and-contradictions, surprising-connections, myth-layer-reading)
- **distilled-principles**: 6 questions, coverage_lenses anchored at three principle-structuring lenses (principle-set, logic-vs-treatment-tags, cross-framework-provenance)
- **fixed-vs-variable-decomposition**: 5 questions, coverage_lenses anchored at three decomposition lenses (invariant-principles, parameterised-principles, ai-applicability-map)
- **sensorial-coherence**: 5 questions, coverage_lenses anchored at three cross-modal coherence lenses (visual-to-motion-check, motion-register, coherence-gaps)
- **inclusive-inputs**: 6 questions, coverage_lenses anchored at three inclusive-design constraint lenses (exclusion-mapping, idt-constraints, solve-for-one-extensions)

All nine corpora mirror the schema of the bcf-3-1 Visual framework definitions' Coverage maps byte-for-byte, realising the cross-source-schema-parity discipline at weight 5.

Foundational weight-3 questions were placed at the depth-anchors of two frameworks: `four-corner-square-articulation` in semiotic-positioning (prompting the full four-corner square articulation with named axis labels) and `junior-designer-testability` in distilled-principles (testing each candidate principle against the Vignelli is-this-testable-rule discipline). All other 47 questions start at weight 2, allowing for differential depth-signalling during facilitation.

The reference-gathering corpus carries the intentionally smaller scope (3 questions vs 5-8 for other frameworks), concentrating the session-artefact volume in the reference inventory itself (aspirational + adjacent + anti-references, totalling a minimum 18 references per workshop). The three questions focus on categorisation discipline, COLLINS non-design adjacency requirement, and per-category reasoning. The smaller corpus scope was deliberate and realised against a 3-4 target range specified in the task prompt.

Sensorial-coherence maintains the v1 digital-only scope (visual and motion only), with zero sonic content. The five questions are scoped to cross-modal coherence signals within the visual-to-motion check, motion character derivation from spectra, restraint-expressiveness in motion, and coherence-gap identification.

Inclusive-inputs frames all six questions as visual-direction constraints operating at the brand-direction stage, not as accessibility QA checks. The three IDT principles (Recognise Exclusion, Learn from Diversity, Solve for One Extend to Many) are woven through the corpus as framing constraints that shape visual decisions before design implementation and before WCAG audit stages.

### Decisions Made

**Cross-source-schema-parity as load-bearing discipline** — the generator established a three-layer defence: prompt-directive layer (explicit naming in structural contract), static-context briefing layer (paired-grep self-check patterns), and evaluator confirmatory layer (paired grep for all coverage_lenses ↔ framework Coverage map pairs). This matters because Visual frameworks have more complex Coverage maps (3-5 lenses per framework) than Verbal frameworks (typical 2-4 lenses), and bit-for-bit parity enables the per-framework runner to trust the lens enumeration during facilitation without re-reading framework definitions. The approach was motivated by bcf-2-2's successful cross-source-schema-parity application at weight 5, replicated in bcf-3-2 with the same layered structure.

**Foundational weight-3 placement as depth-anchor signal** — the two weight-3 questions were positioned at the semiotic-positioning and distilled-principles frameworks because these two carry conceptual depth that cannot be bypassed. The four-corner square articulation is non-negotiable for Greimas-square rigour; without all four corners (A / not-A / B / not-B) articulated with labelled axes, the square collapses to a single-axis positioning exercise. The testability question is non-negotiable for distilled-principles because principles that cannot be tested by a junior designer become unenforceable in practice. This matters because weight-3 placement signals to the facilitation engine and to the question-corpus maintenance discipline that these questions are worth cycling back to if coverage is incomplete.

**Reference-gathering smaller scope as session-artefact volume container** — the 3-question structure was chosen to avoid inflating the corpus question count when the real session-artefact volume lives in the reference inventory itself (minimum 18 references: 8 aspirational + 5 adjacent + 5 anti-references per the framework definition). Carrying 5-8 questions (matching the standard frameworks) would distort the facilitation rhythm by asking questions at a rate that doesn't match the reference-inventory workload. The choice mirrors bcf-2-1's smaller-scope decisions (aaker-dimensions, ai-voice) and validates the pattern that frameworks with high-volume reference artefacts carry intentionally smaller question counts to keep facilitation pacing coherent.

### Validations

- **Structural verification (evaluator Phase S)**: All nine directories present, all nine index.yaml files present, all nine carry the canonical key set (total_questions, weight_scale, framework_id, framework_category: visual, coverage_lenses, questions). All framework_id values match their parent directories. All total_questions integers match the `^  - id:` count. Zero hits on anti-pattern greps (no framework_category: verbal slips in Visual corpora). **PASS.**
- **Cross-source coverage_lenses parity (evaluator Phase S, item S6)**: All nine `coverage_lenses[]` arrays paired-verified against their corresponding Visual framework definition's Coverage map. Byte-for-byte parity confirmed across all nine frameworks with zero divergence. **PASS.**
- **Per-question detail-file presence and H2 spine (evaluator Phase S, items S8–S10)**: All 49 `questions[].file` values verified against disk. All filenames match byte-for-byte. All 49 detail files carry the canonical H2 spine (## Purpose, ## Expectation, ## Deployment hints, ## History). All 49 History blocks carry created, source, and weight-history entries. **PASS.**
- **Pattern-parity (evaluator Phase P)**: Index.yaml key-order parity verified against discovery ikigai and Verbal precedent (aaker-dimensions). Per-question detail-file H2 spine parity confirmed. Prose-over-lists style confirmed in Purpose, Expectation, and Deployment hints sections. Depth-surface anchoring confirmed: all sampled H1s anchor in specific phenomena, named constraints, or concrete artefacts (no surface-level "what's your visual identity?" patterns). **PASS.**
- **Qualitative review (evaluator Phase Q)**: All nine index.yaml files read end-to-end. Representative sample of 18 detail files (two per corpus) read and verified for H1-as-question, Purpose-Expectation-History structure, and depth-surface anchoring. Semiotic-positioning four-corner question explicitly prompts all four corners plus axis labelling (weight 3, confirmed). Distilled-principles testability question names the Vignelli is-this-testable-rule discipline explicitly (weight 3, confirmed). Reference-gathering corpus anchors in three lenses (one per lens). Sensorial-coherence digital-only scope confirmed (zero sonic hits). Inclusive-inputs as-constraint framing confirmed (all six questions frame IDT constraints as brand-direction inputs, not QA checks). **PASS.**
- **Scope containment (evaluator Phase S, item S15)**: `git status` shows only untracked files under the nine new Visual corpus directories and task-folder bookkeeping files. No modifications to existing files in `.frameworks/brand/templates/frameworks/`, existing Verbal corpus directories, or any source code files. **PASS.**

### Issues encountered and fixed

None. The tight specification of the cross-source-schema-parity lesson (weight 5) enabled the generator to author the nine corpora with byte-for-byte parity against their framework definitions on the first pass. The evaluator's Phase S and Phase P verification passes confirmed zero divergence and zero structural deviations.

### Learnings

**Cross-source-schema-parity as friction-eliminating discipline** — The three-layer defence (prompt directive + static-context briefing + evaluator confirmatory) completely eliminated the friction of manual lens-enumeration mapping. By establishing the schema contract in the prompt, citing it in the briefing, and verifying it in the evaluator's confirmatory grep, the generator had no opportunity for drift. This pattern appears to be worth standardizing for all multi-corpus authoring tasks where one artefact's enumeration must track another artefact's enumeration.

**Smaller-scope frameworks as pattern-validated design** — The reference-gathering corpus at 3 questions vs 5-8 for other frameworks, combined with earlier bcf-2-1 patterns (aaker-dimensions at 3, ai-voice at 4 in the Verbal set), signals that frameworks carrying high-volume reference inventories benefit from intentionally constrained question counts. The constraint keeps facilitation pacing stable while the reference work itself provides the session-artefact volume.

**Foundational weight-3 placement as non-negotiable anchors** — The two weight-3 questions in semiotic-positioning and distilled-principles identify conceptual depth that cannot be bypassed. Semiotic rigour requires all four corners articulated; principle-testability requires the ability to teach a junior. These decisions will inform future framework authoring in Phase 4 (System frameworks) and Phase 5 (workshop machinery design).

### Lessons Applied

**`cross-source-schema-parity`** (weight 5) — The lesson was realised through the three prescribed layers as documented by the generator:

1. **Prompt directive layer**: The prompt's opening paragraph and Step 4's structural contract named the `coverage_lenses[]` array rule ("mirrors the framework definition's Coverage map lens ids byte-for-byte"). The verification procedure (Step 7, item 5) reinforced the rule and specified the paired-grep self-check pattern.

2. **Static-context briefing layer**: The generator's context-references document carried the cross-source-schema-parity briefing block with the canonical schema, the key enumeration table, pin sentences, and the paired-grep self-check pattern. The live-files-win override clause was consulted; no divergence between the briefing's Anchor Facts and the live framework definitions was observed.

3. **Evaluator confirmatory grep layer**: The evaluator's Phase S check (item S6) ran paired greps for each `{coverage_lenses entry}` ↔ `{framework Coverage map lens id}` pair across all nine frameworks. Zero divergence confirmed.

Byte-for-byte verification evidence is documented in full in the generator and evaluator results. This is the third application of the cross-source-schema-parity lesson (weight 5) after bcf-1-3 (init route Coverage map schema) and bcf-2-2 (Verbal question corpora).

### Next action

Phase 3 implementation tasks are now complete (bcf-3-1 Visual framework definitions + bcf-3-2 Visual question corpora). The next eligible task is bcf-3-review, the Phase 3 review gate. At Phase 3 close (after bcf-3-review passes), Phase 4 becomes unblocked and bcf-4-1 (Author 6 System framework definition files) becomes the next pending task.

# Task Creation Result — bcf-5-3

## Task overview

`bcf-5-3` ("Author category-retrospective SKILL") authors `.frameworks/brand/routes/category-retrospective/SKILL.md` — the dialogic retrospective that aggregates across a brand category's session artefacts, proposes corpus mutations under human approval, and writes the category synthesis. It is Phase 5's third task, following bcf-5-1 (orchestrator) and bcf-5-2 (per-framework runner).

The retrospective mirrors discovery's `category-retrospective` SKILL.md (canonical reference, 276 lines) with brand-specific extensions on three surfaces:

1. **Signal Aggregation extended (Element 1)** — reads `logic-treatment-tags` and `provenance-citations` from session artefacts as additional brand-specific signal beyond discovery's base aggregation. Two new in-memory structures: Logic-Treatment tag inventory (per-artefact-name `tag-distribution` over `logic|treatment` + rationale snippets — inconsistencies surface as tension candidates) and provenance-citation coverage (per foundation H2 section `times-cited` + `citing-frameworks` — heavy/zero coverage signals patterns).
2. **Category Synthesis Format extended (Element 3)** — five H2 sections mirroring bcf-1-3 File 3 (Tensions held / Cross-framework patterns / Weight-promotion candidates / Emerging questions / Session citations) vs discovery's three. The two new sections capture explicit corpus-mutation candidates that propagate into Phase 2's dialogic review.
3. **Per-Category Facilitator Notes** — three paragraphs for `verbal` / `visual` / `system` instead of discovery's four for identity/positioning/audience/messaging.

The Phase 2 → Phase 3 human-approval gate remains load-bearing — autonomous mutation of the shared corpus based on one subject's sessions would overfit; the gate forces user evaluation of whether the signal is broad enough to act on corpus-wide.

## Template catalogue patterns referenced

The generator step adapts `templates/generator/session-skill.md` — the canonical session-skill template. The retrospective is a phase-gated workshop SKILL with accumulated-state load and Four-Element Contract.

The evaluator step adapts `templates/evaluator/prompt-markdown-only.md` with eight Phase S structural sub-checks specific to this task. **Load-bearing**: S6 cross-source schema parity audit across three parity surfaces — Element 1 ↔ bcf-1-3 File 2 + bcf-5-2 Element 3 (six session-appendix keys); Element 3 ↔ bcf-1-3 File 3 (five synthesis sections); Element 2 ↔ bcf-1-3 File 5/6/7 (mutation schemas). S8 three-category-paragraph confirmation (verbal/visual/system, not discovery's four).

The documentation step adapts `templates/documentation/standard.md`. The deliverable is well-specified.

New static-context file `generator/canonical-sources.md` introduced for this task — the cross-source-schema-parity-briefing pattern adapted to multi-source bi-directional pinning. Carries verbatim quotes of five canonical sources (Source 1: bcf-1-3 File 2 / bcf-5-2 Element 3 session schema; Source 2: bcf-1-3 File 3 synthesis schema; Source 3-5: bcf-1-3 File 5/6/7 mutation schemas).

## Validations rationale

`validations: []`. Deliverable is one SKILL.md file; no executable code. Phase S cross-source schema parity audits + Phase P pattern-parity grep against discovery + Phase Q qualitative review are the verification surface.

## Prompt design choices

The generator prompt is optimised for:

1. **Verbatim mirroring of discovery's retrospective shape** as the structural baseline (three phases + four-element contract + per-category notes), with brand-extensions named explicitly.
2. **Bi-directional canonical-source pinning (cross-source schema parity, sixth brand-spec application)** — Element 1 reads from bcf-5-2 Element 3 + bcf-1-3 File 2; Element 3 mirrors bcf-1-3 File 3; Element 2 mutates per bcf-1-3 File 5/6/7. The three-layer defence is operational across three parity surfaces simultaneously.
3. **Brand-specific signal structures** (Element 1's Logic-Treatment tag inventory + provenance-citation coverage) named with field-level shapes; aggregation framing (count-per-artefact / count-per-foundation-section) explicit; surfacing-in-Phase-2 explicit.
4. **Five-section synthesis spine** (Element 3) verbatim-mirrored from bcf-1-3 File 3, with the brand-specific framing variance from discovery's three-section synthesis noted (the two new sections — Weight-promotion candidates + Emerging questions — capture explicit corpus-mutation candidates).
5. **Per-mutation history-entry shapes** (Element 2) verbatim from discovery's runner with brand-specific provenance-marker variance (retrospective-session attribution instead of discovery's framework-session attribution).
6. **Phase 2 → Phase 3 gate as load-bearing** — explicit in Element 2 prose; the canonical phase-gate sentence verbatim.
7. **Single-commit-covering-all-writes discipline** (Element 4) — the writes are logically inseparable (mutations + synthesis come from the same dialogue, the synthesis cites the mutations).
8. **Three-category Per-Category Facilitator Notes** with brand-specific characteristics per paragraph (Verbal's Logic-Treatment legibility; Visual's mostly-treatment principles; System's provenance-coverage thinness).

## Concerns and risks

**Risk 1 (load-bearing)**: cross-source schema parity drift on any of the three surfaces. Element 1 enumerates the wrong session-appendix keys (e.g., discovery's four keys instead of brand's six); Element 3 enumerates discovery's three synthesis sections instead of brand's five; Element 2 mutation history-entry shapes drift from canonical. **Mitigation**: canonical-sources.md carries five verbatim quotes; prompt Step 5 names the bi-directional pinning explicitly; evaluator Phase S6 runs three parity audits.

**Risk 2**: synthesis section drift — Element 3 omits Weight-promotion candidates and Emerging questions (collapsing back to discovery's three-section shape). **Mitigation**: prompt Step 4 enumerates the five sections; canonical-sources.md Source 2 carries File 3's verbatim five-section structure; evaluator Phase S6-B runs paired-grep audit naming all five sections.

**Risk 3**: Per-Category Facilitator Notes accidentally uses discovery's four-category names (identity/positioning/audience/messaging) instead of brand's three (verbal/visual/system). **Mitigation**: prompt Step 4 enumerates the three brand categories; evaluator Phase S8 confirms the three-paragraph shape; the discovery-naming-slip is a Critical finding.

**Risk 4**: Phase 2 → Phase 3 gate collapsed into autonomous transition. **Mitigation**: prompt Phase 2 sub-section names the gate as load-bearing; evaluator Phase S4 confirms verbatim phase-gate sentence; Q2 audits gate discipline.

**Risk 5**: Element 1's brand-specific signal structures (Logic-Treatment tag inventory + provenance-citation coverage) authored as one-liners without field-level shapes. **Mitigation**: prompt Element 1 sub-section enumerates field-level shapes; evaluator Phase Q3 audits structure documentation.

**Risk 6**: Element 4 proposes multi-commit shape or `git add .`. **Mitigation**: prompt Element 4 explicitly names single-commit + per-file staging; evaluator Phase Q5 audits.

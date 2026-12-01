# Review Fix: Phase 5

## Decision Outcomes

- **Decision 1 (Code findings)**: REQUEST_CHANGES — L1 fixed; M1 deferred per human-decision (inherited from discovery canonical, not a brand-spec defect).
- **Decision 2 (Lesson recommendations)**: APPROVE — sharpened `cross-source-schema-parity.md` with the brand-spec six-axis pattern + multi-source bi-directional pinning operational refinement.
- **Decision 3 (Template catalogue)**: APPROVE — applied 4 actionable recommendations (recommendations 1–4); recommendation 5 is explicitly no-op ("no new templates needed").

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| L1: Context Loading step-order vs Pre-init Refusal precedence inconsistency (bcf-5-1) | Low | Fixed | Reordered Context Loading steps 2 and 3 in `.frameworks/brand/routes/brand/SKILL.md` so step 2 probes the discovery foundation (→ Branch 1) and step 3 probes the brand tree (→ Branch 2), matching the Pre-init Refusal section's stated Branch 1 > Branch 2 precedence. The fix is a structural reorder, not a workaround; the obsolete inverse ordering is gone. The Pre-init Refusal section's Branch 1 precedence sentence at line 49 already named the authoritative rule — the load sequence now visibly matches it. |
| M1: Provenance marker casing inconsistency across seven mutation history-entry shapes (bcf-5-4) | Medium | DEFERRED | Per human-decision: inherited verbatim from the discovery canonical review-questions SKILL and the bcf-5-4 canonical-sources.md briefing; not a brand-spec generator defect. Normalising would require touching the discovery canonical simultaneously (cross-spec symmetry preservation). Out of scope this iteration; re-surface at a future Phase 6 or Phase 7 cleanup pass. |

## Cross-task scope-back-to-Phase-1 routing

None. The L1 fix touches only bcf-5-1's deliverable (`.frameworks/brand/routes/brand/SKILL.md`); no canonical-source edits in bcf-1-3's init SKILL or any other Phase 1 / Phase 2 / Phase 3 / Phase 4 deliverable.

## Lesson Changes Applied

Per Decision 2, sharpened `.context/praxis/lessons/cross-source-schema-parity.md` (detail file). Inserted a new block after the existing "Brand-spec four-axis pattern demonstration" section codifying:

1. **Brand-spec six-axis pattern extension** — narrative annotations naming bcf-5-2 (session-artefact runtime parity at Phase 5 cornerstone, Element 3 ↔ bcf-1-3 File 2 byte-for-byte on six YAML appendix keys) and bcf-5-3 (category-synthesis target parity, Element 3 ↔ bcf-1-3 File 3 byte-for-byte on five synthesis H2 sections with the `## Cross-framework patterns` vs discovery's `## Cross-session patterns` drift correctly resolved) as the fifth and sixth axes. bcf-5-4 noted as implicit seventh application (mutation schemas ↔ bcf-1-3 File 5/6/7 + provenance marker substring) demonstrating that once the discipline reaches weight 5 with six-or-more brand-spec applications, generators apply it as default practice. Included a six-axis summary table (init-template + Verbal corpus + Visual corpus + System corpus + session-artefact runtime + category-synthesis target) with task ids and canonical sources.

2. **Multi-source bi-directional pinning operational refinement** — bcf-5-3 named as first instance. Three parity surfaces enumerated: Element 1 reads from two canonical sources simultaneously (bcf-5-2 Element 3 + bcf-1-3 File 2, named in a single pin sentence at line 153); Element 3 mirrors a third canonical source (bcf-1-3 File 3, separate pin at line 221); Element 2 mutates against three more (bcf-1-3 File 5/6/7, third pin sentence). Composes with the multi-sub-pin extension from Phase 4 without conflict: sub-pins are within a single parity check; bi-directional pins are across multiple parity checks. The four-layer defence generalises to N-pin-surface cases.

3. **Briefing-block extension** — `cross-source-schema-parity-briefing.md` pattern's briefing-block shape extends cleanly: a single `context-references.md` can carry N briefing blocks (one per parity surface), each with its own canonical-source citation, verbatim quote, key enumeration, and pin sentence. bcf-5-3's `canonical-sources.md` is cited as the worked example (five verbatim quotes as a single multi-source briefing).

No weight change (already at fundamental weight 5). No index.yaml summary edit — the existing summary at line 159 already names the discipline broadly; the sharpening adds detail-file content without reshaping the lesson's substance or top-line summary.

No other lesson changes applied. The recommendation to add a sub-discipline to `conversational-skill-validation-discipline` was named in the review's Section 2 only as a structural-realisation flag (bcf-5-2 as first brand-spec application; second instance not yet present); per the review-fix prompt's Step 3 guidance, no detail-file edit was made — the lesson awaits a second brand-spec instance (likely Phase 7 behavioural validation) before any weight or detail change.

## Template Catalogue Changes Applied

Per Decision 3, applied 4 actionable recommendations. Recommendation 5 is explicitly no-op ("no new templates needed") and was therefore no action.

- **Recommendation 1 — Lesson sharpening** (`.context/praxis/lessons/cross-source-schema-parity.md`): applied per Decision 2 above. Documented under the Lesson Changes Applied section.

- **Recommendation 2 — Shared runner gateway pattern**: applied in two locations.
  - `.context/praxis/templates/composition-diagram.md` (session-skill section) — added a new "Shared runner gateway pattern" sub-block as part of the session-skill selection guidance, codifying that when a session-skill is a single runner handling N framework variants (rather than N sibling runners), the runner reads ONE dispatched framework's definition and surfaces specific fields (Purpose / Coverage map / Facilitator notes) as conversational guidance rather than branching on category. Facilitation variance lives in per-framework definition content. The three-rg-zero-hits audit shape (`rg "if category"` / `rg "category =="` / `rg "switch.*category"`) is documented. Origin attribution: bcf-5-2's first clean realisation at the cornerstone task.
  - `.context/praxis/templates/generator/session-skill.md` — added a new "## Shared Runner Gateway Pattern" H2 section after the Cross-Source Schema Parity section, naming the three-step shape (read ONE dispatched framework's definition; surface specific fields as conversational guidance; facilitation variance lives in per-framework definition content) and the three-rg-zero-hits audit pattern. Worked example cites bcf-5-2's 24-framework runner.

- **Recommendation 3 — Session-skill vs skill-implementation selection guidance** (`.context/praxis/templates/composition-diagram.md`, session-skill section): replaced the existing one-sentence Selection guidance line with an expanded selection rule naming both branches:
  - `session-skill.md` for phased main-thread dialogue with user-approval gates and accumulated-state load — explicitly including operation-scoped four-phase-per-operation shapes such as bcf-5-4's `review-questions`.
  - `skill-implementation.md` (parent) for suggestion-driven SKILLs (no phase gates between operations; single-response load-once-then-suggest-then-dispatch flow), operation-scoped without phase gates, first-of-its-kind skills whose pattern has not yet stabilised, non-conversational skills, or skills with no phase gates. The two-instance precedent for the suggestion-driven branch is named explicitly: bcf-5-1 (brand orchestrator) and discovery's discovery-orchestrator.

- **Recommendation 4 — Multi-source bi-directional pinning variant**: applied in two locations.
  - `.context/praxis/templates/generator/cross-source-schema-parity-briefing.md` (Pattern Variants section) — added a fourth variant entry "Multi-source bi-directional pinning" naming bcf-5-3's first brand-spec application as origin. Documented that when a single SKILL's elements span N parity surfaces simultaneously, the briefing carries one block per parity surface, each with its own canonical-source citation + verbatim quote + key enumeration + pin sentence (some pins themselves multi-source). Anticipated second application: Phase 6's synthesise-system. Pending three-instance threshold for promotion to a dedicated sub-template.
  - `.context/praxis/templates/composition-diagram.md` (cross-source-schema-parity-briefing.md catalogue entry's "What it contains" description) — added a "multi-source bi-directional pinning variant" annotation with origin attribution to bcf-5-3 + threshold caveat. Does not promote to a separate template file (one brand-spec application is below the typical three-instance threshold).

- **Recommendation 5 — No new templates needed**: explicit no-op. Confirmed: session-skill / skill-implementation generator templates' four applications in Phase 5 + the cross-source-schema-parity-briefing pattern's three new applications + the prompt-markdown-only.md evaluator variant's eighteen consecutive applications all reinforce existing templates without new template-file creation needed for Phase 6.

## Validation

N/A for runtime suites — markdown-only deliverables in this review-fix surface. Per the review-fix prompt Step 5 guidance, the load-bearing structural sweeps were re-run as self-checks after each edit.

Final-state self-check sweeps (verbatim output):

```
$ cd /data/projects/wp-component-editor/ && rg -n '^## |^### ' .frameworks/brand/routes/brand/SKILL.md
12:## Philosophy and Lifecycle Role
22:## Context Loading on Startup
47:## Pre-init Refusal
96:## Lazy-Walk Suggestion Flow
116:## The Three-Element Contract
120:### Element 1 — Lazy-Walk Suggestion Priority
135:### Element 2 — Acceptance and Deviation Handling
145:### Element 3 — Between-Framework Handoff
163:## Boundaries
179:## What This Route Does NOT Do
```

(Seven H2 + three H3 spine intact; matches required structure per Appendix A specification.)

```
$ cd /data/projects/wp-component-editor/ && rg -n 'Probe' .frameworks/brand/routes/brand/SKILL.md
29:2. Probe `.context/discovery/subjects/{subject-id}/foundation.md` for existence. If absent, route immediately to the Pre-init Refusal section (Branch 1 — foundation absent) and stop without writing anything. ...
30:3. Probe `.context/brand/` for existence. If the directory does not exist, or exists but is empty, route immediately to the Pre-init Refusal section (Branch 2 — brand tree absent) and stop without writing anything.
```

(L1 fix confirmed: step 2 = Branch 1 / foundation; step 3 = Branch 2 / brand tree; visually matches Pre-init Refusal Branch 1 > Branch 2 precedence stated at line 49.)

```
$ cd /data/projects/wp-component-editor/ && rg -n 'six-axis|multi-source bi-directional' .context/praxis/lessons/cross-source-schema-parity.md
58:**Brand-spec six-axis pattern extension** (bcf Phase 5 close): ...
64:... The brand-spec **six-axis pattern** demonstrates the discipline holding ...
75:**Multi-source bi-directional pinning operational refinement** (bcf-5-3, first instance): ...
81:... bi-directional pins are across multiple parity checks ...
```

(Lesson sharpening confirmed: six-axis pattern annotation + multi-source bi-directional pinning operational refinement both landed.)

```
$ cd /data/projects/wp-component-editor/ && rg -n 'Shared Runner Gateway|shared runner gateway|suggestion-driven|Multi-source bi-directional' \
    .context/praxis/templates/composition-diagram.md \
    .context/praxis/templates/generator/session-skill.md \
    .context/praxis/templates/generator/cross-source-schema-parity-briefing.md
.context/praxis/templates/composition-diagram.md:82: ... suggestion-driven ... two-instance precedent ... bcf-5-1 ... discovery-orchestrator ...
.context/praxis/templates/composition-diagram.md:84:**Shared runner gateway pattern** ... codified after bcf-5-2's first clean realisation ...
.context/praxis/templates/composition-diagram.md:705: ... **multi-source bi-directional pinning variant** (origin: bcf-5-3's first brand-spec application ...
.context/praxis/templates/generator/session-skill.md:120:## Shared Runner Gateway Pattern
.context/praxis/templates/generator/cross-source-schema-parity-briefing.md:125:- **Multi-source bi-directional pinning** (origin: bcf-5-3's first brand-spec application, Phase 5 close) ...
```

(Template recommendations 2/3/4 all confirmed present in their target files.)

The L1 fix is a structural reorder of two list items; downstream Pre-init Refusal section's Branch 1 / Branch 2 prose remains byte-identical and continues to be the authoritative precedence statement. The H2 spine of the SKILL is unchanged; the Three-Element Contract H3 spine is unchanged; line offsets for downstream sections (Pre-init Refusal at L47, Lazy-Walk Suggestion Flow at L96, Boundaries at L163, What-Route-NOT-Do at L179) match the values cited in the review report's Appendix A.

The lesson detail-file extension is purely additive — the prior six sections (What we learned / Scope / Origin story / When it applies / Counter-examples / Discipline / Grep-content anchor live-verification discipline / Validation / Brand-spec four-axis pattern demonstration / Fixture authoring under N-source strict-comparator parity / Relationship to sibling lessons) are unchanged.

The template extensions are additive: composition-diagram.md's session-skill catalogue entry retains its original Suited-for + Examples + Selection-guidance shape, with the Selection-guidance line replaced by the expanded two-branch rule and an added "Shared runner gateway pattern" sub-block; session-skill.md's structural shape (When To Use / Required Structural Elements / Pointers at Pattern Sources / Cross-Source Schema Parity / Acceptance Reasoning Enumeration / Process Reflection / Boundaries Inherited From Parent / Output Format) gains a new H2 ("Shared Runner Gateway Pattern") inserted between Cross-Source Schema Parity and Acceptance Reasoning Enumeration; cross-source-schema-parity-briefing.md's Pattern Variants list gains a fourth entry.

## Re-Review Recommendation

**Skip.** The L1 fix is a structural reorder of two adjacent list items in a single SKILL with no executable behaviour shift — the Pre-init Refusal section's authoritative Branch 1 > Branch 2 precedence statement is unchanged, so runtime behaviour is identical before and after the fix. The lesson detail-file extension is purely additive content. Template catalogue extensions are additive entries to two catalogue files plus one new sub-section in two existing generator templates; no consumer of the templates directory has its referenced templates removed or restructured. None of the changes touch the dispatch surface, the YAML appendix schema parity surfaces, the cornerstone NO-category-branching audit surface, or the cross-source schema parity pins.

Proceed directly to documentation after review-fix.

## task_status_intent

```yaml
task_status_intent:
  status: passed
  failure_count: 0
  reason: ""
```

Phase 5 closes with bcf-5-review status flipping from `pending` to `passed`. The orchestrator documentation step advances `current_phase` from 5 to 6 and sets `next_task` to the first Phase 6 task per `tasks/index.yaml`.

## Notes for Documentation Step

- The documentation step should write a session of `type: review-fix` (per the review-fix template's Step 6) since code, lesson detail-file, generator-template, and composition-diagram changes were applied.
- Files modified in this step:
  - `.frameworks/brand/routes/brand/SKILL.md` (L1 fix — Context Loading steps 2 ↔ 3 reorder at lines 29–30)
  - `.context/praxis/lessons/cross-source-schema-parity.md` (lesson sharpening — appended six-axis pattern + multi-source bi-directional pinning block after the four-axis pattern section)
  - `.context/praxis/templates/composition-diagram.md` (session-skill Selection guidance line expansion + Shared runner gateway pattern sub-block addition + cross-source-schema-parity-briefing.md catalogue entry "What it contains" annotation extension for the multi-source bi-directional pinning variant)
  - `.context/praxis/templates/generator/session-skill.md` (new `## Shared Runner Gateway Pattern` H2 section)
  - `.context/praxis/templates/generator/cross-source-schema-parity-briefing.md` (new Pattern Variants entry — Multi-source bi-directional pinning)
- No files created in this step. Per the human-decision and the review's Section 3 Recommendation 5, no new templates needed.
- M1 deferred per human-decision; the deferral is documented in the Findings Addressed table above. No file edits made on the M1 surface.
- No git commands were executed by this subagent; the orchestrator runs `git add` and `git commit` per the documentation step's workflow.

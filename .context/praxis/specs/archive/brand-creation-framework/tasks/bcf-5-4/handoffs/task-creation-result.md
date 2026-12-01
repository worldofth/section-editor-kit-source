# Task Creation Result — bcf-5-4

## Task overview

`bcf-5-4` ("Author review-questions SKILL") authors `.frameworks/brand/routes/review-questions/SKILL.md` — the deliberate-manual counterpart to `category-retrospective`. Both mutate the shared question corpus and framework definitions; the retrospective acts on session-derived evidence while review-questions acts on the user's direct decisions. It is Phase 5's fourth and final implementation task, closing the workshop machinery surface.

The route mirrors discovery's `review-questions` SKILL (canonical reference at `.frameworks/discovery/routes/review-questions/SKILL.md`, 386 lines). The shape is preserved verbatim except for documented brand-specific surfaces:

- **NO SUBJECT SCOPE** is the route's defining discipline — the argument shape `<operation> <framework-id> [question-id]` does NOT include a subject-id slot. Writes under `.context/brand/subjects/` are scope violations. This is consistent with discovery's review-questions (also subject-less).
- **Single-branch Pre-init Refusal** (brand tree absent only — NOT two branches like the other brand routes). The foundation-existence check does NOT apply because review-questions operates without a subject; checking foundation for an absent subject would be malformed.
- **Provenance marker substring** `deliberate corpus work by user via review-questions` distinguishes review-questions mutations from category-retrospective mutations in history entries (the retrospective uses `retrospective session for subject {subject-id}, category {category}` per bcf-5-3).
- **Brand-specific category notes** in Per-Operation Facilitator Notes (Add references ai-voice's eval-case-design lens; Update references visual-framework lens-drift; Retire/Merge references System-framework lens-rename merge candidates from bcf-4-1 iter-2's `seed-and-roles` → `seed-and-brand-relevance` split).

The route has three operations (Add / Update / Retire-or-Merge), each running four phases (Phase 1 Load + Propose / Phase 2 Dialogue / Phase 3 Execute / Phase 4 Close), with the canonical phase-gate sentence per phase.

## Template catalogue patterns referenced

The generator step adapts `templates/generator/session-skill.md` — the canonical session-skill template. Each operation IS a phase-gated workshop with accumulated-state load.

The evaluator step adapts `templates/evaluator/prompt-markdown-only.md` with seven Phase S structural sub-checks specific to this task. **Load-bearing**: S2 frontmatter audit (the three-positional argument-hint shape; subject-id-slot contamination is Critical); S6 cross-source schema parity (Element 3 ↔ bcf-1-3 File 5/6/7 + provenance marker substring verbatim at seven mutation history-entry shapes); S7 NO-subject-scope audit (the route's positive-scope prose MUST NOT name `.context/brand/subjects/`; only the negative-scope assertions in Boundaries + What-Route-NOT-Do may reference it).

The documentation step adapts `templates/documentation/standard.md`.

New static-context file `generator/canonical-sources.md` for this task carries verbatim quotes of bcf-1-3 File 5/6/7 plus the per-mutation history-entry shapes table.

## Validations rationale

`validations: []`. Deliverable is one SKILL.md file; no executable code. Phase S structural sub-checks + Phase P pattern-parity grep against discovery + Phase Q qualitative review are the verification surface.

## Prompt design choices

The generator prompt is optimised for:

1. **Verbatim mirroring of discovery's review-questions shape** as the structural baseline (three operations × four phases + three-element contract + per-operation facilitator notes), with brand-specific framings named.
2. **NO-subject-scope discipline (load-bearing)** — explicit at the Philosophy section, the argument-shape, Context Loading (no subject-id load), Boundaries (positive assertion), and What-Route-NOT-Do (negative assertion). The argument-hint shape `<operation> <framework-id> [question-id]` enforces the discipline at invocation time.
3. **Cross-source schema parity at Element 3** — mutation schemas mirror bcf-1-3 File 5/6/7; the canonical-sources.md briefing carries verbatim quotes; the seven history-entry shapes table is enumerated verbatim with the provenance marker substring `deliberate corpus work by user via review-questions` appearing in each shape; the pin sentence anchors Element 3 to the three init Files.
4. **Provenance marker distinguishing-contract** — review-questions' substring must differ from category-retrospective's substring; the markers are what future retrospectives use to distinguish mutation origins when reading the corpus history.
5. **Per-operation Phase 2 → Phase 3 human-approval gate** as load-bearing — the corpus is shared across all subjects; mutations land corpus-wide.
6. **Per-operation dialogue disciplines**: read-aloud for Add (the question must sound natural when spoken); clarification-vs-drift for Update (drift wears the mask of clarification); retire-is-not-deletion for Retire-or-Merge (retired questions stay on disk with history intact).
7. **One-operation-per-invocation discipline** — argument shape fixes operation at invocation time; no mid-flow operation switch; back-to-back re-invocations are fine.
8. **Brand-specific per-operation facilitator notes** with category-flavoured guidance for the three operation types.

## Concerns and risks

**Risk 1 (load-bearing — Critical)**: argument-hint shape contamination with `[subject-id]`. **Mitigation**: prompt Step 4 YAML Frontmatter sub-section enumerates the three-positional shape `<operation> <framework-id> [question-id]` with an inline **CRITICAL** callout explicitly naming the positional-1/2/3 contract (operation enum / framework-id / question-id required-for-non-add); evaluator Phase S2 + Phase S7 audit verbatim against the contract; any slot addition is a Critical finding. The CRITICAL callout was sharpened in bcf-5-review's first iteration on the reviewer's minor finding to make the three-positional shape's load-bearing status visually prominent in the prompt body, complementing the existing manifest + evaluator + canonical-sources mentions.

**Risk 2 (load-bearing — Critical)**: subject-path read or write in positive scope. The route's Context Loading, Operations, or Element 3 references `.context/brand/subjects/` as a read or write target. **Mitigation**: prompt Boundaries + What-Route-NOT-Do name the prohibition explicitly; evaluator Phase S7 audits with rg, allowing hits only in negative-scope assertions.

**Risk 3**: provenance marker substring drift (paraphrased or shortened from `deliberate corpus work by user via review-questions`). **Mitigation**: canonical-sources.md Source 4 carries the verbatim seven-row table; prompt Element 3 sub-section reproduces the table; evaluator Phase S6 confirms at least seven verbatim hits.

**Risk 4**: provenance marker contamination — the substring appears in bcf-5-3's retrospective SKILL (the two routes' markers must differ to distinguish in mutation history). **Mitigation**: evaluator Phase S6-B confirms the substring is NOT present in the retrospective.

**Risk 5**: per-operation Phase 2 → Phase 3 gate collapsed. **Mitigation**: prompt enumerates the canonical phase-gate sentence per phase; evaluator Phase S4 confirms; Q3 audits.

**Risk 6**: clarification-vs-drift discipline absent from Update operation Phase 2. **Mitigation**: prompt names "drift wears the mask of clarification" framing; evaluator Phase Q5 audits.

**Risk 7**: retire-is-not-deletion discipline absent or weak in Retire-or-Merge operation. **Mitigation**: prompt names preservation discipline explicitly; evaluator Phase Q6 audits; any "deletion" wording is Critical.

**Risk 8**: foundation-existence check accidentally added at Context Loading (copied from sibling brand routes — orchestrator, runner, retrospective — that DO check foundation). **Mitigation**: prompt Step 4 documents the deliberate omission with rationale; evaluator Phase P would catch the divergence from discovery's single-branch refusal pattern.

**Risk 9**: Pre-init Refusal expanded to two branches (matching sibling brand routes instead of matching discovery's single-branch shape). **Mitigation**: prompt Step 4 names the single-branch shape; canonical-sources / context-references name the rationale; evaluator Phase P confirms parity with discovery.

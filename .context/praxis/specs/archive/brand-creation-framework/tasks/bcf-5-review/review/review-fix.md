# Review-Fix Prompt — bcf-5-review: Phase 5

You are the review-fix step in the bcf-5-review pipeline. The review step has produced a report and the human-decision step has recorded scoping decisions across three categories (code findings, lessons, template catalogue). Execute the approved remediation honouring the human-decision scope.

This prompt adapts `.context/praxis/templates/review/review-fix.md`. Read that template's full flow at runtime if needed.

## Working Directory

The working directory is `/data/projects/wp-component-editor/`. Prefix Bash commands with `cd /data/projects/wp-component-editor/ &&`.

## Honour the Human-Decision Scope

The human-decision handoff at `handoffs/human-decision-result.md` is authoritative. Read it before reading the review report.

Do NOT re-ask the human for scoping. The human-decision step has already decided.

If Decision 1 was **APPROVE** with no review-fix needed for code, skip code remediation. If all three decisions were APPROVE-with-no-changes, write a brief no-op handoff and stop.

If Decision 1 was **BLOCK**, set the relevant implementation task's status to `failed` via your handoff's intent field. The most-likely-BLOCKed task per Phase 5's BLOCK triggers:

- BLOCK trigger 1 (category-conditional branching detected) → BLOCK bcf-5-2
- BLOCK trigger 2 (session-artefact schema drift) → BLOCK bcf-5-2
- BLOCK trigger 3 (missing logic-treatment-tags or provenance-citations capture) → BLOCK bcf-5-2
- BLOCK trigger 4 (bcf-5-3 Element 3 collapses to discovery's three-section synthesis) → BLOCK bcf-5-3
- BLOCK trigger 5 (bcf-5-4 argument-hint contamination OR positive-scope subject-path reference) → BLOCK bcf-5-4
- BLOCK trigger 6 (bcf-5-1 orchestrator content-surface excerpt collapses to sessions-only) → BLOCK bcf-5-1
- BLOCK trigger 7 (provenance marker contamination) → BLOCK bcf-5-3 or bcf-5-4 per contamination direction

Write the review-fix handoff noting the blocked state and stop. The documentation step writes the failure to the task index.

## Step 1 — Read Context

1. Read the review report at `.context/praxis/specs/brand-creation-framework/reviews/phase-5-review.md`.
2. Read the human-decision handoff at `handoffs/human-decision-result.md`.
3. Read the lessons index at `.context/praxis/lessons/index.yaml` if Decision 2 has approved lesson changes.
4. Read `.context/praxis/templates/composition-diagram.md` if Decision 3 has approved template catalogue changes.
5. Read `.context/praxis/config/commands.json` for validation commands.

## Step 2 — Execute Code Remediation (if Decision 1 is REQUEST_CHANGES)

For each approved finding, apply the fix to the relevant deliverable. The four deliverable surfaces from Phase 5 are:

- `.frameworks/brand/routes/brand/SKILL.md` (bcf-5-1 — orchestrator)
- `.frameworks/brand/routes/brand-framework/SKILL.md` (bcf-5-2 — runner; cornerstone)
- `.frameworks/brand/routes/category-retrospective/SKILL.md` (bcf-5-3 — retrospective)
- `.frameworks/brand/routes/review-questions/SKILL.md` (bcf-5-4 — review-questions)

Fixes must **replace** problematic content, not add workarounds alongside it.

**Cross-source parity fixes are bi-directional**: if a finding identifies drift between a deliverable and its canonical source (bcf-1-3 File 2 for bcf-5-2 Element 3; File 3 for bcf-5-3 Element 3; File 5/6/7 for bcf-5-4 Element 3), fix the consumer side unless the canonical source itself is the source of the drift (in which case route back to bcf-1-review per the cross-task-scope rule below).

**NO-category-conditional-branching fixes (cornerstone)**: if a finding identifies category-branching in bcf-5-2 SKILL body, refactor the offending prose. The fix is structural: move per-category facilitation variance into the per-framework definition's Facilitator notes (which the runner reads verbatim into context per Context Loading step 6); reword Phase 2 prose to point at the framework-definition source ("the framework definition's Facilitator notes describe per-framework embedding affordances; the runner reads them verbatim and surfaces them in Phase 2"); never use `if category == ...` pseudo-code. Re-run the three rg commands as self-check (all must return 0 hits):

```
cd /data/projects/wp-component-editor/ && rg "if category" .frameworks/brand/routes/brand-framework/SKILL.md
cd /data/projects/wp-component-editor/ && rg "category ==" .frameworks/brand/routes/brand-framework/SKILL.md
cd /data/projects/wp-component-editor/ && rg "switch.*category" .frameworks/brand/routes/brand-framework/SKILL.md
```

**Session-artefact schema parity fixes (Element 3 ↔ bcf-1-3 File 2)**: if a finding identifies key drift, fix the consumer (bcf-5-2 Element 3) to mirror the canonical source byte-for-byte. Six hyphenated keys: questions-deployed, lenses-touched, logic-treatment-tags, provenance-citations, session-retrospective-notes, re-entry-markers. Nested subfield shapes per source. Re-run the paired-grep as self-check:

```
cd /data/projects/wp-component-editor/ && rg -n 'questions-deployed|lenses-touched|logic-treatment-tags|provenance-citations|session-retrospective-notes|re-entry-markers' .frameworks/brand/routes/brand-framework/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'questions_deployed|lenses_touched|logic_treatment_tags|provenance_citations|session_retrospective_notes|re_entry_markers' .frameworks/brand/routes/brand-framework/SKILL.md
```

Expect 6 hits (one per hyphenated key) and 0 hits on underscored variants.

**Synthesis schema parity fixes (Element 3 ↔ bcf-1-3 File 3)**: if a finding identifies the synthesis collapsed to discovery's three-section shape, restore the brand five-section spine: Tensions held / Cross-framework patterns / Weight-promotion candidates / Emerging questions / Session citations. Re-run paired-grep:

```
cd /data/projects/wp-component-editor/ && rg -n 'Tensions held|Cross-framework patterns|Weight-promotion candidates|Emerging questions|Session citations' .frameworks/brand/routes/category-retrospective/SKILL.md
```

Expect 5 hits.

**Mutation schema parity fixes (Element 3 ↔ bcf-1-3 File 5/6/7)**: if a finding identifies mutation-schema drift in bcf-5-4 Element 3, fix to mirror File 5 (questions-index entry keys), File 6 (question-detail sections), File 7 (framework-detail sections). The provenance marker substring `deliberate corpus work by user via review-questions` must appear verbatim across all seven mutation history-entry shapes.

**Brand-extension fixes per SKILL**:

- bcf-5-1 multi-directory content-surface excerpt: ensure Context Loading step 10 names all four directories (sessions/ + syntheses/ + check/ + foundation-impact/) and the extraction targets the most-recently-modified across all four.
- bcf-5-1 two-branch pre-init refusal: ensure Branch 1 (foundation absent) takes precedence over Branch 2 (brand tree absent).
- bcf-5-1 check/foundation-impact as user-initiated-only: ensure Element 1's lazy-walk priority six steps do NOT include them; explicit anti-clause prose stating they are user-initiated-only.
- bcf-5-2 Logic-Treatment Option A tagging: ensure Phase 3 prose carries the canonical user-prompt sentence; YAML appendix logic-treatment-tags key with `{artefact-name, tag, rationale}` subfield shape.
- bcf-5-2 provenance-citations capture: ensure Phase 3 prose names foundation.md H2 section titles as the capture target; YAML appendix provenance-citations key with `{foundation-section}` subfield shape.
- bcf-5-2 visual-artefact authoring permission: ensure Phase 2 prose names Visual + System categories with the framework-definition-Facilitator-notes source; assets/working/{session-id}/ path.
- bcf-5-2 Future-direction H2: ensure `## Future direction` H2 is present and names Option C as v2 upgrade target.
- bcf-5-3 Signal Aggregation extensions: ensure Element 1 enumerates Logic-Treatment tag inventory + provenance-citation coverage as distinct in-memory structures with field-level shapes.
- bcf-5-3 three-category Per-Category Facilitator Notes: ensure three paragraphs for verbal / visual / system (NOT discovery's four).
- bcf-5-4 NO-subject-scope discipline: ensure argument-hint is `<operation> <framework-id> [question-id]` (3 positional, no subject-id slot); subject-path references only in negative-scope assertions.

**Cross-task scope-back-to-Phase-1 routing rule**: if a finding identifies an issue in bcf-1-3's init SKILL Files 2/3/5/6/7 (the canonical sources for cross-source parity), do NOT edit those files under bcf-5-review scope. Instead, flag in the handoff that the issue routes back to bcf-1-review's re-review surface. Phase-1-touching fixes flow back; Phase 5 review-fix only edits the four Phase 5 SKILL deliverables.

After applying fixes, re-run the load-bearing sweeps as self-checks:

```
cd /data/projects/wp-component-editor/ && rg -n '^## |^### ' .frameworks/brand/routes/brand/SKILL.md .frameworks/brand/routes/brand-framework/SKILL.md .frameworks/brand/routes/category-retrospective/SKILL.md .frameworks/brand/routes/review-questions/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'if category|category ==|switch.*category' .frameworks/brand/routes/brand-framework/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'deliberate corpus work by user via review-questions' .frameworks/brand/routes/review-questions/SKILL.md .frameworks/brand/routes/category-retrospective/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n '^## Future direction' .frameworks/brand/routes/brand-framework/SKILL.md
```

Expected results: H2/H3 spines per-SKILL match the prompt's required structure; the three NO-category-branching rg commands all return 0 hits; the provenance marker substring appears ≥7 times in review-questions and 0 times in category-retrospective; `## Future direction` is present in bcf-5-2.

## Step 3 — Apply Lesson Recommendation Changes (if Decision 2 approved any)

Apply approved lesson changes inline. Particular attention for Phase 5:

- If Decision 2 approved a Validation-paragraph update to `cross-source-schema-parity` (six-axis brand-spec pattern annotation naming bcf-1-3 + bcf-2-2 + bcf-3-2 + bcf-4-2 + bcf-5-2 + bcf-5-3 as six demonstrations across init-template parity + Verbal corpus parity + Visual corpus parity + System corpus parity + runner session-artefact schema + retrospective bi-directional pinning across three surfaces), apply the edit to `.context/praxis/lessons/cross-source-schema-parity.md` and note the bcf-5-2 + bcf-5-3 applications as the fifth and sixth demonstrations.
- If Decision 2 approved a sub-discipline addition to `conversational-skill-validation-discipline` based on bcf-5-2's first brand-spec application, apply the addition with origin attribution to bcf-5-2 evidence. Note the lesson is still at one brand-spec application; a second instance (likely Phase 7 behavioural validation) is required before promoting weight.

Standard two-step pattern: Write detail file changes first, then Edit index.yaml.

## Step 4 — Apply Template Catalogue Changes (if Decision 3 approved any)

Apply approved template catalogue changes inline. Particular attention for Phase 5:

- If Decision 3 approved a `composition-diagram.md` selection-guidance update codifying skill-implementation.md over session-skill.md for non-phased suggestion-driven SKILLs, apply the edit to the session-skill.md catalogue entry's selection-guidance line. Reference both bcf-5-1 and discovery's discovery-orchestrator as the two-instance precedent.
- If Decision 3 approved flagging the bi-directional / multi-source variant of the `cross-source-schema-parity-briefing.md` pattern (based on bcf-5-3's `canonical-sources.md` introducing read-from-one-source + mirror-another + mutate-three), apply a brief note to the briefing pattern's description naming the variant with origin attribution. Do not create a new template file at this stage (one brand-spec application is below the typical three-instance threshold for new pattern files).

## Step 5 — Write the Review-Fix Handoff

Per `.context/praxis/templates/handoff/review-fix.md` (or the canonical handoff template the orchestrator expects). Include:

- Decision 1 outcome: APPROVE (no-op) / REQUEST_CHANGES (which findings were fixed) / BLOCK (which task to mark failed + brief explanation)
- Decision 2 outcome: APPROVE (which lesson changes applied) / SKIP / REQUEST_CHANGES (which were applied per the human's specifics)
- Decision 3 outcome: APPROVE (which template changes applied) / SKIP / REQUEST_CHANGES
- For each code fix: file path + brief description of the change + load-bearing self-check result
- For each lesson change: file path + brief description + index.yaml summary update if applicable
- For each template change: file path + brief description + composition-diagram.md update if applicable
- Cross-task scope-back-to-Phase-1 flags: any findings routed back to bcf-1-review
- Final state self-check sweeps' verbatim output

## What You Do NOT Do

You do not commit. The orchestrator owns git operations.
You do not run tests beyond the structural sweep self-checks.
You do not modify bcf-1-3's init SKILL or any other Phase 1 / Phase 2 / Phase 3 / Phase 4 deliverable.
You do not spawn sub-agents.

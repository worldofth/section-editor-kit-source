# Review Fix: Phase 1

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| L1: `routes.md` Status paragraph names obsolete phase numbers | Low | Fixed | Rewrote the line-9 Status paragraph in `.frameworks/brand/routes.md` to name the actual phase plan from `tasks/index.yaml`: Phases 2 through 4 author the 24 framework definitions + per-framework question corpora (Verbal in Phase 2, Visual in Phase 3, System in Phase 4); Phase 5 authors the workshop machinery (`brand` orchestrator, `brand-framework` shared runner, `category-retrospective`, `review-questions`); Phase 6 authors the synthesis + ad-hoc routes (`synthesise-system`, `check`, `foundation-impact`). The replacement is a one-paragraph rewrite, not an additive workaround — the obsolete phase numbers are gone from the file. |

## Deferred Findings

None. L1 was the only finding raised by the review; it was addressed.

## Lesson Changes Applied

None. Per Decision 2 in the human-decision handoff, no lesson recommendations were raised and no lesson index edits were made.

## Template Catalogue Changes Applied

Per Decision 3 in the human-decision handoff, all three template recommendations (T1, T2, T3) were approved and applied. Recommendations 2 and 3 were folded into a single new convention card per the reviewer's framing in Section 3 ("folds into Recommendation 2's convention card naturally").

- **T1 — `templates/generator/cross-source-schema-parity-briefing.md` (NEW file, 4.6 KB)**: Authored the canonical briefing-block shape for `context-references.md` when a deliverable's schema must mirror a canonical-source schema verbatim. Four sub-sections (canonical source citation, verbatim quote of the canonical schema, key enumeration table, pin sentence + paired-grep self-check). Authoring discipline covers re-grep-every-key live verification, re-fetch-verbatim-quote rule, live-files-win override clause, single-line pin discipline, and the N-sided pin sub-discipline for two-sided pin surfaces. Pattern variants include multi-schema briefings, spec-quote anchors for long canonical sources, and the project-plan token-count hint variant. Origin section names bcf-1-3 as the bespoke precedent and bcf-5-2, bcf-5-3, bcf-6-1, bcf-6-3 as the four scheduled downstream consumers. Distinct from the existing `generator/cross-source-parity-table.md` (free-form parity-table briefings across multiple canonical-source axes) by its single-axis embedded-schema focus.

- **T2 + T3 — `templates/generator/context-references-conventions.md` (NEW file, 5.0 KB)**: Authored the convention card naming the four content surfaces a `context-references.md` should carry: (1) Predecessor-output runtime-reads, (2) Anchor facts + verbatim-quote anchors, (3) Live-files-win override clause, (4) Per-deliverable structural contract. Each surface has an example shape and a do-not-author-when callout. The card includes T3's project-plan token-count hint sub-discipline as a Surface 1 add-on (canonical hint shape with `offset: 0, limit: 200` example, codified at two-instance recurrence from bcf-1-1 + bcf-1-3 generator reflections). Authoring discipline covers live-verify-every-anchor, consistent-ordering-of-surfaces, explicit-omission rule (when a surface does not apply, state the omission with one sentence of rationale rather than deleting the heading silently), and cross-reference-do-not-duplicate (point at T1's template or `generator/cross-source-parity-table.md` rather than inlining their briefing shapes). Acts as a checklist for the task-authoring skill, not a generator-input template — the card explicitly names this scope.

- **Composition diagram sync** — Updated `.context/praxis/templates/composition-diagram.md` to register both new templates. Added two new `### generator/...` subsections under the Generator Templates section (between `generator/general.md` and the `## Evaluator Templates` heading), each carrying the standard "What it contains / Suited for / Examples / Selection guidance" shape. Also added two new entries to the Template Reference list under `### Generator Templates` (between `generator/audit-overview.md` and the `### Evaluator Templates` sub-heading), each cross-referencing the template's origin in `bcf-1-review`. Cross-references inside the two new template files were authored to point at each other and at the existing `generator/cross-source-parity-table.md`, so the three templates compose cleanly (parity-table for free-form identifier clusters, schema-parity-briefing for embedded schema-mirror blocks, conventions card as the four-surface checklist for the host `context-references.md`).

## Validation

N/A — markdown-only deliverables for Phase 1. Per the human-decision handoff and the review-fix prompt's Step 5, `type-check`/`lint`/`test`/`build` do not apply to this work surface. No out-of-Phase-1 source files were touched.

The load-bearing structural sweeps named in `review/review-fix.md` Step 2 were re-run as a self-check after the L1 edit. All passed:

- `Do not preload additional context.` — 1 hit in `.claude/skills/brand/SKILL.md` (verified bullet 1 of three-bullet boundary block)
- `Do not summarise the route file.` — 1 hit in `.claude/skills/brand/SKILL.md` (verified bullet 2)
- `Do not insert clarifying questions between dispatch and route execution.` — 1 hit in `.claude/skills/brand/SKILL.md` (verified bullet 3)
- `rg -n '^### ' .frameworks/brand/routes.md` — 8 H3 entries (init, brand, brand-framework, category-retrospective, review-questions, synthesise-system, check, foundation-impact), unchanged by the L1 edit (the edit touched the paragraph at line 9, not the H3 spine)
- `diff .frameworks/discovery/references/communication-style.md .frameworks/brand/references/communication-style.md` — empty (byte-identical)
- `rg -n '^## Step ' .frameworks/brand/routes/init/SKILL.md` — 5 Step H2s (Steps 1-5 at lines 18, 56, 102, 118, 695)
- `rg -F 'total_frameworks: 24' .frameworks/brand/routes/init/SKILL.md` — 2 hits (inline YAML + verification table row)
- Six session-appendix keys verified present in both `.frameworks/brand/routes/init/SKILL.md` and `.context/praxis/specs/brand-creation-framework/spec.md`: `questions-deployed`, `lenses-touched`, `logic-treatment-tags`, `provenance-citations`, `session-retrospective-notes`, `re-entry-markers` (1 hit each in each source — paired-grep parity clean across all six keys)
- `rg -F 'This schema mirrors' .frameworks/brand/routes/init/SKILL.md` — 3 hits (Files 2, 5, 7 pin sentences each present once)
- `rg -F 'skipped-frameworks' .frameworks/brand/routes/init/SKILL.md` — 0 hits (clean; no v1 discovery residue)

The load-bearing structural disciplines (dispatch boundary block / 24-framework registry cross-consistency / cross-source schema parity at File 2 / foundation-refusal ordering / byte-identical communication-style reference) all hold post-edit.

## Re-Review Recommendation

**Skip.** Per the human-decision handoff's Re-Review section: "Not requested. The L1 fix is informational reference content with no dispatch-behaviour impact; template additions are forward-looking and cannot regress Phase 1 deliverables. Proceed directly to documentation after review-fix."

The L1 fix is a one-paragraph rewrite that does not touch the dispatch surface, the H3 route entries, or any structural element verified by the review's appendices. The two new template files are additive — they sit alongside existing templates without modifying any consumer of the templates directory; no existing manifest references the new templates, so no downstream behaviour shifts at Phase 1 close. The composition-diagram.md edits are catalogue additions only, with no edits to existing template descriptions. Re-review would re-verify state that is unchanged.

## task_status_intent

```yaml
task_status_intent:
  status: passed
  failure_count: 0
  reason: ""
```

Phase 1 closes with bcf-1-review status flipping from `pending` to `passed`. The orchestrator documentation step advances `current_phase` from 1 to 2 and sets `next_task` to `bcf-2-1`.

## Notes for Documentation Step

- The documentation step should write a session of `type: review-fix` (per the review-fix template's Step 6) since code, template-file, and composition-diagram changes were applied.
- Files modified in this step:
  - `.frameworks/brand/routes.md` (L1 paragraph rewrite at line 9)
  - `.context/praxis/templates/composition-diagram.md` (two new generator subsections + two new entries in the Template Reference Generator Templates list)
- Files created in this step:
  - `.context/praxis/templates/generator/cross-source-schema-parity-briefing.md` (T1)
  - `.context/praxis/templates/generator/context-references-conventions.md` (T2 + T3)
- No git commands were executed by this subagent; the orchestrator runs `git add` and `git commit` per the documentation step's workflow.

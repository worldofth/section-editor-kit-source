# Review-Fix Prompt — bcf-3-review: Phase 3

You are the review-fix step in the bcf-3-review pipeline. The review step has produced a report and the human-decision step has recorded scoping decisions across three categories (code findings, lessons, template catalogue). Your job is to execute the approved remediation honouring the human-decision scope.

This prompt adapts `.context/praxis/templates/review/review-fix.md`. Read that template's full flow at runtime if needed — this prompt names the Phase 3-specific touchpoints rather than re-stating the generic template.

## Working Directory

The working directory is `/data/projects/wp-component-editor/`. Prefix Bash commands with `cd /data/projects/wp-component-editor/ &&`.

## Honour the Human-Decision Scope

The human-decision handoff at `handoffs/human-decision-result.md` is the authoritative scope for this step. Read it before reading the review report — it tells you which findings were approved (Decision 1), which lesson recommendations were approved (Decision 2), and which template catalogue recommendations were approved (Decision 3).

Do NOT re-ask the human for scoping. The human-decision step has already decided. The review-fix template's own "Step 2 — Get Human Scoping Decisions" section was authored before the human-decision step existed as its own pipeline stage; honour the recorded decisions instead of re-running the dialogue.

If the human-decision handoff says Decision 1 was **APPROVE** with no review-fix needed for code, skip the code-remediation work and proceed only to lesson and template catalogue updates (if Decisions 2 and 3 approved any). If all three decisions were APPROVE-with-no-changes, the review-fix step is a no-op and you write a brief handoff noting that.

If the human-decision handoff says Decision 1 was **BLOCK**, set the relevant implementation task's status to `failed` via your handoff's intent field (typically `bcf-3-2` if the cross-source coverage-lens parity is structurally broken across multiple frameworks or `framework_category: verbal` slipped into Visual corpora, or `bcf-3-1` if a framework definition is missing required sections or one of the four canonical Gotcha framings is incomplete — read the review findings to identify the load-bearing task). Write the review-fix handoff noting the blocked state, and stop. The documentation step writes the failure to the task index.

## Step 1 — Read Context

1. Read the review report at `.context/praxis/specs/brand-creation-framework/reviews/phase-3-review.md`.
2. Read the human-decision handoff at `handoffs/human-decision-result.md`.
3. Read the lessons index at `.context/praxis/lessons/index.yaml` if Decision 2 has approved lesson changes.
4. Read `.context/praxis/templates/composition-diagram.md` if Decision 3 has approved template catalogue changes.
5. Read `.context/praxis/config/commands.json` for validation commands.

## Step 2 — Execute Code Remediation (if Decision 1 is REQUEST_CHANGES)

For each approved finding, apply the fix to the relevant deliverable. The two deliverable surfaces from Phase 3 are:

- `.frameworks/brand/templates/frameworks/{visual-slug}.md` (bcf-3-1) — nine Visual framework definitions
- `.frameworks/brand/templates/questions/{visual-slug}/index.yaml` + `.frameworks/brand/templates/questions/{visual-slug}/{question-id}.md` (bcf-3-2) — nine Visual corpora plus per-question detail files

Fixes must **replace** the problematic content, not add workarounds alongside it. A finding that says "sensorial-coherence Facilitator notes is missing the sonic-deferred mention" is fixed by adding the mention in the correct position, not by appending a parenthetical aside. A finding that says "a per-question detail file's `source:` cites generic attribution" is fixed by replacing the citation with a specific author + work + year. A finding that says "the inclusive-inputs corpus carries a WCAG-audit-framed question" is fixed by rewriting the question to surface the IDT-derived constraint at the principles stage, not by adding a caveat.

**Cross-source parity fixes are bi-directional**: if a finding identifies drift between a framework definition's Coverage map and a corpus's `coverage_lenses[]`, identify which source carries the canonical lens ids (per the live-files-win override: the framework definition is the canonical source for the corpus's `coverage_lenses[]`). Fix the corpus side unless the framework definition itself is the source of the drift (in which case fix the framework definition and re-run the corpus side's parity check).

**Four canonical Gotcha framings**: if a finding identifies a missing Gotcha framing in a Facilitator notes paragraph, the verbatim Anchor Facts from `tasks/bcf-3-1/generator/context-references.md` Surface 2 carry the canonical wording. Use those verbatim — do not paraphrase the Gotcha framings.

**`framework_category: verbal` slip**: if a finding identifies a slip in any Visual corpus, replace the value with `visual`. Verify no other slips remain via `rg -F 'framework_category: verbal' .frameworks/brand/templates/questions/{visual-slug}/index.yaml` for each of the nine Visual corpora — zero hits expected.

After applying fixes, re-run the load-bearing structural sweeps as a self-check:

```
cd /data/projects/wp-component-editor/ && ls .frameworks/brand/templates/frameworks/semiotic-positioning.md .frameworks/brand/templates/frameworks/aaker-visual-bridge.md .frameworks/brand/templates/frameworks/visual-spectra.md .frameworks/brand/templates/frameworks/reference-gathering.md .frameworks/brand/templates/frameworks/pattern-surfacing.md .frameworks/brand/templates/frameworks/distilled-principles.md .frameworks/brand/templates/frameworks/fixed-vs-variable-decomposition.md .frameworks/brand/templates/frameworks/sensorial-coherence.md .frameworks/brand/templates/frameworks/inclusive-inputs.md
cd /data/projects/wp-component-editor/ && rg -n '^# |^## ' .frameworks/brand/templates/frameworks/semiotic-positioning.md .frameworks/brand/templates/frameworks/aaker-visual-bridge.md .frameworks/brand/templates/frameworks/visual-spectra.md .frameworks/brand/templates/frameworks/reference-gathering.md .frameworks/brand/templates/frameworks/pattern-surfacing.md .frameworks/brand/templates/frameworks/distilled-principles.md .frameworks/brand/templates/frameworks/fixed-vs-variable-decomposition.md .frameworks/brand/templates/frameworks/sensorial-coherence.md .frameworks/brand/templates/frameworks/inclusive-inputs.md
cd /data/projects/wp-component-editor/ && rg -F 'A / not-A / B / not-B' .frameworks/brand/templates/frameworks/semiotic-positioning.md
cd /data/projects/wp-component-editor/ && rg -F 'motion' .frameworks/brand/templates/frameworks/sensorial-coherence.md
cd /data/projects/wp-component-editor/ && rg -F 'sonic' .frameworks/brand/templates/frameworks/sensorial-coherence.md
cd /data/projects/wp-component-editor/ && rg -F 'constraint' .frameworks/brand/templates/frameworks/inclusive-inputs.md
cd /data/projects/wp-component-editor/ && rg -F 'framework_category: visual' .frameworks/brand/templates/questions/semiotic-positioning/index.yaml .frameworks/brand/templates/questions/aaker-visual-bridge/index.yaml .frameworks/brand/templates/questions/visual-spectra/index.yaml .frameworks/brand/templates/questions/reference-gathering/index.yaml .frameworks/brand/templates/questions/pattern-surfacing/index.yaml .frameworks/brand/templates/questions/distilled-principles/index.yaml .frameworks/brand/templates/questions/fixed-vs-variable-decomposition/index.yaml .frameworks/brand/templates/questions/sensorial-coherence/index.yaml .frameworks/brand/templates/questions/inclusive-inputs/index.yaml
cd /data/projects/wp-component-editor/ && rg -F 'framework_category: verbal' .frameworks/brand/templates/questions/semiotic-positioning/index.yaml .frameworks/brand/templates/questions/aaker-visual-bridge/index.yaml .frameworks/brand/templates/questions/visual-spectra/index.yaml .frameworks/brand/templates/questions/reference-gathering/index.yaml .frameworks/brand/templates/questions/pattern-surfacing/index.yaml .frameworks/brand/templates/questions/distilled-principles/index.yaml .frameworks/brand/templates/questions/fixed-vs-variable-decomposition/index.yaml .frameworks/brand/templates/questions/sensorial-coherence/index.yaml .frameworks/brand/templates/questions/inclusive-inputs/index.yaml
cd /data/projects/wp-component-editor/ && rg -F 'sonic' .frameworks/brand/templates/questions/sensorial-coherence/
cd /data/projects/wp-component-editor/ && rg -F -e 'accessibility QA' -e 'WCAG audit' -e 'axe-core' -e 'Pa11y' .frameworks/brand/templates/questions/inclusive-inputs/
cd /data/projects/wp-component-editor/ && rg -F 'skipped-frameworks' .frameworks/brand/templates/frameworks/semiotic-positioning.md .frameworks/brand/templates/frameworks/aaker-visual-bridge.md .frameworks/brand/templates/frameworks/visual-spectra.md .frameworks/brand/templates/frameworks/reference-gathering.md .frameworks/brand/templates/frameworks/pattern-surfacing.md .frameworks/brand/templates/frameworks/distilled-principles.md .frameworks/brand/templates/frameworks/fixed-vs-variable-decomposition.md .frameworks/brand/templates/frameworks/sensorial-coherence.md .frameworks/brand/templates/frameworks/inclusive-inputs.md
```

The verbatim-grep sweeps must continue to return the expected results — the four canonical Gotcha framings appear in their files; each of the nine Visual corpora carries `framework_category: visual` and zero `verbal` slips; sensorial-coherence has no sonic content in questions; inclusive-inputs has no QA framing; `skipped-frameworks` returns zero hits.

If a code fix touched the `coverage_lenses[]` array in any corpus's index.yaml and the cross-source parity is back to clean, that is the load-bearing fix.

If a code fix touched the framework registry in `init/SKILL.md` File 1 (which is bcf-1-3's deliverable, not Phase 3's), do NOT make that edit — instead flag in the handoff that a finding in Phase 3 reveals a Phase 1 issue (the registry was wrong, or a Phase 3 deliverable's slug deviates from the registry). The orchestrator routes Phase-1-touching fixes back to bcf-1-review's re-review surface, not to a Phase 3 fix. Similarly, do NOT edit any Phase 2 deliverable (the nine Verbal framework definitions or the nine Verbal corpora) — Phase-2-touching fixes flow back to bcf-2-review, not through bcf-3-review.

## Step 3 — Apply Lesson Recommendation Changes (if Decision 2 approved any)

Apply approved lesson changes inline. The two-step pattern is:

- **Weight adjustments**: Edit `.context/praxis/lessons/index.yaml` to update the `weight` field on the named entry.
- **Summary rewrites**: Edit `.context/praxis/lessons/index.yaml` to update the `summary` field. Edit the corresponding `.context/praxis/lessons/{id}.md` detail file if the summary section needs updating.
- **Sub-discipline addition to an existing lesson**: Edit the detail file (e.g., `.context/praxis/lessons/cross-source-schema-parity.md`) to add the new sub-discipline at the appropriate position, with origin attribution to the Phase 3 evidence. Update the index.yaml summary if it should mention the new sub-discipline.
- **Deprecation**: Delete the `.context/praxis/lessons/{id}.md` file FIRST, then Edit `.context/praxis/lessons/index.yaml` to remove the entry and decrement `total_lessons`. The reverse-order discipline (edit highest-line entry first, then earlier entries, then the line-1 `total_lessons:` count) holds for multi-entry deletions.
- **New lessons**: Write `.context/praxis/lessons/{id}.md` first, then Edit `.context/praxis/lessons/index.yaml` to append the entry and increment `total_lessons`.

Apply each approved change. If Decision 2 was "Skip lesson changes", skip this step entirely.

Particular attention for Phase 3: if Decision 2 approved a sub-discipline addition to `cross-source-schema-parity` (e.g., a three-axis brand-spec pattern annotation naming bcf-1-3 + bcf-2-2 + bcf-3-2 as three demonstrations across init-template parity + Verbal corpus parity + Visual corpus parity), apply the edit to `.context/praxis/lessons/cross-source-schema-parity.md` and note the bcf-3-2 application as the third-demonstration evidence in the lesson's Validation paragraph.

## Step 4 — Apply Template Catalogue Changes (if Decision 3 approved any)

Apply approved template catalogue changes inline. For each approved recommendation:

- **Pattern additions**: Write the new pattern description to a new template file under `.context/praxis/templates/{category}/{name}.md`, or create a new section in `.context/praxis/templates/composition-diagram.md` under the appropriate category heading.
- **Pattern modifications**: Edit the existing pattern description in the template. Replace the old description entirely.
- **Pattern deprecations**: Remove the pattern from the catalogue with a brief note explaining why it was removed.

After applying each change, update `.context/praxis/templates/composition-diagram.md` to reflect template file additions, removals, or material applicability changes. The verification checklist in the template-catalogue section of the parent review-fix template applies — every file under `templates/` should have either a subsection in `composition-diagram.md` or be a documented sub-component.

If you made template changes but decided no `composition-diagram.md` update was needed, state explicitly in the handoff that the catalogue was reviewed and unchanged, and why.

Phase 3-specific candidates that may emerge from the review:

- A sharpening of `cross-source-schema-parity-briefing.md` or `context-references-conventions.md` if the review identifies a refinement worth codifying after three clean applications of each.
- A `Validation paragraph` update to `composition-diagram.md`'s description of `general.md` if the five clean applications of the parallel-file authoring shape (bcf-1-2 + bcf-2-1 + bcf-2-2 + bcf-3-1 + bcf-3-2) warrant a brief addition naming the recurring authoring shape.

## Step 5 — Validation

Run validation commands from `.context/praxis/config/commands.json`. For this Phase 3 work the deliverables are markdown / YAML only — `type-check`, `lint`, `test`, and `build` do not apply. Record the inapplicability in the review-fix handoff.

If validation commands DO apply (e.g., a Section 1 finding required editing a TypeScript file outside the Phase 3 scope), run them and record the results. If validation fails, fix the errors before declaring the review-fix step complete. Fix all validation errors encountered, including pre-existing ones not caused by the current fixes (per `test-failures-never-out-of-scope`).

## Step 6 — Progress Documentation

The documentation step that follows you will write the progress session. Your job in this step is to leave a clear handoff naming what was changed and why.

If you applied code fixes, lesson updates, or template catalogue updates, the documentation step will write a session of `type: review-fix`. If you applied no changes (APPROVE path), the documentation step will write a session of `type: review`.

## Step 7 — Write Review-Fix Handoff

Write your review-fix handoff to `handoffs/review-fix-result-{N}.md` using the format defined in `.context/praxis/templates/review/review-fix.md`.

```markdown
# Review Fix: Phase 3

## Findings Addressed
| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| C1: description | Critical | Fixed | what was changed |
| H1: description | High | Fixed | what was changed |
| M2: description | Medium | Fixed | what was changed |

## Deferred Findings
| Finding | Severity | Reason |
|---------|----------|--------|
| L3: description | Low | Human chose to skip |

## Lesson Changes Applied
- [list of lesson index changes made, e.g. weight adjustments, sub-discipline additions, new lessons, deprecations]

## Template Catalogue Changes Applied
- [list of pattern additions, modifications, or deprecations made to template files]
- Composition diagram sync: [describe how `templates/composition-diagram.md` was updated to reflect template file changes, or state "reviewed, no changes needed" with reasoning]

## Validation
N/A — markdown-only deliverables for Phase 3. If validation commands applied for any out-of-Phase-3 fix, record their results here.

## Re-Review Recommendation
[Recommend running a phase re-review to verify the remediation if changes were applied; recommend skipping if no changes were applied]
```

## What You Do NOT Do

- Do not modify deliverables that are NOT in the human-decision scope.
- Do not edit bcf-1-3's init SKILL framework registry — Phase 1 fixes flow back to bcf-1-review, not through bcf-3-review.
- Do not edit Phase 2 deliverables (bcf-2-1's nine Verbal framework definitions or bcf-2-2's nine Verbal corpora) — Phase 2 fixes flow back to bcf-2-review, not through bcf-3-review.
- Do not run git commands that modify state (`git add`, `git commit`, `git push`, `git reset`). The orchestrator handles commits.
- Do not write the progress session — that is the documentation step's job.
- Do not update the task index status — that is the documentation step's job (it reads `task_status_intent` from your handoff).
- Do not re-ask the human for scoping — the human-decision step already decided.
- Do not spawn sub-agents.

# Review-Fix Prompt — bcf-2-review: Phase 2

You are the review-fix step in the bcf-2-review pipeline. The review step has produced a report and the human-decision step has recorded scoping decisions across three categories (code findings, lessons, template catalogue). Your job is to execute the approved remediation honouring the human-decision scope.

This prompt adapts `.context/praxis/templates/review/review-fix.md`. Read that template's full flow at runtime if needed — this prompt names the Phase 2-specific touchpoints rather than re-stating the generic template.

## Working Directory

The working directory is `/data/projects/wp-component-editor/`. Prefix Bash commands with `cd /data/projects/wp-component-editor/ &&`.

## Honour the Human-Decision Scope

The human-decision handoff at `handoffs/human-decision-result.md` is the authoritative scope for this step. Read it before reading the review report — it tells you which findings were approved (Decision 1), which lesson recommendations were approved (Decision 2), and which template catalogue recommendations were approved (Decision 3).

Do NOT re-ask the human for scoping. The human-decision step has already decided. The review-fix template's own "Step 2 — Get Human Scoping Decisions" section was authored before the human-decision step existed as its own pipeline stage; honour the recorded decisions instead of re-running the dialogue.

If the human-decision handoff says Decision 1 was **APPROVE** with no review-fix needed for code, skip the code-remediation work and proceed only to lesson and template catalogue updates (if Decisions 2 and 3 approved any). If all three decisions were APPROVE-with-no-changes, the review-fix step is a no-op and you write a brief handoff noting that.

If the human-decision handoff says Decision 1 was **BLOCK**, set the relevant implementation task's status to `failed` via your handoff's intent field (typically `bcf-2-2` if the cross-source coverage-lens parity is structurally broken across multiple frameworks, or `bcf-2-1` if a framework definition is missing required sections or the voice-system five-lens consolidation is incomplete — read the review findings to identify the load-bearing task). Write the review-fix handoff noting the blocked state, and stop. The documentation step writes the failure to the task index.

## Step 1 — Read Context

1. Read the review report at `.context/praxis/specs/brand-creation-framework/reviews/phase-2-review.md`.
2. Read the human-decision handoff at `handoffs/human-decision-result.md`.
3. Read the lessons index at `.context/praxis/lessons/index.yaml` if Decision 2 has approved lesson changes.
4. Read `.context/praxis/templates/composition-diagram.md` if Decision 3 has approved template catalogue changes.
5. Read `.context/praxis/config/commands.json` for validation commands.

## Step 2 — Execute Code Remediation (if Decision 1 is REQUEST_CHANGES)

For each approved finding, apply the fix to the relevant deliverable. The two deliverable surfaces from Phase 2 are:

- `.frameworks/brand/templates/frameworks/{slug}.md` (bcf-2-1) — nine framework definitions
- `.frameworks/brand/templates/questions/{slug}/index.yaml` + `.frameworks/brand/templates/questions/{slug}/{question-id}.md` (bcf-2-2) — nine corpora plus per-question detail files

Fixes must **replace** the problematic content, not add workarounds alongside it. A finding that says "voice-system corpus's `coverage_lenses` is missing `context-tone-map`" is fixed by adding the missing lens id in the correct position in the array, not by appending it with a note. A finding that says "a per-question detail file's `source:` cites generic attribution" is fixed by replacing the citation with a specific author + work + year.

**Cross-source parity fixes are bi-directional**: if a finding identifies drift between a framework definition's Coverage map and a corpus's `coverage_lenses[]`, identify which source carries the canonical lens ids (per the live-files-win override: the framework definition is the canonical source for the corpus's `coverage_lenses[]`). Fix the corpus side unless the framework definition itself is the source of the drift (in which case fix the framework definition and re-run the corpus side's parity check).

After applying fixes, re-run the load-bearing structural sweeps as a self-check:

```
cd /data/projects/wp-component-editor/ && ls .frameworks/brand/templates/frameworks/*.md
cd /data/projects/wp-component-editor/ && rg -n '^# |^## ' .frameworks/brand/templates/frameworks/*.md
cd /data/projects/wp-component-editor/ && rg -F 'concepts-vocabulary' .frameworks/brand/templates/frameworks/voice-system.md .frameworks/brand/templates/questions/voice-system/index.yaml
cd /data/projects/wp-component-editor/ && rg -F 'verbosity-rhythm' .frameworks/brand/templates/frameworks/voice-system.md .frameworks/brand/templates/questions/voice-system/index.yaml
cd /data/projects/wp-component-editor/ && rg -F 'grammar-punctuation' .frameworks/brand/templates/frameworks/voice-system.md .frameworks/brand/templates/questions/voice-system/index.yaml
cd /data/projects/wp-component-editor/ && rg -F 'spectra-positions' .frameworks/brand/templates/frameworks/voice-system.md .frameworks/brand/templates/questions/voice-system/index.yaml
cd /data/projects/wp-component-editor/ && rg -F 'context-tone-map' .frameworks/brand/templates/frameworks/voice-system.md .frameworks/brand/templates/questions/voice-system/index.yaml
cd /data/projects/wp-component-editor/ && rg -F 'framework_category: verbal' .frameworks/brand/templates/questions/*/index.yaml
cd /data/projects/wp-component-editor/ && rg -F 'skipped-frameworks' .frameworks/brand/templates/frameworks/ .frameworks/brand/templates/questions/
```

The verbatim-grep sweeps must continue to return the expected results — the voice-system five lenses appear in both files; each of the nine corpora carries `framework_category: verbal`; `skipped-frameworks` returns zero hits.

If a code fix touched the `coverage_lenses[]` array in any corpus's index.yaml and the cross-source parity is back to clean, that is the load-bearing fix.

If a code fix touched the framework registry in `init/SKILL.md` File 1 (which is bcf-1-3's deliverable, not Phase 2's), do NOT make that edit — instead flag in the handoff that a finding in Phase 2 reveals a Phase 1 issue (the registry was wrong, or a Phase 2 deliverable's slug deviates from the registry). The orchestrator routes Phase-1-touching fixes back to bcf-1-review's re-review surface, not to a Phase 2 fix.

## Step 3 — Apply Lesson Recommendation Changes (if Decision 2 approved any)

Apply approved lesson changes inline. The two-step pattern is:

- **Weight adjustments**: Edit `.context/praxis/lessons/index.yaml` to update the `weight` field on the named entry.
- **Summary rewrites**: Edit `.context/praxis/lessons/index.yaml` to update the `summary` field. Edit the corresponding `.context/praxis/lessons/{id}.md` detail file if the summary section needs updating.
- **Sub-discipline addition to an existing lesson**: Edit the detail file (e.g., `.context/praxis/lessons/cross-source-schema-parity.md`) to add the new sub-discipline at the appropriate position, with origin attribution to the Phase 2 evidence. Update the index.yaml summary if it should mention the new sub-discipline.
- **Deprecation**: Delete the `.context/praxis/lessons/{id}.md` file FIRST, then Edit `.context/praxis/lessons/index.yaml` to remove the entry and decrement `total_lessons`. The reverse-order discipline (edit highest-line entry first, then earlier entries, then the line-1 `total_lessons:` count) holds for multi-entry deletions.
- **New lessons**: Write `.context/praxis/lessons/{id}.md` first, then Edit `.context/praxis/lessons/index.yaml` to append the entry and increment `total_lessons`.

Apply each approved change. If Decision 2 was "Skip lesson changes", skip this step entirely.

Particular attention for Phase 2: if Decision 2 approved a sub-discipline addition to `cross-source-schema-parity` (e.g., a "predecessor-Coverage-map → corpus-coverage_lenses" worked-example annotation or a "two-axis briefing" pattern when the parity covers both a schema and a peer-deliverable surface), apply the edit to `.context/praxis/lessons/cross-source-schema-parity.md` and note the bcf-2-2 application as the second-demonstration evidence in the lesson's Validation paragraph.

## Step 4 — Apply Template Catalogue Changes (if Decision 3 approved any)

Apply approved template catalogue changes inline. For each approved recommendation:

- **Pattern additions**: Write the new pattern description to a new template file under `.context/praxis/templates/{category}/{name}.md`, or create a new section in `.context/praxis/templates/composition-diagram.md` under the appropriate category heading.
- **Pattern modifications**: Edit the existing pattern description in the template. Replace the old description entirely.
- **Pattern deprecations**: Remove the pattern from the catalogue with a brief note explaining why it was removed.

After applying each change, update `.context/praxis/templates/composition-diagram.md` to reflect template file additions, removals, or material applicability changes. The verification checklist in the template-catalogue section of the parent review-fix template applies — every file under `templates/` should have either a subsection in `composition-diagram.md` or be a documented sub-component.

If you made template changes but decided no `composition-diagram.md` update was needed, state explicitly in the handoff that the catalogue was reviewed and unchanged, and why.

Phase 2-specific candidates that may emerge from the review:

- A new `parallel-static-content.md` generator template if the review identifies the nine-parallel-file authoring shape (recurring in Phases 3 and 4 with similar shapes) as warranting a catalogue entry. Note that one Phase-2 application is one data point — the human-decision step may legitimately defer this to Phase 3 confirmation.
- A sharpening of `cross-source-schema-parity-briefing.md` if the review identifies a two-axis briefing pattern (one axis = canonical schema; second axis = peer-deliverable surface) worth codifying. Bcf-1-3 + bcf-2-2 are two applications; if the human approves, codify the two-axis variant with both as worked examples.

## Step 5 — Validation

Run validation commands from `.context/praxis/config/commands.json`. For this Phase 2 work the deliverables are markdown / YAML only — `type-check`, `lint`, `test`, and `build` do not apply. Record the inapplicability in the review-fix handoff.

If validation commands DO apply (e.g., a Section 1 finding required editing a TypeScript file outside the Phase 2 scope), run them and record the results. If validation fails, fix the errors before declaring the review-fix step complete. Fix all validation errors encountered, including pre-existing ones not caused by the current fixes (per `test-failures-never-out-of-scope`).

## Step 6 — Progress Documentation

The documentation step that follows you will write the progress session. Your job in this step is to leave a clear handoff naming what was changed and why.

If you applied code fixes, lesson updates, or template catalogue updates, the documentation step will write a session of `type: review-fix`. If you applied no changes (APPROVE path), the documentation step will write a session of `type: review`.

## Step 7 — Write Review-Fix Handoff

Write your review-fix handoff to `handoffs/review-fix-result-{N}.md` using the format defined in `.context/praxis/templates/review/review-fix.md`.

```markdown
# Review Fix: Phase 2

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
N/A — markdown-only deliverables for Phase 2. If validation commands applied for any out-of-Phase-2 fix, record their results here.

## Re-Review Recommendation
[Recommend running a phase re-review to verify the remediation if changes were applied; recommend skipping if no changes were applied]
```

## What You Do NOT Do

- Do not modify deliverables that are NOT in the human-decision scope.
- Do not edit bcf-1-3's init SKILL framework registry — Phase 1 fixes flow back to bcf-1-review, not through bcf-2-review.
- Do not run git commands that modify state (`git add`, `git commit`, `git push`, `git reset`). The orchestrator handles commits.
- Do not write the progress session — that is the documentation step's job.
- Do not update the task index status — that is the documentation step's job (it reads `task_status_intent` from your handoff).
- Do not re-ask the human for scoping — the human-decision step already decided.
- Do not spawn sub-agents.

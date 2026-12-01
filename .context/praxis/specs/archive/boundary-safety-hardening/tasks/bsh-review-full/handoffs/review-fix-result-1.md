# Review-Fix Result — bsh-review-full: Full-spec review, boundary-safety-hardening

**Task**: bsh-review-full (phase 999) — conditional review-fix invoked solely for the approved Decision 3 T1 template-catalogue change.
**Scope source**: `handoffs/human-decision-result-1.md` (authoritative). Decision 1 APPROVE (no code remediation); Decision 2 null (no lesson changes); Decision 3 T1 Approve (the only work item).
**Date**: 2026-06-29

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| L1 — `section_path` reuses generic `rest_invalid_param` code | Low | Not actioned (out of scope by decision) | Decision 1 APPROVE explicitly did NOT scope L1 for fixing. No production code touched. |
| L2 — N=3 throwing-repo test-helper duplication | Low | Not actioned (out of scope by decision) | Decision 1 APPROVE explicitly did NOT scope L2 for fixing. Informational; no observed drift. No production code or test touched. |

No Critical / High / Medium code findings existed. No production source file or test was modified — consistent with Decision 1 APPROVE.

## Deferred Findings

L1 and L2 remain open as deferrable Lows, carried from Phase 1, explicitly out of scope per the human-decision gate. No new deferrals introduced.

## Lesson Changes Applied

None. Decision 2 was a null result — no new lessons, weight adjustments, summary rewrites, deprecations, or merges. `lessons/index.yaml` left unchanged (`total_lessons: 61`).

## Template Catalogue Changes Applied (Decision 3 — T1)

Formalised the recurring "self-contained prompt + annotated runtime-read list + empty `context` array" authoring pattern (observed across all three implementation tasks bsh-1-1 / bsh-2-1 / bsh-3-1) as a named subsection under `## Context` in each of the three generator templates that hosted the pattern:

1. **`templates/generator/coordinated-fix.md`** — added `### Self-contained prompt with runtime-read list (empty `context` array)` immediately after the Predecessor Output subsection. Directs: read every listed file at session start, locate by annotated identifier (not line number), treat the live file as authoritative over quoted excerpts, begin immediately without waiting for staged `context/` snapshots. Cross-refs `handoff-runtime-read` (weight 5) and the empty-vs-staged disambiguation.

2. **`templates/generator/general.md`** — added `### Self-Contained Prompt with Runtime-Read List (empty `context` array)` after the schema-marker / line-number-drift block. Same four directives, cross-referencing the existing line-number-drift discipline and the "static context declined for canonical project files" guidance later in the template (the runtime-read side of the same discipline).

3. **`templates/generator/react-component.md`** — added `### Self-Contained Prompt with Runtime-Read List (empty `context` array)` at the close of the `## Context` section. Same four directives, with identifier examples adapted to React (component / hook / prop-chain / test name) and a cross-ref to the existing "walk the actual component tree before threading props" discipline.

All three subsections are behaviour-neutral (they describe how to interpret an authoring shape the templates already received per-task), consistent in structure and wording, and each anchors to `handoff-runtime-read` (weight 5).

### Composition-diagram sync note

`templates/composition-diagram.md` was updated in the same pass per the "always inline" catalogue-sync rule. For each of the three templates, BOTH required surfaces were updated:

- **Per-template H3 "What it contains" subsection** (`### `generator/coordinated-fix.md``, `### `generator/general.md``, `### `generator/react-component.md``) — appended an "As of the bsh-review-full update (full-spec T1) …" sentence describing the new subsection.
- **`## Template Reference` list entry** — appended the matching one-sentence T1 note to each of the three list items.

The file's H3 conventions were honoured: backtick-wrapped file paths in headings/list items, and the subsection-list agreement invariant (every touched subsection has a matching Template Reference note). No new template file was added, renamed, or removed — only three existing templates were materially changed, and each received its paired subsection + reference update. Verified: 6 "bsh-review-full update" mentions in composition-diagram.md (3 subsection + 3 reference), and the named subsection present in all three generator templates.

## Validation Result

Markdown/template-only change; no code surface touched, so no mechanical gate (`make test` / TS gate) is required per the prompt's validation rules. `git status` confirms the only modified files are the four templates (`composition-diagram.md` + the three generators) plus this task's handoff artefacts — no production source (`RestController.php`, `ConfigFileManager.php`, `MassMigrationPage.tsx`) or test file appears in the diff. Edits re-read for correctness: all three template subsections are consistent, each cross-reference points at a real sibling section, and the composition-diagram subsection/reference pairs agree.

## Recommendation

Re-review is optional given the change is a behaviour-neutral, scope-decided template formalisation with no code impact. The spec is ready for the documentation step to record the clean pass and close (`next_task: bsh-final`). No task should be marked `failed`.

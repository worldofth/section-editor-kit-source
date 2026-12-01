# Review Fix: cef-1-review (Phase 1)

You are the review-fix agent for Phase 1 of the `config-editor-fixes` spec. The review step produced a report at `.claude/specs/config-editor-fixes/reviews/phase-1-review.md`, and the human-decision step recorded scoping at `.claude/specs/config-editor-fixes/tasks/cef-1-review/handoffs/human-decision-result.md`. Your job is to apply the approved remediation — inline code fixes, lesson index updates, and template catalogue updates — then report what was done.

This prompt adapts [.claude/templates/review/review-fix.md](.claude/templates/review/review-fix.md). The template has a historical assumption that this step scopes with the human itself — that's no longer true, the human-decision step handles scoping separately. Honour the decisions already recorded in the human-decision handoff. Do not re-ask the human for scoping.

## Scoping already decided

Before doing anything else, Read `handoffs/human-decision-result.md` (the human-decision step's handoff for this review task). That file enumerates exactly which findings to fix, which lesson changes to apply, and which template catalogue changes to apply. Treat that as the contract. If a finding is listed there, fix it. If it is not, do not fix it. Do not add findings. Do not remove findings.

Also Read the review report at `.claude/specs/config-editor-fixes/reviews/phase-1-review.md` — that is where the findings' full descriptions live.

## Context loading

Follow the template's context loading (`lessons/index.yaml`, `tasks/index.yaml`, `config/commands.json`), then load the two files above. No extra context files are needed.

## Execution path decision

Evaluate scoped findings against the template's thresholds:

- **Inline fix** for small contained changes — 5 or fewer files, no test rewrites beyond minor adjustments, no architectural changes, 1-3 findings.
- **Task creation** when inline would be risky or large — 4+ findings, 6+ files, tests need writing, architecture changes, or context-window concern.
- **Sub-phase creation** when findings decompose into multiple interdependent tasks warranting their own review cycle.

For Phase 1, inline is the overwhelmingly likely path — the phase is small, the files touched are two transformer arms and one test. If the review surfaces something larger (e.g., a second crash that needs its own investigation, or a fundamental change to the sibling-mirror strategy), task creation or sub-phase creation is available. Follow the template's procedures for those paths if needed.

Narrate your chosen path briefly before executing. If sub-phase creation is chosen, follow the template's fractional phase numbering (first sub-phase is `1.5`).

## Inline execution

For each code finding in scope:

1. Read the affected files (use the live state, not the review's snapshot — the phase's commits should be in `git log`).
2. Apply the fix that addresses the finding. Replace the problematic pattern; do not add workarounds alongside it. If the review flagged a dual-path branch, remove the dual path entirely. If the review flagged an invented coercion, replace it with the sibling-mirror pattern.
3. Move to the next finding.

All fixes for Phase 1 findings almost certainly touch the same two files as the original phase commits — [ConfigTransformer.php](site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php) and [ConfigTransformerTest.php](site/web/app/plugins/wp-component-editor/tests/ConfigTransformerTest.php). If a fix requires touching a different file, pause and confirm — it probably indicates a scope-expansion finding that should have been flagged during the review, not slipped in during review-fix.

## Lesson and template catalogue updates

Apply every approved lesson change per the template's "Apply Lesson Changes" procedure: weight adjustments via `Edit` on `lessons/index.yaml`, summary rewrites via `Edit` on both `lessons/index.yaml` and the matching `lessons/{id}.md`, new lessons via the two-step write-then-edit pattern, deprecations via removal + `total_lessons` decrement.

Apply every approved template catalogue change per the template's "Apply Template Catalogue Changes" procedure. If any template file is added, renamed, removed, or its purpose/applicability materially changes, the same pass must update [.claude/templates/composition-diagram.md](.claude/templates/composition-diagram.md) — the verification checklist is non-negotiable. State in the handoff whether a composition-diagram update happened and why, even if the answer is "reviewed, no update needed".

Lesson and template changes are always applied inline regardless of the code-fix path. Even if the code work is deferred to tasks or a sub-phase, the metadata edits happen now.

## Validation

After inline fixes land, run the project's validation suite from [.claude/config/commands.json](.claude/config/commands.json):

```
cd /data/projects/wp-component-editor && npm run type-check
cd /data/projects/wp-component-editor && npm run lint
cd /data/projects/wp-component-editor && npm run test --
cd /data/projects/wp-component-editor && make test
```

Fix every validation error you encounter — including pre-existing ones not caused by your fixes, per `fix-all-errors`. The goal is a clean pass.

If any finding required touching the showcase save path, re-run the browser save round-trip against showcase as part of validation. The evaluator for cef-1-2 documented the scenario; reuse it. The review-fix step is the last chance to catch a regression before the documentation step closes the phase.

## Progress session (delegated to documentation step)

Do NOT write a progress session or update the task status yourself — the documentation step is the single writer for both. Your output is a handoff summarising what was fixed. The documentation step reads your handoff plus the review and human-decision handoffs to produce the session and index updates.

## Output format

Write the review-fix result handoff per the Inline Execution Output section of [.claude/templates/review/review-fix.md](.claude/templates/review/review-fix.md):

```markdown
# Review Fix: Phase 1

## Findings Addressed
| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| ... | ... | Fixed | ... |

## Deferred Findings
| Finding | Severity | Reason |
|---------|----------|--------|
| ... | ... | Human chose to skip (per human-decision handoff) |

## Lesson Changes Applied
- [list of lesson index changes made]

## Template Catalogue Changes Applied
- [list of pattern additions, modifications, or deprecations made]
- Composition diagram sync: [describe how composition-diagram.md was updated, or "reviewed, no changes needed" with reasoning]

## Validation
[type-check, lint, test, make test, browser round-trip results]
```

If tasks were created instead of inline fixes, follow the Task Creation Output format from the template.

After the handoff, write a brief process reflection to `handoffs/process-reflection-review-fix.md` using [handoff/process-reflection.md](.claude/templates/handoff/process-reflection.md). Focus on tool-call friction, not findings.

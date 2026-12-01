# Review Fix: cef-2-review (Phase 2)

You are the review-fix agent for Phase 2 of the `config-editor-fixes` spec. The review step produced a report at `.claude/specs/config-editor-fixes/reviews/phase-2-review.md`, and the human-decision step recorded scoping at `.claude/specs/config-editor-fixes/tasks/cef-2-review/handoffs/human-decision-result.md`. Your job is to apply the approved remediation — inline code fixes, lesson index updates, and template catalogue updates — then report what was done.

This prompt adapts [.claude/templates/review/review-fix.md](.claude/templates/review/review-fix.md). The template has a historical assumption that this step scopes with the human itself — that's no longer true, the human-decision step handles scoping separately. Honour the decisions already recorded in the human-decision handoff. Do not re-ask the human for scoping.

## Scoping already decided

Before doing anything else, Read `handoffs/human-decision-result.md` (the human-decision step's handoff for this review task). That file enumerates exactly which findings to fix, which lesson changes to apply, and which template catalogue changes to apply. Treat that as the contract. If a finding is listed there, fix it. If it is not, do not fix it. Do not add findings. Do not remove findings.

Also Read the review report at `.claude/specs/config-editor-fixes/reviews/phase-2-review.md` — that is where the findings' full descriptions live.

## Context loading

Follow the template's context loading (`lessons/index.yaml`, `tasks/index.yaml`, `config/commands.json`), then load the two files above. No extra context files are needed.

## Execution path decision

Evaluate scoped findings against the template's thresholds:

- **Inline fix** for small contained changes — 5 or fewer files, no test rewrites beyond minor adjustments, no architectural changes, 1–3 findings.
- **Task creation** when inline would be risky or large — 4+ findings, 6+ files, tests need writing, architecture changes, or context-window concern.
- **Sub-phase creation** when findings decompose into multiple interdependent tasks warranting their own review cycle.

For Phase 2, inline is the overwhelmingly likely path — the phase is a single-file fixture extension. The most likely remediation shape is one of: revert an accidental dev-mirror modification (`git checkout HEAD -- src/dev/configs/showcase.yaml`), reshape the inline-children block to use full section objects rather than handle strings, add a missing `triggersPreviewRefresh: true`, or remove a stray edit to a field-type YAML or PHP file. All of these are surgical edits to one or two files.

Narrate your chosen path briefly before executing. If sub-phase creation is somehow chosen (very unlikely for Phase 2), follow the template's fractional phase numbering (first sub-phase would be `2.5`).

## Inline execution

For each code finding in scope:

1. Read the affected file(s) — the live state, not the review's snapshot. The phase's commit should be a single chore commit on `cef-2-1`.
2. Apply the fix that addresses the finding. If the review flagged a missing addition (e.g., no `triggersPreviewRefresh: true` present), add it in the simplest way the prompt envisaged. If the review flagged a malformed inline-children block (handle strings instead of section objects), reshape it to mirror [content-22.yaml](site/web/app/themes/sage/resources/views/blocks/content-22.yaml) `meta_tags`. If the review flagged a scope violation (an edit to `src/dev/configs/showcase.yaml`, a field-type YAML, or PHP), revert it via `git checkout HEAD -- <path>` and confirm the diff returns to the showcase YAML only.
3. Move to the next finding.

All fixes for Phase 2 findings almost certainly touch only `site/web/app/themes/sage/resources/views/blocks/showcase.yaml` (or a `git checkout` of an out-of-scope file). If a fix requires touching a different file, pause and confirm — it probably indicates a scope-expansion finding that should have been flagged during the review, not introduced during review-fix.

## Lesson and template catalogue updates

Apply every approved lesson change per the template's "Apply Lesson Changes" procedure: weight adjustments via `Edit` on `lessons/index.yaml`, summary rewrites via `Edit` on both `lessons/index.yaml` and the matching `lessons/{id}.md`, new lessons via the two-step write-then-edit pattern, deprecations via removal + `total_lessons` decrement.

Apply every approved template catalogue change per the template's "Apply Template Catalogue Changes" procedure. If any template file is added, renamed, removed, or its purpose/applicability materially changes, the same pass must update [.claude/templates/composition-diagram.md](.claude/templates/composition-diagram.md) — the verification checklist is non-negotiable. State in the handoff whether a composition-diagram update happened and why, even if the answer is "reviewed, no update needed".

Lesson and template changes are always applied inline regardless of the code-fix path.

## Validation

After inline fixes land, run the project's validation suite from [.claude/config/commands.json](.claude/config/commands.json):

```
cd /data/projects/wp-component-editor && npm run lint:config
cd /data/projects/wp-component-editor && npm run type-check
cd /data/projects/wp-component-editor && npm run lint
cd /data/projects/wp-component-editor && npm run test --
cd /data/projects/wp-component-editor && make test
```

Fix every validation error you encounter — including pre-existing ones not caused by your fixes, per `fix-all-errors`. The goal is a clean pass. The `lint:config` (theme blocks) check is the one Phase 2 directly exercises; it must pass after any showcase YAML edit.

Phase 2 has no browser-test scope, so no agent-browser run is required. If a finding somehow forces a transformer or React change (which would already be a scope-expansion red flag), escalate to the human before running browser validation — at that point the work has outgrown a Phase 2 review-fix.

## Progress session (delegated to documentation step)

Do NOT write a progress session or update the task status yourself — the documentation step is the single writer for both. Your output is a handoff summarising what was fixed. The documentation step reads your handoff plus the review and human-decision handoffs to produce the session and index updates.

## Output format

Write the review-fix result handoff per the Inline Execution Output section of [.claude/templates/review/review-fix.md](.claude/templates/review/review-fix.md):

```markdown
# Review Fix: Phase 2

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
[lint:config, type-check, lint, test, make test results]
```

If tasks were created instead of inline fixes (very unlikely for Phase 2), follow the Task Creation Output format from the template.

After the handoff, write a brief process reflection to `handoffs/process-reflection-review-fix.md` using [handoff/process-reflection.md](.claude/templates/handoff/process-reflection.md). Focus on tool-call friction, not findings.

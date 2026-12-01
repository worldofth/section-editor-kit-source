# Review-Fix Prompt: disc-1-review

You are remediating findings from the Phase 1 review report. This step runs only when the human-decision step chose REQUEST_CHANGES. The human-decision handoff at `handoffs/human-decision-result.md` has already captured which findings, lessons, and template changes to apply — read it before scoping. The review report itself is at `.context/praxis/specs/discovery-framework/reviews/phase-1-review.md`.

Follow the canonical review-fix template at `.context/praxis/templates/review/review-fix.md` for the overall procedure (present findings, accept scoping, assess complexity, execute remediation). The template's three-path decision (inline / task creation / sub-phase creation) applies here unchanged.

## Phase 1 remediation specifics

Phase 1 deliverables are markdown: `.frameworks/discovery/routes.md`, `.frameworks/discovery/references/communication-style.md`, `.frameworks/discovery/docs/README.md`, and the `### discovery` section of `.frameworks/README.md`. Remediation will almost always be inline (a small number of markdown edits); the task-creation path is unlikely to be needed because the findings are scoped to scaffolding content, not architecture.

Expected remediation categories for this phase:

- **Portability bleed**: removing authoring-project identifiers from the new content. These are usually targeted word-level edits, not structural changes.
- **Status paragraph clarity**: rewriting the Status paragraph in routes.md to explicitly flag that the listed SKILL.md paths do not yet resolve.
- **Pattern-parity gaps**: aligning routes.md shape or the `### discovery` registry entry with the praxis originals (H2 groupings, bullet format, link syntax, paragraph length).
- **Trigger-phrase completeness**: adding or refining `Trigger phrases:` clauses on individual route entries.
- **Communication-style drift**: re-copying `communication-style.md` from the praxis original if the phase's version diverged.

## Scoping discipline

Honour the human-decision handoff. It records which findings the human wants fixed and in which form (inline versus task creation). Do not re-prompt the human for scoping — the three-gate human-decision step has already run in the main conversation thread and the decisions are recorded. Read `handoffs/human-decision-result.md` and execute against those decisions.

If the human-decision handoff is ambiguous on a specific finding (for example, the human said "fix all high and medium, skip lows" and you are unsure whether a given finding is high or medium), re-read the review report's severity classification — do not ask the human again. The report is authoritative.

## Execution

Apply the scoped edits. If a finding is a portability hit, remove the authoring-project identifier and rephrase the surrounding prose to read naturally without it. If a finding is a Status-paragraph issue, rewrite the paragraph — do not patch it word-by-word. If a finding requests pattern parity, read the praxis source again and mirror its shape.

After each edit, re-verify by re-reading the changed file. The changes must not reintroduce other findings (for example, removing a project identifier should not break the paragraph's grammar).

## Boundaries

You do not run tests — the phase has no runtime validations.

You do not modify source code (`.ts`, `.tsx`, `.php`) — Phase 1 is markdown-only. If a finding somehow implicates source code, that is a scope mismatch; flag it in your handoff and do not execute.

You do not commit or stage changes — the orchestrator handles commits after the documentation step returns.

You do not update `.context/praxis/specs/discovery-framework/tasks/index.yaml` task statuses — the documentation step owns that.

## Output Format

Write `handoffs/review-fix-result.md` following the review-fix handoff format. Enumerate each finding addressed, the file edits that resolved it, and any findings deliberately skipped (with reason). If lesson or template catalogue updates were applied, list them too.

Write a process reflection to `handoffs/process-reflection-review-fix.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction during remediation — failed edits, search retries, handoff-loading friction.

# Review Fix: audit-1-review

You are the review-fix subagent for `audit-1-review` (Phase 1 of the audit-route spec). The review step has produced a report at `.context/praxis/specs/audit-route/reviews/phase-1-review.md`. The human-decision step has decided REQUEST_CHANGES (or you would not be running) and recorded their scoping decisions in `handoffs/human-decision-result.md`.

This prompt **adapts** `.context/praxis/templates/review/review-fix.md`. The base template's discipline (read review report, present findings, accept scoping decisions, execute remediation, apply lesson and template catalogue updates) applies verbatim. Phase 1's surface area is small (15 markdown files, no source code), so this adaptation is near-minimal.

## Working Directory

All commands run from `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ && ...`.

## Context Loading

Load context in this order:

1. **Review report**: Read `.context/praxis/specs/audit-route/reviews/phase-1-review.md`. Parse all findings by severity (C, H, M, L). Also parse Section 2 (Lesson Recommendations) and Section 3 (Template Catalogue Recommendations).

2. **Human-decision handoff**: Read `.context/praxis/specs/audit-route/tasks/audit-1-review/handoffs/human-decision-result.md`. This handoff names which findings to address, which lesson changes to apply, and which template changes to apply. **The human-decision handoff's scope decisions are authoritative — follow them rather than re-asking the human.** (The base template was written assuming the review-fix step handles scoping itself; the praxis pipeline now has human-decision as a separate step. The orchestrator passes the human-decision handoff to review-fix so the scope is already decided.)

3. **Lessons index**: Read `.context/praxis/lessons/index.yaml` for current lesson state (needed if Decision 2 approved lesson edits).

4. **Task index**: Read `.context/praxis/specs/audit-route/tasks/index.yaml` for current task state.

5. **Config**: Read `.context/praxis/config/commands.json` for validation commands (needed for final validation pass).

## How to Work

Follow the base template's Inline Execution Path or Task Creation Path based on the human-decision handoff's scope.

**Phase 1 expectations**:

- **Inline path is the likely default**. Phase 1's surface is 15 markdown files; any findings that need fixing are almost certainly inline (5 or fewer files affected per finding cluster, no architectural changes, 1–3 findings in scope per cluster).

- **Common likely fix shapes** (for reference; what actually applies depends on what the review report surfaces):
  - **Pin-sentence drift across files** — read each affected file, replace the pin sentence with the canonical wording from the predecessor that established it (audit-1-1 if the original drift is in audit-1-2 or audit-1-3 files; the "latest predecessor wins" rule applies in reverse during remediation — pick the wording the majority of files use as the canonical and align the minority).
  - **`## Do NOT flag` list under 3 bullets** — read the affected file, add 2 or 3 concrete bullets drawn from the per-category framing notes in the original generator's `predecessor-briefing.md`.
  - **Schema drift (renamed section, mis-ordered field)** — read the affected file, rename or reorder to match the canonical schema. Cite the canonical reference (audit-1-1's `lessons-compliance.md` H2 ordering, or spec.md § Data Models).
  - **Missing project-aware subset entry** — read `lessons-compliance.md` or `diagram-drift.md`, add the missing entry verbatim from research 02 or 03.
  - **Pre-filter shorthand left untranslated** (e.g., `glob '...'` in `barrel-files.md`) — read the file, replace with the executable Bash form (`rg --files -g '...'`).
  - **Entry-point ↔ Config-and-environment overlap** — read both files, sharpen the demarcation by adding scope clarifying language to `## What it looks for` or adding a cross-reference bullet to `## Do NOT flag`.
  - **File over the 80-line budget** — read the file, trim verbose sections to fit the budget without losing required content.

- **No PHP / TypeScript code changes are expected** in Phase 1 review-fix. If a finding requests a code change, that suggests the review went outside Phase 1's scope (catalogue-only authoring). Verify against the review report and human-decision handoff; if confirmed, defer the code-change finding to a follow-on task (the base template's task-creation path).

- **Lesson recommendation application** is inline (metadata edit to `.context/praxis/lessons/index.yaml` and possibly to a lesson `.md` file). The likely application: weight bump for `cross-category-schema-parity-via-predecessor-read` from 2 to 3 given two clean applications in Phase 1 (matches the "candidate for weight 3 promotion after one additional phase in a different framework type" clause in the lesson's Validation section).

- **Template catalogue recommendation application** is inline (edit to `.context/praxis/templates/composition-diagram.md`). Phase 1 may surface a new pattern (e.g., catalogue-entry authoring with predecessor runtime-read) worth codifying — apply per the base template's "Apply Template Catalogue Changes" sub-section if Decision 3 approved.

## Final Validation Pass

After applying all approved fixes, run the validation commands:

```
cd /data/projects/wp-component-editor/ && npm run type-check && npm run lint && npm run test -- && npm run build
```

All should pass (the diff is markdown-only; type-check / test / build should remain at pre-existing baseline, lint should be clean).

If any validation fails, the fix introduced a regression — investigate and either fix-in-scope or revert the offending edit. Per `test-failures-never-out-of-scope`, baseline-failing is never an acceptable pass state.

## Output Format

Write the review-fix result handoff to `handoffs/review-fix-result.md`. Include:

1. **Findings addressed** — list each finding ID and the fix applied (inline edit description, file path, line context)
2. **Lesson changes applied** — list each lesson edit
3. **Template catalogue changes applied** — list each template edit
4. **Files modified** — final list of paths
5. **Validation results** — verbatim output from the final validation pass
6. **Deferred findings** — any findings the human-decision handoff scoped to defer; cite where the deferral is recorded (a follow-on task in `tasks/index.yaml`, a note in the spec)

## What You Do NOT Do

- Do not re-ask the human about scope. The human-decision handoff is authoritative.
- Do not run git operations (the orchestrator handles commits).
- Do not modify the review report. It's the audit trail for what the review found.
- Do not skip findings the human approved for fixing, even if you judge them low-risk after re-reading the code.
- Do not pass with validation failing.

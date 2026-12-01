# Review Fix: Phase 2 — Free admin help tabs + inline links (ipd-2-review)

Remediate the approved findings from the Phase 2 review. Follow `.context/praxis/templates/review/review-fix.md` — it is already generic and applies directly. This adaptation is minimal.

## Scope is already decided — read the human-decision handoff

Unlike the standalone framing in the base template, the scoping decision has already been made in the preceding `human-decision` step. Read its handoff (`handoffs/human-decision-result-*.md`) and honour the recorded decisions: which code findings to fix, which lesson recommendations to apply, which template catalogue recommendations to apply. Do NOT re-ask the human for scope. If the human-decision handoff is unavailable, fall back to the base template's Step 1/Step 2 (present findings, ask for scope).

Context to load: the review report (`.context/praxis/specs/in-plugin-docs/reviews/phase-2-review.md`), the human-decision handoff, `lessons/index.yaml`, `.context/praxis/specs/in-plugin-docs/tasks/index.yaml`, and `config/commands.json`. Because the findings may touch either `ipd-2-1` (the registrar + Help tabs) or `ipd-2-2` (the inline links), read the relevant task's generator handoff to locate the current edit sites (line numbers drift — re-locate by structural marker per `handoff-runtime-read`).

## Execution

Follow the base template's Inline Execution Path (this phase's findings will be small, contained PHP corrections across two tasks — well under the 5-file inline threshold). Fixes REPLACE the problematic code, never add a workaround alongside it.

- **Code fixes** are PHP-only. After fixing, re-run the phase's gate: the Docker preflight (`make up SITE=free` + `make up SITE=premium` + `make isAccessible`) then `make test` (both suites). If a fix touches help copy, re-run the voice-ban grep (em dash encoded by codepoint `\x{2014}`, never the literal glyph). If a fix touches a Help-tab attach point or an inline link, re-confirm it renders in-browser (agent-browser Help dropdown / inline link). Confirm `git diff --stat -- '**/dist'` is still empty. Fix all validation errors you encounter, including any pre-existing ones (`test-failures-never-out-of-scope`). Do NOT `git commit` — the orchestrator owns commits (`agent-git-discipline`).
- **Lesson recommendations** (Decision 2 Approve/Modify) are applied inline to `lessons/index.yaml` (+ the `lessons/{id}.md` detail file) regardless of the code-fix path — weight adjustments, summary rewrites, new lessons (write the detail file first, then the index, incrementing `total_lessons`).
- **Template catalogue recommendations** (Decision 3 Approve/Modify) are applied inline to the relevant `templates/` file, and if any template file is added/renamed/removed or materially changes, update `templates/composition-diagram.md` in the same pass per the base template's checklist.

If the human chose APPROVE with no findings/lessons/templates to change, this step does not run (the orchestrator skips it and goes to documentation). If it does run, record a `type: review-fix` progress note per the base template and recommend a re-review after non-trivial remediation.

## Output

Return the base template's inline-execution output format (findings addressed table, deferred findings, lesson changes applied, template catalogue changes applied with the composition-diagram sync line, validation results).

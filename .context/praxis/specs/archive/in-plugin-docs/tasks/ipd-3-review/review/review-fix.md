# Review Fix: Phase 3 — Editor MetaBox help tab (ipd-3-review)

Remediate the approved findings from the Phase 3 review. Follow `.context/praxis/templates/review/review-fix.md` — it is already generic and applies directly. This adaptation is minimal.

## Scope is already decided — read the human-decision handoff

Unlike the standalone framing in the base template, the scoping decision has already been made in the preceding `human-decision` step. Read its handoff (`handoffs/human-decision-result-*.md`) and honour the recorded decisions: which code findings to fix, which lesson recommendations to apply, which template catalogue recommendations to apply. Do NOT re-ask the human for scope. If the human-decision handoff is unavailable, fall back to the base template's Step 1/Step 2 (present findings, ask for scope).

Context to load: the review report (`.context/praxis/specs/in-plugin-docs/reviews/phase-3-review.md`), the human-decision handoff, `lessons/index.yaml`, `.context/praxis/specs/in-plugin-docs/tasks/index.yaml`, and `config/commands.json`. The findings touch `ipd-3-1` (the tips tab in `includes/DocsHelpTabs.php`, the `Strings` tips copy, the `section-editor-kit.php` wiring, and `tests/DocsHelpTabsTest.php`); read the ipd-3-1 generator handoff to locate the current edit sites (line numbers drift — re-locate by structural marker per `handoff-runtime-read`).

## Execution

Follow the base template's Inline Execution Path (this phase's findings will be small, contained PHP corrections in one task — well under the 5-file inline threshold). Fixes REPLACE the problematic code, never add a workaround alongside it.

- **Code fixes** are PHP-only. After fixing, re-run the phase's gate: the Docker preflight (`make up SITE=free` + `make up SITE=premium` + `make isAccessible`) then `make test` (both suites). If a fix touches the config-gate tests, confirm the three-way proof still holds (present-on-configured / absent-on-non-configured via the no-`main.yaml` temp theme / absent-on-non-post-base) and that the four admin-tab tests remain green. If a fix touches tips copy, re-run the voice-ban grep (em dash encoded by codepoint `\x{2014}`, never the literal glyph) and re-check the onboarding/support/handover register. If a fix touches the tips tab's attach or a `Full guide →` link, re-confirm the positive tips tab still renders in-browser (open `post-new.php?post_type=page`, Help dropdown; do NOT attempt a live negative — it is unreachable on the shipped themes). Confirm `git diff --stat -- '**/dist'` is still empty. Fix all validation errors you encounter, including any pre-existing ones (`test-failures-never-out-of-scope`). Do NOT `git commit` — the orchestrator owns commits (`agent-git-discipline`).
- **Lesson recommendations** (Decision 2 Approve/Modify) are applied inline to `lessons/index.yaml` (+ the `lessons/{id}.md` detail file) regardless of the code-fix path — weight adjustments, summary rewrites, new lessons (write the detail file first, then the index, incrementing `total_lessons`).
- **Template catalogue recommendations** (Decision 3 Approve/Modify) are applied inline to the relevant `templates/` file, and if any template file is added/renamed/removed or materially changes, update `templates/composition-diagram.md` in the same pass per the base template's checklist.

If the human chose APPROVE with no findings/lessons/templates to change, this step does not run (the orchestrator skips it and goes to documentation). If it does run, record a `type: review-fix` progress note per the base template and recommend a re-review after non-trivial remediation.

## Output

Return the base template's inline-execution output format (findings addressed table, deferred findings, lesson changes applied, template catalogue changes applied with the composition-diagram sync line, validation results).

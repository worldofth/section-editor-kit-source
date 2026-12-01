# Review Fix: Phase 4 — Premium admin help tabs (ipd-4-review)

Remediate the approved findings from the Phase 4 review. Follow `.context/praxis/templates/review/review-fix.md` — it is already generic and applies directly. This adaptation is minimal.

## Scope is already decided — read the human-decision handoff

Unlike the standalone framing in the base template, the scoping decision has already been made in the preceding `human-decision` step. Read its handoff (`handoffs/human-decision-result-*.md`) and honour the recorded decisions: which code findings to fix, which lesson recommendations to apply, which template catalogue recommendations to apply. Do NOT re-ask the human for scope. If the human-decision handoff is unavailable, fall back to the base template's Step 1/Step 2 (present findings, ask for scope).

Context to load: the review report (`.context/praxis/specs/in-plugin-docs/reviews/phase-4-review.md`), the human-decision handoff, `lessons/index.yaml`, `.context/praxis/specs/in-plugin-docs/tasks/index.yaml`, and `config/commands.json`. The findings touch `ipd-4-1` (the premium tabs in `section-editor-kit-pro/includes/DocsHelpTabs.php`, the premium `Strings` help copy, the `Bootstrap.php` wiring, `tests/DocsHelpTabsTest.php`, and possibly a free-plugin `\SEK\DocsLinks::sectionUsage()` addition); read the ipd-4-1 generator handoff to locate the current edit sites (line numbers drift — re-locate by structural marker per `handoff-runtime-read`).

## Execution

Follow the base template's Inline Execution Path (this phase's findings will be small, contained PHP corrections in one task — well under the 5-file inline threshold). Fixes REPLACE the problematic code, never add a workaround alongside it.

- **Code fixes** are PHP-only. After fixing, re-run the phase's gate: the Docker preflight (`make up SITE=free` + `make up SITE=premium` + `make isAccessible`) then `make test` (both suites — the premium suite is where this task's tests live; confirm it ran, `premium-suite-default-test`). If a fix touches the gated registration or its test, confirm the paired `global.yaml`-gate proof still holds (Global Sections tabs present when `$globalConfig` is a valid array, absent when null; Section Usage + Mass Migration present in both). If a fix touches help copy, re-run the voice-ban grep over the premium `Strings` (em dash encoded by codepoint `\x{2014}`, never the literal glyph) and re-confirm the `docs` register and the `section-editor-kit-pro` domain. If a fix touches a tab's attach or a `Full guide →` link, re-confirm the affected tab still renders in-browser on the PREMIUM site (open the relevant `admin.php?page=...` screen, Help dropdown; do NOT attempt a live Global Sections negative — it is unreachable, the screens do not render without a valid `global.yaml`). If a fix touches the Section Usage docs target or a new `\SEK\DocsLinks::sectionUsage()` method, re-verify the slug against the live `docs-site/astro.config.mjs` sidebar. Confirm `git diff --stat -- '**/dist'` is still empty. Fix all validation errors you encounter, including any pre-existing ones (`test-failures-never-out-of-scope`). Do NOT `git commit` — the orchestrator owns commits (`agent-git-discipline`).
- **Lesson recommendations** (Decision 2 Approve/Modify) are applied inline to `lessons/index.yaml` (+ the `lessons/{id}.md` detail file) regardless of the code-fix path — weight adjustments, summary rewrites, new lessons (write the detail file first, then the index, incrementing `total_lessons`).
- **Template catalogue recommendations** (Decision 3 Approve/Modify) are applied inline to the relevant `templates/` file, and if any template file is added/renamed/removed or materially changes, update `templates/composition-diagram.md` in the same pass per the base template's checklist.

If the human chose APPROVE with no findings/lessons/templates to change, this step does not run (the orchestrator skips it and goes to documentation). If it does run, record a `type: review-fix` progress note per the base template and recommend a re-review after non-trivial remediation.

## Output

Return the base template's inline-execution output format (findings addressed table, deferred findings, lesson changes applied, template catalogue changes applied with the composition-diagram sync line, validation results).

# Review Fix: Phase 5 — Help & Resources hub (ipd-5-review)

Remediate the approved findings from the Phase 5 review. Follow `.context/praxis/templates/review/review-fix.md` — it is already generic and applies directly. This adaptation is minimal.

## Scope is already decided — read the human-decision handoff

Unlike the standalone framing in the base template, the scoping decision has already been made in the preceding `human-decision` step. Read its handoff (`handoffs/human-decision-result-*.md`) and honour the recorded decisions: which code findings to fix, which lesson recommendations to apply, which template catalogue recommendations to apply. Do NOT re-ask the human for scope. If the human-decision handoff is unavailable, fall back to the base template's Step 1/Step 2 (present findings, ask for scope).

Context to load: the review report (`.context/praxis/specs/in-plugin-docs/reviews/phase-5-review.md`), the human-decision handoff, `lessons/index.yaml`, `.context/praxis/specs/in-plugin-docs/tasks/index.yaml`, and `config/commands.json`. The findings touch `ipd-5-1` (the hub in `includes/AdminPages.php` — the `sek-help-resources` submenu registration and `renderHelpResourcesPage()`, the shared-tips factoring in `includes/DocsHelpTabs.php`, the hub help copy in `includes/Strings.php`, and `tests/AdminPagesTest.php`); read the ipd-5-1 generator handoff to locate the current edit sites (line numbers drift — re-locate by structural marker per `handoff-runtime-read`).

## Execution

Follow the base template's Inline Execution Path (this phase's findings will be small, contained PHP corrections in one task — well under the 5-file inline threshold). Fixes REPLACE the problematic code, never add a workaround alongside it.

- **Code fixes** are PHP-only. After fixing, re-run the phase's gate: the Docker preflight (`make up SITE=free` + `make up SITE=premium` + `make isAccessible`) then `make test` (both suites; confirm the free `AdminPagesTest` hub tests and the `DocsHelpTabsTest` regression ran, `premium-suite-default-test` + `--testdox`). If a fix touches the shared-tips factoring, re-confirm the five tips still live in exactly one source, the tip→link pairing is intact, `buildEditorTipsContent()`'s rendered output is byte-identical (the `DocsHelpTabsTest` proves it), and the rationale comment names the two callsites. If a fix touches help copy, re-run the voice-ban grep over the new free `Strings` (em dash encoded by codepoint `\x{2014}`, never the literal glyph) and re-confirm the intended registers and the `section-editor-kit` domain. If a fix touches the submenu registration or a `Full guide →` link, re-confirm the hub still renders in-browser on the FREE site (open `admin.php?page=sek-help-resources`, confirm the link-outs and tips render with resolving substrate-built hrefs) and, if a fix touched the shared tips, spot-check the MetaBox editor-tips tab on a configured post-edit screen. If a fix touches a hub docs target, re-verify the slug against the live `docs-site/astro.config.mjs` sidebar. Confirm the no-hardcoded-URL sweep still shows exactly the one `SEK_DOCS_BASE_URL` definition and no hub-copy hit, and `git diff --stat -- '**/dist'` is still empty. Fix all validation errors you encounter, including any pre-existing ones (`test-failures-never-out-of-scope`). Do NOT `git commit` — the orchestrator owns commits (`agent-git-discipline`).
- **Lesson recommendations** (Decision 2 Approve/Modify) are applied inline to `lessons/index.yaml` (+ the `lessons/{id}.md` detail file) regardless of the code-fix path — weight adjustments, summary rewrites, new lessons (write the detail file first, then the index, incrementing `total_lessons`).
- **Template catalogue recommendations** (Decision 3 Approve/Modify) are applied inline to the relevant `templates/` file, and if any template file is added/renamed/removed or materially changes, update `templates/composition-diagram.md` in the same pass per the base template's checklist.

If the human chose APPROVE with no findings/lessons/templates to change, this step does not run (the orchestrator skips it and goes to documentation). If it does run, record a `type: review-fix` progress note per the base template and recommend a re-review after non-trivial remediation.

## Output

Return the base template's inline-execution output format (findings addressed table, deferred findings, lesson changes applied, template catalogue changes applied with the composition-diagram sync line, validation results).

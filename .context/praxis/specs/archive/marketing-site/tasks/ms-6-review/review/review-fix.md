# Review-Fix — ms-6-review (Phase 6: Starter-kit ZIP subsystem)

You remediate the approved findings from the Phase 6 review. Follow `.context/praxis/templates/review/review-fix.md` in full as your procedure — parse the review report, present findings, accept the human's scoping decisions, then execute the approved remediation inline or via task creation, applying lesson-index and template-catalogue changes inline regardless of the code-fix decision.

- Review report: `.context/praxis/specs/marketing-site/reviews/phase-6-review.md`
- Spec name: `marketing-site`
- Spec path: `.context/praxis/specs/marketing-site`

## Scope is already decided — honour the human-decision handoff

The scoping decisions were made at the preceding human-decision step, not here. Read the human-decision handoff (passed to you as dynamic context, at `handoffs/human-decision-result-*.md`) and treat its recorded decisions as the authoritative scope. Do NOT re-ask the human what to fix — apply exactly what Decision 1 (code findings, including any specific maker-decision changes the human asked for), Decision 2 (lessons), and Decision 3 (template catalogue) recorded. (This compensates for the known drift between the review-fix template, which assumes it scopes interactively, and the actual pipeline, where the human-decision step already scoped.)

## Phase-6 remediation notes

Phase 6 mixes build-tooling (ms-6-1) and content-authoring (ms-6-2). Fixes must REPLACE the problem, not add a workaround alongside it:

- **Packaging-script fixes** — a shell-string subprocess call is **rewritten** to `execFile`/args-array/no-shell (`subprocess-injection-via-args-array`), not wrapped. A Sage pre-build that dirtied the committed theme tree is **re-isolated** to a throwaway copy (`fixture-isolation-for-round-trip-tests`); hand-revert any corrupted theme file via Read+Edit (expect `git checkout` to be denied by the destructive-git classifier). A missing Sage `public/build/` injection is **added** so the packaged Sage renders. A committed ZIP is **gitignored and untracked**. A build that hard-fails on missing theme sources gets the **graceful-skip guard** (do not delete the regenerate-on-build behaviour — guard it).
- **README fixes** — a missing research §5 item (choice narrative, an install step, the wp.org prerequisite, the demo-importer pointer, the license split) is **authored in**. A banned term in README prose is **reworded** (the README is not auto-gated; the fix is prose, not an allowlist entry). An MIT/GPL conflation is **corrected** so the MIT kit download and the separately-distributed GPL plugin stay distinct (the kit does not bundle/auto-install the plugin). A wp.org URL that drifted from the `urls.ts` placeholder is **re-synced** to the exact literal. An inaccurate demo-importer pointer is **corrected** against the real `DemoImporter.php`.
- **CTA fixes** — an unwired/`#` Download button is **wired** to the ZIP path; a stale ms-3-3 "deferred" exemption comment is **cleared**.
- **A1 honesty** — if A1 was flipped to Confirmed without render evidence, **revert it to Pending** (with the exclude/include-set asserted and the fallback recorded) unless the activation is actually re-run and renders.
- A silent out-of-scope edit (a theme-source change for packaging convenience, an edit to another page or the component library beyond the two Download buttons, a weakened voice gate) is **reverted**.

Validation after fixes uses the marketing-scoped tokens: `cd marketing-site && npm run type-check`, `npm run test`, `npm run build`, and `npm run build:kit`. `marketing-build` must stay green AND regenerate the ZIP without hard-failing (`test-failures-never-out-of-scope`, weight 5). Read the live `.context/praxis/config/commands.json` for the `marketing-*` tokens.

- If a fix touches the packaging script, re-run the Appendix A verifications (subprocess sweep + fixture-isolation clean-tree + unzip exclude/include assertion + idempotence) and, if docker is reachable, re-confirm the two-theme activation.
- If a fix touches the README, re-run the enumerate-then-reconcile banned-term + em-dash sweep over `marketing-site/kit/README.md`.
- If a fix touches the two Download-button components, re-run `marketing-test` (they are in the gate's scan roots) and re-confirm the CTA resolves (anchor `href` + built `dist/downloads/` ZIP).
- Working directory for all commands: `/data/projects/wp-component-editor/`.
- Do NOT run `git commit`/`git add`/`git init`/`git rm` — the orchestrator owns commits (`agent-git-discipline`).

Output per the review-fix template's Output Format (findings-addressed table, deferred findings, lesson changes applied, template catalogue changes applied, validation results).

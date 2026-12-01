# Review-Fix — ms-8-review (Phase 8: Repo extraction)

You remediate the approved findings from the Phase 8 review. Follow `.context/praxis/templates/review/review-fix.md` in full as your procedure: parse the review report, present the findings, accept the human's scoping decisions, then execute the approved remediation inline or via task creation. Apply lesson-index and template-catalogue changes inline, regardless of the code-fix decision.

- Review report: `.context/praxis/specs/marketing-site/reviews/phase-8-review.md`
- Spec name: `marketing-site`
- Spec path: `.context/praxis/specs/marketing-site`

## Scope is already decided: honour the human-decision handoff

The scoping decisions were made at the preceding human-decision step, not here. Read the human-decision handoff (passed to you as dynamic context, at `handoffs/human-decision-result-*.md`) and treat its recorded decisions as the authoritative scope. Do NOT re-ask the human what to fix. Apply exactly what was recorded:

- Decision 1: the code findings, plus any sign-off-point changes the human asked for, such as a tooling-visibility mitigation or authoring the topology diagram;
- Decision 2: lessons;
- Decision 3: the template catalogue.

This compensates for the known drift between the review-fix template, which assumes it scopes interactively, and the actual pipeline, where the human-decision step has already scoped.

## Phase-8 remediation notes

**After extraction, there are three git repos.** A fix inside `docs-site/` or `marketing-site/` changes a file tracked by that **nested** repo, not by the monorepo. In your output, list the changed files grouped by repo (monorepo, docs-site, marketing-site), so the orchestrator can make one commit per affected repo (`git -C <site> commit` for the nested ones). Never re-track a site in the monorepo (`git add -f docs-site/...`), and never touch either nested repo's `.git` directory.

Fixes must REPLACE the problem, not add a workaround alongside it:

- **Out-of-tree reads.** An unguarded read outside a site's root is **internalized** with the copy mechanism: `cp` the generated source in, repoint the read, and document the refresh procedure. It is not fixed by re-adding a relative path or by a skip that leaves a test or check vacuous.
- **Copy fidelity.** A non-identical copy is **re-copied** from its canonical source with `cp` and verified with `diff`; it is never hand-edited. A rewritten fragment set is **regenerated** via `npm run generate:field-reference` after restoring `SCHEMA_LABEL` (`schema-generation-invariant`).
- **Extraction hygiene.**
  - A tracked build output or `.env` in a nested repo is **covered by the site's `.gitignore`** (your edit), and its removal from that repo's index is **handed to the orchestrator** as an exact `git -C <site> rm --cached <path>` line in your per-repo changed-files list. You do not run it.
  - A secret that was committed is a **BLOCK-level matter**: stop and report it, and do not rewrite nested history without the human's explicit instruction.
  - A file lost in extraction is **restored** from the monorepo's pre-untrack commit (`git show <SHA>:<path>`) into the nested repo's working tree.
- **Netlify configs.** A wrong `base`, `publish` or `NODE_VERSION` is **corrected** in the site's own `netlify.toml`. A stray root `netlify.toml` is **removed**. Any secret or ID is **removed**.
- **ZIP model.** An in-place build that dirties the nested marketing repo is investigated: check the `isZipFresh` mtime logic before changing anything. The ZIP is only ever **regenerated** via `npm run build:kit`, never hand-assembled.
- **Tooling visibility.** Apply exactly the mitigation the human chose (for example a lesson, a `commands.json`/CLAUDE-adjacent note, or a ripgrep config). Do not invent one.

## Validation after fixes

- For a site fix: run that site's `commands.json` tokens in place (`docs-type-check`/`docs-build`/`docs-test`/`docs-check-field-reference`, or `marketing-type-check`/`marketing-build`/`marketing-test`). Then re-run the Appendix A isolated gate for that site. Because your fix is not committed in the nested repo yet, a clone would not contain it. Instead, `rsync` the site (excluding `node_modules` and `.git`) into a `mktemp -d` directory outside `/data/projects/wp-component-editor`, run `npm ci` and the gates there, and say in your output that you did so.
- `test-failures-never-out-of-scope` (weight 5) applies: every gate must be green.
- Working directory for all commands: `/data/projects/wp-component-editor/`.
- Do NOT run `git commit`, `git add`, `git init`, `git rm` or `git restore` in any of the three repos. The orchestrator owns every commit (`agent-git-discipline`). Your write-capable git is limited to `git clone` into a scratch directory.

Output per the review-fix template's Output Format: the findings-addressed table, deferred findings, lesson changes applied, template catalogue changes applied, and validation results. Add a **per-repo changed-files list** for the orchestrator's commits.

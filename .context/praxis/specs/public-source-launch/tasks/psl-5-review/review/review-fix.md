# Review-Fix — psl-5-review (Phase 5: Sites ready for launch)

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You remediate the approved findings from the Phase 5 review. Follow `.context/praxis/templates/review/review-fix.md` in full as your procedure. Parse the report, carry out the approved remediation inline or by creating tasks, and apply the lesson-index and template-catalogue changes inline, whatever the code-fix decision was.

- Review report: `.context/praxis/specs/public-source-launch/reviews/phase-5-review.md` (or `phase-5-re-review.md`)
- Spec name: `public-source-launch`
- Spec path: `.context/praxis/specs/public-source-launch`
- Working directory for all commands: `/data/projects/wp-component-editor/`

## Scope is already decided: honour the human-decision handoff

Read the newest `handoffs/human-decision-result-*.md`. It is the authoritative scope: Decision 1 (including the sign-off answers on the analytics and privacy wording, screenshots, the purge workflow's run and readiness for Phase 6), Decision 2 and Decision 3. **Do NOT re-ask the human what to fix.** Skip the template's Steps 1 and 2.

## Phase 5 remediation notes

Each fix replaces the problem, not a workaround beside it (lesson `refactors-replace`).

- **The live sites change only through a deploy.** Never push, merge, deploy or change a Netlify or GitHub setting. A finding whose fix must reach a live page (a docs sentence, a link, a redirect, the kit ZIP) is remediated by the Task Creation Path: a fractional phase 5.5 with an `<id>a` change task (a rule (h) copy gate when the change is maker-voiced copy) and an `<id>b` deploy task (`human-gate-pipeline.yaml` rule (i), `site-deploys.md` with the Block B already-committed variant), plus a `psl-5.5-review`, added to `psl-6-1`'s `dependencies`. A small site-repo edit that need not be live before Phase 6 may be made inline, committed by the orchestrator on the site's local `main`, and carried to psl-6-1's redeploy by a note; say which.
- **Docs-site edits** keep the truthfulness pin (trace each changed sentence to its executing line in the plugin the page documents) and run `cd docs-site && npm run type-check && npm test && npm run build` and `npm run check:prefix -- --include-docs` after the change. The `_generated/` fragments are regenerated, never hand-edited.
- **Marketing-site edits** run `cd marketing-site && npm run type-check && npm run test && npm run build`; the kit ZIP stays fresh (prove by content via `KIT_ZIP_OUT_DIR`, never by overwriting it).
- **The chapter** (`operations/site-deploys.md`, `operations/README.md`). Apply a missing correction from psl-5-3's runbook-results to the chapter it names, and keep the frontmatter rule (a letter leaves `unrun_blocks` only after its current text has been followed; a changed command makes its block unrun). Fences keep the block contract. After any `operations/` edit, run `NO_COLOR=1 npx vitest run scripts/check-prefix-sweep.test.ts` (the allowlist's content anchors point into `operations/`).
- **Secrets.** Never read or print any `.env`; any sweep is self-match-proof with a run-time control.
- **The spec's open question.** Record the slug answer in `spec.md` § What We Don't Know as the review's Low finding words it (append the resolution and its evidence to the bullet "Whether any docs-site page slug changes with the rename and so needs a redirect"; keep the bullet). This applies whatever Decision 1 is, unless the maker opted the finding out.
- **AVL.** Edit a row of `spec.md` § Assumption Validation Log only if Decision 1 names it, and keep it terminal.
- **Records.** For an edited mermaid fence, record the fence diff and leave the render to the main thread. Keep `commands.json` key names; rewrite prose values only.
- **A coordination note.** Emit, re-address or flip it in place per `documentation/standard.md` Step 3d (a line-start token; the body unchanged on a flip).
- **A lesson change** (Decision 2). Edit `lessons/<id>.md` and its `lessons/index.yaml` entry together; a new lesson follows the two-step pattern (detail file first, then the index entry and `total_lessons`).
- **A template change** (Decision 3). Edit the template, refresh its section map in the same edit if it has one, and update `templates/composition-diagram.md` for any template file change.
- **A hold for named work, or anything larger than an inline fix.** The Task Creation Path for a fractional phase 5.5 with its own `psl-5.5-review`, added to `psl-6-1`'s `dependencies`, so Phase 6 cannot start before it passes.

## Validation after fixes

Run and record each check that applies to what you changed, sequentially. At minimum:

- if a site changed: that site's `type-check`, `test` and `build`, and its `git status --porcelain` listing only your edits;
- if `operations/` changed: `NO_COLOR=1 npx vitest run scripts/check-prefix-sweep.test.ts`;
- `npm run check:prefix -- --include-docs` (exit 0);
- `git status --porcelain` in the monorepo: only your intended edits.

Lesson `test-failures-never-out-of-scope` (weight 5) applies: every gate must be green.

Do NOT run `git add`, `git commit` or any other state-changing git command; the orchestrator owns commits.

Output per the review-fix template's Output Format: findings addressed, deferred findings, lesson changes applied, template catalogue changes applied, and validation results.

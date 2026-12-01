# Review-Fix — psl-3-review (Phase 3: Channel builds, updater, free 1.0.1)

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You remediate the approved findings from the Phase 3 review. Follow `.context/praxis/templates/review/review-fix.md` in full as your procedure. Parse the report, carry out the approved remediation inline or by creating tasks, and apply the lesson-index and template-catalogue changes inline, whatever the code-fix decision was.

- Review report: `.context/praxis/specs/public-source-launch/reviews/phase-3-review.md` (or `phase-3-re-review.md`)
- Spec name: `public-source-launch`
- Spec path: `.context/praxis/specs/public-source-launch`
- Working directory for all commands: `/data/projects/wp-component-editor/`

## Scope is already decided: honour the human-decision handoff

Read the newest `handoffs/human-decision-result-*.md`. It is the authoritative scope: Decision 1 (including the sign-off answers on A4, `Tested up to`, the Yoast handle and readiness for Phase 4), Decision 2 and Decision 3. **Do NOT re-ask the human what to fix.** Skip the template's Steps 1 and 2.

## Phase 3 remediation notes

Each fix replaces the problem, not a workaround beside it (lesson `refactors-replace`).

- **The published release is immutable.** Never edit, re-upload, delete or re-tag anything on `worldofth/section-editor-kit`, and never push. A finding against the published 1.0.1 (an asset, `update.json`, the mirror tree) is remediated only by the Task Creation Path: a fractional phase 3.5 whose tasks fix the cause in the monorepo and release 1.0.2 through `operations/release-free.md` on the irreversible-operation pipeline, plus a `psl-3.5-review`, added to `psl-4-1`'s `dependencies`.
- **Gate rules** (`scripts/check-package.mjs`, `scripts/package-free.mjs`). A rule that under- or over-fires gets the fix plus a scratch-tree test proving the case, one mutant per attribute (lesson `one-mutant-per-asserted-attribute`); the header's scan domains and co-firing notes stay true. The channel differences live only in `channelRules`. After any change, `npm run release:free` must reproduce both ZIP sha256s unless the fix intends a shipped-byte change (then say why), and `npm run release:pro`'s sha256 must not move.
- **The updater** (`FREE/includes/Updater/GitHubUpdater.php`). A fix keeps the two filters, the basename guard and the first-argument passthrough; its PHPUnit test and the shared fixture move together, and the JS validator in `scripts/build-update-json.mjs` stays a faithful port (both test runners green, lesson `cross-source-schema-parity`). A change here ships only in a new release.
- **The chapters.** Apply a missing correction from psl-3-6's `execute-result` to the chapter it names, and keep the frontmatter rule (`operations/README.md`): a letter leaves `unrun_blocks` only after its current text has been followed. Fences keep the block contract (`set -euo pipefail`, absolute `cd`, hard stops as `if …; then …; exit 1; fi`, no pipeline ending in an early-exit reader).
- **The version gate.** If a fix touches `SEKEDITOR_VERSION` or Pro's minimum, follow the edit order (lesson `wp-cross-plugin-hook-contract`): one edit set, no dev-site request in between, `wp plugin list` before and after plus one real request.
- **TypeScript** (the Yoast bridge). Rebuild both bundles before a browser check (lesson `bundle-rebuild-precondition-for-typescript-regressions`); the live check runs with Yoast active and restores the plugin state found.
- **Generated artefacts.** Regenerate (`make make-pot`, `npm run release:free`); never hand-edit (lesson `schema-generation-invariant`).
- **Records.** For an edited mermaid fence, record the fence diff and leave the render check to the main thread. Keep `commands.json` key names; rewrite prose values only.
- **AVL.** Edit only the A4 or A7 row (or A3's text if the review found its watch points broken) of `spec.md` § Assumption Validation Log, and keep it terminal (lesson `flip-avl-row-at-validating-phase-not-closure`).
- **A coordination note.** Emit, re-address or flip it in place per `documentation/standard.md` Step 3d (a line-start token; the body unchanged on a flip).
- **A lesson change** (Decision 2). Edit `lessons/<id>.md` and its `lessons/index.yaml` entry together; a new lesson follows the two-step pattern (detail file first, then the index entry and `total_lessons`).
- **A template change** (Decision 3). Edit the template, refresh its section map in the same edit if it has one, and update `templates/composition-diagram.md` for any template file change.
- **A hold for named work, or anything larger than an inline fix.** The Task Creation Path for a fractional phase 3.5 with its own `psl-3.5-review`, added to `psl-4-1`'s `dependencies`, so Phase 4 cannot start before it passes.

## Validation after fixes

Run and record each check that applies to what you changed, sequentially. At minimum:

- the Docker preflight (`make up SITE=free && make up SITE=premium`), then `make test` and `make check-pot`;
- if scripts changed: `npm run type-check`, `npm run lint`, `npm run test -- --run`, then `npm run release:free`, `npm run release:pro` and `bash scripts/plugin-check.sh` (never concurrently);
- if TypeScript under `src/` changed: the above plus `npm run build:free`, `npm run build:premium` and the live Yoast check;
- `npm run check:prefix` (exit 0);
- `git status --porcelain` (and `git -C docs-site status --porcelain`): only your intended edits.

Lesson `test-failures-never-out-of-scope` (weight 5) applies: every gate must be green.

Do NOT run `git add`, `git commit` or any other state-changing git command; the orchestrator owns commits.

Output per the review-fix template's Output Format: findings addressed, deferred findings, lesson changes applied, template catalogue changes applied, and validation results.

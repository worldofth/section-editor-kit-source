# Review-Fix — psl-4-review (Phase 4: Public source snapshot)

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You remediate the approved findings from the Phase 4 review. Follow `.context/praxis/templates/review/review-fix.md` in full as your procedure. Parse the report, carry out the approved remediation inline or by creating tasks, and apply the lesson-index and template-catalogue changes inline, whatever the code-fix decision was.

- Review report: `.context/praxis/specs/public-source-launch/reviews/phase-4-review.md` (or `phase-4-re-review.md`)
- Spec name: `public-source-launch`
- Spec path: `.context/praxis/specs/public-source-launch`
- Working directory for all commands: `/data/projects/wp-component-editor/`

## Scope is already decided: honour the human-decision handoff

Read the newest `handoffs/human-decision-result-*.md`. It is the authoritative scope: Decision 1 (including the sign-off answers on A5, the dangling links, the Docker proof's env-file limit and readiness for Phase 5), Decision 2 and Decision 3. **Do NOT re-ask the human what to fix.** Skip the template's Steps 1 and 2.

## Phase 4 remediation notes

Each fix replaces the problem, not a workaround beside it (lesson `refactors-replace`).

- **The published snapshot is immutable history.** Never push, force-push, delete or edit anything on `worldofth/section-editor-kit-source`, and never touch the maker's source working copy. A finding against the published snapshot (a file that should not be there, a missing file, a wrong transform) is remediated only by the Task Creation Path: a fractional phase 4.5 whose tasks fix the cause in the monorepo (the manifest, the script, `release-source/`) and publish a new snapshot commit through `operations/publish-source.md` on the irreversible-operation pipeline, plus a `psl-4.5-review`, added to `psl-5-1`'s `dependencies`. An exposed value is also rotated by the maker; record that it was asked.
- **Secrets.** Never read or print the root `.env` or `site/.env`; privacy checks run through the export script's in-process scan, with key names and counts only (lesson `secret-value-checks-run-in-process`).
- **The export script and manifest** (`scripts/export-source.mjs`, `scripts/export-source.manifest.yaml`, the test). A gate that under- or over-fires gets the fix plus a scratch test proving the case, one mutant per attribute (lesson `one-mutant-per-asserted-attribute`); every subprocess stays an args-array `execFile` (lesson `subprocess-injection-via-args-array`); a manifest change keeps exactly-one-rule classification and a reason per rule. After any change, `npm run export:source -- --dry-run` must exit 0, and the record commits since psl-4-4 explain every `tree` and `git_tree` difference from the published snapshot.
- **The chapters** (`operations/publish-source.md`, `operations/accounts.md`, `operations/README.md`). Apply a missing correction from psl-4-4's `execute-result` to the chapter it names, and keep the frontmatter rule: a letter leaves `unrun_blocks` only after its current text has been followed; `publish-source.md` stays `unproven` until psl-6-5. Fences keep the block contract. After any `operations/` edit, run `npm run test -- --run scripts/check-prefix-sweep.test.ts` (the allowlist's content anchors point into `operations/`).
- **The README** (`release-source/README.md`). A copy change is maker-voiced: present the changed sentences to the human before you finish, and say the published README changes only with the next snapshot commit (psl-6-5, or a phase 4.5 publish).
- **AVL.** Edit only the A2, A5 or A6 row of `spec.md` § Assumption Validation Log, and keep it terminal (lesson `flip-avl-row-at-validating-phase-not-closure`).
- **Records.** For an edited mermaid fence, record the fence diff and leave the render check to the main thread. Keep `commands.json` key names; rewrite prose values only.
- **A coordination note.** Emit, re-address or flip it in place per `documentation/standard.md` Step 3d (a line-start token; the body unchanged on a flip).
- **A lesson change** (Decision 2). Edit `lessons/<id>.md` and its `lessons/index.yaml` entry together; a new lesson follows the two-step pattern (detail file first, then the index entry and `total_lessons`).
- **A template change** (Decision 3). Edit the template, refresh its section map in the same edit if it has one, and update `templates/composition-diagram.md` for any template file change.
- **A hold for named work, or anything larger than an inline fix.** The Task Creation Path for a fractional phase 4.5 with its own `psl-4.5-review`, added to `psl-5-1`'s `dependencies`, so Phase 5 cannot start before it passes.

## Validation after fixes

Run and record each check that applies to what you changed, sequentially. At minimum:

- if scripts changed: `npm run type-check`, `npm run lint`, `npm run test -- --run`, then `npm run export:source -- --dry-run` (Bash timeout at least 1200000 ms);
- if `operations/` changed: `npm run test -- --run scripts/check-prefix-sweep.test.ts`;
- `npm run check:prefix` (exit 0);
- `git status --porcelain` (and the nested repos'): only your intended edits.

Lesson `test-failures-never-out-of-scope` (weight 5) applies: every gate must be green.

Do NOT run `git add`, `git commit` or any other state-changing git command; the orchestrator owns commits.

Output per the review-fix template's Output Format: findings addressed, deferred findings, lesson changes applied, template catalogue changes applied, and validation results.

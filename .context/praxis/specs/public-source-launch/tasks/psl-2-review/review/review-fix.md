# Review-Fix — psl-2-review (Phase 2: Prefix rename)

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You remediate the approved findings from the Phase 2 review. Follow `.context/praxis/templates/review/review-fix.md` in full as your procedure. Parse the report, carry out the approved remediation inline or by creating tasks, and apply the lesson-index and template-catalogue changes inline, whatever the code-fix decision was.

- Review report: `.context/praxis/specs/public-source-launch/reviews/phase-2-review.md` (or `phase-2-re-review.md`)
- Spec name: `public-source-launch`
- Spec path: `.context/praxis/specs/public-source-launch`
- Working directory for all commands: `/data/projects/wp-component-editor/`

## Scope is already decided: honour the human-decision handoff

Read the newest `handoffs/human-decision-result-*.md`. It is the authoritative scope: Decision 1 (including the sign-off answers on A3, the template residue if raised, and readiness for Phase 3), Decision 2 and Decision 3. **Do NOT re-ask the human what to fix.** Skip the template's Steps 1 and 2.

## Phase 2 remediation notes

Each fix must replace the problem, not add a workaround next to it (lesson `refactors-replace`). No compatibility alias, dual name or migration for an old identifier: zero users (D7).

- **Residue (an old form left).** Rename it per `scripts/prefix-rename/mapping.yaml`, with every consumer in one edit: PHP and JS sides of a wire name together, a hook's fire and listeners together, a table name with every query. A form with no disposition gets a mapping row (`assigned_task: psl-2-review`) or an allowlist rule with a reason that holds, plus a `reconciliation.md` line. Prove it with `npm run check:prefix` (exit 0).
- **The allowlist.** Tighten a rule that hides an in-scope identifier; the checker's tests gain a case proving the rule no longer shadows that row.
- **Plugin Check.** A prefix finding is fixed by prefixing, never by a `phpcs:ignore` without a cited false positive. Re-prove enforcement with a planted control in a scratch `ARTIFACT` after any change to `scripts/plugin-check.sh`.
- **The version gate.** If a fix touches the free version constant or Pro's minimum or predicates, follow the edit order (lesson `wp-cross-plugin-hook-contract`): one edit set, no dev-site request in between, `wp plugin list` before and after plus one real request.
- **TypeScript.** After any `.ts`/`.tsx` change, rebuild both bundles before a browser check (lesson `bundle-rebuild-precondition-for-typescript-regressions`), and re-run the affected round trip with a `_sekeditor_data` readback.
- **Generated artefacts.** Regenerate with `make make-pot`, `npm run generate:schema` or `npm run build:kit` (in marketing-site, after the theme trees are committed and clean); never hand-edit (lesson `schema-generation-invariant`).
- **Records.** For an edited mermaid fence, record the fence diff and leave the render check to the main thread; `mermaid-cli` is not run in dispatched steps. Keep `commands.json` key names; rewrite prose values only.
- **AVL.** Edit only the A3 or A8 row of `spec.md` § Assumption Validation Log, and keep it terminal (lesson `flip-avl-row-at-validating-phase-not-closure`).
- **A coordination note.** Emit, re-address or flip it in place per `documentation/standard.md` Step 3d (a line-start token; the body unchanged on a flip).
- **A lesson change** (Decision 2). Edit `lessons/<id>.md` and its `lessons/index.yaml` entry together. A new lesson follows the two-step pattern: detail file first, then the index entry and `total_lessons`.
- **A template change** (Decision 3, or the residue sign-off). Edit the template, and when it has a section map, refresh the map in the same edit.
- **A hold for named work, or anything larger than an inline fix.** Take the Task Creation Path for a fractional phase 2.5 with its own `psl-2.5-review`, and add that review to `psl-3-1`'s `dependencies`, so Phase 3 cannot start before it passes.

## Validation after fixes

Run and record each check that applies to what you changed, sequentially. At minimum:

- `npm run check:prefix` (exit 0);
- the Docker preflight (`make up SITE=free && make up SITE=premium`, then `make isAccessible SITE=free` and `make isAccessible SITE=premium`), then `make test` and `make check-pot`;
- if TypeScript changed: `npm run type-check`, `npm run type-check:pro`, `npm run lint`, `npm run test -- --run`, `npm run test:pro -- --run`, `npm run check:free-source`, `npm run build:free`, `npm run build:premium`, then both Playwright projects sequentially;
- if packaging-relevant files changed: `npm run release:free`, then `npm run release:pro`, then `bash scripts/plugin-check.sh` (never concurrently);
- `git status --porcelain` (and per nested repo): only your intended edits.

Lesson `test-failures-never-out-of-scope` (weight 5) applies: every gate must be green.

Do NOT run `git add`, `git commit` or any other state-changing git command; the orchestrator owns commits.

Output per the review-fix template's Output Format: findings addressed, deferred findings, lesson changes applied, template catalogue changes applied, and validation results.

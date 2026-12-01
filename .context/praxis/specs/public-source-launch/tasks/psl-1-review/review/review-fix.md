# Review-Fix — psl-1-review (Phase 1: Source split)

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You remediate the approved findings from the Phase 1 review. Follow `.context/praxis/templates/review/review-fix.md` in full as your procedure: parse the report, carry out the approved remediation inline or by creating tasks, and apply the lesson-index and template-catalogue changes inline, whatever the code-fix decision was.

- Review report: `.context/praxis/specs/public-source-launch/reviews/phase-1-review.md` (or `phase-1-re-review.md`)
- Spec name: `public-source-launch`
- Spec path: `.context/praxis/specs/public-source-launch`
- Working directory for all commands: `/data/projects/wp-component-editor/`

## Scope is already decided: honour the human-decision handoff

Read the newest `handoffs/human-decision-result-*.md`. It is the authoritative scope: Decision 1 (including the sign-off answers on A1, the free-only-stack e2e owner if raised, and readiness for Phase 2), Decision 2 and Decision 3. **Do NOT re-ask the human what to fix.** Skip the template's Steps 1 and 2.

## Phase 1 remediation notes

Each fix must replace the problem, not add a workaround next to it (lesson `refactors-replace`).

- **Free `src/` or `pro/src/` code.** Free never imports `@pro`. After any `.ts`/`.tsx` change, rebuild both bundles before any browser check (lesson `bundle-rebuild-precondition-for-typescript-regressions`), and re-run the affected browser round trip with a `_sek_data` readback (lesson `data-layer-context-flow`).
- **Registries or reconcile.** No new descent; extend the existing shared fallback (lesson `section-callsites-must-mirror-reconciliations-recursive-descent`). Registration stays at module load, before `initSectionEditors()`.
- **PHP contract** (Pro bootstrap, the registry contract, the filter, a data-cms producer). Keep the 4 / 5 / 10 / 20 hierarchy and both version-guard predicates (lesson `wp-cross-plugin-hook-contract`); keep the three producers and the TS consumer in key-for-key parity (lesson `cross-source-schema-parity`); confirm new premium tests ran with `--testdox`.
- **`check:free-source`.** A residue it missed is fixed in `src/`; an exclusion is added only with a reason and hit evidence, and the checker's tests gain a case for any rule you change.
- **Build config** (`vite.config.ts`, `pro/vite.config.ts`, `vite-plugins/`, `src/index.css`, `pro/src/index.css`). Keep flags declared in both places; re-prove the Pro-only CSS class after a source-list change.
- **Records** (`commands.json` notes, diagrams). Keep every sentence true against the scripts. For an edited mermaid fence, record the fence diff and leave the render check to the main thread: `phase-review.md` § Running Validation says the classifier denies `mermaid-cli` in dispatched steps.
- **AVL.** Edit only the A1 row of `spec.md` § Assumption Validation Log, and keep it terminal (lesson `flip-avl-row-at-validating-phase-not-closure`).
- **A coordination note.** Emit, re-address or flip it in place per `documentation/standard.md` Step 3d (a line-start token; the body unchanged on a flip).
- **A lesson change** (Decision 2), such as the `wp-cross-plugin-hook-contract` amendment: edit `lessons/<id>.md` and its `lessons/index.yaml` entry together; a new lesson follows the two-step pattern (detail file first, then the index entry and `total_lessons`).
- **A template change** (Decision 3), such as the evaluator template's build notes: edit the template and, when it has a section map, refresh the map in the same edit.
- **A hold for named work, or anything larger than an inline fix.** Take the Task Creation Path for a fractional phase 1.5, with its own `psl-1.5-review`, and add that review to `psl-2-1`'s `dependencies` so Phase 2 cannot start before it passes.

## Validation after fixes

Run and record each check that applies to what you changed, sequentially. At minimum:

- the Docker preflight (`make up SITE=free && make up SITE=premium`, then `make isAccessible SITE=free` and `make isAccessible SITE=premium`), then `make test`;
- if TypeScript or build config changed: `npm run type-check`, `npm run lint`, `npm run test -- --run`, `npm run type-check:pro`, `npm run test:pro -- --run`, `npm run check:free-source`, `npm run build:free`, `npm run build:premium`;
- if packaging-relevant files changed: `npm run release:free`, then `npm run release:pro` (never concurrently);
- if anything a free-only checkout reads changed: psl-1-6's scratch proof, re-run;
- `git status --porcelain`: only your intended edits.

Lesson `test-failures-never-out-of-scope` (weight 5) applies: every gate must be green.

Do NOT run `git add`, `git commit` or any other state-changing git command; the orchestrator owns commits.

Output per the review-fix template's Output Format: findings addressed, deferred findings, lesson changes applied, template catalogue changes applied, and validation results.

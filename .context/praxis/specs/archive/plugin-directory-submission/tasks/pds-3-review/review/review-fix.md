# Review-Fix — pds-3-review (Phase 3: Release pipeline)

You remediate the approved findings from the Phase 3 review. Follow `.context/praxis/templates/review/review-fix.md` in full as your procedure: parse the report, execute the approved remediation inline or via task creation, and apply lesson-index and template-catalogue changes inline regardless of the code-fix decision.

- Review report: `.context/praxis/specs/plugin-directory-submission/reviews/phase-3-review.md` (or `phase-3-re-review.md`)
- Spec name: `plugin-directory-submission`
- Spec path: `.context/praxis/specs/plugin-directory-submission`
- Working directory for all commands: `/data/projects/wp-component-editor/`

## Scope is already decided: honour the human-decision handoff

Read the human-decision handoff (latest `handoffs/human-decision-result-*.md`) and treat its recorded decisions as the authoritative scope. That means Decision 1, including the four sign-off answers (allowlist contents, the placeholder bypass, release wiring, Tier A freshness), plus Decision 2 and Decision 3. **Do NOT re-ask the human what to fix.**

## Phase-3 remediation notes

Fixes must replace the problem, not add a workaround beside it:

- **A packaging defect** (non-determinism, a stray file, a missing runtime read, a symlink or dev package in `vendor/`): fix it in `scripts/package-free.mjs`'s keep/strip data or its Composer step, never by post-editing `build/`. The script is the only producer (lesson `schema-generation-invariant`). Re-run `package:free` twice and compare ZIP hashes.
- **A checker rule that does not fire, or over-fires**: fix the rule in `scripts/check-package.mjs` and add the reviewer's mutation as a Vitest case. Build any banned token at runtime and self-sweep the test file (lesson `detector-must-not-contain-its-own-token`).
- **An allowlist change** (if the human removed or reworded an entry): edit the allowlist array only. If removing an entry makes the gate fail on a real source line, that source change is not an inline fix here. Take the Task Creation Path for a free-plugin source task, or record the human's alternative.
- **Release wiring** (if the human chose it): make `package:free` invoke the check, or add a combined script, so that the default path runs the gate. Do not keep a second, unguarded path beside it (lesson `refactors-replace`). Mind D1: until pds-6-1, `check:package` exits 1 on the placeholder rule, so the wired command must pass `--allow-placeholder-urls` (and print the bypass banner) or it will exit non-zero and break the `package-free` token and Phase 5's packaging. Emit `COORDINATION-NOTE (open): [pds-3-review → pds-6-1] drop --allow-placeholder-urls from the release wiring once placeholder-urls is green` alongside it. Update the `commands.json` notes.
- **Tier A computed list** (if the human scheduled it): take the Task Creation Path or emit a coordination note as decided. Do not build it inline.
- **A subprocess or isolation finding**: apply the four-pattern rule uniformly to every call site in the file, never partially (lesson `subprocess-injection-via-args-array`).
- **A diagram mismatch**: update `.context/praxis/diagrams/architecture/release-pipeline.md` and add a changelog entry.

## Validation after fixes

Run and record each:

- `npm run type-check`, `npm run lint` (with `build/` present), `npm run test`, `npm run build:free`, `npm run build:premium`;
- `make test`, after `make up SITE=free && make up SITE=premium && make isAccessible`;
- `npm run package:free` twice, with identical `sha256sum build/section-editor-kit.zip`;
- `npm run check:package`, which must exit 1 with only `placeholder-urls` failing (or the behaviour the human chose);
- `npm run check:package -- --allow-placeholder-urls`, which must exit 0;
- one reviewer-style mutation per changed rule, against a scratch copy;
- `git status --porcelain`, which must show only your intended edits.

Use `rg -uu` for any sweep over `build/` (the root `.gitignore`'s unanchored `dist` rule otherwise hides the bundle), with a positive control, and never run two `check:package` runs in parallel (each rebuilds `FREE/dist`).

Lesson `test-failures-never-out-of-scope` (weight 5) applies: every gate must be green.

Do NOT run `git add`, `git commit` or any other state-changing git command; the orchestrator owns commits.

Output per the review-fix template's Output Format: findings addressed, deferred findings, lesson changes applied, template catalogue changes applied, and validation results.

# Review-Fix — pds-4-review (Phase 4: readme + directory assets)

You remediate the approved findings from the Phase 4 review. Follow `.context/praxis/templates/review/review-fix.md` in full as your procedure: parse the report, execute the approved remediation inline or via task creation, and apply lesson-index and template-catalogue changes inline regardless of the code-fix decision.

- Review report: `.context/praxis/specs/plugin-directory-submission/reviews/phase-4-review.md` (or `phase-4-re-review.md`)
- Spec name: `plugin-directory-submission`
- Spec path: `.context/praxis/specs/plugin-directory-submission`
- Working directory for all commands: `/data/projects/wp-component-editor/`

## Scope is already decided: honour the human-decision handoff

Read the human-decision handoff (latest `handoffs/human-decision-result-*.md`) and treat its recorded decisions as the authoritative scope. That means Decision 1, including the sign-off answers (tags, Contributors, the DoS FAQ correction, WordPress version currency, the gate shape, the alternative icon files), plus Decision 2 and Decision 3. **Do NOT re-ask the human what to fix.**

## Phase-4 remediation notes

Fixes must replace the problem, not add a workaround beside it:

- **A readme claim that is false or unverified**: correct the readme so it states what the free plugin's code does, citing the executing line. Never change plugin behaviour to match the readme unless the human chose that. Keep the voice rules (no U+2014, no banned term) and the zero-Pro rule. Afterwards re-run the readme check and Pass S (`pcp-baseline.md` § 2; expect exactly B004, B005 and B044).
- **A tag or Contributors change** (if the human chose it): edit the readme header only.
- **Deleting the alternative icon files** (if the human chose it): delete `wporg-assets/source/icon-alternative.svg` and `icon-alternative-256.png` from the working tree (the orchestrator stages the deletion when it commits), remove their mention from `wporg-assets/README.md`, and confirm `npm run check:wporg-assets` still exits 0 (they were never in the build table).
- **A version disagreement**: fix whichever of `readme.txt`, the header `Version` or `SEK_VERSION` is wrong, then `make make-pot` and `make check-pot` (never hand-edit the `.pot`; lesson `schema-generation-invariant`).
- **An artwork or asset-pipeline defect**: change the SVG source or `scripts/build-wporg-assets.mjs`, then `npm run build:wporg-assets` and `npm run check:wporg-assets`. Never edit a PNG directly. A change to the artwork's appearance needs the maker's eyes. List the before and after PNG paths under a `## For the maker` heading in your review-fix result; the orchestrator shows them to the maker in the main thread before the documentation step runs, and records the maker's answer in the documentation step's input. Do not treat the earlier approval as covering a changed image.
- **A screenshot that does not match its caption**: re-capture it with `agent-browser` under the same state bracket pds-4-3 used (throwaway `twentytwentyone`, reduced motion, the recorded viewport, absolute `--full` path, restore to `STATE-IDENTICAL`), or, if the human chose it, edit the caption. Never edit the image. You run as a dispatched subagent, and `agent-browser` may be denied there. Probe with `agent-browser open about:blank` before changing anything on the site. If it is denied, write the **whole** state bracket and the capture as numbered self-contained blocks in `handoffs/review-fix-capture-runbook.md` (every path absolute, no shell variables across blocks, ending with an empty `## Main-thread output` heading) and mark that item `pending-main-thread` in your result; the orchestrator runs the blocks on the main thread and pastes their output, and the documentation step verifies it, as pds-4-3's numbered `capture-runbook-<n>.md` fallback did.
- **A docs-site defect**: fix it in the nested `docs-site/` repo and keep its manifest two-way reconcile intact. That change is committed in the nested repo.
- **A WordPress re-bump** (if the human chose it): take the Task Creation Path for a fractional-phase task (4.5) that repeats pds-4-1's procedure and then updates `Tested up to`. Do not do it inline.
- **A regression on the new core**: fix it in source, never by pinning back.

## Validation after fixes

Run and record each that applies to what you changed. At minimum:

- `make test` (after `make up SITE=free && make up SITE=premium && make isAccessible SITE=free && make isAccessible SITE=premium`) and `make check-pot`;
- `npm run type-check`, `npm run lint`, `npm run test -- --run`, `npm run build:free`, `npm run build:premium`;
- if the readme changed: the Plugin Check readme check, Pass S, `npm run package:free` then `npm run check:package` (exit 1 on `SEK_DOCS_BASE_URL` only) and `-- --allow-placeholder-urls` (exit 0);
- if assets changed: `npm run build:wporg-assets` twice with identical hashes, and `npm run check:wporg-assets`;
- if docs-site changed: the four docs gates from `docs-site/`;
- if plugin source changed: both Playwright projects, one after the other, never concurrently;
- `git status --porcelain` and `git -C docs-site status --porcelain`, which must show only your intended edits.

Lesson `test-failures-never-out-of-scope` (weight 5) applies: every gate must be green.

Do NOT run `git add`, `git commit` or any other state-changing git command; the orchestrator owns commits in both repos.

Output per the review-fix template's Output Format: findings addressed, deferred findings, lesson changes applied, template catalogue changes applied, and validation results.

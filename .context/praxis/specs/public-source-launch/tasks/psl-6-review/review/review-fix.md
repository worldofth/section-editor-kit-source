# Review-Fix — psl-6-review (Phase 6: Launch)

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You remediate the approved findings from the Phase 6 review. Follow `.context/praxis/templates/review/review-fix.md` in full as your procedure. Parse the report, carry out the approved remediation inline or by creating tasks, and apply the lesson-index and template-catalogue changes inline, whatever the code-fix decision was.

- Review report: `.context/praxis/specs/public-source-launch/reviews/phase-6-review.md` (or `phase-6-re-review.md`)
- Spec name: `public-source-launch`
- Spec path: `.context/praxis/specs/public-source-launch`
- Working directory for all commands: `/data/projects/wp-component-editor/`

## Scope is already decided: honour the human-decision handoff

Read the newest `handoffs/human-decision-result-*.md`. It is the authoritative scope: Decision 1 (including the sign-off answers on Search Console acceptance, the DMARC decision, the `release-pipeline.md` render and readiness for the full-spec review), Decision 2 and Decision 3. **Do NOT re-ask the human what to fix.** Skip the template's Steps 1 and 2.

## Phase 6 remediation notes

Each fix replaces the problem, not a workaround beside it (lesson `refactors-replace`).

- **The live sites, DNS and the public repo change only through their runbooks.** Never push, merge, deploy, edit DNS, or change a Netlify, Search Console or GitHub setting. A finding whose fix must reach a live page is remediated by the Task Creation Path: a fractional phase 6.5 with an `<id>a` change task (a rule (h) copy gate for maker-voiced copy) and an `<id>b` deploy task (`human-gate-pipeline.yaml` rule (i), `site-deploys.md`). A finding against the public snapshot is a new snapshot commit: an inserted task on `irreversible-operation-pipeline.yaml` running `publish-source.md`. Either phase 6.5 gets its own `psl-6.5-review`, added to `psl-review-full`'s `dependencies`.
- **follow-up.md.** A missing or mis-owned item is fixed in place, keeping the file's spine (owner sections, `### <ID>.` items with Owner, Source, Priority, Scope and Rationale for deferral); every new Source citation resolves; no item is addressed to a task of this spec. The file is already public in the second snapshot: a change reaches the public repo with the successor's re-export (P7), so say so in your result, and never put a private value in it.
- **The chapters** (`operations/launch.md`, `operations/publish-source.md`, `site-deploys.md`, `accounts.md`, `operations/README.md`). Apply a missing correction from a Phase 6 runbook- or execute-result to the chapter it names, and keep the frontmatter rule (a letter leaves `unrun_blocks` only after its current text has been followed; a changed command makes its block unrun). Fences keep the block contract. After any `operations/` edit, run `NO_COLOR=1 npx vitest run scripts/check-prefix-sweep.test.ts` and `npm run check:prefix`.
- **spec.md.** Record an open question's answer, or correct the acceptance-criterion amendment, exactly as the review's finding words it; keep each bullet. Edit an AVL row only if Decision 1 names it, and keep it terminal.
- **Secrets.** Never read or print any `.env`; any sweep is self-match-proof with a run-time control, and never prints a webmail match or the verification value.
- **Records.** For an edited mermaid fence, record the fence diff and leave the render to the main thread. Keep `commands.json` key names; rewrite prose values only.
- **A coordination note.** Emit, re-address or flip it in place per `documentation/standard.md` Step 3d (a line-start token; the body unchanged on a flip). Re-address any open note a Phase 6 task left with an owner that cannot act (a task of this spec that has passed, `psl-final`) to a post-spec owner, normally a follow-up.md item (lesson `defer-to-a-successor-owner-not-the-closure-task`).
- **A lesson change** (Decision 2). Edit `lessons/<id>.md` and its `lessons/index.yaml` entry together; a new lesson follows the two-step pattern (detail file first, then the index entry and `total_lessons`).
- **A template change** (Decision 3). Edit the template, refresh its section map in the same edit if it has one, and update `templates/composition-diagram.md` for any template file change.
- **A hold for named work, or anything larger than an inline fix.** The Task Creation Path for a fractional phase 6.5 with its own `psl-6.5-review`, added to `psl-review-full`'s `dependencies`, so the full-spec review cannot start before it passes.

## Validation after fixes

Run and record each check that applies to what you changed, sequentially. At minimum:

- if `operations/` changed: `NO_COLOR=1 npx vitest run scripts/check-prefix-sweep.test.ts`;
- `npm run check:prefix` (exit 0);
- if `follow-up.md` changed: the self-match-proof privacy sweep over it with a run-time control (`exit=1`);
- `git status --porcelain` in the monorepo: only your intended edits; both site repos clean.

Lesson `test-failures-never-out-of-scope` (weight 5) applies: every gate must be green.

Do NOT run `git add`, `git commit` or any other state-changing git command; the orchestrator owns commits.

Output per the review-fix template's Output Format: findings addressed, deferred findings, lesson changes applied, template catalogue changes applied, and validation results.

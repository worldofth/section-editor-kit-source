# Review Fix — Phase 1 (audit-remediation)

You remediate the approved findings from the Phase 1 review. This adapts `.context/praxis/templates/review/review-fix.md`; read that template for the full inline-vs-task-creation execution paths. This prompt records the Phase 1 scoping context so you do not re-derive it.

## Scoping is already decided — read the human-decision handoff first

In this pipeline the human-decision step (`review/human-decision.md`) owns scoping. Before doing anything, read the human-decision handoff (`handoffs/human-decision-result-*.md`) and the review report (`reviews/phase-1-review.md`). The human-decision handoff records exactly which code findings, lesson recommendations, and template catalogue recommendations were approved (and any per-finding modifications). Honour those recorded verdicts — do NOT re-present the findings and re-ask the human "what would you like to fix?" The base template's Step 1/Step 2 (present findings, get scoping) are already satisfied by the human-decision step; your job is Step 3 (assess complexity) onward, executing the recorded scope.

If `REQUEST_CHANGES` was not chosen (APPROVE or BLOCK), this step does not run — the orchestrator routes straight to documentation.

## Default to the inline path

Phase 1's surface is two e2e spec files plus praxis lesson markdown/YAML — small, contained, no architectural change. The expected remediation path is **inline** (the base template's Inline Execution Path): fix the findings directly, replacing the problematic code rather than adding workarounds alongside it (`refactors-replace`). Only escalate to task-creation if the approved scope unexpectedly balloons past the inline thresholds (6+ files, new test coverage required, architectural change) — unlikely for this phase.

## Likely Phase 1 fix shapes

The findings this phase can realistically produce, and how to remediate each:

- **Surviving `execSync` residue / a missed site** — convert the remaining site(s) to `execFileSync('docker', ['exec', DOCKER_CLI_CONTAINER_PREMIUM, 'wp', …args])` matching the established shape; re-run `rg -F 'execSync(' tests/e2e/premium/*.spec.ts` to confirm zero residue. Keep `execFileSync` (synchronous) as the target — do NOT "fix" by switching to async; the no-Sync sub-rule is deliberately set aside for this Playwright setup surface.
- **A converted site missing from the Sweep Table** — this is a handoff-completeness gap; the fix is to the audit trail, but verify the site itself is correctly converted while you are there.
- **A residual hardcoded `'wce_premium_php_cli'` literal or leftover `DOCKER_PREMIUM_CLI` const** — replace with the shared `DOCKER_CLI_CONTAINER_PREMIUM` import; remove the dead const.
- **Stale "execSync only / Decision 4" comments or an unused `execSync` import binding** — correct the comments to the execFileSync reality; drop the unused binding (re-run lint to confirm).
- **wp-eval SQL touched (out-of-scope overreach)** — revert any eval-script SQL parameterisation; the shell-elimination (script as a single positional arg) stays, the SQL stays as it was.
- **Lesson-fold gap** — apply the weight bump (2→3), the summary rewrite (must prohibit partial-file application), or the new test-docker-exec lesson registration (write `lessons/{id}.md` first, then append the `lessons/index.yaml` entry and increment `total_lessons`).

## Lesson and template changes are always inline

Per the base template, approved Decision 2 (lesson) and Decision 3 (template catalogue) changes are applied inline regardless of the code-fix path — they are metadata/prompt edits. Apply weight adjustments and summary rewrites by editing `lessons/index.yaml` (and the matching `lessons/{id}.md`); for any new lesson use the write-then-register two-step. For template catalogue changes, edit the template file and keep `templates/composition-diagram.md` in sync (add/modify/remove the catalogue subsection and Template Reference entry as the base template's "Update composition-diagram.md" section requires).

## Validation and closeout

After fixes, run the validation commands from `config/commands.json` (`type-check`, `lint`) and the `rg -F 'execSync('`-returns-zero sweep; fix any failure you encounter, including pre-existing ones (`test-failures-never-out-of-scope`). Do NOT run `git commit` — the orchestrator commits after the documentation step. Record what was fixed in your review-fix handoff (findings addressed with status, lesson changes applied, template changes applied, validation outcome) per the base template's Inline Execution Output format, and recommend a re-review to verify the remediation landed.

# Review Fix — Phase 4 (audit-remediation)

You remediate the approved findings from the Phase 4 review. This adapts
`.context/praxis/templates/review/review-fix.md`; read that template for the full inline-vs-task-creation
execution paths. This prompt records the Phase 4 scoping context so you do not re-derive it.

## Scoping is already decided — read the human-decision handoff first

In this pipeline the human-decision step (`review/human-decision.md`) owns scoping. Before doing anything,
read the human-decision handoff (`handoffs/human-decision-result-*.md`) and the review report
(`reviews/phase-4-review.md`). The human-decision handoff records exactly which code findings, lesson
recommendations, and template catalogue recommendations were approved (and any per-finding
modifications). Honour those recorded verdicts — do NOT re-present the findings and re-ask the human "what
would you like to fix?" The base template's Step 1/Step 2 (present findings, get scoping) are already
satisfied by the human-decision step; your job is Step 3 (assess complexity) onward, executing the
recorded scope.

If `REQUEST_CHANGES` was not chosen (APPROVE or BLOCK), this step does not run — the orchestrator routes
straight to documentation.

## Default to the inline path

Phase 4's surface is five files of dead-artefact removal plus one comment correction — bounded and
contained, no architectural change. The expected remediation path is **inline** (the base template's
Inline Execution Path): fix the findings directly, replacing the problematic code rather than adding
workarounds alongside it (`refactors-replace`). Only escalate to task-creation if the approved scope
unexpectedly balloons past the inline thresholds (6+ files of new substance, a different surface needing
new test coverage, an architectural change) — unlikely for this phase.

## Likely Phase 4 fix shapes

The findings this phase can realistically produce, and how to remediate each:

- **A multi-layer removal missed a layer** (most likely the `themeStylesheetUrl` PHP injection in
  `AdminPages.php`, or a layer in a different file/language from where the generator focused) — remove the
  surviving layer and re-run the residual sweep across `src/` + `site/` + `tests/` to confirm zero hits.
- **A surviving residual reference to a removed identifier** — remove the orphan. But first confirm it is
  an orphan and not a genuine consumer: if a real consumer surfaced (the artefact was not as dead as
  classified), STOP and surface it rather than deleting the consumer — that is a scope question for the
  human, not an inline fix.
- **An over-deleted "stay" surface** — restore it. The base `Popover` / `PopoverTrigger` /
  `PopoverContent` / `PopoverAnchor`, the other `wcpMassMigration` keys, and the `AssetLoader` parity
  branch must all survive; only the named project-authored additions and the dead `themeStylesheetUrl` /
  `WCE_QUERY_NAMESPACE` are removed.
- **A broken `queryKey` from deleting `WCE_QUERY_NAMESPACE` without inlining** — inline the literal so the
  key reads `['wce', 'shortcodes', 'registered']`, then confirm the constant and its docblock are gone.
- **The `AssetLoader` parity branch was removed instead of re-commented** — restore the
  `if (!empty($entry['css'])) { ... }` branch and correct only its comment (the integration entry ships no
  CSS; the branch is an intentional parity no-op).
- **The replacement `AssetLoader` comment still cites the stale `wpi-4-2` promise** — rewrite it to
  reflect current reality.
- **A `fix-all-errors` fallout left unaddressed** (an unused import/variable from a removal still tripping
  lint or type-check) — clean it up; a red gate is not a pass-eligible state
  (`test-failures-never-out-of-scope`).

## Lesson and template changes are always inline

Per the base template, approved Decision 2 (lesson) and Decision 3 (template catalogue) changes are
applied inline regardless of the code-fix path — they are metadata/prompt edits. For any new lesson use
the write-then-register two-step (write `lessons/{id}.md`, then append the `lessons/index.yaml` entry and
increment `total_lessons`); apply weight adjustments and summary rewrites by editing `lessons/index.yaml`
and the matching `lessons/{id}.md`. For template catalogue changes, edit the template file and keep
`templates/composition-diagram.md` in sync (add/modify/remove the catalogue subsection and Template
Reference entry as the base template's "Update composition-diagram.md" section requires).

## Validation and closeout

After fixes, run the validation commands from `config/commands.json` (`type-check`, `lint`, `test` scoped
to `src/admin/mass-migration/MassMigrationPreviewDialog.test.tsx`, `build`, and `php-test` via `make test`
— bring the Docker stack up first if needed); fix any failure you encounter, including pre-existing ones
(`test-failures-never-out-of-scope`). Re-run the per-identifier residual sweep after any removal fix to
confirm zero hits. Do NOT run `git commit` — the orchestrator commits after the documentation step. Record
what was fixed in your review-fix handoff (findings addressed with status, lesson changes applied,
template changes applied, validation outcome) per the base template's Inline Execution Output format, and
recommend a re-review to verify the remediation landed.

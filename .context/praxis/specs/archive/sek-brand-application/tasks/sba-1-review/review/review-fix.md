# Review Fix — Phase 1 (sek-brand-application)

You remediate the approved findings from the Phase 1 review. This adapts `.context/praxis/templates/review/review-fix.md`; read that template for the full inline-vs-task-creation execution paths. This prompt records the Phase 1 scoping context so you do not re-derive it.

## Scoping is already decided — read the human-decision handoff first

In this pipeline the human-decision step (`review/human-decision.md`) owns scoping. Before doing anything, read the human-decision handoff (`handoffs/human-decision-result-*.md`) and the review report (`reviews/phase-1-review.md`). The human-decision handoff records exactly which code findings, lesson recommendations, and template catalogue recommendations were approved (and any per-finding modifications), plus every OPEN-row target decision the maker made at Decision 1. Honour those recorded verdicts — do NOT re-present the findings and re-ask the human "what would you like to fix?" The base template's Step 1/Step 2 are already satisfied; your job is Step 3 (assess complexity) onward, executing the recorded scope.

If `REQUEST_CHANGES` was not chosen (APPROVE or BLOCK), this step does not run — the orchestrator routes straight to documentation.

## Default to the inline path — and the no-rename discipline still holds

Phase 1's surface is one markdown file (the ledger) plus at most praxis lesson/template markdown. The expected remediation path is **inline**: edit `rename-ledger.md` directly. The task-creation path is essentially inconceivable for this phase — escalate only if the human's scope somehow demands code changes, and treat any such demand with suspicion first: **the no-rename discipline from sba-1-1 applies to you too.** Fixing the ledger never means starting the rename. If a finding's remediation appears to require touching source code, stop and surface it — that is Phase 2 scope leaking into Phase 1, and the correct disposition is a ledger note plus a deferral, not an edit.

## Likely Phase 1 fix shapes

- **A missed identifier form (completeness finding)** — add the row to the correct stratum table with all eight columns; live-verify with `rg` (or `rg -F` for metacharacter forms) before recording, exactly as sba-1-1's procedure required; update the Task assignment summary counts and, if the form belongs to an atomic-change group, the group's membership list.
- **An OPEN row whose target the maker decided at the gate** — replace `OPEN` with the decided `new_form` verbatim from the human-decision handoff; clear the OPEN note; update the summary's OPEN count.
- **A wrong task assignment or missing split note** — correct `assigned_task` per the plan's Phase 2 boundaries; add the split explanation to notes where a form straddles tasks.
- **A missing or wrong atomic-change-group flag** — fix the row's `boundary` value and the group section's membership; preserve the handshake section's intentional-duplication warning (priority 10 + 20 guard).
- **A keep-forever error** — move the row between the rename tables and the keep-forever table per the verified evidence. For `cf-` rows, verify against the third-party trees where those classes live (`site/web/app/plugins/wordpress-seo/`, `site/web/app/plugins/contact-form-7/`) — and remember `src/integrations/yoast/index.ts` is a mount-class rename CONSUMER (six `.cf-section-editor` references), not a keep-forever source; if the finding is that the mount-class row omits it, the fix is adding it to that row's `locations_sample`/notes.
- **Glossary/enum drift or count mismatches** — align `kind`/`boundary` values to the spec Data Models enums; recount the Task assignment summary independently after all row edits.

After any row edits, append a changelog entry to the ledger's frontmatter naming this review-fix, and re-run the affected sweep/headline commands if row changes alter what they should find.

## Lesson and template changes are always inline

Per the base template, approved Decision 2 (lesson) and Decision 3 (template catalogue) changes are applied inline regardless of the code-fix path. Apply weight adjustments and summary rewrites by editing `lessons/index.yaml` (and the matching `lessons/{id}.md`); for any new lesson use the write-then-register two-step (detail file first, then index entry + `total_lessons` increment). For template catalogue changes, edit the template file and keep `templates/composition-diagram.md` in sync (catalogue subsection + Template Reference entry), per the base template's discipline.

## Validation and closeout

There are no mechanical gates for this phase (markdown-only). Validate by: re-running every grep your row edits relied on; confirming `git status` shows only the ledger, lesson/template files in the approved scope, and task-folder artifacts; and re-reading the edited sections for internal coherence (counts, cross-references, ordering rule). Do NOT run `git commit` — the orchestrator commits after the documentation step. Record what was fixed in your review-fix handoff (findings addressed with status, OPEN-row targets applied, lesson changes, template changes, verification commands re-run) per the base template's Inline Execution Output format, and recommend a re-review when the remediation was non-trivial (multiple added rows or any completeness finding).

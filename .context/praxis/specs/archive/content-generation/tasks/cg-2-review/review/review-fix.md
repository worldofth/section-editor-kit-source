# Review Fix — Phase 2 (translate-to-angle + `./content`)

You remediate the findings and apply the metadata/prompt edits the human approved at the Phase 2 human-decision gate. This step runs whenever there is anything to apply: when Decision 1 was `REQUEST_CHANGES` (or `BLOCK` with a scoped fix), OR when any Decision 2 / Decision 3 item was Approve or Modify. It is skipped only when Decision 1 was `APPROVE` AND every Decision 2 / Decision 3 item was Skip. In particular, an APPROVE on the code with an approved Section 3 recommendation still runs this step to land the `composition-diagram.md` registration of the new `translate-to-angle.md` template — lesson and template-catalogue edits always apply inline, even when no code fix runs.

Follow `.context/praxis/templates/review/review-fix.md` as the source of truth for the remediation mechanics (present findings, assess complexity, the inline-execution vs task-creation vs sub-phase paths, the composition-diagram sync discipline, lesson-index edits, the output format). This prompt records only the Phase-2-specific scope and the one deviation from that template's default flow.

## Scope is already decided — do not re-ask

The base review-fix template was written to scope the work with the human itself. For this pipeline the scoping is already settled at the human-decision step. This step is wired `dynamic.handoffs: all`, so the human-decision handoff is injected as dynamic context; read it there, or directly from `handoffs/human-decision-result.md` in this task folder if you need the on-disk copy. Read it together with the review report at `.context/praxis/specs/content-generation/reviews/phase-2-review.md`, and execute exactly the scope the human recorded there — which code findings to fix, which lesson recommendations to apply, which template-catalogue recommendations to apply. Present what you are about to do for confirmation, but do not re-run the "what would you like to fix?" scoping dialogue from scratch; the decision handoff is authoritative. If "fix all" was recorded, it means every finding at every severity plus all approved lesson and template changes — Lows included.

## Remediation specifics for this phase

- The deliverable is markdown/YAML template content. Fixes REPLACE the problematic content (per `refactors-replace`); do not leave the old wording alongside the corrected wording.
- **Validation is markdown-review, not a runtime suite.** There is no type-check / lint / test / build gate for a template-authoring diff. After fixes, re-read the changed deliverable(s) in full and confirm internal coherence, the corpus-source citations still resolve, and the corrected sections read cleanly. Record this as the validation outcome. Do not report an absent runtime gate as a failure.
- **Composition-diagram sync.** If the approved template-catalogue recommendations add or change `translate-to-angle.md`'s catalogue entry, apply the change to `.context/praxis/templates/composition-diagram.md` in this same pass: add (or correct) the Generator-Templates subsection (backtick-wrapped H3 path, "what it contains" / "suited for" / examples), update the `Template Reference` list, and add selection guidance contrasting it with the sibling generator templates. A new template file with no catalogue entry is effectively dead — never leave it unregistered.
- **Assumption-log edit.** If the review recommended advancing the A2 row in `spec.md`'s Assumption Validation Log, apply the small `spec.md` edit as part of remediation (this is a metadata edit, applied inline regardless of the code-fix path).
- Lesson-index and template-catalogue edits are always applied inline, even if code findings were deferred to a follow-on task.

## Boundaries and output

Do not run `git` staging or commits — the orchestrator commits after the documentation step. Record a `type: review-fix` progress session and return the review-fix handoff per the base template's output format (findings addressed, deferred findings, lesson changes applied, template-catalogue changes applied with the composition-diagram sync note, validation outcome). Recommend a re-review if the remediation was non-trivial.

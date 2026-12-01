# Task Creation Result — pds-final

## Task overview

- **ID:** pds-final
- **Title:** Spec completion — remove from active, add to completed
- **Phase:** 999 (spec closure)
- **Type:** standard task (generator → evaluator → documentation)
- **Dependencies:** pds-review-full, plus a phase-998 closure-fix review if pds-review-full's review-fix creates one

This is the terminal task of `plugin-directory-submission`. It removes the spec's entry from `.context/praxis/specs/active.yaml` and appends a `status: completed` entry to `.context/praxis/specs/completed.yaml`. It runs only after the full-spec review passes.

## Template catalogue patterns referenced

- **Base pipeline:** `templates/base/standard-pipeline.yaml`.
- **generator/general.md:** the backbone for a well-specified mechanical edit. The approach is adapting `ms-final`, the most recent instance of the same task shape, which was revised at two review gates.
- **evaluator/prompt-markdown-only.md:** `validations: []`, with Phases S, P and Q and Po skipped.
- **documentation/standard.md:** no deviation is expected from a two-file index edit.

## Validations rationale

`validations: []`. The deliverable is two YAML data-index edits, and no command in `config/commands.json` applies. The evaluator's YAML parse and diff-shape assertions stand in for a runtime gate.

## Prompt design choices

The prompts guard three ways this task can go wrong:

- **Removing the wrong entry or both entries.** `plugin-directory-submission` is now the first entry in `active.yaml`, with `go-live` after it. The generator is told so, and the evaluator asserts a pure deletion and a parse result of `['go-live']`.
- **Overstating the outcome.** The Phase 6 work (domain swap, runbook, listing) did not happen in this spec. The summary must frame it as superseded with named successor owners, and the evaluator's Q phase treats any claim that it shipped as material inaccuracy.
- **Fabricated figures.** Counts and hashes must come from the review's appendix G or the phase reviews. The deviation count comes from the structured fields, because pds-5-2 D1's notes text contains a misleading "budget_counted: true" string.

The completed date is read at runtime (`date +%F`), because closure may run days after authoring. The path is in place, matching the recent convention, and there is no folder move.

No static context files were created.

## Concerns and risks

- **Closure decisions are unknown at authoring time.** Whether `follow-up.md` exists, how the AVL rows resolved and whether a closure-fix task was created are all settled by pds-review-full. The prompts read them at runtime and avoid asserting outcomes.
- **Index drift.** If another spec is added to `active.yaml` or `completed.yaml` before this runs, the structural-marker and append-after-last instructions still hold.
- **No runtime gate.** The evaluator's structural assertions are the only safety net for malformed YAML.

## Revision 1 (create-next-tasks review gate, human: fix all until APPROVE)

The generator's Phase 4.5 summary instruction no longer seeds an overclaim. It names the key classes the config editor still drops (unknown keys inside field sub-objects, and keys named like a form handle or containing a dot) and forbids calling the round trip lossless. The evaluator's Q phase checks for that overclaim. The generator takes phase outcomes from the reviews, not from the phases table's Status column, which may not have been maintained. The evaluator's append-point check has the same drift clause as the generator. The commit subject is within 72 characters. The documentation step's register wording matches pds-review-full's revised closure model: only its closure tokens survive the sweep, plus the `[ms-6-2]` inbound anchor if the human kept it.

## Revision 2 (second review gate, human: fix all until APPROVE)

The summary instructions no longer hard-code outcomes that closure may change. The still-dropped key classes, the successor owners and the next_task wording are all read from the closure record, with a Phase 998 line if a closure fix exists. The evaluator's Q checks follow the same record. marketing-site joins the no-touch boundary, and its status is recorded as an environment signal only.

## Revision 3 (third review gate, human: fix all until APPROVE)

The generator reads the highest-numbered pds-review-full handoff of each step, because a retried review leaves earlier attempts' files beside the latest. The evaluator records concurrent edits under go-live or another spec as an environment signal rather than iterating. The documentation step expects any token naming a phase-998 task to be closed by that task and flags it otherwise.

## Revision 4 (fourth review gate, human: fix all Lows)

The generator and evaluator now count a pds-review-full review-fix handoff only if it belongs to the final attempt, and read the highest-numbered handoffs. The reviews glob is corrected (it missed `phase-4.5-re-review-2.md`), and a missing period is fixed. Revision 1's "kept inbound anchor" wording above is superseded by revision 2. The `spec.md` `[ms-6-2]` line is a citation of marketing-site's live copy, as the documentation prompt states.

## Revision 6 (sixth review gate, human: fix all Lows)

The P998 summary bullet now follows P5, and a joined sentence in the supersession bullet is split in two.

## Revision 5 (fifth review gate)

No change to pds-final. That revision touched only pds-review-full's review prompt (the out-of-pipeline sweep split) and its documentation step.

## Revision 7 (seventh review gate, human: fix all Lows)

The documentation step takes the progress entry's status from the evaluator's `overall_status` instead of hard-coding `passed`. It also gives a failure subject and body, so a failed evaluation is never committed as a closed spec.

## Amendment (pds-998-review review-fix, 2026-10-13)

Origin: pds-998-review finding M2 (the planned Appendix C finding), approved at its human-decision gate ("code fix all"). The generator prompt gains Step 4: set the Status cell of every row in `spec.md` § Implementation Phases to `complete` or `superseded (<successor>)` (rows 1-5 `complete`, row 6 `superseded (go-live)`, row 998 `complete`), so the scope becomes three files. The evaluator gains Phase S check 5, which fails any row still reading `pending` and allows only Status-cell changes in `spec.md`; its scope check allows `spec.md`. The documentation prompt's `spec.md` no-change assertion, session record and commit body follow suit.

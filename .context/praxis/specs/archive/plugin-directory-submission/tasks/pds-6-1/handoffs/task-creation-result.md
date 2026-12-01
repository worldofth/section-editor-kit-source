# Task Creation Result — pds-6-1

## Task overview

pds-6-1 points the free plugin at its production websites. It swaps `SEK_DOCS_BASE_URL` (the base of every in-admin docs link) and the `Plugin URI` header, adds the docs and marketing links `readme.txt` has carried as a coordination note since pds-4-2, adds the `release:free` script, retires the placeholder bypass from the notes and runbook that describe it, and proves every link live. It validates assumption A5 and closes three notes (`[pds-4-2 → pds-6-1]`, `[pds-3-2 → pds-6-1]`, `[pds-3-review → pds-6-1]`). Maker decision D1 blocks it until the domains are bought, and the maker confirmed at task creation that they are not bought yet, so the block is built into the task as its first step.

## Template catalogue patterns referenced

The pipeline is the standard shape with a leading `type: human` domains gate, following marketing-site ms-8-2's extraction gate and pds-4-3's visual-approval gate. The gate has a `not-yet` decision that is an orchestration wait: no handoff, no status change, no commit, and the run ends. Without it, work-next would re-dispatch a task it cannot run, or record a failure for an outside event. The generator follows `generator/general.md`, with the escalation channel borrowed from `base/evaluator-first-pipeline.yaml` (d), stated in the task's `index.yaml` comments. The evaluator adapts `evaluator/php-evaluator.md`. It drops browser testing, adds an independent live link table reconciled both ways with the generator's, sweeps with visible end markers, and calls `bash scripts/plugin-check.sh` directly (pds-5-1 D1). It also replaces the template's hard-coded container names with compose services, a carry-forward from pds-5-review. Documentation uses `documentation/deviation.md`, raised to sonnet for the A5 flip and the closures.

## Validations rationale

The validations are `php-test` (DocsLinksTest and the full suites), `check-pot` (added: `make-pot` extracts the `Plugin URI` header, and the committed `.pot` carries the GitHub URL as a msgid), `check-package` (must now exit 0 with no flag, through `release:free`) and `plugin-check` (the Phase 5 gate stays green after the header and readme change). All four tokens exist in `commands.json`. `browser` is excluded because no admin UI changes; the links are proven with curl.

## Prompt design choices

The URLs reach the generator only through the gate's handoff, so nothing in the prompt can carry a stale or invented domain. The plan's file list was widened to what the open notes and Phase 5 left behind: `release:free`, the `commands.json` notes that say "expected to exit 1 until pds-6-1", the runbook's packaging step (pds-6-2 is added as a dependency so the runbook exists), and `pcp-report.md` § 9's four domain items. The link check covers all 15 `DocsLinks` entries, including the three Premium docs pages and the field-type closure, plus every readme URL, with `#fragment` anchors checked in the returned HTML. A 404 is a docs-site gap the task cannot fix, so it escalates instead of substituting a path. The `nested-repo-extraction-inheritance-breaks` lesson is applied where it bites: any diagnosis search in `docs-site/` uses an explicit path and a positive control, and the evaluator confirms neither nested repo changed. `flip-avl-row-at-validating-phase-not-closure` is applied by having the documentation step flip A5 in this task, from the live table.

## Concerns and risks

The task depends on the live docs site carrying every path the plugin and the readme name. The readme paths were written at pds-4-2 against a local docs build, and a slug may have moved. The escalation channel covers this, but it can turn the task into a docs-site fix the maker runs first. `Author URI` (`https://tom-hopkins.com`) is left alone unless the maker says otherwise at the gate. The gate's `not-yet` route holds work-next on pds-6-1 until the domains exist, because pds-6-3, pds-6-4 and the phase review all depend on it. That is the intended block, and the gate tells the maker so.

## Post-review revision (create-next-tasks phase review, REQUEST_CHANGES: fix all)

`next: stop` is now defined where it is used. It skips task completion and the continuation logic, and ends the turn. A resumed run skips the gate (M1). The live link check moved to the generator's Step 1, before any edit, so an escalation always leaves a clean tree. `index.yaml` now carries evaluator-first rules (d) and (e): an answer that needs work outside the task, such as fixing a docs-site page, stops the run, and the next run resumes at the generator. A docs-site gap the evaluator finds is an uncounted Routing result, not an `iterate` (M9).

The generator's and evaluator's link sets are now defined identically: every `DocsLinks` entry, every readme URL, and the header URIs (M7). The other fixes:

- The positive control searches for the full `docs_base_url` (L1).
- The "until pds-6-1" sweep is case-insensitive. The two stale strings in `scripts/check-package.mjs` may now be edited, strings only, with type-check, lint and the check-package test (L2).
- The `pcp-report.md` § 9 bypass and AC 6 rows are updated too (L3).
- The gate takes an optional `author=` URL (L4) and warns that `abort` blocks the submission chain (L5).
- The documentation step adds pds-6-1 to the diagram's `tasks:` list (L7).
- The `example.com` aside is gone (L16).
- The runbook edit locates Block E (Pre-submission checklist) by name (H1).

## Second post-review revision (create-next-tasks re-review, REQUEST_CHANGES: fix all)

The fixes in this pass:

- Both stacks come up in Step 0, before Step 2's `make make-pot` needs the premium container (N-L2).
- The resume path is fully specified (N-L3):
  - rule (e) is stated as a deliberate override of the base template's rule, because the outside work is a docs-site page and this task's inputs do not change;
  - escalation records are committed under a narrow `[pds-6-1]: chore - Record escalation` exception;
  - a late (Step 5) stop with source edits in the tree leaves them uncommitted, with a warning to the maker;
  - iteration numbers continue from `handoffs/index.yaml` on resume.
- Both link lists use the header URIs as they will be after the edit, and both dedupe, so they reconcile exactly when an author URL is given (N-L4).
- The evaluator's scope check allows the task's own handoffs.
- The nested-repo search advice no longer claims a root search skips the repos.

## Fourth post-review revision

The `bash -n` check on the edited Block E stanza now runs on a copy with the placeholders replaced by dummy words, because literal `<PLACEHOLDER>` tokens are a shell syntax error (Q-M1).

## Sixth post-review revision

On 2026-10-07 the current Author URI, `https://tom-hopkins.com`, did not resolve. The domains gate now curl-checks the effective Author URI alongside the two production URLs. When it is dead, the gate asks the maker for a live `author=` URL. A dead header URI found later is escalated, or routed uncounted, as the maker's to fix at the gate (S-M1). The documentation step's diagram and commit steps are limited to a pass, and an abort gets its own commit message (S-L2).

## Seventh post-review revision

A header-URI escalation is now applied by writing the next domains-result, after the same curl check the gate makes, so the generator and evaluator keep a single source for the URLs (T-L2).

## Eighth post-review revision

`FREE/includes/DocsLinks.php` is now in Boundaries, for path strings only. It may be edited only when a maker decision names a corrected path, or an evaluator `iterate` names a plugin-side path error, and always together with the matching `DocsLinksTest` assertion. The evaluator's scope check allows exactly that, so the "corrected path" escalation answer can be applied (U-M1). A failed session still re-carries the open notes.

## Ninth post-review revision

The evaluator now treats a path that a maker decision names as a correction as replacing the note's or the registry's path, so an applied correction is not flagged as a missing link (V-L1).

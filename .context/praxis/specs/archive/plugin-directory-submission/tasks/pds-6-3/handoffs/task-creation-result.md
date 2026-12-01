# Task Creation Result — pds-6-3

## Task overview

pds-6-3 is the wp.org submission itself: account creation, the Contributors confirmation, the pre-submission checklist, the ZIP upload, a review loop of about fourteen business days, and the first SVN release. The maker executes it by hand from `RELEASING-WPORG.md`. The task's job in the pipeline is to hold the state across the weeks the loop takes, to route the reviewer's change requests into proper tasks, and to settle the three assumptions only a human review can settle: A1 (theme writes), A3 (the guarded `page.php` edit) and A7 (un-minified source for guideline #4).

## Template catalogue patterns referenced

There is no generator or evaluator. The pipeline is a single `type: human` step followed by documentation, the shape the plan and the `conversational-vs-autonomous` lesson call for. The gate prompt follows marketing-site ms-8-2's extraction gate: a read-only preflight, a presentation, one inline decision, verbatim recording, and `routing` plus `task_status_intent` per path. It adds one thing ms-8-2 did not need, re-presentation across sessions. The `progress` decision records the state and stops, and so does `review-fix-needed`, with the task still pending. Each commits its own record, because no documentation step follows those two paths. Reviewer change requests use work-next's inserted-sibling rule rather than the plan's fractional 6.5 phase, as the maker agreed. Siblings are registered as dependencies of pds-6-3, so the gate cannot be re-presented early, and the maker authors them with create-next-tasks. Documentation adapts `documentation/deviation.md` to read the submission-results in place of generator and evaluator handoffs.

## Validations rationale

The validations are `[]`. Nothing here is code. The gates that matter (`check:package`, Plugin Check, `check:wporg-assets`) run inside the runbook's Block E (Pre-submission checklist) before every upload, and each sibling task carries its own validations. The `listed` decision is verified read-only from the orchestrator, against the public listing, the plugins API and the public SVN listing over HTTPS, which works without `svn` installed.

## Prompt design choices

The prompt is built so that a session weeks from now can pick up exactly where the last one stopped. Every presentation reads every prior submission-result. Each Record value the runbook defines is captured, and every reviewer email is kept verbatim, because the phase review and the full-spec review will audit them. The orchestrator's role is bounded twice: it never touches credentials or wp.org writes, and its commit exception names its paths. The documentation step's AVL instructions cover both outcomes for each assumption. A rejected `page.php` edit is a legitimate `Refuted`, with the template-only fallback that the plan prepared.

## Concerns and risks

work-next re-presents the gate on every run while the review is pending. That is intended, but a maker who runs work-next for other reasons will meet it each time; `progress` makes that cheap. A reviewer may ask for something the spec never anticipated, such as a public source repository instead of in-plugin source for A7. The sibling route handles code changes, but a policy demand may need the maker to re-scope, which `abandon` or a follow-up spec would carry. The gate's read-only `listed` checks assume wp.org's public SVN HTTPS listing and plugins API keep their current shapes. If they do not, the gate shows the failure and the maker decides.

## Post-review revision (create-next-tasks phase review, REQUEST_CHANGES: fix all)

`next: stop` is defined in `index.yaml` and the gate: record and commit, then skip documentation and continuation, and end the turn (M1). The sibling entry is inserted immediately after the last `pds-6-3*` entry, so that create-next-tasks authors it before `pds-review-full`. It carries every schema field, and depends on pds-6-1 and pds-6-2 (M2). Every submission-result now opens with machine-readable lines (`decision`, `blocks_done`, `wporg_username`, `submitted_sha256`, `slug`, `listing_url`, `svn_revision`, `routing`), which pds-6-4 and the phase review read (M3). The plugins API call uses `curl -g` (M4). The `Contributors:` correction is the orchestrator's one in-repo edit. It is committed under the narrow exception before Block E (Pre-submission checklist) runs (M5).

The other fixes:

- Blocks are cited by letter and name (H1).
- `review-fix-needed` accepts a Block E gate failure as its trigger, and an all-reply-only round is recorded as `progress` (L8).
- On `abandon`, A3 gets an explicit deferral instead of a bare `Pending` (L13).
- Blocks A to D done while pds-6-1 waited are recorded at the first presentation (L18).
- The global `advisory_template` lists all four decisions (L6).

## Second post-review revision (create-next-tasks re-review, REQUEST_CHANGES: fix all)

The fixes in this pass:

- The submission-result's machine-readable lines are written bare, as the file's first lines, and every result carries forward the latest known value of every field. The newest result is therefore self-sufficient for pds-6-4 and the phase review (N-L5).
- Block E is run with the maximum timeout, or in the background, because the harness alone takes minutes. Its gates log to files.
- The `listed` prompt names Block H2 (Commit and tag the first release), the runbook's new home for the irreversible commit.

## Seventh post-review revision

The documentation step's diagram update is limited to `listed`. On `abandon` it changes no diagram, so SVN stages that never ran are not drawn as executed (T-L1).

## Eighth post-review revision

On `listed`, only the first-release diagram stages (Blocks H and H2) become solid. The later-release stages (Blocks I and I2) stay dashed, as the documented ritual, because they have not run (U-L1). The `abandon` commit body names only facts that apply.

# Task Creation Result — pds-6-2

## Task overview

pds-6-2 writes `RELEASING-WPORG.md` at the repository root. It is the runbook the maker follows in pds-6-3, from creating a wp.org account through the human review to the first SVN release, and again for every later release. It discharges four coordination notes: the `sek_` prefix rationale, `sek_render_sections()` joining the theme-facing group, the pro-minus-free re-derive step, and the pds-6-2 half of the Contributors confirmation. It also turns `pcp-report.md` § 9 into an executable pre-submission checklist. It runs first in Phase 6 because it needs no domains.

## Template catalogue patterns referenced

The generator adapts `generator/markdown-content-authoring.md`. Its schema-conformance slot becomes a block contract taken from marketing-site ms-8-2's extraction runbook, the catalogue's irreversible-operation note: lettered self-contained blocks, `set -euo pipefail`, if-then-exit hard stops and literal placeholders. Each block also gets the Who, Pass and Record lines this runbook needs. The Record lines are what pds-6-3's gate writes into its handoff. The portability slot is replaced by a credential sweep, because this file is meant to be repo-specific. The evaluator adapts `evaluator/prompt-markdown-only.md`, with phases S, P, C and A, Po replaced by the credential sweep, and Q. Phase P runs the runbook's own inventory command, and Phase C curls the cited handbook pages. Documentation uses `documentation/deviation.md`, because the handbook may legitimately reorder the plan's steps.

## Validations rationale

The validations are `[]`. The deliverable is markdown, and no command in it may be run here: it covers submission, SVN and the account. The evaluator checks commands against `package.json`, the `Makefile` and the scripts, runs `bash -n` on every shell block, and runs the one read-only command whose output the document depends on (the function inventory).

## Prompt design choices

The prompt is built for a document that will be executed weeks later by a human, against irreversible external systems. Three maker facts gathered at task creation shape it: there is no account yet, the maker runs every web step and SVN commit, and `svn` is not installed on the host. wp.org rules must come from the live handbook, fetched with curl and checked with rg, with citations, because they change and memory is not a source. The plan's inventory command is corrected to run from inside the plugin; from the repo root its `!tests/**` glob lets `tests/bootstrap.php`'s helpers through. The review-loop block is written to match pds-6-3's gate decisions, and changes the reviewer asks for become inserted sibling tasks authored with create-next-tasks. The packaging block is shaped so that pds-6-1, which now depends on this task, can switch it to `release:free` with one edit.

## Concerns and risks

The handbook's account and SVN-password requirements, its submission form, and the `Stable tag` order of operations may differ from the plan. The prompt makes the handbook win and has the difference recorded, so a deviation here is expected rather than alarming. A wp.org page may also be unreachable or rendered client-side at run time. The prompt allows a fact to be marked "not confirmed" at its point of use, but too many such marks would make the runbook weak, and the evaluator's Phase C is where that would surface.

## Post-review revision (create-next-tasks phase review, REQUEST_CHANGES: fix all)

The block contract now fixes the letters and headings, Block A (Prerequisites) to Block J (Reviewer notes). Every other Phase 6 prompt cites blocks by letter plus name. The generator may add lettered sub-blocks but never renumber, merge away or rename one of the ten (H1).

The other fixes:

- The runbook uses `curl -g` for the plugins API's bracketed URL (M4).
- Block C (Contributors) routes a correction through the orchestrator's narrow commit exception in pds-6-3, never a hand commit (M5).
- Block A puts the SVN working copy `<SVN_WC>` outside the monorepo, with a hard stop, and states that Blocks A to D need no domains (M10, L18).
- Block E (Pre-submission checklist) hard-stops unless pds-6-1's domain swap is in.
- Block H (First SVN release) and Block I (Later releases) hard-stop unless the build ZIP's sha256 equals the submitted one (M10).
- The credential sweep allows wp.org addresses cited from the handbook (L12).

## Second post-review revision (create-next-tasks re-review, REQUEST_CHANGES: fix all)

The irreversible SVN commits now sit in two mandatory sub-blocks, Block H2 (Commit and tag the first release) and Block I2 (Commit and tag a later release). Blocks H and I prepare the working copy and end by printing `svn status` and the `diff -r` result, so the maker reads them before anything is committed (N-M3). SVN blocks start with `cd <SVN_WC>`, and the evaluator now accepts that as well as `cd` to the repo (N-M2).

The other fixes:

- Every post-submission URL uses a `<SLUG>` placeholder. A different assigned slug is routed as a review round, because it also changes the text domain (N-L6).
- Every sentence that depends on pds-6-1 is confined to Block E, the only block pds-6-1 may edit, and the evaluator checks this (N-L7).
- Block E's gate commands log to a file and print their exit code, because the harness run is long.

## Third post-review revision (create-next-tasks second re-review, REQUEST_CHANGES: fix all)

The fenced-block rules now match where each command runs (P-M2):

- Repo parts `cd` to the repo. SVN parts `cd <SVN_WC>` and name monorepo files by absolute path.
- Blocks H and I each have a repo part followed by an SVN part. Block H's repo part makes the sha256 stop and does the `svn checkout`, so the SVN part never `cd`s into a working copy that does not exist.
- Block A creates `<SVN_WC>`'s parent directory.

The check that keeps pds-6-1-dependent wording inside Block E now uses a narrow pattern (`pds-6-1`, `placeholder-urls`, `allow-placeholder`, `placeholder bypass`), so the placeholder list and the `<SLUG>` prose no longer trip it. Block A no longer names pds-6-1, so it cannot contradict that check (P-M1). Gate logging uses `rc=0; cmd > log || rc=$?`, so a failing gate still prints its exit code under `set -e` (P-L1).

## Fourth post-review revision (create-next-tasks third re-review, REQUEST_CHANGES: fix all)

Literal `<PLACEHOLDER>` tokens are a shell syntax error, so every `bash -n` check (here, in pds-6-1, and in the phase review and its review-fix) now runs on a copy with each placeholder replaced by a dummy word. The runbook keeps its literal placeholders (Q-M1). Block E's inventory command runs in a subshell, and no fenced block may change directory after its opening `cd` outside one. Without this, a later gate would run in the plugin directory (Q-L1). Block I's Pass line must agree with the `Stable tag` order confirmed for Block I2. The only difference it may allow is that one readme line, and only when the handbook's order needs it (Q-L3).

## Fifth post-review revision

The evaluator's placeholder extraction now matches digits, so `<SUBMITTED_SHA256>` is counted (R-M1). Block I's sha256 stop uses a placeholder of its own, `<RELEASE_SHA256>`, which holds the value that release's Block E run recorded. It is kept distinct from the approved 1.2.0 `<SUBMITTED_SHA256>` in both the generator and the evaluator (R-L1).

## Sixth post-review revision

Block A starts the two Docker stacks on separate lines, rather than with an `&&` chain that both breaks the block's no-`&&` rule and hides a failure under `set -e` (S-L1).

## Seventh post-review revision

The documentation step's diagram update and commit message are now limited to a pass, and a guardrail failure gets its own commit message (T-L1 class).

## Eighth post-review revision

A failed session still re-carries every open note, so the ledger stays complete.

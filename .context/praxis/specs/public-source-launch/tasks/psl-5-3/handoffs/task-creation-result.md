# Task Creation Result: psl-5-3

## Task overview

psl-5-3 deploys both sites to production through `operations/site-deploys.md`, running Blocks A, B, C, D and D2 once per site. The maker runs the pushes, merges and web steps at a main-thread gate, and a read-only verifier then checks the bytes both hosts serve. The deploys carry everything committed and unpublished:

- **Marketing:** psl-2-6's rebuilt kit ZIP and psl-5-2's source link, `_redirects` and workflow bump.
- **Docs:** psl-2-5's manifest commit, psl-3-5's 1.0.1 changelog, psl-5-1's rename pass and psl-5-2's link and `_redirects`.

After this task, `operations/launch.md` Block B's precondition (both platform hosts redirect) should hold, which is what Phase 6 needs before noindex comes off.

## Template catalogue patterns referenced

The base is `templates/base/human-gate-pipeline.yaml` rule (i), the gate-only runbook plus read-only verifier variant, specified by reference. The prompts follow go-live gl-8.5-3, the closest precedent (one runbook covering both sites), with these changes:

- **Block B step 2.** It runs in a pre-approved variant for already-committed changes.
- **Fence files.** They live in `build/release-run/psl-5-3/` (Phase 3 Rec 5).
- **Shape sweep.** The secret and personal-data sweep gains webmail shapes (psl-4-review C1).
- **Verifier.** It runs `launch.md` Block B's precondition script verbatim, and it adds the kit ZIP digest and the old-name sweep of the served docs.

The verifier uses `evaluator/prompt.md`'s Live served-bytes comparison and Live link table sections.

## Validations rationale

The validations are `[check-prefix]`. The plan gave `[]`, as rule (i) does for the verify step. `check-prefix` was added under Phase 3 Rec 4 for two reasons. The documentation step may edit `operations/site-deploys.md`, which the sweep reads, and the test file `check-prefix-sweep.test.ts` anchors into `operations/`. The verifier also runs `npm run check:prefix -- --include-docs` at the deployed commit, which settles the spec acceptance criterion's "zero hits" with docs-site included.

## Prompt design choices

The maker made two decisions at task creation (2026-12-01):

- **Already-committed variant.** Each site repo's local `main` holds unpushed commits, and psl-5-1 and psl-5-2 add more. The chapter's Block B step 2 (`add -- <FILES>` then `commit`) would fail with nothing to commit. Step 2 therefore keeps its guards and `switch -c`, and lists the stacked commits instead. This is recorded as one pre-approved `D{n}` per site, so every finished run is recorded as `deviated` (any `D{n}` makes it so), and documentation adds the variant to the chapter.
- **D2 included.** Block D2 is included, though the plan said "Blocks A-D".

The preflight pins the expected commit stack from the records and checks noreply authorship by domain only. The usage cadence rule needs no reading: the last one was 2026-11-20 and far below 50%. Noindex stays on. Each platform host is read before Block D (200 at authoring) and after it (301 expected).

The verifier compares served text with fresh builds of `origin/main` on the pages this deploy changed. It counts the source link inside the footer region quote-tolerantly, because Netlify rewrites attributes. It reads the live kit ZIP's sha256 against the committed file. At authoring the live ZIP was `8b930499…`, equal to `origin/main`'s, and the committed ZIP was `28fd5c40…`.

## Concerns and risks

There are two production builds. A wrong preview or a failed live check stops the run rather than prompting a re-run of Block D. The `_redirects` rule names the exact production platform host, so a Deploy Preview host should not redirect, and the preview check asserts that. If Netlify applied the rule more broadly, the preview check would catch it before the merge. A scheduled run of the purge workflow on `@v5` may not happen before the verifier runs, so that check is report-only and routed to psl-5-review. The documentation step always switches to `deviation.md` here, because the pre-approved variant is a `D{n}`.

## Revisions after review

Round 1 (`task-creation-review-1.md`; the maker said keep fixing until APPROVE):

- **H6.** `gh` is not installed and the marketing repo is private, so the verifier cannot list the purge workflow's runs. The maker reads the latest run in the Actions tab after marketing's Block D, and the record carries `mkt_purge_workflow_last_run`, which is report-only.
- **H7.** Any `D{n}` makes a run `deviated` (`handoff/runbook-result.md`). Every finished run here carries the two pre-approved variants, so it is recorded as `deviated` with `maker_reply`. The decision menu and `index.yaml` descriptions are reworded to match.
- **H8.** The marketing build regenerates the kit ZIP only when its mtime guard finds it stale, so the verifier relies on the live sha256 rather than a clean status.
- **M5.** The record gains header lines for each fence's exit, Block A's head and status match, Block C's planned deploys, and each repo's `origin/main` before the deploy. The verifier's noreply range uses that last value.
- **M6.** The documentation prompt cites `deviation.md`'s step numbers.
- **Lows.**
  - L4: the platform-host read is a check file.
  - L5: the record sweep plants one control per pattern.
  - L6: the chapter's variant fence gets its placeholders back.
  - L7: `tasks_with_deviations` is recomputed.
  - L11: the title says A-D2.

Round 2 (`task-creation-review-2.md`, delta; keep fixing until APPROVE): every round-1 finding was RESOLVED.

- **R2-M1.** The round-1 report's copies spelled two exposure-sweep shapes literally (its finding L5, line 308). That line is redacted to split form in all four copies, and the six-pattern sweep over the four task folders now exits 1. The redaction is the only edit to a saved round file.
- **Lows.**
  - R2-L1: psl-5-1's documentation records the pre-commit exit 2 and the in-process `docs hits 0`.
  - R2-L2: the exact exit-2 line, `[check-prefix] could not run: cannot read …: ENOENT…`, with npm's header lines allowed.
  - R2-L3: the marketing test and describe names are quoted in full.
  - R2-L4: psl-5-2's `$tmp` is defined.
  - R2-L5: the host rule is inserted above psl-5-1's slug lines, not appended.
  - R2-L6: psl-5-1's evaluator requires a `301` `_redirects` line for any changed route.

Round 3 (`task-creation-review-3.md`, delta): all seven round-2 findings RESOLVED; 26 of 26 changed-hunk facts TRUE; 0 High, 0 Medium, 0 Low open; recommendation APPROVE.

# Review: pds-6-review — Phase 6 (Submission & SVN runbook)

You are conducting the single-phase code review of Phase 6 of the `plugin-directory-submission` spec.

- Spec name: `plugin-directory-submission`
- Spec path: `.context/praxis/specs/plugin-directory-submission`
- Phase number: `6`
- Phase title: Submission & SVN runbook
- Task-ID prefix for commit sweeps: `pds`
- Report output path: `.context/praxis/specs/plugin-directory-submission/reviews/phase-6-review.md` (or `phase-6-re-review.md` if a prior report exists)
- Working directory for all commands: `/data/projects/wp-component-editor/`

Phase 6 took the plugin from a green local gate to a listed plugin:

- **pds-6-2** wrote `RELEASING-WPORG.md` at the repo root. Its blocks have fixed letters and names, from Block A (Prerequisites) to Block J (Reviewer notes), plus the commit sub-blocks H2 and I2. They run from wp.org account creation through the review loop to the first SVN release (Blocks H and H2) and the `Stable tag` ritual (Blocks I and I2). It ran first, because it needed no domains.
- **pds-6-1** opened with a maker gate for the production URLs (decision D1). It swapped `SEK_DOCS_BASE_URL` and the `Plugin URI`, made `DocsLinksTest` derive from the constant, added the readme's docs and marketing links, regenerated the `.pot`, added `release:free`, rewrote the `commands.json` notes and the runbook's packaging step, proved every link live, and flipped A5.
- **pds-6-3** was the maker's submission, run as a main-thread gate over weeks (`progress`, `review-fix-needed`, `listed`, `abandon`). Each `submission-result-<n>.md` starts with machine-readable lines: `blocks_done`, `wporg_username`, `submitted_sha256`, `slug`, `listing_url` and `svn_revision`. Any reviewer-requested change landed as an inserted sibling task (`pds-6-3a`, …). A `Contributors:` correction, if one was needed, was committed by the orchestrator under the gate's narrow exception. Its documentation step flipped A1, A3 and A7 from the review thread.
- **pds-6-4** swapped the starter-kit README's placeholder for the listing URL in the nested marketing-site repo, regenerated the kit ZIP, and closed the inbound `[ms-6-2]` note.

## Methodology and output format — follow the base template

Read `.context/praxis/templates/review/phase-review.md` and follow it in full as your methodology and output-format contract. Honour these verbatim:

- The **three-section spine**: `## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`, in that order, each equally prominent.
- The **pre-spine headers** (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`) and the severity-prefixed finding IDs.
- The sub-headers inside Sections 2 and 3.
- The Context Loading Procedure, including:
  - the out-of-pipeline-commit sweep with prefix `pds`, run in the monorepo **and** per nested repo (`git -C marketing-site log`, `git -C docs-site log`);
  - the open coordination-note sweep (`rg -n 'COORDINATION-NOTE \(open\)' .context/praxis/specs/plugin-directory-submission/progress .context/praxis/specs/plugin-directory-submission/spec.md`; record each note's disposition as found, against its newest re-carry);
  - the AVL terminal-state checkpoint.
- The Lesson Alignment Verification, the AC Domain Rule, and the closing `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK`.

Do not re-state the base template's output scaffold here. The sections below ADD Phase-6 focus areas on top of the spine.

Load each task's `handoffs/task-creation-result.md`, `manifest.yaml`, every handoff in order and its progress session. That includes pds-6-1's `domains-result-*.md` and any `decision-*.md`, every one of pds-6-3's `submission-result-*.md`, and every inserted sibling task's folder (`tasks/pds-6-3a/` …; list them from `tasks/index.yaml`).

## Decided scope — judge these as decisions, not gaps

These were maker or task-creation decisions (2026-10-07), recorded in the task manifests:

1. **pds-6-1's domains gate** (`proceed` / `not-yet` / `abort`), with `not-yet` as an orchestration wait that writes nothing; `pds-6-2` added to pds-6-1's dependencies; and its escalation design (`pds-6-1/index.yaml`): rule (e) deliberately resumes at the generator after outside docs-site work, overriding the base template, and escalation records are committed as `[pds-6-1]: chore - Record escalation <n>`, which is in-pipeline.
2. **The runbook at the repo root** (`RELEASING-WPORG.md`), with wp.org rules sourced from the live handbook and the corrected inventory command (run inside the plugin).
3. **pds-6-3's shape**:
   - a re-presented main-thread gate with a `progress` decision;
   - `next: stop`, which skips task completion and continuation;
   - inserted sibling tasks, authored with create-next-tasks, instead of a 6.5 phase;
   - the maker running every wp.org web step and SVN commit;
   - a narrow commit exception covering the `progress` and `review-fix-needed` records and the `Contributors:` line correction. Those `[pds-6-3]` commits are in-pipeline, not out-of-pipeline.
4. **The full-spec review stays last** (pds-5-review sign-off 3, record-only). The spec's Review Triggers still list "Full-spec review before submission". The maker's sign-off overrode that trigger, so record it in the appendix; it is not a finding against Phase 6.
5. **Out of scope**: `marketing-site/src/config/urls.ts`'s `WP_ORG_URL` (a Netlify environment setting), and the docs site's own content and deployment.

A decision implemented as decided is not a finding. A decision implemented wrongly or incompletely is.

**Shell facts for every command below:**

- `rg` honours `.gitignore`: sweeps over `build/` need `rg -uu`, and nested repos need an explicit path (lesson `nested-repo-extraction-inheritance-breaks`). Pair every sweep with a positive control and a visible end marker.
- **Scratch convention.** Create one scratch dir outside the repo with `mktemp -d`, print it, and use its literal path in every later call.
- **Never run two of `package:free`, `check:package`, `release:free`, `scripts/plugin-check.sh` or a Playwright project in parallel.**
- There is no host `php`. `svn` may now be installed (the runbook's Block A (Prerequisites)); check with `command -v svn`. Use `curl -g` for any URL containing `[` or `]`. Use `echo '--- <name>'` separators.

## Phase-6-specific focus areas (fold into Section 1 findings and the appendix)

- **The domain swap.**
  - `SEK_DOCS_BASE_URL` and the `Plugin URI` equal the URLs in pds-6-1's latest `domains-result`. The comment at the constant is true. `DocsLinksTest` derives from the constant.
  - Re-curl every `DocsLinks` entry (count them from the live file) and every readme URL yourself, with anchors checked. A link that has broken since pds-6-1 is a finding; route a docs-site gap as a coordination note to the `docs-site` repo.
  - `rg -n -F 'localhost:4321' site/web/app/plugins/section-editor-kit -g '!vendor/**'` and the `rg -uu` equivalent over `build/section-editor-kit` are empty.
  - The readme carries every link `[pds-4-2 → pds-6-1]` asked for, in the right sections, or the corrected path that a pds-6-1 `decision-<n>.md` named in its place. The same holds for a corrected `DocsLinks` path.
- **The release gate, re-run.**
  - Run `make up SITE=free && make up SITE=premium && make isAccessible SITE=free && make isAccessible SITE=premium`.
  - Then `npm run release:free` (exit 0; `placeholder-urls` passes with no BYPASSED line) and `bash scripts/plugin-check.sh` (exit 0). Record the gate block.
  - `npm run check:wporg-assets` (exit 0).
  - `commands.json` parses, has `validation.release-free`, and no note still describes the placeholder bypass as expected or needed for a release.
- **What was released.** This is the load-bearing check of the phase.
  - Confirm the listing at the `listing_url` from pds-6-3's last submission-result. Also check the plugins API `version`: `curl -sg 'https://api.wordpress.org/plugins/info/1.2/?action=plugin_information&request[slug]=<slug>'`.
  - `sha256sum` the fresh `build/section-editor-kit.zip` (after the `package:free` below), and compare it with the `submitted_sha256` in pds-6-3's last submission-result. If they differ, every commit since that differs must be explained (`git log` over the release inputs).
  - If `svn` is available, `svn export https://plugins.svn.wordpress.org/<slug>/tags/1.2.0 <scratch>/tag` and `svn export …/trunk <scratch>/trunk`, then `diff -r` each against a fresh `build/section-editor-kit/` (run `npm run package:free` at HEAD first). Explain every difference: a change landed after the release is fine if it is a later commit, but a file that shipped and is not in the build, or the reverse, is a finding.
  - If `svn` is unavailable, use the public HTTPS listing, compare the top-level file list, and `sha256sum` at least `section-editor-kit.php`, `readme.txt` and one `dist/assets/*.js` fetched over HTTPS. Say which method you used.
  - `trunk/readme.txt`'s `Stable tag` matches the tag.
  - `assets/` holds exactly `wporg-assets/`'s top-level PNGs, and no asset is inside `trunk/`.
  - `Contributors:` matches the wp.org username in pds-6-3's record.
- **The runbook against reality.**
  - Re-run pds-6-2's evaluator checks briefly: command parity against `package.json`, the `Makefile` and the scripts; `bash -n` per fenced block, after replacing each `<PLACEHOLDER>` with a dummy word (`sed -E 's/<([A-Z_0-9]+)>/PH_\1/g' <file> | bash -n`). Check that each fenced block starts with `set -euo pipefail` and then `cd` to the repo or to `<SVN_WC>`, with no later `cd` outside a subshell, and with absolute monorepo paths in SVN parts. Check that every gate uses the `rc=0; cmd > <LOGDIR>/x.log 2>&1 || rc=$?` shape. Check that the pds-6-1-dependent wording (`pds-6-1`, `placeholder-urls`, `allow-placeholder`, `placeholder bypass`) sits only in Block E; the inventory command against the reviewer notes. The tree may have gained a global function in a sibling task.
  - Compare the runbook with what pds-6-3's submission-results say actually happened. Every runbook error or departure the maker recorded must now be fixed in `RELEASING-WPORG.md`, or be a finding. The runbook is what the next release will follow.
  - The fixed block headings (A–J, H2, I2) are intact (`rg -n '^## Block ' RELEASING-WPORG.md`), because pds-6-3's records cite them.
  - Block E (Pre-submission checklist) uses `release:free`, Block H (First SVN release) keeps its sha256 stop and its out-of-repo `<SVN_WC>`, and Block I (Later releases) is complete enough to follow cold.
- **The review loop and the siblings.**
  - Every reviewer email in pds-6-3's records maps to either a reply-only item (answered from the reviewer notes) or a sibling task that passed.
  - Review each sibling's diff as code under the same standards as Phase 5: a fix in source, not an annotation where a fix exists; the gates re-run; the `.pot` regenerated if strings changed.
  - If the reviewer rejected the `page.php` edit, confirm the offer is gone from `StarterInstaller::plan()`, its tests and strings, and the readme and docs claims about it.
  - Every sibling commit carries its `[pds-6-3x]` prefix, in every repo.
- **The starter-kit ZIP.**
  - `git -C marketing-site log --oneline -3` shows pds-6-4's commit.
  - `unzip -p marketing-site/public/downloads/starterkit-kit.zip README.md` carries the listing URL and no placeholder.
  - `starterkit/app/filters.php` in the ZIP carries the `sek/render_mode` opt-in.
  - `cd marketing-site && npm run build && npm run test` are green.
- **Regression surface.**
  - Run `make test`, `make check-pot`, `npm run type-check`, `npm run lint`, `npm run test -- --run`, `npm run build:free` and `npm run build:premium`.
  - If any sibling changed plugin runtime code, run `npx playwright test --project=spot-check-free --output=test-results/pds-6-review/free`, then (only after it exits) the premium project with its own output dir.
  - Record every result in `## Validation Results` (lesson `test-failures-never-out-of-scope`).
- **Diagram.** `.context/praxis/diagrams/architecture/release-pipeline.md` shows `release:free`, no placeholder bypass, and the first-release SVN stages (Blocks H and H2) as executed (solid), while the later-release stages (Blocks I and I2) stay dashed as the documented ritual, with node names that match the runbook.
- **AVL.**
  - A5 is `Confirmed`, from pds-6-1's live link table.
  - A1, A3 and A7 are terminal, from the review thread. A3 is `Confirmed`, or `Refuted` with the template-only fallback shipped. A7 and A1 have moved from their split-evidence state.
  - A2, A4 and A6 are unchanged.
  - No row says `Pending` (lesson `flip-avl-row-at-validating-phase-not-closure`; the full-spec review gates on this).
- **Two earlier-phase items, now that the plugin is public.**
  - **The docs `sek` CLI mention** was tokenised as `[pds-4-2 → docs-site]` and fixed at pds-4-review (L3; `progress/session-023.md`). Confirm the fix still holds: `docs-site/src/content/docs/getting-started/install.mdx` (around lines 91-94) still says the CLI is not part of the plugin ZIP. Search with an explicit path, plus a positive control. A regression there is a coordination note to `docs-site`.
  - **The Bedrock dev-environment notice** visible in screenshots 2 and 4 was accepted by the maker at pds-4-3's first visual-approval gate (`progress/session-022.md`; `reviews/phase-4-review.md`). Those screenshots are now on the public listing, so confirm they are the ones in `assets/`, and raise re-confirmation as a sign-off point. It is not a finding.
- **Coordination notes.** At authoring time the live ledger (`progress/session-032.md`, lines 107-124) carried 18 open notes.
  - **Addressed to Phase 6:** `[pds-4-2 → pds-6-1]`, `[pds-4-2 → pds-6-2]`, `[pds-3-2 → pds-6-1]`, `[pds-2-2 → pds-6-4]`, `[pds-2-2 → pds-6-2]`, `[pds-2-5 → pds-6-3]`, `[ms-6-2, re-carried → plugin-directory-submission]`, `[pds-1-review → pds-6-2]`, `[pds-3-review → pds-6-1]`, `[pds-3-review → pds-6-2]` and `[pds-5-2 → pds-6-3]`. The Phase 6 tasks were expected to close all of these. pds-6-2 was expected to re-address the Contributors note to pds-6-3 as `[pds-6-2 → pds-6-3]`.
  - **Addressed to the full-spec review:** two `[pds-4.5-2 → pds-review-full]`, `[pds-4-review → pds-review-full]`, two `[pds-4.5-3 → pds-review-full]` and two `[pds-5-2 → pds-review-full]`.
  - Phase 6 may also have emitted notes, for example runbook errors addressed to this review.

  Record the disposition of each note you actually find, across every copy. The `[ms-6-2]` note also has a copy in the marketing-site spec's register (`.context/praxis/specs/marketing-site/progress/session-028.md`); it must be closed there too. A closure must be backed by evidence in the code, the artifact, the listing or a fresh run, not by narrative.

## Section 2 and Section 3 considerations

Weigh these when writing Sections 2 and 3. Recommend only those the phase's evidence supports, and add others you find:

- **Lesson candidates** (Section 2):
  - A human-executed task that spans weeks, run as a re-presented gate with a `progress` decision and a narrow commit exception. Did it hold up?
  - Inserted siblings authored by create-next-tasks, instead of a fractional phase, for change requests that arrive at a gate.
  - Sourcing external-platform rules from live pages with citations, instead of from memory.
- **Template catalogue candidates** (Section 3):
  - Whether a `type: human` gate with an orchestration-wait decision (`not-yet`, `progress`) belongs in work-next and the base pipelines, since two Phase 6 tasks used it.
  - Whether the irreversible-operation catalogue note (ms-8-2) now has its second instance in the runbook-plus-gate shape, and should be promoted.

## Phase 6-Specific Analyses (appendix: after Section 3, before the Recommendation)

Add this under a single `## Phase 6-Specific Analyses` header, per the base template's appendix pattern. The three-section spine stays dominant.

### Appendix A — Submission and Release Acceptance Closure

Give MET or UNMET for each of the following. Apply the AC Domain Rule: enumerate the domain, and record the command and the count.

- **(a) Spec Acceptance Criterion 2, the docs clause.** "`SEK_DOCS_BASE_URL` resolves to the real docs domain and no docs link is broken". Enumerate every `DocsLinks` entry and every readme link from your own run.
- **(b) AC 7.** "The submission runbook is complete and followed through to a listed plugin, with the SVN trunk/tags/assets layout and `Stable tag` release ritual documented". Cover the runbook's completeness against what happened, the listing, and the SVN layout as you observed it.
- **(c) The matching Success Criteria lines** (`project-plan.md` § Success Criteria): the second line's docs clause, and "The runbook is complete and followed through to a listed plugin; the `[ms-6-2]` README URL swap has landed".
- **(d) The Phase 6 goal** (`project-plan.md` § Phase 6): "Production URLs in place, a runbook the maker follows from account to listing, the submission itself, the first SVN release, and the inbound README URL swap".
- **(e) The Review Trigger "Full-spec review before submission"**: record that the maker's pds-5-review sign-off moved the full-spec review after the listing, citing `pds-5-review/handoffs/human-decision-result-1.md`. Mark it `OVERRIDDEN (maker decision)`, not UNMET.

## Recommendation

Close with the base template's `## Recommendation` and its rationale. Each of the following is REQUEST_CHANGES-or-BLOCK material, not a deferrable Low:

- a broken docs link;
- a red gate, including `release:free` or the harness;
- a released file that differs from the build without explanation;
- a runbook error the maker hit that is still in `RELEASING-WPORG.md`;
- a sibling fix landed as a workaround;
- a non-terminal A1, A3, A5 or A7;
- a Phase-6 note closed without evidence, or an `[ms-6-2]` copy left open in either register.

Record these under a `### Sign-off points for the human-decision gate` sub-heading at the end of the Recommendation, as matters for the human rather than code findings:

- **Runbook corrections.** List what pds-6-3 taught, and whether each correction landed.
- **The screenshots on the public listing.** The maker accepted the visible Bedrock notice at pds-4-3. Now that the screenshots are public, ask the maker to re-confirm that acceptance, or to replace them. Replacing them is a 6.5 retake task, then an SVN `assets/` commit by the maker.
- **Readiness for the full-spec review.** Give your read of whether the spec is ready for `pds-review-full`. Carry pds-5-review's recorded observation that `pds-review-full`'s `dependencies` (`tasks/index.yaml`) do not list `pds-2.5-review`, and do not list any `pds-6-3*` sibling or `pds-6.5-review`. That author decides whether to add them.

Save the report to the output path above.

## Session 33 - 2026-12-01T18:30:00Z
### Task: psl-4-review - Phase 4 review — Public source snapshot (settles A2, A5, A6)

**Status:** passed (review-fix session; `documentation/review.md` followed). Review type `phase-review`, phase 4. The review recommended BLOCK; the maker accepted the one Critical finding as public (record-only), approved REQUEST_CHANGES for every numbered finding, and review-fix applied all of it inline. Phase 4 is closed: `current_phase` is 5 and `next_task` is `psl-5-1`. No fractional phase 4.5 was created.

## Summary

The review (`reviews/phase-4-review.md`, `handoffs/review-result-1.md`) found 1 Critical, 1 High, 1 Medium and 6 Low findings and 18 observations, with a BLOCK recommendation: the Critical finding C1 was a human decision, and the review did not mark psl-4-4 failed because that would have made work-next re-run an irreversible publish. The maker answered C1 first and alone, "lets just accept option 1", then "code fix all", and "lessons and templates approve". Review-fix landed H1 (option A), M1, L1 to L6, three lesson changes and six template changes inline (`handoffs/review-fix-result-1.md`), with all gates green. The phase is clean and Phase 5 has no hold.

## Review findings

| Finding | Severity | Outcome |
|---|---|---|
| C1: the maker's account email address is in 9 archived records of the published snapshot `b0365395` | Critical | Accepted as public (option 1). Record-only: no redaction, no second snapshot, not added to `EXPORT_PRIVACY_VALUES`. The address is written in no file of this session or of review-fix. |
| H1: "a newly tracked path fails closed" is false for paths under directory-prefix include rules | High | Fixed, option (A): three statements corrected (`operations/publish-source.md` Re-export reference, `scripts/export-source.manifest.yaml` header, `commands.json` `notes["export-source"]`); Block D step 2 and Block B list the added paths, with `--no-renames`. |
| M1: A5 `Refined` contradicted by C1 | Medium | Fixed: A5 stays `Refined`, now naming the counterexample and the accepted exception. |
| L1: `publish-source.md:155` "No branch of this block has run yet" | Low | Fixed. |
| L2: `accounts.md` four-repo map, J2 "expected result today", missing 404 retry line | Low | Fixed (three edits). |
| L3: stale `site_env.key_source` and comment | Low | Fixed (key deleted, comment rewritten). |
| L4: `session-031.md:28` "staged with the handoffs" | Low | Fixed (the logs are untracked and ignored). |
| L5: `SRC_PRIVACY` label in `release-pipeline.md` | Low | Label fixed; the mermaid render is owed to the maker (see Deferrals). |
| L6: stale peer-dependency example in `generator/general.md` and `composition-diagram.md` | Low | Fixed. |

C1 is recorded without its value on purpose. The finding's evidence, the nine paths and the three-way proof are in the report's C1.

## Human decisions

**C1 (presented first and alone).** Options: (1) accept the address as public; (2) redact and publish a second snapshot with `b0365395` staying in history; (3) redact, then delete and recreate the repo outside the runbooks. The maker's reply, verbatim: "lets just accept option 1". Recorded as record-only; no task created. The address is not added to `EXPORT_PRIVACY_VALUES`, because that would make every later export fail closed on the nine accepted hits, which contradicts option 1. Whether a future snapshot should guard the address another way is carried to psl-6-5 (the new note below).

**Decision 1 (code findings).** Reply verbatim: "code fix all". REQUEST_CHANGES, all numbered findings, no opt-outs; H1 with option (A), the reviewer's recommendation, since the maker chose between (A) and (B) by no reply.

**Decision 2 (lessons).** Reply verbatim: "lessons and templates approve". All approved: sharpen `secret-value-checks-run-in-process` and `rehearse-by-identity-independent-values`, add `new-path-fail-closed-needs-a-baseline`; no new lesson for the Docker proof with untracked env files or the inserted-sibling pattern.

**Decision 3 (templates).** Same reply; all six recommendations approved.

### Phase 4 sign-off points (Decision 1)

The maker's single reply raised no objection to points 2 to 5, so each is recorded as the reviewer's read under the accepted C1, following the psl-3-review precedent.

| # | Sign-off point | Answer recorded | Follow-up created |
|---|---|---|---|
| 1 | C1 | Accepted as public ("lets just accept option 1"). | The psl-6-5 note below (guard the address another way?). |
| 2 | A5's wording | `Refined` with the counterexample (M1). No manual screenshot review requested. | None. |
| 3 | Dangling-link volume (37 targets; 2,031 references today, 1,989 at the snapshot) | Accepted as explained by the README ("about 2,000"). | None (record-only). |
| 4 | The Docker proof's env-file limit | Accepted: the proof copied the two env files; README `:76`, `:93`, `:106` and `:125` stay as psl-4-3's open notes. No from-scratch proof. | None (record-only). |
| 5 | Readiness for Phase 5 | No hold, no phase 4.5, because C1 is accepted. psl-5-1 starts once review-fix lands. | `[psl-4-4 → psl-5-2]` carried (link after the snapshot, which is already live). |

## Remediation applied

All inline in one review-fix pass, per `review-fix-result-1.md`; nothing was committed by the step, and the orchestrator owns the commit.

**H1 (code and runbook, option A).** `operations/publish-source.md`: the Re-export reference now says an unclassified path fails closed while a path under an existing rule takes that rule's class; Block D step 2 writes `git diff --cached --no-renames --name-only --diff-filter=A` to a file and prints the count and the first 200 lines, and its Pass requires the maker to read every added path before Block E; Block B runs `--dry-run --keep-stage` with a guarded `trap cleanup EXIT` and lists paths added against the source working copy's `HEAD` tree when one exists. `--no-renames` was added beyond the report's text, after a scratch-repo probe showed a moved file drops out of `--diff-filter=A` under default rename detection. Frontmatter `unrun_blocks` goes from `[C]` to `[B, C, D]` (status `unproven`), with the `operations/README.md` row updated. `scripts/export-source.manifest.yaml` header and `commands.json` `notes["export-source"]` were reworded. Proofs: 7/7 fences pass `bash -n`; the hazard-12 sweep has 0 hits; the Block B and D listing logic ran on scratch repos.

**M1 (spec).** Only the A5 row of `spec.md` changed (see the AVL audit).

**L1 to L6.** `publish-source.md:155`; `accounts.md` (`:8`, J2 Pass, retry line); `scripts/export-source.manifest.yaml` (`key_source` removed, comment rewritten; the dry run exits 0 and the export tests pass 148/148); `session-031.md:28`; `release-pipeline.md` label; `generator/general.md` and `composition-diagram.md:862` (a scoped `overrides` entry preferred to `--legacy-peer-deps`).

**Lessons** (`.context/praxis/lessons/`; `total_lessons` 111 to 112): `secret-value-checks-run-in-process` weight 3 to 4 (Containers facet and Value-list facet, cross-referencing `enumerate-then-reconcile-for-completeness-contracts`); `rehearse-by-identity-independent-values` weight 3 to 4 (self-including-snapshot facet); new `new-path-fail-closed-needs-a-baseline` (architecture, weight 2). Index parses with 112 entries.

**Templates (Decision 3, files changed).**

| Rec | File |
|---|---|
| 1 | `.context/praxis/templates/evaluator/prompt.md` (Secret checks) |
| 2 | `.context/praxis/templates/generator/node-build-script.md` (new Export / Snapshot Extraction Shape) |
| 3 | `.context/praxis/templates/base/irreversible-operation-pipeline.yaml` (rule (a)) |
| 4 | `.frameworks/praxis/routes/create-next-tasks/SKILL.md` (Step R1 item 7; the report's `npm ci --ignore-scripts --dry-run` example probe was not adopted, as unverified) |
| 5 | `.context/praxis/templates/documentation/standard.md` Step 3d, mirrored on existing lines in `documentation/deviation.md` (the Read split was measured and kept) |
| 6 | `.context/praxis/templates/shared/shell-hazards.md` (hazard 14) |
| sync | `.context/praxis/templates/composition-diagram.md` |

## Assumption Validation Log audit

This audits `public-source-launch/spec.md`'s own AVL (rows A1 to A8). No governing spec was edited.

| Row | Disposition |
|---|---|
| A1 | Unchanged (`Refined`). |
| A2 | Terminal as Phase 4 left it (`Confirmed`; psl-4-2). The review re-ran the reproducibility gate (36/36) and mutants; no reword. |
| A3 | Unchanged (`Refined`). |
| A4 | Unchanged (`Refined`; closed-with-deferral). |
| A5 | Terminal and reworded by review-fix: stays `Refined`, Validated When becomes `Phase 4 (psl-4-4; counterexample at psl-4-review)`, and the Outcome now says the scan works as designed on its values but the list was not complete for the include set; counterexample C1 (9 archived records at `b0365395`), cause inventory §8's wrong "not found" and no webmail shape sweep; the maker accepted the address as public on 2026-12-01 (no redaction, no second snapshot, not added to `EXPORT_PRIVACY_VALUES`; any other guard is psl-6-5's call); both existing limits kept (only listed values are scanned; text in pixels is unread). |
| A6 | Terminal as Phase 4 left it (`Refined`; psl-4-2, inputs psl-4-2a and 4-2b). Holds. |
| A7 | Unchanged (`Confirmed`). |
| A8 | Unchanged (`Confirmed`). |

The `git diff -- .context/praxis/specs/public-source-launch/spec.md` shows one hunk, `@@ -96 +96 @@`, which is the A5 row only. Its Validated When cell changed from `Phase 4 (psl-4-4)` to `Phase 4 (psl-4-4; counterexample at psl-4-review)`, and the Validation Method and Outcome cells gained the sentences above; the row was too long to quote whole here (`git diff` shows it).

## Deferrals

The `release-pipeline.md` mermaid render of the `SRC_PRIVACY` label (L5) is owed to the maker. The orchestrator's `npx --yes @mermaid-js/mermaid-cli` attempt was refused by the auto-mode classifier on 2026-12-01, and this step must not run `mermaid-cli`. The fence edit is one label; its quotes and brackets were checked by hand. The render note stays open (re-carried below).

C1's "guard the address another way" question is deferred to psl-6-5 (new note below), as a post-snapshot judgement: the closure re-export is the next time the value list matters.

## Follow-on tasks suggested

None created. No fractional phase 4.5, no re-review. psl-5-1 is next.

## Lessons applied

Cited by review-fix as applied: none beyond the three lesson changes themselves. The task's `lessons` list stays as recorded in the task index (`[secret-value-checks-run-in-process, rehearse-by-identity-independent-values, new-path-fail-closed-needs-a-baseline]`).

## Validation

Review-fix gates (sequential, one background script): type-check exit 0; lint exit 0; `npm run test -- --run` exit 0 with 137 files and 3611/3611; `scripts/check-prefix-sweep.test.ts` 65/65; `scripts/export-source.test.ts` 148/148; `npm run check:prefix` exit 0 (1040 files); `npm run export:source -- --dry-run` exit 0 (`files: 18453`, `unclassified: 0`, privacy ten sources `=0`, `ignore_parity: probes 26; all as expected`, `dist_equal: yes`, `dangling_targets: 37`, `dangling_refs: 2031`); 7/7 `publish-source.md` fences `bash -n` clean. No runtime source changed, so the closure gate set does not lapse. The next export's tree will move because the included records and templates changed, which is explained by this task's commit.

## Diagram evaluation

`architecture/release-pipeline.md` (`status: implemented`): review-fix changed one label inside the `srcexp` fence and already added the changelog entry and `psl-4-review` to `tasks`. No node or edge changed, so no `/mermaid-diagram update` or `update-status` is owed. The diagram stays `implemented`; the render is the only outstanding item.

## Coordination notes

Disposition as found: the register is `progress/session-032.md` (`last_session` was 32). `rg -n 'COORDINATION-NOTE' spec.md` returns nothing, so `spec.md` carries no note. In session-032, review-fix had already flipped 4 notes, and I flipped the remaining notes addressed to `psl-4-review` that the review resolved (27 addressed to this review in total) in their source location, bodies unchanged: `:61`, `:66` to `:77` (`:70` to `:73` closed on the human's sign-off 4 answer, `:74` to `:77` closed with no change), `:80`, `:81`, `:83` to `:86` and `:88` flipped to `(closed: psl-4-review)`. `:62` was flipped to `(closed: re-carried to psl-6-5 in session-033)` and `:78` to `(closed: re-addressed to psl-6-4 (follow-up.md) in session-033)`. `:63` (the render) stays `(open)` in its source, per the orchestrator, and is re-carried below. Older sessions (025 to 031) still hold superseded `(open)` copies of notes to `psl-4-review`; as with the psl-1-6 copies (O18), the newest copies are the register and the older ones were not swept further. After the flips, `rg -n '^COORDINATION-NOTE \(open\)' progress/session-032.md` reads 12 open tokens (`:58`, `:59`, `:63`, `:82`, `:89` to `:96`), all re-carried here with `:62` and `:78`, plus the new C1 note.

Fifteen notes are carried, each distinct note's newest token once. Notes to psl-5-1 (five), psl-5-2 (one), psl-6-5 (three, with the C1 note new), psl-6-4 follow-up.md (five), and the render note re-addressed to the maker.

COORDINATION-NOTE (closed: psl-5-1): [psl-3-3 → psl-5-1] docs-site/src/content/docs/getting-started/download.mdx (:42-66, "Updates are manual for now") — false for copies at 1.0.1 or later, which update through WordPress from the release's update.json; 1.0.0 copies still need one manual upgrade. Close when the page says so (deferred: docs-site is a nested repo owned by psl-5-1) (original token at session-032.md:89)
COORDINATION-NOTE (closed: psl-5-1): [psl-1-review, re-carried → psl-5-1] docs-site/src/lib/field-reference/section.schema.json — the docs-site copy still lists `type: global-section`, which breaks its byte-identical contract with free's committed schema; psl-5-1 refreshes it and runs `npm run generate:field-reference` (deferred: docs-site is a nested repo). Closes when psl-5-1's trace shows the docs-site copy equals free's schema (original token at session-032.md:90)
COORDINATION-NOTE (closed: psl-5-1): [psl-2-3, re-carried → psl-5-1] docs-site pages `getting-started/demo-sections.mdx`, `defining-sections/render-sections-template-tag.mdx`, `defining-sections/render-pipeline.mdx`, `getting-started/install.mdx`, `getting-started/your-first-section.mdx`, `core-concepts/handles-and-blade.mdx` name the old function and filter names (`sek_render_sections`, `sek_text`, `sek_image`, `sek()`, `SEK_*`) and pin the old `PAGE_PHP_REPLACEMENT` text (deferred: docs-site is a nested repo owned by psl-5-1) (original token at session-032.md:91)
COORDINATION-NOTE (closed: psl-5-1): [psl-2-5, re-carried → psl-5-1] docs-site/src/assets/screenshots/RECIPE.md:166, docs-site/src/content/docs/defining-sections/render-pipeline.mdx:27, docs-site/src/content/docs/schema-evolution/mass-migration.mdx:35,67,82 — five hits still name the old REST namespace (`sek/v1/...`); the correct forms are `sekeditor/v1/render-content`, `sekeditorp/v1/usage` and `sekeditorp/v1/migrations` (deferred: docs-site pages are psl-5-1's) (original token at session-032.md:92)
COORDINATION-NOTE (closed: psl-5-1): [psl-2-7, re-carried → psl-5-1] docs-site (16 files, 73 hits) — `npm run check:prefix -- --include-docs` exits 1 with `FAILED: 73 hits in 16 files`, all old-form names in docs-site pages for psl-5-1 to rename; psl-5-1 closes the stratum when the command exits 0 (deferred: the Phase 2 sweep domain excludes docs-site, a nested repo that psl-5-1 owns) (original token at session-032.md:93)
COORDINATION-NOTE (closed: psl-5-2): [psl-4-4 → psl-5-2] the live source repo is https://github.com/worldofth/section-editor-kit-source, holding the snapshot commit b036539528e4ecc9933be7c71c31263fa5fa4be5 (public, verified by a fresh clone) — point the sites' "Source on GitHub" links at that URL (deferred: the marketing and docs sites are psl-5-2's nested-repo edit) (original token at session-032.md:58)
COORDINATION-NOTE (open): [psl-4-4 → psl-6-5] operations/publish-source.md Block C and the closure re-export — the re-export takes Block C's existing-working-copy branch (`/data/projects/section-editor-kit-source`, fetched and at `origin/main`), which no run has followed yet, and the repeat-run checks apply: the second publish must add exactly one new signed commit on top of b0365395, and `wc_removed` and `wc_written` reflect only the changed files; on a clean run mark the chapter proven and clear C from `unrun_blocks` (deferred: psl-6-5 is the closure re-export) (original token at session-032.md:59)
COORDINATION-NOTE (open): [psl-4-4 → psl-6-5] .context/praxis/specs/public-source-launch/tasks/psl-4-4/handoffs/rehearse-publish.sh and operations/publish-source.md Block D — the rehearsal and the chapter's Block D differ only in the signature and identity, so they can drift if either is edited; the review may prefer a chapter-corrections diff against the script before the closure re-export, and a record commit after the push makes the next snapshot differ by design (D15), so a later re-export is one new commit (deferred: a review judgement on a one-off script) (original token at session-032.md:62)
COORDINATION-NOTE (open): [psl-4-review → psl-6-5] C1 follow-up — the maker accepted their account email address as public on 2026-12-01 ("lets just accept option 1"): it stays in 9 archived records of snapshot b0365395, and it is not in EXPORT_PRIVACY_VALUES because adding it would fail every later export closed on those 9 accepted hits; judge whether the closure re-export should guard the address another way (for example a value list that skips the 9 accepted paths, or a shape sweep that reports the count and fails only on a change), and never write the address into any file (deferred: psl-6-5 is the next snapshot run). Close when psl-6-5 records the decision or the maker confirms no guard is wanted
COORDINATION-NOTE (closed: psl-6-4, follow-up.md DC-8): [psl-4-2 → psl-6-4 (follow-up.md)] THIRD-PARTY.md starter themes and kit ZIP — the two starter themes and the downloadable kit ZIP carry no MIT text of their own (only `style.css` headers), and `THIRD-PARTY.md` covers the repo, not the ZIP (deferred: post-spec owner; ship MIT and Sage licence text inside both starter themes and the kit ZIP at the next kit build). Close when follow-up.md names it (original token at session-032.md:78)
COORDINATION-NOTE (closed: psl-6-4, follow-up.md DC-7): [psl-4-2b → psl-6-4 (follow-up.md)] the published free 1.0.1 ZIP still carries the old `gallery-03.jpg` (Picsum 1024, no Unsplash licence page) and the next free release carries the replacement (Picsum 1059, Clark Street Mercantile); record in follow-up.md that the replacement ships with the next free release, alongside the unreleased M1 validator fix and the Yoast handle rename already noted (deferred: follow-up.md is psl-6-4's, and no free release happens before then). Close when psl-6-4's follow-up.md names it (original token at session-032.md:82)
COORDINATION-NOTE (closed: psl-6-4, follow-up.md LU-6): [psl-3-review → psl-6-4 (follow-up.md)] A4 watch item and reopen trigger — record in follow-up.md: `update.json` fetch failures on GitHub-channel installs, with the reopen trigger "a 1.0.1+ GitHub copy did not see a newer release within a day of publishing" (deferred: post-spec owner). Close when follow-up.md carries the watch item and the trigger (original token at session-032.md:94)
COORDINATION-NOTE (closed: psl-6-4, follow-up.md DC-6): [psl-3-review → psl-6-4 (follow-up.md)] Yoast plugin handle `YOAST_PLUGIN_HANDLE = 'WPComponentEditor'` in `src/integrations/yoast/index.ts` — still the pre-rename product name; rename it at the next free release as a `dist/`-changing edit (deferred: post-spec owner, the next free release). Close when follow-up.md lists the rename for the next release (original token at session-032.md:95)
COORDINATION-NOTE (closed: psl-6-4, follow-up.md DC-7): [psl-3-review → psl-6-4 (follow-up.md)] M1 validator fix is in source but unreleased — installed 1.0.1 copies still carry the dot-segment gap until the next free release ships it; the next free release is also the one that moves `Tested up to` and the Yoast handle (deferred: post-spec owner, the next free release). Close when follow-up.md lists the next release as carrying M1 (original token at session-032.md:96)
COORDINATION-NOTE (open): [psl-4-4 → maker (render owed)] .context/praxis/diagrams/architecture/release-pipeline.md — fence edited (the new srcexp subgraph, one dashed edge from M_PUBLISH to SRC_REPRO, four class lines), render not run (deferred: mermaid-cli is denied to dispatched steps; the main thread runs npx --yes @mermaid-js/mermaid-cli -i .context/praxis/diagrams/architecture/release-pipeline.md -o <scratch>/release-pipeline.svg) Close when the render is run and its exit code is recorded (the L5 label change at psl-4-review is the latest edit) (original token at session-032.md:63)

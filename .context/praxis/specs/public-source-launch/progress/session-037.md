## Session 37 - 2026-12-02T09:53:29Z REVIEW SESSION

### Task: psl-5-review - Phase 5 review (Sites ready for launch)
**Status**: passed
**Complexity**: 1hr
**Review type**: phase-review, Phase 5. Verdict REQUEST_CHANGES, remediated inline by review-fix; no re-review needed.

### Summary

The first review of Phase 5 (`reviews/phase-5-review.md`, no earlier report existed) found no Critical, High or Medium findings, 3 Lows (L1 to L3, all monorepo records) and 10 observations (O1 to O10), and recommended REQUEST_CHANGES with a small review-fix. The maker chose "code fix all" and approved every lesson and template recommendation. Review-fix applied L1 to L3, two lesson facets and six template recommendations inline, with no site touched, no fractional phase 5.5 and no new task. Phase 5 is clean, nothing gates psl-6-1, and `next_task` now points at psl-6-1.

### Review findings

| Finding | Severity | Disposition |
|---|---|---|
| L1: the slug answer is not recorded in `spec.md` What We Don't Know | Low | Fixed by review-fix |
| L2: A3's Validation Method does not cite the docs-site stratum | Low | Fixed by review-fix |
| L3: the maker's instruction "you don't need to keep asking this" (filed by psl-5-3 under Observations) was not applied to `operations/site-deploys.md` Block B | Low | Fixed by review-fix |

The review re-ran every gate and each equalled the recorded value. Marketing: type-check 0 errors, 148 of 148 tests, 10 pages. Docs: type-check 0 errors, 181 of 181 tests, 36 pages, 42 fragments. The kit ZIP digest `28fd5c40...2b2041` is the same in the scratch build, the working tree, `origin/main` and live. `check:docs-links` is up to date. `check:prefix -- --include-docs` read `clean: 0 hits (1161 files scanned, 64 binary skipped)` and `check:prefix` read `clean: 0 hits (1040 files scanned, 31 binary skipped)`. `check-prefix-sweep.test.ts` ran 65 of 65.

Independent checks held. The 19 renamed docs identifiers are all defined where their mapping rows say, and the quoted constant is `cmp`-equal to `PAGE_PHP_REPLACEMENT`. The tier-label tests tripped 5 of 5 mutants (O1). All 44 served pages (9 marketing, 35 docs) are text-equal to a fresh build of `origin/main`, each sends `x-robots-tag: noindex` and carries one footer "Source on GitHub" link. Both site repos sit at `main` equal to `origin/main` (`d94895f`, `9306f49`) with clean trees, and every author and committer in the Phase 5 range is the noreply domain. The launch.md Block B precondition script exits 0 and ends `PRECONDITION: both platform hosts redirect`. A shape sweep with a planted control found nothing private; its only hit is the PostHog project client key in served HTML, public by design (O6). `deviation_tracking` reconciles (13 counted, 12 sanctioned) and the "three or more tasks deviate" trigger did not fire.

### Human decisions

Decision 1 (code): REQUEST_CHANGES with L1, L2 and L3 all in scope and no opt-outs. The maker's words: "code fix all".

Decision 2 (lessons): approve all of Suggested Actions 1 to 5. Decision 3 (templates): approve all of Recommendations 1 to 6. The maker's words: "lessons and templates approve".

Decision-1 sign-off points, with the maker's answers verbatim and the follow-up each created:

1. Analytics breadth and privacy wording. The maker: "1. accept as is". Recorded as accepted, record-only. `outbound_plugin_click` now counts source-link clicks as well as downloads (the listener matches any `github.com` host), and `privacy.astro:59` does not name the source link while `:71` is true; none of that changes. No task, no phase 5.5. The follow-up is closing `[psl-5-2 → psl-5-review]` at its three copies (flipped here).
2. Screenshots showing pre-rename names. The maker: "2. accept". Recorded as accepted with no reshoot; the review viewed the three highest-risk captures and none shows a pre-rename name (O8). The follow-up is closing the `[psl-5-1 → psl-5-review]` screenshot note at `session-034.md:144`, `session-035.md:70` and `session-036.md:73` (flipped here).
3. The purge workflow's first `@v5` run. The maker: "3. thats fine". No run exists to read yet (latest run Dec 1, 21:30 GMT, before the merge; the schedule is daily at 03:17 UTC, so the first `@v5` run is due 2026-12-03 or later). Recorded as carried as a note: `[psl-5-3 → psl-5-review]` closes and the item is re-carried below as `[psl-5-review → psl-6-1]`.
4. Readiness for Phase 6. The maker: "4. confirm". Recorded as confirmed: psl-6-1 may start once this review-fix and this documentation step are committed, and it re-runs `launch.md` Block B's precondition script before its step 1.

### Remediation applied

Everything was applied inline by review-fix (`handoffs/review-fix-result-1.md`); nothing was committed in waves, nothing was pushed, deployed or changed in Netlify or GitHub, and neither site repo changed.

Records. `spec.md:75` (What We Don't Know) keeps the bullet and appends the slug answer; `spec.md:94` (A3 Validation Method) gains the docs-stratum sentence. The `spec.md` diff hunks, quoted from `git diff -- .context/praxis/specs/public-source-launch/spec.md`:

The What We Don't Know hunk (`@@ -75 +75 @@`) appends, after "Whether any docs-site page slug changes with the rename and so needs a redirect.": "Resolved at psl-5-1 and confirmed at psl-5-review: no. The rename changed identifiers and one sidebar label, never a page file name or `slug`. Route lists built from docs-site at `4854cb1` (before the rename pass) and at the deployed `9306f49` hold the same 35 routes (`diff` exit 0), so no redirect was needed. `docs-site/public/_redirects` holds only the platform-host rule."

The A3 hunk (`@@ -94 +94 @@`) appends to the Validation Method cell, after "`includes/AdminPages.php:1`).": "Docs-site stratum (Phase 5): `npm run check:prefix -- --include-docs` went from `FAILED: 73 hits in 16 files` (exit 1, psl-5-1 baseline) to `clean: 0 hits (1161 files scanned, 64 binary skipped)` (exit 0) at the deployed commits (psl-5-3 verifier, psl-5-review); the 19 distinct renamed docs identifiers each have an executing definition in the plugin or theme their mapping row names, and the served docs text holds only the allowlisted `rename-notice-old-calls` pair on `/changelog/`."

Chapter. `operations/site-deploys.md:134` (Block B Record) drops "whether a pushed branch alone also built (a branch deploy), ", and `:78` extends "Confirmed on the first run (gl-7.5-2, 2026-11-19)" with "and again on both sites at psl-5-3 (2026-12-02), so the Record no longer asks it". Prose outside fences only; Block B stays run, the file stays at 342 lines, and the frontmatter and README row are unchanged.

Lessons (`.context/praxis/lessons/`, `total_lessons` stays 112, both weights stay 4). Decision 2 action 1: `schema-generation-invariant.md` gained a "Removed-output facet" (importers and anchors, pinning tests, count prose; evidence psl-5-1 D1) plus an index-summary append. Action 2: `runbook-corrections-follow-the-record.md` gained an "Observation facet" (a maker instruction filed under Observations is a correction; evidence the psl-5-3 quote and L3) plus an index-summary append. Actions 3, 4 and 5 are record-only: no lesson for "a deploy runbook must allow changes already committed", no lesson yet for "an analytics event whose host match outgrows its name" (weigh it at the full-spec review if a third `github.com` link or another host-keyed event lands), and no other weight changed.

Templates (Decision 3, all six applied):

- Rec 1: `.context/praxis/templates/generator/product-docs-content.md`, new `### Rename-pass adaptation` under Selection Guidance.
- Rec 2: `.context/praxis/templates/evaluator/prompt.md`, the diff-derived page-domain bullet in Live served-bytes comparison.
- Rec 3: the same file, the verbatim-fence extraction guard in Bespoke Executable Phase.
- Rec 4: the same file, the scratch-copy mutant rule in Isolated Sub-Package Phase Profile. The section map of `evaluator/prompt.md` was regenerated (1248 lines).
- Rec 5: `.context/praxis/templates/documentation/standard.md` Step 3d (the bounded sweep as the only prescribed form), mirrored in `documentation/deviation.md` on existing lines.
- Rec 6: `.frameworks/praxis/routes/create-next-tasks/SKILL.md` Step R1 item 14 (nested repo unpushed commits and behind count for a deploy task).
- `.context/praxis/templates/composition-diagram.md` was synced for Recs 1 to 5.

### Deferrals

None. Every numbered finding was fixed. Sign-off 3 is carried as a coordination note (below), not a deferral of a finding.

### Follow-on tasks suggested

None. No task was created and no phase 5.5 exists. The six template recommendations and the two lesson facets are already applied.

### Lessons applied

- `schema-generation-invariant` and `runbook-corrections-follow-the-record`: both are the lessons review-fix sharpened (the Removed-output facet and the Observation facet). They are recorded as applied because the review's L3 is the second lesson's first catch.

### Assumption Validation Log audit

This is the audit of `public-source-launch/spec.md`'s own log (A1 to A8). No row was planned to flip in Phase 5, and the dispositions are: A1 unchanged, A2 unchanged, A3 unchanged in status (`Refined`, Outcome untouched; review-fix added only the docs-stratum evidence sentence to its Validation Method cell, field 6 of 9, per L2), A4 unchanged, A5 unchanged, A6 unchanged, A7 unchanged, A8 unchanged. The `spec.md` What We Don't Know bullet (Appendix A (e), the slug question) is now answered "no" with its evidence, quoted above. `rg -n 'COORDINATION-NOTE' spec.md` finds none, so the spec carries no note and no `COORDINATION-NOTE (open): [psl-5-review → psl-final]` is needed: review-fix did edit the bullet.

### Validation

Review-fix gates: `NO_COLOR=1 npx vitest run scripts/check-prefix-sweep.test.ts` exit 0 (1 file, 65 of 65); `npm run check:prefix -- --include-docs` exit 0 twice (`clean: 0 hits (1161 files scanned, 64 binary skipped)`); `lessons/index.yaml` parses with 112 entries, 112 unique ids, every file present. Root type-check, lint, test and build and the site gates are not applicable (no source, test or config changed; both site trees are clean). The review's own gates are listed under Review findings.

### Diagrams

The task's `diagrams` array is empty, and review-fix edited no mermaid fence and no code a diagram depicts. No diagram was evaluated, so there is no `update` or `update-status` action. Decision: no diagram change.

### Coordination Notes

The sweep covered the newest session (`session-036.md`) and `spec.md`; older sessions were swept only to find copies of notes addressed to this review. Every note addressed to `psl-5-review` is now closed in all of its copies (the anchored sweep for `(open): [... → psl-5-review]` returns 0 lines; `rg -c '^COORDINATION-NOTE \(closed: psl-5-review' progress` gives 034: 2, 035: 3, 036: 5).

Dispositions as found. The second `[psl-5-1 → psl-5-review]` note (the `json-schema.mdx` decision and the slug record) was already flipped by review-fix at `session-034.md:145`, `session-035.md:71` and `session-036.md:74`. This step flipped, each body unchanged and a closure clause appended: the screenshot note (sign-off 2) at `session-034.md:144`, `session-035.md:70`, `session-036.md:73`; the analytics and privacy note (sign-off 1) at `session-035.md:56` and `session-036.md:63`; and the two `[psl-5-3 → psl-5-review]` notes (deploy and redirect facts resolved; the `@v5` item re-carried) at `session-036.md:58` and `:59`. Notes addressed to Phase 5 tasks (psl-5-1, psl-5-2 and psl-5-3) were all closed by those tasks' own steps.

Carried below as 13 literal `COORDINATION-NOTE (open):` tokens, each citing the newest token once (the three `[psl-5-3 → psl-6-1]` notes cite `session-036.md:55` to `:57`; the nine older notes cite `session-036.md:64` to `:72`): psl-6-1 (4, including the new `@v5` note), psl-6-5 (3), psl-6-4 follow-up.md (5), and the maker's render (1). No note is addressed to `psl-final`, so there is no register gap. The review confirmed these as open and correctly addressed.

### Next action
- psl-6-1: re-run `operations/launch.md` Block B's precondition script before step 1, then the maker-run noindex-off change; read the first `@v5` purge run when it exists.
- Commit this review-fix and documentation step together before psl-6-1 starts.

COORDINATION-NOTE (closed: psl-6-1, precondition re-run exit 0 and noindex turned off on both hosts 2026-12-02): [psl-5-3 → psl-6-1] operations/launch.md Block B precondition — both platform hosts now redirect (verify-result-1.md: `PRECONDITION: both platform hosts redirect`, exit=0); re-run the precondition script before step 1, as the chapter requires (original token at session-036.md:55)
COORDINATION-NOTE (closed: psl-6-1, precondition re-run exit 0 and noindex turned off on both hosts 2026-12-02): [psl-5-3 → psl-6-1] both live hosts still send `x-robots-tag: noindex` and both deploy logs carry the `SITE_NOINDEX=true` line; turning noindex off (`operations/launch.md` Block B) is psl-6-1's, and its precondition (both `*.netlify.app` hosts answer 301; each `/` carries `https://github.com/worldofth/section-editor-kit-source`) now holds (runbook-result-1.md, For psl-6-1) (original token at session-036.md:56)
COORDINATION-NOTE (closed: psl-6-1, precondition re-run exit 0 and noindex turned off on both hosts 2026-12-02): [psl-5-3 → psl-6-1] both hosts still send `x-robots-tag: noindex` (verified live 2026-12-02); the Block B precondition holds (verify-result-1.md, For psl-6-1) (original token at session-036.md:57)
COORDINATION-NOTE (closed: superseded by session-038): [psl-5-review → psl-6-1] the first `@v5` run of `purge-form-submissions` is still unread — no run on `@v5` exists yet (latest recorded run Dec 1, 21:30 GMT, before the 2026-12-02 merge; schedule daily 03:17 UTC, so the first `@v5` run is due 2026-12-03 or later); the maker accepted carrying it as a note ("3. thats fine"); read it in the marketing-site Actions tab when it exists and record the result (deferred: no run exists to read at this review) Close when psl-6-1 records the `@v5` run result or the maker confirms it was read (re-carried from the closed `[psl-5-3 → psl-5-review]` notes at session-036.md:58 and :59)
COORDINATION-NOTE (open): [psl-4-4 → psl-6-5] operations/publish-source.md Block C and the closure re-export — the re-export takes Block C's existing-working-copy branch (`/data/projects/section-editor-kit-source`, fetched and at `origin/main`), which no run has followed yet, and the repeat-run checks apply: the second publish must add exactly one new signed commit on top of b0365395, and `wc_removed` and `wc_written` reflect only the changed files; on a clean run mark the chapter proven and clear C from `unrun_blocks` (deferred: psl-6-5 is the closure re-export) (original token at session-036.md:64)
COORDINATION-NOTE (open): [psl-4-4 → psl-6-5] .context/praxis/specs/public-source-launch/tasks/psl-4-4/handoffs/rehearse-publish.sh and operations/publish-source.md Block D — the rehearsal and the chapter's Block D differ only in the signature and identity, so they can drift if either is edited; the review may prefer a chapter-corrections diff against the script before the closure re-export, and a record commit after the push makes the next snapshot differ by design (D15), so a later re-export is one new commit (deferred: a review judgement on a one-off script) (original token at session-036.md:65)
COORDINATION-NOTE (open): [psl-4-review → psl-6-5] C1 follow-up — the maker accepted their account email address as public on 2026-12-01 ("lets just accept option 1"): it stays in 9 archived records of snapshot b0365395, and it is not in EXPORT_PRIVACY_VALUES because adding it would fail every later export closed on those 9 accepted hits; judge whether the closure re-export should guard the address another way (for example a value list that skips the 9 accepted paths, or a shape sweep that reports the count and fails only on a change), and never write the address into any file (deferred: psl-6-5 is the next snapshot run). Close when psl-6-5 records the decision or the maker confirms no guard is wanted (original token at session-036.md:66)
COORDINATION-NOTE (closed: psl-6-4, follow-up.md DC-8): [psl-4-2 → psl-6-4 (follow-up.md)] THIRD-PARTY.md starter themes and kit ZIP — the two starter themes and the downloadable kit ZIP carry no MIT text of their own (only `style.css` headers), and `THIRD-PARTY.md` covers the repo, not the ZIP (deferred: post-spec owner; ship MIT and Sage licence text inside both starter themes and the kit ZIP at the next kit build). Close when follow-up.md names it (original token at session-036.md:67)
COORDINATION-NOTE (closed: psl-6-4, follow-up.md DC-7): [psl-4-2b → psl-6-4 (follow-up.md)] the published free 1.0.1 ZIP still carries the old `gallery-03.jpg` (Picsum 1024, no Unsplash licence page) and the next free release carries the replacement (Picsum 1059, Clark Street Mercantile); record in follow-up.md that the replacement ships with the next free release, alongside the unreleased M1 validator fix and the Yoast handle rename already noted (deferred: follow-up.md is psl-6-4's, and no free release happens before then). Close when psl-6-4's follow-up.md names it (original token at session-036.md:68)
COORDINATION-NOTE (closed: psl-6-4, follow-up.md LU-6): [psl-3-review → psl-6-4 (follow-up.md)] A4 watch item and reopen trigger — record in follow-up.md: `update.json` fetch failures on GitHub-channel installs, with the reopen trigger "a 1.0.1+ GitHub copy did not see a newer release within a day of publishing" (deferred: post-spec owner). Close when follow-up.md carries the watch item and the trigger (original token at session-036.md:69)
COORDINATION-NOTE (closed: psl-6-4, follow-up.md DC-6): [psl-3-review → psl-6-4 (follow-up.md)] Yoast plugin handle `YOAST_PLUGIN_HANDLE = 'WPComponentEditor'` in `src/integrations/yoast/index.ts` — still the pre-rename product name; rename it at the next free release as a `dist/`-changing edit (deferred: post-spec owner, the next free release). Close when follow-up.md lists the rename for the next release (original token at session-036.md:70)
COORDINATION-NOTE (closed: psl-6-4, follow-up.md DC-7): [psl-3-review → psl-6-4 (follow-up.md)] M1 validator fix is in source but unreleased — installed 1.0.1 copies still carry the dot-segment gap until the next free release ships it; the next free release is also the one that moves `Tested up to` and the Yoast handle (deferred: post-spec owner, the next free release). Close when follow-up.md lists the next release as carrying M1 (original token at session-036.md:71)
COORDINATION-NOTE (open): [psl-4-4 → maker (render owed)] .context/praxis/diagrams/architecture/release-pipeline.md — fence edited (the new srcexp subgraph, one dashed edge from M_PUBLISH to SRC_REPRO, four class lines), render not run (deferred: mermaid-cli is denied to dispatched steps; the main thread runs npx --yes @mermaid-js/mermaid-cli -i .context/praxis/diagrams/architecture/release-pipeline.md -o <scratch>/release-pipeline.svg) Close when the render is run and its exit code is recorded (the L5 label change at psl-4-review is the latest edit) (original token at session-036.md:72)

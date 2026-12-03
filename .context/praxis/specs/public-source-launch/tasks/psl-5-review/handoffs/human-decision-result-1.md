decision_1: REQUEST_CHANGES
decision_1_scope: all numbered findings (L1, L2, L3); no opt-outs
decision_2: Approve all (Suggested Actions 1 to 5)
decision_3: Approve all (Recommendations 1 to 6)
signoff_analytics_privacy: accept as is (record-only; no task)
signoff_screenshots: accept (record-only; no reshoot)
signoff_purge_v5_run: carry the first `@v5` run read as a note to psl-6-1 (record-only)
signoff_phase6_readiness: confirmed; psl-6-1 may start once this review's review-fix and documentation are committed
maker_replies: "1. accept as is" (analytics and privacy); "2. accept" (screenshots); "3. thats fine" (purge `@v5` run); "4. confirm" (Phase 6 readiness); "code fix all" (Decision 1); "lessons and templates approve" (Decisions 2 and 3)
routing: review-fix
next_step: review-fix

# Human decision: psl-5-review (Phase 5), 2026-12-02

The orchestrator recorded this from the main-thread transcript. The report is `.context/praxis/specs/public-source-launch/reviews/phase-5-review.md` (`review-result-1.md`). Its recommendation was REQUEST_CHANGES (review-fix: 3 items, ~small: 2 `spec.md` edits + 1 chapter prose edit; none touches a site). There was no Critical finding, so nothing was presented alone.

## Decision 1: Code findings

The orchestrator presented Section 1 grouped by severity (Critical, High and Medium none; L1 to L3), the observations O1 to O10, Appendix A ((a) to (e) MET, slug answer "no") and Appendix B (every live fact matched its record), stated the default (REQUEST_CHANGES on L1 to L3) and the reviewer's load line, and presented the four Phase 5 sign-off points with the reviewer's reading.

The maker's reply: "code fix all". REQUEST_CHANGES, every numbered finding in scope, no opt-outs:

- **L1.** `spec.md:75`: keep the What We Don't Know bullet on docs-site slugs and append the report's text ("Resolved at psl-5-1 and confirmed at psl-5-review: no. …").
- **L2.** `spec.md:94`: append the report's docs-site stratum sentence to A3's Validation Method cell; A3's Current Status (`Refined`) and Outcome unchanged.
- **L3.** `operations/site-deploys.md:134`: remove "whether a pushed branch alone also built (a branch deploy), " from Block B's Record line; `:78`: extend "Confirmed on the first run (gl-7.5-2, 2026-11-19)" with "and again on both sites at psl-5-3 (2026-12-02), so the Record no longer asks it". Prose outside a fence: Block B stays run, the frontmatter and README row do not change. Then run `NO_COLOR=1 npx vitest run scripts/check-prefix-sweep.test.ts` and `npm run check:prefix -- --include-docs`.

## Phase 5 sign-off points

1. **The analytics breadth and the privacy wording.** The reviewer's reading: `outbound_plugin_click` now also counts source-link clicks (the listener matches any `github.com` host), so the counts are ambiguous between downloads and source visits; `privacy.astro:71` is true; `:59` is true but does not name the source link. The maker: "1. accept as is". **Recorded: accepted as is, record-only.** No analytics or privacy-copy change, no Phase 5.5. Closes `[psl-5-2 → psl-5-review]` at the documentation step.
2. **Screenshots showing pre-rename names.** The reviewer's reading: the three highest-risk captures show none (O8). The maker: "2. accept". **Recorded: accepted, no reshoot.** Closes the `[psl-5-1 → psl-5-review]` screenshot-pixels note.
3. **The purge workflow's first `@v5` run.** None yet (latest run Dec 1, 21:30 GMT, before the merge; schedule daily 03:17 UTC, first `@v5` run due 2026-12-03 or later). The reviewer offered: read now, or carry as a note to psl-6-1 or psl-6-4. The maker: "3. thats fine". **Recorded: carried as a note.** No run exists to read yet, so "read now" is not possible; the orchestrator addressed the note to psl-6-1, which is next and whose precondition already names the workflow (the reviewer's first-named owner). The documentation step re-carries the `[psl-5-3 → psl-5-review]` `@v5` item as `[psl-5-review → psl-6-1]`.
4. **Readiness for Phase 6.** The maker: "4. confirm". **Recorded: Phase 6 may start (psl-6-1)** once this review's review-fix and documentation are committed; psl-6-1 re-runs the `launch.md` Block B precondition script before its step 1, as the chapter requires.

The schema-aware editor note (`[psl-5-1 → psl-5-review]`, second note) needed no new answer: the decision was made at psl-1-review M1 and `json-schema.mdx:45-47` states it truthfully (O7). Its slug half is L1.

## Decision 2: Lessons

The maker's reply: "lessons and templates approve". **Approve all**, Section 2 Suggested Actions:

1. Sharpen `schema-generation-invariant` (weight stays 4) with the removed-output facet, text as in the report.
2. Sharpen `runbook-corrections-follow-the-record` (weight stays 4) with the observation facet, text as in the report.
3. No new lesson for "a deploy runbook must allow changes already committed" (record-only).
4. No new lesson yet for "an analytics event whose host match outgrows its name"; weigh it at the full-spec review if a third `github.com` link or another host-keyed event lands (record-only).
5. Weights otherwise unchanged (record-only).

The report weighed all three seeded candidates (removed output: action 1; deploy runbook for committed changes: action 3; analytics host match: action 4).

## Decision 3: Template Catalogue

The maker's reply: "lessons and templates approve". **Approve all**, Section 3 Specific Recommendations:

1. (medium) `templates/generator/product-docs-content.md`: new `### Rename-pass adaptation` under `## Selection Guidance`.
2. (medium) `templates/evaluator/prompt.md` `#### Live served-bytes comparison`: the diff-derived page domain bullet.
3. (medium) `templates/evaluator/prompt.md` `### Bespoke Executable Phase (Empty validations Array)`: the verbatim-fence extraction guard (non-empty, expected last line, `wc -l` recorded).
4. (low) `templates/evaluator/prompt.md` `### Isolated Sub-Package Phase Profile`: the scratch-copy mutant rule.
5. (low) `templates/documentation/standard.md` `### Step 3d`: the bounded sweep as the only prescribed form.
6. (low) `.frameworks/praxis/routes/create-next-tasks/SKILL.md` `### Step R1`: record each nested repo's unpushed commits and behind count in the fact table for a deploy task.

## Routing

Decision 1 is REQUEST_CHANGES, so review-fix runs with scope L1, L2 and L3 plus the Decision 2 and Decision 3 approvals. No sign-off answer changes a file or creates a task; all four are recorded for the documentation step. The documentation step runs afterwards.

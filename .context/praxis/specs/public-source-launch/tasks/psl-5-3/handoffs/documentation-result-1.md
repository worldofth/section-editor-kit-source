session_file: .context/praxis/specs/public-source-launch/progress/session-036.md
session_number: 36
format_followed: deviation (documentation/deviation.md, with standard.md Step 3f for the chapter edit). Why: the runbook-result's `## Deviations` section holds D1 and D2, two `D{n}` lines, so the standard template's mechanical runtime switch sends this step to deviation.md. Both are the pre-approved Block B step 2 variants.
precondition: met. Newest runbook-result-1.md `decision: deviated`; newest verify-result-1.md `verdict: pass`.
commit_message: |
  [psl-5-3]: chore - Record the Phase 5 production deploys

  Both sites went to production through operations/site-deploys.md, once
  per site, in Block B step 2's pre-approved variant (no add, no commit).

  marketing-site: branch psl-5-site-launch-prep carried b5964c3 [psl-5-2],
  6739371 [psl-2-6] and 63b529e [gl-review-full]; pull request 5, Deploy
  Preview deploy-preview-5 (200, noindexed, source URL once on /, kit ZIP
  sha256 equal to the committed one); route 1 web merge d94895f; production
  deploy 6b0fd97e2f5b093dafe45f40 published; live check on
  www.sectioneditorkit.com exit 0 with noindex present; platform host
  sek-marketing-site.netlify.app 200 before, 301 after; D2 left main equal
  to origin/main at d94895f.

  docs-site: the same branch carried c79f47b [psl-5-2], f03fef3 [psl-5-1],
  4854cb1 [psl-3-5] and a80ed71 [psl-2-5]; pull request 2, Deploy Preview
  deploy-preview-2 (200, noindexed, needle sekeditor_render_sections 18
  times); route 1 web merge 9306f49; production deploy
  6b0fdb60fd43733da61f01f3 published; live check on
  docs.sectioneditorkit.com exit 0 with noindex present; platform host
  sek-docs-site.netlify.app 200 before, 301 after; D2 left main equal to
  origin/main at 9306f49.

  The usage cadence rule owed no Block H reading (last reading 2026-11-20,
  below 50% on both meters). operations/site-deploys.md Block B step 2
  gains a second fence for changes already committed on local main ahead
  of origin/main (the fence the maker ran, with <SITE> and <BRANCH> back in
  place); Block B stays run, the frontmatter and the README row are
  unchanged. The verifier passed: the launch Block B precondition script
  exit 0, 20 served pages equal to a fresh build, kit ZIP digests equal,
  check:prefix --include-docs clean. Session 36 records both Block B step 2
  deviations as pre-approved (sanctioned_count 10 to 12, current_count
  unchanged at 13). No site commit: the site commits were made by psl-5-1
  and psl-5-2 and published by the maker.

  Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
staging_list_monorepo:
  - operations/site-deploys.md
  - .context/praxis/specs/public-source-launch/progress/session-036.md
  - .context/praxis/specs/public-source-launch/progress/index.yaml
  - .context/praxis/specs/public-source-launch/progress/session-034.md   # token flip at line 143
  - .context/praxis/specs/public-source-launch/progress/session-035.md   # token flips at lines 55 and 69
  - .context/praxis/specs/public-source-launch/tasks/index.yaml
  - .context/praxis/specs/public-source-launch/tasks/psl-5-3/handoffs/   # whole directory (runbook-result-1, verify-result-1, documentation-result-1, process reflections, index.yaml)
staging_list_nested_repos: none. `operations/README.md` was not edited (its row already reads proven and G). `build/release-run/psl-5-3/` is not listed because it is the maker's scratch fence directory; take it from `git status --porcelain` if it is tracked.
task_status_intent_received:
  status: passed
  failure_count: 0
  reason: ""
task_status_change:
  from: pending
  to: passed
phase_completed: null (psl-5-review is still pending, so Phase 5 is not closed; all three implementation tasks, psl-5-1, psl-5-2 and psl-5-3, have passed)
deviations_recorded:
  - type: implementation_approach
    description: "D1: marketing-site Block B step 2 ran in the pre-approved variant (no add, no commit; git log --oneline origin/main..HEAD in their place), pre_approved: true, budget_counted: false."
  - type: implementation_approach
    description: "D2: docs-site Block B step 2 ran in the same pre-approved variant, pre_approved: true, budget_counted: false."
diagram_updates: null (the task's `diagrams` array is empty; Step 5 skipped)

## Format and precondition

The runtime switch read the `## Deviations` section of every runbook-result iteration (one file, `runbook-result-1.md`): D1 and D2, both `pre_approved: true` and `budget_counted: false`, so this step followed `deviation.md` and applied `standard.md` Step 3f's chapter rule. The precondition holds: `decision: deviated` with a verify verdict of `pass`.

## Task status read-back (Step 3, mandatory)

Command 1, `rg -n -A16 'id: psl-5-3$' .../tasks/index.yaml`, shows:

```
734:  - id: psl-5-3
739-    status: passed
745-    failure_count: 0
746-    last_failure_reason:
747-    diagrams: []
749-    deviations:
```

with the two D entries at lines 750-757 (`pre_approved: true`, `budget_counted: false`). Command 2, `rg -n '^next_task:'`, shows:

```
4:next_task: psl-5-review
```

`current_phase` stays `5`. `meta.deviation_tracking`: `current_count: 13` (unchanged), `sanctioned_count: 12` (10 plus the 2 pre-approved entries), `tasks_with_deviations` recomputed with the template's command (`python3 -c "import yaml; …"`) and written by Edit; it ends `…, psl-4-3, psl-5-1, psl-5-3`. The mechanical empty-array check `rg '^\s*deviations: \[\]' tasks/index.yaml` has no psl-5-3 hit (exit 1). The per-deviation walk: D1 and D2 each have an entry with description, `pre_approved` and `budget_counted` filled (Y, Y).

## Chapter corrections ledger (`standard.md` Step 3f)

The runbook-result's `## Chapter corrections` holds `None.` (0 corrections) and its `## Deviations` holds 2 `D{n}` entries, so the expected ledger count is 2.

- site-deploys Block B step 2 (D1, marketing-site): applied at `operations/site-deploys.md:95-106` (a paragraph at 95 and a second fence at 97-106 for the case where the changes are already committed on local `main`).
- site-deploys Block B step 2 (D2, docs-site): applied at `operations/site-deploys.md:95-106` (the same second fence; D2 is the same fence as D1 with only `site=` changed, so one chapter fence records both).

Count: 2 ledger lines equals 0 corrections plus 2 `D{n}`. `## Observations` lines: none applied (the maker's note that Block B's Record question "whether a pushed branch alone also built" is settled is an observation, not a correction; the question stays in the Record, and dropping it is left to a later chapter edit).

Placeholders: the chapter fence uses `<SITE>` and `<BRANCH>`; `diff` of the as-run `marketing-site-B-2.sh` (with `site="marketing-site"` and `psl-5-site-launch-prep` swapped for the two placeholders) against the chapter's second fence printed nothing. The chapter carries no real value. Block B stays run (the fence is the text that ran); no other command text changed; frontmatter `status: proven`, `unrun_blocks: [G]` and the `operations/README.md` row (`proven`, `G`) are unchanged and equal.

Block heading quote, `rg -n '^## (Block [A-Z][0-9]?|Reference):' operations/site-deploys.md` (letters unchanged and in order):

```
42:## Block A: Gates before any push
74:## Block B: Preview first (0 credits)
136:## Block C: Prepare the merge to `main`
162:## Block D: Merge and watch the production deploy (15 credits per site)
209:## Block D2: Sync the local checkout after the merge
242:## Block E: Redeploy without a code change
267:## Block F: The batched redeploy after the accounts blocks
286:## Block G: Refresh procedures that reach a site repo
326:## Block H: Check the month's credit usage
```

`bash -n` (each fence extracted by its heading, `sed -E 's/<([A-Z_0-9]+)>/PH_\1/g'` applied): the four Block B fences exit 0 (bB1 to bB4).

Tests that read the edited file:

- `NO_COLOR=1 npx vitest run scripts/check-prefix-sweep.test.ts`: exit 0, 1 file, 65 tests passed.
- `npm run check:prefix -- --include-docs`: exit 0, `[check-prefix] clean: 0 hits (1161 files scanned, 64 binary skipped)`.

## Assumption Log audit (Step 3a)

Spec under audit: `public-source-launch` (its own `spec.md`). Existence test: `rg -n 'Assumption Validation Log' .context/praxis/specs/public-source-launch/spec.md` returned `88:### Assumption Validation Log`, so the log exists (A1 to A8). No row validates in this task and no row is edited (`git diff -- spec.md` is empty, and none is claimed). A3's docs stratum reading clean at the deployed commit (`check:prefix -- --include-docs` exit 0; the served-text old-name sweep found only the two allowlisted rename-notice calls on `/changelog/`) is supporting evidence recorded in the session only.

## Coordination notes (Step 3b)

Inbound sweep: `rg -n -F '→ psl-5-3]' .context/praxis/specs/public-source-launch/progress .context/praxis/specs/public-source-launch/spec.md` found 3 hits; all closed with evidence (per-row re-read in the session): `closed: session-034.md:143`, `closed: session-035.md:69` (both `[psl-5-1 → psl-5-3]`), and `closed: session-035.md:55` (`[psl-5-2 → psl-5-3]`, for what landed). The one uncarried item of the last note, the first scheduled `@v5` purge run, is re-carried narrowly (`re-carried → psl-5-review: session-036.md:59`). Closure count: `rg -n '^COORDINATION-NOTE \(closed: psl-5-3' progress` returns 3 (equal to the 3 copies flipped); the anchored open per-owner sweep for psl-5-3 returns zero hits.

Notes emitted (5): 3 to psl-6-1 (the explicit precondition note, and the two `For psl-6-1:` lines of the runbook-result and the verify-result), and 2 to psl-5-review (the `For psl-5-review:` lines of the runbook-result and the verify-result). Re-carried (12), each with its newest token cited at session-035.md: `[psl-5-2 → psl-5-review]` (1), `[psl-4-4 → psl-6-5]` (2), `[psl-4-review → psl-6-5]` (1), `[psl-4-2 → psl-6-4]`, `[psl-4-2b → psl-6-4]` and three `[psl-3-review → psl-6-4]` (5), `[psl-4-4 → maker (render owed)]` (1), and two `[psl-5-1 → psl-5-review]` (2). Owners checked against `tasks/index.yaml`: psl-5-review, psl-6-1, psl-6-4 and psl-6-5 are all pending; the render note is addressed to the maker, as found.

The precondition note carries the verifier's last script line: `PRECONDITION: both platform hosts redirect`.

Self-grep: `rg -n '^COORDINATION-NOTE \(open\)' progress/session-036.md` returns 17 lines (55-59, 63-74), equal to 5 emitted plus 12 re-carried.

## Other records

- Diagrams: the task's `diagrams` array is empty; skipped.
- No exposure: `rg -n -e 'nfp_[A-Za-z0-9]' -e 'ghp_[A-Za-z0-9]' -e 'github[_]pat_' -e 'phc_[A-Za-z0-9]{20,}' -e '@tom[-]hopkins' -e '[A-Za-z0-9._%+-]+@(g[m]ail|googlemail|hotmail|outlook|live|icloud|yahoo|proton(mail)?)\.[a-z.]+' <progress/> <handoffs/> <operations/>; echo "SWEEP_DONE exit=$?"` printed `SWEEP_DONE exit=1` (no hit).
- Verifier Lows noted, no action: the deploy-log noindex lines are paraphrased in the record, and Blocks A, C, D and D2 do not each restate "no label or menu path differed".
- This step ran no state-changing git command and edited no source.

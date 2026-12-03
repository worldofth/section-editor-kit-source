session_file: /data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/progress/session-038.md
session_number: 38
commit_message: |
  [psl-6-1]: chore - Turn the noindex header off on both sites

  The Block B precondition fence ended PRECONDITION: both platform hosts
  redirect (exit 0) before step 1. SITE_NOINDEX went from true to false in
  Production on sek-marketing-site and sek-docs-site, with Deploy Previews
  and Branch deploys kept at true. Both sites were redeployed unchanged on
  2026-12-02 through Deploys > Trigger deploy > "Deploy project" (two
  production builds), and each deploy log carried "noindex header not
  applied (SITE_NOINDEX is not "true")". The check fence ended NOINDEX OFF:
  no x-robots-tag on either host (exit 0), /article/ keeps its meta noindex,
  and the platform hosts still 301 to the custom domains. The verifier read
  all 7 marketing and 35 docs sitemap URLs from served bytes and passed.

  operations/launch.md: B leaves unrun_blocks and status becomes proven (A, B
  and D have run); step 2's per-context edit is now confirmed. README row and
  Last set by clause updated. The first @v5 purge run does not exist yet and
  is re-addressed to psl-6-4.

  Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
task_status_intent_received:
  status: passed
  failure_count: 0
  reason: ""
task_status_change:
  from: pending
  to: passed
phase_completed: null
deviations_recorded: []
diagram_updates: null
audit_summary: null
staging_list_monorepo:
  - operations/launch.md
  - operations/README.md
  - .context/praxis/specs/public-source-launch/progress/session-038.md
  - .context/praxis/specs/public-source-launch/progress/index.yaml
  - .context/praxis/specs/public-source-launch/progress/session-036.md   # flipped 3 tokens
  - .context/praxis/specs/public-source-launch/progress/session-037.md   # flipped 4 tokens
  - .context/praxis/specs/public-source-launch/tasks/index.yaml
  - .context/praxis/specs/public-source-launch/tasks/psl-6-1/handoffs/   # whole directory
  - (no site commit; neither nested repo changed)

## Format followed

`standard.md`. The union of the runbook-result's `## Deviations` section (one iteration, `runbook-result-1.md`) reads `None.`, so no `D{n}` exists and `deviation.md` was not needed. The precondition holds: decision `done`, verify-result verdict `pass`.

## Chapter corrections (Step 3f)

The runbook-result lists 0 `## Chapter corrections` and 0 `D{n}`, so the ledger count is 0 items and reconciles. One observation was a confirmation, applied under the "(unconfirmed) drops only for a confirmed item" rule:

- launch.md Block B step 2: applied at `operations/launch.md:161` (per-context edit now stated as working, with the psl-6-1 evidence; the "has not been run" clause is gone).
- launch.md opening paragraph: applied at `operations/launch.md:10` (Block B ran at psl-6-1; the rest has not).
- launch.md frontmatter: `status: proven`, `unrun_blocks: [C, E, F, G, H, I, J, K, L]` (lines 2 to 3). Reason, one sentence: Blocks A, B and D have now run for real against the live sites, so a real run has followed the chapter's procedure from the quiet launch through noindex off, and the later blocks stay listed as hypotheses.
- operations/README.md: row for `launch.md` reads `proven | C, E, F, G, H, I, J, K, L`, and the "Last set by psl-6-1" clause is prepended with the same sentence.
- site-deploys.md: Block E ran as written on both sites; not edited, `unrun_blocks: [G]` unchanged.

No fenced command was touched, so Block B stays run and no `bash -n` was owed. Heading sweep `rg -n '^## (Block [A-Z][0-9]?|Reference):' operations/launch.md`: Block A 33, B 124, C 193, D 240, E 278, F 311, G 337, H 366, I 398, J 445, K 495, L 533, Reference 548 (letters unchanged, in order).

Tests: `NO_COLOR=1 npx vitest run scripts/check-prefix-sweep.test.ts` exit 0 (1 file, 65 tests passed). `npm run check:prefix` exit 0: `[check-prefix] clean: 0 hits (1040 files scanned, 31 binary skipped)`.

## Task status read-back

```
777:  - id: psl-6-1
781:    folder: tasks/psl-6-1/
782:    status: passed
788:    failure_count: 0
789:    last_failure_reason:
792:    deviations: []
4:next_task: psl-6-2
3:current_phase: 6
```

`progress/index.yaml`: `total_sessions: 38`, `last_session: 38`. No deviation entries, so `tasks_with_deviations` and the meta counters are unchanged. `current_phase` stays 6.

## Assumption Log audit (Step 3a)

`rg -n 'Assumption Validation Log' .context/praxis/specs/public-source-launch/spec.md` hit `spec.md:88`. The audit is of this spec's own AVL. The task validates no row, so no row was edited (spec.md is unchanged). "Both sites serve without the noindex header" is evidence for psl-6-review's Appendix A, recorded in session-038 only.

## Coordination notes (Step 3d)

Inbound sweep: `rg -n -o '^COORDINATION-NOTE \([^)]*\): \[[^]]*→ psl-6-1\]' .context/praxis/specs/public-source-launch/progress` found 7 copies. Dispositions:

- `session-036.md:55`, `:56`, `:57` and `session-037.md:97`, `:98`, `:99` (`[psl-5-3 → psl-6-1]`): closed: psl-6-1. Re-read against the run: precondition exit 0 (both platform hosts redirect), noindex was on before (header read) and no `x-robots-tag` on either host after (check exit 0, verifier 7 plus 35 URLs).
- `session-037.md:100` (`[psl-5-review → psl-6-1]`, the first `@v5` run): the runbook-result records "none yet", so flipped to `(closed: superseded by session-038)` and re-addressed by one fresh token to psl-6-4 (follow-up.md).

After the flip: anchored per-owner sweep 0 open; `^COORDINATION-NOTE \(closed: psl-6-1` counts 3 (session-036) plus 3 (session-037) = 6; `^COORDINATION-NOTE \(closed: superseded by session-038` count 1 (session-037). Owners psl-6-2, psl-6-4, psl-6-5, psl-6-review are `pending` in `tasks/index.yaml`.

Fresh tokens (session-038.md:40 to :42): the `[psl-5-review, re-addressed → psl-6-4 (follow-up.md)]` `@v5` read (it also carries the `For psl-6-4:` line of both the runbook-result and the verify-result, so no second token), `[psl-6-1 → psl-6-2]` (the `For psl-6-2:` lines) and `[psl-6-1 → psl-6-review]` (the `For psl-6-review:` lines). The runbook-result and verify-result lines for the same owner say the same thing, so each owner got one token, not two. Re-carried verbatim from `session-037.md:101` to `:109`: 9 notes (3 to psl-6-5, 5 to psl-6-4, 1 to the maker). Self-grep `rg -n '^COORDINATION-NOTE \(open\)' session-038.md` returned 12 lines (40 to 51), equal to 3 fresh plus 9 re-carried.

## Other checks

- Diagrams: the task's `diagrams` array is empty; skipped.
- No exposure: `rg -n -e 'nfp_[A-Za-z0-9]' -e 'ghp_[A-Za-z0-9]' -e 'github[_]pat_' -e 'phc_[A-Za-z0-9]{20,}' -e '@tom[-]hopkins' -e '<personal mail domains>' <session-038.md> <psl-6-1/handoffs/> operations/` then `SWEEP_DONE exit=1` (no hit).
- Git: read-only commands only; no add, commit or reset run.

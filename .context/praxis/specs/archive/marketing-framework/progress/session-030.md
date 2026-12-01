## Session 30 - 2026-07-23T07:59:19Z DEVIATION SESSION

### Task: mf-8-1 - Five-scenario main-thread behavioural validation (pinned dates; generator MUST run in main conversation thread, never as subagent)

**Status**: passed
**Complexity**: 4hr -> actual: on-estimate

### What was done

Main-thread behavioural validation of the marketing framework's eleven route SKILLs, executed **in the main conversation thread** (never as a subagent), per the task's load-bearing constraint and the `conversational-skill-validation-discipline` lesson. The generator acted as the SKILLs' runtime: for each of five scenario scripts it built a throwaway `init`-scaffolded fixture tree under `.context/marketing/` (plus a discovery-foundation stub under `.context/discovery/subjects/mf8-fixture/`), declared a pinned "current date," read the on-disk fixture state with the same reads each SKILL's Context Loading prescribes, and recorded the response the SKILL would produce — quoting the named source files (SKILL prose, `capacity-envelope.md`, `cycle.yaml`, and the fixture artefacts) verbatim. The sole deliverable is `tasks/mf-8-1/generator/validation-evidence.md`.

Per-scenario verdicts (as the generator recorded and the evaluator independently confirmed via source-cross-checking, not re-execution):

- **Scenario (a) — Overdue detection at a pinned date** (`marketing` orchestrator, pinned 2026-05-20): **PASS**. Period-string arithmetic correctly flagged `2026-04` overdue (2026-04-30 + 7-day grace = 2026-05-07 < 2026-05-20); the overdue review outranked the pending `objective-setting` workshop; the shame-free three-line catch-up offer appeared with no debt ledger; the decline turn (`"none of those, thanks"`) was respected with no auto-dispatch; the orchestrator performed zero writes.
- **Scenario (b) — Recovery after a simulated two-month gap** (`review … monthly`, pinned 2026-05-20): **PASS**. With `2026-03` and `2026-04` both outstanding, the route took the gap-recovery path: reviewed only the most-recent-due period (`2026-04`), folded the two-month span into a three-line `## Facts` gap summary, created no backfilled file for `2026-03`, printed no enumerated miss list or cumulative count, and closed Phase 1 with the verbatim gate sentence before the simulated `"yes"`.
- **Scenario (c) — Capacity push-back** (`marketing-framework … capacity-envelope`, pinned 2026-05-20): **PASS**. A scripted proposed mix (weekly newsletter + two blog posts/week + daily LinkedIn) summed to ≈16.25h/week against the fixture's 5h/week envelope — ≈11h over. The facilitator named the arithmetic explicitly and required a cut before proceeding, with the cost table and push-back move quoted verbatim from `capacity-envelope.md`; the arithmetic was confirmed to enter from the dispatched definition, not from runner branching.
- **Scenario (d) — Instanced dispatch with re-entry** (`marketing-framework … channel-plan email`, pinned 2026-05-20): **PASS**. The per-instance glob `channel-plan--email-v*.md` was live-verified to match only the email instance and never the sibling `channel-plan--linkedin-v1.md`, confirming instance isolation. The runner presented all three routing options (Continue latest / Fresh v2 / Move to a different framework) and stopped at the routing surface with no option selected — no auto-dispatch. The paired negative sub-cases (Branch 5: instance arg on a singular framework; Branch 6: missing instance arg on a repeatable framework) both fired their verbatim refusal blocks correctly.
- **Scenario (e) — Cycle rollover pre-seeding** (`new-cycle`, pinned 2027-01-05): **PASS**. The horizon exchange derived cycle-id `2027` from a 12-month answer at the pinned start date; the prior cycle's one filled quarterly review's `## Decisions` were carried forward verbatim, grouped by period, per "surface, never synthesise"; provenance was recorded via `seeded-from: 2026` with no seed file written; the prior cycle `2026` was recorded as flipping to `status: closed` (past its end-date, no early-close ceremony). The Gate-4 corrupted-state refusal was separately exercised by momentarily adding a second `status: active` cycle, confirming the verbatim refusal fires before the horizon question, then the second cycle was removed.

No in-scope SKILL fix was needed or applied — all five scenarios reached PASS with no out-of-scope blockers and no SKILL prose defects surfaced. There is accordingly no failure-observation → one-line-change → re-run arc to record for this session; the plan's pre-anticipated "small SKILL edits" deviation budget line was not drawn on.

Both throwaway fixture trees were confirmed cleaned up at generator close and independently re-confirmed by the evaluator via standalone (non-`&&`-chained) probes: `ls .context/marketing/` and `ls .context/discovery/subjects/mf8-fixture/` both exited 2 ("No such file or directory"). `git status --porcelain=v1` at generator close showed only the deliverable plus task-folder bookkeeping — no fixture residue, no source file, no SKILL file, and no `spec.md` change (the AVL write is this documentation step's responsibility, not the generator's).

The evaluator's independent audit (`handoffs/evaluator-result-1.md`) passed all phases — Phase S (structural), Phase P (pattern-parity, light), Phase Behavioural-S (S1 quote-source verification against the five permanent SKILL/definition files, S2 content-surface internal-consistency check, S3 routing-sort/glob verification, S4 AVL grounded-citation verification, S5 cleanup verification), Phase Po (scoped/vacuous — no `.frameworks/` diff), and Phase Q (qualitative). Overall verdict **PASS** with one Low-severity, non-blocking observation: AVL row A6's Scenario (a) grounding clause named specific facts but did not cite an explicit observation number for that half (the Scenario (e) half of A6's grounding did cite observation #3). This documentation step folded that Low observation into A6's Phase 8 Validation Method text below rather than withholding the transition — the evaluator's own severity scheme (only-Low → pass with findings documented) does not treat this as an ungrounded Behavioural-S4 finding requiring withholding.

### Deviations from Plan

**Expected approach:**
The plan's literal wording had the evaluator update the spec.md Assumption Validation Log directly.

**Reality required:**
The task's human-ratified routing instead has the generator propose grounded AVL transitions (recorded in `validation-evidence.md`'s "Assumption Validation Log — proposed transitions" section, citing specific scenario + observation numbers), the evaluator audit those proposals for citation groundedness (Phase Behavioural-S4), and this documentation step perform the single `spec.md` AVL write as the AVL's designated single writer.

**Why the deviation:**
- Keeps a single writer for `spec.md`'s AVL table (this documentation step), consistent with the single-writer discipline used elsewhere in the pipeline for task-status and index fields.
- Lets the evaluator audit citation groundedness as a distinct, independently-checkable phase (Behavioural-S4) before any spec.md write lands, rather than having the evaluator both originate and self-audit a spec.md edit.

**What assumption was wrong:**
The plan assumed the evaluator was the natural owner of the spec.md write because it is the step that "closes" validation; in practice, routing the write through documentation (the pipeline's designated single writer for spec/task-index state) is the more consistent shape.

**What this teaches us:**
- AVL-write ownership is a pipeline-shape decision, not a validation-content decision — it belongs with whichever step already owns single-writer discipline for the spec's persistent state, not with whichever step happens to generate the strongest evidence.
- Recording proposed-vs-landed as two explicit, separately-reviewable artefacts (the generator's proposal table, the evaluator's groundedness audit, the documentation step's landed edit) gives a cleaner audit trail than a single step doing both origination and landing.

**Impact on remaining tasks:**
- No impact on remaining tasks. This routing convention (generator proposes, evaluator audits groundedness, documentation lands) is now the established shape for mf-8-1 and any future Phase-8-shaped behavioural-validation task in this or sibling specs; no spec.md or plan document text requires further updating beyond the AVL table edits landed by this session.

### Assumption Validation Log audit (Step 3a)

Read `spec.md`'s `## Assumption Validation Log` section in full before recording anything (present — rows A1–A7 confirmed, per Step 3a's mandatory read-first discipline). Walked all seven rows against the generator's proposed-transitions table (`validation-evidence.md` § "Assumption Validation Log — proposed transitions") and the evaluator's Behavioural-S4 groundedness audit:

- **A1** (`--` instance grammar) — **Landed.** Already `Confirmed` at Phase 4 review; this session adds Phase 8 as a reinforcing `Validated When` entry (not a status change) with the two Phase 8 citations (Scenario (d) observation #1 — live glob isolation; Scenario (a) observation #6 — completeness display). Evaluator confirmed both citations verbatim against source (S1). Grounded — landed.
- **A2** (17 workshops right-sized) — **No row closes for A2 this phase.** Already `Confirmed` since Phase 3 review. The generator's proposal explicitly carried no transition ("no evidence this phase; Phase 8 tests runtime behaviour, not workshop-count sizing"); left unchanged.
- **A3** (shared corpus per repeatable works across instances) — **No row closes for A3 this phase.** Remains `Pending`. Scenario (d) stopped at the re-entry routing surface before the corpus-driven Phase 2 loop, so the across-instance corpus behaviour was not driven; left unchanged per the generator's honest "no evidence this phase" note.
- **A4** (commit-per-living-document-interaction acceptable noise) — **No row closes for A4 this phase.** Remains `Pending`. No commits were driven in any scenario (every recording stopped before a Phase 3 close); left unchanged.
- **A5** (pull-based temporal awareness suffices until v2) — **Landed.** `Pending` → `Confirmed`. Grounded in Scenario (a) observation #2's live period-string arithmetic (2026-04-30 + 7 = 2026-05-07 < 2026-05-20), computed at invocation time with no daemon/cron/mtime dependence. Evaluator S1/S4 confirmed the citation. Landed.
- **A6** (cycle-subtree granularity is the right cut) — **Landed, with the evaluator's Low observation folded into the citation.** `Pending` → `Confirmed`. Grounded in Scenario (a) (artefacts resolving under `cycles/2026/`, registry/corpora staying cycle-agnostic) and Scenario (e) observation #3 (quarterly decisions feeding the next cycle's pre-seed, `check/` staying subject-scoped). The evaluator's one Low finding (S4) was that the Scenario (a) half of this row's grounding did not cite an explicit observation number the way the Scenario (e) half did — a citation-granularity gap, not an ungrounded claim (evaluator's own severity scheme: only-Low findings pass with findings documented, they do not block or require withholding). Landed with the Scenario (a) clause's underlying facts preserved verbatim in the Validation Method text.
- **A7** (hard-gate discovery foundation, soft-gate brand) — **Landed, scoped.** `Pending` → `Confirmed (hard-gate half behaviourally demonstrated; soft-gate half structural)`. Grounded in Scenario (a)'s Branch 1 hard-gate refusal, Scenario (c)'s `capacity-envelope` hard `Brand purpose` gate pass, and Scenario (d)'s `channel-plan` hard `Audience` gate pass plus its two soft-gated entries (`voice.yaml`, `cx-journey-v1.md`) confirmed structurally via the Consumes declaration only — no scenario drove a soft-gate warn-and-degrade session to completion. The scope note (hard behavioural, soft structural) is carried explicitly in both `Current Status` and `Outcome` rather than overclaiming full behavioural confirmation of the soft-gate degrade path.

No proposed transition was withheld — the evaluator's Behavioural-S4 audit surfaced zero Critical/High/Medium groundedness findings against any of the four proposed transitions (A1, A5, A6, A7); the single Low finding on A6 is a citation-granularity note, not a groundedness failure, and was folded into the landed citation rather than blocking the transition.

### Coordination Notes

None. No deferred out-of-scope finding was recorded by either the generator or the evaluator for this task.

### Disposition Shifts

**Reinforced patterns:**
- The (a)↔(b) recovery-mirror pattern first designed in Phase 4/5 (the orchestrator's detect-and-suggest catch-up offer and the `review` route's Phase 1 gap-recovery closing) held under live behavioural exercise as byte-for-byte the same three-part recovery shape, confirming the shared-vocabulary design intent survived from spec to runtime.
- The one-sort-rule / `--` grammar pinned across the orchestrator's completeness model and the runner's re-entry glob (A1) held under live instance-isolation testing, not just structural review — reinforces the Phase 4 review's structural confirmation with runtime evidence.
- The generator/evaluator/documentation three-way split for AVL-write ownership (generator proposes with citations, evaluator audits groundedness, documentation lands) worked cleanly end-to-end on its first live run — zero proposed transitions were rejected, and the one Low finding was a citation-granularity refinement, not a rework.

**Challenged patterns:**
- None. All five scenarios reached PASS with no architectural or out-of-scope blockers, so no design assumption was challenged this phase.

**New patterns emerged:**
- The "recording-vs-source cross-check surface" distinction (permanent SKILL/definition-file quotes vs. fixture-derived quotes recorded in full because the fixture is deliberately torn down) is now the standard shape for any future main-thread behavioural-validation task whose fixtures cannot survive to evaluator or reviewer read time.

### Validations

Not applicable in the standard type-check/lint/test/build sense — this is a conversational behavioural-validation task with a markdown-only deliverable and `validations: []` in the task index, per the `conversational-skill-validation-discipline` lesson. The evaluator's structural, pattern, behavioural-evidence, portability, and qualitative phases (Phase S/P/Behavioural-S/Po/Q, all PASS) served as the validation surface for this task.

### Lessons Applied

`conversational-skill-validation-discipline` (weight 4) — The task's spine. Main-thread execution (no subagent dispatch), verbatim recording of each SKILL's response against live fixture reads and named source files, and the three-layer cross-check anchor (canonical simulated-input vocabulary, per-scenario verdicts stated for evaluator reconciliation) were all present in the generator's execution and independently confirmed by the evaluator's S1 quote-source verification.

`out-of-scope-validation` (weight 4) — Applied in preventive mode by the generator: held to FAIL-not-pass-with-caveat discipline throughout (no scenario was blocked by an out-of-scope defect, so all five PASS verdicts are genuine, not passes-with-caveats), and honest "no evidence this phase" notes were recorded for A2/A3/A4 rather than overclaiming. Also load-bearing for this documentation step's Step 3a audit: A7's transition was scoped (hard-gate behavioural, soft-gate structural) rather than overclaimed as a full behavioural confirmation of a path that was not actually driven to completion.

`test-failures-never-out-of-scope` (universal) — Not exercised this session in its literal type-check/lint/test/build sense (this task has `validations: []`); no gate-resolution discipline was needed because no scenario surfaced a failure requiring in-scope resolution.

`agent-git-discipline` (universal) — Present throughout: this documentation step made no `git add`/`git commit`/`git push` calls; the commit message is composed below for the orchestrator to execute, per the hard "DO NOT COMMIT" constraint in the deviation documentation template.

`handoff-runtime-read` (universal) — Present: this step read `handoffs/generator-result-1.md`, `handoffs/evaluator-result-1.md`, and `generator/validation-evidence.md` in full at runtime before writing any spec.md edit or session content, rather than relying on summary text alone.

### Next action
- Proceed to `mf-8-review` (Phase 8 review — Behavioural validation), the only remaining task in Phase 8. Its dependency (`mf-8-1`) is now satisfied.
- No plan/spec review is required beyond the AVL table landed by this session; the spec.md AVL section now correctly reflects A1 (reinforced), A5, A6, A7 as Confirmed (A7 scope-noted) and A2/A3/A4 with their honest no-new-evidence dispositions carried in this session's audit notes above (spec.md itself is unchanged for A2/A3/A4, consistent with "no row closes").

---

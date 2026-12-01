# Code Review: content-generation - Phase 1: Enablement

## Summary

Phase 1 (Enablement) makes the opt-in co-authoring/pause step primitive real across the praxis
infrastructure, on the load-bearing invariant that the flag is **inert by default**. Two tasks
delivered it:

- **cg-1-1** resolved the spec's deliberately-open flag name/semantics and authored the schema +
  template substrate: a new `##### type` sub-block in `.frameworks/praxis/references/task-folder-schema.md`
  (documenting `type` as string/optional/default-absent with values `human`, `orchestrator`,
  `co-authoring`) and a new base pipeline `.context/praxis/templates/base/co-authoring-pipeline.yaml`
  in the richer `type:`/`decisions:` dialect.
- **cg-1-2** taught the `work-next` orchestrator to run flagged steps main-thread: it split
  `#### E. Launch the subagent` into E.1 (autonomous dispatch, prior content verbatim) and E.2
  (new main-thread execution for `type: human`/`type: co-authoring`), added a `### Main-thread
  pause-loop` Control-Flow subsection, extended the Rule-4 "only stoppers" sentence, and updated
  the two framework diagrams (`orchestrator-control-flow.md`, `task-execution-pipeline.md`). It
  carries the A1 reality-test, which this review executes as Appendix A.

The resolution — formalising a single `type` field rather than a parallel boolean — is a strong
design choice: it gives work-next a clean switch (`absent → dispatch`, `human → one-shot`,
`co-authoring → loop`) grounded in the pre-existing informal `type: human`/`orchestrator`
convention and the spec's "richer sibling of the human-decision step" framing. Both deviations
(a pre-existing Mermaid lexer-breaker fixed under `test-failures-never-out-of-scope`, and folding
`type: human` into E.2 alongside `co-authoring`) are pre-approved or in-scope-additive and change
zero existing behaviour.

The implementation is sound. The inert-by-default invariant holds by construction (Appendix A
verdict: **MET**), cross-source flag parity is byte-clean across all five surfaces (Appendix B
verdict: **PASS**), and no Critical or High findings surfaced. The findings that remain are the
required phase-closure bookkeeping (advancing the A1 AVL row now that the reality-test passes) plus
three Low documentation-precision touch-ups.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.frameworks/praxis/references/task-folder-schema.md` | +15/-0 (one `##### type` sub-block inserted between `step` and `prompt`) | PASS |
| `.context/praxis/templates/base/co-authoring-pipeline.yaml` | new file (94 lines) | PASS |
| `.frameworks/praxis/routes/work-next/SKILL.md` | 5 hunks: D bypass note, E→E.1/E.2 split, Control-Flow subsection, Rule-4 sentence | PASS (2 Low) |
| `.frameworks/praxis/diagrams/orchestrator-control-flow.md` | +CHECK_TYPE/MAIN_THREAD_EXEC/LOOP_DECISION nodes in step_loop, classDef membership, changelog | PASS |
| `.frameworks/praxis/diagrams/task-execution-pipeline.md` | +Human participant + main-thread `alt` rect, changelog, 1-char lexer fix | PASS |

## Validation Results

Both tasks carry `validations: []`. The deliverables are markdown/YAML in the praxis-infrastructure
tree with no automated runtime surface — none of the `config/commands.json` gates (`type-check`,
`lint`, `test`, `build`, `lint:config`) apply to praxis reference/template/route/diagram files.
Verification is structural + a Mermaid parse self-check.

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | No code surface; markdown/YAML only |
| Lint | N/A | `lint:config` lints plugin `configs/field-types/`, not praxis templates |
| Tests | N/A | No test surface |
| Build | N/A | No build surface |
| YAML parse (co-authoring-pipeline.yaml) | PASS | Parses to `pipeline` list of 3 step objects (evaluator-confirmed, re-confirmed structurally here) |
| Mermaid parse (both diagrams) | PASS | Both render valid SVG via `@mermaid-js/mermaid-cli`; the pre-existing `;`→`,` lexer fix holds |
| Cross-source flag parity | PASS | See Appendix B (re-run independently) |

## What's Good

- **Inert-by-default by construction.** E.1 is the prior E content verbatim (the diff is a pure
  heading-insertion above unchanged dispatch prose); the branch is gated strictly on `type`
  presence ("When it is absent, follow E.1 below — nothing changes"); the two flat-dialect
  templates (`standard-pipeline.yaml`, `evaluator-first-pipeline.yaml`) are untouched and set no
  `type` field. There is no code path where an absent `type` reaches E.2.
- **Disciplines preserved.** The `### requires_human_review is a post-hoc flag` section has zero
  diff hunks against it. The Rule-4 edit adds the co-authoring/human step as an *in-pipeline*
  stopper and explicitly states it "does not license pausing between tasks or before dispatching
  the next task" — the never-pause-between-tasks discipline and the post-hoc-review discipline both
  survive intact.
- **Clean cross-source parity with reciprocal canonical pins.** `co-authoring` is byte-identical
  (hyphenated, no underscore variant) across all five surfaces, and both cg-1-1 files carry
  reciprocal "any drift is a finding" pins.
- **Deterministic/dynamic separation is legible in prose and diagrams.** E.1 is labelled
  "deterministic autonomous dispatch," E.2 "dynamic main-thread execution"; the flowchart renders a
  `LAUNCH_AGENT` node vs a `MAIN_THREAD_EXEC` node, and the sequence diagram adds a `Human`
  participant with no subagent for the main-thread path.
- **Honest deviation handling.** Both deviations are logged with rationale rather than silently
  absorbed; the `type: human` folding is justified as additive-with-zero-behaviour-change and the
  Mermaid fix as a mandated baseline-failure repair.
- **The reality-test was correctly NOT faked.** Per `conversational-skill-validation-discipline`,
  cg-1-2's subagent evaluator declined to simulate the behavioural test and handed a concrete,
  executable procedure forward — which this main-thread review consumes in Appendix A.

---

## Section 1: Code Findings

No Critical or High findings. One Medium (the phase-closure AVL update) and three Low
documentation-precision items.

### Critical (C)

None.

### High (H)

None.

### Medium (M)

**M1 — spec.md Assumption Validation Log row A1 is still `Pending`; advance it to `Confirmed`.**
`spec.md` line 45 carries A1 ("The opt-in co-authoring/pause flag is inert by default") at
`Pending`. Appendix A of this review executes the A1 inert-default reality-test and returns
**MET**. An unchanged `Pending` row for a now-validated assumption is a finding (the spec is the
contract; future readers need to see which assumptions held). The fix is a small `spec.md` edit,
not a code change: set A1's Status to `Confirmed`, populate the Validation Method (the two-leg
control-flow reality-test — no-pause standard pipeline + flagged pause-and-loop) and Outcome
columns, and cite this review. This edit is coupled to the open coordination-note closure
(see Coordination-Note Disposition below). Route to review-fix. Severity Medium per the template's
AVL-closure rule.

### Low (L)

**L1 — work-next's `#### E` branch does not route `type: orchestrator`.** The schema now formally
documents three non-absent `type` values (`human`, `orchestrator`, `co-authoring`; schema line 50
defines `orchestrator` as "the orchestrator itself performs the step deterministically, e.g.
audit-pipeline.yaml's baseline step"). But work-next's E lead paragraph routes only two cases:
`absent → E.1`, `human`/`co-authoring → E.2`. A step carrying `type: orchestrator` is unrouted —
work-next has no defined behaviour for it. This is **inert today** (no work-next-consumed
task-folder `index.yaml` sets `type: orchestrator`; the value lives only in `audit-pipeline.yaml`,
which the audit route consumes, not work-next), so it does not break the A1 invariant. But it is a
forward-completeness gap: work-next reads a schema that admits a value its dispatch logic ignores.
Add a one-clause disposition to `#### E` (e.g. "`type: orchestrator` is an audit-route value and is
not consumed by work-next-composed pipelines" — or explicit handling). Route to review-fix.

**L2 — opening role statement (work-next/SKILL.md line 8) still reads as if every step is
dispatched as a subagent.** "You read task pipeline definitions and dispatch each step as a generic
subagent via the Task tool" is now imprecise for `type: human`/`type: co-authoring` steps, which run
main-thread with no subagent. cg-1-2's evaluator raised this as Low and the generator logged the
decision to leave it for a future pass; it remains unfixed in the deliverable. Not load-bearing (no
discipline or gate reads that sentence), but a one-clause fix (e.g. "…dispatch most steps as a
generic subagent — a flagged step runs main-thread instead, see `#### E`") removes the imprecision.
Route to review-fix.

**L3 — "What You Do NOT Do" absolute (line 334) is in mild tension with E.2 co-authoring's
orchestrator-acts step, and the cold-read pre-flight did not cover this section.** Line 334 states
"You do not write or modify source code directly," while E.2 co-authoring step 3 ("Act") says "the
orchestrator (or a delegate it spawns per the human's instruction for that turn) carries out the
human's chosen action." For a co-authoring content step the orchestrator may act main-thread. The
tension is mild — co-authoring targets *content* (prose in `./content`), not "source code," and E.2
offers the spawn-a-delegate path — so this is not a hard contradiction. But cg-1-2's cold-read grep
pattern (`only.*Task tool|the only stoppers|reaching an in-pipeline|dispatch each step as a generic
subagent`) did not include the "What You Do NOT Do" section, so the potential stale-absolute there
was never checked. Add a clarifying clause distinguishing autonomous-dispatch source-code work
(delegated) from main-thread co-authoring content acts. Route to review-fix. (Overlaps L2 in shape:
both are untouched absolutes now slightly imprecise for main-thread steps.)

### Process Observations

#### Common Friction Points

- **Mermaid baseline-failure diagnosis (cg-1-2).** The generator's only real friction was
  discovering that the `task-execution-pipeline.md` parse failure was pre-existing: it had to
  `git show HEAD:<path>` and re-run the parse against the pre-edit version to confirm the
  lexer-breaker predated its edit before fixing it in scope. The generator itself suggested adding
  an explicit "on parse failure, check against pre-edit HEAD first" instruction to the
  praxis-route-update template (see Section 3). Single occurrence, but a clean, actionable signal.
- **`awk` fence-extraction for standalone parse checks (cg-1-2).** mermaid-cli needs a bare `.mmd`
  file; the generator used an `awk` one-liner to extract the fenced block. Minor, recurring on any
  diagram-touching task.

#### Effective Patterns

- **Single-pass five-file parity grep.** `rg -F 'co-authoring'` across all five surfaces in one
  call produced the full parity table without a second pass; a follow-up underscore/rename grep
  cleanly distinguished the unrelated `co-author` step-id from a genuine flag-spelling drift. This
  is the cross-source-schema-parity discipline working exactly as designed.
- **Predecessor-output runtime-read with zero-drift confirmation.** cg-1-2 read cg-1-1's
  `generator-result-1.md` plus the live schema and YAML, confirmed zero drift, and cited the read
  explicitly — the `handoff-runtime-read` discipline prevented any staleness between cg-1-1's claims
  and its shipped files.
- **Verbatim E.1 preservation.** Copying the prior E content byte-for-byte into E.1 (rather than
  paraphrasing) is the single most important move for the inert-by-default guarantee, and it made
  the evaluator's "pure heading-insertion" diff check trivially verifiable.

#### Prompt Improvement Recommendations

- **Add a cold-read grep target for main-thread-execution edits.** cg-1-2's cold-read pre-flight
  grepped for "dispatch/subagent/only-stopper" absolutes but missed the "What You Do NOT Do" section
  (L3) and left the line-8 role statement (L2) imprecise. When a praxis-route-update task introduces
  a *main-thread* execution mode into a route that previously only dispatched subagents, the
  cold-read grep should additionally sweep for "do not write|do not run|dispatch…subagent|generic
  subagent" across the whole SKILL.md, not just the touched sections — supported by L2 + L3 both
  being untouched-absolute imprecisions. Target: `templates/generator/praxis-route-update.md`
  Cold-Read Pre-Flight section.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

Both tasks were prescribed `[cross-source-schema-parity, deterministic-dispatch-vs-dynamic-execution]`
(per `tasks/index.yaml`). Both progress sessions self-report applying them, and the code evidence
confirms application in both cases — with one framing mismatch worth recording.

- **cross-source-schema-parity (weight 5, prescribed both tasks).** Genuinely applied and
  effective. cg-1-1 established the two-surface parity with reciprocal canonical pins; cg-1-2
  extended it to five surfaces via the single-pass grep + parity table, and the evaluator re-ran the
  grep independently. The code confirms the self-report: `co-authoring` is byte-identical everywhere
  (Appendix B). This is the lesson's **first application to a praxis-orchestration flag spanning
  prose (SKILL.md) + template YAML + reference schema + two Mermaid diagrams** — a surface set quite
  different from the lesson's TS/PHP-runner-heavy summary, and it maps cleanly onto the
  producer-consumer sub-shape the lesson already codifies (cg-1-1 produces the schema; cg-1-2
  consumes it; cg-1-2's handoff quotes cg-1-1's canonical source; the evaluator ran the
  underscored-variant anti-finding). Effective, no contradiction.

- **deterministic-dispatch-vs-dynamic-execution (weight 3, prescribed both tasks).** Applied, and
  the *outcome* is good (E.1 "deterministic autonomous dispatch" vs E.2 "dynamic main-thread
  execution," rendered as visually distinct diagram paths). But there is a **framing mismatch**
  between the lesson's canonical one-liner and how it was applied. The lesson summary reads:
  "Slash-command dispatch is deterministic; route execution is dynamic. Use the slash-command
  surface for dispatch and reserve route-file logic for dynamic execution." That is specifically the
  *slash-command-vs-route-file* axis. Phase 1 applied it on a different axis — *autonomous subagent
  dispatch vs main-thread orchestrator execution* — an analogical stretch of the "deterministic
  dispatch / dynamic execution" phrase rather than the literal lesson. The application is defensible
  and the result is clean, but a reader consulting the lesson's summary would not obviously derive
  the E.1/E.2 separation from it.

### Suggested Actions

- **Broaden `deterministic-dispatch-vs-dynamic-execution`'s summary (no weight change).** The
  one-liner is narrower than its now-demonstrated reach. Recommend a summary rewrite that generalises
  the principle to "keep the deterministic *dispatch* decision separate from the dynamic *execution*
  it triggers — whether that boundary is slash-command→route-file or autonomous-subagent→main-thread
  execution — and render the two as distinct surfaces/paths." Evidence: cg-1-1 and cg-1-2 both
  applied it on the subagent-vs-main-thread axis, which the current summary does not name. Keep
  weight at 3 (applied successfully but on a stretched reading, not a proven high-frequency pattern).

- **No new lessons recommended.** The phase's patterns (verbatim-preservation for inert-default,
  predecessor runtime-read, single-pass parity grep) are already covered by
  `cross-source-schema-parity` and `handoff-runtime-read`. The "baseline-failure diagnosis via
  `git show HEAD`" friction is a template-prompt improvement (Section 3), not a lesson.

- **No weight change to `cross-source-schema-parity`** (already weight 5, the ceiling for this
  corpus). Its praxis-orchestration-flag application this phase is a natural extension of the
  existing producer-consumer sub-shape; optionally the lesson's detail file could cite this phase as
  the first prose+YAML+diagram (non-code) demonstration, but the index summary already generalises
  to "ANY cross-language code path… schema definitions" and does not need a rewrite.

- **No deprecations or merges.** Both prescribed lessons remain live and were prescribed+applied
  this phase.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**cg-1-1** (advisory `generator/praxis-route-update.md`, evaluator `prompt-markdown-only.md`,
documentation `deviation.md`):
- **Prompt effectiveness:** High. The generator produced exactly what the task-creation reasoning
  intended — a surgical schema insert + a new base-pipeline YAML, with the open flag-name decision
  resolved as `type`/`co-authoring`. The delegated-naming decision landed coherently.
- **Prompt issues:** The advisory template (`praxis-route-update.md`) is written for authoring/
  extending a route SKILL.md, but neither deliverable is a SKILL.md. The task author compensated by
  *combining* praxis-route-update.md (Sections-To/NOT-To-TOUCH, parity, cold-read) with
  skill-implementation.md (new-file YAML-dialect authoring) and stripping the SKILL.md-specific
  sections. This worked, but it is a template-fit gap (see Pattern Observations).
- **Template catalogue usage:** The combine-and-strip approach was the right call for a
  schema-doc + template-YAML task; the manifest documents it explicitly.
- **Validations accuracy:** `validations: []` was correct (no runtime surface). The evaluator's
  Phase X (cross-source parity) was the load-bearing check and caught the right things. Phase P also
  surfaced a genuinely useful non-blocking observation (the review-pipeline-vs-audit-pipeline
  dialect-shape ambiguity), flagged forward to cg-1-2.

**cg-1-2** (advisory `generator/praxis-route-update.md`, evaluator `prompt-markdown-only.md`,
documentation `deviation.md`):
- **Prompt effectiveness:** High. praxis-route-update.md was a clean fit (route SKILL.md edit + two
  Mermaid diagrams). The prompt correctly deferred the flag name to a runtime predecessor-read
  rather than hard-coding it (cg-1-2 was authored before cg-1-1 ran).
- **Prompt issues:** The A1 reality-test carve-out (subagent evaluator verifies structurally;
  behavioural proof deferred to the main-thread cg-1-review gate) is a well-designed answer to
  `conversational-skill-validation-discipline`. No friction traceable to prompt ambiguity except the
  cold-read scope gap surfaced as L2/L3.
- **Template catalogue usage:** The two-static-context-file scaffolding was correctly reduced to one
  (`sections-to-touch.md`) because the load-bearing anchor (the flag name) was runtime-read, not
  authoring-time-knowable. Sound adaptation.
- **Validations accuracy:** Correct. The evaluator ran the Mermaid parse self-check, the five-file
  parity grep, and the inert-by-default structural gate; it correctly did NOT run the behavioural
  reality-test and verified the hand-forward procedure was concrete.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| cg-1-1 | `templates/base/standard-pipeline.yaml` | 4 (generator combines praxis-route-update.md + skill-implementation.md; evaluator prompt-markdown-only.md w/ Phase X parity grep, Phase Po skipped; documentation deviation.md; empty context + runtime-read list) | Generator advisory template did not fit (deliverables are a schema doc + template YAML, not a SKILL.md) — combined + stripped |
| cg-1-2 | `templates/base/standard-pipeline.yaml` | 5 (praxis-route-update.md clean fit; two-static-context reduced to one; evaluator prompt-markdown-only.md; A1 reality-test carve-out; documentation deviation.md) | None structural; A1 behavioural check deliberately carved out of subagent scope |

### Pattern Observations

- **Customisation candidates:** `generator/praxis-route-update.md` was the advisory template for
  **both** tasks (2/2) and needed a combine-and-strip customisation in **1/2** (cg-1-1, where neither
  deliverable was a route SKILL.md). This is the recurring shape: praxis-infrastructure tasks that
  author/edit a *reference schema doc* or a *base-pipeline template* (not a SKILL.md) currently have
  to borrow praxis-route-update.md's surgical-diff + parity discipline while discarding its
  SKILL.md-specific sections (frontmatter/trigger-phrase, Mermaid cut-list). A dedicated variant
  would remove the per-task combine-and-strip.
- **Context removal candidates:** None. Both tasks ran with empty static-context + runtime-read
  lists by design; no unused context files.
- **Optional step candidates:** None. Both pipelines were generator→evaluator→documentation with no
  skipped steps.
- **Handoff format candidates:** None. The generator handoffs were parsed cleanly downstream (cg-1-2
  read cg-1-1's handoff with zero drift; this review read all handoffs without ambiguity).

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template:** new `templates/generator/praxis-reference-or-template-authoring.md` (or a labelled
  variant/section within `praxis-route-update.md`).
- **Change:** Factor the SKILL.md-agnostic core of praxis-route-update.md (Sections-To/NOT-To-TOUCH
  surgical-diff, Cross-Source Schema Parity, Cold-Read Pre-Flight) into a variant targeted at
  authoring/editing a praxis *reference schema doc* or *base-pipeline template YAML*, pulling the
  `type:`/`decisions:` YAML-dialect authoring conventions from skill-implementation.md, and omitting
  the SKILL.md frontmatter/trigger-phrase and Mermaid cut-list sections.
- **Evidence:** cg-1-1 had to combine praxis-route-update.md + skill-implementation.md and strip two
  SKILL.md-specific sections because its deliverables (task-folder-schema.md edit +
  co-authoring-pipeline.yaml) are not a SKILL.md; the manifest documents this as an explicit
  customisation.
- **Rationale:** Removes a repeated combine-and-strip step for a recurring praxis-infrastructure task
  shape and makes the selection unambiguous (SKILL.md → praxis-route-update.md; schema doc / base
  template → the new variant).

**Recommendation 2** (priority: low)
- **Template:** `templates/generator/praxis-route-update.md` (Cold-Read Pre-Flight section).
- **Change:** When the task introduces a *main-thread execution* mode into a route that previously
  only dispatched subagents, extend the cold-read grep to sweep the whole SKILL.md for
  dispatch/write absolutes (`do not write|do not run|dispatch.*subagent|generic subagent`), not just
  the touched sections.
- **Evidence:** cg-1-2's cold-read grep covered the Rule-4 "only stoppers" absolute but missed the
  "What You Do NOT Do" section (L3) and left the line-8 role statement (L2) imprecise — both are
  untouched-absolute imprecisions the pre-flight was designed to catch.
- **Rationale:** Prevents role-statement/what-you-do-not-do absolutes from silently going stale when
  a new main-thread branch contradicts their universality.

**Recommendation 3** (priority: low)
- **Template:** `templates/generator/praxis-route-update.md` (Mermaid diagram discipline section).
- **Change:** Add an explicit instruction: on a Mermaid parse-check failure, first re-run the parse
  against the pre-edit HEAD version (`git show HEAD:<path>`) to determine whether the break is
  pre-existing before fixing it in scope.
- **Evidence:** cg-1-2's generator independently derived this baseline-diagnosis step and flagged it
  as a process-reflection suggestion; it cost one round of reasoning.
- **Rationale:** Saves the baseline-vs-introduced diagnosis reasoning on every diagram-touching task
  and pairs naturally with the `test-failures-never-out-of-scope` fix-in-scope discipline.

---

## Phase 1-Specific Analyses

### Appendix A — A1 Inert-Default Reality-Test (main-thread behavioural gate)

This is the behavioural proof cg-1-2's subagent evaluator structurally could not run (per
`conversational-skill-validation-discipline`). cg-1-2's generator handoff handed forward a concrete
procedure; this review executes it main-thread as an analysis of the authored control flow against
the two cases. No transcript is fabricated — the two legs are walked against the edited work-next
prose.

**Leg 1 — No-pause case (existing standard/flat-dialect pipeline).** Take an unflagged pipeline —
e.g. cg-1-1's own `index.yaml` (steps `generator`/`evaluator`/`documentation`, no `type` field on
any step) or `standard-pipeline.yaml`. Walking work-next's per-step processing:
- A (static context), B (dynamic context), C (refactor pre-registration — skipped, not a refactor),
  D (resolve model) all run unchanged.
- **E:** the lead paragraph checks `type` first: "This field is optional and absent on every step in
  every pipeline that exists today… When it is absent, follow **E.1** below — nothing changes." Every
  step routes to **E.1 Autonomous dispatch**, whose body is the prior E content verbatim (the diff is
  a heading-insertion above unchanged dispatch prose). A subagent is spawned via the Task tool for
  each step; the orchestrator narrates and moves on.
- **Continuation Logic:** Rule 4 ("proceed, not pause") is unmodified in substance; the only stopper
  reachable here is a genuine phase boundary. No main-thread pause occurs anywhere.
- **Verdict:** behaviour is identical to pre-cg-1-2 work-next. The flat `pipeline:` reader is
  untouched; the two flat-dialect templates set no `type` and were not edited. **Leg 1 MET.**

**Leg 2 — Pause-and-loop case (co-authoring-pipeline.yaml-shaped task).** Take a task whose pipeline
is `generator` (autonomous) → `co-author` (`type: co-authoring`, with `decisions:` `satisfied`→
`documentation` / `continue`→`co-author`) → `documentation` (autonomous). Walking work-next:
- `generator`: `type` absent → E.1, subagent dispatched (unchanged).
- `co-author`: **D** is bypassed (the model-resolution note: a `human`/`co-authoring` step has no
  model to resolve). **E** lead paragraph reads `type: co-authoring` → routes to **E.2**. E.2
  co-authoring branch: **Present** (orchestrator reads the step's own prompt, presents the artefact
  + optional read-only critique main-thread) → **Wait** (waits for the human's typed turn) → **Act**
  (orchestrator or a spawned delegate carries out the chosen action) → **Repeat** on
  `decisions.continue` (re-enters the same step id, at least one additional turn) → **Resume** on
  `decisions.satisfied` (falls through to `documentation`). The Control-Flow "Main-thread pause-loop"
  subsection confirms this loop does not increment the three-failures counter and is not an
  out-of-order jump.
- `documentation`: `type` absent → E.1, normal Task Completion (commit, display, continuation).
- **Continuation Logic / Rule 4:** the co-authoring step is named as an in-pipeline main-thread
  stopper reached mid-pipeline, explicitly *not* a pre-dispatch confirmation — the never-pause-
  between-tasks discipline is preserved.
- **Verdict:** a flagged step pauses main-thread, loops on the human's decisions, and resumes the
  normal march on satisfaction, exactly as the acceptance criterion describes. **Leg 2 MET.**

**A1 acceptance verdict: MET.** The inert-default invariant holds by construction for the unflagged
case and the flagged case behaves as specified. Because the reality-test passes and `spec.md`'s A1
row is still `Pending`, this is raised as **M1** in Section 1 (advance A1 to `Confirmed`). The
`type: orchestrator` routing gap (L1) is noted but does not affect the A1 verdict — it is inert
(no work-next consumer sets it) and does not touch the absent-vs-present branch that A1 rests on.

*Note on live end-to-end exercise:* this appendix records the authored-control-flow analysis. If the
downstream human-decision gate elects to drive a live `/praxis work-next` throwaway co-authoring task
end-to-end, its outcome should be appended here; the control-flow analysis already substantiates MET.

### Appendix B — Cross-Source Flag Parity Audit

Greps re-run independently for this review (not trusting the task evaluators' recorded passes):

```
rg -F -c 'co-authoring' <5 surfaces>
  .frameworks/praxis/references/task-folder-schema.md          → 1
  .context/praxis/templates/base/co-authoring-pipeline.yaml    → 7
  .frameworks/praxis/routes/work-next/SKILL.md                 → 8
  .frameworks/praxis/diagrams/orchestrator-control-flow.md     → 3
  .frameworks/praxis/diagrams/task-execution-pipeline.md       → 3
rg -F -l 'co_authoring' / 'coauthoring' .frameworks .context   → 0 in deliverables
  (2 hits exist only in cg-1-2's evaluator handoff + process reflection, where they appear
   inside the anti-drift grep PATTERN `co_authoring|coauthoring|co-author\b`, not as usage)
```

| File | Flag name present? | Spelling match? | Semantics consistent? | Verdict |
|------|--------------------|-----------------|-----------------------|---------|
| `task-folder-schema.md` | Yes (`##### type` sub-block; `co-authoring` value) | Yes (`co-authoring`, hyphenated) | Yes — canonical definition: main-thread, human-present, per-turn loop, exits on satisfaction | PASS |
| `co-authoring-pipeline.yaml` | Yes (`type: co-authoring` on `co-author` step + header) | Yes | Yes — `decisions:` map (`satisfied`→documentation, `continue`→co-author) realises the loop | PASS |
| `work-next/SKILL.md` | Yes (E.2 heading + prose, Control-Flow subsection, Rule-4 sentence) | Yes | Yes — present→wait→act→repeat-on-continue→resume-on-satisfied | PASS |
| `orchestrator-control-flow.md` | Yes (`CHECK_TYPE` node, `LOOP_DECISION` edge, changelog) | Yes | Yes — main-thread branch hangs off pre-`LAUNCH_AGENT`, rejoins at `VERIFY_HANDOFF` | PASS |
| `task-execution-pipeline.md` | Yes (`alt` block, Note, changelog) | Yes | Yes — main-thread `alt` path, loops on `decisions.continue`, no subagent participant | PASS |

**Canonical-source pin:** present and correct. `task-folder-schema.md` (`co-authoring` value
paragraph): "This value is canonically defined here; `.context/praxis/templates/base/
co-authoring-pipeline.yaml` is its realisation in the richer dialect — any drift between the two is a
finding." Reciprocated by co-authoring-pipeline.yaml's header ("`type: co-authoring` is defined
canonically in `.frameworks/praxis/references/task-folder-schema.md`… Any drift… is a finding").

**Appendix B verdict: PASS.** Byte-identical spelling, consistent documented semantics across all
five surfaces, canonical pin present and reciprocal. No drift finding; no missing-pin finding.

### Coordination-Note Disposition

One open coordination note in scope:
`COORDINATION-NOTE (open): [cg-1-2] Assumption A1 reality-test execution` (session-002.md line 83).
It names the A1 main-thread reality-test as the cg-1-review obligation and asks for the verdict to be
recorded against A1 in `spec.md`. **Disposition: route as a finding (template option b).** This review
executed the reality-test (Appendix A: MET), but the mechanical closure — the `spec.md` A1 AVL row
update to `Confirmed` plus flipping this note's token to `(closed: cg-1-review)` — is a spec.md/session
edit carried by **M1** and routed to review-fix. The review-fix that lands the A1 update flips the
note token. The note is therefore neither silently carried nor prematurely self-edited by the
reviewer; it is dispositioned to M1.

---

## Recommendation: REQUEST_CHANGES

The Phase 1 enablement work is sound: the inert-by-default invariant holds by construction (A1
reality-test **MET**), cross-source flag parity is byte-clean across all five surfaces (Appendix B
**PASS**), the deterministic/dynamic separation is legible in prose and diagrams, and no Critical or
High findings surfaced. On code quality alone this is APPROVE-grade.

The verdict is **REQUEST_CHANGES** because the phase cannot close on its own acceptance criterion
until the required bookkeeping lands, and there are three Low precision touch-ups best fixed in the
same pass. Scope the review-fix to:

1. **M1** — advance `spec.md`'s A1 AVL row from `Pending` to `Confirmed` (Validation Method = the
   two-leg control-flow reality-test in Appendix A; Outcome = inert-default holds by construction),
   and flip the `COORDINATION-NOTE (open)` token in session-002.md to `(closed: cg-1-review)`.
2. **L1** — add a one-clause disposition for `type: orchestrator` in work-next's `#### E` (it is an
   audit-route value not consumed by work-next-composed pipelines).
3. **L2** — soften the line-8 role statement so it does not claim every step is subagent-dispatched.
4. **L3** — add a clarifying clause to "What You Do NOT Do" distinguishing delegated source-code work
   from main-thread co-authoring content acts.

All four are small markdown edits; none touch the (sound) execution logic. Once they land, the phase
is complete.

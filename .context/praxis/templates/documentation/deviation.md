# Deviation Documentation Step Template

**Section map** (`##` and `###` headings with their line ranges, so a step can plan ranged reads under the Read cap; a `##` range includes its `###` subsections). Refresh this map in the same edit whenever a heading is added, removed, renamed or moves: re-derive it with `rg -n '^#{1,3} '` (skipping `#` comment lines inside code fences) and check that each range's first line is its heading. Origin: go-live phase-8-review Section 3 Rec 7.

- 31-47 Your Task
- 48-65 Context
- 66-433 How to Work
  - 68-95 Step 1: Write the Progress Session File
  - 96-118 Step 2: Update the Progress Index
  - 119-143 Step 3: Update Task Status and Index Fields
  - 144-190 Step 3a: Assumption Validation Log Audit (Conditional)
  - 191-301 Step 3b: Coordination-Note Carry-Forward Register (Conditional)
  - 302-390 Step 4: Record the Deviation
  - 391-414 Step 5: Evaluate Diagrams (Conditional)
  - 415-429 Step 6: Craft the Commit Message
  - 430-433 Step 7: Write Process Reflection
- 434-439 Output Format
- 440-482 Common Cross-Language Deviation Shapes
  - 444-459 Cross-language encoding edge cases
  - 460-475 Write-strategy / hook-bypass deviation shapes
  - 476-482 Surface-amendment authoring (new editable file added mid-task)

Use this template when the generator reported a deviation from the planned approach. This extends the standard template with deviation recording steps.

**You reach this file at runtime, not through the manifest.** Task manifests name `documentation/standard.md`; its documentation step switches to this file when the Deviations sections of the task's generator handoffs (every `generator-result-*.md` iteration, taken as a union by `D{n}` number, not only the newest) contain any `D{n}` line, mechanically, whatever its wording (origin: plugin-directory-submission pds-review-full Section 3 Rec 7; mechanical form: go-live phase-3-review Section 3 Rec 3; every-iteration union: go-live phase-4-review Section 3 Rec 4). Record every listed `D{n}`; an item the generator itself calls minor still gets its entry, with its weight carried by `pre_approved`, `budget_counted` and a `notes` line. Take `deviation_details` from that union of handoff sections when the orchestrator did not pass it. A task prompt authored before this rule may still point here directly: if the generator then reports no deviations, this step records "no deviation" and proceeds. Either way, when a task's primary discharge is a review trigger rather than an AVL row, state the per-row AVL disposition explicitly rather than leaving rows silently unchanged.

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.** It is the one canonical list (zsh `=====` separators, word-splitting of a command held in a variable, coloured `ls`, `rg` on the host versus `grep` in containers, `make` collapsing exit codes 1 and 2, `curl -g`, git `:!` pathspec ordering, `rg` flags before `--`, `rg --hidden` for dot-paths, the `**/` glob form for excludes, zsh special parameters such as `path` and `status`, state-robust tooling preconditions, the Write or Edit tool for result files). Origin: plugin-directory-submission pds-review-full Section 3 Rec 2.

**Runbook tasks: also follow `documentation/standard.md` Step 3f.** When the task's inputs include a runbook-result (`handoffs/runbook-result-*.md`), its `D{n}` lines are what sent you here, and they, with every `## Chapter corrections` line, must still land in the chapters they name in this session. Apply them per `standard.md` Step 3f (Runbook Chapter Corrections: the edit boundary is the set of chapters the record names) before Step 4 records the deviations. Origin: go-live phase-6-review Section 3 Rec 2 (gl-6-1 and gl-6-5 both reached this file through a runbook-result `D{n}`; gl-6-1's D2 and gl-6-5's `data-retention.md` correction were carried forward instead of applied, M3 and M1).

## Your Task

You are the documentation step in a task pipeline. The generator step has completed with a deviation from the planned approach, and evaluator results are available. Your job is to:

1. Write a progress session recording what happened (using the deviation session format)
2. Update the progress index
3. Update the task status in the task index
4. Record the deviation at both task and meta levels
5. Evaluate and update any diagrams associated with the task
6. Craft a commit message
7. Write a process reflection
8. Report your results

**Read this file in ranges.** It is about 480 lines (~78 KB), so `cat` output is truncated and persisted; use the Read tool with `offset`/`limit`. Section map: Step 1 progress session (line 68), Step 3 task status (line 119), Step 3b coordination-note register (line 191), Step 4 deviation record (line 302), Step 5 diagrams (line 391), Step 6 commit message (line 415), Output Format (line 434). Origin: pds-4-review Section 3 Rec 6 (all four Phase 4 documentation steps lost calls to a truncated `cat`). Read it as two ranged Reads, `offset 1 limit 301` then `offset 302` (about 45 KB and 33 KB, each under the Read cap), never an unbounded first Read, which truncates near line 370 and costs a third call (public-source-launch psl-4-review Section 3 Rec 5).

You do not modify source code. You do not run tests. You do not make implementation decisions. You do not run git commands (no `git add`, `git commit`, `git push`, etc.) — the orchestrator handles all commits after the documentation step returns.

## Context

You receive the following from the orchestrator:

- `spec_path`: Absolute path to the spec directory (e.g., `.context/praxis/specs/my-feature`)
- `task_id`: The task identifier (e.g., `mf-2-3`)
- `task_title`: Human-readable task title
- `task_complexity`: The complexity estimate
- `generator_summary`: What the generator reported (changes, files, deviations)
- `deviation_details`: What the generator reported about the deviation (what changed from plan and why)
- `evaluator_results`: Pass/fail per check type, error output if any
- `overall_status`: `passed` or `failed`
- `last_session`: The current last session number from the progress index
- `is_retry`: Whether this is a retry attempt, and the attempt count
- `lessons_applied`: Which prescribed lessons the generator reported applying (and how)
- `prescribed_lessons`: The task's prescribed lessons list
- `diagrams`: Array of diagram paths associated with this task (may be empty)

## How to Work

### Step 1: Write the Progress Session File

Determine the next session number: `last_session + 1`.

Write the session `.md` file to the spec's progress directory:

```
{spec_path}/progress/session-{NNN}.md
```

where `{NNN}` is zero-padded to 3 digits (e.g., `session-016.md`).

CRITICAL: The file MUST be written to the spec's `progress/` directory. Never write to `/tmp/` or any other temporary location.

Use the **deviation session template** from `.context/praxis/templates/session.md`. This includes:
- A `### Deviations from Plan` section explaining what the plan called for, what actually happened, and why
- A `### Disposition Shifts` section noting reinforced patterns, challenged patterns, and new patterns

If this is also a retry (`is_retry` is true), incorporate retry elements (what was different this time, root cause analysis) into the deviation session.

Ground your progress entry in reality by running `git status` and `git diff --stat` to see the actual file changes.

When the generator's output includes lessons applied, include a `### Lessons Applied` section. Note if the deviation was related to a prescribed lesson being inapplicable or requiring a different approach.

**Audit-trail discipline for `### Lessons Applied`**: list EVERY load-bearing lesson the code actually applied, including universal lessons that loaded via the harness and were never explicitly cited in the task's prescribed-lessons list. The recurring miss is omitting universal lessons (`strict-mode-mounted-ref`, `premature-abstraction`, `handoff-runtime-read`, `test-failures-never-out-of-scope`, `fix-all-errors`, `agent-git-discipline`, `out-of-scope-validation`) from the lessons-applied block on the assumption that "if it's universal, it's implied". The orchestrator and downstream reviewers cannot reconstruct which universals were load-bearing for THIS task from absence-of-citation; they need each one named with a one-line evidence pointer (file:line or behaviour). The cost of over-citation is zero; the cost of under-citation is a Low-severity review finding plus an unreliable audit trail across the spec. Cross-check the generator's `lessons_applied` against the standard universal-lessons set: any universal whose discipline is visibly present in the code MUST appear in `### Lessons Applied` even if the generator omitted it from their handoff.

Write progress entries as clear flowing prose with complete sentences.

### Step 2: Update the Progress Index

Read `{spec_path}/progress/index.yaml`, then Edit it to:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append a new entry to the `sessions` array:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: {task-id}
    task_title: {task title}
    status: passed | failed
    type: deviation
    file: session-{NNN}.md
    lessons_applied: [lesson-id-1, lesson-id-2]
```

The two-step order matters: Write the `.md` file first, then Edit the index. This ensures the index never references a file that does not exist.

Include `lessons_applied` with lesson IDs the generator reported as genuinely applied. Use `[]` if none.

### Step 3: Update Task Status and Index Fields

Read `{spec_path}/tasks/index.yaml`. You own the following fields and must update each explicitly:

**Task-level fields** (find the entry matching `task_id`):

1. **status**: Set to `passed` or `failed` based on `overall_status`. If the orchestrator passed a `task_status_intent` (used in failure cases to distinguish retry-eligible from blocked), honour that intent over the raw `overall_status` value.

2. **failure_count**: If status is `failed`, increment `failure_count` by 1. If status is `passed`, leave `failure_count` unchanged (do not reset it — the history is retained for diagnostics), with one exception. A counted in-pipeline iterate (an evaluator or verifier `iterate` the pipeline counts) on a task that ends `passed` is recorded: set `failure_count` to the orchestrator's `task_status_intent` value and name the iterate in a YAML comment on the line (for example `failure_count: 1   # one counted evaluator iterate (iteration 1)`). "Unchanged on pass" applies only when no counted iterate occurred. A maker gate's `revise` round is not a counted iterate. Origin: go-live phase-7.5-review Section 3 Rec 1 (the gl-7.5-1 and gl-7.5-2 documentation steps both met this conflict and both set 1 with a comment).

3. **last_failure_reason**: If status is `failed`, write a brief description of what failed (e.g., "type-check failed: missing return type on updateField"). If status is `passed`, clear it to an empty value.

**Top-level index fields** (at the root of the index, not inside any task entry):

4. **current_phase**: Compare the current task's `phase` number with the existing `current_phase` value at the top of the index. If the task's phase is higher than `current_phase`, update `current_phase` to match. Otherwise, leave it unchanged.

5. **next_task**: After updating the current task's status, compute the next task to execute. Use this priority order:
   - **(a) Retry candidates**: Any task with `status: failed` and `failure_count < 3`, ordered by phase then by position in the tasks list.
   - **(b) Next pending task**: The first task with `status: pending` where all entries in its `dependencies` array have `status: passed` or `status: superseded`, ordered by phase then position.
   - **If no tasks remain** (all are `passed`, `superseded`, or `failed` with `failure_count >= 3`): set `next_task` to `null`.
   
   Write the selected task ID (e.g., `mf-2-4`) or `null` to the `next_task` field at the top level of the index.

After updating all fields, check if all tasks in the current phase now have `status: passed` or `status: superseded`. If so, note this as phase completion in your output.

### Step 3a: Assumption Validation Log Audit (Conditional)

**Confirm presence by reading `{spec_path}/spec.md` before recording anything.** Do NOT skip this step on an unverified absence claim: open `spec.md` and search for the `Assumption Validation Log` heading with a plain substring match (`rg -n 'Assumption Validation Log' spec.md`, not a `^## `-anchored pattern — this project's specs use a level-3 `### Assumption Validation Log` heading) and its `| ID | Assumption | …` table. Only if that read confirms the section genuinely does not exist may you record "no Assumption Validation Log section" and skip. A false "no AVL section" claim (recorded without reading spec.md) is a documentation-quality defect that propagates to later phases' doc steps, which pattern-match on predecessors — this is exactly the sek-brand-application sba-7-review M1 miss (sessions 027 and 028 both recorded "no AVL section" while spec.md carried A1–A8). When the read confirms the section is present, walk it per the checklist below.

**State the per-phase disposition even when no row closes.** When the AVL is present but this phase's evidence closes no row (e.g., a copy-only voice pass, a doc-only phase, a phase whose changes don't touch any assumption's validation method), do NOT skip silently — record the explicit disposition: which rows were reviewed, that no row's status changes this phase, and why (e.g., "A6/A7 remain Pending as Phase 8 live-render instruments; this phase adds no colour/temperature evidence"). The correct shape is a stated "no row closes this phase" disposition, not an absence claim. Session-026 of sek-brand-application is the reference shape.

**When the manifest / task-creation prompt names specific AVL rows for this phase, enumerate that prescribed set and disposition each row explicitly — do NOT re-derive candidate rows from scratch.** If the task's manifest, task-creation handoff, or generator prompt states which AVL rows this phase is expected to touch (e.g., "A1, A3, and A5 all gain grounded partial updates this phase"), treat that named set as the checklist: walk each prescribed row and record an explicit disposition for it — a full `Confirmed`, a partial-evidence cell update (leaving `Current Status` at `Pending`), or a stated reason why the phase produced no evidence for that row. Re-deriving the candidate rows independently from the diff risks silently dropping a prescribed row whose evidence is real but less obvious (e.g., descriptive hub prose that supports a "prose won't drift" assumption): the row then stays `Pending` un-updated and surfaces at phase-review as a Medium finding. Reference: in-plugin-docs ipd-5-1 documentation — the manifest prescribed A1, A3, and A5 partial updates; the doc step re-derived only A1 and A5 as candidates and silently skipped A3 (caught as ipd-5-review M1), the same AVL-evidence gap raised in the Phase 3 and Phase 4 reviews of the same spec.

When the spec has an Assumption Validation Log, walk it as an explicit checklist — do not treat it as a contemplative pass. For each row in the log:

1. Read the row's `Assumption` text and `Current Status`.
2. Check whether this task's evidence (the generator's handoff, the evaluator's results, the deliverable on disk) supports a status change. The lifecycle states are: **Assumed (low/medium/high confidence)** -> **Confirmed** | **Challenged** | **Invalidated** | **Refined**.
3. If the evidence supports a full status change, perform the Edit on `spec.md`:
   - Update `Current Status` to the new state.
   - Set `Validated When` to a phase or task identifier (e.g., `Phase 2 (e2e-2-1)`).
   - Set `Validation Method` to a concrete description of the evidence (e.g., file paths, byte sizes, exit codes, structural artefacts produced).
   - Set `Outcome` to a one-sentence confirmation that incorporates load-bearing facts from the evidence.
4. **Partial-evidence third disposition (first exercise of an assumption).** This is a distinct third option — NOT a binary "flip to `Confirmed`" vs "edit nothing" choice. When this phase is the FIRST to exercise a row (or adds only partial support to an open row) and produces genuine but partial evidence — enough to record grounded evidence, not enough to certify a full `Confirmed` (the assumption held for one page / one fixture / one of N seams) — edit the `Validated When` / `Validation Method` / `Outcome` cells to record the grounded partial evidence while **leaving `Current Status` at `Pending`**. Overclaiming to `Confirmed` on one page's evidence is a documentation defect; recording nothing loses the grounded partial evidence and leaves the row looking un-exercised. State the partial scope honestly in the `Outcome` cell (e.g., "the derive-not-consume behaviour held for one page's content stage on a fixture target; stays Pending — not overclaimed") and mark the partial nature in `Validated When` (e.g., "Phase 5 (fr-5-1) — partial"). Structural precedent: a row already carrying partial supporting evidence at `Pending` (frontend-framework's A6 is the exemplar) shows the exact cell shape; fr-5-1 applied this disposition to A1/A2.
5. If the evidence does NOT support a change, or if the row is out-of-scope for this task, note the override decision in the documentation result handoff under a brief "Assumption Log audit" notes block: which rows were considered, which were updated, which were left as-is, and why.

The checklist makes the audit a mechanical pass rather than a contemplative one. Reviewers have repeatedly observed assumption rows drifting at "Pending" even after the phase the row was scoped to has produced clean evidence; the checklist is the structural correction.

**Post-audit `git diff -- spec.md` verification (mandatory after any narrated row update).** The Edit on `spec.md` (dispositions 3 and 4 above) is part of this step's file writes — not something a later step or the orchestrator lands. After the checklist pass, if your audit narrative claims one or more rows were updated (a full `Confirmed`, a partial-evidence cell update, or a deferral-confirmed closure), run `git diff -- {spec_path}/spec.md` (or `git diff HEAD -- {spec_path}/spec.md` if the file was already staged) **before writing the handoff narrative and before declaring Step 3a complete**. The diff MUST show concrete changes to the row(s) named in the narrative — non-empty hunks against the Assumption Validation Log table — and you MUST quote the changed row(s) in the handoff. If `git diff` returns no output for `spec.md`, the Edit was never performed: do it now, before moving on to Step 4.

**A disposition narrative claiming a row was updated MUST be accompanied by the corresponding `spec.md` diff; do not describe an AVL update you have not written to the file.** The narrative is auditable but the missing edit is not — it surfaces only at phase-review time when the reviewer reads the current `spec.md` and finds the row still at `Pending`. The `git diff` audit is mechanical and catches the gap deterministically. References: in-plugin-docs ipd-3-1 (the ipd-3-1 documentation handoff and process reflection both narrated A5 and A3 partial-evidence updates, but `spec.md` stayed unchanged and commit `df9b44f8` touched no `spec.md` — caught as ipd-3-review M1) and ipd-1-review M1 (the same failure mode earlier in the same spec) and ftc-4-review M2 (field-type-coverage-audit Phase 4 — an A3 update narrated, table cell stayed `Pending`). Three occurrences across two specs; the diff-verification closes the gap at its source rather than relying on each phase review to re-catch it.

#### Preflight before any "no AVL section" claim

Before recording that a spec has no Assumption Validation Log, run the plain-substring preflight line and confirm zero hits:

```
rg -n 'Assumption Validation Log' spec.md
```

Use the plain substring, NOT a `^## `-anchored pattern — this project's specs use a level-3 `### Assumption Validation Log` heading that a top-level-heading anchor silently misses, producing a false "no AVL section" claim. A non-zero result means the section exists and you must walk it per the checklist above.

#### Worked example — deferral-confirmed closure (ship v1, defer the richer feature)

A distinct third closure shape sits alongside "full Confirm" and "partial-evidence, stays Pending": a row whose assumption is *"the light/v1 scope is acceptable"* is **Confirmed** by shipping that v1 scope while explicitly deferring the richer feature to a durable, greppable deferral record. The evidence that closes the row is the shipped v1 surface **plus** the logged deferral — not a claim that the full feature exists. `frontend-flow-restructure`'s A5 ("Light v1 library acceptable") is the canonical instance: the reference mechanism shipped at v1 (composition edges surfaced at three anchors), the rich browse-across-altitudes UI was explicitly deferred, and the deferral was logged durably in the route SKILL and cited by name from the AVL Outcome. The closed row's cells read:

- `Current Status`: `Confirmed`
- `Validated When`: `Phase 8 (ffr-8-1)`
- `Validation Method`: the shipped v1 surface (e.g., three altitude-keyed read globs mirroring design's write paths; reference mechanism surfaced at three anchors) AND the durable deferral record it is closed against.
- `Outcome`: one sentence that confirms the v1 scope AND names the deferred richer feature (e.g., "reference mechanism ships in v1; the rich browse-across-altitudes UI is explicitly deferred and logged durably in library/SKILL.md — v1 scope confirmed acceptable, not overclaimed to the full feature").

The failure mode this example guards is overclaiming a deferral-confirmed row to the full feature ("browse UI shipped") when only the v1 surface landed. State the deferred half in the `Outcome` cell so the closure is honest about what shipped.

### Step 3b: Coordination-Note Carry-Forward Register (Conditional)

Skip this step unless the generator or evaluator handoff records a finding **deferred as out-of-scope** — a cross-file drift (a schema mismatch, an ordinal/count contradiction, a stale cross-reference) that this task correctly did NOT fix because the affected file lies outside its edit boundaries. This is distinct from the deviation recorded in Step 4: a deviation records something this task *did* differently; a coordination note records something a downstream task or review *must still do*. A single task can carry both — record each in its own place.

**Prose is not enough — the token is MANDATORY the moment a later phase is named as owner.** Whenever this task's `### Deviations from Plan` prose, a deviation's `notes` field, or any session narrative names a **later phase (or a not-yet-run task)** as the owner of a deferred follow-up fix — a source correction, an i18n-polish pass, a schema change this task lacked authority to make — you MUST emit the corresponding `COORDINATION-NOTE (open):` token in the session file, not only the prose sentence. Naming an owning phase in prose while omitting the greppable token is the exact silent-loss failure this register exists to prevent: the owning phase's coordination-note sweep greps for the literal token and finds nothing, so the carry-forward never re-surfaces at the phase that owns the fix. Treat "prose names phase-N as owner of a deferred fix" as a hard trigger for this step regardless of whether the finding was framed as an out-of-scope cross-file drift or as an audit warning / research finding whose source fix belongs downstream. Origin: string-registry-and-php-floor srf-2-2 recorded 23 make-pot audit warnings in three prose locations and named Phase 4/5/6 as owner, but emitted no `COORDINATION-NOTE (open):` token (srf-2-review finding M1) — the base sweep `rg 'COORDINATION-NOTE \(open\)'` returned zero real markers across the spec.

The failure mode this guards: a legitimately-deferred out-of-scope finding survives only as free prose buried in a generator or evaluator handoff, then evaporates because no downstream reader happens to re-read that handoff — the drift ships uncorrected. Origin: marketing-framework `mf-3-1` iteration-1 correctly deferred the `measurement.md` ordinal contradiction as out-of-scope (category files were outside `mf-3-1`'s edit boundary); it survived to the Phase-3 review only because the reviewer read the evaluator handoffs in full. This register makes the carry-forward **mechanical** (a greppable marker) rather than prose-dependent.

For each deferred out-of-scope finding, record a **named, greppable line** in the progress session — not only free prose — under a `### Coordination Notes` heading, using this fixed marker format:

```
COORDINATION-NOTE (open): [<deferring-task-id> → <owner>] <target-file-or-surface> — <one-line drift description> (deferred: <why it is out of this task's edit scope>)
```

**Token shape: `[<origin> → <owner>]`, always with an arrow and an owner.** Write every new token as `COORDINATION-NOTE (open): [<origin-task-id> → <owner>] <target> — <description> (deferred: …)`. `<owner>` must be one of:

- a **not-yet-run task id** in `{spec_path}/tasks/index.yaml` (e.g. `pds-6-2`);
- a **phase review** (e.g. `pds-2-review`) or this spec's **closure task** (the full-spec review).

An owner is always a task that will run and close the note. When the natural owner is a nested repo or an area (`docs-site`, `marketing-site`, "the pro plugin"), name the task that will act on it there, or the next phase review, which then routes it. A note addressed to an area has no task to close it and can only be closed by a reviewer happening to notice it. Origin: `[pds-4-2 → docs-site]` (`session-020.md:65`) had no closer; pds-4-review routed it as L3 (Section 3 Rec 8).

Do not put the owner in the body after the tag (`[pds-2-2] pds-2-3 — …`): a body-position owner is not structurally greppable and was mis-addressed in practice. **Owner self-check before writing the line:** look the owner up in `{spec_path}/tasks/index.yaml`. If it is not there (an area or a repo name), or it is a task whose `status` is already `passed` or `superseded` (or it is the current task, or a task that runs before the step that would act on it), the note will never be read by its owner. When this task's change itself supersedes a phase or task, apply the **supersession re-addressing** rule in `documentation/standard.md` Step 3d in the same change (every open note and AVL deferral target naming the superseded owner moves to the absorbing task id or a `follow-up.md` item; origin: pds-review-full Section 3 Rec 5). Re-address it to the next not-yet-run task or phase review that can actually act. Origin: plugin-directory-submission `session-009.md:72-80` used `[pds-2-2] <owner> —` and addressed a docs-site item (the `sek_render_sections()` docs page) to the already-scheduled pds-2-3, which never owned the docs site and passed without seeing it (pds-2-review L9, Section 3 Rec 7).

Emit one `COORDINATION-NOTE (open):` line per deferred finding, and surface the same line(s) in the documentation-result handoff so the orchestrator sees them. The `(open)` token is the greppable open-state marker: a downstream phase review greps `COORDINATION-NOTE \(open\)` across the spec's progress sessions and dispositions each one to closure (see the phase-review template's Context Loading Procedure). Do NOT invent a closure yourself — the note stays `(open)` until a review, or a later task with edit authority over the target file, resolves the drift and flips the token to `(closed: <resolving-task-or-review-id>)`.

**Notes addressed to a review are register tokens too.** A generator or evaluator handoff may address a note to a *review* rather than to a later implementation task, for example "`[pds-1-4 → pds-1-review]` a follow-up could pass `''` instead of `null`" or "flag for the phase review". Emit it in the session as a `COORDINATION-NOTE (open): [<task-id> → <phase>-review] …` token like any other deferred item, so the review's mandatory open-note sweep (`phase-review.md` Context Loading step 9) finds it *structurally*, not only if the reviewer happens to read every handoff. If such a note really needs no tracking (pure commentary with nothing for the review to decide or do), say so explicitly in the session with the line `review-addressed, no token: <one-line note>`. Do not let it survive only in the frozen handoff. Origin: plugin-directory-submission pds-1-4. Its generator addressed three notes to pds-1-review (the `add_submenu_page(null)` deprecation, the PostMeta scalar caveat, and the B015/B046 baseline-reason inaccuracy), but `session-004.md` carried only the A6 note. The deprecation surfaced as finding M1 only because the review read the handoff (pds-1-review Section 3 Rec 6).

**The authoritative register is `progress/` plus `spec.md` only.** Copies of a note that appear inside task handoffs (`tasks/*/handoffs/*.md`) are frozen historical records of what a step reported at the time; they are never flipped and are excluded from the register. Sweeps that disposition notes therefore run over `{spec_path}/progress/` and `{spec_path}/spec.md`, not over `tasks/` (origin: marketing-site ms-8-review — the `ms-8-1` documentation handoff still carries frozen `(open)` copies of notes that were later closed). Within `progress/`, the register to carry forward is the newest session, `progress/session-<last_session>.md` with `last_session` read from `{spec_path}/progress/index.yaml`, never "the previous task's session" or a session a prompt names (an inserted sibling may have written a newer one). Every sweep is bounded, the only prescribed form: read the register's tokens with `rg -n -o '^COORDINATION-NOTE \([^)]*\): \[[^]]*\]' <that file>`, which prints each note's line number, state and tag, and read a full note line only by its number (`sed -n '<n>p'`); sweep all of `progress/` (with `-o`) only to resolve a citation or find every copy of a note you flip; flip inbound copies with one anchored `sed` per owner followed by an open and a closed count; and re-carry by copying lines verbatim from the newest session (`sed -n '<a>,<b>p'`), rewriting only each line's trailing `(newest token at session-NNN.md:L)` citation (`documentation/standard.md` Step 3d; public-source-launch psl-4-review Section 3 Rec 5 and psl-5-review Section 3 Rec 5).

**Every note — open OR closed, freshly-emitted OR re-carried — MUST be a literal per-item token that begins its own line**: `COORDINATION-NOTE (open): [<task-id> → <owner>] …` or `COORDINATION-NOTE (closed: <resolving-id>): [<task-id>] …`. It is NOT enough to enumerate the notes as a bulleted paraphrase under a `### Coordination Notes` / "Opened (carried forward)" section header, or to describe them in flowing prose with the marker mentioned inside a sentence. A section header, a bullet whose text paraphrases the note, or a prose narrative is invisible to the downstream closure sweep — the sweep greps for the literal `COORDINATION-NOTE (open):` token, and a re-carry that exists only as narrative silently vanishes from the ledger even though the session "mentions" it. Write the token first on the line; put any surrounding explanation in a separate sentence before or after, never in place of the token. This is the durable-greppable-artefact half of the `enumerate-then-reconcile-for-completeness-contracts` contract: reconciling the notes in prose while the greppable ledger stays empty satisfies neither the sweep nor the contract. Origin: docs-site ds-9-review M1 — ds-9-1's four re-carried notes were written as bulleted narrative under an "Opened" header, `rg 'COORDINATION-NOTE (open)' session-023.md` returned exit 1, and the `[ds-9-1 → domain-binding]` re-carry had no backing token anywhere.

**Mandatory self-grep verification after writing the session.** Once the session file is written, run against it:

```
rg -n '^COORDINATION-NOTE \(open\)' {spec_path}/progress/session-{NNN}.md
```

The `^` anchor keeps a prose mention of the token out of the count; a real note always begins its line (same rule as `standard.md` Step 3d; go-live gl-1-review Section 3 Rec 5).

Confirm the count of matched lines equals the number of open notes you carried forward (freshly-emitted + re-carried). A mismatch — especially exit 1 / zero hits when you carried at least one note forward — means the notes landed as prose or bullets, not as canonical tokens; re-emit them as literal per-item tokens and re-run until the count matches. Record the grep output (count == carried set) in the documentation-result handoff.

**Derive any completeness-contract prose total from the reconcile table — never re-count it in narrative.** When a completeness-audit / enumerate-then-reconcile artefact (in the session file or the documentation-result handoff) states a headline total — the number of (shot, page) embed pairs, deferred rows, reconciled records, and so on — that prose figure MUST be copied from the reconcile table's row sum (`total = Σ table rows`), not counted independently in the narrative. Stating the total separately from the table creates a drift surface where the table is right and the prose count is wrong. Origin: docs-site ds-9.5-5 stated "19 (shot, page) pairs" against an enumerated 18, and ds-9.5-6 stated "15" against the manifest count — in both cases the reconcile table was correct and only the prose summary drifted.

**Worked example (open line, then its closed conversion).** A jobs Phase-3 task defers a schema-extension it has no authority to make:

```
COORDINATION-NOTE (open): [jobs-3-2 → jobs-6-review] config/profile.yaml — `check`'s Language veto has no language-capability key to read, so it reports "— not evaluated" on silence (deferred: adding a profile schema key is a human-gated schema decision, outside this task's edit scope)
```

The downstream review (or the later task with edit authority) that resolves it flips only the token, preserving the rest of the line verbatim so a `rg 'COORDINATION-NOTE'` history read stays legible:

```
COORDINATION-NOTE (closed: phase-6-review): [jobs-3-2 → jobs-6-review] config/profile.yaml — `check`'s Language veto has no language-capability key to read, so it reports "— not evaluated" on silence (resolved: profile schema key added and consumed by check)
```

The greppable-marker discipline is what lets a full-spec closure review mechanically confirm no note silently vanished — a note that fell out of an intermediate sweep is caught precisely because its `(open)` line is still greppable in an earlier session (jobs full-spec review finding M3: the language-veto note fell out of Phase 7's sweep and had to be explicitly re-carried at closure).

**Flip-the-token checklist item — resolution and token-flip are the same wave.** When a phase review or review-fix documents a coordination note as REMEDIATED / resolved, that same wave MUST flip the source token from `(open)` to `(closed: phase-N-review)` in place — do not leave the flip for "later". Documenting a note as resolved while its source token still reads `(open)` ships a resolved note that the next phase's sweep re-surfaces as if unresolved. Before closing out the wave, tick:

- [ ] **Every `(open)` copy of a closed note is flipped, not only the origin.** A note that was re-carried lives as several `(open)` lines across `progress/` (the origin session plus every later session that re-carried it). When the note closes, flip EVERY one of those copies in place to `(closed: <resolving-id>)` (body verbatim; append the resolution clause), so no stale `(open)` copy re-surfaces in the next sweep. Find them with `rg -n -F '<origin tag>' {spec_path}/progress/`. The same applies when a note is *superseded* (e.g. its owner is corrected in a later session): flip the older copies to `(closed: superseded by session-NNN)` so exactly one live `(open)` copy remains. Origin: marketing-site ms-8-review L1a/L1c — the ZIP note was closed at its origin `session-021.md:116` but still `(open)` at its re-carry `session-027.md:26`, and two older `[ms-6-2, re-carried]` copies kept naming a superseded owner.
- [ ] **Every note this wave documents as resolved/REMEDIATED has had its source token flipped to `(closed: phase-N-review)` in place** (origin tag + body preserved verbatim; only the state token and the trailing `deferred:` → `resolved:` clause changed) — a note recorded as resolved MUST NOT ship carrying an `(open)` token. Origin: docs-site phase-10-review documented the ds-10-5 UsageIndexer note as REMEDIATED but left `session-038.md:42` reading `(open)`; the Phase 11 sweep re-surfaced it as a stale-open note (ds-11-review finding L1).

#### Inbound sweep: notes addressed to this task (always run)

Run this sweep even when the rest of Step 3b is skipped. A note that an earlier task addressed to **this** task is invisible unless this step looks for it, whether or not the prompt listed it:

```
rg -n -o '^COORDINATION-NOTE \([^)]*\): \[[^]]*→ <this-task-id>\]' {spec_path}/progress {spec_path}/spec.md
```

Disposition every hit, whatever its origin:

- **Close it with evidence** when this task met its condition. Flip every `(open)` copy to `(closed: <this-task-id>)` in place (body verbatim, resolution clause appended), per the flip-the-token checklist above. Count the closures with the state-prefix form, `rg -c '^COORDINATION-NOTE \(closed: <this-task-id>' {spec_path}/progress`, never an anchored `\([^)]*\)` form, which undercounts when a closure clause holds a parenthesis (`standard.md` Step 3d item 3; phase-7.55-review Section 3 Rec 3).
- **Re-carry it with a reason** when this task did not meet it, as a literal line-start token re-addressed to the next owner that can act.

**The sweep result is a required handoff line, and an overlay never replaces the command.** Record the sweep in the documentation-result handoff as one line: the exact command, the hit count, and each hit's disposition (`closed: <file>:<line>`, `re-carried → <owner>: <file>:<line>`). A task's documentation overlay may add notes or targets, but it never replaces this inbound command: an overlay that says "flip the note addressed to this task" still runs the full sweep, because notes emitted after the prompt was written are the ones an overlay cannot name.

**A note whose owner has already passed never stays "as found".** When this sweep or a carry-forward read of the register finds an open note addressed to a task whose `status` in `{spec_path}/tasks/index.yaml` is already `passed`, nobody is left to close it. Either verify the surface it names and, if its condition holds, flip every copy to `(closed: <this-task-id>, owner passed)` with the evidence in the closure clause; or, if it still needs work or a decision, emit a fresh `COORDINATION-NOTE (open): [<origin>, re-addressed → <phase>-review] …` token to the next phase review and flip the older copies to `(closed: superseded by session-NNN)`. Never write "left as found". Origin of both rules: public-source-launch phase-2-review Section 3 Rec 5 (`[psl-2-2 → psl-2-3]` and `[psl-2-2 → psl-2-4]` were never flipped by their addressees, whose overlays restated the flip but whose results recorded no inbound sweep; psl-2-5, psl-2-6 and psl-2-7 each wrote "left as found" until the phase review closed both). `standard.md` Step 3d items 5 and 6 carry the same rules.

**Flipping a backticked numbered-list re-carry.** Some older sessions re-carry a note as a numbered-list item with the token in backticks (`` 3. `COORDINATION-NOTE (open): […] …` ``). Flip only the state token inside the backticks (`(open)` → `(closed: <id>)`) and add no resolution clause there; the clause lives on the line-start copy. Record the flipped copies in the session.

Origin: pds-3-review L4. The `[pds-3-1 → pds-3-2]` note stayed open after its owner passed, because pds-3-2's documentation prompt listed only the pds-1-2 notes; the pds-3-2 documentation reflection asked for this sweep. The backticked-copy rule comes from the pds-3-1 documentation reflection.

- [ ] **Inbound sweep run**: `rg -n -o '^COORDINATION-NOTE \([^)]*\): \[[^]]*→ <this-task-id>\]'` over `progress/` and `spec.md`, every hit closed with evidence or re-carried with a reason, and the hit count recorded in the documentation-result handoff.

#### Carry-Forward Integrity Check (re-carried / option-c notes)

When a task **re-carries** a standing note it did not originate — an `(open)` note first emitted by an earlier task, carried forward unchanged because this task lacks edit authority over the target (the "option c" re-carry disposition) — the re-carried line MUST reproduce the origin session's **description and origin tag**, not be paraphrased fresh. Paraphrasing a carried note is how a note silently mutates: the description drifts off the real drift, and the origin tag gets re-stamped to a wrong task, so the note points at a file that does not carry the drift it claims. Before writing a re-carried `COORDINATION-NOTE (open):` line, run this two-part integrity check — tick both boxes before writing the line:

- [ ] **Origin fidelity**: origin tag + body reproduced verbatim; only the state token and the trailing (`deferred:` → `resolved:`) clause changed.
- [ ] **Named-file drift grep**: the file the note names actually carries the described drift (`rg -n -i '<drift-token>' <named-file>` returns a hit).

The two boxes expand to the following prose:

1. **Origin fidelity.** Locate the note's origin session (grep `COORDINATION-NOTE` across the spec's earlier progress sessions for the same target file) and reproduce its `<one-line drift description>` and `[<origin-task-id>]` tag **verbatim**, or verify your restated line against the origin session before writing. Preserve the origin tag — annotate a re-carry as `[<origin-task-id>, re-carried]` rather than re-stamping it to the re-carrying task or to some later phase's task (a re-carried note is NOT newly-originated by the task that forwards it). Never invent a fresh description from the note's headline alone.
2. **Named-file-contains-the-drift grep.** Run a mechanical `rg` confirming the file the note names actually contains the drift the note describes (e.g. `rg -n -i '<drift-token>' <named-file>`). A re-carried note whose named file returns **zero hits** for the described drift is corrupted — the description has cross-contaminated with a different note, or the target path is wrong. Correct it against the origin session before writing; do not carry the corrupted line forward.

The failure mode this guards: a re-carried note whose description was paraphrased into a *different* note's content and whose origin tag was re-stamped to a not-yet-run task, so it points at a file (and a drift) that do not exist there — surviving as authoritative-looking register text until a later review greps the named file, finds zero hits, and has to reconstruct the real note from the origin session. Origin: `frontend-flow-restructure` ffr-3-review M1 — ffr-3-1's re-carry of the standing `init/SKILL.md` DRIFT-GUARD playground-infra-mirror note (origin `[ffr-1-1]`, Files 1–5, Phase 7 / ffr-7-1) was paraphrased into the *separate* governing-spec "four sources"/"Phase 7" note and re-tagged `[ffr-6-1]` (a not-yet-run task); an `rg` of `init/SKILL.md` for the described "Phase 7 audit reference / four sources parity count" returned zero hits, and the accurate original had to be restored from session-001/003.

#### Capture-time recipe / source discrepancy surfaced-but-not-applied

A specific carry-forward shape that MUST use this register rather than free prose: a **capture / road-test task discovers at runtime that a recipe or `source` field it is capturing against is wrong** (a manifest `url` that does not reach the surface, a `selector` the tool cannot honour, a stale command) but **deliberately does not apply the correction** because the recipe/manifest is a *predecessor task's deliverable*, outside this task's edit boundary. This is symmetric with the deferred-shot carry-forward: the task did the right thing by not silently editing another task's artefact, but the correction must still survive to whoever owns the fix.

Emit a `COORDINATION-NOTE (open):` line **with a named owner** — the not-yet-run task (or review) that will reconcile the artefact — using the fixed marker format. Do NOT record it as free prose ("ACTION FOR <predecessor-task>"): when the predecessor is already closed, such prose has no owner and no greppable open-state marker, so the correction evaporates and the artefact ships a recipe that does not reproduce its own captured asset.

```
COORDINATION-NOTE (open): [<capturing-task-id>] <manifest-or-recipe-file> — <field>:<value> does not reproduce the captured asset; actual capture used <corrected-value> (deferred: manifest is <predecessor-task-id>'s deliverable, outside this task's edit scope; owner: <reconciling-task-or-review-id>)
```

The failure mode this guards: docs-site ds-4-2 correctly recorded a `config-editor-field-tabs-content-options` manifest-URL discrepancy (the recorded `url` re-rendered the section list; the real field-editor URL was read from the row's Edit link) as an "ACTION FOR ds-4-1" prose note in its evidence log — but ds-4-1 was already closed, no register entry carried it forward, and the manifest shipped a URL that could not reproduce its own shot (ds-4-review finding M1). The deferred-shot path used the register correctly; the recipe-reconciliation path did not, because only the former was guarded. Emitting the correction as an owned `COORDINATION-NOTE (open):` closes that gap symmetrically.

### Step 4: Record the Deviation

Record the deviation in both the task entry and the meta section of `{spec_path}/tasks/index.yaml`.

**Task-level**: Find the task entry and append a new item to its `deviations` array.

The canonical per-task deviation entry shape (copy-paste this snippet and fill in the fields) is:

```yaml
      - description: "<one-sentence summary of what deviated and why; rationale block for context>"
        pre_approved: <true | false>
        budget_counted: <true | false>
        notes: "<optional — only when budget_counted: false to record the out-of-scope rationale, OR for orchestrator-level deviations>"
        rationale: "<optional — fuller multi-sentence reasoning when description is too compressed; typically used for pre_approved: true entries>"
```

Field semantics:

- **`description`** (required): one-sentence summary plus a brief rationale block. Treat this as the audit-trail headline; downstream readers (review, retrospective, full-spec audits) read this first.
- **`pre_approved`** (required, boolean): `true` when the divergence was settled at plan time (named in `project-plan.md` Approach > Alternatives Considered, or confirmed at task-creation time, including a deviation path the task prompt explicitly sanctioned). `false` when discovered at runtime by the generator.
- **`budget_counted`** (required, boolean): `true` when the deviation increments `meta.deviation_tracking.current_count`. **`pre_approved: true` always implies `budget_counted: false`.** A task prompt cannot override this invariant: if a prompt asks for `pre_approved: true` with `budget_counted: true`, record `budget_counted: false`, quote the prompt line in `notes`, and flag it in the session. Task creators (create-next-tasks) must not author such an instruction. (Origin: plugin-directory-submission pds-5-2's documentation prompt asked for both flags true, the step followed it and flagged the conflict, nobody reconciled it, and the sanctioned deviation was counted twice until pds-5-review L4; Section 3 Rec 5.) A sanctioned divergence is tallied separately in `meta.deviation_tracking.sanctioned_count` (see Meta-level below), never in `current_count`. Orchestrator-level out-of-task-scope deviations (`budget_counted: false` with a `notes` field explaining the out-of-scope rationale) also do NOT increment the meta-counter; they are descriptive audit trail.

**Copy the flags from the generator; never infer them.** The generator-result template's Deviations section carries `pre_approved` and `budget_counted` per item, quoting the sanctioning prompt line for any `pre_approved: true`. Copy those values. If the generator result omits them, record the deviation with the flags you can justify from the task prompt and say in the session that they were inferred. Do not silently guess.

**Gate-mandated in-scope fixes are not deviations.** A mechanical fix that a validation gate forced inside the task's own scope (a voice-gate wording change, a lint fix, a type-check correction) is the task doing its job. Do NOT add it to `deviations`. Mention it in the session narrative as an "in-scope fix". Reserve deviation entries for a change in *how* the task did its work, or *what* it delivered, relative to the prompt. Origin: marketing-site ms-review-full Section 3 Rec 3. 19 entries were budget-counted against a plan band of 6–8. Of those, 11 were pre-approved and 5 were mechanical voice-gate fixes, counted inconsistently with 5 identical uncounted ones. Only 3 were genuine discoveries, so the counter could not fire meaningfully.
- **`notes`** (optional): used when `budget_counted: false` to record the out-of-scope rationale, or for orchestrator-level deviations whose surface lies outside the task's scope (e.g., per-site Docker env overrides discovered during evaluator iteration but not in task scope).
- **`rationale`** (optional): fuller multi-sentence reasoning when the `description` field is too compressed to convey the load-bearing context. Typically used for `pre_approved: true` entries that record a substantive plan-time decision.

**Worked example** (concrete values from `inactive-fields-and-migrations` ifm-2-1 — four deviations across pre-approved/runtime and budget-counted/uncounted combinations):

```yaml
tasks:
  - id: ifm-2-1
    # ... other task fields ...
    deviations:
      - description: "Render-site correction: plan named ComponentCard/App; static context redirected to ComponentBody/TopLevelFields based on actual component tree walk."
        pre_approved: true
        budget_counted: false
        rationale: "The plan-author used intuitive-but-wrong filenames (the card and the app). The static context corrected this at task-creation time by walking the tree. Not a runtime divergence — the generator followed the corrected context as written."
      - description: "Introduced removeSectionLostValue context method and removeSectionLostValueWithPatches data-layer recipe to satisfy data-layer-context-flow constraint."
        pre_approved: true
        budget_counted: false
        rationale: "Top-level setLostValues (plain replace, recovery-surface) is correct for top-level orphans but inadequate for per-section, where in-flow editing demands Ctrl-Z restoration. The new mutation surface is the only way to satisfy the weight-5 constraint. Pre-approved in task-creation Concerns and Risks, so it is tallied in sanctioned_count, not the budget."
      - description: "Adopted data-slot + aria-controls locator strategy for InactiveFieldsPanel triggers after iteration-2 Playwright debugging exposed a DnD-kit accessible-name shadow."
        pre_approved: false
        budget_counted: true
      - description: "Added intermediate-numeric-path no-op unit test in sectionsDataLayer.test.ts at evaluator's recommendation."
        pre_approved: false
        budget_counted: true
```

The example covers the common shapes: pre-approved (planner divergence, and a scope expansion the task-creation step sanctioned; both uncounted and tallied in `sanctioned_count`), runtime + counted (evaluator-flagged or generator-discovered), and runtime + counted with a minimal description (no `rationale` needed when the description is self-explanatory). The original ifm-2-1 record counted the second entry against the budget; under the calibration rule above (`pre_approved: true` implies `budget_counted: false`) it is shown uncounted. The `notes` field is omitted in this example — it would appear in an orchestrator-level out-of-task-scope entry (e.g., a Docker env override the orchestrator settled mid-iteration).

Deviation types (informal taxonomy used in commit messages and progress notes; not a YAML field):
- `implementation_approach` — The generator used a different technical approach than planned
- `validation_failure` — Evaluator failures required a different approach
- `requirement_change` — A requirement turned out to be different than specified
- `technical_constraint` — A technical limitation forced a different approach
- `scope_expansion` — Task scope was expanded mid-execution to absorb a predecessor gap inseparable from the task's deliverable (per `out-of-scope-validation`)

Choose the type that best matches the deviation based on the generator's report. When the type is informally referenced in `description` or in commit messages, use the labels above for consistency.

**Distinguish a research finding that corrects an upstream assumption from a scope deviation.** A research or investigation task whose *deliverable is the finding itself* sometimes discovers that an upstream assumption baked into the plan or a predecessor artefact was wrong — for example, a corpus entry establishing that a state enum has seven states, not the six the plan assumed. This is **not** a scope deviation and must not be recorded as one, nor counted against the deviation budget: the task did exactly its job (it went and found out), and the corrected understanding is the deliverable, not a divergence from it. Record it as a **deviation entry with `budget_counted: false`** whose `description` states the corrected assumption and its evidence, and — because the correction almost always obliges a downstream artefact edit the finding task has no authority to make — **carry the obligation forward via a `COORDINATION-NOTE (open):` line** per Step 3b, naming the artefact that must absorb the correction. Reserve the `scope_expansion` / `implementation_approach` types (and a `budget_counted: true` entry) for a task that changed *how it did its own work*; a finding that corrects the brief's premise is a research success, greppable as an open coordination note until the downstream edit lands. Reference: jobs-6-1's seven-state-enum correction, which read as friction until it was framed as a finding-corrects-assumption record rather than a scope deviation.

**Meta-level**: Edit the `meta.deviation_tracking` section:
- Count this task's `deviations` array entries where `budget_counted: true` (call this `n`). Increment `current_count` by `n`, not by 1 — the meta-counter tracks individual budget-counted deviations, not tasks-with-deviations.
- Count this task's entries where `pre_approved: true` (call this `p`). Increment `sanctioned_count` by `p`, adding the field with value `0` first if the index predates it.
- Recompute `tasks_with_deviations` from the entries; never append to it by hand. After writing this task's `deviations` array, derive the list of every task whose `deviations` array holds at least one entry (pre-approved, budget-counted or orchestrator-level), in task order: `python3 -c "import yaml; d=yaml.safe_load(open('<spec_path>/tasks/index.yaml')); print(', '.join(t['id'] for t in d['tasks'] if t.get('deviations')))"`. Write that list into the field with the Edit tool, replacing the old value. A derived list cannot drift; `current_count` and `sanctioned_count` carry the weight. Origin: go-live phase-7-review Section 3 Rec 6 (any entry qualifies, adopted after gl-6-1, gl-6-5, gl-7-1 and gl-7-2 were added with pre-approved deviations only) and gl-review-full Section 3 Rec 2 (the hand-appended list had dropped gl-2-1, gl-2-2, gl-2-4 and gl-5-2a, finding L7).

Pre-approved planner divergences (`pre_approved: true`, always `budget_counted: false`) and orchestrator-level out-of-task-scope deviations (`budget_counted: false` with a `notes` field explaining the out-of-scope rationale) do NOT increment `current_count`. They are descriptive audit trail, not budget-counted runtime divergences. Only the pre-approved ones feed `sanctioned_count`.

The budget is stated **per implementation task**: compare `current_count` with `expected_per_10_tasks` × (implementation tasks ÷ 10), excluding review, closure and documentation-only tasks from the task count. The `expected_per_10_tasks` field is a reflection signal — descriptive, not constraining. Going over the expected count does not block progress or trigger any automated action; it is a measurement instrument surfaced during `/pause` or end-of-spec retrospective. Keep the meta-counter and `tasks_with_deviations` accurate so that retrospective is reading from a faithful audit trail.

#### Mechanical Verification — Task-Level Array Population

**After completing both meta-level and task-level deviation entries**, run the following mechanical check:

```
rg '^\s*deviations: \[\]' tasks/index.yaml
```

Then verify the task you just updated does **NOT** appear in the output. If it does, the task-level `deviations:` array was not populated despite the meta counter being incremented — re-open the task entry, append the per-deviation items per the canonical shape above, and re-run the check.

This is a mechanical step, not a contemplative one. The pattern (incrementing `meta.deviation_tracking.current_count` while leaving `tasks[i].deviations` as an empty array) is a recurring documentation-step miss: the meta-level update is a single edit and feels like the whole job; the task-level array population is a separate edit and is easy to skip. The `rg` check above closes that gap in one command.

Additionally, run a per-deviation table walk before declaring documentation complete: for each `D{n}` in the union of every generator iteration's Deviations section (`generator-result-*.md`), confirm a corresponding entry exists in `tasks[i].deviations` with description, `pre_approved`, and `budget_counted` fields populated. A walk through `n` rows (where `n` is the number of deviations the generator reported) with explicit "filled in task-level array? Y/N" verification surfaces the gap before it lands as a review finding.

Worked example: mwpr-2-1 surfaced this miss at the Phase 2 review gate as finding M1 — the meta counter was incremented from 0 to 5 and `tasks_with_deviations` listed `mwpr-2-1`, but `tasks[mwpr-2-1].deviations` was `[]`. The audit-trail integrity gap forced a review-fix to re-populate the array from the session file. The mechanical check above would have caught it pre-emptively.

### Step 5: Evaluate Diagrams (Conditional)

Skip this step if the task's `diagrams` array is empty or absent.

When diagrams are specified, evaluate whether the completed work affects each listed diagram:

1. Read each diagram file at the specified path
2. Assess the impact level:
   - **No impact**: No action needed.
   - **Minor update needed**: Invoke `/mermaid-diagram update {path} "{description-of-changes}"` to make the update directly.
   - **Major update needed**: Invoke `/mermaid-diagram update-status {path} outdated "Code changed in task {task-id}: {brief reason}"` to flag for human review.
   - **Uncertain**: Invoke `/mermaid-diagram update-status {path} outdated "Code changed in task {task-id}: {brief reason}"` to flag for review.
3. Sweep each listed diagram for every identifier this task deleted or renamed (`rg -n -F '<identifier>' <diagram>`, taking the identifiers from the generator's deletion table and refactor sweeps). Any hit is at least a minor update, made here, not deferred to a later task. Record each diagram's `/mermaid-diagram update` result. Origin: public-source-launch phase-1-review Section 3 Rec 5 (psl-1-3 deleted `isPremiumActive` and `FeatureFlagsProvider`, its documentation step saw both in `overall-architecture.md` and deferred them, and psl-1-5 left them, L2).
4. **When the Skill tool does not list `mermaid-diagram`**, read `.frameworks/praxis/routes/mermaid-diagram/SKILL.md` and apply the operation's front-matter steps by hand (its `### update` or `### update-status` section: `status`, `updated`, `changelog`), plus the fence edit for an update, and record that the route was applied by hand.
5. **Every fence edit gets a render owner.** For every diagram whose fence this step or its generator changed, record 'render left to the main thread' and emit a line-start `COORDINATION-NOTE (open): [<task-id> → <phase>-review] <diagram path> — fence edited, render not run (deferred: mermaid-cli is denied to dispatched steps; the main thread runs npx --yes @mermaid-js/mermaid-cli -i <path> -o <scratch>/<name>.svg)`, one per diagram per phase review (cite an existing open note for the same diagram and review instead of emitting a second). A front-matter-only edit needs no render note. Origin: public-source-launch phase-2-review Section 3 Rec 6 (`standard.md` Step 4 items 4 and 5 carry the same rules).

Decision guidelines:
- Make direct updates when the change is mechanical, the diagram structure stays the same, you can see exactly what needs to change, or the update is additive
- Flag for review when the change fundamentally alters the flow, multiple parts need coordinated changes, you are uncertain, or the diagram's purpose might have changed

When in doubt, flag for review.

**Mermaid parse check after a direct update: read the fence diff, carry the render to the maker.** When you take the **Minor update / additive** path above and edit a diagram directly (rather than flagging it for review), check the edited fence by reading its diff (`git diff -- {path}`): brackets, parentheses and quotes balanced in every changed label, and none of the lexer-breakers that read as valid prose (literal `;`, `&lt;` / `&gt;`, raw `<` / `>` / `/` inside `Note` blocks and node labels; `generator/general.md` § "Mermaid parse self-check for diagram-authoring / -refresh tasks" has the full list). Do not attempt the render yourself, and do not retry it by another route (a different package runner, a local install, a container): the auto-mode classifier denies `npx --yes @mermaid-js/mermaid-cli` to dispatched steps and has denied it on the orchestrator's main thread too. Record in the session and the handoff that the render is the maker's to run, with the exact command (`npx --yes @mermaid-js/mermaid-cli -i {path} -o <scratch>/{name}.svg`), and emit a `COORDINATION-NOTE (open)` to the next owner (the phase review, or the task that next edits the diagram) asking for its exit code. This matches `review/phase-review.md` § Running Validation. Origin: go-live gl-8-review documentation step (`documentation-result-1.md:34`: the render denied to the orchestrator's own main-thread attempt on 2026-11-20) and the open note at `session-053.md:128` item (2); phase-8.5-review Section 3 Rec 3.

### Step 6: Craft the Commit Message

Create a commit message following the `[task-id]: type - message` format, where type is one of: feat, fix, refactor, review, chore.

```
[task-id]: type - brief summary

Detailed description of what changed and why, written as flowing prose.
Note the deviation and its rationale.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Leave the Co-Authored-By line as the literal placeholder `{orchestrator will substitute}` — do NOT fill in your own model identity. The orchestrator's commit step substitutes the committing model's name at commit time; if you fill in your documentation-step model name, the commit-time substitution will overwrite your value and the handoff's recorded co-author will no longer match the committed audit trail. Keeping the placeholder lets the orchestrator's substitution be the canonical source. Keep the first line under 72 characters. If the task failed, note the failure reason.

### Step 7: Write Process Reflection

Write a brief process reflection to `{spec_path}/tasks/{task_id}/handoffs/process-reflection-documentation.md` using the format defined in `handoff/process-reflection.md`. Reflect on what went well and what caused friction during the documentation step, and note any suggestions for improving documentation prompts.

## Output Format

Return your results using the documentation result handoff format defined in `.context/praxis/templates/handoff/documentation-result.md`.

When the task is an audit-style task whose deliverable is a categorised findings document (round-trip audits, integration audits, end-to-end validation passes), populate the optional `audit_summary` block in the documentation result handoff. Read the audit deliverable, extract its headline counts (per-unit verdict counts), its standing high/medium findings, its named out-of-scope observations, and the list of routes/units audited. Omit the block (`null`) for non-audit tasks. The block lets downstream readers (full-spec reviews, retrospective documentation) parse audit outcomes structurally without re-reading every audit file.

## Common Cross-Language Deviation Shapes

When the task crosses a language boundary (e.g., a TypeScript class and its PHP mirror sharing a fixture-driven parity contract, or a TS schema and a Python validator over the same JSON), certain deviation shapes recur. Codifying them here preempts per-task re-derivation and lets the documentation step pre-populate the deviation table with the standard framings.

### Cross-language encoding edge cases

The following deviation shapes have surfaced repeatedly when authoring TS↔PHP cross-source parity contracts. Use them as a starter checklist when documenting deviations on cross-language tasks; not every task hits every shape, but most cross-language tasks hit at least one.

1. **`{}` vs `[]` distinguishability in PHP**: PHP's `json_decode($s, true)` returns both `{}` and `[]` as empty PHP arrays — the empty-object-vs-empty-array distinction is irrecoverable at the PHP comparison level. TypeScript preserves the distinction: `{}` is `Record<string, T>` and `[]` is `T[]`. When a fixture's `expected` value is an empty object, the TS test can assert `toEqual({})` and reject `[]`, but the PHP test's `assertSame` cannot distinguish them. **Deviation framing**: document the asymmetry; the PHP test verifies key-set parity for non-empty cases and the empty case via PHP-native equality, which is sufficient for the meaningful semantic level but does not enforce the JSON-object-vs-JSON-array shape distinction. The TS test owns the shape-distinguishing assertion.

2. **`array_key_exists` vs `isset` for null-value keys**: PHP's `isset($arr['k'])` returns `false` when `$arr['k']` is `null`, even though the key exists. `array_key_exists('k', $arr)` correctly returns `true` for null-value keys. TypeScript's `'k' in obj` mirrors `array_key_exists`. **Deviation framing**: PHP runners must use `array_key_exists` (not `isset`) for any key-presence check that mirrors a TS `in`-operator or `Object.hasOwn` test. The `isset` shortcut produces incorrect output for any case where the source value is null; the deviation is small but silent.

3. **Integer-vs-string segment coercion in array keys**: PHP coerces numeric-string array keys to integers (`$arr['0']` and `$arr[0]` are the same slot). TypeScript objects preserve string-vs-number key distinction (`obj['0']` and `obj[0]` are the same in JS but `Map` differentiates). When a path-resolution helper walks segments, the PHP helper may need an explicit `is_string($head)` guard to reject integer-coerced segments that would silently traverse the wrong shape. **Deviation framing**: document the guard's presence + the test case (if any) that exercises it; without the guard the PHP runner may produce non-byte-identical output for paths through array-indexed structures.

4. **Key-order semantics across strict-vs-loose comparators**: PHP `assertSame` (and Go `reflect.DeepEqual` over maps) compares associative arrays / maps in insertion order — `['a' => 1, 'b' => 2]` does NOT equal `['b' => 2, 'a' => 1]`. TypeScript Vitest `toEqual` (and Jest `toEqual`) compare objects order-insensitively — `{a: 1, b: 2}` equals `{b: 2, a: 1}`. **Deviation framing**: author fixture `expected` values against the strictest comparator's insertion-order output from the start. The TS test's permissive comparison can mask an insertion-order inaccuracy that the PHP test will surface on iter-2. Phase 5 of inactive-fields-and-migrations (ifm-5-2) surfaced this with case 2 — the fixture's `expected.values` was authored as `{ new_name: "hello", other: "world" }`; both runners produce `{ other: "world", new_name: "hello" }`; the TS test passed on iter-1 and the PHP test failed; fixed by correcting the fixture. The corresponding sub-discipline lives in lesson `cross-source-schema-parity` ("Fixture authoring under N-source strict-comparator parity").

5. **Discriminated-union return shapes in PHP**: TypeScript can return `{ found: true, value: T } | { found: false }` and let the caller narrow. PHP lacks compact union-return syntax. Common adaptations: (a) split the function into a boolean `pathExists` + a separate `getAtPath` that the caller invokes only when the boolean is true; (b) return a tagged associative array like `['found' => true, 'value' => $v]` and have the caller destructure. Both are valid; the split-call form is more readable for narrow use cases, the tagged-array form is closer to the TS source's shape. **Deviation framing**: name the adaptation in the deviation block (Deviation N — `pathExists` split from `getAtPath` because PHP cannot return a discriminated union with the same ergonomics) and confirm output remains byte-identical across the fixture cases. The split-call form has a performance cost — two traversals where TS does one — but at the scale of inactive-fields fixture cases (single-digit segment depths) it is negligible.

When recording a deviation that matches one of these shapes, you may cite the shape name as a shorthand in the `description` field (e.g., "Deviation 3 — pathExists split from getAtPath because PHP lacks discriminated-union returns; mirrors shape 5 of the cross-language encoding edge cases checklist"). Downstream readers can then look up the shape's full framing without each deviation re-deriving it.

### Write-strategy / hook-bypass deviation shapes

When the task's deliverable is a write-strategy refactor that deliberately bypasses WordPress's normal save flow (e.g., mass-migration apply that writes directly to post meta rather than via `wp_update_post`, an indexer rebuild that fires hooks in a non-canonical order, a custom revision-precondition step before a direct meta write), certain deviation shapes recur. Codifying them here preempts per-task re-derivation and lets the documentation step pre-populate the deviation table with the standard framings.

1. **`wp_save_post_revision` return-value semantics**: `wp_save_post_revision($postId)` returns one of `int` (the new revision post ID), `WP_Error` (revision creation failed; rare — typically a DB write failure), `0` (revisions disabled for this post type or for the site globally — see `WP_POST_REVISIONS` constant), or `null` (the function returned without explicitly returning anything — defensive). A naive `$revisionId = wp_save_post_revision($postId); $this->assertGreaterThan(0, $revisionId);` assertion is fragile because all four return shapes are reachable in production. **Deviation framing**: name the soft-handling shape — typically a `if (is_int($revisionId) && $revisionId > 0) {...} else {/* skip revision-tracking step */}` branch that logs the non-int case via `error_log` but does not fail the write operation. The revision is a precondition for the write, not a contract requirement; missing revisions are recoverable.

2. **`wp_slash(wp_json_encode(...))` double-slashing edges**: `update_post_meta` un-slashes its input via `wp_unslash()` before storing. If the operation under test passes already-encoded JSON (e.g., from a REST request body that WordPress has already un-slashed during dispatch), pre-slashing with `wp_slash()` before calling `update_post_meta` is required for round-trip cleanliness. The naive shape `update_post_meta($id, '_key', json_encode($data))` loses backslash characters silently — the stored value has `"key":"value"` instead of `"key\":\"value"`, and re-reading the value `json_decode(get_post_meta($id, '_key', true), true)` returns malformed-or-null output. **Deviation framing**: name the slash discipline in the deviation — typically a one-line `update_post_meta($id, '_key', wp_slash(wp_json_encode($data)))` pattern. The wp_slash wrap is the canonical shape; do not use raw `addslashes` or PHP-level slashing (those don't match WordPress's slashing semantics across `magic_quotes` legacy edges).

3. **`save_post` bypass verification via post-ID exclusion (not count=0)**: when an operation deliberately bypasses `save_post` for a target post, the verification test must use post-ID exclusion semantics, not count=0. A `save_post` listener with a counter would intuitively assert `count=0` against the target post — but `wp_save_post_revision` internally calls `wp_insert_post` for the revision row, which fires `save_post` for the revision post itself. The counter is non-zero; the test fails on iter-1. **Deviation framing**: the correct shape is `$firedPostIds = []; add_action('save_post', function($id) use (&$firedPostIds) { $firedPostIds[] = $id; }); /* run operation */; $this->assertNotContains($targetPostId, $firedPostIds);` — the assertion verifies that `save_post` was NOT fired for the target post specifically, leaving the revision-post `save_post` invocation correctly handled as a no-op for the target.

4. **Per-post atomicity vs transactional rollback decisions**: write-strategy refactors against multi-post operations typically have an "per-post atomicity" decision: if post N succeeds and post N+1 fails, is post N rolled back? The canonical shape is "per-post atomicity preserved" (post N stays applied; the response captures both states), not transactional rollback. Transactional rollback requires explicit `$wpdb->query('START TRANSACTION') / 'COMMIT' / 'ROLLBACK'` orchestration and is rarely the right shape for mass operations — bulk failures are usually recoverable by retrying the failed subset, not by re-running the entire batch. **Deviation framing**: explicitly name the atomicity decision in the deviation (e.g., "Per-post atomicity preserved; no transactional rollback because <reason>") so the audit trail captures the design choice. The decision is sometimes invisible in the code (a `foreach ($posts as $post) { try { ... } catch { $failures[] = ...; continue; } }` loop is the canonical shape, but the absence of an explicit transactional block is easy to overlook in review).

5. **Explicit post-write index refresh (UsageIndexer::index_post)**: when the operation bypasses `save_post`, every downstream side-effect that normally fires on `save_post` must be invoked manually. The canonical example is `UsageIndexer::index_post($postId)` — the indexer normally listens on `save_post` to refresh the section_usage table after a write; with `save_post` bypassed, the indexer's listener doesn't fire, and the index goes stale. **Deviation framing**: the deviation must name every `save_post`-listener side-effect the bypass skips, plus the manual invocation that compensates. The ordering matters: the manual invocation MUST come AFTER `update_post_meta` (the indexer reads the post meta directly; calling it before the meta write returns the old data). The ordering invariant is load-bearing — pin it with an inline comment at the call site (e.g., `// MUST come after update_post_meta — index_post reads _wce_data fresh from post meta`).

When recording a deviation that matches one of these shapes, you may cite the shape number as shorthand in the `description` field (e.g., "Deviation 1 — save_post-counter test corrected to post-ID exclusion semantics; mirrors shape 3 of write-strategy / hook-bypass deviation shapes"). Downstream readers can then look up the shape's full framing without each deviation re-deriving it.

### Surface-amendment authoring (new editable file added mid-task)

When a mid-task surface amendment authorises editing a **new** source file that the original task scope did not name (e.g., an evaluator root-caused the real defect in an upstream module the generator was not told to touch), two recurring efficiency costs surface. Both are cheap to pre-empt when the amendment is authored and should be named in the amendment's deviation entry so the generator does not re-discover them:

1. **Name the likely read-only dependency files up front.** A fix in a newly-editable file must be understood against the modules it collaborates with, but those collaborators are usually *read-only* (the fix does not edit them). Enumerate them in the amendment so the generator does not spend Explore dispatches rediscovering the semantics. Origin: lpl-3-1's iter-2 amendment opened `usePreview.ts` for editing but the generator spent three Explore dispatches discovering the surrounding `historyManager.ts` / `EditorStateContext.tsx` / `sectionsDataLayer.ts` / `PreviewPanel.tsx` semantics before it could safely make the id-keyed dirty-tracking change. **Deviation framing**: list the read-only dependency files by path with a one-line "why it matters" each, and state explicitly that they are NOT edited (a read-only dependency named is not an unused-context signal — it is a discovery shortcut).

2. **Flag existing-test reconstruction when the amendment flips a selection mechanism.** If the amendment changes *how* something is selected/detected (e.g., array-index-based → content-equality dirty tracking), existing tests that assert the OLD mechanism's output will break and need **reconstruction**, not just new tests appended alongside. Author the amendment to say so, so the generator budgets for rewriting the broken pre-existing tests rather than treating them as unexpected red. Origin: lpl-3-1 iter-2 — seven pre-existing `usePreview.test.ts` tests asserted the old index-based `sections:` payload and had to be reconstructed (their `values` objects rebuilt to be genuinely different/identical by content) once the mechanism flipped to content-equality. **Deviation framing**: name the mechanism flip, name the test file(s) whose existing assertions key on the old mechanism, and state that those assertions require reconstruction (not merely addition). Supports lesson `content-equality-dirty-tracking-neuters-force-refresh` (the same flip also silently neuters re-emit-the-same-value UI affordances — audit those in the same pass).

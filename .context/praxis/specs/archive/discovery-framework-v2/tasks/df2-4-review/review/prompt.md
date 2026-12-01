# Phase 4 Review — discovery-framework-v2

You are conducting a single-phase code review for Phase 4 of the
discovery-framework-v2 spec. Phase 4's deliverable is a mechanical sweep
removing four token shapes (`question-ledger`, `skip-log`, `skipped-frameworks`,
`multi-framework`) across six surviving SKILL/template/config files plus the
deletion of one tracked template file (`.context/discovery/templates/question-ledger.yaml`).

The four soon-to-be-deleted category SKILLs (`discovery-identity`,
`discovery-positioning`, `discovery-audience`, `discovery-messaging`) are OUT
OF SCOPE for Phase 4 — they are deleted wholesale by Phase 5 df2-5-2. The
expected post-sweep state is that all four bare-form ripgreps return
non-zero hits ONLY inside those four directories; any hit outside is a real
miss.

This review adapts `.context/praxis/templates/review/phase-review.md`. The
three-section spine (Section 1: Code Findings / Section 2: Lesson
Recommendations / Section 3: Template Catalogue Recommendations) is
preserved verbatim. Pre-spine headers (`## Summary`, `## Changes Overview`,
`## Validation Results`, `## What's Good`) are preserved. Phase 4-specific
verifications layer as four appendices under a single `## Phase 4-Specific
Analyses` header that follows Section 3 and precedes the final
`## Recommendation`.

## Working directory

`/data/projects/wp-component-editor/`

Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

## Context

Spec: `discovery-framework-v2`. Spec path:
`.context/praxis/specs/discovery-framework-v2/`. Phase being reviewed: 4.
Phase title: "Sweep-delete dangling concepts".

### Context Loading Procedure

Load context in this order:

1. **Task index**: read `.context/praxis/specs/discovery-framework-v2/tasks/index.yaml`.
   Phase 4 has one implementation task (`df2-4-1`) and this review (`df2-4-review`).
   Note df2-4-1's status, complexity, deviations, and `lessons` array (empty).

2. **Progress sessions**: read
   `.context/praxis/specs/discovery-framework-v2/progress/index.yaml`. Filter
   the `sessions` array for entries whose `task_id` is `df2-4-1`. Read every
   matching session `.md` file.

3. **Task-creation handoff**: read
   `.context/praxis/specs/discovery-framework-v2/tasks/df2-4-1/handoffs/task-creation-result.md`.
   This handoff documents the task-author's reasoning behind the prompt
   design — specifically the departure from the project plan's advisory
   templates (refactor.md → mechanical-sweep.md; prompt.md →
   sweep-verification.md) and the rationale for the four static-context files.
   Use this to assess whether the implementation matched the task author's
   intent.

4. **Previous review check**: glob
   `.context/praxis/specs/discovery-framework-v2/reviews/phase-4-review.md`
   and `phase-4-re-review.md`. If a previous report exists, this is a
   **re-review** (verification pass after remediation). Read the previous
   report to understand which findings were raised. Also filter the progress
   sessions for entries with `type: review-fix` related to Phase 4.

5. **Git history**: run
   `cd /data/projects/wp-component-editor/ && git log --oneline -30` to find
   the phase's start and end commits. df2-4-1's commit is the only
   Phase 4 implementation commit.

6. **Git diff**: run `git diff [df2-4-1-commit~1]..HEAD` to see all
   changes Phase 4 produced. For a re-review, scope the diff to the
   review-fix commit forward.

7. **Lessons**: read
   `.context/praxis/lessons/index.yaml` for lesson summaries. The task's
   `lessons` array is empty so no prescribed-lesson verification applies.
   The task-creation-result names `sweep-table-in-handoff` (weight 3) and
   `refactors-replace` (weight 4) as informing prompt design without being
   prescribed — verify whether these patterns surface in the generator's
   actual handoff.

8. **Config**: read `.context/praxis/config/commands.json`. Confirm the
   `validations: []` array is correct (no command in commands.json
   applies to discovery-framework markdown/YAML edits).

9. **Generator + evaluator handoffs**: read
   `.context/praxis/specs/discovery-framework-v2/tasks/df2-4-1/handoffs/generator-result-*.md`
   (latest iteration) and
   `.context/praxis/specs/discovery-framework-v2/tasks/df2-4-1/handoffs/evaluator-result-*.md`
   (latest iteration). These are the load-bearing inputs.

10. **Static-context anchors**: read
    `.context/praxis/specs/discovery-framework-v2/tasks/df2-4-1/generator/frozen-catalogue.md`,
    `.../sweep-targets.md`, `.../out-of-scope.md`, and
    `.../init-coordinated-edits.md`. These are the frozen
    task-creation-time artefacts — the catalogue and inventory the review
    re-verifies against.

11. **The six edited files plus the deleted file**: read each post-sweep
    file directly. Verify the generator's handoff claims against the
    actual file state.

## Analysis Dimensions

Analyse all changes across these dimensions:

- **Sweep completeness**: did the generator remove every in-scope occurrence
  of each of the four token shapes from the six in-place edit targets, and
  delete the `question-ledger.yaml` file? Re-run the four bare-form
  ripgreps independently as Appendix A's check.
- **Init SKILL count-arithmetic consistency**: do all six surfaces inside
  `init/SKILL.md` agree on the new file count of 8 (was 9)? See
  Appendix B's check.
- **Pair-symmetry between init's inline writes and the canonical templates**:
  does the post-edit content match byte-for-byte between (init's File 2
  inline write) and `.context/discovery/templates/session.md`? Between
  (init's File 9 inline write) and `.context/discovery/config/preferences.yaml`?
  See Appendix C's check.
- **Out-of-scope discipline**: are the four to-be-deleted category SKILLs
  untouched? Are existing session artefacts under
  `.context/discovery/subjects/` untouched? Are the four ripgrep
  verification commands scoped correctly (NOT broadened to `subjects/`,
  specs, or `.git/`)? See Appendix D's check.
- **Prose quality after paragraph-level deletions**: do the surviving
  surrounding paragraphs read naturally? Orphaned connectors ("Also …",
  "However, …") lifted into complete sentences? Truly broken syntax?
- **Assumption validation log**: Phase 4 does not validate any A1–A7 row
  in the spec's Assumption Validation Log (A1–A7 are validated at Phase 5
  for A6 and Phase 6 for A1–A5 and A7). Confirm no row was inappropriately
  advanced; the documentation step's handoff should leave A1–A7 at their
  prior states.

### Task Design Assessment

Read `df2-4-1`'s task-creation-result. Compare task-author intent against
execution:

1. **Prompt effectiveness**: did the generator produce a sweep that the
   task-creation reasoning intended (mechanical / paragraph-level deletion /
   pair-symmetric / out-of-scope-respecting)? Where did the generator follow
   the prompt faithfully? Where (if anywhere) did it deviate or
   misinterpret?
2. **Prompt issues**: were any generator struggles traceable to the prompt
   (ambiguous, missing, conflicting instructions)? Cite specific friction
   from the generator's process reflection if surfaced.
3. **Template catalogue usage**: the task author departed from the project
   plan's advisory templates (`refactor.md` → `mechanical-sweep.md`;
   `prompt.md` → `sweep-verification.md`). Were the departures justified by
   the templates' own selection guidance? Did the execution validate the
   departure choices?
4. **Validations accuracy**: was the empty validations array correct?
   The evaluator's Phase Sw is the load-bearing verification; did the
   evaluator's actual Phase Sw output validate that this was the right
   choice?

Findings from this assessment inform Section 3's Template Catalogue
Recommendations.

### Process Observations

Read `df2-4-1`'s process-reflection-generator.md and
process-reflection-evaluator.md files if present. Aggregate friction
patterns across both:

1. **Common friction points**: per-file grep loops, multi-occurrence-line
   surprises, line-number drift across sequential edits inside the init
   SKILL, sandbox denials on `git rm`, init count-arithmetic
   re-verification cost.
2. **Effective patterns**: where the four-static-context-file structure
   reduced friction; where the per-file post-edit grep prevented
   end-of-sweep misses.
3. **Prompt improvement recommendations**: based on aggregated reflections,
   identify specific prompt changes that would reduce friction or improve
   output quality. Each recommendation should cite which reflections support
   it and what specific template or prompt file should change.

### Template Evolution Analysis

Compare what was planned (the frozen task folder for df2-4-1) against what
actually happened (handoff artefacts and progress entries):

- Read `df2-4-1`'s `manifest.yaml`. Record which base pipeline and step
  templates were used; note the eight `customisations` entries (the
  manifest captures the rationale for each departure and design choice).
- Read the task folder's `index.yaml` (the plan: pipeline steps, context
  files, agent assignments).
- Read the handoff artefacts. Compare structure: did the generator follow
  the mechanical-sweep template's expected structure (frozen-catalogue
  first; per-file edit+verify; full-tree post-sweep grep; confounder
  handling; Lessons Applied Enumeration Discipline)?
- Check the evaluator handoff: did it run Phase Sw1–Sw5 explicitly? Did
  it record Phase Sw3 as N/A-by-design with the rationale? Did it record
  the Phase Po default-skip with the five required elements?

Pattern analysis: this is the first Phase 4 in this spec, so customisation
candidates and context-removal candidates are single-data-point
observations rather than 2+-task patterns. Note observations forward as
informational.

### Severity Categories

Categorise each finding by severity:

- **Critical** (`C{n}`): a real residual sweep miss outside the four
  category-SKILL directories; an out-of-scope edit that touches the four
  category SKILLs or existing session artefacts; a deletion of a file other
  than the one prescribed.
- **High** (`H{n}`): an init SKILL count-arithmetic drift that makes
  the scaffold's verification self-contradictory; a pair-symmetry break
  between init's inline writes and the canonical templates; a missing
  Phase Sw1/Sw2/Sw4/Sw5 sub-check in the evaluator handoff.
- **Medium** (`M{n}`): paragraph-level prose that reads awkwardly after
  deletion (orphaned connector, broken paragraph rhythm); a missing
  documented confounder; a missing Phase Po skip rationale element.
- **Low** (`L{n}`): style preferences, minor spacing issues, optional
  documentation improvements.

Number findings sequentially within each severity (C1, C2, H1, M1, M2, L1).

### Re-Review Verification

If a previous review exists, verify each previous finding's resolution
status (RESOLVED / PARTIALLY_RESOLVED / UNRESOLVED / REGRESSED). Check
whether remediation introduced new issues.

### Lesson Alignment Verification

The task's `lessons` array is empty. No prescribed-lesson verification
applies at the array-membership level. The task-creation-result references
`sweep-table-in-handoff` and `refactors-replace` as informing prompt
design — verify whether:

- The generator's handoff contains a per-file candidate/decision/reason
  sweep table per `sweep-table-in-handoff`. If present, the lesson's
  pattern surfaced in execution; note as effective without prescription.
- The cross-task contract-shift framing from `refactors-replace`
  (Phase 4 sweeps the surfaces that Phase 5 df2-5-2 then deletes
  wholesale) is honoured by the generator. Note as effective without
  prescription.

### Running Validation

The task's `validations: []`. Record in the Validation Results table:

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | markdown/YAML deliverable |
| Lint | N/A | markdown/YAML deliverable |
| Tests | N/A | markdown/YAML deliverable |
| Build | N/A | markdown/YAML deliverable |

The evaluator's Phase Sw is the load-bearing verification surface; this
review's Appendix A independently re-verifies it.

### Recommendation Decision

After analysis, recommend one of:

- **APPROVE**: changes are sound. Minor issues can be addressed later.
- **REQUEST_CHANGES**: issues need to be fixed before merging. User runs
  review-fix to address findings.
- **BLOCK**: critical issues must be resolved immediately. The most
  relevant task (`df2-4-1`) is marked `status: failed` in the task index.

Typical BLOCK criteria for Phase 4:

- A residual in-scope sweep miss (a bare-form hit outside the four
  category-SKILL directories) that the generator did not surface and
  did not resolve. The sweep's Acceptance Criteria explicitly forbids
  this — a missed surface becomes permanent in the surviving routes
  once Phase 5 deletes the four category SKILLs.
- A wholesale unexpected file deletion (anything beyond
  `.context/discovery/templates/question-ledger.yaml`).
- An out-of-scope edit that touches the four soon-to-be-deleted
  category SKILLs — this races with Phase 5 df2-5-2 and breaks the
  spec's phase separation.

Typical REQUEST_CHANGES criteria:

- An init SKILL count-arithmetic drift (Step 3 prose says "eight" but
  Step 5 success report says "wrote 9"; or a File-N-of-M heading still
  reads `of 9`).
- A pair-symmetry break (init's File 2 inline write differs from
  the canonical session.md template post-edit).
- Awkward residual prose after paragraph-level deletion (orphaned
  "Also …" / "However, …" connector).
- A missing Phase Po skip rationale element in the evaluator handoff.

## Output Format

Save the report to
`.context/praxis/specs/discovery-framework-v2/reviews/phase-4-review.md`.
For a re-review, save to `phase-4-re-review.md` (preserves the original as
audit trail).

The three-section spine is non-negotiable. Phase 4-specific verifications
layer as appendices after Section 3, before the final `## Recommendation`.

```markdown
# Code Review: discovery-framework-v2 - Phase 4: Sweep-delete dangling concepts

## Summary
[High-level overview of what changed and why]

## Re-Review Status
[Only include this section for re-reviews]

### Previous Findings Verification
| Finding | Previous Severity | Status | Notes |
|---------|------------------|--------|-------|

### New Issues from Remediation
[Any issues introduced by fix commits not in the original review]

## Changes Overview
| File | Changes | Assessment |
|------|---------|------------|
| .frameworks/discovery/routes/category-retrospective/SKILL.md | +N/-M | PASS/WARN/FAIL |
| .frameworks/discovery/routes/synthesise-foundation/SKILL.md | +N/-M | PASS/WARN/FAIL |
| .frameworks/discovery/routes/review-questions/SKILL.md | +0/-0 (defensive verification target — no in-scope hits) | PASS |
| .frameworks/discovery/routes/init/SKILL.md | +N/-M | PASS/WARN/FAIL |
| .context/discovery/templates/session.md | +N/-M | PASS/WARN/FAIL |
| .context/discovery/config/preferences.yaml | +N/-M | PASS/WARN/FAIL |
| .context/discovery/templates/question-ledger.yaml | DELETED | PASS/WARN/FAIL |

## Validation Results
| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | markdown/YAML deliverable |
| Lint | N/A | markdown/YAML deliverable |
| Tests | N/A | markdown/YAML deliverable |
| Build | N/A | markdown/YAML deliverable |

## What's Good
[Positive aspects — clean sweep verification, consistent count arithmetic, well-disciplined out-of-scope boundary]

---

## Section 1: Code Findings

Issues found in the code changes. Findings are categorised by severity and
numbered sequentially (C1, H1, M1, L1, etc.). All severities are equally
actionable — do not skip low-severity items.

### Critical (C)
[Real residual sweep misses, out-of-scope edits, wholesale unexpected deletions.]

### High (H)
[Init SKILL count-arithmetic drift, pair-symmetry break, missing Phase Sw sub-check.]

### Medium (M)
[Awkward residual prose, missing documented confounder, missing Phase Po skip rationale element.]

### Low (L)
[Style preferences, minor spacing, optional improvements.]

### Process Observations

#### Common Friction Points
[Issues from process-reflection-generator.md and process-reflection-evaluator.md]

#### Effective Patterns
[Things that consistently went well across reflections]

#### Prompt Improvement Recommendations
[Specific prompt changes recommended based on aggregated reflections]

---

## Section 2: Lesson Recommendations

Assessment of lesson prescription and application, plus specific
recommendations for lesson evolution.

### Prescribed vs Applied Analysis
[The task's lessons array is empty; no prescribed lessons. The task-creation-result
references sweep-table-in-handoff and refactors-replace as informing prompt
design. Verify whether each pattern surfaced in execution.]

### Suggested Actions
[Specific actionable suggestions, each with rationale. For Phase 4, the
typical case is "No new lessons recommended" — the sweep applied existing
disciplines (sweep-table-in-handoff, refactors-replace, the
mechanical-sweep template's own lesson-enumeration discipline) without
producing new patterns. State this with rationale rather than skipping the
section.]

---

## Section 3: Template Catalogue Recommendations

Assessment of task design quality and recommendations for template catalogue
evolution. Informed by the task-creation-result handoff (task author intent)
compared against execution outcomes.

### Task Design Assessment
[Did the generator produce what the task-creation reasoning intended?
Were the template departures (refactor.md → mechanical-sweep.md;
prompt.md → sweep-verification.md) justified by execution? Did the
manifest's eight customisations entries accurately predict the
execution shape?]

### Manifest Summary
| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| df2-4-1 | templates/base/standard-pipeline.yaml | 8 customisations | generator/refactor.md → generator/mechanical-sweep.md; evaluator/prompt.md → evaluator/sweep-verification.md (both per template-selection-guidance) |
| df2-4-review | templates/base/review-pipeline.yaml | N customisations | adapted phase-review.md with four Phase 4-specific appendices |

### Pattern Observations
[Phase 4 has one implementation task; pattern observations are
single-data-point. Note as informational rather than 2+-task patterns.]

### Specific Recommendations
[Each recommendation with template path, proposed change, evidence, rationale.
Typical case for Phase 4: zero specific recommendations because the
mechanical-sweep and sweep-verification templates are codified and the
task's departure from the project plan's advisory was within-catalogue.
State with rationale if no recommendations.]

---

## Phase 4-Specific Analyses

### Appendix A — Sweep Completeness Verification

Independent re-run of the four bare-form ripgreps. Re-run each grep yourself —
do not trust the generator's or evaluator's pasted output. The byte-identical
contract means re-running produces the same result, and the independence is
what makes this appendix the layer-4 backstop.

```
cd /data/projects/wp-component-editor/ && \
  rg -F 'question-ledger' .frameworks/discovery/ .context/discovery/templates/ .context/discovery/frameworks/ .context/discovery/config/

cd /data/projects/wp-component-editor/ && \
  rg -F 'skip-log' .frameworks/discovery/ .context/discovery/templates/ .context/discovery/frameworks/ .context/discovery/config/

cd /data/projects/wp-component-editor/ && \
  rg -F 'skipped-frameworks' .frameworks/discovery/ .context/discovery/templates/ .context/discovery/frameworks/

cd /data/projects/wp-component-editor/ && \
  rg -F 'multi-framework' .frameworks/discovery/
```

For each grep, record:

- **Total hits**: integer.
- **Residual scope**: every hit's filepath. Confirm each is under one of
  `.frameworks/discovery/routes/discovery-{identity,positioning,audience,messaging}/`.
- **Real miss**: any hit outside the four category-SKILL directories. A
  single real miss is a Critical finding; record file:line and the
  surrounding sentence verbatim.

Count-parity check: the per-token total hits should match what the
evaluator's Phase Sw1 reported, which should match what the generator's
post-sweep grep reported. A divergence between any two layers is either
state-drift mid-evaluation (exotic) or one of the three layers
mis-reported (a process finding).

### Appendix B — Init SKILL Count-Arithmetic Consistency Audit

Read `.frameworks/discovery/routes/init/SKILL.md` and verify the six
consistency checks named in `init-coordinated-edits.md`'s "Atomic-group
verification at completion" section:

1. Step 3 prose says `eight` inline files (not `nine`). Record the line:
   verbatim quote.
2. Run `cd /data/projects/wp-component-editor/ && rg -n '### File . of .' .frameworks/discovery/routes/init/SKILL.md`.
   Confirm exactly eight headings appear; every one ends with `of 8`. Any
   `of 9` is a drift.
3. Step 4b verification table has 10 rows (down from 11). Confirm row 5
   no longer names `question-ledger.yaml`. Confirm row numbering is
   sequential 1-10.
4. Step 4c parse-check prose names exactly three YAML files
   (`frameworks/index.yaml`, `templates/questions-index.yaml`,
   `config/preferences.yaml`) plus the 13 copied-in `questions/{framework-id}/index.yaml`
   files. No `question-ledger.yaml` should appear.
5. Step 5 success report says `wrote 8 scaffold files`. The inline-scaffolds
   list contains 8 entries. No `question-ledger.yaml` appears.
6. Step 5 final paragraph names workshop skills as `discovery` and
   `discovery-framework`. No `discovery-identity`, `discovery-positioning`,
   `discovery-audience`, or `discovery-messaging` appears in this
   paragraph.

Drift in any of the six checks is a High finding at minimum (drifts on
checks 1/2/3/5 are High because they make the scaffold's verification
self-contradictory). Cite the file:line where the drift sits.

### Appendix C — Pair-Symmetry Verification

The init SKILL's File 2 inline write contains the session-template content;
the canonical template lives at `.context/discovery/templates/session.md`.
Both surfaces must receive the symmetric edits.

Read both files' edited regions. Confirm the post-edit content is
byte-for-byte identical (modulo the surrounding heading + four-backtick
fence that scopes the inline write inside init's larger document).
Specifically:

- The prose-edit (drop the question-ledger-reference clause at session.md
  line ~20 / init line ~205) — confirm both surfaces end the sentence at
  "flag it here." or equivalent.
- The YAML-block edit (drop the `skipped-frameworks: []` field + comment
  block at session.md line ~43 / init line ~228) — confirm both surfaces
  have the field plus its comment block absent.

The same symmetry applies to init's File 9 (now File 8) inline write of
preferences.yaml vs the canonical `.context/discovery/config/preferences.yaml`.
The deleted `auto-open-question-ledger-on-session-start` four-comment-line
block must be absent from both surfaces.

A drift between any pair is a High finding — it breaks the scaffold-then-edit
contract that future projects' init scaffolding relies on.

### Appendix D — Out-of-Scope Discipline Verification

Verify the discipline was held:

1. **The four category SKILLs untouched**: run
   `cd /data/projects/wp-component-editor/ && git status --short` and
   confirm none of
   `.frameworks/discovery/routes/discovery-identity/SKILL.md`,
   `.../discovery-positioning/SKILL.md`,
   `.../discovery-audience/SKILL.md`, or
   `.../discovery-messaging/SKILL.md` appear in the modified set. A
   modification to any of these four is a Critical finding (it races with
   Phase 5 df2-5-2).

2. **Existing session artefacts under `.context/discovery/subjects/`
   untouched**: confirm `git status --short` does not show any modification
   under `.context/discovery/subjects/`. Same Critical-finding severity for
   any modification.

3. **The four ripgrep verification commands scoped correctly**: read the
   evaluator's handoff Phase Sw1 commands. Confirm they scope to
   `.frameworks/discovery/`, `.context/discovery/templates/`,
   `.context/discovery/frameworks/`, and `.context/discovery/config/` —
   NOT to `.context/discovery/subjects/`, `.context/praxis/specs/`, or
   `.git/`. A broadened scope is a High finding because it would surface
   known-non-findings as flagged hits.

4. **The deleted file is exactly the prescribed one**: confirm
   `git status --short` shows exactly one `D ` entry, for
   `.context/discovery/templates/question-ledger.yaml`. Any other deleted
   file is a Critical finding.

---

## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK

[Rationale for recommendation]

- **APPROVE**: changes are sound, minor issues can be addressed later
- **REQUEST_CHANGES**: issues need to be fixed before merging
- **BLOCK**: critical issues must be resolved immediately
```

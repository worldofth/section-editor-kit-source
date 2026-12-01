# Review — scd-2-review: Phase 2 review

You are conducting a phase review of Phase 2 of the
`slash-command-dispatch` spec. Phase 2 removed the inference-layer
routing protocol from this project's framework infrastructure:

- `scd-2-1` deleted the `## Routing Protocol` H2 section (and its
  four-case dispatch logic) from `.frameworks/README.md` and trimmed
  the file's intro paragraph clause that named the protocol.
- `scd-2-2` rewrote the `.claude/CLAUDE.md` line 7 pointer from
  "Read it first to understand the routing protocol" to a thin
  invocation pointer naming the slash-command form.
- `scd-2-3` rewrote the opening paragraphs of both
  `.frameworks/praxis/routes.md` and
  `.frameworks/discovery/routes.md` to drop the
  "`.frameworks/README.md` has pointed here" cross-references and
  name the `/{framework}` dispatch surfaces instead.

Together these three tasks retire the three load-bearing
cross-references the spec identified and complete the protocol
deletion. Phase 3 will sweep the 41 stale top-level slash-command
references inside praxis docs and route files plus discovery's
refusal-message examples.

This review adapts `.context/praxis/templates/review/phase-review.md`.
The three-section spine (Section 1 Code Findings / Section 2 Lesson
Recommendations / Section 3 Template Catalogue Recommendations) is
NON-NEGOTIABLE. Phase 2-specific concerns are layered as appendices
after Section 3 and before the final Recommendation, per the
canonical phase-review adaptation pattern that scd-1-review
established.

## Working Directory

```
/data/projects/wp-component-editor/
```

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke
`grep` from Bash. Use the Grep tool (ripgrep under the hood) or
call `rg` directly. For literal-brace or other regex-metacharacter
searches, use `rg -F`.

## Context

You are reviewing phase `2` of spec `slash-command-dispatch`. The
spec directory is at
`.context/praxis/specs/slash-command-dispatch/`.

### Context Loading Procedure

Load context in this order:

1. **Task index**:
   `.context/praxis/specs/slash-command-dispatch/tasks/index.yaml`.
   Identify all tasks belonging to phase `2`: scd-2-1, scd-2-2,
   scd-2-3, and this review task. Note their statuses, complexity,
   deviations, and `lessons` fields.

2. **Progress sessions**:
   `.context/praxis/specs/slash-command-dispatch/progress/index.yaml`.
   Filter the `sessions` array for entries whose `task_id` matches
   any task in Phase 2. Read every matching session `.md` file to
   get the full narrative.

3. **Task-creation handoffs**: For each of scd-2-1, scd-2-2, and
   scd-2-3, read
   `tasks/{task-id}/handoffs/task-creation-result.md`. These tell
   you what the task author intended; compare against actual
   execution.

4. **Previous review check**: Glob
   `.context/praxis/specs/slash-command-dispatch/reviews/phase-2-review.md`
   and `.../reviews/phase-2-re-review.md`. If a previous report
   exists, this is a re-review (verification pass after
   remediation). Read the previous report. Filter progress for
   `type: review-fix` sessions related to Phase 2.

5. **Git history**: `git log --oneline` to find the phase's
   commits. The scd-2-1, scd-2-2, and scd-2-3 commits are the
   implementation commits; any review-fix commits are remediation.

6. **Git diff**: `git diff [phase-start-commit]..HEAD` to see all
   changes. For re-reviews, scope to remediation commits.

7. **Lessons**:
   - `.context/praxis/lessons/index.yaml` for summaries.
   - `.context/praxis/lessons/refactors-replace.md` (Phase 2
     prescribed it for scd-2-1 and scd-2-2).
   - `.context/praxis/lessons/cross-source-schema-parity.md`
     (Phase 2 prescribed it for scd-2-3).

8. **Config**:
   `.context/praxis/config/commands.json` for validation commands
   (none apply to Phase 2's markdown-only deliverables, but record
   this in the Validation Results table).

9. **Deliverables themselves**: Read the four edited files in full
   before drafting findings:
   - `.frameworks/README.md`
   - `.claude/CLAUDE.md`
   - `.frameworks/praxis/routes.md`
   - `.frameworks/discovery/routes.md`

   The behavioural re-test you will name in Appendix A depends on
   understanding what the post-Phase-2 file states actually say.

10. **Phase 1 deliverables (still in scope structurally)**: Read
    `.claude/skills/praxis.md` and `.claude/skills/discovery.md`.
    Phase 2's behavioural re-test reuses Phase 1's invocations; the
    dispatch contract these skills encode is what the re-test is
    re-validating.

## How to Work

### Analysis Dimensions

Analyze all changes across these dimensions:

- **Refactors-replace discipline**: Did scd-2-1 and scd-2-2 delete
  and rewrite cleanly, without leaving deprecated markers,
  transitional shims, commented-out blocks, or "see new dispatch
  skill" pointers? The `refactors-replace` lesson is the contract;
  the evaluator's Q1 dimension caught one shape of failure, but
  this review catches the broader pattern (e.g., a transitional
  paragraph that names what was removed rather than what to do).
- **Cross-source-schema-parity discipline (scd-2-3)**: Are the
  rewritten opening paragraphs of the two `routes.md` files
  byte-symmetric except at the substitution-table locations? Run
  the side-by-side diff (see Appendix A guidance below).
- **Load-bearing cross-reference completeness**: Did Phase 2
  address all three load-bearing cross-references the spec
  identified (`.claude/CLAUDE.md:7`, `.frameworks/praxis/routes.md:3`,
  `.frameworks/discovery/routes.md:3`) AND the intro-paragraph
  clause in `.frameworks/README.md`? Did any unforeseen
  cross-reference inside `.frameworks/` survive? Run the
  Appendix B audit greps.
- **Surviving section preservation**: Are the sections the spec
  named as "preserved verbatim" actually byte-identical to their
  pre-edit form? Framework Registry in `.frameworks/README.md`;
  Framework and Context Convention in the same file; Project
  Pointers + Tools in `.claude/CLAUDE.md`; line-5 "Route files are
  lazily loaded" + catalogue bodies in both `routes.md` files.
- **CLAUDE.md line-count discipline**: Is `.claude/CLAUDE.md`
  within 19-23 lines? The user's "near-empty (project name +
  pointers only)" convention is the constraint; the evaluator's
  Phase S enforced it on iteration 1, but a review-fix or a
  retry could have re-expanded the file.
- **Assumption validation log audit**: Phase 2 was scoped to
  validate assumptions A2 ("`routes.md` files survive with only
  the line-3 cross-reference rewrite") and A4 ("No protocol
  dependencies beyond the three load-bearing cross-references").
  Confirm the spec.md's Assumption Validation Log has been
  updated where evidence supports a status change. An unchanged
  "Pending" row for an assumption that Phase 2's documentation
  steps SHOULD have validated is a Medium finding. The
  end-of-Phase-2 behavioural re-test (Appendix A) is the
  operational catch for the assumptions; the documentation steps'
  recording is the audit-trail catch.

### Task Design Assessment

For each of scd-2-1, scd-2-2, and scd-2-3, compare the task
author's stated intentions in `task-creation-result.md` against
the actual execution outcomes:

1. **Prompt effectiveness**: Did the generator produce what the
   task-creation reasoning intended?
2. **Prompt issues**: Were any generator struggles traceable to
   ambiguous, missing, or conflicting instructions? Cite specific
   friction from process reflections.
3. **Template catalogue usage**: Was the
   `skill-implementation.md` (with the
   `praxis-route-update.md`-flavour Sections-To-TOUCH discipline,
   plus `cross-source-schema-parity` for scd-2-3) the right
   pattern? Was `evaluator/prompt-markdown-only.md` the right
   choice for the three implementation tasks?
4. **Validations accuracy**: All three implementation tasks had
   empty `validations` arrays. Was this correct, or should
   mechanical checks have been included?

Findings from this assessment inform Section 3 of the report.

### Process Observations

Read all `process-reflection-*.md` files from each task's
`handoffs/` directory:

- `tasks/scd-2-1/handoffs/process-reflection-generator.md`
- `tasks/scd-2-1/handoffs/process-reflection-evaluator.md`
- `tasks/scd-2-1/handoffs/process-reflection-documentation.md`
- `tasks/scd-2-2/handoffs/process-reflection-generator.md`
- `tasks/scd-2-2/handoffs/process-reflection-evaluator.md`
- `tasks/scd-2-2/handoffs/process-reflection-documentation.md`
- `tasks/scd-2-3/handoffs/process-reflection-generator.md`
- `tasks/scd-2-3/handoffs/process-reflection-evaluator.md`
- `tasks/scd-2-3/handoffs/process-reflection-documentation.md`

Aggregate friction patterns across the nine reflections. Include
in Section 1's Process Observations subsection.

### Severity Categories

- **Critical (C)**: a behavioural-test regression — a Phase 1
  invocation (`/praxis create-spec`, `/discovery discovery
  wp-component-editor`, `/praxis` alone, `/discovery` alone,
  `/praxis fubar`) that previously worked now fails because of a
  Phase 2 deletion or rewrite; a load-bearing cross-reference
  surfaced during Appendix B's audit that points at the deleted
  protocol section; security vulnerabilities surfaced by the edits.
- **High (H)**: an incomplete load-bearing cross-reference sweep
  (e.g., a surviving "routing protocol" hit somewhere in
  `.frameworks/` or `.claude/`); a cross-source parity violation
  between the two `routes.md` opening paragraphs outside the
  substitution table; CLAUDE.md line-count outside 19-23;
  refactors-replace failure (a transitional shim, a deprecated
  marker, or a "previously..." sentence in any of the four edited
  files); a surviving section's byte-content drift (e.g.,
  Framework Registry rewritten incidentally).
- **Medium (M)**: pattern inconsistencies; an assumption
  validation log row that should have been updated but was left
  at `Pending`; documentation gaps where the post-edit prose
  could reasonably be misinterpreted; asymmetric clause
  preservation in scd-2-3's lockstep edit (one file keeps a
  clause the other dropped).
- **Low (L)**: style preferences; minor wording variations
  between the two `routes.md` opening paragraphs that the
  substitution table technically accounts for but read awkwardly.

### Lesson Alignment Verification

For each task with a non-empty `lessons` array:

- **scd-2-1**: prescribed `refactors-replace` (weight 4).
- **scd-2-2**: prescribed `refactors-replace` (weight 4).
- **scd-2-3**: prescribed `cross-source-schema-parity` (weight 5).

Three-step verification per lesson per task:

1. What was prescribed (the task's `lessons` array).
2. What the generator reported applying (progress session's
   `lessons_applied` field and `### Lessons Applied` narrative;
   the generator-result handoff's "Lessons applied" section).
3. What the code evidence shows (the post-edit file contents — no
   deprecated markers / transitional vocabulary for
   refactors-replace; cross-file byte-symmetry except at
   substitution-table locations for cross-source-schema-parity).

Flag discrepancies. Note where lessons were effective.

### Running Validation

Phase 2's deliverables are markdown only. No `npm run type-check`,
no `lint`, no `test`, no `build` applies. Record this in the
Validation Results table as "N/A — markdown-only phase".

### Recommendation Decision

After analysis, recommend one of:

- **APPROVE**: Phase 2's deliverables are sound; the three
  load-bearing cross-references and the `.frameworks/README.md`
  intro clause have all been swept; the behavioural re-test in
  Appendix A passes (or has in-deliverable protections that
  would make it pass); the cross-source parity between the two
  `routes.md` opening paragraphs holds; minor issues (if any)
  can be addressed later.
- **REQUEST_CHANGES**: Issues need to be fixed before Phase 3
  begins. A behavioural-re-test failure surfaced by Appendix A,
  or an unswept cross-reference surfaced by Appendix B, is the
  archetypal REQUEST_CHANGES trigger.
- **BLOCK**: Critical issues must be resolved immediately. A
  behavioural regression (Phase 1 invocation that previously
  worked no longer does) is the archetypal BLOCK trigger. Mark
  the most relevant task as `status: failed` in
  `tasks/index.yaml`.

## Output Format

Save the report to
`.context/praxis/specs/slash-command-dispatch/reviews/phase-2-review.md`.
If this is a re-review, save to
`.../reviews/phase-2-re-review.md` instead.

The report has three equally prominent sections, followed by Phase
2-specific appendices, then the final decision. Do not subordinate
any section to the others.

```markdown
# Code Review: slash-command-dispatch — Phase 2: Delete routing protocol

## Summary
[High-level overview of what changed and why]

## Re-Review Status
[Only include this section for re-reviews]

## Changes Overview
| File | Changes | Assessment |
|------|---------|------------|
| .frameworks/README.md | section deletion + intro clause edit | PASS/WARN/FAIL |
| .claude/CLAUDE.md | line-7 sentence rewrite | PASS/WARN/FAIL |
| .frameworks/praxis/routes.md | opening-paragraph rewrite | PASS/WARN/FAIL |
| .frameworks/discovery/routes.md | opening-paragraph rewrite | PASS/WARN/FAIL |

## Validation Results
| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | markdown-only phase |
| Lint | N/A | markdown-only phase |
| Tests | N/A | markdown-only phase |
| Build | N/A | markdown-only phase |
| Behavioural re-test | PASS/FAIL | see Appendix A |
| Cross-reference audit | PASS/FAIL | see Appendix B |

## What's Good
[Positive aspects]

---

## Section 1: Code Findings

### Critical (C)
[Behavioural-test regressions; load-bearing cross-references that
still point at deleted prose; security issues. Or "None."]

### High (H)
[Incomplete cross-reference sweeps; cross-source parity violations;
CLAUDE.md line-count drift; refactors-replace failures;
surviving-section byte drift. Or "None."]

### Medium (M)
[Pattern inconsistencies; assumption-log rows not updated;
documentation gaps; asymmetric clause preservation in scd-2-3.
Or "None."]

### Low (L)
[Style preferences; minor wording variations within
substitution-table tolerance. Or "None."]

### Process Observations

#### Common Friction Points
[Issues reported across the nine process reflections]

#### Effective Patterns
[Things that consistently went well]

#### Prompt Improvement Recommendations
[Specific prompt changes based on aggregated reflections]

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis
[For each task with prescribed lessons:
- scd-2-1: refactors-replace — prescribed, self-reported, code
  evidence (deleted prose contains no deprecated marker, no
  transitional shim, no commented-out block).
- scd-2-2: refactors-replace — same.
- scd-2-3: cross-source-schema-parity — prescribed, self-reported,
  code evidence (the two opening paragraphs are byte-symmetric
  except at substitution-table locations; the generator's handoff
  enumerated the substitution table and the differences match).]

### Suggested Actions
[Specific actionable suggestions, or "No new lessons recommended"
with rationale. Even a "none" outcome must appear as Section 2;
do not omit this section.]

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment
[Per-task assessment]

### Manifest Summary
| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| scd-2-1 | standard-pipeline.yaml | N | brief summary |
| scd-2-2 | standard-pipeline.yaml | N | brief summary |
| scd-2-3 | standard-pipeline.yaml | N | brief summary |

### Pattern Observations
[Customisation candidates, context removal candidates, etc., or
"No catalogue evolution recommended" with rationale.]

### Specific Recommendations
[Per recommendation: Template, Change, Evidence, Rationale,
Priority. Or "None — Phase 2 did not surface catalogue-evolution
candidates."]

---

## Phase 2-Specific Analyses

### Appendix A — Behavioural Re-Test Verification

Phase 2 ends with a re-run of Phase 1's behavioural smoke test:
the same five invocations that exercised the dispatch contract at
the end of Phase 1 must still succeed after the protocol deletion
and cross-reference rewrites. Regression in any invocation means
a load-bearing dependency was missed (A2 or A4 invalidation).

Because this review runs inside a subagent and cannot directly
open a new Claude Code session, your job in Appendix A is to NAME
each invocation, NAME the expected observable behaviour, and NAME
the in-deliverable evidence that the post-Phase-2 file state
still supports that behaviour. The human-decision step is the
surface that records the actual re-test outcome — your role is
to lay out the verification plan.

Record per-invocation:

| # | Invocation | Expected behaviour | Post-Phase-2 in-deliverable evidence | Predicted-regression mode |
|---|---|---|---|---|
| 1 | `/praxis create-spec` (fresh session) | Phase 1 dialogue of create-spec begins, no inference-layer interference. | `.claude/skills/praxis.md` dispatch branch still resolves `<route>` to `.frameworks/praxis/routes/<route>/SKILL.md`; no Phase 2 edit touched the dispatch skill. | A4: an unforeseen reference inside `.frameworks/praxis/routes/create-spec/SKILL.md` to the deleted protocol prose. |
| 2 | `/discovery discovery wp-component-editor` (fresh session) | Discovery orchestrator runs against the subject; no praxis routing leakage. | `.claude/skills/discovery.md` dispatch branch unchanged; `.frameworks/discovery/routes.md` opening paragraph names `/discovery` as the dispatch surface. | A4 (discovery side): unforeseen reference inside `.frameworks/discovery/routes/discovery/SKILL.md`. |
| 3 | `/praxis` alone (fresh session) | The praxis route catalogue is presented and Claude asks which route to invoke. | `.frameworks/praxis/routes.md` line 5 ("Route files are lazily loaded...") preserved; catalogue H2/H3 structure below line 5 byte-identical to pre-edit. | A2: the rewritten opening paragraph somehow disrupts the catalogue layout the empty-arg fallback reads. |
| 4 | `/discovery` alone (fresh session) | The discovery route catalogue is presented and Claude asks which route to invoke. | Same as row 3 for `.frameworks/discovery/routes.md`. The `## Status` H2 (which praxis does not have) should remain unchanged. | A2 (discovery side): same. |
| 5 | `/praxis fubar` (fresh session) | Fail-fast: catalogue presented + `fubar` reported as invalid; no autocomplete. | `.claude/skills/praxis.md` unknown-route branch unchanged. | Regression in the dispatch skill itself — unlikely since Phase 2 did not edit the skills, but confirm. |

For each row, the reviewer's report should record:

- Whether the post-Phase-2 file state matches the
  "in-deliverable evidence" column (cite specific files and line
  ranges).
- Whether the predicted-regression mode has any structural
  in-file evidence (e.g., does `.frameworks/praxis/routes.md`
  contain any post-edit content that could disrupt the catalogue
  layout that row 3's empty-arg fallback reads?).

A regression that surfaces structurally in the file state is a
Critical finding (Recommendation: BLOCK). A regression that the
file state does not explain (the file is consistent but the
invocation might still fail because of a harness-level issue) is
a Critical finding that recommends BLOCK pending fresh-session
verification.

A clean structural state across all five rows is the
in-deliverable evidence that justifies APPROVE pending the human's
fresh-session re-test.

### Appendix B — Three Cross-Reference Audit

Independent audit that Phase 2 swept all three load-bearing
cross-references the spec identified, plus the
`.frameworks/README.md` intro-paragraph clause. Run:

```
cd /data/projects/wp-component-editor/ && rg -ni 'routing protocol' .frameworks/README.md .claude/CLAUDE.md .frameworks/praxis/routes.md .frameworks/discovery/routes.md
cd /data/projects/wp-component-editor/ && rg -n 'pointed here' .frameworks/
cd /data/projects/wp-component-editor/ && rg -n 'Route files are lazily loaded' .frameworks/
cd /data/projects/wp-component-editor/ && rg -n '/praxis' .claude/CLAUDE.md
cd /data/projects/wp-component-editor/ && rg -n '/discovery' .claude/CLAUDE.md
cd /data/projects/wp-component-editor/ && rg -n '^## Framework Registry' .frameworks/README.md
cd /data/projects/wp-component-editor/ && rg -n '^## Framework and Context Convention' .frameworks/README.md
cd /data/projects/wp-component-editor/ && wc -l .claude/CLAUDE.md
```

Expected:

| Check | Expected | Actual | Pass/Fail |
|---|---|---|---|
| `routing protocol` (case-insensitive) across the four edited files | zero hits | ? | ? |
| `pointed here` across `.frameworks/` | zero hits | ? | ? |
| `Route files are lazily loaded` across `.frameworks/` | exactly two hits (one per framework) | ? | ? |
| `/praxis` in `.claude/CLAUDE.md` | at least one hit | ? | ? |
| `/discovery` in `.claude/CLAUDE.md` | at least one hit | ? | ? |
| `^## Framework Registry` in `.frameworks/README.md` | one hit | ? | ? |
| `^## Framework and Context Convention` in `.frameworks/README.md` | one hit | ? | ? |
| `wc -l .claude/CLAUDE.md` | between 19 and 23 inclusive | ? | ? |

Then perform a broader scan across `.frameworks/` for any
surviving inference-layer vocabulary the spec did not explicitly
enumerate:

```
cd /data/projects/wp-component-editor/ && rg -ni 'dispatch protocol|four-case|routing protocol' .frameworks/
cd /data/projects/wp-component-editor/ && rg -ni 'dispatch protocol|four-case|routing protocol' .claude/CLAUDE.md
```

Hits are findings. The narrow grep above runs against only the
four files Phase 2 edited; this broader grep catches drift the
spec did not anticipate (an A4 invalidation that surfaces during
review rather than during deletion).

Independent cross-source parity check for scd-2-3:

```
cd /data/projects/wp-component-editor/ && diff <(sed -n '3p' .frameworks/praxis/routes.md) <(sed -n '3p' .frameworks/discovery/routes.md)
```

Walk every difference. Classify each as:

- **Expected substitution** (praxis ↔ discovery, /praxis ↔
  /discovery, Praxis ↔ Discovery at sentence start) — fine.
- **Parity violation** — anything else. Record as a High finding.

The aim of this independent re-audit is to catch any parity
violation the scd-2-3 evaluator missed.

| Hunk | Classification | Notes |
|---|---|---|
| ... | Expected substitution / Parity violation | brief |

---

## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK

[Rationale]

- **APPROVE**: Phase 2's deliverables sweep all three load-bearing
  cross-references plus the intro clause; the in-deliverable
  evidence for Appendix A's five behavioural invocations is sound;
  the cross-source parity for scd-2-3 holds; minor issues (if any)
  can be addressed later.
- **REQUEST_CHANGES**: Issues need to be fixed before Phase 3.
- **BLOCK**: Critical issues must be resolved before any further
  work — e.g., the Appendix B broader-grep audit surfaced a
  surviving "routing protocol" reference, or the Appendix A
  in-deliverable evidence shows a structural regression risk
  that fresh-session re-test is highly likely to confirm.
```

# Review — scd-1-review: Phase 1 review

You are conducting a phase review of Phase 1 of the
`slash-command-dispatch` spec. Phase 1 introduced two new dispatch
skills:

- `.claude/skills/praxis.md` (authored by scd-1-1)
- `.claude/skills/discovery.md` (authored by scd-1-2)

These skills are the deterministic dispatch boundary that the rest of
the spec depends on. Phase 2 will delete the routing-protocol prose;
Phase 3 will sweep stale slash-command references. Both downstream
phases depend on Phase 1's dispatch surface working in practice.

This review adapts `.context/praxis/templates/review/phase-review.md`.
The three-section spine (Section 1 Code Findings / Section 2 Lesson
Recommendations / Section 3 Template Catalogue Recommendations) is
NON-NEGOTIABLE. Phase 1-specific concerns are layered as appendices
after Section 3 and before the final Recommendation, per the canonical
phase-review adaptation pattern.

## Working Directory

```
/data/projects/wp-component-editor/
```

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep`
from Bash. Use the Grep tool (ripgrep under the hood) or call `rg`
directly. For literal-brace or other regex-metacharacter searches, use
`rg -F`.

## Context

You are reviewing phase `1` of spec `slash-command-dispatch`. The spec
directory is at
`.context/praxis/specs/slash-command-dispatch/`.

### Context Loading Procedure

Load context in this order:

1. **Task index**:
   `.context/praxis/specs/slash-command-dispatch/tasks/index.yaml`.
   Identify all tasks belonging to phase `1`: scd-1-1, scd-1-2, and this
   review task. Note their statuses, complexity, deviations, and
   `lessons` fields.

2. **Progress sessions**:
   `.context/praxis/specs/slash-command-dispatch/progress/index.yaml`.
   Filter the `sessions` array for entries whose `task_id` matches any
   task in Phase 1. Read every matching session `.md` file to get the
   full narrative.

3. **Task-creation handoffs**: For each of scd-1-1 and scd-1-2, read
   `tasks/{task-id}/handoffs/task-creation-result.md`. These tell you
   what the task author intended; compare against actual execution.

4. **Previous review check**: Glob
   `.context/praxis/specs/slash-command-dispatch/reviews/phase-1-review.md`
   and `.../reviews/phase-1-re-review.md`. If a previous report exists,
   this is a re-review (verification pass after remediation). Read the
   previous report. Filter progress for `type: review-fix` sessions
   related to Phase 1.

5. **Git history**: `git log --oneline` to find the phase's commits. The
   scd-1-1 and scd-1-2 commits are the implementation commits; any
   review-fix commits are remediation.

6. **Git diff**: `git diff [phase-start-commit]..HEAD` to see all
   changes. For re-reviews, scope to remediation commits.

7. **Lessons**:
   - `.context/praxis/lessons/index.yaml` for summaries.
   - `.context/praxis/lessons/conversational-vs-autonomous.md` (Phase 1
     prescribed it for both tasks).
   - `.context/praxis/lessons/handoff-runtime-read.md` (Phase 1
     prescribed it for scd-1-2).
   - `.context/praxis/lessons/cross-source-schema-parity.md` (in play
     for scd-1-2 even though not prescribed explicitly — the
     cross-source parity contract is the operative discipline).

8. **Config**:
   `.context/praxis/config/commands.json` for validation commands (none
   apply to Phase 1's markdown-only deliverables, but record this in
   the Validation Results table).

9. **Deliverables themselves**: Read both
   `.claude/skills/praxis.md` and `.claude/skills/discovery.md` in full
   before drafting findings. The behavioural test you will run depends
   on understanding what the skills actually instruct.

## How to Work

### Analysis Dimensions

Analyze all changes across these dimensions:

- **Dispatch contract correctness**: Do the two skills correctly
  implement the three-branch contract (dispatch / empty-arg /
  unknown-route-fail-fast)? Are the three anti-inference directives
  ("do not preload", "do not summarise", "do not insert clarifying
  questions") present verbatim in both files?
- **Cross-source parity**: Are the two files byte-symmetric except for
  the named substitutions (framework name, route paths, description's
  framework reference)? Run a side-by-side diff (see Appendix B
  below).
- **Self-containment**: Does each skill make sense without external
  context? Could a new Claude session reading either skill cold
  understand the dispatch contract?
- **Tone / framing**: Are the skills terse and prescriptive (as prompts
  to Claude at dispatch time), not didactic (as documentation for a
  human reader)?
- **Pattern consistency**: Do the frontmatter blocks follow the
  established `.claude/skills/agent-browser/SKILL.md` shape? Is the
  YAML well-formed?
- **Assumption validation log audit**: Phase 1 was scoped to validate
  assumptions A1, A3, and A5. Confirm the spec.md's Assumption
  Validation Log has been updated where evidence supports a status
  change. An unchanged "Pending" row for an assumption that the
  behavioural test in Appendix A confirms is a Medium finding.

### Task Design Assessment

For each of scd-1-1 and scd-1-2, compare the task author's stated
intentions in `task-creation-result.md` against the actual execution
outcomes:

1. **Prompt effectiveness**: Did the generator produce what the
   task-creation reasoning intended?
2. **Prompt issues**: Were any generator struggles traceable to
   ambiguous, missing, or conflicting instructions? Cite specific
   friction from process reflections.
3. **Template catalogue usage**: Was `generator/skill-implementation.md`
   the right pattern for both tasks? Was
   `evaluator/prompt-markdown-only.md` the right choice for the
   markdown-only validations?
4. **Validations accuracy**: Both tasks had empty `validations` arrays.
   Was this correct, or should mechanical checks have been included?

Findings from this assessment inform Section 3 of the report.

### Process Observations

Read all `process-reflection-*.md` files from each task's `handoffs/`
directory:

- `tasks/scd-1-1/handoffs/process-reflection-generator.md`
- `tasks/scd-1-1/handoffs/process-reflection-evaluator.md`
- `tasks/scd-1-1/handoffs/process-reflection-documentation.md`
- `tasks/scd-1-2/handoffs/process-reflection-generator.md`
- `tasks/scd-1-2/handoffs/process-reflection-evaluator.md`
- `tasks/scd-1-2/handoffs/process-reflection-documentation.md`

Aggregate friction patterns across the six reflections. Include in
Section 1's Process Observations subsection.

### Severity Categories

- **Critical (C)**: behavioural test failures (any dispatch invocation
  exhibits inference-layer interference); cross-source parity
  violations that affect dispatch correctness (e.g., a path pointing at
  the wrong framework); security vulnerabilities (the skill body
  enables a command-injection or path-traversal vector that the
  dispatch contract did not anticipate).
- **High (H)**: a missing anti-inference directive; a misformed
  YAML frontmatter; a structural deviation between the two skills that
  is not named in the substitution table.
- **Medium (M)**: pattern inconsistencies; an assumption validation log
  row that should have been updated but was left at `Pending`;
  documentation gaps where the skill body could reasonably be
  misinterpreted.
- **Low (L)**: style preferences; minor wording differences between
  the two skills' descriptions that do not break parity.

### Lesson Alignment Verification

For each task with a non-empty `lessons` array:

- **scd-1-1**: prescribed `conversational-vs-autonomous` (weight 4).
- **scd-1-2**: prescribed `conversational-vs-autonomous` (weight 4) and
  `handoff-runtime-read` (weight 5).

Three-step verification per lesson per task:

1. What was prescribed (the task's `lessons` array).
2. What the generator reported applying (progress session's
   `lessons_applied` field and `### Lessons Applied` narrative; the
   generator-result handoff's "Lessons applied" section).
3. What the code evidence shows (the dispatch skill body itself — does
   it embed direct prompt content without subagent spawning? does it
   reference the live `.claude/skills/praxis.md` shape rather than the
   task prompt's paraphrase?).

Flag discrepancies. Note where lessons were effective.

### Running Validation

Phase 1's deliverables are markdown only. No `npm run type-check`, no
`lint`, no `test`, no `build` applies. Record this in the Validation
Results table as "N/A — markdown-only phase".

### Recommendation Decision

After analysis, recommend one of:

- **APPROVE**: Phase 1's deliverables are sound; the dispatch contract
  is correctly implemented; the behavioural smoke test in Appendix A
  passes; minor issues (if any) can be addressed later.
- **REQUEST_CHANGES**: Issues need to be fixed before Phase 2 begins.
  If A1's inference-layer interference is observed, this is the right
  verdict — Phase 1's whole point was eliminating that interference.
- **BLOCK**: Critical issues must be resolved immediately. Mark the
  most relevant task as `status: failed` in `tasks/index.yaml`.

## Output Format

Save the report to
`.context/praxis/specs/slash-command-dispatch/reviews/phase-1-review.md`.
If this is a re-review, save to
`.../reviews/phase-1-re-review.md` instead.

The report has three equally prominent sections, followed by Phase
1-specific appendices, then the final decision. Do not subordinate any
section to the others.

```markdown
# Code Review: slash-command-dispatch — Phase 1: Author dispatch skills

## Summary
[High-level overview of what changed and why]

## Re-Review Status
[Only include this section for re-reviews]

## Changes Overview
| File | Changes | Assessment |
|------|---------|------------|
| .claude/skills/praxis.md | new file | PASS/WARN/FAIL |
| .claude/skills/discovery.md | new file | PASS/WARN/FAIL |

## Validation Results
| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | markdown-only phase |
| Lint | N/A | markdown-only phase |
| Tests | N/A | markdown-only phase |
| Build | N/A | markdown-only phase |
| Behavioural smoke test | PASS/FAIL | see Appendix A |

## What's Good
[Positive aspects]

---

## Section 1: Code Findings

### Critical (C)
[Behavioural test failures; cross-source parity violations affecting
dispatch correctness; security issues. Or "None."]

### High (H)
[Missing anti-inference directives; YAML frontmatter issues; structural
deviations between the two skills outside the substitution table. Or
"None."]

### Medium (M)
[Pattern inconsistencies; assumption-log rows not updated; documentation
gaps. Or "None."]

### Low (L)
[Style preferences; minor wording differences. Or "None."]

### Process Observations

#### Common Friction Points
[Issues reported across the six process reflections]

#### Effective Patterns
[Things that consistently went well]

#### Prompt Improvement Recommendations
[Specific prompt changes based on aggregated reflections]

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis
[For each task with prescribed lessons:
- scd-1-1: conversational-vs-autonomous — prescribed, self-reported,
  code evidence.
- scd-1-2: conversational-vs-autonomous — same.
- scd-1-2: handoff-runtime-read — prescribed, self-reported, code
  evidence (did the generator runtime-read scd-1-1's deliverable?
  the process-reflection's predecessor_reads field should name
  scd-1-1).]

### Suggested Actions
[Specific actionable suggestions, or "No new lessons recommended" with
rationale. Even a "none" outcome must appear as Section 2; do not omit
this section.]

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment
[Per-task assessment]

### Manifest Summary
| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| scd-1-1 | standard-pipeline.yaml | N | brief summary |
| scd-1-2 | standard-pipeline.yaml | N | brief summary |

### Pattern Observations
[Customisation candidates, context removal candidates, etc., or "No
catalogue evolution recommended" with rationale.]

### Specific Recommendations
[Per recommendation: Template, Change, Evidence, Rationale, Priority.
Or "None — Phase 1 did not surface catalogue-evolution candidates."]

---

## Phase 1-Specific Analyses

### Appendix A — Behavioural Smoke Test Verification

This appendix operationalises the spec's load-bearing Phase 1
verification. The spec's Testing Strategy section names five
invocations that exercise the dispatch contract end-to-end. Each must
be invoked from a FRESH Claude Code session (i.e., not within the
current review subagent's session) so the harness's dispatch surface is
exercised, not the in-context skill prompt.

Because this review runs inside a subagent and cannot directly open a
new Claude Code session, your job in Appendix A is to NAME each
invocation, NAME the expected observable behaviour, and NAME the
verification surface (what the human will see at the slash-command
boundary). The orchestrator's human-decision step is the surface that
records the actual smoke-test outcome — your role is to lay out the
test plan so the human knows what to look for and to capture any
predicted-failure modes that should be tested explicitly.

Record per-invocation:

| # | Invocation | Expected behaviour | Predicted-failure mode to watch for |
|---|---|---|---|
| 1 | `/praxis create-spec` (fresh session) | The create-spec route's Phase 1 dialogue begins immediately with no protocol-layer interference. | A1: inference layer interpolates a "should I check if this is praxis or ordinary work" question; OR the harness summarises the route file rather than reading it. |
| 2 | `/discovery discovery wp-component-editor` (fresh session) | The discovery orchestrator runs against the `wp-component-editor` subject; no praxis route is invoked. | A3: mis-routing of discovery into praxis; OR the subject-id arg is not relayed verbatim. |
| 3 | `/praxis` alone (fresh session) | The praxis route catalogue is presented and Claude asks which route to invoke. | A5: empty-arg fallback guesses a route based on recent context instead of asking. |
| 4 | `/discovery` alone (fresh session) | The discovery route catalogue is presented and Claude asks which route to invoke. | A5 (discovery side): same failure mode. |
| 5 | `/praxis fubar` (fresh session) | Fail-fast: the praxis route catalogue is presented and Claude reports that `fubar` is not a valid route. | Autocomplete: Claude silently dispatches to the closest matching route (e.g., `audit` or `pause`). |

For each row, the reviewer's report should ALSO record whether the
deliverable's body contains the directive that protects against the
predicted-failure mode. Concretely:

- Row 1: the dispatch branch's anti-inference directives ("do not
  preload", "do not summarise", "do not insert clarifying questions")
  are present in `.claude/skills/praxis.md`. Cite the relevant lines.
- Row 2: the dispatch skill's resolved path is
  `.frameworks/discovery/...`, not `.frameworks/praxis/...`. Cite the
  relevant lines in `.claude/skills/discovery.md`.
- Row 3: the empty-arg branch in `.claude/skills/praxis.md` instructs
  Claude to ASK the user. Cite the relevant lines.
- Row 4: same in `.claude/skills/discovery.md`.
- Row 5: the unknown-route branch in `.claude/skills/praxis.md`
  instructs Claude to STOP, not to autocomplete. Cite the relevant
  lines.

A directive present in the deliverable but the smoke test still fails
is A1/A3/A5 invalidation — fundamental, surfacing a discrepancy between
the dispatch skill's prompt-layer directive and the harness's actual
dispatch behaviour. Surface as Critical and recommend the human-decision
step BLOCK on this finding.

A directive ABSENT from the deliverable is an authoring failure for
scd-1-1 or scd-1-2 (the evaluator should have caught it; that is a High
finding against the evaluator's Phase Q coverage as well as a Critical
finding against the dispatch skill itself).

### Appendix B — Cross-Source Parity Re-Audit

Independent verification of scd-1-2's evaluator's Phase P cross-source
parity check. Run:

```
cd /data/projects/wp-component-editor/ && diff .claude/skills/praxis.md .claude/skills/discovery.md
```

Walk every diff hunk and classify each as:

- **Expected substitution** (framework name, route paths, description
  framework reference) — fine.
- **Parity violation** — anything else. Record as a High finding.

The aim of this independent re-audit is to catch any parity violation
the scd-1-2 evaluator missed. The evaluator runs at iter-N+1 boundaries
and may have approved a parity claim that the generator's
Acceptance Reasoning enumerated correctly but the file did not. Your
diff is the final structural check.

Record the diff outcome explicitly:

| Hunk | Classification | Notes |
|---|---|---|
| ... | Expected substitution / Parity violation | brief |

---

## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK

[Rationale]

- **APPROVE**: Phase 1's deliverables implement the dispatch contract
  correctly; the cross-source parity holds; the predicted-failure
  modes for the behavioural smoke test all have in-deliverable
  protections; minor issues (if any) can be addressed later.
- **REQUEST_CHANGES**: Issues need to be fixed before Phase 2.
- **BLOCK**: Critical issues must be resolved before any further work.
```

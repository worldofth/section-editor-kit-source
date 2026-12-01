# Review Fix — scd-1-review: Phase 1 review-fix

This step remediates findings approved by the human-decision step for
the Phase 1 review. Read the review report and the human-decision
handoff first; the human-decision handoff's scoping is the contract —
do NOT re-ask the human about scope at this point. (There is a
documented semantic drift between this template's original framing,
which assumed it would do its own scoping, and the actual pipeline
where the human-decision step owns scoping. The orchestrator passes
the human-decision handoff to this step at dispatch time; honour its
recorded decisions.)

## Working Directory

```
/data/projects/wp-component-editor/
```

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep`
from Bash. Use the Grep tool or call `rg` directly. For literal-brace
or other regex-metacharacter searches, use `rg -F`.

## Context

The review report is at
`.context/praxis/specs/slash-command-dispatch/reviews/phase-1-review.md`
within spec `slash-command-dispatch` at
`.context/praxis/specs/slash-command-dispatch/`.

### Context Loading Procedure

1. **Review report**:
   `.context/praxis/specs/slash-command-dispatch/reviews/phase-1-review.md`.
   Parse all findings by severity prefix (`C{n}`, `H{n}`, `M{n}`,
   `L{n}`). Parse Section 2 (Lesson Recommendations) and Section 3
   (Template Catalogue Recommendations). Also read Appendix A
   (Behavioural Smoke Test Verification) and Appendix B (Cross-Source
   Parity Re-Audit) for context on Phase 1-specific findings.

2. **Human-decision handoff**:
   `tasks/scd-1-review/handoffs/human-decision-result.md`. This carries
   the human's verdicts: which code findings to fix, which lesson
   changes to apply, which template catalogue changes to apply, and
   any per-finding instructions (e.g., "fix all except L3", "address
   H1 with approach X").

3. **Lessons index**:
   `.context/praxis/lessons/index.yaml`.

4. **Task index**:
   `.context/praxis/specs/slash-command-dispatch/tasks/index.yaml`.

5. **Config**:
   `.context/praxis/config/commands.json`.

## How to Work

### Step 1: Read the Human-Decision Handoff

The human-decision handoff names the scope of remediation. Do NOT
present findings again or re-ask the human — the human has already
decided. Read the handoff and proceed.

### Step 2: Assess Complexity

For Phase 1's likely findings (dispatch contract gaps, anti-inference
directive omissions, cross-source parity drift), the deliverables are
small markdown files and fixes are likely INLINE rather than
TASK-CREATION-shaped. Use these thresholds:

**Inline fix** (default for Phase 1 likely findings):
- The scoped findings affect 5 or fewer files total.
- No tests need to be rewritten (Phase 1 has no tests).
- No architectural changes — the fix is a correction within the
  existing dispatch skill body.
- 1-3 findings in scope.

**Task creation** (default when inline would be risky or large):
- 4+ findings in scope, or affects 6+ files.
- Findings require rewriting tests or adding new test coverage.
- Findings require architectural changes.

**Sub-phase creation** (default when the work is too large for a single
task):
- Findings decompose into multiple interdependent tasks requiring
  their own review cycle.

For Phase 1, inline is the expected default unless the smoke test
surfaced a fundamental harness-level invalidation of A1, A3, or A5 —
in which case the issue is not a code fix but a spec-level rethink and
should escalate as a BLOCK rather than be remediated here.

Present the assessment with rationale, showing which path you
recommend for which findings. The human-decision handoff is the
ultimate authority; if you cannot determine the path from it, ask the
human inline.

Lesson recommendation changes and template catalogue updates are
always applied inline regardless of the code-fix path. They are
metadata edits, not code changes.

### Step 3: Execute (Inline Path)

For each scoped finding:

1. Read the affected file(s) — likely `.claude/skills/praxis.md` and/or
   `.claude/skills/discovery.md`.
2. Make the targeted fix that addresses the finding.
3. Fixes must REPLACE the problematic content, not add workarounds.
   When the review identifies a missing directive, ADD the directive
   in the right structural position; do not add a footnote or a
   compatibility comment.
4. If the fix affects only one of the two skills but the change
   should propagate to both (cross-source parity), apply the matching
   change to the sibling immediately. The two skills MUST stay
   byte-symmetric except for the named substitutions.

After applying inline fixes:

### Step 3a: Apply Template Catalogue Changes

For each approved template catalogue recommendation:

- **Pattern additions**: Write the new pattern description to the
  relevant template file or create a new section in the catalogue.
- **Pattern modifications**: Edit the existing pattern description in
  the template. Replace the old description entirely.
- **Pattern deprecations**: Remove the pattern with a brief note.

After applying each change, run the verification checklist from the
template:

- Every file under `templates/` that is tracked has either a
  subsection in `composition-diagram.md` or is a sub-component.
- Every subsection in `composition-diagram.md` points to a file that
  exists.
- The Template Reference list agrees with the per-category
  subsections.

### Step 3b: Apply Lesson Changes

- **Weight adjustments**: Edit `.context/praxis/lessons/index.yaml`'s
  `weight` field on the relevant entry.
- **Summary rewrites**: Edit `index.yaml`'s `summary` field; edit the
  corresponding `lessons/{id}.md` detail file if the summary section
  needs updating.
- **Deprecation**: Remove the entry from `index.yaml`, delete the
  `lessons/{id}.md` file, decrement `total_lessons`.
- **New lessons**: Write `lessons/{id}.md` first, then Edit
  `lessons/index.yaml` to append the entry and increment
  `total_lessons` (two-step pattern).

Note: the `deterministic-dispatch-vs-dynamic-execution` lesson is
explicitly scoped to Phase 3 (scd-3-2 authors it). Do NOT author it
here, even if the Phase 1 review recommended it — Phase 3 is the
right home and authoring it here duplicates Phase 3's scope.

### Step 4: Validation

Phase 1 deliverables are markdown only. No type-check, lint, test, or
build applies. If the review-fix touched any source-code file
(unexpected for Phase 1), run the relevant validation commands from
`.context/praxis/config/commands.json` and fix any errors.

If the review-fix is markdown-only (the expected case), run the same
behavioural smoke test the review report's Appendix A names:

1. `/praxis create-spec` (fresh session)
2. `/discovery discovery wp-component-editor` (fresh session)
3. `/praxis` alone
4. `/discovery` alone
5. `/praxis fubar` (fresh session)

Record the smoke-test outcomes in your handoff. The smoke-test is the
load-bearing validation for review-fix on Phase 1; "all five passed"
is the success criterion.

### Step 5: Progress Documentation Setup

The documentation step runs after this step and will write the progress
session. Your job is to provide enough information in your
review-fix-result handoff that the documentation agent can record the
session faithfully. Include:

- Which findings were addressed (by ID and description).
- The specific files touched and the nature of the change in each.
- Cross-source parity changes (where one skill was edited, the sibling
  was edited symmetrically).
- Smoke-test outcomes per the five invocations.
- Lesson changes applied (if any).
- Template catalogue changes applied (if any).
- Any deferred findings (the human explicitly skipped).

### Step 6: Do Not Commit

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, `git
rebase`, or any other state-changing git command. The orchestrator
handles the commit after the documentation step returns. Read-only git
commands (`git status`, `git diff`, `git log`) ARE allowed and are
useful for surfacing what changed.

### Recommend Re-Review

After fixes are complete, recommend running a phase re-review to
verify the remediation. The re-review's first job is to confirm the
smoke test now passes for any invocation that failed at the original
review.

## Output Format

### Inline Execution Output

The handoff artifact is the set of code changes plus a structured
summary the documentation step will use. Use this shape for the
handoff:

```markdown
# Review Fix: Phase 1

## Findings Addressed
| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| H1: description | High | Fixed | what was changed |
| M2: description | Medium | Fixed | what was changed |

## Deferred Findings
| Finding | Severity | Reason |
|---------|----------|--------|
| L3: description | Low | Human chose to skip |

## Cross-Source Parity Verification
- Diff of .claude/skills/praxis.md vs .claude/skills/discovery.md after
  fixes: clean / N hunks remaining (each classified)

## Behavioural Smoke Test Outcomes (post-fix)
| # | Invocation | Outcome | Notes |
|---|---|---|---|
| 1 | /praxis create-spec | PASS / FAIL | brief |
| 2 | /discovery discovery wp-component-editor | PASS / FAIL | brief |
| 3 | /praxis (empty) | PASS / FAIL | brief |
| 4 | /discovery (empty) | PASS / FAIL | brief |
| 5 | /praxis fubar | PASS / FAIL | brief |

## Lesson Changes Applied
- [list lesson index changes made, or "None"]

## Template Catalogue Changes Applied
- [list pattern additions/modifications/deprecations, or "None"]
- Composition diagram sync: [describe how
  templates/composition-diagram.md was updated, or "reviewed, no
  changes needed"]

## Recommendations
- Re-review: recommended / not needed
- Follow-on tasks: [list any follow-on tasks the documentation step
  should record, or "None"]
```

### Task Creation Output (if used)

If the assessment recommended task creation rather than inline:
follow the standard task-creation path in
`.context/praxis/templates/review/review-fix.md`. For Phase 1, task
creation is unexpected — flag if you find yourself in that path.

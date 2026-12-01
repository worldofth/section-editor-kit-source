# Review Fix — scd-2-review: Phase 2 review-fix

This step remediates findings approved by the human-decision step
for the Phase 2 review. Read the review report and the
human-decision handoff first; the human-decision handoff's
scoping is the contract — do NOT re-ask the human about scope at
this point. (There is a documented semantic drift between this
template's original framing, which assumed it would do its own
scoping, and the actual pipeline where the human-decision step
owns scoping. The orchestrator passes the human-decision handoff
to this step at dispatch time; honour its recorded decisions.)

## Working Directory

```
/data/projects/wp-component-editor/
```

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke
`grep` from Bash. Use the Grep tool or call `rg` directly. For
literal-brace or other regex-metacharacter searches, use `rg -F`.

## Context

The review report is at
`.context/praxis/specs/slash-command-dispatch/reviews/phase-2-review.md`
within spec `slash-command-dispatch` at
`.context/praxis/specs/slash-command-dispatch/`.

### Context Loading Procedure

1. **Review report**:
   `.context/praxis/specs/slash-command-dispatch/reviews/phase-2-review.md`.
   Parse all findings by severity prefix (`C{n}`, `H{n}`, `M{n}`,
   `L{n}`). Parse Section 2 (Lesson Recommendations) and Section 3
   (Template Catalogue Recommendations). Also read Appendix A
   (Behavioural Re-Test Verification) and Appendix B (Three
   Cross-Reference Audit) for context on Phase 2-specific findings.

2. **Human-decision handoff**:
   `tasks/scd-2-review/handoffs/human-decision-result.md`. This
   carries the human's verdicts: which code findings to fix, which
   lesson changes to apply, which template catalogue changes to
   apply, and any per-finding instructions.

3. **Lessons index**:
   `.context/praxis/lessons/index.yaml`.

4. **Task index**:
   `.context/praxis/specs/slash-command-dispatch/tasks/index.yaml`.

5. **Config**:
   `.context/praxis/config/commands.json`.

## How to Work

### Step 1: Read the Human-Decision Handoff

The human-decision handoff names the scope of remediation. Do NOT
present findings again or re-ask the human — the human has
already decided. Read the handoff and proceed.

### Step 2: Assess Complexity

Phase 2's likely findings are protocol-deletion incompleteness
(an unswept cross-reference), refactors-replace failures (a
deprecated marker or transitional shim slipped in), cross-source
parity drift between the two `routes.md` opening paragraphs, or a
surviving section drifting from its pre-edit form. The
deliverables are four edited markdown files; fixes are likely
INLINE rather than TASK-CREATION-shaped. Use these thresholds:

**Inline fix** (default for Phase 2 likely findings):
- The scoped findings affect 5 or fewer files total.
- No tests need to be rewritten (Phase 2 has no tests).
- No architectural changes — the fix is a correction within the
  already-edited files (or a missed cross-reference in a file
  Phase 3 will sweep anyway).
- 1-3 findings in scope.

**Task creation** (default when inline would be risky or large):
- 4+ findings in scope, or affects 6+ files.
- Findings require rewriting tests or adding new test coverage.
- Findings require architectural changes.

**Sub-phase creation** (default when the work is too large for a
single task):
- Findings decompose into multiple interdependent tasks
  requiring their own review cycle.

For Phase 2, inline is the expected default unless the
behavioural re-test surfaced a fundamental harness-level
invalidation of A2 or A4 — in which case the issue is not a code
fix but a spec-level rethink and should escalate as a BLOCK
rather than be remediated here.

Present the assessment with rationale, showing which path you
recommend for which findings. The human-decision handoff is the
ultimate authority; if you cannot determine the path from it,
ask the human inline.

Lesson recommendation changes and template catalogue updates are
always applied inline regardless of the code-fix path. They are
metadata edits, not code changes.

### Step 3: Execute (Inline Path)

For each scoped finding:

1. Read the affected file(s) — likely one of
   `.frameworks/README.md`, `.claude/CLAUDE.md`,
   `.frameworks/praxis/routes.md`, or
   `.frameworks/discovery/routes.md` (the four files Phase 2
   edited). If Appendix B's broader grep surfaced a file outside
   those four, the fix may touch that file too.
2. Make the targeted fix that addresses the finding.
3. Fixes must REPLACE the problematic content, not add
   workarounds. When the review identifies a missed cross-reference,
   delete or rewrite it (do not annotate it with a comment).
   When the review identifies a refactors-replace failure (a
   deprecated marker that slipped in), remove the marker — do not
   add a "// TODO: remove" comment.
4. If the fix affects only one of the two `routes.md` files but
   the change should propagate to both (cross-source parity for
   scd-2-3), apply the matching change to the sibling
   immediately. The two opening paragraphs MUST stay byte-symmetric
   except for the named substitutions.

After applying inline fixes:

### Step 3a: Apply Template Catalogue Changes

For each approved template catalogue recommendation:

- **Pattern additions**: Write the new pattern description to
  the relevant template file or create a new section in the
  catalogue.
- **Pattern modifications**: Edit the existing pattern
  description in the template. Replace the old description
  entirely.
- **Pattern deprecations**: Remove the pattern with a brief note.

After applying each change, run the verification checklist from
the template:

- Every file under `templates/` that is tracked has either a
  subsection in `composition-diagram.md` or is a sub-component.
- Every subsection in `composition-diagram.md` points to a file
  that exists.
- The Template Reference list agrees with the per-category
  subsections.

### Step 3b: Apply Lesson Changes

- **Weight adjustments**: Edit
  `.context/praxis/lessons/index.yaml`'s `weight` field on the
  relevant entry.
- **Summary rewrites**: Edit `index.yaml`'s `summary` field;
  edit the corresponding `lessons/{id}.md` detail file if the
  summary section needs updating.
- **Deprecation**: Remove the entry from `index.yaml`, delete
  the `lessons/{id}.md` file, decrement `total_lessons`.
- **New lessons**: Write `lessons/{id}.md` first, then Edit
  `lessons/index.yaml` to append the entry and increment
  `total_lessons` (two-step pattern).

Note: the `deterministic-dispatch-vs-dynamic-execution` lesson
is explicitly scoped to Phase 3 (scd-3-2 authors it). Do NOT
author it here, even if the Phase 2 review recommended it —
Phase 3 is the right home.

### Step 4: Validation

Phase 2 deliverables are markdown only. No type-check, lint,
test, or build applies. If the review-fix touched any
source-code file (unexpected for Phase 2), run the relevant
validation commands from `.context/praxis/config/commands.json`
and fix any errors.

If the review-fix is markdown-only (the expected case), re-run
the same behavioural re-test the review report's Appendix A
names AND the cross-reference audit Appendix B names:

Re-test (Appendix A):
1. `/praxis create-spec` (fresh session)
2. `/discovery discovery wp-component-editor` (fresh session)
3. `/praxis` alone
4. `/discovery` alone
5. `/praxis fubar` (fresh session)

Cross-reference audit (Appendix B):

```
cd /data/projects/wp-component-editor/ && rg -ni 'routing protocol' .frameworks/README.md .claude/CLAUDE.md .frameworks/praxis/routes.md .frameworks/discovery/routes.md
cd /data/projects/wp-component-editor/ && rg -n 'pointed here' .frameworks/
cd /data/projects/wp-component-editor/ && rg -n 'Route files are lazily loaded' .frameworks/
cd /data/projects/wp-component-editor/ && rg -ni 'dispatch protocol|four-case|routing protocol' .frameworks/ .claude/CLAUDE.md
```

Record the re-test outcomes and the audit hit counts in your
handoff. "All five re-test invocations passed AND all four
audit greps returned the expected counts" is the success
criterion for review-fix on Phase 2.

### Step 5: Progress Documentation Setup

The documentation step runs after this step and will write the
progress session. Your job is to provide enough information in
your review-fix-result handoff that the documentation agent can
record the session faithfully. Include:

- Which findings were addressed (by ID and description).
- The specific files touched and the nature of the change in
  each.
- Cross-source parity changes (where one `routes.md` was
  edited, the sibling was edited symmetrically).
- Re-test outcomes per the five invocations.
- Audit grep outcomes per the four greps.
- Lesson changes applied (if any).
- Template catalogue changes applied (if any).
- Any deferred findings (the human explicitly skipped).

### Step 6: Do Not Commit

You MUST NOT run `git add`, `git commit`, `git push`, `git
reset`, `git rebase`, or any other state-changing git command.
The orchestrator handles the commit after the documentation step
returns. Read-only git commands (`git status`, `git diff`, `git
log`) ARE allowed and are useful for surfacing what changed.

### Recommend Re-Review

After fixes are complete, recommend running a phase re-review to
verify the remediation. The re-review's first job is to confirm
the re-test now passes for any invocation that failed at the
original review.

## Output Format

### Inline Execution Output

The handoff artifact is the set of code changes plus a
structured summary the documentation step will use. Use this
shape for the handoff:

```markdown
# Review Fix: Phase 2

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
- Diff of the two routes.md opening paragraphs after fixes:
  clean / N hunks remaining (each classified)

## Behavioural Re-Test Outcomes (post-fix)
| # | Invocation | Outcome | Notes |
|---|---|---|---|
| 1 | /praxis create-spec | PASS / FAIL | brief |
| 2 | /discovery discovery wp-component-editor | PASS / FAIL | brief |
| 3 | /praxis (empty) | PASS / FAIL | brief |
| 4 | /discovery (empty) | PASS / FAIL | brief |
| 5 | /praxis fubar | PASS / FAIL | brief |

## Cross-Reference Audit Outcomes (post-fix)
| Check | Expected | Actual | Pass/Fail |
|-------|----------|--------|-----------|
| 'routing protocol' across edited files | 0 | ? | ? |
| 'pointed here' across .frameworks/ | 0 | ? | ? |
| 'Route files are lazily loaded' across .frameworks/ | 2 | ? | ? |
| broader inference-layer vocabulary | 0 | ? | ? |

## Lesson Changes Applied
- [list lesson index changes made, or "None"]

## Template Catalogue Changes Applied
- [list pattern additions/modifications/deprecations, or "None"]
- Composition diagram sync: [describe how
  templates/composition-diagram.md was updated, or "reviewed,
  no changes needed"]

## Recommendations
- Re-review: recommended / not needed
- Follow-on tasks: [list any follow-on tasks the documentation
  step should record, or "None"]
```

### Task Creation Output (if used)

If the assessment recommended task creation rather than inline:
follow the standard task-creation path in
`.context/praxis/templates/review/review-fix.md`. For Phase 2,
task creation is unexpected — flag if you find yourself in that
path.

# Review Fix — scd-3-review: Phase 3 review-fix

This step remediates findings approved by the human-decision step for the Phase 3 review. Read the review report and the human-decision handoff first; the human-decision handoff's scoping is the contract — do NOT re-ask the human about scope at this point. (There is a documented semantic drift between this template's original framing, which assumed it would do its own scoping, and the actual pipeline where the human-decision step owns scoping. The orchestrator passes the human-decision handoff to this step at dispatch time; honour its recorded decisions.)

## Working Directory

```
/data/projects/wp-component-editor/
```

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` from Bash. Use the Grep tool or call `rg` directly. For literal-brace searches, use `rg -F`.

## Context

The review report is at `.context/praxis/specs/slash-command-dispatch/reviews/phase-3-review.md` within spec `slash-command-dispatch` at `.context/praxis/specs/slash-command-dispatch/`.

### Context Loading Procedure

1. **Review report**: `.context/praxis/specs/slash-command-dispatch/reviews/phase-3-review.md`. Parse all findings by severity prefix (`C{n}`, `H{n}`, `M{n}`, `L{n}`). Parse Section 2 (Lesson Recommendations) and Section 3 (Template Catalogue Recommendations). Also read Appendix A (Sweep Verification Grep Audit) and Appendix B (Lesson Authoring Verification) for Phase 3-specific context.

2. **Human-decision handoff**: `tasks/scd-3-review/handoffs/human-decision-result.md`. This carries the human's verdicts.

3. **Lessons index**: `.context/praxis/lessons/index.yaml`.

4. **Task index**: `.context/praxis/specs/slash-command-dispatch/tasks/index.yaml`.

5. **Config**: `.context/praxis/config/commands.json`.

## How to Work

### Step 1: Read the Human-Decision Handoff

The human-decision handoff names the scope of remediation. Do NOT present findings again or re-ask the human — the human has already decided. Read the handoff and proceed.

### Step 2: Assess Complexity

Phase 3's likely findings are sweep escapes (a bare-form reference survived inside an in-scope file), confounder mishandling (a confounder rewritten without disclosure, or a confounder left unchanged without justification), lesson-body issues (the new lesson detail file's sections are thin or paraphrase the spec source weakly), or the lessons index out of sync (entry appended but `total_lessons` still 57, or vice versa). Deliverables are markdown across many files; fixes are likely INLINE.

**Inline fix** (default for Phase 3 likely findings):
- The scoped findings affect 5 or fewer files total.
- No tests need to be rewritten (Phase 3 has no tests).
- No architectural changes — the fix is a correction within already-edited files or the new lesson detail file.
- 1-3 findings in scope.

**Task creation** (default when inline would be risky or large):
- 4+ findings in scope, or affects 6+ files.
- Findings require architectural changes.

**Sub-phase creation** (default when the work is too large for a single task):
- Findings decompose into multiple interdependent tasks requiring their own review cycle.

For Phase 3, inline is the expected default unless a wholesale sweep escape demands re-running the sweep across many files — in which case a task-creation path may be warranted.

Present the assessment with rationale, showing which path you recommend for which findings. The human-decision handoff is the ultimate authority.

Lesson recommendation changes and template catalogue updates are always applied inline regardless of the code-fix path.

### Step 3: Execute (Inline Path)

For each scoped finding:

1. Read the affected file(s) — likely one of the in-scope sweep files (the five docs/diagrams in scd-3-1's scope, the four praxis route SKILL.md in scd-3-2's scope, the seven discovery route SKILL.md in scd-3-3's scope), the new lesson detail file, or the lessons index.
2. Make the targeted fix that addresses the finding.
3. Fixes must REPLACE the problematic content, not add workarounds. When the review identifies a missed bare-form reference, rewrite it to the namespaced form. When the review identifies a confounder rewritten without disclosure, revert the rewrite if it was wrong, or add the disclosure to the appropriate handoff (note: handoffs are immutable audit trails — the disclosure should land in the review-fix-result handoff, not in the original generator handoff).
4. If a sweep finding is missed across multiple files (cross-task parity issue), apply the matching correction across all affected files. Cross-source parity discipline applies here too.

After applying inline fixes:

### Step 3a: Apply Template Catalogue Changes

For each approved template catalogue recommendation:

- **Pattern additions**: Write the new pattern description to the relevant template file or create a new section.
- **Pattern modifications**: Edit the existing pattern description. Replace the old description entirely.
- **Pattern deprecations**: Remove the pattern with a brief note.

After applying each change, run the verification checklist:

- Every file under `templates/` that is tracked has either a subsection in `composition-diagram.md` or is a sub-component.
- Every subsection in `composition-diagram.md` points to a file that exists.
- The Template Reference list agrees with the per-category subsections.

### Step 3b: Apply Lesson Changes

- **Weight adjustments**: Edit `.context/praxis/lessons/index.yaml`'s `weight` field.
- **Summary rewrites**: Edit `index.yaml`'s `summary` field; edit the corresponding `lessons/{id}.md` detail file.
- **Deprecation**: Remove the entry from `index.yaml`, delete the `lessons/{id}.md` file, decrement `total_lessons`.
- **New lessons**: Write `lessons/{id}.md` first, then Edit `lessons/index.yaml` to append the entry and increment `total_lessons` (two-step pattern).

Note: the `deterministic-dispatch-vs-dynamic-execution` lesson was authored by scd-3-2. If the review's Section 2 recommended re-authoring it, that is a documentation error in the review report — do NOT re-author. Modifications to its body or weight are valid review-fix work and should be applied here.

### Step 4: Validation

Phase 3 deliverables are markdown only. No type-check, lint, test, or build applies. If the review-fix touched any source-code file (unexpected for Phase 3), run the relevant validation commands from `.context/praxis/config/commands.json`.

For markdown-only review-fix (the expected case), re-run the three sweep verification greps named in Appendix A AND the lesson authoring verifications named in Appendix B:

Sweep verification (Appendix A):

```
cd /data/projects/wp-component-editor/ && rg -n '`/(create-spec|create-plan|create-tasks|create-next-task|work-next|run-e2e|audit|manage-tasks|manage-progress|review-progress|compact-lessons|pause|review-spec|generate-diagram|mermaid-diagram|init)`' .frameworks/praxis/docs/ .frameworks/praxis/diagrams/
cd /data/projects/wp-component-editor/ && rg -n '`/(create-spec|create-plan|create-tasks|create-next-task|work-next|run-e2e|audit|manage-tasks|manage-progress|review-progress|compact-lessons|pause|review-spec|generate-diagram|mermaid-diagram|init)`' .frameworks/praxis/routes/
cd /data/projects/wp-component-editor/ && rg -n '(^|[^/a-z])/(discovery-identity|discovery-positioning|discovery-audience|discovery-messaging|category-retrospective|review-questions|synthesise-foundation)\b' .frameworks/discovery/routes/
```

Expected: zero in-scope hits across all three.

Lesson authoring (Appendix B):

```
cd /data/projects/wp-component-editor/ && ls .context/praxis/lessons/deterministic-dispatch-vs-dynamic-execution.md
cd /data/projects/wp-component-editor/ && rg -n 'id: deterministic-dispatch-vs-dynamic-execution' .context/praxis/lessons/index.yaml
cd /data/projects/wp-component-editor/ && rg -n '^total_lessons: 58$' .context/praxis/lessons/index.yaml
```

Record the outcomes in your handoff.

### Step 5: Progress Documentation Setup

The documentation step runs after this step and will write the progress session. Your job is to provide enough information in your review-fix-result handoff that the documentation agent can record the session faithfully. Include:

- Which findings were addressed (by ID and description).
- The specific files touched and the nature of the change in each.
- Sweep grep outcomes post-fix.
- Lesson authoring outcomes post-fix.
- Lesson changes applied (if any).
- Template catalogue changes applied (if any).
- Any deferred findings (the human explicitly skipped).

### Step 6: Do Not Commit

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, `git rebase`, or any other state-changing git command. The orchestrator handles the commit after the documentation step returns. Read-only git commands (`git status`, `git diff`, `git log`) ARE allowed.

### Recommend Re-Review

After fixes are complete, recommend running a phase re-review to verify the remediation. The re-review's first job is to confirm the three sweep greps now return zero hits across in-scope files.

## Output Format

### Inline Execution Output

The handoff artifact is the set of code changes plus a structured summary. Use this shape for the handoff:

```markdown
# Review Fix: Phase 3

## Findings Addressed
| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| H1: description | High | Fixed | what was changed |
| M2: description | Medium | Fixed | what was changed |

## Deferred Findings
| Finding | Severity | Reason |
|---------|----------|--------|
| L3: description | Low | Human chose to skip |

## Sweep Verification Outcomes (post-fix)
| Sweep target | Expected | Actual | Pass/Fail |
|--------------|----------|--------|-----------|
| .frameworks/praxis/docs/ + diagrams/ bare-form | 0 | ? | ? |
| .frameworks/praxis/routes/ bare-form | 0 | ? | ? |
| .frameworks/discovery/routes/ bare-form (discriminated) | 0 | ? | ? |

## Lesson Authoring Verification Outcomes (post-fix)
| Check | Expected | Actual | Pass/Fail |
|-------|----------|--------|-----------|
| lesson detail file exists | yes | ? | ? |
| index entry present | 1 match | ? | ? |
| total_lessons | 58 | ? | ? |

## Lesson Changes Applied
- [list lesson index changes made, or "None"]

## Template Catalogue Changes Applied
- [list pattern additions/modifications/deprecations, or "None"]
- Composition diagram sync: [describe how templates/composition-diagram.md was updated, or "reviewed, no changes needed"]

## Recommendations
- Re-review: recommended / not needed
- Follow-on tasks: [list any follow-on tasks the documentation step should record, or "None"]
```

### Task Creation Output (if used)

If the assessment recommended task creation rather than inline: follow the standard task-creation path in `.context/praxis/templates/review/review-fix.md`. For Phase 3, task creation is unexpected — flag if you find yourself in that path.

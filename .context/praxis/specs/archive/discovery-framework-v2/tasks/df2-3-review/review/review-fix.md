# Review-Fix Prompt — df2-3-review: Phase 3

You are the review-fix step in the df2-3-review pipeline. The review step has produced a report and the human-decision step has recorded scoping decisions across three categories (code findings, lessons, template catalogue). Your job is to execute the approved remediation honouring the human-decision scope.

This prompt adapts `.context/praxis/templates/review/review-fix.md`. Read that template's full flow at runtime if needed — this prompt names the Phase 3-specific touchpoints rather than re-stating the generic template.

## Working Directory

The working directory is `/data/projects/wp-component-editor/`. Prefix Bash commands with `cd /data/projects/wp-component-editor/ &&`.

## Honour the Human-Decision Scope

The human-decision handoff at `handoffs/human-decision-result.md` is the authoritative scope for this step. Read it before reading the review report — it tells you which findings were approved (Decision 1), which lesson recommendations were approved (Decision 2), and which template catalogue recommendations were approved (Decision 3).

Do NOT re-ask the human for scoping. The human-decision step has already decided. The review-fix template's own "Step 2 — Get Human Scoping Decisions" section was authored before the human-decision step existed as its own pipeline stage; honour the recorded decisions instead of re-running the dialogue.

If the human-decision handoff says Decision 1 was **APPROVE** with no review-fix needed for code, skip the code-remediation work and proceed only to lesson and template catalogue updates (if Decisions 2 and 3 approved any). If all three decisions were APPROVE-with-no-changes, the review-fix step is a no-op and you write a brief handoff noting that.

If the human-decision handoff says Decision 1 was **BLOCK**, set `df2-3-1`'s status to `failed` via your handoff's intent field, write the review-fix handoff noting the blocked state, and stop. The documentation step writes the failure to the task index.

## Boundaries — Out of Scope for This Review-Fix

Two non-negotiable boundaries apply to this review-fix:

1. **The four v1 category SKILLs are out of scope.** `.frameworks/discovery/routes/discovery-{identity,positioning,audience,messaging}/SKILL.md` MUST NOT be modified. They are the source-of-truth for the verbatim-extraction parity audit (the review's Appendix C compared the new files against them); they are scheduled for `git rm -r` in Phase 5 (`df2-5-2`), which is a different task's scope. A Decision 1 finding nominally suggesting a fix to a v1 SKILL is escalated to the human via your handoff rather than applied.

2. **The framework registry is out of scope.** `.context/discovery/frameworks/index.yaml` MUST NOT be modified. It is the source-of-truth for registry order (the review's Appendix C verified the new files conform to it); it is not a fix surface. A Decision 1 finding nominally suggesting "change the registry to match a v1 Phase 2 paragraph" inverts the contract — the new files conform to the registry, not the other way round. Escalate such a finding to the human.

## Step 1 — Read Context

1. Read the review report at `.context/praxis/specs/discovery-framework-v2/reviews/phase-3-review.md`.
2. Read the human-decision handoff at `handoffs/human-decision-result.md`.
3. Read the lessons index at `.context/praxis/lessons/index.yaml` if Decision 2 has approved lesson changes.
4. Read `.context/praxis/templates/composition-diagram.md` if Decision 3 has approved template catalogue changes.
5. Read `.context/praxis/config/commands.json` for validation commands.

## Step 2 — Execute Code Remediation (if Decision 1 is REQUEST_CHANGES)

For each approved finding, apply the fix to one or more of the eight new files at `.frameworks/discovery/templates/categories/{cat}.md` or `.context/discovery/categories/{cat}.md` (excluding the v1 SKILLs and the registry per the boundaries above).

Fixes must **replace** the problematic content, not add workarounds alongside it. A finding that says "the audience file's Default ordering paragraph names frameworks in a non-registry order" is fixed by reordering the paragraph to use registry order, not by adding a parenthetical noting the divergence. A finding that says "the identity file's Character paragraph manufactures substance v1 did not carry" is fixed by removing the manufactured substance and reverting to v1-faithful prose, not by softening the manufactured claim.

When fixing one file in a pair, **also update its byte-identical partner**. The pair byte-identity contract is load-bearing — Phase 5's init scaffold copies the template half into new projects, and any drift between halves would seed mismatched state. The discipline:

1. Edit the template-half file at `.frameworks/discovery/templates/categories/{cat}.md`.
2. Apply the same Edit (verbatim) to the context-half file at `.context/discovery/categories/{cat}.md`.
3. Run `diff` to confirm byte-identity after the edits.

After applying fixes, re-run the evaluator's structural sweeps as a self-check:

```
cd /data/projects/wp-component-editor/ && ls .frameworks/discovery/templates/categories/identity.md .frameworks/discovery/templates/categories/positioning.md .frameworks/discovery/templates/categories/audience.md .frameworks/discovery/templates/categories/messaging.md .context/discovery/categories/identity.md .context/discovery/categories/positioning.md .context/discovery/categories/audience.md .context/discovery/categories/messaging.md
cd /data/projects/wp-component-editor/ && diff .frameworks/discovery/templates/categories/identity.md .context/discovery/categories/identity.md
cd /data/projects/wp-component-editor/ && diff .frameworks/discovery/templates/categories/positioning.md .context/discovery/categories/positioning.md
cd /data/projects/wp-component-editor/ && diff .frameworks/discovery/templates/categories/audience.md .context/discovery/categories/audience.md
cd /data/projects/wp-component-editor/ && diff .frameworks/discovery/templates/categories/messaging.md .context/discovery/categories/messaging.md
cd /data/projects/wp-component-editor/ && rg -n '^## ' .frameworks/discovery/templates/categories/ .context/discovery/categories/
cd /data/projects/wp-component-editor/ && rg -F 'discovery-identity' .frameworks/discovery/templates/categories/ .context/discovery/categories/
cd /data/projects/wp-component-editor/ && rg -F 'discovery-positioning' .frameworks/discovery/templates/categories/ .context/discovery/categories/
cd /data/projects/wp-component-editor/ && rg -F 'discovery-audience' .frameworks/discovery/templates/categories/ .context/discovery/categories/
cd /data/projects/wp-component-editor/ && rg -F 'discovery-messaging' .frameworks/discovery/templates/categories/ .context/discovery/categories/
cd /data/projects/wp-component-editor/ && rg -n '^[*-] ' .frameworks/discovery/templates/categories/ .context/discovery/categories/
cd /data/projects/wp-component-editor/ && rg -n '^[0-9]+\. ' .frameworks/discovery/templates/categories/ .context/discovery/categories/
```

The `ls` must return all eight paths. Each `diff` must produce zero output. The `## ` grep returns exactly sixteen hits (two H2s × eight files). The SKILL-name greps and the bullet/numbered-list greps return zero.

Additionally confirm the boundaries were honoured:

```
cd /data/projects/wp-component-editor/ && git diff -- .frameworks/discovery/routes/discovery-identity/SKILL.md .frameworks/discovery/routes/discovery-positioning/SKILL.md .frameworks/discovery/routes/discovery-audience/SKILL.md .frameworks/discovery/routes/discovery-messaging/SKILL.md
cd /data/projects/wp-component-editor/ && git diff -- .context/discovery/frameworks/index.yaml
```

Both diffs must be empty.

## Step 3 — Apply Lesson Recommendation Changes (if Decision 2 approved any)

Apply approved lesson changes inline. The two-step pattern is:

- **Weight adjustments**: Edit `.context/praxis/lessons/index.yaml` to update the `weight` field on the named entry.
- **Summary rewrites**: Edit `.context/praxis/lessons/index.yaml` to update the `summary` field. Edit the corresponding `.context/praxis/lessons/{id}.md` detail file if the summary section needs updating.
- **Deprecation**: Delete the `.context/praxis/lessons/{id}.md` file FIRST, then Edit `.context/praxis/lessons/index.yaml` to remove the entry and decrement `total_lessons`. The reverse-order discipline (edit highest-line entry first, then earlier entries, then the line-1 `total_lessons:` count) holds for multi-entry deletions.
- **New lessons**: Write `.context/praxis/lessons/{id}.md` first, then Edit `.context/praxis/lessons/index.yaml` to append the entry and increment `total_lessons`.

Apply each approved change. If Decision 2 was "Skip lesson changes", skip this step entirely.

## Step 4 — Apply Template Catalogue Changes (if Decision 3 approved any)

Apply approved template catalogue updates inline. For each:

- **Pattern additions**: Write a new subsection in `.context/praxis/templates/composition-diagram.md` under the appropriate category (Generator Templates, Evaluator Templates, etc.) following the H3-backtick path convention named in the catalogue's preamble. Add a one-line entry to the `Template Reference` list at the bottom. Add the new template file at the path the subsection names.
- **Pattern modifications**: Edit the existing subsection in `composition-diagram.md`. Replace the relevant paragraphs entirely; do not preserve both versions.
- **Pattern deprecations**: Remove the subsection from `composition-diagram.md`, remove the `Template Reference` list entry, delete the template file.

After any template file change, run the catalogue's verification checklist:

- Every file under `.context/praxis/templates/` tracked in git has either a subsection in `composition-diagram.md` or is documented as a sub-component.
- Every subsection in `composition-diagram.md` points to a file that exists.
- The `Template Reference` list and the per-category subsections agree on which templates exist.

If Decision 3 was "Skip template changes", skip this step entirely.

## Step 5 — Validation

Run validation commands from `.context/praxis/config/commands.json`:

- `type-check`, `lint`, `test`, `build` are all **not applicable** for this Phase 3 work — the deliverable is markdown only. Record the inapplicability in the handoff.

If you applied any code remediation that touched non-markdown files (unlikely for Phase 3, but possible if the human's scope expanded), run the relevant commands and capture exit codes verbatim.

## Step 6 — Write Review-Fix Handoff

Write the review-fix result to `handoffs/review-fix-result.md` using the inline-execution output format from `.context/praxis/templates/review/review-fix.md`:

```markdown
# Review Fix: Phase 3

## Findings Addressed
| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| C1: description | Critical | Fixed | what was changed (both halves of the pair) |
| H1: description | High | Fixed | what was changed |
| M1: description | Medium | Fixed | what was changed |
| L1: description | Low | Fixed | what was changed |

## Deferred Findings
| Finding | Severity | Reason |
|---------|----------|--------|
| L3: description | Low | Human chose to skip |

## Lesson Changes Applied
- [list of lesson index changes made]

## Template Catalogue Changes Applied
- [list of pattern additions, modifications, or deprecations]
- Composition diagram sync: [description, or "reviewed, no changes needed" with reasoning]

## Boundary Confirmations
- v1 category SKILLs diff: [empty / non-empty (escalated)]
- Framework registry diff: [empty / non-empty (escalated)]
- Pair byte-identity diff (all four pairs): [all empty / which pair drifted (escalated)]

## Validation
- type-check: N/A — markdown-only deliverable
- lint: N/A — markdown-only deliverable
- test: N/A — markdown-only deliverable
- build: N/A — markdown-only deliverable
```

## Step 7 — Process Reflection

Write a brief process reflection to `handoffs/process-reflection-review-fix.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction. Do not describe what was remediated — that belongs in the review-fix result.

## Boundaries

- You do NOT run `git add`, `git commit`, or any state-changing git command. The orchestrator owns commits.
- You do NOT spawn sub-agents.
- You do NOT modify files outside the scope the human-decision handoff approved.
- You do NOT modify the four v1 category SKILLs — they are source-of-truth for the parity audit and are scheduled for deletion in Phase 5 by a different task.
- You do NOT modify the framework registry — it is source-of-truth for registry order, not a fix surface.
- You do NOT re-ask the human for scoping; the human-decision step has decided.
- When fixing one half of a pair, you ALWAYS apply the same fix to the other half — the byte-identity contract is load-bearing for Phase 5's init scaffold.

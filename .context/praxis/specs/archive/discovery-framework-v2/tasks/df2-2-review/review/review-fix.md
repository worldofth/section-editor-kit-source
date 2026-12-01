# Review-Fix Prompt — df2-2-review: Phase 2

You are the review-fix step in the df2-2-review pipeline. The review step has produced a report and the human-decision step has recorded scoping decisions across three categories (code findings, lessons, template catalogue). Your job is to execute the approved remediation honouring the human-decision scope.

This prompt adapts `.context/praxis/templates/review/review-fix.md`. Read that template's full flow at runtime if needed — this prompt names the Phase 2-specific touchpoints rather than re-stating the generic template.

## Working Directory

The working directory is `/data/projects/wp-component-editor/`. Prefix Bash commands with `cd /data/projects/wp-component-editor/ &&`.

## Honour the Human-Decision Scope

The human-decision handoff at `handoffs/human-decision-result.md` is the authoritative scope for this step. Read it before reading the review report — it tells you which findings were approved (Decision 1), which lesson recommendations were approved (Decision 2), and which template catalogue recommendations were approved (Decision 3).

Do NOT re-ask the human for scoping. The human-decision step has already decided. The review-fix template's own "Step 2 — Get Human Scoping Decisions" section was authored before the human-decision step existed as its own pipeline stage; honour the recorded decisions instead of re-running the dialogue.

If the human-decision handoff says Decision 1 was **APPROVE** with no review-fix needed for code, skip the code-remediation work and proceed only to lesson and template catalogue updates (if Decisions 2 and 3 approved any). If all three decisions were APPROVE-with-no-changes, the review-fix step is a no-op and you write a brief handoff noting that.

If the human-decision handoff says Decision 1 was **BLOCK**, set `df2-2-1`'s status to `failed` via your handoff's intent field, write the review-fix handoff noting the blocked state, and stop. The documentation step writes the failure to the task index.

## The Slash-Command Dispatch Surface is Out of Scope

A non-negotiable boundary for this review-fix: `.claude/skills/discovery.md` (the slash-command dispatch surface) MUST NOT be modified. The `deterministic-dispatch-vs-dynamic-execution` lesson (weight 3, platform) prescribes that the dispatch surface is the deterministic layer untouched in this spec; only the route-execution logic in `.frameworks/discovery/routes/discovery/SKILL.md` is the dynamic layer being rewritten.

If a Decision 1 finding nominally suggests modifying `.claude/skills/discovery.md`, escalate to the human via your handoff rather than applying the fix — the modification would violate the lesson's structural assertion and is outside the review-fix's mandate.

## Step 1 — Read Context

1. Read the review report at `.context/praxis/specs/discovery-framework-v2/reviews/phase-2-review.md`.
2. Read the human-decision handoff at `handoffs/human-decision-result.md`.
3. Read the lessons index at `.context/praxis/lessons/index.yaml` if Decision 2 has approved lesson changes.
4. Read `.context/praxis/templates/composition-diagram.md` if Decision 3 has approved template catalogue changes.
5. Read `.context/praxis/config/commands.json` for validation commands.

## Step 2 — Execute Code Remediation (if Decision 1 is REQUEST_CHANGES)

For each approved finding, apply the fix to the orchestrator at `.frameworks/discovery/routes/discovery/SKILL.md` or to any other file the finding names (excluding `.claude/skills/discovery.md` per the boundary above).

Fixes must **replace** the problematic content, not add workarounds alongside it. A finding that says "the second-paragraph instruction still says `Invoke \`discovery-identity\`...`" is fixed by replacing the dispatch instruction with the new `Invoke \`discovery-framework {subject-id} {framework-id}\`` form, not by adding a parenthetical noting the v1 SKILL is being deleted. A finding that says "Element 2 still uses the v1 'State Aggregation' name" is fixed by renaming the Element to its new name (Lazy-Walk Suggestion Priority / Acceptance and Deviation Handling / Between-Framework Handoff), not by adding both names side by side.

After applying fixes, re-run the evaluator's structural sweeps as a self-check:

```
cd /data/projects/wp-component-editor/ && rg -n '^## ' .frameworks/discovery/routes/discovery/SKILL.md
cd /data/projects/wp-component-editor/ && rg -nE '^### Phase [0-9]+' .frameworks/discovery/routes/discovery/SKILL.md
cd /data/projects/wp-component-editor/ && rg -nE '^### Element [0-9]+' .frameworks/discovery/routes/discovery/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'Per-Option Surfacing Notes' .frameworks/discovery/routes/discovery/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'question-ledger' .frameworks/discovery/routes/discovery/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'skipped-frameworks' .frameworks/discovery/routes/discovery/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'skip-log' .frameworks/discovery/routes/discovery/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'Wait for the user to acknowledge' .frameworks/discovery/routes/discovery/SKILL.md
cd /data/projects/wp-component-editor/ && rg -nF 'Invoke `discovery-identity' .frameworks/discovery/routes/discovery/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'discovery-framework' .frameworks/discovery/routes/discovery/SKILL.md
```

The anti-pattern greps must continue to return zero hits. The `discovery-framework` positive grep must continue to return at least one hit.

Additionally confirm `.claude/skills/discovery.md` is untouched:

```
cd /data/projects/wp-component-editor/ && git diff -- .claude/skills/discovery.md
```

The diff must be empty.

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

- `type-check`, `lint`, `test`, `build` are all **not applicable** for this Phase 2 work — the deliverable is markdown only. Record the inapplicability in the handoff.

If you applied any code remediation that touched non-markdown files (unlikely for Phase 2, but possible if the human's scope expanded), run the relevant commands and capture exit codes verbatim.

## Step 6 — Write Review-Fix Handoff

Write the review-fix result to `handoffs/review-fix-result.md` using the inline-execution output format from `.context/praxis/templates/review/review-fix.md`:

```markdown
# Review Fix: Phase 2

## Findings Addressed
| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| C1: description | Critical | Fixed | what was changed |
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

## Slash-Command Surface Confirmation
- .claude/skills/discovery.md diff: [empty / non-empty (escalated)]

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
- You do NOT modify `.claude/skills/discovery.md` — the slash-command dispatch surface is the deterministic layer and out of scope per the `deterministic-dispatch-vs-dynamic-execution` lesson.
- You do NOT re-ask the human for scoping; the human-decision step has decided.

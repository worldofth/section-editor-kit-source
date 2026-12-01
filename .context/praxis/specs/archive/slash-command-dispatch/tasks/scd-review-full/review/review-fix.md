# Review Fix — scd-review-full: Full-spec review-fix

This step remediates findings approved by the human-decision step for the full-spec review of `slash-command-dispatch`. Read the review report and the human-decision handoff first; the human-decision handoff's scoping (Decision 1, Decision 2, Decision 3, plus the Closure-Phase Sidebar resolution) is the contract — do NOT re-ask the human about scope at this point.

There is a documented semantic drift between this template's original framing (which assumed it would do its own scoping) and the actual pipeline (where the human-decision step owns scoping). The orchestrator passes the human-decision handoff to this step at dispatch time; honour its recorded decisions.

## Working Directory

```
/data/projects/wp-component-editor/
```

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` from Bash. Use the Grep tool or call `rg` directly. For literal-brace searches, use `rg -F`.

## Context

The review report is at `.context/praxis/specs/slash-command-dispatch/reviews/full-spec-review.md` within spec `slash-command-dispatch` at `.context/praxis/specs/slash-command-dispatch/`.

### Context Loading Procedure

1. **Review report**: `.context/praxis/specs/slash-command-dispatch/reviews/full-spec-review.md`. Parse findings by severity prefix (`C{n}`, `H{n}`, `M{n}`, `L{n}`). Parse Section 2 (Lesson Recommendations) and Section 3 (Template Catalogue Recommendations). Read Appendix A (Acceptance Criteria Closure Walk) and Appendix B (Cross-Phase Sweep Residue & Lesson/Template Sync) for closure-phase context.

2. **Human-decision handoff**: `tasks/scd-review-full/handoffs/human-decision-result.md`. This carries the human's verdicts for Decisions 1, 2, 3, AND the Closure-Phase Sidebar resolution (path (a) run-now / (b) waive-with-rationale / (c) BLOCK-on-verification).

3. **Lessons index**: `.context/praxis/lessons/index.yaml`.

4. **Task index**: `.context/praxis/specs/slash-command-dispatch/tasks/index.yaml`.

5. **Config**: `.context/praxis/config/commands.json`.

## How to Work

### Step 1: Read the Human-Decision Handoff

The human-decision handoff names the scope of remediation. Do NOT present findings again or re-ask the human — the human has already decided. Read the handoff and proceed.

The handoff also carries the Closure-Phase Sidebar resolution. If the human chose path (a) and the smoke-test surfaced a regression that requires a fix (e.g., the dispatch skill prompt needs an additional anti-inference directive, or a residual reference survives in an unanticipated file), that fix is in-scope for this review-fix step. If the human chose path (b) (waive), no smoke-test-derived fix is required — the resolution is the recorded waiver. If the human chose path (c) (BLOCK), this step does not run; the human-decision routes back to the orchestrator and the smoke-test runs in a separate session before re-dispatching the review.

### Step 2: Assess Complexity

Full-spec review-fix findings are typically one of:

- **Residue escapes** — a bare-form reference survived inside an in-scope file that the per-phase reviews and Phase 3 review-fix missed. Inline fix: rewrite to namespaced form.
- **Cross-phase parity violations** — the two skill files or the two `routes.md` files drifted slightly (e.g., one was edited mid-spec without lockstep updating the other). Inline fix: restore parity.
- **Template-catalogue sync gaps** — one of the four R-Sec3-* additions did not land in `composition-diagram.md` correctly, or a Template Reference list entry is missing. Inline fix: edit `composition-diagram.md`.
- **Lesson body drift** — the new lesson's body content diverges from the spec source's framing. Inline fix: edit the lesson detail file.
- **Smoke-test-derived findings** (path (a) only) — the fresh-session invocations surfaced a behaviour gap the design-level evidence missed. Inline fix: edit the affected skill file or framework prose.
- **Lesson recommendation changes from Decision 2** — weight adjustments, summary rewrites. Inline metadata edits.
- **Template catalogue recommendations from Decision 3** — new patterns, modifications, deprecations. Inline metadata and prompt edits.

For a full-spec review of a markdown-only spec, INLINE fix is the expected default. Task creation is unexpected — flag if you find yourself in that path. Sub-phase creation is highly unlikely; the spec is already at closure phase.

**Inline fix** (default for full-spec review findings):
- The scoped findings affect 5 or fewer files total.
- No tests need to be rewritten.
- No architectural changes — fixes are corrections within already-edited files or the new lesson detail file or the template catalogue.
- 1–3 findings in scope, with at most a few cross-file parity restorations.

**Task creation** (default when inline would be risky or large):
- 4+ findings in scope, or affects 6+ files.
- Findings require architectural changes (highly unlikely at closure-phase).

**Sub-phase creation** is unexpected at closure-phase; if the assessment recommends one, the human-decision step's scoping is probably mis-routing and the orchestrator should re-route through the human.

Present the assessment with rationale. The human-decision handoff is the ultimate authority on which findings to fix.

Lesson recommendation changes and template catalogue updates are always applied inline regardless of the code-fix path.

### Step 3: Execute (Inline Path)

For each scoped finding:

1. Read the affected file(s) — likely one of the dispatch skill files, one of the swept `.frameworks/` files, the lesson detail file, the lessons index, or `composition-diagram.md`.
2. Make the targeted fix that addresses the finding.
3. Fixes must REPLACE the problematic content, not add workarounds. When a residue reference is identified, rewrite to namespaced form. When a parity violation is identified, edit the asymmetric side to match the parity-pin side. When a lesson body diverges from the spec source, rewrite the body section against the spec source's framing.
4. If a sweep finding spans multiple files (cross-phase parity issue), apply the matching correction across all affected files. Cross-source parity discipline applies here too.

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

The four R-Sec3-* additions from Phase 3 review-fix should NOT be re-applied — they already exist. If Section 3 of the full-spec review proposes a re-application, that is a documentation error in the review report and should be skipped.

### Step 3b: Apply Lesson Changes

- **Weight adjustments**: Edit `.context/praxis/lessons/index.yaml`'s `weight` field.
- **Summary rewrites**: Edit `index.yaml`'s `summary` field; edit the corresponding `lessons/{id}.md` detail file.
- **Deprecation**: Remove the entry from `index.yaml`, delete the `lessons/{id}.md` file, decrement `total_lessons`.
- **New lessons**: Write `lessons/{id}.md` first, then Edit `lessons/index.yaml` to append the entry and increment `total_lessons` (two-step pattern).

Note: the `deterministic-dispatch-vs-dynamic-execution` lesson was authored by scd-3-2 (`total_lessons: 58`). If Section 2 recommends re-authoring it, that is a documentation error — do NOT re-author. Modifications to its body or weight are valid review-fix work and should be applied here.

### Step 4: Validation

Full-spec review-fix deliverables are markdown / YAML only. No type-check, lint, test, or build applies. If the review-fix touched any source-code file (unexpected for this spec), run the relevant validation commands from `.context/praxis/config/commands.json`.

For markdown-only review-fix (the expected case), re-run the Appendix B greps named in the review report:

```
cd /data/projects/wp-component-editor/ && rg -n '`/(create-spec|create-plan|create-tasks|create-next-task|work-next|run-e2e|audit|manage-tasks|manage-progress|review-progress|compact-lessons|pause|review-spec|generate-diagram|mermaid-diagram|init)`' .frameworks/praxis/docs/ .frameworks/praxis/diagrams/ .frameworks/praxis/routes/
cd /data/projects/wp-component-editor/ && rg -n '(^|[^/a-z])/(discovery-identity|discovery-positioning|discovery-audience|discovery-messaging|category-retrospective|review-questions|synthesise-foundation)\b' .frameworks/discovery/routes/
cd /data/projects/wp-component-editor/ && rg -n 'Routing Protocol|routing protocol|pointed here|four-case' .frameworks/README.md .frameworks/praxis/routes.md .frameworks/discovery/routes.md .claude/CLAUDE.md
cd /data/projects/wp-component-editor/ && rg -n '^total_lessons: 58$' .context/praxis/lessons/index.yaml
cd /data/projects/wp-component-editor/ && rg -n 'id: deterministic-dispatch-vs-dynamic-execution' .context/praxis/lessons/index.yaml
cd /data/projects/wp-component-editor/ && ls -la .context/praxis/lessons/deterministic-dispatch-vs-dynamic-execution.md
cd /data/projects/wp-component-editor/ && ls -la .context/praxis/templates/generator/mechanical-sweep.md .context/praxis/templates/evaluator/sweep-verification.md
cd /data/projects/wp-component-editor/ && rg -n '^### .generator/mechanical-sweep' .context/praxis/templates/composition-diagram.md
cd /data/projects/wp-component-editor/ && rg -n '^### .evaluator/sweep-verification' .context/praxis/templates/composition-diagram.md
cd /data/projects/wp-component-editor/ && rg -i -n 'enumeration discipline' .context/praxis/templates/generator/general.md .context/praxis/templates/generator/skill-implementation.md .context/praxis/templates/generator/refactor.md .context/praxis/templates/generator/mechanical-sweep.md
cd /data/projects/wp-component-editor/ && rg -n 'sweep-verification' .context/praxis/templates/evaluator/prompt-markdown-only.md
```

Expected: bare-form greps return zero in-scope hits; routing-protocol-prose grep returns zero in-scope hits; `total_lessons: 58` returns one match; lesson detail file present and non-empty; both new templates present; both registered with backtick-aware H3 anchors; Enumeration Discipline present in four templates; cross-template anchoring present in `prompt-markdown-only.md`.

Record the outcomes in your handoff.

### Step 5: Progress Documentation Setup

The documentation step runs after this step and will write the progress session. Your job is to provide enough information in your review-fix-result handoff that the documentation agent can record the session faithfully. Include:

- Which findings were addressed (by ID and description).
- The specific files touched and the nature of the change in each.
- Appendix B grep outcomes post-fix.
- Lesson index outcomes post-fix.
- Template catalogue sync outcomes post-fix.
- Lesson changes applied (if any).
- Template catalogue changes applied (if any).
- Any deferred findings (the human explicitly skipped).
- The Closure-Phase Sidebar's recorded resolution (echo it forward into the handoff so the documentation step can record A1/A4/A5's final state in the Assumption Log Audit step).

### Step 6: Do Not Commit

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, `git rebase`, or any other state-changing git command. The orchestrator handles the commit after the documentation step returns. Read-only git commands (`git status`, `git diff`, `git log`) ARE allowed.

### Recommend Re-Review

After fixes are complete, recommend running a full-spec re-review (or a behavioural smoke-test re-run if the original Closure-Phase Sidebar resolution was path (c) BLOCK-on-verification) to verify the remediation. The re-review's first job is to confirm the Appendix B greps return zero in-scope hits across the full surface.

## Output Format

### Inline Execution Output

The handoff artifact is the set of code/markdown changes plus a structured summary. Use this shape for the handoff:

```markdown
# Review Fix: Full-spec review

## Findings Addressed
| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| H1: description | High | Fixed | what was changed |
| M2: description | Medium | Fixed | what was changed |

## Deferred Findings
| Finding | Severity | Reason |
|---------|----------|--------|
| L3: description | Low | Human chose to skip |

## Appendix B Grep Outcomes (post-fix)
| Grep target | Expected | Actual | Pass/Fail |
|-------------|----------|--------|-----------|
| .frameworks/praxis/{docs,diagrams,routes}/ backtick-anchored bare-form | 0 | ? | ? |
| .frameworks/discovery/routes/ bare-form (discriminated) | 0 | ? | ? |
| Routing-protocol-prose residue in 4 in-scope files | 0 | ? | ? |
| total_lessons: 58 in lessons index | 1 match | ? | ? |
| deterministic-dispatch-vs-dynamic-execution entry in lessons index | 1 match | ? | ? |
| lesson detail file present | yes | ? | ? |
| generator/mechanical-sweep.md present | yes | ? | ? |
| evaluator/sweep-verification.md present | yes | ? | ? |
| mechanical-sweep H3 anchor in composition-diagram (backtick-aware) | 1 match | ? | ? |
| sweep-verification H3 anchor in composition-diagram (backtick-aware) | 1 match | ? | ? |
| Enumeration Discipline in 4 generator templates | ≥4 matches | ? | ? |
| sweep-verification cross-reference in prompt-markdown-only | ≥1 match | ? | ? |

## Lesson Changes Applied
- [list lesson index changes made, or "None"]

## Template Catalogue Changes Applied
- [list pattern additions/modifications/deprecations, or "None"]
- Composition diagram sync: [describe how composition-diagram.md was updated, or "reviewed, no changes needed"]

## Closure-Phase Sidebar Resolution (echoed from human-decision handoff)
| Path | Choice | Rationale / Outcome |
|------|--------|---------------------|
| (a) Run-now | yes/no | [Smoke-test outcomes if path (a) was chosen — five named invocations, expected behaviour observed or regression captured] |
| (b) Waive-with-rationale | yes/no | [Waiver rationale if path (b) was chosen] |
| (c) BLOCK-on-verification | yes/no | [Block rationale and re-dispatch plan if path (c) was chosen] |

## Recommendations
- Re-review: recommended / not needed
- Behavioural re-run: recommended / not needed (path (c) only)
- Follow-on tasks: [list any follow-on tasks the documentation step should record, or "None"]
```

### Task Creation Output (if used)

If the assessment recommended task creation rather than inline: follow the standard task-creation path in `.context/praxis/templates/review/review-fix.md`. For full-spec review at closure-phase, task creation is unexpected — flag if you find yourself in that path.

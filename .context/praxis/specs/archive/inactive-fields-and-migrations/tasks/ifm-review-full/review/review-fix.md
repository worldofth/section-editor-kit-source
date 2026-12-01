# Review-Fix — ifm-review-full

You are the review-fix step for `ifm-review-full`, the full-spec review closure task of `inactive-fields-and-migrations`. The review subagent produced a review report at:

- `.context/praxis/specs/inactive-fields-and-migrations/reviews/full-spec-review.md` (canonical)
- `tasks/ifm-review-full/handoffs/review-result-1.md` (per-task handoff)

The human-decision step has already happened in the orchestrator's main thread. Its outcome is at `tasks/ifm-review-full/handoffs/human-decision-result-1.md`. **Honour the human-decision handoff over this template's self-scoping prose.** The template was written before the human-decision step existed as a separate stage; the orchestrator passes the human-decision handoff to you at dispatch time as an additional dynamic context (semantic-drift note documented in `create-next-task/SKILL.md` and the base template's review-fix section).

This prompt adapts `.context/praxis/templates/review/review-fix.md`. The base template's methodology — context loading procedure, Step 1 / Step 2 / Step 3 scoping, inline-vs-task-creation-vs-sub-phase decision tree, fix discipline, validation, progress documentation — is loaded by reference. Do not re-state it here. Closure-phase-specific guidance for `ifm-review-full` is below.

## Working directory

`/data/projects/wp-component-editor`

Prefix all shell commands with `cd /data/projects/wp-component-editor && …`.

## Context Loading

Load in this order:

1. **Human-decision handoff** (`tasks/ifm-review-full/handoffs/human-decision-result-1.md`) — the authoritative scope. Quote each of the three decisions verbatim into your handoff:
   - Decision 1: APPROVE / REQUEST_CHANGES / BLOCK + the specific finding IDs in scope (e.g., "fix all", "fix C1, H1, H2", "fix all + apply spec amendments")
   - Decision 2: lesson recommendation verdicts (Approve / Modify / Skip per lesson)
   - Decision 3: template catalogue recommendation verdicts (Approve / Modify / Skip per template)

   If Decision 1 is APPROVE, your code-fix scope is empty — you still run for Decision 2 and Decision 3 inline application (lessons + templates), but no code changes happen.

2. **Review report** (`reviews/full-spec-review.md`) — read in full. The report's three sections + appendix D1–D8 are your source of truth for what was found.

3. **Lessons index** (`.context/praxis/lessons/index.yaml`) — needed when applying lesson recommendations.

4. **Task index** (`.context/praxis/specs/inactive-fields-and-migrations/tasks/index.yaml`) — needed for context on current task state and any task-creation if findings warrant a sub-phase (unlikely at closure phase; flag to human).

5. **Spec and plan** (`spec.md` + `project-plan.md`) — needed if Decision 1 scope includes spec amendments (e.g., A5 row Refined, A6 row PHP-side closure, Phase 7.5 added to Implementation Phases table).

6. **Config** (`.context/praxis/config/commands.json`) — validation commands.

## How to Work

### Step 1: Honour the Human-Decision Scope (NOT the template's self-scoping)

The base template's Step 1 ("Present Findings") and Step 2 ("Get Human Scoping Decisions") assume you read the review report and ask the human to scope. **Do NOT do this.** The human-decision step has already happened; re-asking stalls the pipeline.

Instead:

1. Quote each of the three human-decision verdicts verbatim into your handoff (record what scope you are about to execute).
2. Skip the base template's Step 1 + Step 2.
3. Proceed to Step 3 (Assess Complexity).

If the human-decision handoff is missing or malformed, halt and report — do not invent a scope.

### Step 2: Assess Complexity (Base Template Step 3)

Evaluate the scoped findings. For closure-phase reviews, the typical complexity profile is:

- **Inline fix** is the default. Closure-phase findings are usually documentation amendments (spec.md row updates, follow-up.md authoring, project-plan.md Phase 7.5 row addition), lesson edits, and template catalogue updates. These rarely touch code; if they do, the code changes are typically narrow (e.g., walking-helper docblock additions per the Phase 7.5 review's M1).
- **Task creation** is unlikely at closure. If the closure review surfaces 4+ findings requiring code changes across 6+ files, that is itself evidence of a pre-closure gap that should have been caught in a phase review — surface to the human as a closure-readiness concern before proceeding.
- **Sub-phase creation** is forbidden at the closure phase. The project-memory codifies "Phase 9.5 carve-outs forbidden" (extending to closure-phase carve-outs in general). If findings warrant a sub-phase, that means closure was premature — surface to the human and recommend reverting `ifm-review-full` to non-passed status until the gap is closed in a phase-7.5-style carve-out OR captured in `follow-up.md` for a successor spec.

Present the assessment in your handoff with rationale. The default assumption at closure is inline; document any deviation.

### Step 3: Execute the Inline Fix Path (Base Template Inline Execution Path)

For closure-phase code findings:

- **Spec amendments** (D2 + D5 + similar) — these are the most likely closure-fix category. Use `Edit` on `spec.md` to update Assumption Validation Log rows (each row has Current Status / Validated When / Validation Method / Outcome columns; update all four for the row being closed). Use `Edit` on `spec.md`'s Implementation Phases table if Phase 7.5 needs to be added. Use `Edit` on `project-plan.md` if it needs the corresponding Phase 7.5 section.

- **Code findings** (D3 / D4 / D7 if any) — fix in place. The recursive-descent contract findings (D3) require careful walker code review; if a finding cites a hardcoded path enumeration, the fix is to replace with discriminator-based descent matching reconcileFields. Cite the lesson `section-callsites-must-mirror-reconciliations-recursive-descent` in the commit context.

- **Test infrastructure findings** (D4 strict-comparator drift, fixture-duplication audit) — fix in place; if `assertEquals` is used for parity assertions, replace with `assertSame`; if the bind-mount Option-3 from Phase 5 review was applied but the duplicate fixture file remains, delete it.

- **`make test`, `npm run lint:config`, build failures at HEAD** — fix the root cause. Per the `test-failures-never-out-of-scope` lesson (weight 5), red gates at closure are blockers, not deferrable.

### Step 4: Apply Lesson Recommendations (Always Inline)

Per Decision 2 verdicts:

- **Approved with no modification**: apply per the base template's Apply Lesson Changes step. Weight adjustments edit `lessons/index.yaml`. Summary rewrites edit both `lessons/index.yaml` and `lessons/{id}.md`. New lessons: write the detail file first, then edit the index to append + increment `total_lessons`. Deprecations: remove from index + delete detail file + decrement `total_lessons`.

- **Approved with modification**: apply with the human's modification text.

- **Skipped**: do nothing.

Closure-phase lesson recommendations are typically weight promotions (e.g., `live-user-reproductions-belong-to-agent-browser-not-playwright` 3 → 4) or summary refinements (e.g., `cross-source-schema-parity` extended with strict-comparator sub-discipline). Rare new-lesson authoring.

### Step 5: Apply Template Catalogue Recommendations (Always Inline)

Per Decision 3 verdicts:

- **Approved with no modification**: apply per the base template's Apply Template Catalogue Changes step.

- **New templates**: write the new template file under `.context/praxis/templates/` AND update `templates/composition-diagram.md` to reference it (per the base template's "Update `templates/composition-diagram.md` for any template file change" discipline — non-negotiable).

- **Template modifications**: edit the template file AND update the composition-diagram subsection if the template's "Suited for" or "Examples" lists change materially.

- **Skipped**: do nothing.

For this spec, likely candidates are:
- `templates/generator/cross-source-parity.md` (new)
- `templates/generator/general.md` or `templates/generator/recursive-descent-walker.md` (modify or new)
- `templates/review/deviation-budget-appendix.md` (new fragment)
- `templates/documentation/standard.md` Step 3a extension (closure-phase full-spec sweep discipline)

### Step 6: Author follow-up.md (Closure-Phase Specific)

If the review report's Recommendation or Section 1/2/3 surfaces deferred work the spec did not ship but a successor spec should pick up — and the human approved authoring follow-up.md — write the stub at `.context/praxis/specs/inactive-fields-and-migrations/follow-up.md`.

Format (modeled on the e2e spec's follow-up.md if it exists, or a fresh schema if not):

```markdown
# Follow-Up — inactive-fields-and-migrations

Items deferred at closure (`ifm-review-full`, YYYY-MM-DD). Each item names its source (spec line / phase review / session number), priority, and rough scope. This stub is a placeholder for a future `create-spec` invocation, not a full plan.

## Deferred Items

### 1. {short title}
- **Source**: {spec line / phase-N-review.md finding M{N} / session-{NNN}.md}
- **Priority**: high | medium | low
- **Scope**: {2–3 sentences on what the successor would need to do}
- **Rationale for deferral**: {why this was not in scope for inactive-fields-and-migrations}

### 2. {short title}
...
```

Likely deferred items (verify against the review report — only include items the review surfaced + the human approved):

- **A5 usage-signal collection** — Per the Refined status, "used in practice" remains pending post-merge operator data. A successor spec or a project-memory entry should capture how to collect that signal.
- **Manually-edit affordance scoping** — If real-world usage shows the affordance is unused, cut it per spec.md Review Triggers.
- **A6 PHP-side closure** if not closed at this review.
- **Searchable tree picker** — A3 deferred this as a future iteration if configs scale beyond ~50 field-type sections per editor.
- Any other items the review surfaced under appendix dimension D9-style "deferred-work capture" if the prompt added one.

**Do not reference deferrals in the closure summary** — the summary in `completed.yaml` (written by `ifm-final`) reflects what the spec built, not what was carried forward. Deferrals belong here in `follow-up.md` and to the successor spec.

### Step 7: Validation

Run validation commands from `.context/praxis/config/commands.json` BEFORE concluding:

```
cd /data/projects/wp-component-editor && npm run type-check
cd /data/projects/wp-component-editor && npm run lint
cd /data/projects/wp-component-editor && npm run test --
cd /data/projects/wp-component-editor && make test
cd /data/projects/wp-component-editor && npm run lint:config
```

If your fixes touched plugin code or React components, also:

```
cd /data/projects/wp-component-editor && npm run build:free
cd /data/projects/wp-component-editor && npm run build:premium
```

All must exit 0. Per `test-failures-never-out-of-scope` (weight 5), red gates at closure are blockers — do not pass with caveats.

If validation fails, fix the errors. Fix all encountered, including pre-existing — closure is the last opportunity to clean up before the spec is moved to completed.yaml.

### Step 8: Progress Documentation

Record a progress session per the base template's Progress Documentation step. Use `type: review-fix` for the session entry.

The documentation step (the next pipeline step) will write the canonical closure session; this review-fix's session is the intermediate "what we fixed" record. Both sessions are valid; do not skip.

### Step 9: Recommend Re-Review

After fixes complete, recommend running a phase review to verify the remediation — BUT for closure-phase review-fix, the re-review is implicit in the documentation step's Step 3a Assumption Validation Log audit (which catches any rows you left in non-final state). A formal re-review of the full-spec review is not warranted unless the fixes were substantive (3+ findings touched code; multiple spec amendments).

If fixes were narrow (≤2 amendments + lesson/template inline), recommend the documentation step proceed directly.

## What you do NOT do

- You do NOT modify the human-decision handoff. It is the authoritative scope.
- You do NOT autonomously expand scope beyond Decision 1 + 2 + 3 verdicts. If you discover an additional finding during execution that warrants a fix, surface it to the human in your handoff for a re-decision; do not silently fix it.
- You do NOT commit. The orchestrator handles git after the documentation step.
- You do NOT write `completed.yaml` or modify `active.yaml`. Those are `ifm-final`'s scope.
- You do NOT mark `ifm-review-full` as passed/failed in `tasks/index.yaml`. The documentation step (next pipeline stage) owns that write.
- You do NOT scaffold a sub-phase (forbidden at closure). If findings warrant deferred work, capture in `follow-up.md` for a successor spec.

## Output Format

Return the review-fix result via `handoffs/review-fix-result-1.md` per the canonical inline-execution output format from the base template:

```markdown
# Review Fix: ifm-review-full

## Scope (from human-decision)
| Decision | Verdict | Items in Scope |
|----------|---------|----------------|
| Decision 1 (code) | APPROVE / REQUEST_CHANGES / BLOCK | C1, H1, M2, ... or "Fix all" or "None" |
| Decision 2 (lessons) | each lesson | Approve / Modify / Skip |
| Decision 3 (templates) | each template | Approve / Modify / Skip |

## Findings Addressed
| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| H1: description | High | Fixed | what was changed; file:line refs |
| M2: description | Medium | Fixed | what was changed |

## Deferred Findings (to follow-up.md, if authored)
| Finding | Severity | Reason |
|---------|----------|--------|
| {finding-id}: description | severity | "Deferred to successor spec; captured in follow-up.md item N" |

## Spec Amendments Applied
- spec.md line N: {row update or table addition with verbatim before/after quote}
- project-plan.md section N: {amendment description}
- follow-up.md created: {bullet list of deferred items}

## Lesson Changes Applied
- [list of lesson index changes; e.g., "Promoted `live-user-reproductions-belong-to-agent-browser-not-playwright` from weight 3 to weight 4 — updated lessons/index.yaml + lessons/live-user-reproductions-belong-to-agent-browser-not-playwright.md weight field"]

## Template Catalogue Changes Applied
- [list of pattern additions, modifications, or deprecations made to template files]
- Composition diagram sync: [describe how `templates/composition-diagram.md` was updated to reflect template file additions/removals/modifications, or state "reviewed, no changes needed" with reasoning]

## Validation Results
- type-check: pass / fail + verbatim output
- lint: pass / fail + verbatim output
- test: pass count / fail count + verbatim output
- make test: pass count / fail count + verbatim output
- lint:config: pass / fail + verbatim output
- build:free (if touched): pass / fail
- build:premium (if touched): pass / fail

## Re-Review Recommendation
- No re-review needed (fixes were narrow inline amendments) / Re-review recommended (substantive code changes — recommend the orchestrator re-dispatch the review subagent before documentation closes the task)
```

After producing the result, write a brief process reflection to `handoffs/process-reflection-review-fix-1.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool friction (handoff loading, scope-discrimination from human-decision verdict text, multi-file Edit coordination across spec.md + lessons/index.yaml + templates/composition-diagram.md). Do not describe what you fixed — that belongs in the review-fix result handoff.

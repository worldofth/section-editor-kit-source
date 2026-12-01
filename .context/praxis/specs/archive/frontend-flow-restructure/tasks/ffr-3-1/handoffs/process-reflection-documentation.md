# Process Reflection — ffr-3-1 Documentation Step

## What Went Well

1. **Clear handoff format from generator and evaluator**: Both handoffs were structured, detailed, and easy to parse. The generator's Deviations section clearly stated what was pre-approved, and the evaluator's independent re-checks validated the correctness without requiring re-derivation.

2. **Pre-approved divergences as a mechanism**: The plan's decision to defer field-shape and altitude-vocabulary choices to this task worked exactly as intended. Marking them as pre-approved at task-creation time eliminated friction at documentation time — no second-guessing, just recording what was planned.

3. **Byte-symmetric parity self-check architecture**: Having the generator run paired-grep and the evaluator independently re-run the same checks gave high confidence in the result. The consistency (exact match, count-for-count) meant documentation could rely on the audit trail without requiring a third independent verification.

4. **Assumption Validation Log third disposition**: The partial-evidence third disposition (leaving A4 at Pending with grounded evidence) was exactly right here. The task landed the schema and self-audited it; the independent parity audit belongs to ffr-3-review. Recording partial evidence preserves the audit trail without overclaiming.

5. **Coordination notes as a carry-forward mechanism**: The standing coordination note from ffr-2-review remained in scope; the new coordination notes (index.html vs .astro naming, governing-spec prose outside § Data Models) were explicit and correctly deferred to later phases.

## What Caused Friction

1. **Deviation count ambiguity**: The prompt asked for two pre-approved divergences (field shapes + altitude reconciliation as one, spec.md editing as another), but the generator's Deviations section described three things (field shapes, altitude reconciliation, vocabulary-coherence prose edits). Parsing which should be separate deviation entries vs. which were part of the same deviation required re-reading. A clearer distinction up front (e.g., "record these as Deviation 1, record this as Deviation 2") would have helped.

2. **Spec.md edit surface boundary**: The prompt says "Editing `frontend-flow-restructure/spec.md` as the seventh anchor file is likewise a pre-approved planner divergence," but the spec was already being edited as the canonical describer of the schema. Clarifying whether this "edit surface" refers to the fact that it was edited at all (vs. kept unchanged) or to the scope of what was edited within it (§ Data Models only) would have prevented a re-read.

3. **Assumption row scope confusion**: The template warns about auditing the wrong spec's AVL (don't audit the governing spec's rows when the spec-under-review is frontend-flow-restructure). This was clear, but the phrasing "the spec-under-review's own AVL" took one read-through to parse against the task's cross-spec edits.

## Suggestions for Improving Documentation Prompts

1. **Enumerate the expected deviations explicitly**: Instead of "record X and Y as pre-approved divergences," write "record Deviation 1: X (pre_approved: true, budget_counted: false) and Deviation 2: Y (pre_approved: true, budget_counted: false)." This removes ambiguity about grouping.

2. **Distinguish "edit authorization" from "scope boundary"**: When a task's scope includes editing a file, clarify whether the pre-approved divergence is that the file was touched at all, or that a specific section of it was touched. For cross-source parity tasks, "editing the anchor spec § Data Models as the canonical source for schema shapes" is clearer than "editing the spec as the seventh anchor file."

3. **Template note on assumption rows that remain Pending**: The partial-evidence third disposition is powerful, but the template could benefit from an explicit note: "If a row's evidence is partial (landed but not independently verified), leave `Current Status` at `Pending` and state the partial scope clearly in `Outcome`." A worked example (e.g., "A4 at Phase 3: schema landed and self-audited; closure awaits Phase 3 review's independent audit") would make the pattern clear.

4. **Mechanical check for coordination notes**: The template mentions running a mechanical check (`rg '^\s*deviations: \[\]'`) to verify task-level deviations are populated. A similar greppable-marker check for coordination notes (`rg 'COORDINATION-NOTE \(open\)'`) would help catch notes that weren't carried forward to the documentation result or session.

## Key Learnings

1. **Pre-approved divergences need explicit task-creation clarity**: This task confirmed that deferred design decisions work when they're settled clearly at task-creation time with a rationale (why these choices couldn't be locked earlier). The generator then applies the requirements directly, and documentation records the fact that the plan called for this deferral.

2. **The prose-sweep sub-discipline needs a lesson boundary callout**: The vocabulary-coherence prose edits (`layout` → `page` in behaviour-adjacent tokens) are NOT deviations when they're justified by avoiding in-file contradiction, but they DO need documenting in lessons-applied so future reviewers understand the scope of changes. The cross-source-schema-parity lesson's prose-sweep sub-discipline covers this, but flagging it explicitly would prevent the pattern from seeming like scope creep on a quick read.

3. **Byte-symmetric parity audits scale via self-check architecture**: Having both the generator and evaluator run the same paired-grep checks (and getting exact match) provides high confidence that the audit is correct. This pattern should be applied to other cross-source parity tasks.

---

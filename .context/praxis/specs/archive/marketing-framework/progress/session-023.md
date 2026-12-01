## Session 23 - 2026-07-22T00:00:00Z

### Task: mf-6-3 - check route SKILL (ad-hoc idea-vs-plan evaluation with optional note artefact)
**Status**: passed
**Complexity**: 1hr

### What was done

The documentation step recorded completion of mf-6-3, the third and final Cycle & Synthesis route. The generator authored `.frameworks/marketing/routes/check/SKILL.md` (234 lines), a lightweight ad-hoc conversation route that evaluates an idea against an active marketing plan. The evaluator ran a clean pass on iteration 1 with no findings — all structural checks, pattern-parity verification, portability greps, and qualitative review passed without issue.

The route implements the task's two pre-pinned design decisions faithfully: the verdict-vocabulary rename (replacing the brand donor's three-word set with plan-relative names "fits the plan," "fits with adjustment," "outside the plan"), and the plan-absent degradation (a graceful fallback when `plan.md` does not yet exist, distinct from the four resource-layer refusal gates). The four resource-layer gates execute in the settled order — foundation, tree, subject bootstrap, active cycle — each closing with the exact sentence "No check was run." when a prerequisite fails. The plan-absent case degrades to provisional evaluation against `cycle.yaml`'s capacity envelope plus any session artefacts present, with an honest no-verdict close when neither sources exist.

The route honours the lightweight no-gates boundary: at most ten exchanges from invocation to outcome; no numbered phases; no "wait for user to explicitly approve moving forward" gate sentence anywhere in the conversational flow. Capacity arithmetic is load-bearing whenever a recurring cost is in play. Every outcome must name its evidence in the plan section or the arithmetic. The optional note artefact is offered once, declined or accepted, and written only on acceptance with a narrow one-artifact-only commit discipline.

The note path mirrors the spec's Data Models entry (`subjects/{subject-id}/check/{date}-{slug}.md`) and the `init-subject` skeleton's scaffold, with a pin-sentence audit confirming byte-exact correspondence. The three-element contract is met: Element 1 (outcome definition), Element 2 (optional-note offer), Element 3 (conditional commit discipline with the five-step procedure).

### Assumption Validation Log audit

Row A6 (Cycle subtree granularity) is explicitly **not closed** by this task. The row states that check notes are subject-scoped, cycle-agnostic artefacts, and mf-6-3 realises the authoring surface for that artefact class. This is one half of A6's cut; the row's status remains **Pending** with validation disposition Phase 8 + SEK's first cycle, per the task prompt's explicit guidance that authoring the surface is not closing evidence.

### Coordination Notes

COORDINATION-NOTE (closed: phase-6-review): [mf-6-3] Literal-negation anti-grep gotcha in route NOT-Do sections — When a route's Boundaries/NOT-Do section must assert a donor-vocabulary rename by naming forbidden strings inside a negation sentence (e.g. "never produces 'Aligned'"), a plain-string-match zero-hit check (`rg -F`) will still match the forbidden word regardless of the surrounding negation prose. The generator caught this in the self-correction phase (rewrote Element 1 and NOT-Do to describe the donor vocabulary indirectly: "the brand donor's three-word verdict set" without quoting the words themselves), re-grepped to confirm zero hits, and recorded this as a process finding. The trap is not specific to this route and will recur for any future marketing or brand route whose deliverable must assert a donor-vocabulary rename by name in prose. (deferred: caught and corrected within this task's scope; flagged for future route authoring)

### Validations

- Structural verification: PASS (file exists, 234 lines, sole file, frontmatter fields set, nine H2 headings in order, four refusal branches with exact closing sentences, zero actual gate sentences despite negation prose)
- Pattern-parity: PASS (exact verbatim patterns verified: outcomes "fits the plan"/"fits with adjustment"/"outside the plan", channel-roles and capacity-allocation section anchors, hours-per-week key match, synthesis-plan reference, active cycle status convention; all anti-patterns zero-hit: Aligned/Adjustable/Misaligned brand-word check, foundation-section placeholder, underscored variant keys, logic-treatment term)
- Portability: PASS (zero matches for wp-component-editor, section-editor-kit, tom-hopkins, sek variants, npm/make/docker commands)
- Qualitative review: PASS (lightweight coherence; grounded outcomes with required evidence naming; capacity-adversary arithmetic load-bearing; idea-respecting tone on "outside the plan" framing; scope discipline on read-only boundaries; degraded-mode honesty in both plan-absent sub-cases; prose-over-lists communication-style compliance)

### Lessons Applied

No prescribed lessons (`lessons: []` in tasks/index.yaml). Cross-source schema parity discipline (standing practice per phase convention) was applied at four anchor points: note path against spec Data Models and init-subject skeleton (both read directly); plan section names against synthesise-plan's Plan Schema element and init File 13 (confirmed seven-section byte-exact heading list and absence of exclusions heading); capacity envelope keys against init File 7 cycle.yaml block (confirmed hours-per-week, budget-per-month, notes); active cycle status convention against init File 7 and sibling routes (confirmed identical pattern reuse).

### Files Changed (task-folder bookkeeping only; deliverable is production code)

- `.context/praxis/specs/marketing-framework/tasks/mf-6-3/handoffs/index.yaml` — updated to record generator, evaluator, and documentation results
- `.context/praxis/specs/marketing-framework/progress/session-023.md` — this file
- Documentation artefact recorded below in handoff

The production deliverable `.frameworks/marketing/routes/check/SKILL.md` was authored by the generator and is git-tracked under the repo's standard workflow.

### Next Action

Advance to mf-6-review (Phase 6 review task). All Phase 6 cycle-and-synthesis routes (mf-6-1, mf-6-2, mf-6-3) are now complete and ready for phase-review gate.

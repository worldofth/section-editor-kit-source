# Documentation — skt-4-4: Document the commented-template convention

You are the documentation step. The generator authored the commented-template convention doc that Phase 5/6 section templates follow. Follow `.context/praxis/templates/documentation/standard.md` in full. This prompt supplies task-specific context.

Spec path: `.context/praxis/specs/starterkit-themes`. Task id: `skt-4-4`. Task title: "Document the commented-template convention (config link + data-shape list + inline threading)". Complexity: 30min.

Do NOT run any state-changing git command — the orchestrator owns the commit. Read-only git is encouraged.

Follow the standard template's steps. Task-specific handling:

1. **Files Changed grounding.** Run `git status`. The change set is the one new file `.context/praxis/specs/starterkit-themes/conventions/commented-template-convention.md`. Note it is the byte-consistent convention that Phase 5 (skt-5-2 establishes it concretely) and Phase 6 both follow.

2. **Lessons Applied.** The task's `lessons` array is empty (`[]`) — record that; do not phrase it as a mismatch.

3. **Deviations.** If the generator departed from the spec's three-part comment framing (config link / field + data-shape list / inline threading), assess and record it. If it followed the spec, record `deviations: []` and do NOT add `skt-4-4` to `tasks_with_deviations`.

4. **Assumption Validation Log (Step 3a).** `spec.md` has an Assumption Validation Log. This task lays the groundwork for **A6** ("terse header comments stay accurate without an automated check") but does NOT validate it — A6 is tested empirically as the Phase 5/6 templates carry the convention. Walk the log as a checklist; record in the handoff's Assumption Log notes block that A6's status is unchanged here (the convention is now documented, but its "stays accurate without a checker" claim is exercised in later phases). Do not flip A6.

5. **Diagrams (Step 4).** This task's `diagrams` array is empty (`[]`) — skip; state the array is empty.

Commit type: `docs` (a markdown convention reference, no code). First line under 72 chars. Leave `Co-Authored-By` as the literal `{orchestrator will substitute}` placeholder.

Return your results using `.context/praxis/templates/handoff/documentation-result.md`.

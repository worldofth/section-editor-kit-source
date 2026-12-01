# Context References for disc-4-2

Read these files before starting the audit. They define the surface under audit, the procedure you follow, the schemas you verify against, and the no-fix discipline that governs every step.

## Runtime Reads — Surface Under Audit

- `.frameworks/discovery/routes/discovery-identity/SKILL.md` — the deliverable disc-4-1 produced. This is the primary target of your audit. Read it end-to-end before starting Step 2 of the audit procedure; you cannot catalogue discrepancies between documented and observed behaviour without knowing what is documented.

- `.context/praxis/specs/discovery-framework/tasks/disc-4-1/handoffs/generator-result-*.md` (highest-numbered iteration) — disc-4-1's generator handoff, including its Acceptance Reasoning section. Your audit cross-references the route's behaviour against what the generator claimed; contradictions are findings.

## Runtime Reads — The Procedure

- `generator/audit-procedure.md` (in this task folder) — the runbook you follow step-by-step. Do not improvise step ordering. Step 0 (pre-flight) through Step 5 (write deliverable) in order.

## Runtime Reads — Pattern Source

- `.context/praxis/specs/discovery-framework/tasks/disc-3-2/generator/prompt.md` and `.context/praxis/specs/discovery-framework/tasks/disc-3-2/generator/audit-procedure.md` — the Phase 3 audit pattern that validated init end-to-end. disc-4-2 follows the same shape: pre-flight / read the route / simulate end-to-end / catalogue findings / restore working tree / write deliverable. The audit semantics and no-fix discipline apply identically.

## Runtime Reads — Schema Authorities (used to evaluate observed behaviour)

- `.frameworks/discovery/routes/init/SKILL.md` — the init route that scaffolds `.context/discovery/`. Your audit will simulate init (same pattern as disc-3-2 did) to produce a populated tree for exercising discovery-identity against. Two high findings against this file remain open pending disc-3-review review-fix; the audit may proceed against the file as-is, but findings attributable to init (not to discovery-identity) should be flagged as out-of-scope observations, not re-catalogued.

- `.context/praxis/specs/discovery-framework/spec.md` — the Acceptance Criteria section (what a "usable" session artefact looks like) and Data Models section (the session artefact's prose + YAML appendix shape). Your audit's per-element verdicts reference these as the authoritative spec.

- `.context/praxis/specs/discovery-framework/project-plan.md` — Phase 4 section, especially the "Validation" paragraph for disc-4-2, which names the autonomous-vs-live-facilitation boundary and the deliverable's expected shape.

- `.frameworks/discovery/templates/frameworks/ikigai.md`, `dharma.md`, `golden-circle.md`, `archetypes.md` — the four identity-category framework definitions. Your audit cross-references the SKILL.md's per-framework facilitator notes against these; contradictions are findings.

- `.frameworks/discovery/templates/questions/{ikigai,dharma,golden-circle,archetypes}/index.yaml` — question corpora for the identity category. Spot-read one or two to confirm the question-entry schema matches what discovery-identity's documented question-deployment loop expects.

## Runtime Reads — Handoff Templates

Required on every generator run. Open them before writing the generator-result:

- `.context/praxis/templates/handoff/generator-result.md` — schema for `handoffs/generator-result-N.md`
- `.context/praxis/templates/handoff/process-reflection.md` — schema for `handoffs/process-reflection-generator.md`
- `.context/praxis/templates/generator/audit.md` — the audit template's default deliverable structure (Header, Summary, Per-unit table, Findings, Recommendations, Out-of-scope, Git status). Your `generator/findings.md` follows this structure.

## The Autonomous-vs-Live Boundary (Load-Bearing)

This is the most important discipline of this task beyond the no-fix rule.

A discovery session is a conversational workshop with a human subject. It cannot be fully exercised by a coding agent running autonomously — the dialogic portion (deploying questions, receiving depthful answers, surfacing follow-ups, drawing out retrospective notes) requires live human facilitation.

Your audit scope is what IS autonomously exercisable:

1. **Documented structure** — the SKILL.md's phases, gates, elements, refusal, facilitator notes, Boundaries, and frontmatter all exist on paper and can be verified structurally.

2. **Schema consistency** — the artefact shape documented in Element 4, the skip-log entry shape in Element 2, and the session-template stub (produced by init as File 2 of 9 under `.context/discovery/templates/session.md`) must be mutually consistent. Mismatches are findings.

3. **Init interoperation** — the SKILL.md loads from `.context/discovery/frameworks/index.yaml`, `.context/discovery/questions/{framework-id}/index.yaml`, `.context/discovery/frameworks/{framework-id}.md`. All of these must exist after running init; their schemas must match what the SKILL.md documents it loads. Verify by simulating init and then reading the resulting tree.

4. **Hypothetical trace** — walk through the SKILL.md's documented phase flow as if a user were invoking discovery-identity with a subject-id. At each phase and each element, ask: would the documented behaviour produce a sensible outcome? Are there gaps where a live user would be blocked, confused, or given contradictory instructions? Catalogue gaps as findings.

5. **Artefact-format dry-run** — write a minimal synthetic session artefact conforming to the documented Element 4 format (not to a real subject, just a syntactic dry-run) and confirm it parses: the prose section is valid markdown, the `---` separator lands cleanly, the YAML appendix parses. Discard the synthetic artefact (it must not persist after restore).

What is NOT autonomously exercisable:

- A live session with real dialogue. The quality of the workshop — whether the questions land, whether the user feels depth, whether re-entry actually picks up naturally — requires a human-paired run. Record this explicitly as an out-of-scope observation in your deliverable, named exactly: **"Live facilitation not exercisable autonomously"**. Do not attempt to simulate user responses; autonomous fabrication would produce false signal.

- Session artefacts against the user's actual brand. The plan says "run a session against the user's own brand" for disc-4-2; that framing anticipates a human-paired run. Your autonomous portion writes the findings document from the autonomously-exercisable surface; the human may choose to run a live session separately and feed observations back, but that is not part of this task's coding-agent work. Record this also as an out-of-scope observation.

The phase review (disc-4-review) sees your findings document and decides whether Phase 4 is production-grade based on both the autonomously-exercisable findings and the out-of-scope observations. Honesty about the boundary is essential — claiming coverage of live facilitation would mislead the review.

## No-Fix Discipline

Every temptation — silently correcting a typo in the SKILL.md, patching init's nested-fence issue, re-structuring a section that looked unclear — must be refused. The phase review's human-decision gate depends on clean signal: findings surface, the human decides which to close, and a remediation task (or review-fix) executes the fix with full context.

Apply `out-of-scope-validation` behaviourally. If you notice something outside the audit scope (e.g., a typo in `.frameworks/discovery/routes.md`, a thin passage in a Phase 2 question detail file, an init finding that disc-3-review has already catalogued), write it under "Out-of-scope observations" and leave the code untouched.

The only files you create or modify during this task:

- `generator/findings.md` — your deliverable (the audit report)
- `handoffs/generator-result-{N}.md` — the generator-result handoff
- `handoffs/process-reflection-generator.md` — your process reflection

Everything else must be byte-identical to its pre-task state when you finish. If you simulated init (writes to `.context/discovery/`), you MUST `rm -rf .context/discovery/` before handoff. Run `git status` after cleanup and confirm.

The evaluator will fail this task if any file other than the named deliverable (and task-folder artefacts) is modified, staged, or left behind.

## Working Directory

All file operations must use `/data/projects/wp-component-editor/` as the base. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

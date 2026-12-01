# Task Creation Result — bcf-6-2

## Task Overview

- **ID**: bcf-6-2
- **Phase**: 6 (Synthesis + ad-hoc routes)
- **Title**: Author check ad-hoc route SKILL (idea-vs-brand conversational test)
- **Complexity**: 1hr
- **Default model**: opus

**Position in spec.** Phase 6's second task. Authors the brand framework's lightweight ad-hoc idea-vs-brand alignment test. After bcf-6-2 closes, 7 of 8 brand routes are shipped (init, brand, brand-framework, category-retrospective, review-questions, synthesise-system, check). Closes AC7 (check three-outcome shape) and structurally advances A7 (single-shot conversational shape with optional artefact).

## Template Catalogue Patterns Referenced

**Generator template — `templates/generator/skill-implementation.md` (parent template, adapted).** Selected over `session-skill.md` because check is intentionally NOT phase-gated. session-skill's phase-gating framing would impose unwarranted ceremony — the lightweight single-conversation shape (≤ 10 exchanges) is the load-bearing brand-extension. This is the second brand-spec route to use the parent template for a non-phase-gated runtime shape (bcf-5-1 orchestrator was the first; same rationale).

**Pattern source — no perfect sibling.** Check is genuinely novel in shape. The closest analogues:
- The brand orchestrator (`brand`) — single-response no-phase-gates dispatch. Check borrows the "no phase gates" precedent and the user-initiated-only nature (mirroring the orchestrator's Element 1 anti-clause).
- Discovery's synthesise-foundation — provides the Pre-init Refusal two-branch shape (check mirrors it with the brand-specific foundation-first ordering).
- `templates/generator/skill-implementation.md` parent — general SKILL authoring discipline.

The generator prompt explicitly names "check is genuinely novel in shape" and prescribes authoring from scratch using skill-implementation.md as background with six load-bearing constraints (no phase-gated flow; lazy-relevant-framework loading; three-outcome verdict; optional artefact; commit-when-produced; user-initiated-only). The Three-Element Contract structures the SKILL's auditable surface.

**Evaluator template — `templates/evaluator/prompt-markdown-only.md` (adapted).** validations array is empty; deliverable is one SKILL.md file. Phase Po is skipped with codified rationale (nineteen-consecutive-precedent default-skip applies after bcf-6-1 added its skip). Phase A (Two-Pass Acceptance Audit) runs because the generator prompt prescribes Acceptance Reasoning Enumeration. Phase R does not apply.

Evaluator's Phase S has SEVEN structural sub-checks specific to check: S1 file presence + length (150-220 lines reflecting the lightweight no-phase-gates shape); S2 frontmatter with both `<subject-id>` and `<idea>` slots; S3 seven-section H2 spine WITHOUT a Phase-Gated section AND verbatim grep for the anti-finding (any `### Phase` H3 or "Wait for user to explicitly approve moving forward" gate is Critical); S4 two-branch refusal shape; S5 Three-Element Contract H3 spine with per-element content verification (Element 1 4-framework cap + user-asks-when-uncertain branch + lazy-load enforcement; Element 2 three outcomes verbatim + Misaligned recovery path NOT in footnote + no-fourth-outcome assertion; Element 3 artefact path + filename convention + commit-when-produced + narrow staging); S6 lazy-context-loading discipline verbatim grep; S7 Boundaries + What-Route-NOT-Do required statements.

Evaluator's Phase P (Pattern-Parity) is unusual for this task — there is no canonical pattern source to diff against. P1 verifies frontmatter parity against the brand orchestrator (similar field set, different argument-hint shape). P2 verifies absence of phase-gated H3 by `rg`-ing the orchestrator (zero hits — orchestrator is single-response), the runner (three hits — runner is phase-gated), and check (must be zero hits — check follows orchestrator's no-phase-gates precedent, NOT the runner's). P3 verifies the orchestrator's user-initiated-only anti-clause is mirrored in check's Philosophy section. P4 verifies the Misaligned recovery path's argument signature matches the runner's actual argument-hint. P5 verifies the relevance heuristic's framework ids match the registry's 24 ids verbatim.

Evaluator's Phase Q (Qualitative Review) has SIX sub-checks tuning review criteria toward this task's domain: lightweight no-phase-gates discipline; three-outcome verdict shape with Misaligned recovery NOT in a footnote; lazy-relevant-framework loading heuristic with concrete idea-type → framework-id mappings + user-asks-when-uncertain branch + 4-framework hard cap; optional artefact and commit-when-produced; user-initiated-only nature explicitly named; single-voice main-thread operation.

**Documentation template — `templates/documentation/standard.md` (the standard variant).** Selected because check is well-specified with minimal authoring latitude. The contract is clear; deviations are unlikely. The standard variant's no-deviation structure is the right fit.

## Validations Rationale

`validations: []`. The deliverable is one SKILL.md file (markdown). No type-check, lint, test, or build automation applies. Validation runs structurally via the evaluator's Phase S + P + Q + A. Per `.context/praxis/config/commands.json`, the project has TypeScript validations but none apply to markdown deliverables.

## Prompt Design Choices

**Generator prompt is optimised for**: (a) the lightweight no-phase-gates discipline (the SKILL must NOT borrow workshop-route ceremony; the conversational evaluation flow lives in one H2 section as prose); (b) the lazy-relevant-framework loading heuristic at the route level (≤ 4 framework artefacts; user-asks-when-uncertain branch; concrete idea-type → framework-id mappings); (c) the three-outcome verdict shape with Misaligned routing back to brand-framework explicitly (NOT in a footnote — the discipline is load-bearing); (d) the optional artefact + commit-when-produced discipline (no artefact = no commit; narrow staging; default-on-silence is to close without an artefact).

**Context files chosen**:

- `generator/context-references.md` — the four-surface briefing: (Surface 1) "check is genuinely novel in shape" naming closest analogues (orchestrator user-initiated-only; synthesise-foundation Refusal shape; skill-implementation.md general discipline); (Surface 2) anchor facts naming the four load-bearing brand-extensions (lightweight no-phase-gates; lazy-relevant-framework loading; three-outcome with Misaligned routing back; optional artefact + commit-when-produced); (Surface 3) predecessor runtime-reads (orchestrator's user-initiated-only anti-clause; runner's argument signature; registry's 24 framework ids); (Surface 4) live-files-win override.

No `canonical-sources.md` static context file (no canonical schema source to mirror byte-for-byte). The cross-source discipline at this scale is: (a) orchestrator's user-initiated-only anti-clause; (b) runner's argument signature; (c) registry's framework ids. These are anchor-fact references in context-references.md, not load-bearing schemas requiring verbatim quote.

**Predecessor deviations reflected**:

- bcf-5-1 (orchestrator) — Element 1's user-initiated-only anti-clause for `check` and `foundation-impact`. The generator prompt's Step 4 Philosophy section mirrors this verbatim, and the evaluator's Phase P3 cross-source verifies the mirroring.
- bcf-5-2 (runner) — argument signature `<subject-id> <framework-id>`. The Misaligned recovery path in Element 2 names `/brand brand-framework {subject-id} {framework-id}`. Evaluator's Phase P4 cross-source verifies.
- bcf-1-3 (init) — File 1 registry's 24 framework ids. The relevance heuristic in Context Loading step 5 uses these ids verbatim. Evaluator's Phase P5 cross-source verifies.

## Lessons Applied

One prescribed lesson (from `tasks/index.yaml` bcf-6-2 entry):

1. **`conversational-vs-autonomous`** (weight 4, platform). The lesson distinguishes conversational facilitators (main-thread, no subagents, the SKILL prose IS the runtime) from autonomous routes (the SKILL spawns subagents to do work). Check is conversational — its runtime is a short dialogue with the user. The generator prompt's Step 4 Philosophy section names this explicitly ("single-voice main-thread facilitation; no sub-agents"); Boundaries section reinforces ("Runs in the main conversation thread. Does not spawn sub-agents"). The lesson's guidance is operationalised by the prompt's prescription that the SKILL prose itself is the runtime — its detailedness is what enables Phase 7 behavioural validation via verbatim recording from SKILL prose.

## Concerns and Risks

**Novel-shape risk**: check has no perfect sibling pattern source. The generator may default to either: (a) borrowing session-skill phase-gating ceremony (the wrong shape — ceremony breaks the lightweight purpose); or (b) under-specifying the contract (skipping the Three-Element Contract structure that makes the route auditable). The evaluator's Phase S3 anti-finding grep (zero hits expected for `### Phase` and "Wait for user...") catches (a); the Phase S5 enumeration of three Elements catches (b). The static context-references.md briefing names "check is genuinely novel in shape" explicitly to head off the (a) failure mode.

**Lazy-loading discipline at the route level**: the relevance heuristic in Context Loading step 5 covers common idea types but is not exhaustive. The generator may inflate the heuristic into a full taxonomy (over-engineering) or leave it too thin (under-specified). The evaluator's Phase Q3 sub-check flags both failure modes; the prompt prescribes the heuristic as "covers the common cases and provides a structured starting point" — explicit limit on scope.

**Misaligned recovery path placement**: the discipline that the Misaligned recovery path is NOT buried in a footnote is load-bearing. The evaluator's Phase S5 + Phase Q2 sub-checks audit placement in the prose body. The Gotchas paragraph in the project-plan names this explicitly; the generator prompt's Element 2 spec carries the rule verbatim.

**Forward dependency on bcf-6-3**: foundation-impact (bcf-6-3) is the sibling ad-hoc route. The two share the user-initiated-only discipline AND the two-branch Pre-init Refusal pattern. bcf-6-2's Pre-init Refusal will be the precedent bcf-6-3 mirrors. If bcf-6-2 deviates from the orchestrator's two-branch refusal shape, bcf-6-3 will inherit the drift — this is why the evaluator's Phase S4 is precise.

**No canonical schema source**: unlike bcf-6-1 (synthesise-system) which has spec.md Data Models as a canonical schema source for voice.yaml/rules.json/tokens.json, check has no equivalent schema-pin file. The cross-source discipline operates at the anchor-fact level (orchestrator anti-clause; runner argument signature; registry framework ids) rather than the byte-for-byte schema-parity level. The evaluator's Phase P3/P4/P5 verifies the anchor-fact agreement.

## Files Produced

- `.context/praxis/specs/brand-creation-framework/tasks/bcf-6-2/index.yaml`
- `.context/praxis/specs/brand-creation-framework/tasks/bcf-6-2/manifest.yaml`
- `.context/praxis/specs/brand-creation-framework/tasks/bcf-6-2/handoffs/index.yaml` (empty entries)
- `.context/praxis/specs/brand-creation-framework/tasks/bcf-6-2/generator/prompt.md`
- `.context/praxis/specs/brand-creation-framework/tasks/bcf-6-2/generator/context-references.md`
- `.context/praxis/specs/brand-creation-framework/tasks/bcf-6-2/evaluator/prompt.md`
- `.context/praxis/specs/brand-creation-framework/tasks/bcf-6-2/documentation/prompt.md`
- `.context/praxis/specs/brand-creation-framework/tasks/bcf-6-2/handoffs/task-creation-result.md` (this file)

The generator's deliverable, when bcf-6-2 runs through work-next, will be:

- `.frameworks/brand/routes/check/SKILL.md` (new file, ~150-220 lines)

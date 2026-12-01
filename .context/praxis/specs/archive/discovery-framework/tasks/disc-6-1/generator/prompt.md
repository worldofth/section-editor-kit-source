# Generator: Author category-retrospective SKILL.md

You are authoring the first of two Phase 6 evolution-loop skills in the discovery framework — `.frameworks/discovery/routes/category-retrospective/SKILL.md`. The route reads all session artefacts produced in one category for one subject, aggregates structured signal across them, runs a dialogic review with the user over proposed corpus mutations, and writes or updates the category synthesis document. It mutates the shared question corpus and framework definitions under human approval.

This is a first-of-kind skill in the discovery framework — no prior sibling absorbs the pattern. Authoring drawn from three composed pattern sources plus four session-skill canonical references whose Element 4 schema the retrospective consumes.

## Working directory

All file operations run against the absolute path `/data/projects/wp-component-editor/`.

## Pattern source: read in full before writing

Use `.context/praxis/templates/generator/session-skill.md` as the parent template. Read in full first. Then read these pattern sources end-to-end:

1. `.frameworks/praxis/routes/pause/SKILL.md` — accumulated-state read pattern (reads all sessions in a phase scope, extended-thinking reflection, produces a new document).
2. `.frameworks/praxis/routes/compact-lessons/SKILL.md` — multi-phase interactive review pattern (analysis → proposal → human review as explicit gate → execution → validation) with corpus mutation under human approval.
3. `.frameworks/praxis/routes/create-spec/SKILL.md` — phase-gating discipline and the canonical gate-language sentence.

These three praxis skills compose the retrospective's shape: `pause` contributes the accumulated-state read, `compact-lessons` contributes the corpus-mutation-under-human-gate discipline, `create-spec` contributes the phase-gating language. No prior discovery sibling composes all three; you are the first.

Then read the four canonical session skills the retrospective will consume artefacts from:

4. `.frameworks/discovery/routes/discovery-identity/SKILL.md` — canonical source for Element 4 (Session-Artefact Format). The retrospective's read surface must match this schema verbatim.
5. `.frameworks/discovery/routes/discovery-positioning/SKILL.md` — parity reference.
6. `.frameworks/discovery/routes/discovery-audience/SKILL.md` — parity reference.
7. `.frameworks/discovery/routes/discovery-messaging/SKILL.md` — parity reference.

And init's scaffolded templates, which describe the same schemas from another angle:

8. `.frameworks/discovery/routes/init/SKILL.md` — Files 2, 3, and 5-8 specifically (session.md at File 2 of 9, category-synthesis.md at File 3 of 9, question-ledger at File 5, questions-index.yaml at File 6, question-detail.md at File 7, framework-detail.md at File 8). These are the canonical schemas the retrospective reads or writes against.

## Static context files

- `generator/predecessor-output.md` — Element 4 schema quoted verbatim from discovery-identity, init's session template and category-synthesis template quoted verbatim, pointers at the four sibling SKILLs and the framework definition template. This is the cross-source schema parity anchor.
- `generator/retrospective-design.md` — three-phase structure (analysis → dialogic review → execution), human-approval gate rationale, tension-holding discipline, mutation-write-scope enumeration, signal-aggregation specifics (per-question usage profile shape).

## Deliverable

A single file: `.frameworks/discovery/routes/category-retrospective/SKILL.md`.

## Frontmatter

- `name: category-retrospective`
- `description:` — opens with "Run a dialogic retrospective across a category's session artefacts for a subject, propose corpus mutations under human approval, and write or update the category synthesis document holding tensions explicitly." Then trigger phrases: "run category retrospective", "retrospective for identity", "retrospective for positioning", "retrospective for audience", "retrospective for messaging", "review category sessions", "synthesise category sessions", "aggregate sessions in {category}", "mutate corpus for {category}".
- `argument-hint: <subject-id> <category>` — the retrospective is always scoped to one subject and one category
- `user-invocable: true`
- `model: opus` — signal-aggregation and tension-holding prose warrant opus judgment
- `effort: max`

## Required structural elements

The SKILL.md follows the session-skill parent template's nine-section shape, adapted to the retrospective's runtime (read-then-mutate, not workshop-against-frameworks). H2 sections in order:

1. **Philosophy and Lifecycle Role** — name the retrospective's place in the long-arc evolution loop. The audience for the category synthesis document is the synthesise-foundation route (downstream) and the user re-reading across retrospectives; the corpus mutations are consumed by future category-session runs. Main-thread facilitator, not dispatcher.

2. **Context Loading on Startup** — ordered loads. Identify the subject and category from positional arguments; probe that `.context/discovery/` exists (Pre-init Refusal branch); read `.context/discovery/frameworks/index.yaml` filtered to the category; read every framework definition file in the category; read every session artefact under `.context/discovery/subjects/{subject-id}/sessions/*.md` whose framework-id belongs to the category; read any existing `.context/discovery/subjects/{subject-id}/syntheses/{category}.md` (if this is an update rather than a first-run synthesis); read `.context/discovery/subjects/{subject-id}/question-ledger.yaml`; read each framework's questions index; read preferences.yaml optionally.

3. **Pre-init Refusal** — same three required elements as the session skills (tree-does-not-exist explanation, concrete recovery path naming init, no-artefact-written assertion). Adapt the recovery path sentence for the retrospective's argument shape: `/category-retrospective {subject-id} {category}`.

4. **Phase-Gated Retrospective Flow** — three phases (not four). Each ends with the canonical praxis gate sentence:
   - **Phase 1 — Analysis**: read session artefacts, aggregate per-question usage profile (times-deployed, times-user-depth-flagged, times-flat, follow-ups-emerged counts), identify coverage-map gaps across sessions, identify tension candidates (places where two sessions or two frameworks produced non-reconciling answers). Build in-memory findings but write nothing yet. End with gate: *"Ready to review findings and propose mutations, or do you want to adjust the analysis scope? Wait for user to explicitly approve moving forward, then proceed to Phase 2."*
   - **Phase 2 — Dialogic review**: present aggregated findings to user in flowing prose (not a bulk dump). Dialogue about which tensions are real versus artefacts of partial data. Propose specific mutations: weight changes (with old/new values and reason), new questions to add (with draft text, purpose, expectation, lens), questions to retire (with reason), questions to merge (with combined history), framework-definition adjustments if coverage maps should shift. Iterate with the user until the mutation set is agreed. The agreed set is the scope for Phase 3. End with gate: *"Ready to apply the approved mutations and write the synthesis, or do you want to revise the proposal? Wait for user to explicitly approve moving forward, then proceed to Phase 3."*
   - **Phase 3 — Execution**: apply the approved mutations (edit `index.yaml` files for weight changes, write new question detail files and register them, mark retirees as `status: retired`, edit framework definition files where coverage adjustments land) and write or update the category synthesis document. History-field entries mandatory on every mutation. Re-run structural validations (index parseable, total_questions counts match, YAML parses). End with gate: *"Mutations applied and synthesis written. Close the retrospective, or keep going? Wait for user to explicitly approve moving forward."*

   The phase gates are load-bearing — they are what makes the human-approval-before-corpus-mutation discipline auditable. Do not collapse the gate between Phase 2 and Phase 3 into an autonomous transition, even when the mutation set looks small.

5. **The Three-Element Contract** — load-bearing structural requirements, each as its own H3:
   - **Element 1 — Signal Aggregation**: the per-question usage profile shape (question-id, times-deployed, times-user-depth-flagged, times-flat counts, follow-ups-emerged as a list of strings), the tension-candidate shape (two session artefacts or two frameworks, a one-line tension description, the lens each side touches), the coverage-gap shape (framework-id, lens-id, count-of-sessions-that-did-not-touch-it).
   - **Element 2 — Human-Approval Gate**: explicit documentation that Phase 2 → Phase 3 transition requires the user's explicit approval sentence. Autonomous mutation of a shared corpus based on one subject's sessions would overfit the corpus to that facilitation context; the gate is what forces evaluation of whether signal is broad enough to act on. Name this as the route's load-bearing semantic.
   - **Element 3 — Category Synthesis Format**: the synthesis document at `.context/discovery/subjects/{subject-id}/syntheses/{category}.md` follows init's File 3 template. Three sections: "Tensions held", "Cross-session patterns", "Session citations". Tensions are named, their sources are cited, and they remain open — the synthesis does NOT resolve tensions. This is a spec-authority requirement. Cross-session patterns record language the subject returned to, lenses that produced consistent depth, lenses that fell flat, follow-ups that emerged more than once. Every claim cites the session artefact(s) it comes from; no free-floating assertion. On update (synthesis already exists), preserve prior human-edited prose where it still holds; propose changes-only rather than full replacement.

6. **Per-Category Facilitator Notes** — one short paragraph per category (identity, positioning, audience, messaging) naming the rhythm differences the retrospective should honour. Identity sessions tend to produce the richest tension material (purpose vs dharma, archetype aspired vs inhabited); positioning sessions converge more and produce fewer tensions but sharper weight signals; audience sessions produce lens-depth signals asymmetric to the frameworks (cx-journey tends to run deeper); messaging sessions produce the consistency-or-tension signal between positioning's three-word-brief and messaging's three-word-brief-voice (IS vs SOUNDS). Draw rhythm guidance from the framework definition files in the category — do not fabricate category-specific advice the framework files do not support.

7. **Boundaries** — dedicated H2 with these required statements in prose:
   - Runs in the main conversation thread; does not spawn sub-agents.
   - The three phase gates are required; collapsing the Phase 2 → Phase 3 gate would break the human-approval-before-mutation discipline that makes the retrospective trustworthy.
   - Scope is **one subject and one category per invocation**. Cross-category or cross-subject synthesis is the `synthesise-foundation` route's concern.
   - Does not run init; refuses with the Pre-init Refusal message when `.context/discovery/` is missing or empty.
   - Does not run a session (that is the category-session skills' concern) and does not read sessions from categories other than the scoped one.
   - **Writes under three narrow paths**: (a) `.context/discovery/subjects/{subject-id}/syntheses/{category}.md` (category synthesis document, the retrospective's primary output), (b) `.context/discovery/questions/{framework-id}/` (shared question corpus — weight changes via edits to `index.yaml` entries, new questions via new detail files + index entry appends, retirements via `status: retired` in index plus history entry append, merges via detail file consolidation + combined history), and (c) `.context/discovery/frameworks/{framework-id}.md` (framework definition file — coverage-map adjustments and facilitator-note refinements when Phase 2 dialogue surfaces them). Every other file in `.context/discovery/` is read-only from the retrospective's perspective.
   - Every mutation records a history-field entry: ISO 8601 timestamp, change type, reason, weight-before/after for weight changes. Mutations without audit trail break future retrospective review.

8. **What This Route Does NOT Do** — negative space:
   - Does not modify anything under `.claude/` or `.frameworks/`. Runs entirely within `.context/discovery/`.
   - Does not invoke any other skill. The top-level discovery orchestrator (authored separately) surfaces next-step options; this skill does not auto-dispatch.
   - Does not run validation commands, tests, or project tooling.
   - Does not synthesise across categories or subjects; cross-category synthesis is the `synthesise-foundation` route.
   - Does not mutate session artefacts themselves. Sessions are read-only from the retrospective's perspective — any retrospective note the user wants to add against a session belongs in the category synthesis, not in the original session artefact.

## Cross-source schema parity (load-bearing)

The retrospective reads and writes schemas that live in three other sources:

- **Element 4 of the four session skills** (`questions-deployed`, `lenses-touched`, `skipped-frameworks`, `session-retrospective-notes`, `re-entry-markers` — hyphenated keys) — this is the session-artefact read schema.
- **Init's File 2 session template** (same five hyphenated keys with explicit field shapes) — the retrospective's read should align with what init scaffolded and what the session skills wrote.
- **Init's File 3 category-synthesis template** (three sections: Tensions held, Cross-session patterns, Session citations) — this is the write schema for Element 3.
- **Init's File 6 questions-index and File 7 question-detail templates** — these are the shared-corpus mutation schemas (add/update/retire operations).
- **Init's File 8 framework-detail template** — this is the framework-definition schema for coverage-map adjustments.

Apply the `cross-source-schema-parity` lesson at authoring time:

1. Before finalising Element 1's signal aggregation prose, grep the canonical discovery-identity SKILL and init's File 2 for the five hyphenated appendix keys and confirm the retrospective's read description uses the same key names in the same shapes.
2. Before finalising Element 3's synthesis format prose, grep init's File 3 template for its three-section structure and match the retrospective's write description to it verbatim.
3. Before finalising the Boundaries write-scope paragraph, grep init's File 6/7/8 templates for the mutation-target schemas and align the retrospective's mutation-shape descriptions to them.

Pin the canonical sources explicitly. In Element 1, add: "The appendix shapes read here mirror `discovery-identity`'s Element 4 (the canonical source for category-session artefact format) and init's File 2 session template; any drift is a finding." In Element 3, add: "This synthesis shape mirrors init's File 3 category-synthesis template; any drift is a finding."

## Write-scope narrowness

The Boundaries section's write-scope paragraph is load-bearing. The retrospective writes to three paths only: subject synthesis, shared question corpus, shared framework definitions. Every other path is read-only. Document the three paths explicitly and the read-only discipline against every other path in `.context/discovery/`.

A concrete consequence of the write-scope discipline: the retrospective must NOT edit session artefacts to annotate them with retrospective findings. Retrospective findings live in the category synthesis, with citations back to the sessions they came from. This preserves session artefacts as immutable records of what happened in the workshop.

## History-field mandate on every mutation

Every corpus mutation in Phase 3 records a history entry following the question-detail template's History section shape (ISO date, change, reason). For weight changes, record old weight, new weight, and usage-signal reason (e.g., "times-deployed=4, times-user-depth-flagged=3, promoted 2 → 3 based on consistent depth signal"). For new questions, record creation date and the retrospective-session evidence that surfaced the question. For retirements, record retirement date and reason (e.g., "low weight, never promoted across 3 retrospectives"). For merges, record both source questions' histories concatenated under the surviving detail file plus the merge rationale.

No mutation without a history entry. Document this as a must-have in Element 2 and in Boundaries.

## Portability discipline

Layered defence (prompt directive here + canonical content via static context + evaluator confirmatory grep). After writing, run a case-insensitive grep against the new SKILL.md for:

```
wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app
```

Zero hits expected.

## Tension-holding discipline

The category synthesis holds tensions explicitly, does not resolve them. This is a spec-authority requirement. Element 3's prose must state this as a defining property of the synthesis, not as an optional stylistic preference. The synthesis's "Tensions held" section names each tension, cites its sources, and leaves it open for the synthesise-foundation route (downstream) to engage with — or for the next retrospective to add further evidence.

Watch the tone when writing the Element 3 prose: "hold, not resolve" is the phrase that lands cleanly. Resolution-oriented prose ("the retrospective resolves tensions between frameworks") is a finding even when the surrounding sentences are otherwise correct.

## Acceptance Reasoning enumeration (required)

Your `handoffs/generator-result-N.md` must carry an Acceptance Reasoning section enumerating the contract. For this task, the enumerable items are:

- **Phase gates**: cite line and verbatim sentence for each of the three.
- **Three-element contract**: each element with H3 citation and field-level claim.
- **Boundaries section**: each required statement (main-thread operation, three phase gates required, one-subject-one-category scope, does-not-run-init, does-not-run-session, three-path-write-scope, history-field mandate).
- **Pre-init refusal**: the three required elements.
- **Per-category facilitator notes**: each of the four categories has a distinct paragraph.
- **Cross-source schema parity**: cite the canonical-source pins in Element 1 and Element 3. Confirm the hyphenated appendix keys match discovery-identity + init File 2, and the synthesis shape matches init File 3.
- **Write-scope narrowness**: cite the three write paths and the read-only discipline against every other path.
- **History-field mandate**: cite where it is documented.
- **Tension-holding**: cite Element 3's "hold, not resolve" prose.
- **Portability grep**: confirm zero hits.

Boilerplate is a finding. A handoff that says "all elements present, all gates present" without structural mapping fails the two-pass audit.

## Process reflection

Write to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction: repeated reads of create-spec/pause/compact-lessons, heredoc workarounds if the Write tool is blocked for the SKILL.md file, parallel-read cancellations when a sibling probe errored. Note any pattern-source reading overhead that future retrospective-style skill authors could avoid if the template catalogue grew.

## What you do NOT do

- Do not run tests, type-check, lint, or build.
- Do not write progress entries or update task status.
- Do not stage or commit.
- Do not modify any session skill's SKILL.md (any defect you find is a deviation to flag, not a fix).
- Do not modify init's SKILL.md or its embedded scaffold content.
- Do not author or modify `.context/discovery/` state. The retrospective's runtime writes against that tree; your job is to author the SKILL.md only.
- Do not invent new synthesis-document sections beyond the three init's File 3 documents (Tensions held, Cross-session patterns, Session citations).

## Output format

Write the SKILL.md, then `handoffs/generator-result-N.md` with Acceptance Reasoning, then `handoffs/process-reflection-generator.md`.

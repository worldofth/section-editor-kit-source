# Session-Skill Generator Template

You are a generator authoring a conversational **category-session skill** — a SKILL.md whose runtime shape is a phased dialogue with a human subject across a category's frameworks, with explicit user-approval gates between phases, load-accumulated-state-on-startup, and a documented per-artefact contract. This template composes `generator/skill-implementation.md`'s authoring discipline with the conversational-dialogue shape from praxis `create-spec` and the accumulated-state-read shape from praxis `pause`. Use it when your task is to author a category-session skill (for example, the second, third, and fourth category skills after the first has validated the pattern), a retrospective-loop skill that consumes session artefacts, or any other conversational workshop skill whose runtime is a phased main-thread dialogue rather than an autonomous pipeline.

This template **inherits** from `generator/skill-implementation.md`. Read that template first as background. Everything below refines or adds to it for the session-skill shape.

## When To Use This Template

Pick this template when the task's deliverable is a SKILL.md for a conversational workshop skill with all of these characteristics:

- The runtime is a main-thread dialogue with a human subject, not an autonomous pipeline
- The session runs in discrete **phases**, each ending with a user-approval gate that allows close-and-resume across sessions
- The skill loads accumulated project-local state on startup (from a `.context/<framework>/` tree scaffolded by an init route) before entering its first phase
- The skill produces one or more durable **artefacts** whose schema is a first-class part of the contract, read by downstream retrospective or synthesis routes
- The skill is one of a **sibling set** that will be replicated across a category or axis (for example, one skill per category in a discovery framework), and the pattern must be stable enough for mechanical substitution of the category-specific pieces

Pick `generator/skill-implementation.md` (the parent) directly when authoring a skill that does not fit this shape — a non-conversational skill, a skill with no phase gates, or a first-of-its-kind skill whose pattern has not yet stabilised.

## Required Structural Elements

A session-skill SKILL.md authored from this template carries, as H2 sections unless noted otherwise:

### 1. YAML frontmatter

Standard skill frontmatter: `name`, `description` (with trigger phrases), `argument-hint`, `user-invocable: true`, `model`, `effort`. See `generator/skill-implementation.md` for the full conventions.

The `model:` frontmatter declares the **runtime model** invoked when the user dispatches the SKILL at its slash command — typically `sonnet` for transform-and-orchestration workshops or `opus` for reasoning-deep judgement-heavy workshops. This is distinct from the task-pipeline `default_model:` in `tasks/index.yaml`, which authors the SKILL itself through the generator/evaluator/documentation pipeline (typically `opus` for substantive session-skill authoring with multi-element contracts). A SKILL whose runtime is `model: sonnet` may be authored by a task whose `default_model: opus`; the divergence is intentional. See the parent template `generator/skill-implementation.md` for the full two-model layering rationale.

### 2. Philosophy and Lifecycle Role

A prose section, not a checklist. Name the skill's place in the framework's long-arc lifecycle, the audience(s) that read its outputs, the read/write scope against the project-local state tree, and the communication-style reference the session and its artefacts follow. This is where the main-thread-operation and no-sub-agent-dispatch position is stated up front — a sentence on the order of "You are a single-voice facilitator dialoguing directly with the user in the main conversation thread, not a dispatcher orchestrating sub-agents."

### 3. Context Loading on Startup

A numbered list describing, in order, what the skill loads before entering its first phase and before any user-approval gate. The order matters: pre-init refusal probes come first so the skill can route to the refusal message without wasting a phase gate. Typical load order for a discovery-style skill:

1. Positional arguments (subject id, optional narrowing argument)
2. The framework registry (or equivalent top-level index), filtered to the category's entries; flag inconsistencies
3. Per-framework definition files (purpose, coverage map, facilitator notes)
4. Per-framework question corpora or equivalent operational content
5. Existing session artefacts matching the subject-and-framework path glob — this is what Element 1 (re-entry detection) reads
6. Optional preferences / config files with documented defaults for absence

The load order should include a sentence that names the failure branch: if a foundational load fails (for example, the context tree does not exist on disk), route immediately to the Pre-init Refusal section and stop without writing.

### 4. Pre-init Refusal

A dedicated section documenting the refusal message the skill emits when the project-local state tree is absent or empty. Three required elements:

1. An explanation that the tree does not exist on disk
2. A concrete recovery path that names the init route and the re-invocation
3. An explicit assertion that no artefact was written

The refusal runs before the first phase gate so the skill does not consume a gate to deliver it. The prose says this explicitly.

### 5. Phase-Gated Session Flow

The heart of the SKILL.md. Each phase is an H3 subsection under the H2 `## Phase-Gated Session Flow`. A typical four-phase shape for a category-session skill:

- **Phase 1** — Subject load and re-entry check (probe for prior artefacts; surface re-entry options when they exist)
- **Phase 2** — Filter and ordering (adjust the default framework sequence; invoke the skip-with-reason flow if the user declines a framework at ordering time)
- **Phase 3** — Per-framework session loop (the workshop itself: open with purpose, deploy questions against coverage, track depth/confidence/follow-ups, surface coverage gaps at natural break points)
- **Phase 4** — Artefact close (synthesise prose, populate structured appendix, ask retrospective notes, write the artefact file)

Each phase ends with an explicit gate sentence using the canonical praxis language: *"Wait for user to explicitly approve moving forward, then proceed to Phase N."* The closing phase's gate uses *"Wait for user to explicitly approve moving forward."* without a forward pointer. The gates are load-bearing, not decorative — they are what makes mid-session close-and-resume possible.

An explicit sentence in the preamble forbids collapsing any gate into an autonomous transition: "Do not collapse any gate into an autonomous transition, even when the conversation feels like it is flowing in one direction."

### 6. The Four-Element Contract (or equivalent named contract)

An H2 section enumerating the load-bearing structural requirements of the skill's artefact surface, each as its own H3 subsection beneath this H2 and independently spot-checked by downstream audits. For a discovery-style category skill, the four elements are:

- **Element 1 — Re-entry Detection**: the probe glob, the summary content the skill presents when a prior artefact exists, the three routing outcomes (continue / fresh v{n+1} / switch), and the state-loading implications each routing outcome has on later phases
- **Element 2 — Skip-with-Reason Logging**: the framework-registry entry shape (YAML keys, required fields, enum values, append semantics), the mirror-entry into per-session artefacts, and the no-artefact-for-skipped-framework rule
- **Element 3 — Coverage-Map Tracking**: the runtime coverage vector, the natural-break-point surfacing discipline, the v1 manual-tracking declaration, and an explicit future-direction marker for any algorithmic selection approach that is NOT implemented in v1
- **Element 4 — Session-Artefact Format**: the filename convention (path + version suffix), the H1 shape, the prose section's narrative discipline, the `---` separator, the fenced YAML appendix with every key documented at field-level, and the multi-framework one-file-per-framework clause

The four elements generalise to any sibling session skill: Element 1's probe becomes per-category, Element 2's registry entry uses the same shape across categories, Element 3's manual-v1 + future-direction pattern holds, and Element 4's appendix schema should mirror the first-authored sibling verbatim (see Cross-Source Schema Parity below).

**The four-element contract is a discipline, not a literal element set.** The load-bearing requirement is *four independently spot-checkable elements*, not the specific element names above (Re-entry Detection / Skip-with-Reason Logging / Coverage-Map Tracking / Session-Artefact Format). A route whose domain has no question corpus and no coverage lenses — a whole-site IA / sitemap route, for example — has nothing for Element 2's skip-log or Element 3's coverage map to track, so it should **re-derive task-appropriate element names** while preserving the count (four) and the independent-checkability of each element. Worked examples: `brand/routes/brand-framework/SKILL.md` (the first conversational route to re-derive its contract) and `frontend/routes/sitemap/SKILL.md` (the second — which re-derived the four as Re-entry Detection / Sibling-Context Ingestion and Runtime Re-read / Whole-Site Map Ownership / Sitemap-Artefact Format). Do not force the discovery-style element names onto a route whose domain does not carry them; re-derivation to the task's own load-bearing elements is the expected resolution, not a deviation. If your handoff format tracks deviations, record this re-derivation as a `pre_approved: true, budget_counted: false` entry at most — it does **not** increment the deviation budget, because re-deriving the contract for a non-question-corpus / non-coverage-lens route is the template working as intended, not a departure from it. The re-derivation recurred across all four frontend conversational and suggestion routes (`sitemap`, `wireframe`, `design`, `library`), each correctly logging it budget-neutral; treat a countable-deviation classification of it as the error, not the re-derivation itself.

**Selection guidance — the four-element contract is *workshop-shaped*; a maintained-ledger route should re-derive it.** The discovery-style element set (Re-entry Detection / Skip-with-Reason Logging / Coverage-Map Tracking / Session-Artefact Format) presumes a *workshop*: a re-entry probe over versioned artefacts and coverage-lens tracking against a per-framework question corpus. A **maintained-ledger** route — one that maintains a single durable ledger rather than emitting a new versioned session artefact per run, and that has no per-framework coverage lens — does not have a versioned re-entry probe or a coverage map to track, so it should **re-derive the four elements to its own flow** (for example, Harvest / Interview / Gate / Write-Back) rather than force-fit the workshop set. This re-derivation is budget-neutral in exactly the same way as the non-question-corpus case above: log it `pre_approved: true, budget_counted: false` at most. Worked precedent: `.frameworks/jobs/routes/facts/SKILL.md` (the anti-fabrication maintained ledger), whose four load-bearing elements are the harvest of provenance-tagged evidence, the structured elicitation interview, the HARD/SOFT/NONE honesty gate, and the four-key `cv-facts` write-back — a clean maintained-ledger re-derivation of the workshop contract, not a departure from it. Reach for this re-derivation up front when the route shape is a maintained ledger rather than a per-session workshop; do not spend deviation-budget noise re-discovering it per task.

### 7. Per-Framework Facilitator Notes

One paragraph per framework in the category, complementing (not duplicating) the framework definition file at `.context/<framework>/frameworks/{framework-id}.md`. Each paragraph names the framework-specific rhythms, failure modes, and conversational posture adjustments. Seeds for the notes come from the framework-definition files loaded in Context Loading — read those files during authoring and let the category's distinctive texture emerge rather than producing boilerplate.

### 8. Boundaries

A dedicated H2 section naming the skill's scope, with at minimum these statements explicit in prose:

- Runs in the main conversation thread; does not spawn sub-agents
- The phase gates are required for re-entry (collapsing any gate would break mid-session close-and-resume)
- Scope is the category the skill owns; other categories are handled by their own category-session skills
- Does not run init; refuses when the project-local state tree is missing
- Does not mutate the question corpus or framework definitions (those are the concern of retrospective and review-questions routes)
- Writes only under narrowly-named paths (subject artefacts plus skip-log entries on the registry) — every other file in the state tree is read-only from the session's perspective

### 9. What This Route Does NOT Do

A negative-space section naming specifically out-of-scope behaviours. At minimum: does not modify `.claude/` or `.frameworks/`; does not invoke other skills; does not run project tooling / tests / linters; does not synthesise across sessions. This section is symmetric with the Boundaries section — Boundaries names positive scope, this names negative scope.

When a negative assertion here must reference a surface, donor vocabulary, or identifier that the evaluator will sweep with a zero-hit `rg -F` anti-grep — e.g. asserting a donor's original verdict words are no longer emitted — apply the parent template's **Negative-assertion-grep collision** guidance in `generator/skill-implementation.md`: describe the prohibited surface or retired vocabulary indirectly ("the donor's original verdict vocabulary") rather than quoting the forbidden words verbatim, so the negation sentence does not trip the very anti-grep it is trying to satisfy.

## Pointers at Pattern Sources

When authoring this SKILL.md, read the following pattern sources in full before writing. The session-skill shape composes their patterns.

- **`.frameworks/praxis/routes/create-spec/SKILL.md`** — read end-to-end. Borrow the phase-gating discipline (the literal "Wait for user to explicitly approve moving forward, then proceed to Phase N." language; the one-gate-per-phase rhythm; the Boundaries section's main-thread-operation statement).
- **`.frameworks/praxis/routes/pause/SKILL.md`** — read end-to-end. Borrow the accumulated-state read pattern (load everything on startup before the first gate; make the loads explicit and ordered; handle absent files with documented defaults rather than errors).
- **The first-authored sibling in the category** (when one exists) — read the full SKILL.md and at least one example session artefact it produced. Your output's Element 4 schema, filename conventions, and facilitator-notes style must mirror it verbatim for mechanical substitution (see Cross-Source Schema Parity).

**For third-and-later sibling tasks**, reading the praxis pattern sources (`create-spec` and `pause`) is optional. The first-authored canonical sibling has absorbed the phase-gating and accumulated-state-read patterns fully; reading the canonical sibling's full SKILL.md plus any prior sibling's Element 4 in full is sufficient pre-draft context. Validated by Phase 5 of the discovery-framework spec: disc-5-2 and disc-5-3 generators skipped the praxis-pattern-source reads without loss of signal, relying on the canonical discovery-identity sibling plus the prior Phase 5 sibling(s) for pattern context. Only fall back to reading create-spec and pause if the canonical sibling is thin on one of the borrowed patterns or if a fresh-context scenario warrants the belt-and-braces read.

## Cross-Source Schema Parity

When authoring this SKILL.md, Element 4 (or equivalent artefact-format element) describes a schema that also appears elsewhere — typically in the init route's scaffolded session template, and in the spec's Data Models section. **Apply the `cross-source-schema-parity` lesson at authoring time, not at audit time.**

Concretely, before finalising Element 4:

1. Read the init route's inline session template (the scaffolded `session.md` or equivalent) and note every key name and field name
2. Read the spec.md Data Models section and note the key-naming convention (hyphens vs underscores; key names; entry field shapes)
3. Read the first-authored sibling skill's Element 4 (when one exists) and note its schema
4. Verify all three sources agree on key names, field names, and field types. Any divergence is a finding — resolve at authoring time by picking the canonical source (usually the first-authored sibling or the spec's Data Models, whichever established the convention first) and aligning the divergent sources

When a divergence exists and cannot be resolved within the task (for example, the init route's template would need to change and that is out of scope), flag it in the handoff as a High finding so the phase review can route the cross-file fix explicitly.

## Portability for Infra-Driving Routes

Most conversational routes only read and write project-local `.context/` artefacts, so the portability sweep bans every tooling/environment token. A **route that legitimately drives framework-standard, project-agnostic infra is the exception** — a workshop route that serves a render surface through an `init`-added npm script (e.g. `design:dev` serving `playground/`) and road-tests it through a generic CLI such as `agent-browser` *must* name those infra tokens, because scrubbing them would break the route. When authoring such a route:

1. Keep every project-identity token out (subject name / project slugs) and never bake a *literal* target / page / pin-id — those appear only as `{target}` / `{page}` / `{pin-id}` parameters. This is the narrower portability sweep the evaluator runs (see `evaluator/prompt-markdown-only.md` Phase Po, "Infra-driving-route variant").
2. **Retain** the framework-standard infra tokens (`playground` / the `init`-added script name / `agent-browser`) — they are not leaks.
3. State the exemption **positively in the Boundaries section**: name the infra the route drives and say driving it is the route's job, not a boundary violation. This makes the permitted tokens self-documenting so the evaluator and reviewer do not re-derive the calibration per task.

Worked example: `frontend/routes/design/SKILL.md` (the first route to drive framework infra) drives `playground/` via `design:dev` and `agent-browser`, and its Boundaries + Philosophy sections state this positively.

## Behavioural-Validation Evidence

When the task prescribes **behavioural validation** of the authored SKILL — running the conversational runtime in the main thread and recording per-scenario evidence, rather than (or alongside) shipping net-new code — this template does not itself carry the validation-evidence discipline; it lives in `generator/general.md`. Read and apply `generator/general.md` § **"Conversational-vs-Autonomous Validation (main-thread execution discipline)"** and the sibling sections it anchors ("Browser-leg evidence shape", "Cross-layer reconciliation pointers", "Assumption-validation road-test handoff convention") when authoring the `validation-evidence.md` (or equivalent) deliverable. The load-bearing points that section carries and this one does not:

- **Main-thread execution, not subagent dispatch** — a conversational SKILL can only be exercised on the conversation surface, so the generator IS the main-thread runtime; the manifest's `customisations` names the departure verbatim.
- **Verbatim recording from live source files** — quoted excerpts must appear verbatim in the named source (the evaluator independently re-reads them); paraphrase is a finding on the recording-vs-source severity scheme.
- **Browser-leg evidence** — when the SKILL drives a render surface through `agent-browser`, carry the determinism `md5sum` equality and the concrete diff-and-fix loop the evaluator's browser-road-test phase re-runs.
- **AVL road-test handoff shape** — titled `### A{n}` subsections each closing with an explicit `**Verdict:**` line, per the assumption-validation road-test convention.

Do not re-derive or duplicate that guidance here — point at it. Three frontend conversational-validation tasks (`fr-4-1`, `fr-5-1`, `fr-6-1`) each hand-grafted `general.md`'s validation-evidence guidance onto this template because the base template carried none; this pointer closes that gap.

## Shared Runner Gateway Pattern

When the session-skill is a single runner handling N framework variants (rather than N sibling runners replicated across the category — the bcf-5-2 shape vs the discovery-framework sibling-replication shape), the runner is a **gateway**: it does not pre-load all N framework definitions and does not branch on category at the SKILL-body level. Instead:

1. The runner reads ONE dispatched framework's definition at Context Loading, loaded by framework-id from the positional argument. The other (N-1) framework definitions are not loaded by this invocation; lazy context loading discipline applies.
2. The runner surfaces specific fields from the loaded definition (Purpose, Coverage map, Facilitator notes) as conversational guidance during phase execution. The Facilitator notes become the per-framework affordance descriptor — visual-artefact embedding affordances, for example, are read verbatim from the framework definition's Facilitator notes and surfaced during the workshop loop. The `coverage_lenses` array anchors the question-deployment loop.
3. Facilitation variance lives in per-framework definition content (under `.context/<framework>/frameworks/{framework-id}.md`), NOT in the runner SKILL body. The runner body is category-agnostic; it reads the dispatched framework's fields verbatim and surfaces them.

The auditable shape: three `rg` commands against the SKILL body must return zero executable matches:

```bash
rg "if category" <SKILL.md>
rg "category ==" <SKILL.md>
rg "switch.*category" <SKILL.md>
```

Any non-zero result is a Critical finding requiring refactor before the SKILL is deployed. Matches in plain-English documentation prose (Boundaries section / What-Route-NOT-Do section naming the prohibited expressions as the audit anchor) are acceptable; matches in executable runner logic are not.

**Authoring warning — avoid "switch framework" routing prose.** Natural routing prose such as "switch framework" or "switch to a different framework" collides with the `switch.*category` / `switch.*framework` audit greps (some spec adaptations extend the sweep from the three category forms above to the parallel framework forms `if framework` / `framework ==` / `switch.*framework`). Reach for "move to" or "change to" vocabulary from the start — e.g. "move to a different framework" for the Element 1 third routing outcome — so the sweep stays clean by construction rather than requiring an after-the-fact reword.

Apply this pattern when the task prompt prescribes a shared-runner shape (one SKILL handling N frameworks) rather than a sibling-replication shape (N sibling SKILLs replicated across the category). Worked example: bcf-5-2's runner SKILL handles all 24 brand frameworks across three categories (verbal / visual / system) with zero category-conditional branching, where the Phase 2 visual-artefact authoring permission is authored as runtime-read-from-framework-definition guidance rather than branched on category.

## Acceptance Reasoning Enumeration

When the task prescribes `acceptance-criteria` (almost always for a session-skill authoring task), your `handoffs/generator-result-N.md` must carry an Acceptance Reasoning section enumerating the contract. For a session-skill, the enumerable items are:

- **Phase gates**: cite the line number and verbatim sentence of each of the four (or N) phase gates. The evaluator will grep for `wait for user` and expects at least one hit per phase.
- **Four-element contract**: for each element, cite the H3 subsection heading and name the specific fields, shapes, or rules documented. The evaluator's two-pass audit will spot-check the handoff's claims against the file.
- **Boundaries section**: cite the H2 heading line and enumerate each required statement (main-thread operation, no-sub-agent spawning, phase gates required for re-entry, category-scope only, does-not-run-init, narrow-write-scope).
- **Pre-init refusal**: cite the line and confirm the three required elements (tree-does-not-exist explanation, concrete recovery path, no-artefact-written assertion) are present.
- **Per-framework facilitator notes**: confirm each framework in the category has a distinct paragraph and name the framework-specific rhythm each paragraph surfaces.
- **Cross-source schema parity**: state explicitly which canonical source Element 4 mirrors, and confirm (with a grep result or direct citation) that the mirrored source's schema matches Element 4's schema.

This level of enumeration lets the two-pass acceptance audit verify structurally rather than summarise narratively. Boilerplate ("all gates present, all elements structural") is a finding.

**Grep first, then cite.** For every line-number citation above — the phase-gate lines, the Boundaries H2 line, the pre-init refusal line — draft the number from a `rg -n` anchor grep run **immediately after you `Write` the SKILL**, not from an estimate you verify later. Grep the anchoring phrase (`wait for user` for a gate, the Boundaries heading text, the refusal sentence), read the line number off the grep output, and write that number into the handoff. Do not estimate a line number and leave verification to the evaluator's Pass 2 or a pre-publish sweep: jobs-7-2 and jobs-7-4 each reported roughly half their estimated line numbers off by 5–25 lines because the file grew under editing after the numbers were guessed. A grep-sourced citation is correct by construction and costs one grep per anchor.

## Grep-Census Count Semantics

When your handoff reports a **grep census** — a `rg -n` count the task prompt asked you to run and report (the canonical case is the residual-donor-vocabulary census, e.g. `rg -n 'brand'` on a route adapted from a brand donor) — report the **count of matching lines** (the number of `rg -n` line-number prefixes), NOT the total substring occurrences. These diverge whenever a single line carries the searched token more than once: a line that reads "…replaces the brand donor's Logic-Treatment inventory, the brand donor's provenance structure…" is ONE matching line but multiple substring hits. The evaluator re-runs `rg -n` and counts lines; a handoff that reports substring occurrences instead produces a predictable off-by-N discrepancy the evaluator must spend a re-derivation pass reconciling as an arithmetic slip rather than a defect. State the semantic explicitly in the handoff ("N matching lines per `rg -n`") so the generator and evaluator counts align before documentation. The same convention holds for any prompt that asks for a `rg -n` census, not only the donor-vocabulary case. (Origin: mf-7-1's generator reported "Eleven lines" where the live `rg -n` returns 10 — one line carried 5 `brand` substrings; marketing-framework phase-7 review Recommendation 2.)

## Process Reflection

After completing the SKILL.md and the handoff, write the standard process reflection at `handoffs/process-reflection-generator.md` per `handoff/process-reflection.md`. Focus on tool-call friction (repeated reads of create-spec or pause, heredoc workarounds for the Write tool when authoring the session template YAML, any parallel-read cancellations when a sibling probe errored) and any pattern-source reading overhead that future session-skill authors could avoid if the template catalogue were richer.

## Boundaries Inherited From Parent

This template inherits the Boundaries section of `generator/skill-implementation.md`: you do not run tests or validation, do not write progress entries or update task status, do not stage or commit, do not spawn sub-agents. Those rules apply here unchanged.

## Output Format

Return a summary following the generator result handoff format (`handoffs/generator-result.md`) — the standard four-section structure (what was implemented, files changed, deviations, lessons applied) plus the Acceptance Reasoning section documented above. For session-skill authoring, the handoff typically also names the pattern sources read (create-spec and pause line counts and sections consulted) and the cross-source schema parity verification outcome.

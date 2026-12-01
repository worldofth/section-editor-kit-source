# Generator: disc-8-1 — Author discovery orchestrator SKILL.md

You are a generator authoring `.frameworks/discovery/routes/discovery/SKILL.md` — the discovery framework's top-level orchestrator. The orchestrator surfaces state-aware "what's next" options based on a subject's current discovery state: continue an in-progress category, jump to a different category, skip a framework with logged reason, run a category-retrospective, or synthesise the foundation. The orchestrator is a **guide, not a dispatcher**: it recommends; the user invokes the chosen sibling skill explicitly. The deliverable is a single markdown file with YAML frontmatter following the discovery skill convention. There is no runtime code.

This is the ninth and final route in the discovery framework. Eight sibling SKILLs already exist under `.frameworks/discovery/routes/` (init, the four category-session skills, category-retrospective, review-questions, synthesise-foundation). The orchestrator's pattern composes praxis `review-progress` (state-inspection dashboard with analyse-then-display-then-wait flow) with the discovery framework's eight-H2 idiom established by Phases 4–7.

The working directory for this task is `/data/projects/wp-component-editor/`.

## Pattern Sources to Read in Full Before Writing

Read each of the following before drafting the SKILL.md. Each contributes a specific structural element and you should not re-derive any of them from memory.

1. `.frameworks/praxis/routes/review-progress/SKILL.md` — the dashboard / state-inspection pattern. Read the Context Loading on Startup, Process, Dashboard Components, Communication Style, and Proactivity sections. The discovery orchestrator preserves the analyse-then-display-then-wait shape. Note: review-progress uses lean frontmatter (`name`, `description`, `argument-hint` only); the discovery orchestrator must use the discovery siblings' fuller frontmatter shape (see Phase 6/7 siblings for the canonical fields).

2. `.frameworks/discovery/routes/synthesise-foundation/SKILL.md` and `.frameworks/discovery/routes/category-retrospective/SKILL.md` — Phase 7 and Phase 6 siblings inside the discovery framework. Their eight-H2 element shape is the structural convention for all discovery skills authored at this level of complexity. Mirror that shape: Philosophy and Lifecycle Role; Context Loading on Startup; Pre-init Refusal; Phase-Gated Orchestration Flow; The Three-Element Contract; Per-Option Surfacing Notes; Boundaries; What This Route Does NOT Do. Do not introduce a ninth standalone H2 — the eight-H2 contract is a hard structural constraint and disc-6-1 iteration 1 already drifted on this exact axis. Element-level mandates (the Recommend-Don't-Dispatch semantic, the five-decision-option enumeration) belong inside their respective elements, not as their own H2.

3. `.frameworks/discovery/routes/discovery-identity/SKILL.md` — a Phase 4 sibling, useful for the Phase-Gated flow conventions and the explicit user-approval gate sentence form (*"Wait for user to explicitly..."*). The orchestrator's gates differ from the session skills' gates because the orchestrator does not write — its terminal gate is *wait for user to choose an option and invoke the corresponding skill* rather than *wait for user approval to proceed to write*.

4. `.frameworks/discovery/routes.md` — the routes.md index already contains an entry for the discovery orchestrator under Workshop with five trigger phrases. Read the current entry; the SKILL.md frontmatter trigger phrases must align verbatim with that entry. The routes.md Status paragraph currently flags the orchestrator as "target-only — its `SKILL.md` will be authored in the framework's next phase". Updating the Status paragraph is **disc-8-2's responsibility, not yours**. Do not edit routes.md.

5. `.frameworks/discovery/references/communication-style.md` — the prose-over-lists convention. Reserve structured lists for genuinely discrete enumerations (the eight-H2 element list, the five decision options, file-path enumerations); flow content (Philosophy, Boundaries narrative, Per-Option Surfacing Notes paragraphs) should be prose.

6. `generator/predecessor-output.md` (this task's static context) — quotes the current authored surface of all eight sibling SKILLs verbatim, including frontmatter, trigger phrases, paths, and per-category framework lists. Read this before drafting Element 1 (State Aggregation) and Element 2 (Five Decision Options) — both elements depend on knowing exactly which skills exist and what they read/write.

7. `generator/acceptance-reasoning-spec.md` (this task's static context) — the enumerable ten-element contract your `handoffs/generator-result-N.md` Acceptance Reasoning section must cover. Read this before writing the handoff.

## Predecessor-Artefact Existence Check

Before writing, run `ls` against the predecessor files this SKILL.md will reference:

```
ls .frameworks/discovery/routes/init/SKILL.md
ls .frameworks/discovery/routes/discovery-identity/SKILL.md
ls .frameworks/discovery/routes/discovery-positioning/SKILL.md
ls .frameworks/discovery/routes/discovery-audience/SKILL.md
ls .frameworks/discovery/routes/discovery-messaging/SKILL.md
ls .frameworks/discovery/routes/category-retrospective/SKILL.md
ls .frameworks/discovery/routes/review-questions/SKILL.md
ls .frameworks/discovery/routes/synthesise-foundation/SKILL.md
ls .frameworks/discovery/routes.md
ls .frameworks/discovery/references/communication-style.md
ls .frameworks/praxis/routes/review-progress/SKILL.md
```

If any file is missing, stop and flag the discrepancy in your handoff. Do not invent an alternate path.

Note that `.context/discovery/` may or may not exist on this machine — it is a project-local context tree that the init route scaffolds. Do not Read into `.context/discovery/` directly during authoring; the orchestrator's runtime reads happen at runtime, not at authoring time. Path references in the SKILL.md are placeholders the runtime substitutes.

## Predecessor Output Section

The eight authored SKILLs are the surface the orchestrator aggregates over and recommends invocations of. The static context file `generator/predecessor-output.md` quotes each of their frontmatters, descriptions, paths, and per-category framework memberships verbatim — read it before drafting Element 1 and Element 2.

Critical predecessor deviations to note:

- **disc-7-1 (synthesise-foundation)** preserved the eight-H2 contract cleanly; iteration-1 trap (a ninth standalone H2 for an element-level mandate) was avoided by placing element-level disciplines inside their Element 5 H3 subsections. Mirror this pattern.
- **disc-6-1 (category-retrospective)** iteration 1 drifted by introducing a ninth standalone H2 (History-Field Mandate); iteration 2 folded it into Element 2. This is the canonical eight-H2-contract drift trap. The Recommend-Don't-Dispatch semantic for the orchestrator must live inside Element 5 (specifically as Element 3 of the three-element contract), not as its own H2.

The current state of `.frameworks/discovery/routes/init/SKILL.md` is authoritative for the directory structure of `.context/discovery/` — the orchestrator's Context Loading section must reference paths that init actually scaffolds. Read init's File 1 of 9 (the framework registry index template) and the directory-creation step before drafting Element 1.

## Element Contract — Eight H2 Sections

The SKILL.md follows the eight-H2 contract that Phases 4–7 established. Any departure is a finding. The eight H2 sections, in order:

1. **Philosophy and Lifecycle Role** — names the orchestrator's place in the long-arc evolution loop. The orchestrator sits at the **entry point** of any discovery work session — the user who returns to discovery after some interval invokes it to be reminded what state the discovery is in for a given subject and what options the state surfaces. The orchestrator does not advance the work itself; it makes the user's next move legible. Single-voice facilitation in the main conversation thread; no sub-agent dispatch; informational-only proactivity (echoes the praxis review-progress Proactivity section).

2. **Context Loading on Startup** — ordered list of state to load before entering Phase 1. Required loads include: subject id from the first positional argument (optional — if absent, list active subjects under `.context/discovery/subjects/` and ask the user to choose); pre-init refusal check on `.context/discovery/`; framework registry at `.context/discovery/frameworks/index.yaml`; per-subject sessions glob at `.context/discovery/subjects/{subject-id}/sessions/*-v*.md`; per-subject syntheses listing at `.context/discovery/subjects/{subject-id}/syntheses/`; foundation existence check at `.context/discovery/subjects/{subject-id}/foundation.md`; question ledger at `.context/discovery/subjects/{subject-id}/question-ledger.yaml`; optionally `.context/discovery/config/preferences.yaml`. The pre-init refusal check fires before any subject-specific aggregation, mirroring the Phase 4–7 siblings' pattern.

3. **Pre-init Refusal** — single-branch refusal. Branch: `.context/discovery/` is missing or empty. The refusal message preserves three structural elements: (i) what is missing on disk (specific paths named — at minimum `.context/discovery/`, `.context/discovery/frameworks/index.yaml`, `.context/discovery/subjects/`); (ii) concrete recovery path (run the `init discovery` route first); (iii) explicit no-write assertion (the orchestrator never writes, so the no-write assertion is structurally equivalent to "the orchestrator did not modify any state"). The refusal runs before Phase 1's user-prompt gate so the skill never consumes a gate to deliver it.

   Unlike synthesise-foundation, the orchestrator has no insufficient-syntheses second branch. The orchestrator handles thin state by surfacing fewer options, not by refusing. A subject with zero sessions is a valid orchestrator invocation — the recommended option is to run a category-session skill (jump to a category). The single-branch shape is deliberate; do not add a second refusal branch.

4. **Phase-Gated Orchestration Flow** — three phases, each ending with the explicit "wait for user" gate language. The phases are: Phase 1 — Subject Identify (resolve the subject id; if absent, list active subjects and ask user to choose, then wait for user input); Phase 2 — State Aggregation (build the per-category state vector — sessions count, has-synthesis flag, skipped-frameworks list per category — and the integrative state — does the foundation exist, are there open ledger questions; the gate at end of Phase 2 is to present the aggregated state summary and wait for user acknowledgement before surfacing options); Phase 3 — Surface Options and Wait (present the five decision options with state-conditioned recommendations; wait for the user to choose an option and invoke the corresponding sibling skill explicitly).

   The Phase 3 gate is the orchestrator's terminal gate. Its language differs from the session-skill gates in that it does not gate a write — the orchestrator never writes. The gate sentence reads (or is structurally equivalent to): *"Wait for the user to choose an option and invoke the corresponding skill explicitly. Do not auto-invoke. Do not pass arguments to the chosen sibling skill on the user's behalf."* Do not collapse this gate. Do not soften the no-auto-invoke assertion.

5. **The Three-Element Contract** — three H3 subsections beneath this H2, each independently spot-checked by downstream audits:
   - **Element 1 — State Aggregation**: defines the per-subject state vector the orchestrator builds. The vector has at least these fields, computed from the Context Loading reads: per-category sessions count (filtered by parsing the framework-id prefix in session filenames against the framework registry's category mapping); per-category has-synthesis flag (presence check on `.context/discovery/subjects/{subject-id}/syntheses/{category}.md`); per-framework skip flag (read from `.context/discovery/frameworks/index.yaml`'s `status: skipped-with-reason` entries); foundation existence flag; open-ledger-question count. The aggregation is read-only — no writes anywhere.
   - **Element 2 — Five Decision Options**: enumerates exactly five options. Each option pairs a state predicate (computed from Element 1's state vector) with a recommended sibling skill. The five options are: (1) **Continue an in-progress category** — fires when a category has sessions but no synthesis yet; recommends invoking the matching `discovery-{category}` skill with re-entry against the existing session. (2) **Jump to a different category** — fires when no category is in-progress, or when the user prefers a different focus; recommends invoking the matching `discovery-{category}` skill for the chosen category. (3) **Skip a framework with logged reason** — fires when the user wants to pass over a not-yet-exercised framework; recommends invoking the matching category-session skill with the skip-with-reason flow (the skip is logged in `.context/discovery/frameworks/index.yaml`). (4) **Run a category-retrospective** — fires when a category has at least two sessions but no synthesis (or the synthesis is stale); recommends invoking the `category-retrospective` skill for that category. (5) **Synthesise the foundation** — fires when all four categories have a synthesis and either no foundation exists or foundation regeneration is desired; recommends invoking the `synthesise-foundation` skill.
   - **Element 3 — Recommend-Don't-Dispatch**: names the load-bearing semantic that distinguishes the orchestrator from a router. The orchestrator presents the five options and waits for the user to invoke the chosen sibling skill explicitly. It does **not** call other skills, does **not** auto-run anything, does **not** pass arguments to subordinate skills, does **not** infer the user's choice from state thinness. The discipline is articulated explicitly because the dispatcher anti-pattern is a ready failure mode for a skill whose entire job is to surface options. State this Element with the anti-pattern words (`auto-invoke`, `dispatch`, `auto-run`, `proceed automatically`) and the discipline-naming words (`recommend`, `present options`, `wait for user choice`, `the user invokes the chosen sibling skill explicitly`).

6. **Per-Option Surfacing Notes** — one paragraph per decision option, five paragraphs total. Each paragraph is option-specific (not boilerplate) and names: the state predicate the option fires on; the prose form the orchestrator surfaces in (a one-line recommendation phrase, distinct per option); the recommended sibling skill (named verbatim, e.g., `discovery-identity`); any caveat. Suggested anchors per paragraph:
   - **Continue an in-progress category**: anchor on the category's actual frameworks (identity → ikigai/dharma/golden-circle/archetypes; positioning → dunford/three-word-brief/jobs-to-be-done; etc.) and the re-entry semantic — the user picks up where they left off, not a fresh session.
   - **Jump to a different category**: anchor on which categories are unexercised in the current state vector and how the orchestrator presents them (alphabetical by category, or weighted by frameworks-not-yet-exercised count).
   - **Skip a framework with logged reason**: anchor on the framework registry skip-log entry (`.context/discovery/frameworks/index.yaml`'s `status: skipped-with-reason` field) and the not-silently-undoable caveat — once a skip is logged, it persists across sessions and re-entry rather than being a transient choice.
   - **Run a category-retrospective**: anchor on the at-least-two-sessions threshold (single-session retrospectives produce thin synthesis) and the synthesis-staleness condition (a synthesis whose source sessions were updated after the synthesis was written may be stale).
   - **Synthesise the foundation**: anchor on the all-four-syntheses precondition (synthesise-foundation refuses with insufficient-syntheses if fewer than four exist) and the regeneration-preservation discipline (foundation regeneration proposes changes-only against the existing file rather than full replacement).

   Generic prose ("present this option when the state suggests it") is the failure mode the two-pass audit targets. Each paragraph must carry at least one option-specific anchor.

7. **Boundaries** — what the route does. Runs in the main conversation thread. Does not spawn sub-agents. **Does not write any file** under any path in `.context/discovery/`, `.frameworks/`, or `.claude/`. Does not invoke other skills. Does not pass arguments to subordinate skills on the user's behalf. Three phase gates required; collapsing the Phase 3 gate would break the recommend-don't-dispatch semantic. Read-only state inspection across the per-subject and shared state surfaces. Scope is one subject per invocation (multi-subject orchestration would require explicit redesign). Communication-style: prose-over-lists for flow content; lists for the eight-H2 enumeration, the five decision options, and file-path enumerations.

8. **What This Route Does NOT Do** — explicit non-responsibilities. Does not run init (Pre-init Refusal hands off to the init route by name). Does not run any session, retrospective, review-questions, or synthesis routine — those are subordinate skills the user invokes after the orchestrator surfaces an option. Does not modify session artefacts, syntheses, foundation, framework registry, question corpus, or question ledger. Does not synthesise across subjects. Does not write any file ever — restate the zero-write assertion from Boundaries here for symmetry. Does not run validation commands, tests, or project tooling. Does not guess subject id when ambiguous (asks the user instead). Does not assume the chosen sibling skill will succeed (the orchestrator's job ends at the recommendation; the user's invocation is a separate event).

## Frontmatter

The SKILL.md must carry YAML frontmatter following the discovery sibling convention. Required fields: `name` (`discovery`), `description` (one-line description ending with trigger phrases), `argument-hint` (`[subject-id]` — square brackets to denote optional, since the orchestrator surfaces a subject-list-and-choose flow when omitted), `user-invocable: true`, `model: sonnet`, `effort: max`. Read `.frameworks/discovery/routes/synthesise-foundation/SKILL.md`'s frontmatter as the canonical shape.

The `description` trigger phrases must align verbatim with the routes.md entry for the discovery orchestrator. The expected trigger phrases (from `.frameworks/discovery/routes.md`'s Workshop section) include: `"run discovery"`, `"start discovery"`, `"what should I do next in discovery"`, `"continue discovery"`, `"open discovery"`. Confirm against the live routes.md before writing the frontmatter.

## Three-Layered Portability Discipline

The deliverable ships under `.frameworks/discovery/` and must be project-portable. The three layers:

1. **Prompt directive** (this prompt): no `wp-component-editor`, `wce-config`, `wordpress`, `wp-admin`, `npm run`, `make up`, `make ps`, `docker`, or `site/web/app` references in the deliverable. Use generic placeholders (`{subject-id}`, `{category}`, `{framework-id}`) in path examples. Do not name any project-specific URL or domain.
2. **Static context for canonical content**: `predecessor-output.md` quotes the eight sibling SKILLs' frontmatter and descriptions verbatim, so you copy from a clean source rather than from the authoring project's tooling vocabulary.
3. **Evaluator confirmatory grep**: the evaluator runs a portability grep against the deliverable. Hits are findings.

Apply all three layers. The single-layer enforcement that catches obvious bleed but misses subtle leaks (a comment naming `npm`, a URL example with the dev domain) is exactly the failure mode the discipline targets.

## Acceptance Reasoning Enumeration

Your `handoffs/generator-result-N.md` must include an **Acceptance Reasoning** section that enumerates — not summarises — the contract the deliverable meets. The evaluator runs a two-pass audit: Pass 1 reads this section, Pass 2 independently re-reads the SKILL.md to verify your claims hold structurally.

Read `generator/acceptance-reasoning-spec.md` (the static context file) for the full enumeration spec. The contract elements the section must cover:

- Frontmatter shape (six fields named explicitly with values)
- Eight H2 element sections in the named order
- Three-phase structure under Element 4 with gate sentences quoted (count at least 3, Phase 3 gate verbatim)
- Three H3 subsections under Element 5 (State Aggregation, Five Decision Options, Recommend-Don't-Dispatch)
- Pre-init Refusal with three structural message elements (single branch, no second branch)
- Per-Option Surfacing Notes (five paragraphs, each option-specific with at least one named anchor)
- Boundaries zero-write assertion verbatim
- Routes.md trigger-phrase alignment (verbatim trigger phrases listed and confirmed against the routes.md entry)
- Three-layered portability grep clean (zero hits)
- Self-containment + communication-style adherence (prose-over-lists for flow content)

For each contract element, state the criterion, where in the deliverable it is verifiable, and the exact state on disk (line numbers or section headings — cite specifics rather than paraphrasing). Boilerplate prose ("all elements present") is exactly the failure mode the two-pass audit targets.

## Process Reflection

After completing the implementation, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns — failed Read/Edit/Write calls, retries, search loops — not on what you implemented. The handoff result captures what; the reflection captures process.

## Output Format

Write the SKILL.md at `.frameworks/discovery/routes/discovery/SKILL.md`. The directory `.frameworks/discovery/routes/discovery/` does not yet exist; create it. Return your generator handoff at `handoffs/generator-result-1.md` (orchestrator increments the iteration number on retry) following `.context/praxis/templates/handoff/generator-result.md`. Include:

1. **What was implemented** — concise description of the SKILL.md, focusing on the eight-H2 structure, the three-phase orchestration gating, the recommend-don't-dispatch semantic in Element 3, and the five decision options in Element 2.
2. **Files changed** — `.frameworks/discovery/routes/discovery/SKILL.md` (new); the parent directory `.frameworks/discovery/routes/discovery/` (new) is implied by the file creation.
3. **Deviations** — whether you departed from the planned structure, and why. The Phase 6/7 siblings have established the eight-H2 contract; departures from that shape are deviations and should be flagged. The expected outcome for this task is "Deviations: None" — the orchestrator's pattern composition (review-progress + sibling shape) is well-precedented.
4. **Lessons applied** — for `acceptance-criteria`, how the enumerable five-decision-option contract was made structurally verifiable (Element 2's per-option trigger condition + recommended skill format).
5. **Acceptance Reasoning** — the enumerable contract section described above.

## Boundaries

You do not run tests or validation checks. The evaluator handles that.

You do not write progress entries or update task status. The documentation agent handles that.

You do not run git commands for staging or committing. The orchestrator handles commits after all agents complete. You may run `git diff` or `git log` to understand current state.

You do not edit `.frameworks/discovery/routes.md`. That is disc-8-2's responsibility.

You do not author the e2e validation findings document. That is disc-8-2's deliverable.

You do not spawn sub-agents. You are a leaf-level specialist.

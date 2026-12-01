# Generator Prompt — bcf-5-2: Author shared brand-framework per-framework runner SKILL

You are a generator authoring the `brand-framework` route SKILL — the brand framework's per-framework workshop runner. This is the **cornerstone Phase 5 task**, anchored on the discovery v1→v2 collapse lesson: one shared SKILL handles all 24 brand frameworks via runtime reads of the dispatched framework's definition file, with **NO category-conditional branching** in the SKILL body. The deliverable is one new file at `.frameworks/brand/routes/brand-framework/SKILL.md` (plus creation of the parent directory if needed).

The runner runs a three-phase gated session against one framework for one subject, deploys questions from the loaded question index, tracks coverage manually (v1), writes one durable artefact at `.context/brand/subjects/{subject-id}/sessions/{framework-id}-v{n}.md`, and commits it per Element 4's commit discipline. The runner extends discovery's canonical runner shape with three documented brand-specific additions: (1) Logic-vs-Treatment tagging at Phase 3 close (Option A); (2) provenance-citations recording (foundation.md H2 section names); (3) visual-artefact authoring permission for Visual + System categories (mermaid + HTML swatches + SVG + image references inline; standalone working files saved to `.context/brand/subjects/{subject-id}/assets/working/{session-id}/`).

## Working Directory

The working directory is `/data/projects/wp-component-editor/`. All file operations are project-relative paths under this directory.

## Step 1 — Read Context

Before drafting, read the files named in `generator/context-references.md` AND `generator/canonical-sources.md` (provided as static context). At minimum:

- `.context/praxis/specs/brand-creation-framework/spec.md` — Requirements / Routes (8 total) `brand-framework` description; **Data Models / Session artefact section (the canonical YAML appendix schema)**; Cross-cutting framework requirements (per-framework commit discipline; Logic-vs-Treatment tagging; provenance citations; lazy context loading); Architecture Overview (one-shared-per-framework-runner-from-day-one discipline; rg-asserted no-category-branching); Acceptance Criteria (AC1, AC4, AC5, AC10, AC11).
- `.context/praxis/specs/brand-creation-framework/project-plan.md` — Phase 5 / bcf-5-2 section names the three-phase gated flow + four-element contract verbatim, the three brand-extensions explicitly, the NO-category-branching discipline with the rg assertion, and the Logic-Treatment Option A → Option C upgrade-trigger framing.
- `.frameworks/discovery/routes/discovery-framework/SKILL.md` — **canonical reference** for the runner shape. The brand runner mirrors this file exactly, varied only by route names, the three brand categories, and the three documented brand-extensions named above.
- `.frameworks/brand/references/communication-style.md` — prose-over-lists convention.
- `.frameworks/brand/routes/init/SKILL.md` — bcf-1-3's output. **CRITICAL**: read File 2 of 8 (the session template at `.context/brand/templates/session.md`) in full. The YAML appendix schema (six keys: `questions-deployed`, `lenses-touched`, `logic-treatment-tags`, `provenance-citations`, `session-retrospective-notes`, `re-entry-markers` + nested subfield shapes) is what Element 3 mirrors **byte-for-byte**. The pin sentence at the end of File 2 ("This schema mirrors the spec's Data Models / Session artefact section; any drift is a finding.") anchors the cross-source schema parity discipline.
- `.frameworks/brand/templates/frameworks/aaker-dimensions.md` (bcf-2-1) — an example Verbal framework definition. Confirms the framework-definition shape the runner reads at dispatch time (H1 / Purpose / Coverage map / Facilitator notes / Primary sources).
- `.frameworks/brand/templates/questions/aaker-dimensions/index.yaml` (bcf-2-2) — an example Verbal question index. Confirms the question-index shape the runner reads at dispatch time (`coverage_lenses[]` + `questions[]` with per-entry `{id, weight, lens, status, summary, file}`).
- `.frameworks/brand/templates/frameworks/spacing-shape-motion.md` (bcf-4-1) — an example System framework definition. Confirms the System category's structured-form-fill bias cue in Facilitator notes (the runner reads this verbatim and surfaces it in Phase 2 — facilitation variance lives in the framework definition, NOT in the runner body).
- The predecessor handoffs at `.context/praxis/specs/brand-creation-framework/tasks/bcf-1-3/handoffs/generator-result-*.md`, `tasks/bcf-2-1/handoffs/generator-result-*.md`, `tasks/bcf-2-2/handoffs/generator-result-*.md`, `tasks/bcf-3-1/handoffs/generator-result-*.md`, `tasks/bcf-3-2/handoffs/generator-result-*.md`, `tasks/bcf-4-1/handoffs/generator-result-*.md`, `tasks/bcf-4-2/handoffs/generator-result-*.md`, `tasks/bcf-5-1/handoffs/generator-result-*.md` (highest-numbered iterations).
- `.context/praxis/templates/handoff/generator-result.md` and `.context/praxis/templates/handoff/process-reflection.md` — handoff schemas.

Read the discovery runner SKILL in full — its 169-line shape is the canonical reference. The brand runner mirrors it exactly with three documented brand-extensions and one structural addition (`## Future direction` H2 naming Option C as the v2 upgrade for Logic-Treatment tagging).

## Step 2 — Predecessor Runtime-Read

Confirm the predecessors landed at the expected paths:

```
ls .frameworks/brand/routes/brand/SKILL.md
ls .frameworks/brand/routes/init/SKILL.md
ls .frameworks/brand/templates/frameworks/aaker-dimensions.md
ls .frameworks/brand/templates/frameworks/spacing-shape-motion.md
ls .frameworks/brand/templates/questions/aaker-dimensions/index.yaml
ls .frameworks/brand/templates/questions/spacing-shape-motion/index.yaml
```

If any path is absent, read the relevant predecessor handoff and reconcile. The runner depends on the framework definitions and question corpora landing at their planned paths because it reads them on dispatch.

Most importantly, read bcf-1-3's File 2 inline content (the session template at `.context/brand/templates/session.md`) by reading bcf-1-3's SKILL.md (lines ~331-400). This is the schema-parity anchor for Element 3. The static context `generator/canonical-sources.md` carries the verbatim quote of this file as a load-bearing pin.

Create `.frameworks/brand/routes/brand-framework/` if it does not exist.

## Step 3 — Deliverable

Write one new file:

**`.frameworks/brand/routes/brand-framework/SKILL.md`** — the brand per-framework runner SKILL.

Do not create any other files. Do not modify any existing file.

## Step 4 — Required Structure

### YAML Frontmatter

Between `---` delimiters at the top:

- `name: brand-framework`
- `description:` — naming what the route does + trigger phrases. Example: "Run one conversational brand-framework session against a subject. Triggers when the brand orchestrator dispatches a framework choice or when invoked directly with a subject-id and framework-id."
- `argument-hint: <subject-id> <framework-id>`
- `user-invocable: true`
- `model: opus`
- `effort: max`

Mirror discovery's runner frontmatter shape exactly; do not add or remove fields.

### Opening Role Statement

One sentence immediately after the frontmatter:

> You are facilitating a single-framework brand session.

### Body H2 Sections (in order)

#### `## Philosophy and Lifecycle Role`

Prose. Mirror discovery's Philosophy section, varying for brand:

- The runner runs one framework end-to-end for one subject and returns — it is the per-framework execution unit the brand orchestrator dispatches to.
- Each invocation opens exactly one framework, conducts its conversational workshop, writes one durable artefact, commits that artefact, and returns control to the orchestrator.
- Single-voice main-thread facilitator dialoguing with the user. No sub-agents, no delegation to sibling routes, no parallel work.
- Every artefact this SKILL produces serves three readers simultaneously: the user returning to their work, the `category-retrospective` route aggregating structured signal, AND the `foundation-impact` route reading provenance-citations to scope its analysis. (Discovery serves two readers; brand adds the foundation-impact reader.)
- Prose-over-lists convention applies.

#### `## Context Loading on Startup`

A numbered list, ordered so the pre-init refusal check fires first. Mirror discovery's seven-load shape:

1. Subject id from positional argument; ask if missing.
2. Framework id from positional argument; ask if missing.
3. Probe `.context/brand/` for existence. If absent or empty, route to Pre-init Refusal Branch 2 and stop.
4. Probe `.context/discovery/subjects/{subject-id}/foundation.md` for existence. If absent, route to Pre-init Refusal Branch 1 and stop. **Brand-specific check beyond discovery's** — the runner consumes the foundation as upstream input (for provenance-citations capture in Phase 3).
5. Read `.context/brand/frameworks/index.yaml` — locate the entry whose `id` matches the supplied framework id. Read its `category` field (one of `verbal`, `visual`, `system`). Confirm the entry exists; if absent, surface an error and stop.
6. Read the framework definition at `.context/brand/frameworks/{framework-id}.md`. Read Purpose paragraph, Coverage map, Facilitator notes. The Facilitator notes are the source of per-framework facilitation variance (including the System category's structured-form-fill bias cue and Visual+System categories' visual-artefact embedding affordance descriptions); read them verbatim into context for Phase 2.
7. Read the question index at `.context/brand/questions/{framework-id}/index.yaml`. The `coverage_lenses[]` array defines the lens set Phase 2 tracks. The `questions[]` entries follow the schema `{id, weight, lens, status, summary, file}`.
8. Re-entry probe glob `.context/brand/subjects/{subject-id}/sessions/{framework-id}-v*.md`. Presence of any match triggers Element 1's re-entry detection flow in Phase 1.
9. Optionally read `.context/brand/config/preferences.yaml` if present. Honour facilitator preferences (especially `logic-treatment-prompt-style: at-close | in-composition`; v1 default is `at-close`).

If step 3 fails because `.context/brand/` does not exist or is empty, route to Pre-init Refusal Branch 2 and stop. If step 4 fails because foundation.md is absent, route to Pre-init Refusal Branch 1 and stop.

#### `## Pre-init Refusal`

Two branches (brand extension beyond discovery's single branch):

**Branch 1 — Discovery foundation absent.** Same shape as the orchestrator's Branch 1. Embed the verbatim refusal message naming `.context/discovery/subjects/{subject-id}/foundation.md` as the missing path and `/discovery discovery {subject-id}` + `/discovery synthesise-foundation {subject-id}` as the recovery path. Assert "No session artefact was written."

**Branch 2 — Brand tree absent.** Same shape as discovery's runner Pre-init Refusal. Embed the verbatim refusal message naming `.context/brand/` as the missing tree and `/brand init {subject-id}` as the recovery path. Assert "No session artefact was written."

Both branches run before Phase 1's user-approval gate so the SKILL never consumes a gate to deliver them.

#### `## Phase-Gated Session Flow`

Mirror discovery's three-phase shape exactly. Open with the canonical preamble:

> The session runs in three phases. Each phase ends with an explicit "wait for user approval" gate using the gating language praxis `create-spec` establishes: "Wait for user to explicitly approve moving forward, then proceed to Phase N." The gates are load-bearing rather than ceremonial — they are what makes mid-session re-entry possible. A user can close the conversation at any gate and return hours or weeks later; the re-entry logic in Element 1 reads the artefact's prior state and picks up from the appropriate gate. Do not collapse any gate into an autonomous transition, even when the conversation feels like it is flowing in one direction.

##### `### Phase 1 — Subject Load and Re-entry Check`

Mirror discovery's Phase 1 exactly. Confirm subject id and framework id loaded. If `.context/brand/subjects/{subject-id}/` already exists, summarise what is present and run Element 1's re-entry probe against `{framework-id}` specifically. Surface routing options if a prior artefact is found.

If the subject is new, describe what Phase 3 will create (subject directory + `sessions/` subdirectory + for Visual/System categories, `assets/working/{session-id}/` subdirectory).

Gate sentence (verbatim): "Ready to proceed to the framework workshop, or do you want to adjust anything? Wait for user to explicitly approve moving forward, then proceed to Phase 2."

##### `### Phase 2 — Conversational Workshop Loop`

Open by presenting the framework's Purpose paragraph from its definition file. The Facilitator notes loaded from the framework definition are your guide for session rhythm, tactical moves, and per-framework lenses.

Deploy questions iteratively from the loaded question index. After each question, note the response in the running coverage vector (Element 2). At natural break points, surface coverage state and ask whether to extend or close.

**Brand extension — Visual + System visual-artefact authoring permission**: when the loaded framework's `category` is `visual` OR `system`, the runner is authorised to author visual artefacts inline during the workshop loop. The framework definition's Facilitator notes describe the per-framework embedding affordances (e.g., semiotic-positioning four-corner mermaid square; aaker-visual-bridge inline HTML swatches for visual-quality mappings; reference-gathering image-reference layouts; visual-spectra inline percentage-positioned axes; colour-system HTML swatches + WCAG pairing matrix; typography-system inline type-sample HTML + modular-scale table; spacing-shape-motion spacing/radius/motion matrices; etc.). The runner reads these descriptions verbatim and surfaces them in the workshop loop — facilitation variance lives in the framework definition, NOT in the runner body. Inline-embedded artefacts (mermaid blocks, HTML, SVG, image references) land in the session artefact's prose section. Standalone working artefacts (separate SVG files, downloaded images, intermediate sketches) land at `.context/brand/subjects/{subject-id}/assets/working/{session-id}/{filename}`. The `{session-id}` is the session's filename without the `.md` extension (e.g., `aaker-visual-bridge-v1`).

**Critical NO-category-conditional-branching discipline**: the visual-artefact authoring permission described above MUST be authored as runtime-read-from-framework-definition guidance, NOT as `if category == visual ...` branching in the SKILL body. The runner reads the dispatched framework's Facilitator notes verbatim into context (Context Loading step 6) and surfaces per-framework affordance descriptions during Phase 2. The SKILL body must not contain `if category`, `category ==`, `switch.*category`, or any equivalent category-conditional branching expression. This is the cornerstone discipline anchored on the discovery v1→v2 collapse lesson: facilitation variance lives in the per-framework definition files at `.context/brand/frameworks/{framework-id}.md`, not in the runner. Auditable via `rg "if category"` / `rg "category =="` / `rg "switch.*category"` against the SKILL body — all three return 0 matches.

Gate sentence (verbatim): "Ready to close the session and produce the artefact, or do you want to revisit any part of the conversation? Wait for user to explicitly approve moving forward, then proceed to Phase 3."

##### `### Phase 3 — Artefact Close`

Synthesise the session into the artefact format specified in Element 3. Write the prose reasoning trail as flowing paragraphs.

**Brand extension — Logic-vs-Treatment tagging (Option A)**: before populating the YAML appendix, prompt the user: "For each of the principles, assets, or rules this session produced, is it **logic** (an invariant — AI must enforce as hard constraint; the brand is broken if this is violated) or **treatment** (a variable — AI applies as soft preference; the brand holds this with flexibility)? Name each and tag with rationale." Capture user responses into the `logic-treatment-tags` array (each entry: `{artefact-name, tag: logic|treatment, rationale}`).

When the loaded preferences file carries `logic-treatment-prompt-style: in-composition`, the runner instead authors Logic/Treatment tags throughout Phase 2's workshop loop as principles/assets/rules emerge, not at close. This is Option C (the v2 upgrade); the v1 default is Option A (at-close). The Future-Direction H2 below names Option C as the upgrade target.

**Brand extension — provenance-citations capture**: prompt the user: "Which sections of `foundation.md` did this session draw from? Name the H2 section titles." Capture into the `provenance-citations` array (each entry: `{foundation-section}`). This is the substrate the `foundation-impact` route reads to scope its per-artefact analysis.

Populate the rest of the YAML appendix: `questions-deployed`, `lenses-touched`, `session-retrospective-notes`, `re-entry-markers`. Ask retrospective notes per discovery's Phase 3 prompt.

Write the artefact to `.context/brand/subjects/{subject-id}/sessions/{framework-id}-v{n}.md`, choosing `{n}` per Element 1's re-entry routing decision.

Run structural validation (artefact present on disk; YAML appendix well-formed; all six required keys present), then commit per Element 4's commit discipline.

Gate sentence (verbatim): "Artefact written and committed: {commit hash} — {framework-id}-v{n}.md. Close the session, or keep going? Wait for user to explicitly approve moving forward."

#### `## The Four-Element Contract`

H2 with four H3 sub-sections beneath. Each element is independently spot-checked by downstream audits.

##### `### Element 1 — Re-entry Detection`

Mirror discovery's Element 1 exactly. Glob `.context/brand/subjects/{subject-id}/sessions/{framework-id}-v*.md`, sort by `{n}` suffix, present prior-session summary (lenses touched, questions deployed, retrospective notes, follow-ups), route via three options: Continue (append to v{n}) / Fresh v{n+1} / Switch framework. The probe is scoped to the single dispatched framework.

When a prior artefact carries `logic-treatment-tags` from a previous session, include them in the prior-session summary so the user can decide whether to revisit/refine them in the new session (brand-specific addition to discovery's summary content).

##### `### Element 2 — Coverage-Map Tracking (Manual, v1)`

Mirror discovery's Element 2 exactly. Maintain a running coverage vector during the session, surface gaps at natural break points, write the final vector to the artefact's `lenses-touched` array at Phase 3 close. V1 is manual tracking; CAT-style algorithmic selection is future direction (not implemented).

##### `### Element 3 — Session-Artefact Format`

Mirror discovery's Element 3 exactly, with the brand-specific extensions to the YAML appendix schema.

Artefact path: `.context/brand/subjects/{subject-id}/sessions/{framework-id}-v{n}.md`.

File shape:

- **H1 title**: `# Session: {framework-id} — {subject-id} — v{n}`
- **Prose section**: narrative reasoning trail. When prose groups under multiple sub-lenses, H2 sub-headings per lens may be used. For Visual + System categories, inline-embedded artefacts (mermaid blocks, HTML swatches, SVG, image references) land in the prose section per Phase 2's visual-artefact authoring permission.
- **Separator**: literal `---` horizontal rule.
- **YAML appendix**: a fenced YAML block (triple backticks, `yaml`) with these SIX keys (this schema MIRRORS bcf-1-3 File 2 byte-for-byte; **any drift is a finding**):
  - `questions-deployed` — array; each entry `{id, lens, user-depth-flag, confidence-on-answer, follow-up-emerged}`. Same shape as discovery's.
  - `lenses-touched` — array of lens ids drawn from the framework's coverage map.
  - `logic-treatment-tags` — array; each entry `{artefact-name, tag: logic|treatment, rationale}`. **Brand-specific addition** beyond discovery's schema. Populated at Phase 3 close per Phase 3's Logic-vs-Treatment tagging prompt (Option A) or throughout Phase 2 (Option C, when preferences enable it).
  - `provenance-citations` — array; each entry `{foundation-section}` naming a foundation.md H2 section. **Brand-specific addition** beyond discovery's schema. Populated at Phase 3 close. Substrate for the `foundation-impact` route's per-artefact scoped analysis.
  - `session-retrospective-notes` — string; user's closing annotations from Phase 3's retrospective prompt. Empty when nothing to add.
  - `re-entry-markers` — null (fresh session with no continuation) OR `{predecessor: "{framework-id}-v{n-1}.md", continuation-point: "brief description"}` when extending a prior session.

**Canonical-source pin sentence** (load-bearing — embed verbatim in the Element 3 prose):

> This schema mirrors `.frameworks/brand/routes/init/SKILL.md` File 2 of 8 (the session template scaffolded by `/brand init`) and the spec's Data Models / Session artefact section; any drift is a finding.

##### `### Element 4 — Commit Discipline`

Mirror discovery's Element 4 exactly. Every artefact is committed before the Phase 3 close gate fires.

Steps:

1. Stages only the artefact file (`git add .context/brand/subjects/{subject-id}/sessions/{framework-id}-v{n}.md`) plus any standalone working artefacts under `.context/brand/subjects/{subject-id}/assets/working/{session-id}/` if Visual/System category and standalone artefacts were authored. Do not use `git add .`, `git add -A`, or path globs that could pick up unrelated changes.
2. Composes a commit message with subject line `{framework-id} session for {subject-id} (v{n})`, followed by a one-paragraph body summarising lenses touched and any re-entry-marker linking this session to a predecessor. When Logic/Treatment tags were captured, the body names the count (e.g., "Captured 3 logic tags + 2 treatment tags").
3. Runs `git commit` with the composed message via heredoc. Include Co-Authored-By trailer per project conventions.
4. Captures commit hash and surfaces it in the Phase 3 close gate.

When the session updates an existing artefact via Element 1's continue-routing decision, the commit subject line uses "update" — e.g., `{framework-id} session update for {subject-id} (v{n})`.

#### `## Future direction`

A brief H2 section (one paragraph) naming Option C (in-composition Logic-Treatment tagging) as the v2 upgrade target for the Logic-Treatment tagging discipline. The v1 default is Option A (at-close, prompted in Phase 3); Option C captures tags throughout Phase 2's workshop loop as principles/assets/rules emerge. The upgrade trigger is when at-close tagging starts feeling mechanical or principles drift between the session conversation and the artefact's tags. Option C is gated on the `logic-treatment-prompt-style: in-composition` preference; when the preference is set, the runner shifts behaviour. The Phase 7 behavioural validation will tell us whether Option A holds; if it doesn't, set the preference to `in-composition` and the runner adapts.

Naming Option C explicitly here lets a future maintainer find and upgrade without spelunking — this is the "future direction" anchor the spec calls for.

#### `## Boundaries`

Mirror discovery's Boundaries section. Required statements:

- Runs in the main conversation thread as a single-voice facilitator; does not spawn sub-agents.
- The three phase gates are required for re-entry — load-bearing, not ceremonial. Collapsing any gate breaks mid-session close-and-resume.
- Scope is one framework per invocation. Does not read any sibling framework's definition, question index, or prior artefacts — lazy context loading is the architectural commitment (AC11).
- **NO category-conditional branching in the SKILL body.** Facilitation variance lives in the per-framework definition files at `.context/brand/frameworks/{framework-id}.md`, which the runner reads verbatim into context on dispatch. The SKILL body must not contain `if category`, `category ==`, `switch.*category`, or any equivalent. Auditable via `rg` against the SKILL body. This is the cornerstone discipline anchored on the discovery v1→v2 collapse lesson.
- Does not run init. Foundation absent → Pre-init Refusal Branch 1; brand tree absent → Pre-init Refusal Branch 2. Does not attempt to scaffold any tree.
- Does not mutate the question corpus or framework definitions. Those are concerns of `category-retrospective` (bcf-5-3) and `review-questions` (bcf-5-4).
- Writes only the single artefact file at `sessions/{framework-id}-v{n}.md` plus standalone working artefacts at `assets/working/{session-id}/` (Visual + System categories only). Every other file in `.context/brand/` is read-only.
- The SKILL commits its own write per Element 4's commit discipline. Staging is scoped narrowly (per-file `git add`, never `git add .` or `-A`). The commit step is part of the SKILL's responsibility, not a downstream user task.

#### `## What This Route Does NOT Do`

Mirror discovery's What-Route-NOT-Do section. Required statements:

- Does not modify anything under `.claude/` or `.frameworks/`. Runs entirely within `.context/brand/` for writes.
- Does not invoke any other skill or auto-dispatch to a sibling route. Returns control to the orchestrator after the artefact is written and committed.
- Does not run validation commands, tests, or project tooling beyond the per-artefact `git add` and `git commit` of Element 4.
- Does not skip the commit step. Phase 3 closes only after the artefact has been committed per Element 4.
- Does not synthesise across sessions. Cross-session synthesis is `category-retrospective`'s concern.
- Does not write coverage gaps to any external ledger file. Gaps the user chooses not to extend are noted in the artefact's prose and `session-retrospective-notes`.
- Does not branch on category. Facilitation variance lives in the per-framework definition's Facilitator notes — read verbatim, surfaced in Phase 2, never re-implemented as category branching in the runner body.

## Step 5 — Cross-Source Schema Parity Discipline (load-bearing)

Element 3's YAML appendix schema MUST mirror bcf-1-3 File 2's schema **byte-for-byte** on all six keys AND the nested subfield shapes. Before finalising Element 3:

1. Read `generator/canonical-sources.md` (provided as static context). It carries the verbatim quote of bcf-1-3 File 2's YAML appendix block AND the verbatim quote of spec.md Data Models / Session artefact section.
2. Verify both quotes carry the same six keys in the same order with the same subfield shapes.
3. Author Element 3's YAML example block matching the quoted shape exactly: key order, hyphenation (`questions-deployed` not `questions_deployed`; `logic-treatment-tags` not `logic_treatment_tags`), nested subfield names (`artefact-name`, `tag`, `rationale`; `foundation-section`; `predecessor`, `continuation-point`).
4. Author the canonical-source pin sentence verbatim (the sentence quoted above in Step 4's Element 3 sub-section).
5. If the live bcf-1-3 File 2 disagrees with the briefing's quote, the LIVE FILE WINS — re-grep at runtime to confirm and align Element 3 to the live shape; flag the divergence in your handoff.

This is the fifth brand-spec application of the cross-source-schema-parity lesson (after bcf-1-3 init-template alignment, bcf-2-2 / bcf-3-2 / bcf-4-2 corpus parity audits). The three-layer defence (prompt directive + static-context briefing with verbatim quote + evaluator confirmatory grep) is what this Step 5 establishes.

## Step 6 — NO Category-Conditional Branching Audit (load-bearing)

After authoring the SKILL body, run these greps against the SKILL file to confirm zero category-conditional branching:

```
cd /data/projects/wp-component-editor/ && rg "if category" .frameworks/brand/routes/brand-framework/SKILL.md
cd /data/projects/wp-component-editor/ && rg "category ==" .frameworks/brand/routes/brand-framework/SKILL.md
cd /data/projects/wp-component-editor/ && rg "switch.*category" .frameworks/brand/routes/brand-framework/SKILL.md
```

All three MUST return 0 matches. The SKILL prose may name the category in factual descriptions (e.g., "when the framework's category is visual or system, the runner authorises visual-artefact authoring") but MUST NOT branch on the category in pseudo-code or instructions. Facilitation variance lives in the framework definition's Facilitator notes, not in the runner body.

If any of the three greps returns a non-zero count, refactor the offending prose to move the variance to a runtime-read-from-framework-definition framing.

## Step 7 — Acceptance Reasoning Enumeration

When writing your `handoffs/generator-result.md`, the Acceptance Reasoning section must enumerate the contract structurally. At minimum:

- **Frontmatter**: cite line numbers for `name`, `description`, `argument-hint`, `user-invocable`, `model: opus`, `effort: max`.
- **Philosophy and Lifecycle Role**: cite section heading line; confirm the three-readers framing (user / category-retrospective / foundation-impact); confirm the single-voice main-thread statement.
- **Context Loading**: cite section heading line; enumerate the 9 numbered loads; confirm foundation existence check at step 4 (before registry read at step 5).
- **Pre-init Refusal**: cite both branch headings; confirm Branch 1 precedence.
- **Phase-Gated Session Flow**: cite each Phase H3 heading; cite the verbatim phase-gate sentence per phase; confirm the Phase 2 visual-artefact authoring permission is authored as runtime-read-from-framework-definition guidance (NOT as `if category == visual` branching); confirm the Phase 3 Logic-Treatment tagging prompt is verbatim (the at-close Option A) and the in-composition Option C is referenced via the preference key.
- **Four-Element Contract**: cite each H3 heading; for Element 3 enumerate the SIX YAML appendix keys verbatim and the nested subfield shapes; cite the canonical-source pin sentence line; for Element 4 enumerate the four commit-discipline steps.
- **Future direction H2**: cite heading line; confirm Option C is named as the v2 upgrade target.
- **Boundaries + What-Route-NOT-Do**: cite each required statement.
- **Cross-source schema parity verification**: state explicitly that Element 3's schema mirrors bcf-1-3 File 2's six keys byte-for-byte; provide grep output confirming the six keys present in both sources.
- **NO-category-branching audit**: provide verbatim output of the three rg commands from Step 6, all returning 0 matches.

## Output Format

Return a summary following `.context/praxis/templates/handoff/generator-result.md` — the standard four-section structure (what was implemented, files changed, deviations, lessons applied) plus the Acceptance Reasoning section.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.

## What You Do NOT Do

You do not run tests, type-check, or lint. The evaluator handles that.
You do not write progress entries or update task status. The documentation agent handles that.
You do not stage or commit. The orchestrator handles git operations.
You do not spawn sub-agents.
You do not branch on category in the SKILL body — facilitation variance lives in the framework definition's Facilitator notes.

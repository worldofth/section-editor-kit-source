# Generator Prompt — df2-1-1: Author discovery-framework SKILL

You are a generator authoring the unified `discovery-framework` SKILL that runs one conversational discovery framework session against a subject. This is praxis-framework markdown infrastructure work — the deliverable is a single SKILL.md file under `.frameworks/discovery/routes/discovery-framework/`.

## Working Directory

The working directory is `/data/projects/wp-component-editor/`. All file operations are project-relative paths under this directory.

## Step 1 — Read Context

Before drafting, read the files named in `generator/context-references.md` (provided as static context). At minimum:

- `.context/praxis/specs/discovery-framework-v2/spec.md` — Requirements, Acceptance Criteria, Data Models sections.
- `.frameworks/discovery/routes/discovery-identity/SKILL.md` — canonical v1 reference for shape, Elements, Boundaries.
- `.frameworks/discovery/routes/discovery-audience/SKILL.md` — second reference confirming the duplication pattern.
- `.frameworks/discovery/references/communication-style.md` — prose-over-lists convention.
- `.frameworks/discovery/routes/discovery/SKILL.md` — the v1 orchestrator (the dispatch caller).
- `.context/discovery/frameworks/ikigai.md` — example framework definition the SKILL reads at dispatch time.
- `.context/discovery/questions/ikigai/index.yaml` — example question index schema.
- `.context/praxis/templates/handoff/generator-result.md` — handoff schema.
- `.context/praxis/templates/handoff/process-reflection.md` — process reflection schema.

Read the v1 SKILL prose in full — do not skim. The deliverable's value depends on faithful preservation of v1 semantics where they survive (re-entry routing, coverage tracking, artefact shape, commit discipline) and clean deletion where they don't (Phase 2 ordering gate, Element 2 skip logging, Per-Framework Facilitator Notes section, multi-framework session shape).

## Step 2 — Deliverable

Write one new file:

**`.frameworks/discovery/routes/discovery-framework/SKILL.md`** — the new unified per-framework SKILL.

Create the directory `.frameworks/discovery/routes/discovery-framework/` if it does not exist. Do not create any other files. Do not modify any existing file.

## Step 3 — Required Structure

### YAML Frontmatter

The frontmatter block sits between `---` delimiters at the top of the file. Required fields with exact values:

- `name: discovery-framework`
- `description: Run one conversational discovery framework session against a subject. Triggers when the discovery orchestrator dispatches a framework choice or when invoked directly with a subject-id and framework-id.`
- `argument-hint: <subject-id> <framework-id>`
- `user-invocable: true`
- `model: opus`
- `effort: max`

Cross-reference against the v1 `discovery-identity/SKILL.md` frontmatter shape; the field set (`name`, `description`, `argument-hint`, `user-invocable`, `model`, `effort`) is the canonical praxis-style frontmatter and must be reproduced here.

### Body H2 Sections (in order)

The SKILL body must contain the following H2 sections, in this order. The set mirrors the v1 SKILL shape with the deliberate deletions named below.

1. `## Philosophy and Lifecycle Role` — one or two paragraphs framing the SKILL as conversational facilitation in the main conversation thread (no subagent dispatch), running one framework end-to-end for one subject, producing one durable artefact, returning control to the orchestrator. Reference the prose-over-lists convention from `.frameworks/discovery/references/communication-style.md` as the applied style throughout.

2. `## Context Loading on Startup` — the ordered loads the SKILL performs before entering Phase 1. The scope is bounded to a **single framework** (not a category). The loads include: the subject id positional argument; the framework id positional argument; `.context/discovery/frameworks/index.yaml` (registry lookup for the named framework only — confirm the entry exists and read its category); the framework definition at `.context/discovery/frameworks/{framework-id}.md` (Purpose, Coverage map, **Facilitator notes** — the SKILL reads this section verbatim into context as the source of per-framework facilitation variance); the question index at `.context/discovery/questions/{framework-id}/index.yaml`; the re-entry probe glob `.context/discovery/subjects/{subject-id}/sessions/{framework-id}-v*.md`; and optionally `.context/discovery/config/preferences.yaml`. The Context Loading must NOT load any other framework's definition, question index, or sibling artefacts — this is the lazy-context-loading commitment the spec names.

3. `## Pre-init Refusal` — the existing v1 refusal pattern, adapted: if `.context/discovery/` is absent or empty, print a refusal message naming the init route as the recovery path and stop without writing anything. The refusal runs before Phase 1's gate.

4. `## Phase-Gated Session Flow` — three phases (not four). Each phase ends with a "wait for user approval" gate using the praxis `create-spec` gating language. The phases:
   - `### Phase 1 — Subject Load and Re-entry Check` — confirm the subject; if the subject directory exists, summarise its state; run Element 1's re-entry probe against `{framework-id}` specifically (not across a category). Route per Continue / Fresh v{n+1} / Switch per Element 1.
   - `### Phase 2 — Conversational Workshop Loop` — open with the framework's Purpose paragraph (loaded from the framework definition); deploy questions iteratively from the loaded question index; track coverage manually using the framework's `coverage_lenses`; surface coverage gaps at natural break points; close when the user signals completion or all lenses are touched.
   - `### Phase 3 — Artefact Close` — synthesise the session into the artefact format specified in Element 3; write to `.context/discovery/subjects/{subject-id}/sessions/{framework-id}-v{n}.md`; commit per Element 4's commit discipline; surface the commit hash at the close gate.

5. `## The Four-Element Contract` — four Elements (not five). Each appears as its own H3 section.
   - `### Element 1 — Re-entry Detection` — adapted from v1's Element 1. The glob is scoped to the single dispatched framework. The Continue / Fresh v{n+1} / Switch routing survives unchanged; the `re-entry-markers` shape survives.
   - `### Element 2 — Coverage-Map Tracking (Manual, v1)` — adapted from v1's Element 3. Manual coverage tracking against the framework's `coverage_lenses`. The CAT-style algorithmic-selection deferral note survives.
   - `### Element 3 — Session-Artefact Format` — adapted from v1's Element 4. Schema: H1 title, prose section, separator, YAML appendix. The appendix carries `questions-deployed`, `lenses-touched`, `session-retrospective-notes`, `re-entry-markers`. The `skipped-frameworks` field is **deleted** from the schema (existing artefacts retain it as historical record; the parser ignores it). The multi-framework session clause is **deleted** — assert single-framework-per-invocation: one SKILL invocation produces exactly one artefact file, by orchestrator-dispatch construction.
   - `### Element 4 — Commit Discipline` — adapted from v1's Element 5. One commit per artefact write (since one invocation produces one artefact, this is one commit per invocation). Stage only the single artefact file; never `git add .` or `-A`. Compose the commit message subject as `{framework-id} session for {subject-id} (v{n})`. The continue-routing update commit uses `{framework-id} session update for {subject-id} (v{n})`. The commit step runs only after the artefact validation succeeds.

6. `## Boundaries` — runs in the main conversation thread; no sub-agent dispatch; scope is one framework only; does not run init; does not mutate the question corpus; writes only to the one artefact path; commits per Element 4. Adapt the v1 Boundaries section, dropping any category-scoped or multi-framework language.

7. `## What This Route Does NOT Do` — does not modify `.claude/` or `.frameworks/`; does not invoke any other skill or auto-dispatch to a sibling route; does not run validation commands, tests, or project tooling beyond the per-artefact `git add` + `git commit` of Element 4; does not skip the commit step; does not synthesise across sessions; does not write to a question-ledger (the question-ledger surface is deleted in v2); does not write a skip-log (Element 2 of v1 is deleted).

### Deliberate Deletions — Must Not Appear

The new SKILL must NOT carry any of these v1 surfaces. The evaluator will grep for them; their presence is a finding.

- No `## Per-Framework Facilitator Notes` H2 section. Per-framework facilitation variance lives in the framework definition's `## Facilitator notes` section, which the SKILL reads at dispatch time (Context Loading step 4 — framework definition). The SKILL itself carries zero per-framework conditional prose.
- No `if category ==`, `if framework_id ==`, or any category- or framework-conditional branching in the SKILL body.
- No skip-with-reason / skip-log / `skipped-frameworks` content. The new Four-Element Contract has no Element 2 equivalent for v1's skip logging. The Element 3 artefact schema has no `skipped-frameworks` field.
- No multi-framework session prose. The new SKILL's Element 3 explicitly asserts single-framework-per-invocation; do not include the v1 "when a single invocation … runs workshops across two or more frameworks …" clause.
- No `question-ledger` references. The question-ledger surface is being deleted across the framework (Phase 4 sweeps the surviving routes); the new SKILL does not write to or reference any question-ledger path.

## Step 4 — Apply the Prescribed Lesson

The task's `lessons` array prescribes one lesson: **`conversational-vs-autonomous`** (weight 4, platform).

Apply it by embedding the discipline into the SKILL prose:

- The Philosophy and Lifecycle Role section must explicitly state the SKILL runs as a single-voice facilitator in the main conversation thread, dialoguing directly with the user, not via subagent dispatch.
- The Boundaries section must explicitly state "does not spawn sub-agents" (mirror the v1 phrasing). The three phase gates are the re-entry-enabling mechanism — they are load-bearing rather than ceremonial.
- The What This Route Does NOT Do section must explicitly state the SKILL does not invoke any other skill or auto-dispatch to a sibling route; the orchestrator owns dispatch.

Do not copy the lesson verbatim. The discipline is realised through the SKILL's structure (main-thread conversational facilitation, phase gates, single-voice dialogue), not through quoted lesson text.

In your handoff's "Lessons applied" section, enumerate the lesson by id (`conversational-vs-autonomous`) and cite the specific sections of the SKILL where the discipline is embedded.

## Step 5 — Style and Self-Containment

- Honour the prose-over-lists convention from `.frameworks/discovery/references/communication-style.md`. Use complete sentences and paragraphs; reserve bullet lists for genuinely enumerable surfaces (the YAML appendix's keys, the Continue / Fresh v{n+1} / Switch routing options).
- The SKILL file must be **self-contained**: it cannot rely on context that might not be present at runtime. If it references other files (framework definitions, question indices, preferences), it must instruct the SKILL's runtime to read those files at the appropriate phase, not assume their contents.
- After writing, re-read the file and confirm it makes sense on its own. Cross-check that the deliberate deletions are absent and the required structure is present.

## Step 6 — Verify Before Handing Off

Before writing your handoff:

1. Run `rg -n '^## ' .frameworks/discovery/routes/discovery-framework/SKILL.md` and confirm the seven required H2 sections appear in order.
2. Run `rg -n '^### ' .frameworks/discovery/routes/discovery-framework/SKILL.md` and confirm exactly three Phase H3s (Phase 1, Phase 2, Phase 3) under Phase-Gated Session Flow and exactly four Element H3s (Element 1, Element 2, Element 3, Element 4) under The Four-Element Contract.
3. Run `rg -F 'Per-Framework Facilitator Notes' .frameworks/discovery/routes/discovery-framework/SKILL.md` and confirm zero hits.
4. Run `rg -F 'skip' .frameworks/discovery/routes/discovery-framework/SKILL.md` — review every hit. None should reference skip-with-reason, skip-log, or skipped-frameworks semantics. Generic uses of "skip" (e.g., "do not skip the commit step") are acceptable; v1 Element 2 surfaces are not.
5. Run `rg -F 'skipped-frameworks' .frameworks/discovery/routes/discovery-framework/SKILL.md` and confirm zero hits.
6. Run `rg -F 'question-ledger' .frameworks/discovery/routes/discovery-framework/SKILL.md` and confirm zero hits.
7. Run `rg -F 'multi-framework' .frameworks/discovery/routes/discovery-framework/SKILL.md` and confirm zero hits.
8. Run `rg -nE 'if (category|framework[_-]?id) ==' .frameworks/discovery/routes/discovery-framework/SKILL.md` and confirm zero hits (no category-conditional branching).
9. Run `ls .context/discovery/frameworks/ikigai.md .context/discovery/questions/ikigai/index.yaml .frameworks/discovery/routes/discovery/SKILL.md` — confirm each predecessor reference path exists, since the SKILL prose references them.
10. Re-read the SKILL one final time end-to-end and check that the three phase gates use the praxis `create-spec` gating language ("Wait for user to explicitly approve moving forward, then proceed to Phase N.") — this is what makes mid-session re-entry possible.

If any verification fails, fix the cause before publishing the handoff.

## Step 7 — Write Generator-Result Handoff

Write your handoff to `handoffs/generator-result-{N}.md` (the orchestrator supplies `{N}`) following the schema at `.context/praxis/templates/handoff/generator-result.md`. Required content:

1. **What was implemented** — the new SKILL file path, the section structure, the deliberate deletions applied.
2. **Files changed** — one entry: `.frameworks/discovery/routes/discovery-framework/SKILL.md` (new file).
3. **Deviations** — any deviation from this prompt's structure, with rationale.
4. **Lessons applied** — enumerate the prescribed lesson `conversational-vs-autonomous` by id and cite the specific sections where the discipline is embedded.
5. **Acceptance Reasoning** (enumerable) — for each Acceptance Criterion the spec names for Phase 1 (the SKILL exists at the named path; takes `{subject-id} {framework-id}`; conducts re-entry probe, conversational deployment, artefact write, per-framework commit; no category-conditional branching), name the specific section of the SKILL that satisfies the criterion. Pre-publish: run `rg -c` against each numeric claim in this section (heading count, phase count, element count) and confirm the file's actual count matches your prose.

After completing the implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction — failed Edit/Read/Bash calls, retries, paths that were hard to locate. Do not describe what you implemented.

## Boundaries

You do not run tests or validation checks beyond the per-deliverable greps named in Step 6. A separate evaluator handles structural assessment.

You do not run git commands for staging or committing. The orchestrator handles commits after all agents complete. You may run `git diff`, `git status`, or `git log` to understand state.

You do not modify any file other than the new `discovery-framework/SKILL.md`. Phases 2–6 of this spec touch the orchestrator, the per-category guidance files, the sweep targets, the init SKILL, the routes.md catalogue, and the test subjects — none of those are in scope for this task.

You do not spawn sub-agents. This is a leaf-level generator dispatch.

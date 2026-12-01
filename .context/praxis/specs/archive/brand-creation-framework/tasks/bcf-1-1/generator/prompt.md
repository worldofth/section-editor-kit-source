# Generator Prompt — bcf-1-1: Author dispatch SKILL + routes catalogue + README + communication-style

You are a generator authoring the brand framework's dispatch infrastructure. This is praxis-style framework markdown work — the deliverable is four new files plus the directory scaffolding under `.frameworks/brand/`. After Phase 1 lands, `/brand` returns the route catalogue and `/brand <route>` dispatches deterministically to `.frameworks/brand/routes/<route>/SKILL.md`; the route directories themselves are not authored until Phases 2–6.

## Working Directory

The working directory is `/data/projects/wp-component-editor/`. All file operations are project-relative paths under this directory.

## Step 1 — Read Context

Before drafting, read the files named in `generator/context-references.md` (provided as static context). At minimum:

- `.context/praxis/specs/brand-creation-framework/spec.md` — Requirements / Routes (8 total), Acceptance Criteria (AC2), Architecture Overview.
- `.context/praxis/specs/brand-creation-framework/project-plan.md` — Phase 1 section, which names each file's source pattern and the validation shape.
- `.claude/skills/discovery/SKILL.md` — canonical dispatch SKILL reference.
- `.claude/skills/praxis/SKILL.md` — second dispatch SKILL example.
- `.frameworks/discovery/routes.md` — canonical reference for the route catalogue shape.
- `.frameworks/discovery/docs/README.md` — README shape reference.
- `.frameworks/discovery/references/communication-style.md` — verbatim-copy source.
- `.context/praxis/templates/handoff/generator-result.md` — handoff schema.
- `.context/praxis/templates/handoff/process-reflection.md` — process reflection schema.

Read the discovery dispatch SKILL and the discovery `routes.md` in full — do not skim. The deliverables' value depends on faithful structural mirroring; improvising from memory invites silent drift.

## Step 2 — Deliverables

Create the directory tree (if absent):

- `.frameworks/brand/`
- `.frameworks/brand/routes/`
- `.frameworks/brand/docs/`
- `.frameworks/brand/references/`
- `.frameworks/brand/templates/`
- `.frameworks/brand/templates/categories/`
- `.frameworks/brand/templates/frameworks/`
- `.frameworks/brand/templates/questions/`
- `.claude/skills/brand/`

Write four new files:

1. **`.claude/skills/brand/SKILL.md`** — the `/brand` dispatch skill.
2. **`.frameworks/brand/routes.md`** — the route catalogue.
3. **`.frameworks/brand/docs/README.md`** — the framework's landing page.
4. **`.frameworks/brand/references/communication-style.md`** — verbatim copy of discovery's equivalent.

Do not create any other files. Do not modify any existing file.

## Step 3 — Required Structure (per deliverable)

### Deliverable 1 — `.claude/skills/brand/SKILL.md`

YAML frontmatter between `---` delimiters:

- `name: brand`
- `description: Brand framework dispatch skill. Resolves `/brand <route> [args]` to the route file at `.frameworks/brand/routes/<route>/SKILL.md` and executes it. On empty-arg invocation, presents the route catalogue and asks which route to invoke. On unknown-route invocation, fails fast with the route catalogue.`

Body H2 sections in order:

1. `## Dispatch` — five numbered steps describing the dispatch flow: (1) resolve the route file path; (2) check whether the file exists, otherwise proceed to Unknown Route; (3) read the resolved route file directly; (4) relay remaining positional args verbatim into the route's execution context (do not parse, validate, or interpret them — per-route arg shapes are the route file's contract); (5) execute the route's instructions in full. After the five steps, embed the three-bullet boundary block exactly:

   > **Do not preload additional context.**
   > **Do not summarise the route file.**
   > **Do not insert clarifying questions between dispatch and route execution.**

2. `## Empty Arg` — three numbered steps: (1) read `.frameworks/brand/routes.md`; (2) present the route catalogue (the H3-level entries and their descriptions) to the user; (3) ask the user to name which route to invoke; do not guess based on recent context or session history.

3. `## Unknown Route` — four numbered steps: (1) read `.frameworks/brand/routes.md`; (2) present the route catalogue; (3) report that the named route does not exist; (4) stop — do not autocomplete to the closest match; do not silently fall back to any other route.

Match discovery's and praxis's dispatch SKILL prose tone and structure exactly; vary only the framework name, the route file path, and the catalogue path. The file is short by design — roughly 35 lines.

### Deliverable 2 — `.frameworks/brand/routes.md`

H1 title `# Brand Routes`.

Opening paragraph (one paragraph, several sentences) naming the route catalogue's role: the `/brand <route>` dispatch skill reads it on empty-arg or unknown-route invocations; individual route files under `routes/<name>/SKILL.md` are only read when a specific route matches; under ambiguous user intent ask a clarifying question rather than guessing.

Second paragraph reinforcing lazy loading: route files are lazily loaded; do not pre-load them; read a route file only when you have identified which route the user is invoking.

`## Status` section with one paragraph reflecting Phase 1's reality: the catalogue lists the eight routes the framework will surface, but the route directories themselves are authored in later phases (Phase 5 for the workshop machinery; Phase 6 for the synthesis and ad-hoc routes; Phase 1 publishes only the `init` route). State which routes are live versus pending so a reader of Phase 1's HEAD knows what is dispatchable.

Five H2 lifecycle groupings carrying eight H3 entries:

`## Bootstrap`

- `### [init](routes/init/SKILL.md)` — Scaffolds the `.context/brand/` tree (framework registry seeded with 24 entries, question corpus seeded for all 24 frameworks, three category templates, subject directory). Refuses if `.context/discovery/subjects/{subject-id}/foundation.md` is absent (the discovery foundation is the upstream prerequisite). Use when a project first adopts the brand framework after running discovery to a foundation. Trigger phrases: "init brand", "bootstrap brand", "scaffold brand context", "set up brand in this project", "initialise brand", "initialize brand".

`## Workshop`

- `### [brand](routes/brand/SKILL.md)` — State-aware orchestrator. Loads framework registry plus per-subject state plus one most-recently-modified artefact excerpt in a single read; presents state summary plus content surface plus suggested-next in one response without an acknowledge-gate. Dispatches to `brand-framework` on user acceptance, or to `category-retrospective` / `synthesise-system` / `check` / `foundation-impact` when their preconditions are met. Use when beginning a brand work session and wanting guidance on what to do next. Trigger phrases: "run brand", "start brand", "what should I do next in brand", "continue brand", "open brand", "verbal", "visual", "system", "voice", "naming", "tokens".

- `### [brand-framework](routes/brand-framework/SKILL.md)` — Shared per-framework runner that handles all 24 workshop frameworks. Three-phase gated flow: subject load and re-entry probe, conversational workshop loop with manual coverage tracking, artefact close with Logic-vs-Treatment tagging and per-framework commit. Reads only its dispatched framework's definition and question index; carries no category-conditional branching. Takes `{subject-id} {framework-id}` as positional args. Use when the orchestrator dispatches a framework choice or invoke directly with a subject and framework id. Trigger phrases: "run framework session", "run brand framework", "brand framework", "framework session", "deepen framework", "re-enter framework", "continue framework".

`## Evolution`

- `### [category-retrospective](routes/category-retrospective/SKILL.md)` — Aggregates session artefacts across one category (verbal / visual / system), produces a category synthesis surfacing cross-framework tensions, weight-promotion candidates, and emerging questions. Updates question corpus weights under human approval. Use after completing at least two sessions in the same category. Trigger phrases: "run category retrospective", "retrospective for verbal", "retrospective for visual", "retrospective for system", "review category sessions", "synthesise category sessions", "aggregate sessions in {category}", "mutate corpus for {category}".

- `### [review-questions](routes/review-questions/SKILL.md)` — Deliberate corpus work outside the session rhythm: add / update / retire / merge questions, adjust coverage maps, review question weights. Use when the corpus needs tending between sessions. Trigger phrases: "review questions", "update question corpus", "add a question", "add new question", "update a question", "retire a question", "merge questions", "adjust coverage map", "deliberate corpus work".

`## Synthesis`

- `### [synthesise-system](routes/synthesise-system/SKILL.md)` — Transforms session artefacts and syntheses into the multi-file bundle (`index.html` + `index.md` + `tokens.json` + `voice.yaml` + `rules.json` + `prompts/` + `llms.txt` + optional `theme.json`). Does not author original content; reads existing artefacts and emits derived bundle files. Use after enough workshop sessions have landed to produce a meaningful bundle. Trigger phrases: "synthesise system", "synthesise brand system", "produce brand bundle", "generate design system", "run system synthesis", "emit tokens and voice".

`## Ad-hoc`

- `### [check](routes/check/SKILL.md)` — Ad-hoc idea-vs-brand test. Reads relevant framework artefacts on demand; runs a short evaluation conversation; optionally writes a note artefact at user discretion. Commits when an artefact is produced. Use when you want to sanity-check an idea against the brand without opening a full workshop. Trigger phrases: "check idea against brand", "is this on-brand", "brand check", "check {idea}", "does this fit the brand", "run a brand check".

- `### [foundation-impact](routes/foundation-impact/SKILL.md)` — On-demand discovery-foundation-change analysis. Reads current `foundation.md`, compares against each brand artefact's provenance citations, surfaces per-artefact suggested action (accept-as-is / light edit / full workshop rerun). Commits the analysis report when produced. Use when the discovery foundation has changed and you want to see which brand artefacts are affected. Trigger phrases: "foundation impact", "check foundation impact", "what brand work is affected by the foundation change", "rerun foundation impact analysis".

The order within each H2 is the order shown above. Entry descriptions are one paragraph each (one to three sentences); avoid bulleted internal lists per the prose-over-lists convention. The trigger-phrase clause appears at the end of each entry as a single comma-separated list, matching discovery's `routes.md` format.

### Deliverable 3 — `.frameworks/brand/docs/README.md`

H1 title `# Brand Framework`.

First paragraph (two or three sentences) naming what the framework does: a sibling-to-discovery framework that runs brand-creation work end-to-end across three categories (verbal, visual, system) and 24 sub-frameworks, producing artefacts a designer, copywriter, and AI agent can consume.

Second paragraph naming the route index pointer (`routes.md` in this directory) and where project-local state lives (`.context/brand/` — populated by the `init` route on first adoption).

Third paragraph naming the framework-context split convention: portable infrastructure under `.frameworks/brand/`, project-specific state under `.context/brand/`, the tree copies cleanly to another project without modification (mirror discovery's framing).

Roughly ten lines total. The README is a thin landing page, not a tutorial.

### Deliverable 4 — `.frameworks/brand/references/communication-style.md`

A **byte-identical copy** of `.frameworks/discovery/references/communication-style.md`. Read the source file, then write the destination file with the exact same content. Do not paraphrase, do not edit, do not adjust the section ordering. The byte-equality is the discipline.

## Step 4 — Apply the Prescribed Lessons

The task's `lessons` array prescribes two lessons:

- **`conversational-vs-autonomous`** (weight 4, platform)
- **`deterministic-dispatch-vs-dynamic-execution`** (weight 3, platform)

Apply each by embedding the discipline into the deliverable structure (do not quote lesson text):

### `conversational-vs-autonomous`

The dispatch SKILL itself is mechanical — a deterministic dispatcher with no dialogue surface — so the lesson's *application* in this task is **routes.md naming the conversational versus mechanical character of each route correctly**. The orchestrator (`brand`), the per-framework runner (`brand-framework`), the retrospective (`category-retrospective`), the corpus-review (`review-questions`), and the ad-hoc routes (`check`, `foundation-impact`) are conversational — their entries should describe them as facilitative, dialogue-bearing skills run in the main conversation thread. The `init` route is mechanical (file scaffolding), and `synthesise-system` is mechanical (transform from artefacts to bundle); their entries should describe them as deterministic file-producing routes. Do not paint every route as conversational; do not paint mechanical routes as if they were dialogue-bearing. The lesson's purpose is to make the conversational-vs-autonomous distinction visible to a reader of the catalogue, not to assert it everywhere.

### `deterministic-dispatch-vs-dynamic-execution`

The dispatch SKILL is the deterministic surface; the route files carry the dynamic execution. Apply the lesson by keeping the dispatch SKILL **mechanical**: the five-step dispatch flow has no inference, no clarifying questions, no AI-judgement layer between `/brand <route>` and reading the route file. The three-bullet boundary block ("Do not preload additional context. Do not summarise the route file. Do not insert clarifying questions between dispatch and route execution.") is the lesson's structural realisation — it pins the deterministic-dispatch boundary in the SKILL's own prose. The `routes.md` catalogue is the inert reference the dispatch reads on empty-arg or unknown-route — it does not embed dynamic execution.

In your handoff's "Lessons applied" section (the `lessons_applied:` field in the generator-result handoff schema at `.context/praxis/templates/handoff/generator-result.md`), enumerate each lesson by id (quoted verbatim from the array — `conversational-vs-autonomous`, `deterministic-dispatch-vs-dynamic-execution`) and cite the specific section(s) of the deliverables where the discipline is embedded. Per the enumeration discipline in the handoff template, do NOT open the section with "No lessons were prescribed" — the `lessons` array is non-empty, so the section must enumerate both ids explicitly.

## Step 5 — Style and Self-Containment

- Honour the prose-over-lists convention from the discovery `communication-style.md` file (which is the same one you are copying). Use complete sentences and paragraphs in `routes.md`, `README.md`, and the SKILL's body. Reserve bullets / numbered lists for genuinely enumerable surfaces — the SKILL's three sections each have numbered steps (`Dispatch` 1–5, `Empty Arg` 1–3, `Unknown Route` 1–4), and `routes.md` H3 entries are H3 entries (not bulleted lists).
- Each deliverable must be self-contained at runtime: the SKILL's references to `.frameworks/brand/routes.md` must instruct the runtime to read the file at dispatch time (matching discovery's pattern), not assume its contents. The README's reference to `routes.md` is a pointer for a human reader.
- After writing, re-read each file and confirm it makes sense on its own.

## Step 6 — Verify Before Handing Off

Before writing your handoff, run the following structural greps and `ls` checks against your deliverables and confirm the expected counts.

1. Confirm directory tree exists:
   ```
   ls .frameworks/brand/ .frameworks/brand/routes/ .frameworks/brand/docs/ .frameworks/brand/references/ .frameworks/brand/templates/ .frameworks/brand/templates/categories/ .frameworks/brand/templates/frameworks/ .frameworks/brand/templates/questions/ .claude/skills/brand/
   ```
2. Dispatch SKILL frontmatter and H2 spine:
   ```
   rg -n '^name:|^description:' .claude/skills/brand/SKILL.md
   rg -n '^## ' .claude/skills/brand/SKILL.md
   ```
   Expect exactly three H2 hits: `## Dispatch`, `## Empty Arg`, `## Unknown Route`.
3. Dispatch SKILL boundary block:
   ```
   rg -F 'Do not preload additional context.' .claude/skills/brand/SKILL.md
   rg -F 'Do not summarise the route file.' .claude/skills/brand/SKILL.md
   rg -F 'Do not insert clarifying questions between dispatch and route execution.' .claude/skills/brand/SKILL.md
   ```
   Each must return exactly one hit.
4. `routes.md` H2 lifecycle groupings:
   ```
   rg -n '^## ' .frameworks/brand/routes.md
   ```
   Expect exactly six H2 hits: `## Status`, `## Bootstrap`, `## Workshop`, `## Evolution`, `## Synthesis`, `## Ad-hoc`.
5. `routes.md` H3 route entries:
   ```
   rg -n '^### ' .frameworks/brand/routes.md
   ```
   Expect exactly eight H3 hits, one per route. Confirm the slug in each entry's bracketed link matches the spec's route name set: `init`, `brand`, `brand-framework`, `category-retrospective`, `review-questions`, `synthesise-system`, `check`, `foundation-impact`.
6. `routes.md` trigger-phrase clauses:
   ```
   rg -n 'Trigger phrases:' .frameworks/brand/routes.md
   ```
   Expect exactly eight hits (one per H3 entry).
7. README structural shape:
   ```
   rg -n '^# |^## ' .frameworks/brand/docs/README.md
   wc -l .frameworks/brand/docs/README.md
   ```
   Expect one H1 (`# Brand Framework`), zero H2s, roughly ten lines.
8. `communication-style.md` byte-identity:
   ```
   diff .frameworks/discovery/references/communication-style.md .frameworks/brand/references/communication-style.md
   ```
   Expect empty output (byte-identical files).
9. Predecessor-artefact existence (no predecessors at Phase 1, but confirm the discovery references your prose cites exist):
   ```
   ls .claude/skills/discovery/SKILL.md .claude/skills/praxis/SKILL.md .frameworks/discovery/routes.md .frameworks/discovery/docs/README.md .frameworks/discovery/references/communication-style.md
   ```

If any verification fails, fix the cause before publishing the handoff.

## Step 7 — Write Generator-Result Handoff

Write your handoff to `handoffs/generator-result-{N}.md` (the orchestrator supplies `{N}`) following the schema at `.context/praxis/templates/handoff/generator-result.md`. Required content:

1. **What was implemented** — the four deliverable files, the directory scaffolding created, the structural shape of each file.
2. **Files changed** — five entries: the four deliverable files (all new) plus the directory creations.
3. **Deviations** — any deviation from this prompt's structure, with rationale.
4. **Lessons applied** — enumerate each prescribed lesson by id verbatim (`conversational-vs-autonomous`, `deterministic-dispatch-vs-dynamic-execution`) and cite the specific deliverable sections where the discipline is embedded.
5. **Acceptance Reasoning** (enumerable) — for each Acceptance Criterion the spec names that Phase 1 advances (AC2 — slash-command dispatch surface lists all eight routes), enumerate the verification: every spec-named route appears as an H3 entry in `routes.md` with the correct slug, the dispatch SKILL frontmatter resolves correctly, the directory tree is in place. Pre-publish: run `rg -c` against each numeric claim in this section (eight H3 hits, three H2 hits in the SKILL, six H2 hits in `routes.md`, eight `Trigger phrases:` hits) and confirm the file's actual count matches your prose.

After completing the implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction — failed Edit/Read/Bash calls, retries, paths that were hard to locate. Do not describe what you implemented.

## Boundaries

You do not run tests or validation checks beyond the per-deliverable greps named in Step 6. A separate evaluator handles structural assessment.

You do not run git commands for staging or committing. The orchestrator handles commits after all agents complete. You may run `git diff`, `git status`, or `git log` to understand state.

You do not modify any file other than the four named deliverables. Phases 2–6 of this spec touch the category templates, the framework definition files, the question corpora, the orchestrator, the per-framework runner, the retrospective, the synthesis route, and the ad-hoc routes — none of those are in scope for this task.

You do not spawn sub-agents. This is a leaf-level generator dispatch.

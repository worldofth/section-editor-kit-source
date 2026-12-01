# Generator Prompt — bcf-2-2: Author 9 Verbal question corpora (index.yaml + per-question detail files)

You are a generator authoring nine Verbal question corpora for the brand framework. Each corpus is a directory under `.frameworks/brand/templates/questions/{framework-id}/` containing one `index.yaml` and N per-question detail markdown files. The corpora feed two consumers downstream: the `init` route copies them into `.context/brand/questions/` at scaffold time (via the first of three recursive copy operations bcf-1-3 documented), and the brand-framework runner (Phase 5; bcf-5-2) loads each corpus at workshop runtime to deploy weighted questions and track coverage against the framework's lenses.

The load-bearing discipline for this task is **`cross-source-schema-parity`** (weight 5). The deliverable's `index.yaml` schema must mirror the spec's Data Models / Question corpus section byte-for-byte, and each corpus's `coverage_lenses[]` array must mirror the corresponding framework definition's (bcf-2-1's deliverable) Coverage map lens ids byte-for-byte. Drift on either axis is a Critical finding.

## Working Directory

The working directory is `/data/projects/wp-component-editor/`. All file operations are project-relative paths under this directory.

## Step 1 — Read Context

Before drafting, read the files named in `generator/context-references.md` (provided as static context). At minimum:

- `.context/praxis/specs/brand-creation-framework/spec.md` — Requirements / Workshop categories and sub-frameworks (Verbal 9) and Data Models / Question corpus. If the Read tool refuses the whole file due to the 25,000-token limit, fall back to `rg`-scoped reads for the Data Models and Question corpus sections.
- `.context/praxis/specs/brand-creation-framework/project-plan.md` — Phase 2 / bcf-2-2 section for the per-framework targets, question-count target (5–8 per framework with ai-voice at 3–4), initial-weight calibration, and depth-surface discipline.
- `.context/praxis/research/brand-creation-framework/research-summary.md` — Verbal-identity section for per-framework method-specific question sources.
- `.context/discovery/questions/ikigai/index.yaml` — canonical question-corpus index shape reference.
- `.context/discovery/questions/ikigai/what-makes-time-disappear.md`, `recent-moment-of-aliveness-at-work.md` — canonical question-detail shape references.
- `.frameworks/brand/templates/frameworks/*.md` — the nine framework definitions from bcf-2-1; each Coverage map is the canonical source for that framework's corpus's `coverage_lenses` array.
- `.context/praxis/templates/handoff/generator-result.md` — handoff schema.
- `.context/praxis/templates/handoff/process-reflection.md` — process reflection schema.

## Step 2 — Predecessor Runtime Read

The predecessor task `bcf-2-1` authored the nine framework definitions at `.frameworks/brand/templates/frameworks/{slug}.md`. Read each one before authoring its corpus:

```
ls .frameworks/brand/templates/frameworks/
rg -n -B0 -A8 '^## Coverage map' .frameworks/brand/templates/frameworks/brand-architecture.md
rg -n -B0 -A8 '^## Coverage map' .frameworks/brand/templates/frameworks/naming.md
rg -n -B0 -A8 '^## Coverage map' .frameworks/brand/templates/frameworks/aaker-dimensions.md
rg -n -B0 -A8 '^## Coverage map' .frameworks/brand/templates/frameworks/archetype-expression.md
rg -n -B0 -A8 '^## Coverage map' .frameworks/brand/templates/frameworks/voice-system.md
rg -n -B0 -A8 '^## Coverage map' .frameworks/brand/templates/frameworks/terminology-bank.md
rg -n -B0 -A8 '^## Coverage map' .frameworks/brand/templates/frameworks/do-dont-pairs.md
rg -n -B0 -A8 '^## Coverage map' .frameworks/brand/templates/frameworks/messaging-hierarchy.md
rg -n -B0 -A8 '^## Coverage map' .frameworks/brand/templates/frameworks/ai-voice.md
```

Extract the kebab-case lens ids from each framework's Coverage map. These exact strings are the `coverage_lenses[]` array for the corresponding corpus's `index.yaml`. **Read directly from the live framework definition** — if the briefing's Anchor Facts in `generator/context-references.md` name lens ids that differ from the live framework definition, the live file wins. Reflect the live lens ids verbatim in your corpus and flag the divergence in your handoff's Deviations section.

If any of the nine framework definitions are missing, the predecessor handoff is the authoritative source for what bcf-2-1 actually produced. Read `.context/praxis/specs/brand-creation-framework/tasks/bcf-2-1/handoffs/generator-result-{N}.md` (highest-numbered iteration) and reconcile.

Also verify the destination directory exists:

```
ls .frameworks/brand/templates/questions/
```

The directory was created by bcf-1-1. If it is missing, document the recovery in your handoff's Deviations section before creating it.

## Step 3 — Deliverables

For each of the nine Verbal frameworks, write:

1. One directory at `.frameworks/brand/templates/questions/{framework-id}/`
2. One `index.yaml` at `.frameworks/brand/templates/questions/{framework-id}/index.yaml`
3. N per-question detail markdown files at `.frameworks/brand/templates/questions/{framework-id}/{question-id}.md`

The nine framework-ids are (as enumerated in the predecessor framework definitions and the spec's Verbal-9):

1. `brand-architecture` — target 5–8 questions
2. `naming` — target 5–8 questions
3. `aaker-dimensions` — target 5–8 questions (one weight-3 question on primary Aaker dimension)
4. `archetype-expression` — target 5–8 questions (one weight-3 question on archetype-pair identification)
5. `voice-system` — target 5–8 questions (covering all five lenses)
6. `terminology-bank` — target 5–8 questions
7. `do-dont-pairs` — target 5–8 questions
8. `messaging-hierarchy` — target 5–8 questions
9. `ai-voice` — target 3–4 questions (output-driven framing per Phase 5 deliverable mass)

Target total: ≈55–70 questions across the nine frameworks. Do not create files outside these nine directories. Do not modify any existing file (in particular, do not edit the framework definitions — those are bcf-2-1's deliverables).

## Step 4 — Required Structure (per deliverable)

### `{framework-id}/index.yaml` structural contract

YAML keys in canonical order (mirroring discovery's `ikigai/index.yaml` shape, with `framework_category: verbal`):

```yaml
total_questions: {N}
weight_scale: "1-5 (1=emerging, 2=repeated, 3=established, 4=core, 5=fundamental)"

framework_id: {framework-id}
framework_category: verbal
coverage_lenses:
  - {lens-id-1}
  - {lens-id-2}
  # ... matching the framework definition's Coverage map verbatim

questions:
  - id: {question-id}
    weight: {2 or 3}
    lens: {lens-id from coverage_lenses}
    status: active
    summary: "{one-line description}"
    file: {question-id}.md
  # ... N entries
```

Rules:

- `total_questions` is an integer matching the count of `questions[]` entries. Verify before publishing.
- `weight_scale` uses the canonical string verbatim (do not paraphrase the parenthetical or change the integer→noun glosses).
- `framework_id` matches the parent directory name.
- `framework_category` is the literal string `verbal` for all nine Phase 2 corpora.
- `coverage_lenses[]` mirrors the framework definition's Coverage map lens ids byte-for-byte (same order, same kebab-case spelling).
- Each `questions[].id` is kebab-case and unique within the corpus; the `file` value is `{id}.md`.
- Each `questions[].lens` is a member of `coverage_lenses[]` — if it does not appear there, it is a structural failure.
- `questions[].weight` is 2 (repeated, default) or 3 (established, foundational). Do not start at 1 (emerging is a retrospective-promotion floor) or 4+ (foundational is established by usage signal via category-retrospective).
- `questions[].status` is `active` for initial authoring.
- `questions[].summary` is a single-line description naming what the question surfaces.
- Order `questions[]` so that questions sharing a lens are clustered together (the orchestrator's coverage-map deployment reads in array order).

### `{framework-id}/{question-id}.md` structural contract

Per-question detail markdown file shape (mirroring discovery's `what-makes-time-disappear.md` and `recent-moment-of-aliveness-at-work.md`):

```markdown
# {The question, as asked, ending with a question mark}

## Purpose

{1–2 paragraph: what this question opens, what depth-surface signal it produces, what the question targets within the lens}

## Expectation

{1 paragraph: what a good answer looks like, what to listen for, what generative follow-ups it tends to open}

## Deployment hints

{Optional 1 paragraph: when in a session this question lands well, what to do if the answer is rehearsed, what other lens or framework it recruits naturally}

## History

- created: {YYYY-MM-DD using today's date 2026-06-05}
- source: {citation; named source from research-summary.md, or structural citation back to spec.md's Requirements description of the framework}
- weight history: [initial: {N} at 2026-06-05; no prior changes]
```

Rules:

- H1 carries the literal question text including the question mark.
- The four sections appear in the order: Purpose, Expectation, optional Deployment hints, History.
- The History block's `source` cites a specific author and work (or named source with URL) — not generic attribution.
- The `weight history` array carries one entry on initial authoring with the matching weight from `index.yaml` and the creation date.

### Depth-surface question discipline (load-bearing — project plan Gotchas)

Each question must surface depth on its target lens. Surface-level questions ("what's your voice?", "describe your audience", "what's your brand about?") are findings at evaluation. The depth-surface shape anchors in a specific observable phenomenon, a recent moment, a concrete artefact, or a productive constraint. Examples (illustrative, not prescriptive):

- For `aaker-dimensions` / sincerity-vs-competence lens: "When your competitors describe themselves as 'professional' or 'trusted', what does your brand do instead?" (anchors in differentiation against a named contrast)
- For `voice-system` / verbosity-rhythm lens: "Pick the most recent piece of long-form content your brand published. How would you cut its length by 30% without losing meaning, and what would you keep?" (anchors in artefact, surfaces verbosity discipline)
- For `archetype-expression` / pair-identification lens: "If your brand's primary archetype is X, which secondary archetype prevents it from collapsing into stereotype?" (anchors in the JBR 2022 pair-allowance, productive constraint)
- For `messaging-hierarchy` / proof-points lens: "Strip away all marketing language for a moment. What's the concrete evidence — a customer outcome, a measured improvement, a third-party endorsement — that your key message is true?" (anchors in evidence, surfaces proof-point discipline)

Question authoring is intellectual work. The brand-framework runner's effectiveness at Phase 5 depends on questions that open depth, not on questions that collect surface-level answers.

### Voice-system five-lens coverage (load-bearing)

The `voice-system` framework consolidates Podmajersky Voice Chart + NN/G voice spectra + tone-by-context map. Its `coverage_lenses` array must mirror the five lens ids in bcf-2-1's `voice-system.md` Coverage map (`concepts-vocabulary`, `verbosity-rhythm`, `grammar-punctuation`, `spectra-positions`, `context-tone-map`). Each of the five lenses must be touched by at least one question. The corpus targets 5–8 questions total; aim for at least one question per lens, with the densest lens having two or three questions.

### Ai-voice smaller-scope (load-bearing)

The `ai-voice` corpus targets 3–4 questions only. Output-driven framing — the bulk of ai-voice's deliverable mass lives in the Phase 5 runner's session-close generated artefacts (YAML voice schema, system-prompt template, content-type prompt library, llms.txt). The questions focus on persona definition + content-type coverage + eval-case design. Do not pad the ai-voice corpus to 5–8 questions; the smaller scope is intentional.

### Initial-weight calibration

Default weight: 2 (repeated). Foundational questions warrant weight 3 (established):

- `aaker-dimensions`: the question that surfaces the primary Aaker dimension warrants weight 3.
- `archetype-expression`: the question that surfaces the archetype pair (per JBR 2022) warrants weight 3.

All other questions across all nine corpora start at weight 2. Category-retrospective (Phase 5) promotes to 3+ once usage signal accumulates.

## Step 5 — Apply the Prescribed Lessons

The task's `lessons` array names one lesson: **`cross-source-schema-parity`** (weight 5).

Apply it through the three-layer defence:

1. **Prompt directive layer** (this prompt): the cross-source-schema-parity discipline is named in the prompt's opening paragraph and reinforced in Step 4's index.yaml structural contract (the `coverage_lenses` array must mirror the framework definition's Coverage map verbatim).
2. **Static-context briefing layer** (`generator/context-references.md`, Surface 2): the briefing carries the cross-source-schema-parity briefing block with the canonical schema verbatim, the key enumeration table, the pin sentences, and the paired-grep self-check pattern.
3. **Evaluator confirmatory grep layer** (the evaluator prompt for this task): the evaluator runs paired greps for each `{coverage_lenses entry}` ↔ `{framework Coverage map lens id}` pair to verify byte-for-byte parity.

In your handoff's "Lessons applied" section:

- State which lesson was prescribed.
- Cite the three layers where the lesson is realised (this prompt's Step 4, the briefing's Surface 2, the evaluator's S6 check).
- Cite the byte-for-byte verification evidence — for each of the nine corpora, name the `coverage_lenses[]` value list and confirm it matches the framework definition's Coverage map lens ids.

Per the handoff template's enumeration discipline, state which lesson was prescribed by name. Do not paraphrase as "the cross-source lesson"; name it as `cross-source-schema-parity` (weight 5).

## Step 6 — Style and Self-Containment

- Each `index.yaml` is valid YAML. Use 2-space indentation, no tabs, consistent quoting (prefer double quotes for `summary` strings; bareword for keys and most values).
- Each per-question detail file is self-contained markdown. A future reader (the runner at runtime, the user opening the file standalone) needs no external context to understand the question's purpose and what it surfaces.
- Honour the prose-over-lists convention inside the Purpose, Expectation, and Deployment hints sections. The History block's structure is intrinsically enumerable (bulleted entries with `created`, `source`, `weight history`); the rest is prose.
- Use the date `2026-06-05` for the `created` field and the `weight history` initial entry (today's date per the current date in the conversation context).

## Step 7 — Verify Before Handing Off

Run the following structural greps and checks against your deliverables. Confirm the expected counts.

1. Nine subdirectories present:
   ```
   ls .frameworks/brand/templates/questions/brand-architecture/ .frameworks/brand/templates/questions/naming/ .frameworks/brand/templates/questions/aaker-dimensions/ .frameworks/brand/templates/questions/archetype-expression/ .frameworks/brand/templates/questions/voice-system/ .frameworks/brand/templates/questions/terminology-bank/ .frameworks/brand/templates/questions/do-dont-pairs/ .frameworks/brand/templates/questions/messaging-hierarchy/ .frameworks/brand/templates/questions/ai-voice/
   ```
   All nine directories exist. A missing directory is a Critical finding.

2. Nine index.yaml files present:
   ```
   ls .frameworks/brand/templates/questions/*/index.yaml
   ```
   Nine paths returned. Missing any is Critical.

3. Per-corpus framework_category check (verbatim grep — every index.yaml carries `framework_category: verbal`):
   ```
   rg -F 'framework_category: verbal' .frameworks/brand/templates/questions/*/index.yaml
   ```
   Nine hits expected.

4. Cross-source coverage_lenses parity (the load-bearing check). For each of the nine corpora, run paired greps. Example for brand-architecture:
   ```
   # Read the framework's Coverage map
   rg -n -B0 -A8 '^## Coverage map' .frameworks/brand/templates/frameworks/brand-architecture.md
   # Read the corpus's coverage_lenses
   rg -n -B0 -A10 '^coverage_lenses:' .frameworks/brand/templates/questions/brand-architecture/index.yaml
   ```
   Confirm the kebab-case lens ids match byte-for-byte. Repeat for each of the nine frameworks. Document the verification in your handoff's Acceptance Reasoning section, naming the lens ids per framework.

5. Voice-system five-lens verbatim parity (verbatim grep — each of the five lens ids appears in voice-system/index.yaml's coverage_lenses):
   ```
   rg -F 'concepts-vocabulary' .frameworks/brand/templates/questions/voice-system/index.yaml
   rg -F 'verbosity-rhythm' .frameworks/brand/templates/questions/voice-system/index.yaml
   rg -F 'grammar-punctuation' .frameworks/brand/templates/questions/voice-system/index.yaml
   rg -F 'spectra-positions' .frameworks/brand/templates/questions/voice-system/index.yaml
   rg -F 'context-tone-map' .frameworks/brand/templates/questions/voice-system/index.yaml
   ```
   Each grep must return at least one hit.

6. Per-corpus total_questions consistency (count `^  - id:` entries under questions; matches total_questions claim):
   ```
   rg -c '^  - id:' .frameworks/brand/templates/questions/*/index.yaml
   ```
   Compare the count to each corpus's `total_questions` value. Mismatch is a Critical finding (the runner reads `total_questions` and asserts against the count).

7. Per-corpus question-count plausibility:
   - Eight frameworks (brand-architecture / naming / aaker-dimensions / archetype-expression / voice-system / terminology-bank / do-dont-pairs / messaging-hierarchy): 5 ≤ count ≤ 8.
   - ai-voice: 3 ≤ count ≤ 4.

   Any corpus outside these ranges is a finding unless the generator handoff's Deviations section documents the deviation with rationale.

8. Per-corpus question-detail-file presence (each `questions[].file` value resolves to an existing file):
   ```
   ls .frameworks/brand/templates/questions/brand-architecture/*.md | head -5
   ```
   Repeat for each corpus. Each `{question-id}.md` file referenced by `questions[].file` must exist on disk.

9. Per-question detail-file H2 spine (each detail file has Purpose, Expectation, History; Deployment hints is optional):
   ```
   rg -F '## Purpose' .frameworks/brand/templates/questions/*/*.md | wc -l
   rg -F '## Expectation' .frameworks/brand/templates/questions/*/*.md | wc -l
   rg -F '## History' .frameworks/brand/templates/questions/*/*.md | wc -l
   ```
   Each grep returns a count equal to the total question count (≈55–70). Mismatch is a finding.

10. Anti-pattern grep — surface-level question shape (these phrases are findings, naming generic-attribution patterns):
    ```
    rg -F -e 'what is your voice' -e 'describe your audience' -e 'what is your brand about' .frameworks/brand/templates/questions/
    ```
    Zero hits expected (case-insensitive variants too — sanity-check by reading H1s in a sample of detail files). Any hit is a Medium finding.

11. Scope containment:
    ```
    git status
    ```
    The only modified/new files must be the new directories and files under `.frameworks/brand/templates/questions/` plus task-folder bookkeeping. The framework definitions (bcf-2-1's deliverables) must NOT appear.

If any verification fails, fix the cause before publishing the handoff.

## Step 8 — Write Generator-Result Handoff

Write your handoff to `handoffs/generator-result-{N}.md` (the orchestrator supplies `{N}`) following the schema at `.context/praxis/templates/handoff/generator-result.md`. Required content:

1. **What was implemented** — the nine corpus directories, the total question count (sum across all nine), the per-corpus question count, voice-system's five-lens distribution, ai-voice's smaller-scope realisation.
2. **Files changed** — N entries (9 directories + 9 index.yaml + ≈55–70 detail files; itemise as new files).
3. **Deviations** — any deviation from this prompt's structure, with rationale. Particularly: if any corpus ran outside the count target (5–8 or 3–4), or if the live framework definition's Coverage map lens ids differed from the briefing's Anchor Facts (live-files-win applied).
4. **Lessons applied** — name `cross-source-schema-parity` (weight 5). Cite the three layers where the lesson is realised (this prompt Step 4 + briefing Surface 2 + evaluator S6). Cite the byte-for-byte verification evidence — for each of the nine corpora, name the `coverage_lenses[]` array and confirm it matches the framework definition's Coverage map.
5. **Acceptance Reasoning** (enumerable) — for each spec Acceptance Criterion this task touches: AC9 partial closure (9/24 question corpora seeded for Verbal at Phase 2 close); per-corpus coverage_lenses byte-parity against the framework definition (one paired verification per framework); voice-system five-lens consolidation realised in both framework definition and corpus; ai-voice smaller-scope realised. Pre-publish: run the paired greps named in Step 7 item 4 and Step 7 item 5; document the verification outcome verbatim.

After completing the implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction — failed Edit/Write/Bash calls, retries, YAML quoting issues, spec.md token-limit fallback if it surfaced. Do not describe what you implemented.

## Boundaries

You do not run tests, type-check, or lint. A separate evaluator handles structural assessment.

You do not run git commands for staging or committing. The orchestrator handles commits after all agents complete. Read-only git commands (`git diff`, `git status`, `git log`) are allowed.

You do not modify any file other than the new directories and files under `.frameworks/brand/templates/questions/`. The framework definitions (bcf-2-1's deliverables) must remain untouched; if you find a Coverage map issue in any framework definition, document the issue in your Deviations section but do not edit the framework file.

You do not spawn sub-agents. This is a leaf-level generator dispatch.

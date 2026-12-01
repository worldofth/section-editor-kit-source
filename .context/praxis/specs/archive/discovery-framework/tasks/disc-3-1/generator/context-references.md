# Context References for disc-3-1

Read these files before authoring. They are the pattern sources you will mirror, the authoritative surface definitions you will encode into the init SKILL.md, and the handoff templates required on every generator run.

## Runtime Reads — Pattern Sources

- `.frameworks/praxis/routes/init/SKILL.md` — the structural template for discovery's init. Its 5-step shape (pre-flight idempotence check, create directories, write scaffold files with canonical content inline via the "File N of M" convention, verify in three sub-steps, success report) is the exact shape you will mirror. Read it end-to-end. Copy the shape; the content is different because discovery scaffolds a different tree.

- `.frameworks/praxis/routes.md` — reference for how praxis routes describe themselves. You are not editing this file; you are reading it to confirm the trigger-phrase and description conventions used across praxis.

- `.context/praxis/specs/discovery-framework/spec.md` — read the Data Models section and the Architecture Overview section. They define the `.context/discovery/` directory structure, the framework registry shape, the session artefact shape, the category synthesis shape, the brand foundation shape, and the question ledger schema. These are the files your init SKILL.md must scaffold.

- `.context/praxis/specs/discovery-framework/project-plan.md` — read the Phase 3 section. It names the exact scaffold files to inline in the SKILL.md and the two template-copy directory trees that pull Phase 2's seed content.

## Runtime Reads — Current State

The Phase 2 tasks produced 13 framework directories under `.frameworks/discovery/templates/questions/` and 13 framework-definition markdown files under `.frameworks/discovery/templates/frameworks/`. Before authoring the init SKILL.md's Step 3 template-copy instructions, `ls` both directories to confirm the files exist and independently count the 13 framework IDs. Do not trust this file's description; verify against the disk state.

Also runtime-read the latest `generator-result-*.md` handoff from `disc-2-review` at `.context/praxis/specs/discovery-framework/tasks/disc-2-review/handoffs/review-fix-result-*.md` (highest-numbered iteration) and the `human-decision-result-*.md` handoff, so you have direct confirmation of the framework-count resolution (Option A — keep 13 distinct, `three-word-brief` and `three-word-brief-voice` remain separate).

## Runtime Reads — Handoff Templates

These are required on every generator run. Open them before writing your generator-result:

- `.context/praxis/templates/handoff/generator-result.md` — the schema for your `handoffs/generator-result-N.md` output
- `.context/praxis/templates/handoff/process-reflection.md` — the schema for your `handoffs/process-reflection-generator.md` output

## The 13 Frameworks (Authoritative List)

Your init SKILL.md must hardcode a framework registry listing exactly 13 frameworks, distributed across four fixed categories. The list below is authoritative; do not re-derive from Phase 2 output via search. The category keys (`identity`, `positioning`, `audience`, `messaging`) are the closed set defined in the spec.

| Framework ID | Category |
|---|---|
| `ikigai` | identity |
| `dharma` | identity |
| `golden-circle` | identity |
| `archetypes` | identity |
| `dunford-positioning` | positioning |
| `three-word-brief` | positioning |
| `jobs-to-be-done` | positioning |
| `ideal-client` | audience |
| `empathy-map` | audience |
| `cx-journey` | audience |
| `storybrand` | messaging |
| `value-proposition` | messaging |
| `three-word-brief-voice` | messaging |

Totals: 4 identity + 3 positioning + 3 audience + 3 messaging = 13 frameworks.

The 12-vs-13 framework-count question was resolved in disc-2-review. The human chose **Option A — keep 13**. `three-word-brief` (Category 2: positioning, the filter words a brand *is*) and `three-word-brief-voice` (Category 4: messaging, the voice adjectives a brand *sounds like*) are deliberately distinct because the split surfaces inconsistencies a merged framework would smooth over. Both framework-definition files record the deliberate-contrast rationale; do not merge them or drop one.

## Scaffold Files — Inline vs Template-Copy

Step 3 of the init SKILL.md writes scaffold content in two ways:

**Inline files (8 files with content embedded in the SKILL.md)** — these are the canonical schema stubs and placeholder templates the init route writes directly from code blocks in the SKILL.md. Mirror praxis's "File N of M" convention exactly. The 8 files are:

1. `.context/discovery/frameworks/index.yaml` — framework registry with `total_frameworks: 13`, the four-category closed set, and an entry per framework (id, category, status: active, file pointer)
2. `.context/discovery/templates/session.md` — session artefact template (prose body plus YAML appendix shape, no YAML frontmatter)
3. `.context/discovery/templates/category-synthesis.md` — category synthesis template (prose holding tensions)
4. `.context/discovery/templates/brand-foundation.md` — distilled foundation template (brand purpose, positioning statement, audience, core message, narrative, three words, next steps, provenance)
5. `.context/discovery/templates/question-ledger.yaml` — question ledger schema (states: open, answered, abandoned, superseded)
6. `.context/discovery/templates/questions-index.yaml` — per-framework question index schema (`total_questions`, `weight_scale`, `questions` array with id/weight/lens/status/summary/file)
7. `.context/discovery/templates/question-detail.md` — per-question detail file schema (text, purpose, expectation, deployment hints, history)
8. `.context/discovery/templates/framework-detail.md` — per-framework definition schema (purpose, coverage map as list of lenses, facilitator notes)

Plus the config placeholder:

9. `.context/discovery/config/preferences.yaml` — project-local facilitator preferences stub (empty with commented field descriptions)

**Template-copy steps (2 directory-tree copies)** — these copy Phase 2's seed content from the framework-layer templates into the context-layer:

- `.frameworks/discovery/templates/questions/` → `.context/discovery/questions/` (13 framework subdirectories, each with an `index.yaml` and N question detail files)
- `.frameworks/discovery/templates/frameworks/` → `.context/discovery/frameworks/` (13 framework-definition markdown files)

Note the interaction with inline file 1: `.context/discovery/frameworks/index.yaml` is the registry written inline; the copied framework-definition markdown files (from `.frameworks/discovery/templates/frameworks/`) land alongside that index.yaml and are what the registry's `file:` pointers reference.

The SKILL.md must describe the copy step precisely enough that an executing agent performs it correctly — source tree, destination tree, "copy recursively including all subdirectory contents". Do not hand-wave.

## Directories to Create

The SKILL.md's Step 2 creates these 6 directories (parents before children; the copy step will populate `frameworks/` and `questions/`):

1. `.context/discovery/`
2. `.context/discovery/config/`
3. `.context/discovery/frameworks/`
4. `.context/discovery/questions/`
5. `.context/discovery/subjects/`
6. `.context/discovery/templates/`

## Step 4 Verification Sub-Steps

Follow praxis init's three-sub-step shape (4a directory check, 4b file check, 4c format validity). Adapt:

- 4a — directory check: confirm all 6 directories exist
- 4b — file check: confirm the 9 inline files exist and are non-empty where the table indicates; confirm the template-copy landed (non-zero file count under each of the 13 `.context/discovery/questions/{framework-id}/` subdirectories and one markdown per framework under `.context/discovery/frameworks/`)
- 4c — format validity: parse all YAML files and confirm each is valid; re-read each markdown file to confirm non-emptiness and basic structural integrity

## Portability Discipline

The init SKILL.md must be project-portable. Every piece of content it scaffolds — from the `frameworks/index.yaml` to the `config/preferences.yaml` stub — must be free of authoring-project identifiers. Concretely:

- No `wp-component-editor`, no `wordpress`, no `wp-admin`, no `npm run`, no `make up`, no `make down`, no `make ps`, no `docker`, no `site/web/app/...`, no references to this project's dev domain
- Config placeholders use generic phrasing (e.g., the `preferences.yaml` stub names field purposes in comments, not project-specific examples)
- The SKILL.md's own prose (including refusal message, success report, commentary paragraphs) must not leak any of the above identifiers

The evaluator's Phase Po (portability grep, layer 3 of `three-layered-portability-discipline`) runs this grep as a confirmatory gate.

## Acceptance Reasoning Enumeration

Your generator-result handoff must include an **Acceptance Reasoning** section enumerating the deliverable's contract — not summarising it. The evaluator runs a two-pass acceptance audit (`two-pass-acceptance-audit` is prescribed) that reads this section first and then independently re-reads the SKILL.md to confirm the claims hold.

Enumerate at minimum:

- Each of the 9 inline files by path — confirm its content is present as a code block in Step 3, confirm the File-N-of-M label numbering matches the actual count
- The 2 template-copy steps — confirm each source → destination mapping is named with enough precision that an executing agent can run it correctly
- The framework registry scaffold — `total_frameworks: 13`, 4 categories, 13 entries, each entry assigned to the correct category, each entry's `file:` pointer resolves to the expected `{id}.md` under `.context/discovery/frameworks/`
- Step 1 refusal message — includes the expected two recovery paths (regenerate-from-scratch and hand-write-specific-files) matching praxis's shape
- Step 4 verification sub-steps — directory check covers all 6 directories, file check covers all 9 inline files plus the two copy trees, format-validity check parses YAML and re-reads markdown
- Step 5 success report — counts match Step 2 (6 directories) and Step 3 (9 inline files plus 2 copy trees)

Boilerplate like "all files covered" or "all steps present" is exactly the failure mode the two-pass audit catches. Be enumerable, not suggestive.

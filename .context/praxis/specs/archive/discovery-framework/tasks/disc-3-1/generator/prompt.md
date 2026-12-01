# Generator Prompt: disc-3-1

You are a generator authoring a single new skill file: `.frameworks/discovery/routes/init/SKILL.md`. This is the bootstrap route for the discovery framework. When a project first adopts discovery, running this route must produce a complete-but-empty `.context/discovery/` tree — the directory structure, the schema stubs, and the seed content copied from the framework-layer templates Phase 2 populated.

The executing route's shape mirrors praxis's init exactly: a pre-flight idempotence check that refuses to overwrite an existing non-empty tree, a directory-creation step, a Step 3 that writes each scaffold file with its canonical content inlined in a code block, a three-sub-step verification pass, and a success report. Your deliverable is a single markdown file that describes this procedure with enough precision that a fresh agent reading only the SKILL.md (plus the 13 seed directories it points at) can execute init correctly.

Read `generator/context-references.md` in this task folder first. It names the canonical pattern sources, the 13-framework registry that must be hardcoded, the 9 inline files vs 2 template-copy steps, and the portability discipline that governs every piece of content.

## Pre-authoring Checks

**Runtime-read the pattern source before drafting.** Open `.frameworks/praxis/routes/init/SKILL.md` and read it end-to-end. Your SKILL.md's structure — frontmatter, Lifecycle Role paragraph, Step 1 refusal message shape, Step 2 directory list, Step 3 `File N of M` convention, Step 4 sub-steps, Step 5 success report, "What This Route Does NOT Do" section — follows that file's shape. Copy the shape; the content differs because discovery scaffolds a different tree.

**Runtime-read disc-2-review's output** at `.context/praxis/specs/discovery-framework/tasks/disc-2-review/handoffs/` (the `review-fix-result-*.md` and `human-decision-result-*.md` handoffs) to see the framework-count resolution in the human's own words before you hardcode 13 into the SKILL.md's framework registry. This is the `handoff-runtime-read` pattern — the context-references file tells you the answer, but the authoritative source is the handoff itself.

**Count the 13 framework directories on disk.** Before drafting the template-copy instructions, run `ls .frameworks/discovery/templates/questions/` and `ls .frameworks/discovery/templates/frameworks/`. Confirm 13 framework-id subdirectories and 13 framework-definition markdown files respectively. If the count differs, stop and flag — the template-copy step cannot be written against a count that disagrees with reality.

## The SKILL.md You Will Produce

Write `.frameworks/discovery/routes/init/SKILL.md`. The file must contain:

### Frontmatter

```yaml
---
name: init
description: Scaffold a fresh .context/discovery/ directory for a project adopting the discovery framework, or regenerate it during framework iteration. Triggers on "init discovery", "bootstrap discovery", "scaffold discovery context", "set up discovery in this project", "initialise discovery", "initialize discovery", or any phrasing that signals starting the discovery context tree from scratch.
---
```

The `description` field must be a single line (no internal line breaks) because `.frameworks/<framework>/routes.md` and the Claude Code discovery mechanism read it as such. Trigger phrases in the description should mirror the ones listed in `.frameworks/discovery/routes.md` under the Bootstrap section's init entry — if those diverge, your description is the one readers will see when deciding whether to invoke the route, so match the routes.md trigger phrases.

### Opening role statement

A single one-line opener ("You are bootstrapping a fresh `.context/discovery/` tree for this project.") followed by a short Lifecycle Role section explaining the two moments init serves (adoption and iteration), adapted for discovery. Keep this tight — 1-2 paragraphs, not a wall of prose.

### Step 1 — Pre-Flight Idempotence Check

Mirror praxis init's refusal shape. The check logic is: if `.context/discovery/` does not exist or is empty, proceed to Step 2; if it exists and contains one or more entries, refuse without writing anything. The refusal message must include:

- A listing placeholder (`<entries — list each top-level item found under .context/discovery/>`)
- Two recovery paths: (1) `rm -rf .context/discovery` to regenerate from scratch, (2) hand-write specific missing files using the SKILL.md's Step 3 code blocks as the reference
- A final "No files were written or modified." assertion

Use praxis init's refusal message at `.frameworks/praxis/routes/init/SKILL.md:31-55` as the exact shape. Substitute the paths (`.context/discovery/` for `.context/praxis/`) but keep every other structural element intact.

### Step 2 — Create Directories

List the 6 directories the init route creates, numbered, in parent-before-child order:

1. `.context/discovery/`
2. `.context/discovery/config/`
3. `.context/discovery/frameworks/`
4. `.context/discovery/questions/`
5. `.context/discovery/subjects/`
6. `.context/discovery/templates/`

Add a short note after the list: some directories (`subjects/`, `questions/`) start empty because the template-copy step or the session-writing routes populate them later.

### Step 3 — Write Scaffold Files and Copy Seed Content

This is the core of the route. It has two parts: 9 inline files (content embedded directly in this SKILL.md via code blocks) and 2 template-copy steps (recursive directory copies from `.frameworks/discovery/templates/` into `.context/discovery/`).

For the 9 inline files, use praxis init's `File N of M — {path}` convention exactly. Label them `File 1 of 9` through `File 9 of 9`. Each file gets:

- An H3 heading: `### File N of 9 — \`{path}\``
- A one-line description of what the file is
- A fenced code block (yaml or markdown) containing the exact content the init route will write
- A `---` horizontal rule separating it from the next file

The 9 inline files (authoritative order and content shape):

**File 1 of 9 — `.context/discovery/frameworks/index.yaml`** — framework registry. Schema:

```yaml
total_frameworks: 13
categories:
  - identity       # ikigai, dharma, golden-circle, archetypes
  - positioning    # dunford-positioning, three-word-brief, jobs-to-be-done
  - audience       # ideal-client, empathy-map, cx-journey
  - messaging      # storybrand, value-proposition, three-word-brief-voice

frameworks:
  - id: ikigai
    category: identity
    status: active
    file: ikigai.md
  - id: dharma
    category: identity
    status: active
    file: dharma.md
  # ... (13 entries total)
```

List every framework by id in the order given in `generator/context-references.md` (4 identity + 3 positioning + 3 audience + 3 messaging). Include a brief header comment at the top of the file explaining what the registry is, what `status` values mean (`active`, `skipped-with-reason`, `retired`), and that coverage maps live in the per-framework `file:` detail files (not in this registry).

**File 2 of 9 — `.context/discovery/templates/session.md`** — session artefact template. A prose-primary markdown skeleton: a title placeholder (`# Session: {framework-id} — {subject-id} — v{n}`), a header paragraph describing what a session artefact is for, H2 sections for `## Narrative` (prose reasoning trail), `## Structured appendix` (YAML fenced block with the appendix shape — questions-deployed array, lenses-touched array, skipped-frameworks array, session-retrospective notes, re-entry markers). Keep the appendix YAML as a schema-with-placeholders, not real data.

**File 3 of 9 — `.context/discovery/templates/category-synthesis.md`** — category synthesis template. A markdown skeleton with `# Category synthesis: {category} — {subject-id}`, a header explaining what a synthesis holds (cross-session patterns, tensions held rather than resolved, citations back to session artefacts), H2 sections for `## Tensions held`, `## Cross-session patterns`, `## Session citations`.

**File 4 of 9 — `.context/discovery/templates/brand-foundation.md`** — distilled brand foundation template. Markdown skeleton with `# Brand foundation: {subject-id}`, H2 sections for `## Brand purpose`, `## Positioning statement`, `## Audience`, `## Core message`, `## Brand narrative`, `## The three words` (two subsections: `### Positioning` and `### Voice` — reflecting the deliberate-contrast 13-framework decision), `## Next steps`, `## Provenance` (links back to category syntheses).

**File 5 of 9 — `.context/discovery/templates/question-ledger.yaml`** — question-ledger schema:

```yaml
subject: {subject-id}
total_open: 0

# Entry shape:
#   - id: kebab-case-id
#     text: "Question text surfaced during a session"
#     state: open | answered | abandoned | superseded
#     originated_in: {session-artefact-filename}
#     resolution: ""  # populated when state transitions off 'open'
#     resolution_notes: ""

entries: []
```

**File 6 of 9 — `.context/discovery/templates/questions-index.yaml`** — per-framework question index schema. Shape must match what Phase 2 actually produced under `.frameworks/discovery/templates/questions/{framework-id}/index.yaml`:

```yaml
total_questions: 0
weight_scale: "1-5 (1=emerging, 2=repeated, 3=established, 4=core, 5=fundamental)"
framework_id: {framework-id}
framework_category: {identity|positioning|audience|messaging}
coverage_lenses: []  # list of lens ids from the framework's coverage map

questions: []
# Entry shape:
#   - id: kebab-case-question-id
#     weight: 2
#     lens: {lens-id-from-coverage_lenses}
#     status: active  # or: draft, retired, merged-into
#     summary: "One-line summary of the question"
#     file: {question-id}.md
```

Include a header comment naming the detail-file location pattern (`{framework-id}/{question-id}.md`).

**File 7 of 9 — `.context/discovery/templates/question-detail.md`** — per-question detail markdown schema. No frontmatter (Phase 2 output carries none). Sections: `## Purpose`, `## Expectation`, `## Deployment hints` (optional), `## History` with a `source:` field. A header comment at the top (inside an HTML comment block) naming the schema requirements.

**File 8 of 9 — `.context/discovery/templates/framework-detail.md`** — per-framework definition markdown schema. Sections: `## Purpose`, `## Coverage map` (bullet list of lens ids with one-line descriptions each), `## Facilitator notes`. Header comment naming what the file is and where it is consumed (by the category session skills at runtime).

**File 9 of 9 — `.context/discovery/config/preferences.yaml`** — project-local facilitator preferences stub. Empty with commented field descriptions (no concrete values). Example fields to describe in comments: facilitator tone preference, preferred question-weight bump increments, whether to prompt for session notes at close, whether to auto-open question-ledger on session start. Use generic phrasing in the comments — no authoring-project identifiers.

After the 9 inline files, add a subsection titled "Copy seed content from the framework-layer templates" describing the two copy steps precisely:

- Source tree: `.frameworks/discovery/templates/questions/` → Destination tree: `.context/discovery/questions/` (recursive; preserve subdirectory names)
- Source tree: `.frameworks/discovery/templates/frameworks/` → Destination tree: `.context/discovery/frameworks/` (all 13 markdown files land alongside the registry index.yaml)

State explicitly that after the copy step, `.context/discovery/questions/` must contain 13 framework-id subdirectories (each with its own `index.yaml` and question detail files) and `.context/discovery/frameworks/` must contain 13 framework-definition markdown files alongside the `index.yaml` registry written inline in File 1.

### Step 4 — Verification

Mirror praxis init's three-sub-step shape.

**4a — Directory check.** List the 6 directories (same list as Step 2) and confirm each exists.

**4b — File check.** A table mirroring praxis init's file-check table. Rows:

1. `.context/discovery/frameworks/index.yaml` — yes, contains registry header, `total_frameworks: 13`, and 13 framework entries
2. `.context/discovery/templates/session.md` — yes, contains narrative and structured-appendix shape
3. `.context/discovery/templates/category-synthesis.md` — yes, contains tensions and citations sections
4. `.context/discovery/templates/brand-foundation.md` — yes, contains purpose/positioning/audience/message/narrative/three-words/next-steps/provenance sections
5. `.context/discovery/templates/question-ledger.yaml` — yes, contains schema comment and `entries: []`
6. `.context/discovery/templates/questions-index.yaml` — yes, contains schema header and `questions: []`
7. `.context/discovery/templates/question-detail.md` — yes, contains schema header and section placeholders
8. `.context/discovery/templates/framework-detail.md` — yes, contains schema header and section placeholders
9. `.context/discovery/config/preferences.yaml` — yes, contains commented field descriptions

Add two additional rows for the copy-step outcome:

10. `.context/discovery/questions/` — contains 13 framework-id subdirectories, each with an `index.yaml` and non-zero question detail files
11. `.context/discovery/frameworks/` — contains 13 framework-definition markdown files alongside `index.yaml`

**4c — Format validity.** Parse each YAML file as YAML; parse each markdown file as readable; confirm the registry's `total_frameworks` matches the enumerable count of entries in its `frameworks` array (should be 13).

**4d — On failure.** Mirror praxis init's on-failure language: report the specific gap with path and what is wrong, stop before Step 5, fix the gap and re-run verification before reporting success.

### Step 5 — Success Report

Mirror praxis init's success report shape. The report states:

```
.context/discovery/ scaffolded successfully.

Created 6 directories and wrote 9 scaffold files inline plus copied
13 framework-definition files and 13 framework question corpora from
.frameworks/discovery/templates/.

  Directories: config/, frameworks/, questions/, subjects/, templates/
               (plus the parent .context/discovery/)

  Inline scaffolds: frameworks/index.yaml, templates/session.md,
                    templates/category-synthesis.md,
                    templates/brand-foundation.md,
                    templates/question-ledger.yaml,
                    templates/questions-index.yaml,
                    templates/question-detail.md,
                    templates/framework-detail.md,
                    config/preferences.yaml

  Copied:           frameworks/ (13 framework-definition files)
                    questions/ (13 framework question corpora)

Next step: no further setup is required — the four category skills
(discovery-identity, discovery-positioning, discovery-audience,
discovery-messaging) can load the registry, load any framework's
question corpus, and run a session.
```

### What This Route Does NOT Do

Mirror praxis init's closing section. At minimum:

- Does not modify anything under `.claude/`
- Does not modify anything under `.frameworks/`
- Does not populate the scaffold with subject-specific content — subjects are created per-session by the category skills
- Does not run validation commands, invoke any project tooling, or call any framework other than discovery itself

## Portability Discipline (Layer 1)

`three-layered-portability-discipline` is a prescribed lesson for this task. It applies as layer 1 (prompt directive). Every piece of content you author in the SKILL.md — including the inline file bodies, the refusal message, the success report, the explanatory paragraphs — must be free of authoring-project identifiers.

Concretely, you must not write any of: `wp-component-editor`, `wce-config`, `wordpress`, `wp-admin`, `npm run`, `make up`, `make down`, `make ps`, `make isAccessible`, `docker`, `site/web/app/...`, the authoring project's dev domain, or any admin slug specific to this project.

The praxis init SKILL.md is already project-agnostic — when you mirror its shape, you are copying from a clean source. Do not reference `.context/praxis/config/commands.json` or any similar authoring-project config file as a shape source; its values would leak. If you need a shape reference for the `preferences.yaml` stub, invent generic field names and describe them in comments rather than copying real config.

The evaluator runs a confirmatory grep (layer 3) for these identifiers against the entire SKILL.md. Hits are findings and will fail the iteration.

## Acceptance Reasoning Enumeration

`acceptance-criteria` and `two-pass-acceptance-audit` are both prescribed lessons. Your `handoffs/generator-result-1.md` must include an **Acceptance Reasoning** section that enumerates — not summarises — the deliverable's contract. The evaluator's Phase A two-pass audit reads this section in Pass 1 and independently re-reads your SKILL.md in Pass 2 to confirm your claims hold.

At minimum, enumerate:

- **Frontmatter** — `name: init`, single-line `description` containing the trigger phrases, no extra fields
- **Step 1 refusal** — the refusal message includes both recovery paths (rm -rf, hand-write) and ends with "No files were written or modified."
- **Step 2 directories** — 6 entries in parent-before-child order, matching the list above
- **Step 3 inline files** — 9 code blocks labelled `File N of 9`, each at the expected path, each containing the content shape described above. Cite each path and the labelled-N-of-M count.
- **Step 3 copy steps** — 2 copy directives, each naming source and destination precisely, instructing recursive copy
- **Step 4 verification** — 4a lists 6 directories, 4b table has 11 rows (9 inline files plus 2 copy-step outcomes), 4c parses YAML and confirms `total_frameworks: 13` matches the enumerable count, 4d mirrors praxis on-failure language
- **Step 5 success report** — counts match Step 2 and Step 3 (6 directories, 9 inline files, 13 copied frameworks + 13 copied corpora)
- **Framework registry integrity** — `total_frameworks: 13`; 4 `identity` + 3 `positioning` + 3 `audience` + 3 `messaging` = 13; 13 entries in `frameworks` array; every entry has `id`, `category`, `status`, `file`
- **Portability** — zero authoring-project identifiers across the entire SKILL.md (layer 1)

Boilerplate assertions ("all sections present" / "all files correct") are exactly the failure mode the two-pass audit targets. Write each claim as a structural fact an evaluator can spot-check.

## Boundaries

You do not author any other SKILL.md files. The nine discovery routes beyond `init` are later phases' responsibility. Your deliverable is exactly one file: `.frameworks/discovery/routes/init/SKILL.md`.

You do not create any files under `.context/discovery/`. That is what the route you are authoring will do *at runtime*; your job is to describe the procedure, not execute it.

You do not modify `.frameworks/discovery/routes.md`. Updating the Status paragraph is disc-3-3's job.

You do not run tests or validation commands. A separate evaluator handles that.

You do not stage or commit git changes. The orchestrator commits after the documentation step returns.

## On Retry

If this is a retry, your previous attempt's changes are already on disk as unstaged modifications. Run `git status` and `git diff .frameworks/discovery/routes/init/SKILL.md` in the working directory to see what exists. Apply targeted fixes to address the evaluator's findings — do not start from scratch. The evaluator's findings should name specific structural gaps; fix those, re-run your own sanity checks, update the Acceptance Reasoning section to reflect the changes, and submit.

## Output Format

Write a generator-result handoff to `handoffs/generator-result-{iteration}.md` following `.context/praxis/templates/handoff/generator-result.md`. Sections:

- **What was implemented** — one paragraph describing the init SKILL.md as a whole: its 5-step shape, its inline-files-plus-copy-steps Step 3, its 13-framework registry
- **Files changed** — exactly one entry: `.frameworks/discovery/routes/init/SKILL.md` (new file)
- **Deviations** — record any departure from this prompt or from praxis init's shape. If none, write "None." Any choice to rename the files, re-order the steps, drop a recovery path, or deviate from the 13-framework count must appear here with rationale.
- **Lessons applied** — describe how each prescribed lesson (`three-layered-portability-discipline`, `acceptance-criteria`, `two-pass-acceptance-audit`) shaped your decisions. For portability, name the identifiers you consciously avoided and how you verified. For acceptance-criteria and two-pass-acceptance-audit, point at the Acceptance Reasoning section as the enumerable contract the evaluator will spot-check.
- **Acceptance Reasoning** — the enumerable contract described above. This is load-bearing; the evaluator's two-pass audit runs against it.

After the handoff, write a process reflection to `handoffs/process-reflection-generator.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction (failed reads, retries, CLI discovery loops, handoff-loading friction), not on what you built.

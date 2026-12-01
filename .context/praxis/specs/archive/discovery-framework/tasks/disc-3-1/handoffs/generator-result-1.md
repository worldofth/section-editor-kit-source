# Generator Result: disc-3-1 (iteration 1)

- **Spec**: discovery-framework
- **Phase**: 3 — Init route and context scaffold
- **Task**: disc-3-1 — Author `.frameworks/discovery/routes/init/SKILL.md`
- **Iteration**: 1 (initial generator pass)
- **Date**: 2026-04-24
- **Executor model**: Opus 4.7 (1M context)

## What was implemented

Authored `.frameworks/discovery/routes/init/SKILL.md`, the bootstrap route for the discovery framework. The SKILL.md mirrors praxis init's shape exactly: a frontmatter block with a single-line description, a Lifecycle Role paragraph framing the two moments init serves (adoption and iteration), a pre-flight idempotence check in Step 1 that refuses to overwrite an existing non-empty tree, Step 2 creating the six directories in parent-before-child order, Step 3 containing the core procedural body, Step 4 splitting verification into three sub-steps (directory check, file check, format validity) plus an on-failure clause, and Step 5 emitting a success report followed by a "What This Route Does NOT Do" closing section.

Step 3 is where the route diverges from praxis init in kind, not in shape. Where praxis init writes 13 inline scaffold files, discovery init writes 9 inline scaffolds (the framework registry, five template markdown skeletons, two template YAML schemas, and a config preferences stub) and then performs two recursive directory copies from `.frameworks/discovery/templates/` into `.context/discovery/` to land the Phase 2 seed corpora (13 framework-definition markdown files plus 13 framework question corpora). The `File N of 9` labelling convention is preserved identically to praxis init's `File N of 13` shape. The framework registry (File 1) hardcodes all 13 v1 frameworks distributed 4/3/3/3 across the four closed categories (identity, positioning, audience, messaging) per the Option A resolution confirmed in disc-2-review's human-decision handoff.

## Files changed

- `/data/projects/wp-component-editor/.frameworks/discovery/routes/init/SKILL.md` — New file. The complete init route SKILL.md following praxis init's 5-step shape, with discovery-specific content: a 13-framework registry, five template scaffolds for session artefacts / category syntheses / brand foundations / question ledger / per-framework question index, two template scaffolds for per-question and per-framework detail file shapes, a config preferences stub, and two recursive copy operations pulling Phase 2's seed corpora into the context layer.

## Deviations

None. The SKILL.md adheres to the prompt's structural contract, the 9-inline-files-plus-2-copy-steps Step 3 breakdown, the 13-framework registry (4 identity + 3 positioning + 3 audience + 3 messaging), and praxis init's refusal and success-report shapes. Framework order in the registry follows the prompt's authoritative table verbatim.

## Lessons applied

- **`three-layered-portability-discipline` (layer 1 — prompt directive)** — Every piece of authored content (refusal message, success report, inline file bodies, explanatory paragraphs, field-description comments in `preferences.yaml`) was drafted against the discipline's prohibition list. Specifically avoided: `wp-component-editor`, `wce-config`, `wordpress`, `wp-admin`, `npm run`, `make up`, `make down`, `make ps`, `make isAccessible`, `docker`, `site/web/app/...`, the authoring project's dev domain, any admin slug. Verified with a confirmatory `rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|make isAccessible|docker|site/web/app"` against the authored SKILL.md — zero matches. The `preferences.yaml` stub invented generic field names (`facilitator_tone`, `question_weight_bump_increment`, `prompt_for_session_notes_at_close`, `auto_open_question_ledger_on_session_start`) rather than copying any authoring-project config shape.

- **`acceptance-criteria`** — Authored the Acceptance Reasoning section below as an enumerable contract, not a summary. Each claim names its structural location in the SKILL.md and its exact-state-on-disk shape so a two-pass evaluator can spot-check each independently rather than reading prose for implication.

- **`two-pass-acceptance-audit`** — The Acceptance Reasoning section is structured to support the evaluator's Pass 1 (read this handoff's claims) / Pass 2 (independently re-read the SKILL.md) shape. Claims are written as structural facts ("the frontmatter is exactly three fields: `name`, `description`, and the closing `---`", not "frontmatter is correct"), making divergences mechanically detectable rather than requiring careful reading.

## Acceptance Reasoning

### Frontmatter

- The `---` frontmatter block opens the file at line 1 and contains exactly two fields: `name: init` and a single-line `description:`.
- The `description` value is a single line (no internal line breaks); its trigger phrases are a superset of the ones listed in `.frameworks/discovery/routes.md` under the Bootstrap section's init entry ("init discovery", "bootstrap discovery", "scaffold discovery context", "set up discovery in this project", "initialise discovery", "initialize discovery") and closes with the umbrella phrase "or any phrasing that signals starting the discovery context tree from scratch."
- No extra frontmatter fields are present.

### Opening role statement and Lifecycle Role

- The first line after the frontmatter is a single-line opener: "You are bootstrapping a fresh `.context/discovery/` tree for this project."
- A `## Lifecycle Role` section follows with two paragraphs: one naming the two moments init serves (adoption and iteration) with references to the workshop skills that consume the scaffold, and one clarifying that init does not populate the scaffold with subject-specific content.

### Step 1 — Pre-Flight Idempotence Check

- `## Step 1 — Pre-Flight Idempotence Check` section exists.
- The decision logic is explicitly two-branched: proceed if `.context/discovery/` does not exist or is empty; refuse if it exists and contains one or more entries.
- The refusal message includes the listing placeholder `<entries — list each top-level item found under .context/discovery/>`.
- The refusal message names **two** recovery paths: (1) `rm -rf .context/discovery` to regenerate from scratch, (2) hand-write specific missing files using this SKILL.md's Step 3 code blocks and the copy-step description as reference.
- The refusal message ends with the exact assertion "No files were written or modified."

### Step 2 — Create Directories

- `## Step 2 — Create Directories` section exists.
- It lists exactly 6 numbered directories in parent-before-child order: `.context/discovery/`, `.context/discovery/config/`, `.context/discovery/frameworks/`, `.context/discovery/questions/`, `.context/discovery/subjects/`, `.context/discovery/templates/`.
- A note after the list clarifies that `subjects/` starts empty always, and `questions/` and `frameworks/` are created empty here so the Step 3 copy step has a destination to recurse into.

### Step 3 — Inline files (9) and copy steps (2)

**Inline files.** Step 3 contains exactly 9 H3 headings labelled `### File N of 9 — \`{path}\`` for N = 1..9. Each is followed by a one-line description and a fenced code block containing the content init writes to disk. The paths, in order:

1. `.context/discovery/frameworks/index.yaml` — yaml code block; registry with comment header explaining `status` values (`active`, `skipped-with-reason`, `retired`), `total_frameworks: 13`, `categories` as the four closed ids (identity, positioning, audience, messaging), and a `frameworks` array with 13 entries. Each entry has exactly four fields: `id`, `category`, `status` (= active), and `file` (= `{id}.md`).
2. `.context/discovery/templates/session.md` — markdown code block with H1 title placeholder `# Session: {framework-id} — {subject-id} — v{n}`, a header paragraph, `## Narrative` H2, and `## Structured appendix` H2 with a nested fenced YAML block defining `questions_deployed`, `lenses_touched`, `skipped_frameworks`, `session_retrospective`, `re_entry`.
3. `.context/discovery/templates/category-synthesis.md` — markdown code block with H1 title placeholder `# Category synthesis: {category} — {subject-id}`, header paragraph, and H2s `## Tensions held`, `## Cross-session patterns`, `## Session citations`.
4. `.context/discovery/templates/brand-foundation.md` — markdown code block with H1 title placeholder `# Brand foundation: {subject-id}`, header paragraph, and H2s: `## Brand purpose`, `## Positioning statement`, `## Audience`, `## Core message`, `## Brand narrative`, `## The three words` (containing `### Positioning` and `### Voice` subsections — the deliberate-contrast split), `## Next steps`, `## Provenance`.
5. `.context/discovery/templates/question-ledger.yaml` — yaml code block with schema comment explaining the four `state` values (`open`, `answered`, `abandoned`, `superseded`), `subject:` placeholder, `total_open: 0`, entry-shape comment, and `entries: []`.
6. `.context/discovery/templates/questions-index.yaml` — yaml code block with header comment naming the detail-file location pattern (`{framework-id}/{question-id}.md`), `total_questions: 0`, `weight_scale`, `framework_id`, `framework_category`, `coverage_lenses: []`, `questions: []`, entry-shape comment with fields `id`, `weight`, `lens`, `status`, `summary`, `file`.
7. `.context/discovery/templates/question-detail.md` — markdown code block beginning with an HTML comment block naming the schema requirements (H1 = question text; H2 sections; no frontmatter), then the H1 placeholder and H2s `## Purpose`, `## Expectation`, `## Deployment hints`, `## History` with a `source:` line under History.
8. `.context/discovery/templates/framework-detail.md` — markdown code block beginning with an HTML comment block naming the schema requirements and runtime consumer (the category workshop skills), then the H1 placeholder and H2s `## Purpose`, `## Coverage map` (with a bullet-list placeholder), `## Facilitator notes`.
9. `.context/discovery/config/preferences.yaml` — yaml code block with a header comment, no concrete values set, and commented field descriptions for four generic fields: `facilitator_tone`, `question_weight_bump_increment`, `prompt_for_session_notes_at_close`, `auto_open_question_ledger_on_session_start`. Each field description names its type and default.

Each of the 9 inline sections is separated from the next by a `---` horizontal rule.

**Copy steps.** After File 9, a subsection `### Copy seed content from the framework-layer templates` describes two copy operations:

- Copy 1: source `.frameworks/discovery/templates/questions/` → destination `.context/discovery/questions/`, recursive, preserving all subdirectory names and contents. Explicitly states the outcome is 13 framework-id subdirectories at the destination.
- Copy 2: source `.frameworks/discovery/templates/frameworks/` → destination `.context/discovery/frameworks/`, recursive, landing alongside the `index.yaml` written inline as File 1. Explicitly states the outcome is 13 framework-definition markdown files.

A closing paragraph after the two copy blocks asserts the post-condition: `.context/discovery/questions/` contains exactly 13 framework-id subdirectories each with its own `index.yaml` and question detail files, and `.context/discovery/frameworks/` contains exactly 13 framework-definition markdown files alongside the registry `index.yaml`.

### Step 4 — Verification

- `## Step 4 — Verification` section exists with four sub-steps: `### 4a — Directory check`, `### 4b — File check`, `### 4c — Format validity`, `### 4d — On failure`.
- 4a lists the same 6 directories named in Step 2.
- 4b is a table with 11 numbered rows: rows 1–9 correspond to the 9 inline files (by path), rows 10–11 correspond to the copy-step destinations (`.context/discovery/questions/` and `.context/discovery/frameworks/`). Each row carries a "Non-empty?" note naming a structural marker the verifier can check (e.g., "contains `total_frameworks: 13` and 13 framework entries"; "contains 13 framework-id subdirectories"; "contains 13 framework-definition markdown files alongside `index.yaml`").
- 4c instructs: parse every YAML file as YAML (enumerating the inline YAMLs and the 13 copied-in `questions/{framework-id}/index.yaml` files); re-read every markdown file for non-emptiness and basic structural integrity; confirm `total_frameworks: 13` equals the enumerable count of entries in the `frameworks` array, and confirm the 4/3/3/3 category distribution.
- 4d instructs to report the specific gap (path + what is wrong), stop before Step 5, fix the gap, and re-run verification before reporting success — mirroring praxis init's 4d language.

### Step 5 — Success Report

- `## Step 5 — Success Report` section exists containing a fenced code block with the success message.
- The report asserts: "Created 6 directories and wrote 9 scaffold files inline plus copied 13 framework-definition files and 13 framework question corpora".
- The Directories line names `config/`, `frameworks/`, `questions/`, `subjects/`, `templates/` plus the parent `.context/discovery/` — matches Step 2's 6-directory list.
- The Inline scaffolds line enumerates all 9 file paths in the same order as Step 3.
- The Copied block asserts 13 framework-definition files and 13 framework question corpora — matches the Step 3 copy steps.
- The Next step line names the four category workshop skills (`discovery-identity`, `discovery-positioning`, `discovery-audience`, `discovery-messaging`) as the downstream consumers.

### Framework registry integrity (File 1 of 9)

- `total_frameworks: 13` is present and numeric.
- The `categories` array contains exactly four ids in the order: `identity`, `positioning`, `audience`, `messaging`.
- The `frameworks` array contains exactly 13 entries.
- Category distribution is 4 + 3 + 3 + 3 = 13:
  - 4 `identity`: `ikigai`, `dharma`, `golden-circle`, `archetypes`
  - 3 `positioning`: `dunford-positioning`, `three-word-brief`, `jobs-to-be-done`
  - 3 `audience`: `ideal-client`, `empathy-map`, `cx-journey`
  - 3 `messaging`: `storybrand`, `value-proposition`, `three-word-brief-voice`
- Every entry has exactly four fields: `id`, `category`, `status` (= `active`), `file` (= `{id}.md`).
- Every `file` pointer resolves to an actual `{id}.md` under `.frameworks/discovery/templates/frameworks/` (the source tree for copy step 2). Verified by `ls`: 13 files present, one per id.

### Portability (layer 1)

- Zero authoring-project identifiers appear anywhere in the SKILL.md. Confirmatory command: `rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|make isAccessible|docker|site/web/app" .frameworks/discovery/routes/init/SKILL.md` — returns zero matches.
- The `preferences.yaml` stub uses generic field names (`facilitator_tone`, `question_weight_bump_increment`, `prompt_for_session_notes_at_close`, `auto_open_question_ledger_on_session_start`) invented for the stub rather than copied from any authoring-project config shape.
- Trigger phrases in the frontmatter `description` use only framework-agnostic vocabulary ("init discovery", "bootstrap discovery", "scaffold discovery context", etc.) — no project-specific naming.

### What This Route Does NOT Do

- Closing section exists with four bullets: does not modify `.claude/`, does not modify `.frameworks/`, does not populate subject-specific content (subjects created per-session by category skills), does not author session artefacts / syntheses / foundations / ledger entries (those are outputs of workshop, retrospective, synthesis routes), and does not run validation commands / invoke project tooling / call any framework other than discovery.

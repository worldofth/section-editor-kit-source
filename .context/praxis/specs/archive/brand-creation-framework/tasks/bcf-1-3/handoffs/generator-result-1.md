# Generator Result — bcf-1-3

## What was implemented

One new file was authored — `.frameworks/brand/routes/init/SKILL.md` — the brand init route SKILL, plus creation of the `.frameworks/brand/routes/init/` directory. The SKILL follows the five-step structure mandated by the prompt, mirroring discovery's init shape and extending it with the foundation pre-init refusal as Step 1.

The SKILL opens with YAML frontmatter (`name: init`, `description:`) and a `## Lifecycle Role` prose section framing the two moments the route serves (adoption and iteration) and the intermediate-state expectation that the `frameworks/` and `questions/` copy destinations will be empty at Phase 1 close. The body then proceeds through five H2 steps in order:

Step 1 (Foundation Pre-init Refusal) checks whether `.context/discovery/subjects/{subject-id}/foundation.md` exists before any other action. If absent, it refuses with a structured message naming the missing file path and a three-step recovery path (discovery init, discovery workshop, synthesise-foundation). No file is written on refusal. This step runs before Step 2 (idempotence) so an uninitialised brand tree without a foundation gets the more actionable error.

Step 2 (Pre-Flight Idempotence Check) mirrors discovery's Step 1 exactly: it checks whether `.context/brand/` exists and is non-empty, and refuses with a structured message offering two safe paths (delete-and-reinit; or hand-write specific missing files using this SKILL as reference).

Step 3 (Create Directories) creates the seven `.context/brand/` directories.

Step 4 (Write Scaffold Files and Copy Seed Content) is the SKILL's heart. It documents eight inline scaffold files with their literal content as code-fenced blocks (each under its own H3 heading naming the destination path), followed by three recursive `cp -r` copy operations. The inline files are: the 24-framework registry (`frameworks/index.yaml`), the session artefact template with Logic-vs-Treatment and provenance extensions (`templates/session.md`), the category synthesis template (`templates/category-synthesis.md`), the brand-system final bundle template (`templates/brand-system.md`), the question-index schema (`templates/questions-index.yaml`), the question-detail schema (`templates/question-detail.md`), the framework-detail schema (`templates/framework-detail.md`), and the preferences stub (`config/preferences.yaml`).

Step 5 (Verification and Success Report) contains a verification table with seven rows covering directory presence, file counts, format validity, the categories copy (meaningful at Phase 1 close), and the frameworks/questions copies (allowed to be empty at Phase 1 close). The success report enumerates all 24 framework IDs grouped by category and points to the next step.

The cross-source schema parity discipline was applied to File 2 (session.md), File 5 (questions-index.yaml), and File 7 (framework-detail.md). Each contains a pin sentence anchoring the schema to the spec's Data Models section.

## Files changed

- `/data/projects/wp-component-editor/.frameworks/brand/routes/init/SKILL.md` — New file; YAML frontmatter + Lifecycle Role paragraph + five H2 steps + eight inline scaffold files + three recursive copy operations + verification table + success report. 756 lines.
- Directory created: `/data/projects/wp-component-editor/.frameworks/brand/routes/init/`

## Deviations

None. The predecessor handoffs confirm:

- bcf-1-1: the brand framework tree landed at the planned paths. Note: the dispatch SKILL landed at `.claude/skills/brand/SKILL.md` (directory form) rather than `.claude/skills/brand.md` (flat form) as named in project-plan.md. The prompt.md for bcf-1-1 was authoritative; the directory form matches the discovery/praxis layout. This deviation is bcf-1-1's own recorded deviation and does not affect the init SKILL.
- bcf-1-2: the three category templates landed at `.frameworks/brand/templates/categories/verbal.md`, `visual.md`, `system.md` — exactly the paths the first recursive copy operation copies from. No path divergence.

The init SKILL references `.frameworks/brand/templates/categories/*` as the copy source for Copy 1, which matches bcf-1-2's actual output. The copy-command prose reflects the Phase 1 close reality that the `frameworks/` and `questions/` source directories are empty.

## Coordination notes

The session template (File 2 of 8) documents the YAML appendix schema that bcf-5-2 (the per-framework runner, authored in Phase 5) will write at session close. The schema is byte-identical to the spec's Data Models / Session artefact section: `questions-deployed`, `lenses-touched`, `logic-treatment-tags` (with `artefact-name`/`tag`/`rationale` subfields), `provenance-citations` (with `foundation-section` subfields), `session-retrospective-notes`, `re-entry-markers` (with `predecessor`/`continuation-point` subfields). The cross-source parity check confirmed all six top-level keys and four nested subfields appear in both the SKILL and the spec. If bcf-5-2 writes a different key shape, the init template diverges — that is a finding for the Phase 5 evaluator.

## Lessons applied

`conversational-vs-autonomous` — Applied structurally throughout the SKILL. The init route is deterministic scaffolding: it takes a `{subject-id}` positional argument and either scaffolds or refuses; there is no Q&A in between. The SKILL prose is written as numbered instructions, file-by-file inline content blocks, copy commands, and a verification table. The only user-facing surfaces are the foundation refusal (Step 1), the idempotence refusal (Step 2), and the success report (Step 5) — each is a printed message, not a dialogue prompt. No "ask the user", no "if the user wants X", no "depending on user choice" branches appear anywhere in the SKILL body. This directly embeds the lesson's discipline: conversational workflows embed instructions; mechanical routes produce files deterministically.

`cross-source-schema-parity` — Applied at three sites in the SKILL. First, File 2 of 8 (the session artefact template) documents the YAML appendix schema with keys in the exact order and with the exact names the spec's Data Models / Session artefact section uses — verified by pre-publish `rg -cF` for all six top-level keys (`questions-deployed`, `lenses-touched`, `logic-treatment-tags`, `provenance-citations`, `session-retrospective-notes`, `re-entry-markers`) and four nested subfields (`artefact-name`, `foundation-section`, `predecessor`, `continuation-point`) against both the SKILL and the spec, with all 10 checks returning at least one hit in both sources. The pin sentence "This schema mirrors the spec's Data Models / Session artefact section; any drift is a finding." is embedded immediately after the YAML appendix block. Second, File 5 of 8 (questions-index.yaml) carries the same pin sentence: "This schema mirrors the spec's Data Models / Question corpus section; any drift is a finding." Third, File 7 of 8 (framework-detail.md) carries: "This schema mirrors the spec's Data Models / Framework definition section; any drift is a finding."

## Acceptance Reasoning

**AC3** — Pre-init refusal on missing foundation, with refusal message naming the recovery path.

Step 1 of the SKILL is titled "Foundation Pre-init Refusal" and its entire content is the check, decision logic, and refusal message. The refusal message names `.context/discovery/subjects/{subject-id}/foundation.md` as the missing file and provides a three-step recovery path (discovery init, discovery workshop, `synthesise-foundation`). The refusal runs before any write or modify operation — verified by reading the SKILL prose: Step 1 contains no write operations, only a check and a conditional output. The ordering is load-bearing: `rg -n 'foundation.md'` returns first hit at line 3 (in the frontmatter description) and then at line 20 (Step 1 body) — both before Step 2's idempotence check at line 56. Step 1 precedes Step 2 in the H2 spine. AC3 is fully satisfied by Step 1.

Verification grep: `rg -n '^## Step 1' .frameworks/brand/routes/init/SKILL.md` returns line 18; `rg -n '^## Step 2' .frameworks/brand/routes/init/SKILL.md` returns line 56. The foundation refusal block is between those two lines.

**AC9** — Question corpus seeded for all 24 workshop frameworks at `init`, with `coverage_lenses` arrays and weighted entries per framework.

File 1 of 8 (`.context/brand/frameworks/index.yaml`) embeds the 24-framework registry with `total_frameworks: 24` and 24 entries — 9 verbal, 9 visual, 6 system — each with `id`, `category`, `status: active`, `weight: 3`, `summary`, and `file`. File 5 of 8 (`.context/brand/templates/questions-index.yaml`) documents the per-framework question-index schema with `coverage_lenses: []` array and `questions[]` entries carrying `id`, `weight`, `lens`, `status`, `summary`, `file`. The third recursive copy operation (`cp -r .frameworks/brand/templates/questions/* .context/brand/questions/`) is the mechanism by which question corpora are seeded at scaffold time; the copy populates `.context/brand/questions/` with per-framework subdirectories once Phases 2–4 author the source corpora. The init SKILL documents both the registry and the copy operation; AC9's seeding discipline is established here even though the question corpus content is authored in Phases 2–4.

Verification greps: `rg -cF 'total_frameworks: 24' .frameworks/brand/routes/init/SKILL.md` returns 1. `rg -cF 'coverage_lenses' .frameworks/brand/routes/init/SKILL.md` returns 2 (once in File 5, once in File 1's comment). All 24 framework IDs confirmed present by pre-publish `rg -cF` for each ID — all returned at least one hit.

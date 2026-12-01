# Context References — bcf-1-3

## Runtime reads (open before drafting)

These files are required reading before authoring `.frameworks/brand/routes/init/SKILL.md`. The first six are reading-list discovery context; the last two are mandatory handoff templates the generator-result and process-reflection must conform to.

1. `.context/praxis/specs/brand-creation-framework/spec.md` — Requirements / Routes (8 total) — `init` description; Cross-cutting framework requirements (pre-init refusal on missing foundation); Data Models (Session artefact schema with Logic-vs-Treatment tags and provenance citations); Acceptance Criteria (AC3 pre-init refusal, AC9 question corpus seeded).
2. `.context/praxis/specs/brand-creation-framework/project-plan.md` — Phase 1 / bcf-1-3 section names the 5-step structure verbatim and calls out the foundation-check-first ordering rule in the Gotchas section.
3. `.frameworks/discovery/routes/init/SKILL.md` — canonical reference for the 5-step init route shape. The brand init SKILL mirrors this shape exactly, extending it with the foundation-refusal check as the first step (before idempotence).
4. `.frameworks/discovery/templates/categories/identity.md` — read one of discovery's category templates to confirm the per-category template shape (H1 + Character + Default ordering) that bcf-1-2 mirrored for brand. The init route's File 3 (category-synthesis template) and other inline files reference these shapes.
5. `.context/praxis/specs/brand-creation-framework/tasks/bcf-1-1/handoffs/generator-result-{N}.md` (highest-numbered iteration that passed) — predecessor handoff. Confirms the brand framework tree exists and the dispatch surface (`.claude/skills/brand/SKILL.md`) is in place. The init SKILL's verification step references the tree shape; bcf-1-1's actual landed state is the authoritative source.
6. `.context/praxis/specs/brand-creation-framework/tasks/bcf-1-2/handoffs/generator-result-{N}.md` (highest-numbered iteration that passed) — predecessor handoff. Confirms the three category templates landed at `.frameworks/brand/templates/categories/`. The init route's third recursive copy operation depends on this directory being populated; bcf-1-2 is what populates it.
7. `.context/discovery/subjects/wp-component-editor/foundation.md` — the live foundation file the brand init's pre-init refusal checks for. Read the path structure once so the refusal-message prose names the expected file location accurately. The presence/absence of this specific file is what gates `init` invocation.
8. `.context/praxis/templates/handoff/generator-result.md` — the schema for your `handoffs/generator-result-N.md` output.
9. `.context/praxis/templates/handoff/process-reflection.md` — the schema for your `handoffs/process-reflection-generator.md` output.

## Predecessor runtime-read protocol

Read both predecessor handoffs (item 5 and item 6) before authoring. The init SKILL's content depends on:

- The brand framework tree at `.frameworks/brand/` existing (bcf-1-1's output). The init SKILL's Step 3 third copy operation copies from `.frameworks/brand/templates/frameworks/` (a Phase 2–4 destination, empty at Phase 1) and `.frameworks/brand/templates/questions/` (also empty at Phase 1). The init SKILL documents the copy operations; the copies only do meaningful work once Phases 2 through 4 populate the source directories. This is the same dependency shape discovery's init has — describe the copies in the SKILL prose; the seed corpus authoring is separate work.
- The three category templates at `.frameworks/brand/templates/categories/` existing (bcf-1-2's output). The init SKILL's Step 3 first copy operation copies from `.frameworks/brand/templates/categories/*` into `.context/brand/categories/*`. This copy IS meaningful at Phase 1 close — bcf-1-2's three files are the source.

If either predecessor handoff records a deviation that changes a path or directory name from the plan, the predecessor's actual output wins; reflect the predecessor's path in the init SKILL prose. Flag the divergence in your handoff.

## What the predecessor reads tell you (anchor facts)

- **The init SKILL has 5 steps**, mirroring discovery's init shape with a brand-specific extension:
  - **Step 1 — Foundation pre-init refusal**: check whether `.context/discovery/subjects/{subject-id}/foundation.md` exists; if absent, refuse with a structured message naming the missing file path and the recovery path (run discovery and `synthesise-foundation` first). This is a **brand-framework extension** beyond discovery's init — discovery has no upstream prerequisite to check for.
  - **Step 2 — Idempotence check**: check whether `.context/brand/` already exists and is non-empty; if so, refuse with a structured message offering two safe paths (delete and re-init, or hand-write missing files). Mirrors discovery's Step 1.
  - **Step 3 — Create directories**: create `.context/brand/`, `.context/brand/categories/`, `.context/brand/config/`, `.context/brand/frameworks/`, `.context/brand/questions/`, `.context/brand/subjects/`, `.context/brand/templates/`. Mirrors discovery's Step 2.
  - **Step 4 — Write 8 inline scaffold files + 3 recursive copies**: the heart of the SKILL. Mirrors discovery's Step 3.
  - **Step 5 — Verification + success report**: directory check, file check (with row counts: 24 framework definitions, 24 question corpora subdirectories, 3 category guidance files), format-validity check, on-failure protocol; success summary. Mirrors discovery's Steps 4 and 5 (the project-plan groups them as one step; discovery splits them — mirroring discovery's 5-step shape with the foundation refusal as a sixth would inflate; the project plan's framing collapses them into one Step 5).
- **The foundation refusal runs BEFORE the idempotence check.** This ordering is named explicitly in the project plan Gotchas section ("foundation check first, idempotence check second, so an uninitialised brand tree without foundation gets the more actionable error"). The evaluator's Phase Q will verify the ordering by reading the SKILL prose end-to-end.
- **Eight inline files documented in Step 4** (the SKILL contains the literal file content as inline code blocks, plus a per-file header naming the destination path):
  - File 1: `.context/brand/frameworks/index.yaml` — framework registry. `total_frameworks: 24`. Three categories (verbal / visual / system). Twenty-four entries.
  - File 2: `.context/brand/templates/session.md` — workshop session artefact template. Prose narrative + structured YAML appendix. The appendix carries: `questions-deployed`, `lenses-touched`, `logic-treatment-tags`, `provenance-citations`, `session-retrospective-notes`, `re-entry-markers`. The schema mirrors discovery's session template extended with Logic-vs-Treatment tags and provenance citations (the brand-framework-specific additions).
  - File 3: `.context/brand/templates/category-synthesis.md` — category synthesis template. Tensions held + cross-session patterns + session citations.
  - File 4: `.context/brand/templates/brand-system.md` — final synthesis bundle markdown shape. At-a-glance + verbal identity + visual logic + design system + next steps + provenance.
  - File 5: `.context/brand/templates/questions-index.yaml` — per-framework question-index schema. `coverage_lenses` array + `questions[]` shape (`id`, `weight`, `lens`, `status`, `summary`, `file`).
  - File 6: `.context/brand/templates/question-detail.md` — per-question detail schema. H1 question text + Purpose + Expectation + Deployment hints + History.
  - File 7: `.context/brand/templates/framework-detail.md` — per-framework definition schema. H1 + Purpose + Coverage map + Facilitator notes + Primary sources.
  - File 8: `.context/brand/config/preferences.yaml` — empty preferences stub. Stub keys: `facilitator-tone`, `question-weight-bump-increment`, `prompt-for-session-notes-at-close`, `logic-treatment-prompt-style`. Each key set to a sensible default or to `null`.
- **Three recursive copy operations** (in Step 4, after the 8 inline files):
  - `cp -r .frameworks/brand/templates/questions/* .context/brand/questions/` (Phase 2–4 destinations; empty at Phase 1 close).
  - `cp -r .frameworks/brand/templates/frameworks/* .context/brand/frameworks/` (Phase 2–4 destinations; empty at Phase 1 close).
  - `cp -r .frameworks/brand/templates/categories/* .context/brand/categories/` (populated by bcf-1-2; meaningful at Phase 1 close).
- **Cross-source schema parity** (the prescribed lesson): File 2 of 8 (the inline session template) documents the YAML appendix schema. The spec's Data Models / Session artefact section names the canonical schema (`questions-deployed`, `lenses-touched`, `logic-treatment-tags` with `artefact-name`/`tag`/`rationale` subfields, `provenance-citations` with `foundation-section` subfields, `session-retrospective-notes`, `re-entry-markers`). The inline template MUST mirror the spec's keys byte-for-byte. Phase 5's brand-framework runner (bcf-5-2, authored later) will write this exact shape; if the init template diverges, the runner writes a shape the init template doesn't document, and downstream consumers (`category-retrospective`, `synthesise-system`, `foundation-impact`) read divergent shapes. The cross-source parity is the discipline that prevents this drift.

## What the new deliverable must contain (per-step structural contract)

### `.frameworks/brand/routes/init/SKILL.md`

YAML frontmatter:

- `name: init`
- `description:` — names what the route does ("Scaffold a fresh `.context/brand/` directory for a project adopting the brand framework after running discovery to a foundation, or regenerate it during framework iteration. Refuses if `.context/discovery/subjects/{subject-id}/foundation.md` is absent.")

Body (5 H2 sections in order):

1. `## Step 1 — Foundation Pre-init Refusal` — check `.context/discovery/subjects/{subject-id}/foundation.md`; if absent, refuse with structured message naming the missing path and the recovery path (run discovery + `synthesise-foundation` first); do not write or modify any file on refusal.
2. `## Step 2 — Pre-Flight Idempotence Check` — check `.context/brand/`; if exists and non-empty, refuse with structured message offering two safe paths.
3. `## Step 3 — Create Directories` — create the seven `.context/brand/` directories.
4. `## Step 4 — Write Scaffold Files and Copy Seed Content` — eight inline files documented with full content as code blocks; three recursive copy operations documented.
5. `## Step 5 — Verification and Success Report` — verification table covering directory presence, file counts (24 / 24 / 3), format validity; on-failure protocol; success summary report.

Plus an opening `## Lifecycle Role` paragraph after the frontmatter (mirroring discovery's init opening) framing the route's two moments (adoption and iteration) and the static seed-set surface.

## What the new deliverable must NOT contain

- No write or modify operations before the foundation refusal in Step 1 — the refusal runs FIRST.
- No conversation, dialogue, or user-prompt surface inside the SKILL — init is mechanical (deterministic scaffolding). The SKILL's prose should read as scaffolding instructions, not as conversation.
- No inline files beyond the eight documented (no File 9, File 10).
- No copy operations beyond the three named.
- No category-conditional branching (`if category == verbal …`). The framework registry enumerates 24 entries; the per-framework destinations are written by the recursive copies, not by per-category logic.
- No `skipped-frameworks` field in the inline session template's YAML appendix (the brand framework does not carry this v1-discovery-specific field).

## Live-files-win override

If any quoted fact in this briefing disagrees with the live file when you read it, the live file is authoritative. Flag the divergence in your handoff. Specifically: if the spec's Data Models / Session artefact schema has been edited since this briefing was written, the spec's schema wins for File 2's inline content.

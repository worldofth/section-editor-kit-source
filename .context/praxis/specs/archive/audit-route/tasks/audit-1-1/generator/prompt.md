# Generator: audit-1-1 — Catalogue Index + Project-Aware Categories

You are the generator for `audit-1-1`. You author the audit-categories catalogue's index entry and the two project-aware first-class category detail files. This task establishes the catalogue schema that audit-1-2 and audit-1-3 will mirror; everything you write here is a precedent the successor tasks will runtime-read.

This prompt **adapts** `.context/praxis/templates/generator/skill-implementation.md`. The YAML-frontmatter discipline, prompt-structure conventions, Acceptance Reasoning Enumeration, and Cross-Source Schema Parity Directive from the base template apply verbatim. Sections below are task-specific layering on top of that discipline.

## Working Directory

All commands run from `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ && ...`. File paths in this prompt are project-relative unless they begin with `/`.

## Deliverables

Three new files under `.frameworks/praxis/routes/audit/categories/`:

1. `index.md` — catalogue entry-point: judgement-first philosophy preamble + one-line-per-category table covering all 14 starter categories
2. `lessons-compliance.md` — project-aware first-class category detail file; explicit 12-lesson checkable subset
3. `diagram-drift.md` — project-aware first-class category detail file; explicit five `status: implemented` diagrams in scope

No other files in this task. The remaining 12 category files are authored by audit-1-2 and audit-1-3.

## Context Loading

Read these files at the start of your session, before writing anything:

1. `.context/praxis/specs/audit-route/spec.md` — sections **Data Models** (catalogue entry format, catalogue index, starter category set), **Architecture Overview** (catalogue paragraph), **Acceptance Criteria** (catalogue-shape clauses)
2. `.context/praxis/specs/audit-route/project-plan.md` — Phase 1 section, especially audit-1-1's Files / Pattern / Validation / Context lists
3. `generator/predecessor-briefing.md` (this folder) — quotes verbatim from spec.md Data Models + research 02 (12-lesson subset) + research 03 (5 implemented diagrams); the canonical-source text you draft against
4. `generator/canonical-sources.md` (this folder) — names every external file you must verify exists (lesson .md files, diagram .md files, spec.md, composition-diagram.md)
5. `.context/praxis/templates/composition-diagram.md` — read **only the opening Catalogue Philosophy section (lines 1–13)** as the precedent for judgement-first preamble shape; do NOT mirror the rest of the file (716 lines is the weakness research 05 explicitly names)
6. `.context/praxis/research/audit-route/02-lessons-compliance-feasibility.md` — full file; the 12-lesson recommendation and the limits-and-value section
7. `.context/praxis/research/audit-route/03-diagram-drift-feasibility.md` — full file; the 5 implemented diagrams and the limits section
8. `.context/praxis/research/audit-route/05-composition-diagram-precedent.md` — full file; "weaknesses to avoid" section (≤200-line index target, ≤80-line detail files, no inheritance chains)
9. `.context/praxis/lessons/cross-source-schema-parity.md` — the prescribed lesson; internalise the three-layered defence before writing
10. Runtime reads — handoff template paths (always required):
    - `.context/praxis/templates/handoff/generator-result.md` — schema for your `handoffs/generator-result-N.md` output
    - `.context/praxis/templates/handoff/process-reflection.md` — schema for your `handoffs/process-reflection-generator.md` output

## Catalogue Entry Schema — The Eight Required Elements

Every category detail file (`<id>.md`) carries the schema below. The schema is canonical against `spec.md` Data Models § "Catalogue entry format". Both detail files (`lessons-compliance.md` and `diagram-drift.md`) follow it verbatim, and audit-1-2 and audit-1-3 will runtime-read your output to mirror this shape across the remaining 12 categories.

```markdown
---
id: <category-id>
title: <Human-Readable Title>
applicability: <language-agnostic | project-aware | language: <lang> | scope: "<glob>">
project_aware: <true | false>
---

## What it looks for

[Specific scope and intent — 1-3 paragraphs]

## Deterministic pre-filter

[Command(s) producing candidate set, or `none` if the category requires direct reading]

## Exemplar findings

- GOOD: [example of a real, well-shaped finding with cited evidence]
- BAD: [example of a noisy/over-flagged finding to avoid]

## Prompt fragment

[Verbatim instructions for the finder agent — what to look for, how to judge, what evidence to cite]

## Do NOT flag

- [Negative-instruction list — explicit anti-noise items]
- [...]

## Lesson references

- `.context/praxis/lessons/<id>.md` — brief reason this lesson informs the category
```

The four frontmatter fields are mandatory. The six H2 sections are mandatory and appear in the order above. Do not introduce H3 subsections — the catalogue is intentionally flat (no inheritance chains, per research 05).

**The `applicability` field has four allowed shapes**:
- `language-agnostic` — category applies to any file
- `project-aware` — category scopes to this project's specific artefacts (lessons corpus, diagram corpus)
- `language: <lang>` — single language (e.g., `language: ts`)
- `scope: "<glob>"` — explicit glob (e.g., `scope: "src/**/*.{ts,tsx}"`)

Multi-value applicability is comma-joined: `applicability: language: ts, scope: "src/**/*.{ts,tsx}"`. Pick the most specific shape that fits; both project-aware categories use `applicability: project-aware`.

## Catalogue Index Shape

`index.md` opens with a judgement-first philosophy preamble (≤8 sentences) mirroring `composition-diagram.md`'s opening Catalogue Philosophy section. The preamble must say:

- The catalogue is reference material and inspiration, not a rigid selection algorithm
- Categories evolve through audit-fix recommendations — the overview's Section 3 is the growth path
- Each entry is self-contained — no inheritance chains
- The finder agent reads the category entry and judges intent over its candidate set; the catalogue does not prescribe verdict logic

After the preamble, render a one-line-per-category table covering all 14 starter categories. Columns:

| id | title | applicability | has-pre-filter | project-aware |

The table lists ALL 14 starter categories even though only three detail files exist after this task. Audit-1-2 and audit-1-3 will fill in the remaining 12 detail files; the index must reference them by filename now so the catalogue index reflects the spec's full starter set. Use a relative link `[<title>](./<id>.md)` in the title column for files that will exist after Phase 1 closes — even files audit-1-2 and audit-1-3 will write. (The evaluator's predecessor-artefact existence check applies only to files the current task itself produces; index links to forthcoming sibling files are expected to dangle on disk until Phase 1 completes, and the evaluator phase-1 verification will check the full set when Phase 1 closes.)

The 14 starter categories, in the order they must appear in the index table (matches spec.md Data Models § "Starter category set"):

| Order | id | applicability | has-pre-filter | project-aware |
|-------|------|---------------|----------------|---------------|
| 1 | `lessons-compliance` | project-aware | partial (per-lesson) | yes |
| 2 | `diagram-drift` | project-aware | partial (per-diagram) | yes |
| 3 | `subprocess-injection` | language: ts | yes | no |
| 4 | `barrel-files` | language: ts | yes | no |
| 5 | `dead-code` | language: ts | yes | no |
| 6 | `premature-abstraction-and-overengineering` | language: ts | yes | no |
| 7 | `inconsistent-patterns` | language-agnostic | yes | no |
| 8 | `comments` | language-agnostic | none | no |
| 9 | `error-handling-theater` | language-agnostic | none | no |
| 10 | `test-quality` | scope: "**/*.test.{ts,tsx}" | partial | no |
| 11 | `documentation-code-mismatch` | language-agnostic | none | no |
| 12 | `entry-point-audit` | language-agnostic | none | no |
| 13 | `boundary-contract-drift` | language: ts | none | no |
| 14 | `config-and-environment` | language-agnostic | none | no |

Title casing for each row is at your judgement (e.g., "Dead Code & Unused Exports", "Subprocess Injection", "Barrel Files"); use the spec's starter-set descriptions as guidance but spell the IDs verbatim — they are the on-disk filename stems.

Below the table, add a short "How the catalogue grows" closing paragraph naming the overview's Section 3 (Template Catalogue Recommendations) as the growth path.

Aim for ≤200 lines total for `index.md` (research 05 cap).

## Project-Aware Scope Discipline

Both project-aware categories must declare their checkable subset explicitly and name what they skip and why. Project-aware here means "scopes to this project's corpus shape, not the full lesson/diagram corpus" — the audit reads the corpus *and* the source code, and the category's scope is the intersection.

### lessons-compliance.md — the 12-lesson checkable subset

The `## What it looks for` section names the 12-lesson checkable subset verbatim. The subset is taken from `.context/praxis/research/audit-route/02-lessons-compliance-feasibility.md` § Recommendation; render the 12 IDs as a bulleted list under a subsection heading like "Lessons in scope (v1 subset)". Note the 11/12 distinction (research lists `subprocess-injection-via-args-array` twice; treat it as a single entry — count is 11 unique lesson IDs).

The unique checkable subset (11 lesson IDs):

1. `barrel-files`
2. `subprocess-injection-via-args-array`
3. `wp-apifetch-parse-false-rejects` (with caveats about 2xx discrimination)
4. `strict-mode-mounted-ref`
5. `portal-container-radix`
6. `schema-generation-invariant`
7. `wp-cross-plugin-hook-contract` (priority + comment discipline)
8. `fixture-isolation-for-round-trip-tests`
9. `mock-referential-stability`
10. `refactors-replace` (intent-detectable via dual-path search)
11. `out-of-scope-validation` (evaluator-verdict-detectable)

After the subset list, add a "Lessons NOT in scope (and why)" subsection naming the four exclusion categories from research 02: Process-only (~15%), Project-historical (~5%), Semantic-behaviour violations, Conditional/contextual violations. For each, give a one-line rationale and a representative lesson ID (e.g., `conversational-vs-autonomous` for process-only, `parallel-mode-debt` for project-historical).

The `## Deterministic pre-filter` section says "Partial — pre-filter is per-lesson; the category's prompt fragment names each lesson's pre-filter inline (typically `rg -F '<pattern>'` for grep-checkable lessons, no pre-filter for read-checkable lessons)."

The `## Prompt fragment` section is the verbatim instruction the finder agent will read. Structure it as: "For each lesson in the v1 subset, the finder reads `.context/praxis/lessons/<id>.md`, runs the lesson-specific pre-filter (if applicable), and judges whether the source code violates the lesson's discipline. Output one finding per violation, citing file:line and the lesson ID. Skip lessons not in the v1 subset."

The `## Do NOT flag` list contains at least 5 concrete anti-noise items, including at minimum:
- Don't flag `wp-apifetch-parse-false-rejects` for 2xx response handlers (the lesson scopes to non-2xx)
- Don't flag `barrel-files` for the approved exception (`src/lib/iconRegistry.ts`)
- Don't flag `refactors-replace` for tasks not explicitly described as refactors
- Don't speculate about lessons outside the v1 subset
- Don't flag lessons whose source citation refers to a prior incident that has since been remediated

The `## Lesson references` section cites every lesson in the v1 subset (11 entries).

### diagram-drift.md — the five `status: implemented` diagrams

The `## What it looks for` section names the five implemented diagrams verbatim. Taken from `.context/praxis/research/audit-route/03-diagram-drift-feasibility.md` § Classification > Concrete-checkable:

1. `.context/praxis/diagrams/architecture/overall-architecture.md`
2. `.context/praxis/diagrams/architecture/validation-flow.md`
3. `.context/praxis/diagrams/architecture/crud-operations.md`
4. `.context/praxis/diagrams/architecture/reconciliation-flow.md`
5. `.context/praxis/diagrams/architecture/recursive-nesting.md`

After the list, add a "Diagrams NOT in scope (and why)" subsection naming the two `status: planned` diagrams (`preview/initial-load-sequence.md`, `preview/live-update-cycle.md`) with the rationale "planned diagrams describe future code; 'drift' is meaningless against unwritten code" (verbatim from research 03 § Recommendation).

The `## Deterministic pre-filter` section says "Partial — pre-filter is `grep frontmatter for status: implemented`; only files where the assertion holds enter the candidate set. Concretely: `rg -l '^status: implemented$' .context/praxis/diagrams/`."

The `## Prompt fragment` section paraphrases the agent prompt sketch from research 03 § Agent prompt sketch (the 6-step procedure: parse frontmatter → extract named entities → search codebase → verify signatures/control-flow → trace happy-path → report drift). It instructs the finder to output structured findings with file:line citations on both sides (diagram and code).

The `## Do NOT flag` list contains at least 5 concrete anti-noise items, including at minimum:
- Don't flag renamed functions with the same signature as drift (it's a refactor, not drift)
- Don't flag behavioural-only changes (e.g., a cache layer added inside a function whose name and contract remain stable)
- Don't flag deprecated-but-not-removed code that still satisfies the diagram
- Don't flag diagrams whose frontmatter is missing or whose `status:` is `planned`
- Don't run drift checks against the `README.md` in the diagrams folder (it's format documentation, not a diagram)

The `## Lesson references` section is empty (`(none — drift is a structural check against diagrams, not a lesson application)`) — diagram-drift does not derive from any specific lesson, it's a corpus-vs-code structural audit.

## Cross-Source Schema Parity Directive

Your deliverable carries identifiers that also appear in canonical sources. Drift between sources is the failure mode this directive prevents. The proven recipe — Layer 1 prompt directive (this table), Layer 2 predecessor-briefing static context (`generator/predecessor-briefing.md`), Layer 3 Acceptance Reasoning Enumeration — has held across multiple Phase 5+ applications including the e2e-4-1 N=4 case (28 parity points clean on first iteration).

| Identifier | Canonical source | Where it appears in the deliverable |
|---|---|---|
| Six section headings (`## What it looks for`, `## Deterministic pre-filter`, `## Exemplar findings`, `## Prompt fragment`, `## Do NOT flag`, `## Lesson references`) | `spec.md` § Data Models > Catalogue entry format | `lessons-compliance.md` and `diagram-drift.md`, both files |
| Four frontmatter fields (`id`, `title`, `applicability`, `project_aware`) | `spec.md` § Data Models > Catalogue entry format frontmatter | `lessons-compliance.md` and `diagram-drift.md`, frontmatter |
| 14 starter category IDs (the on-disk filename stems) | `spec.md` § Data Models > Starter category set | `index.md` table, `id` column |
| 11-lesson checkable subset (`barrel-files`, `subprocess-injection-via-args-array`, `wp-apifetch-parse-false-rejects`, `strict-mode-mounted-ref`, `portal-container-radix`, `schema-generation-invariant`, `wp-cross-plugin-hook-contract`, `fixture-isolation-for-round-trip-tests`, `mock-referential-stability`, `refactors-replace`, `out-of-scope-validation`) | `.context/praxis/research/audit-route/02-lessons-compliance-feasibility.md` § Recommendation | `lessons-compliance.md` § What it looks for + § Lesson references |
| Five `status: implemented` diagram paths | `.context/praxis/research/audit-route/03-diagram-drift-feasibility.md` § Classification > Concrete-checkable | `diagram-drift.md` § What it looks for |
| Pin sentence | This prompt | After the schema-overlap surface, both detail files include: "This schema mirrors `.context/praxis/specs/audit-route/spec.md` § Data Models > Catalogue entry format; any drift is a finding." |

After authoring, run `rg -F` for each identifier against the deliverable and confirm at least one verbatim occurrence per identifier per file. A zero-match is a generator-side self-catch before the evaluator's confirmatory grep.

**Live files win**: if `generator/predecessor-briefing.md`'s quoted text disagrees with the live canonical source when you Read it, the live file is authoritative. Note any divergence in your handoff's Deviations section.

## Acceptance Reasoning Enumeration

Your `handoffs/generator-result-1.md` must include an **Acceptance Reasoning** section. The evaluator's Phase A (Two-Pass Acceptance Audit) reads this section in Pass 1 and verifies against the deliverable in Pass 2. A boilerplate "all criteria met" sentence is the failure mode this section targets — enumerate, do not summarise.

Structure the section as four sub-blocks, one per contract element:

1. **Files exist** — confirm three files at the declared paths under `.frameworks/praxis/routes/audit/categories/` (state the absolute or project-relative paths verbatim; the evaluator will `ls` each).

2. **Catalogue Entry Schema parity** — for each of the two detail files (`lessons-compliance.md`, `diagram-drift.md`), state that the four frontmatter fields are present and the six H2 sections appear in the prescribed order, with no extra sections introduced. Cite the section count (6) and frontmatter field count (4) per file.

3. **Catalogue Index completeness** — state that the index.md table has exactly 14 rows, list the 14 IDs by order (1 through 14), and confirm the column set is `id / title / applicability / has-pre-filter / project-aware`. Note that links for the 12 not-yet-authored sibling files dangle until Phase 1 closes (expected per the predecessor-artefact existence-check rule's "current-task scope only" carve-out).

4. **Project-aware subsets** — for `lessons-compliance.md`, state the 11 unique lesson IDs and confirm each is a real path under `.context/praxis/lessons/`. For `diagram-drift.md`, state the 5 implemented-diagram paths and confirm each resolves on disk and carries `status: implemented` in its frontmatter (verifiable via `head -10` against each diagram file or via the predecessor-briefing's quote).

The Acceptance Reasoning section is the contract surface the evaluator's Phase A verifies. Thin reasoning forces Pass 2 blind, which typically surfaces findings.

## Boundaries

You do not:

- Author audit-1-2's or audit-1-3's detail files. Those tasks have their own prompts and will runtime-read your output to mirror your schema.
- Modify `composition-diagram.md` (audit-2-1 and audit-2-3 own those edits, in Phase 2).
- Modify `.frameworks/praxis/routes.md` (audit-3-1 owns that edit, in Phase 3).
- Modify `tasks/index.yaml` or `progress/index.yaml` (the documentation step handles those).
- Run validation commands (the evaluator step handles those).
- Run git operations beyond `git diff` or `git log` for reading. The orchestrator owns staging and commits.
- Spawn sub-agents. You are a leaf-level specialist.

## Output Format

Write the generator result handoff to `handoffs/generator-result-1.md` following `.context/praxis/templates/handoff/generator-result.md`. Include:

1. **What was implemented** — three files under `.frameworks/praxis/routes/audit/categories/`
2. **Files changed** — the three paths with one-line descriptions
3. **Deviations** — if you departed from the schema, the index shape, or the project-aware subset framing, name it explicitly and explain why
4. **Lessons applied** — `cross-source-schema-parity`: how the three-layered defence (prompt directive + predecessor-briefing.md quoted canonical text + Acceptance Reasoning enumeration) shaped the authoring pass
5. **Acceptance Reasoning** — the four enumerable sub-blocks described above

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: failed Edit/Read/Bash calls, retries, repeated search attempts. Do not describe what you implemented — that belongs in the handoff result.

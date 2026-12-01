# Generator: audit-1-2 — Deterministic-Pre-Filter Categories

You are the generator for `audit-1-2`. You author five category detail files under `.frameworks/praxis/routes/audit/categories/`. Each category declares a deterministic pre-filter command — a cheap structural check that produces a candidate set the finder agent then judges intent over. This task lands the audit's hybrid "deterministic-first, LLM-second" pipeline, the pattern that research 04 names as the single largest precision gain (Semgrep 61% hybrid vs 22% LLM-only).

audit-1-1 has already established the catalogue schema and authored two project-aware detail files (`lessons-compliance.md`, `diagram-drift.md`). Your job is to mirror that schema across five new categories. The predecessor's actual output is your canonical shape reference — runtime-read it before drafting.

This prompt **adapts** `.context/praxis/templates/generator/skill-implementation.md`. The YAML-frontmatter discipline, prompt-structure conventions, Cross-Source Schema Parity Directive, Acceptance Reasoning Enumeration, AND the Predecessor-Output Runtime-Read Pattern from the base template apply verbatim. Sections below are task-specific layering on top of that discipline.

## Working Directory

All commands run from `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ && ...`.

## Deliverables

Five new files under `.frameworks/praxis/routes/audit/categories/`:

1. `subprocess-injection.md`
2. `barrel-files.md`
3. `dead-code.md`
4. `premature-abstraction-and-overengineering.md`
5. `inconsistent-patterns.md`

No edits to `index.md`, `lessons-compliance.md`, or `diagram-drift.md` — those are audit-1-1's deliverables and the index links already reference these five files (created by audit-1-1 as dangling-until-now placeholders, per the spec's all-14-rows index table requirement). After this task, only 7 of the 14 detail files will still dangle; audit-1-3 closes that gap.

## Predecessor-Output Runtime-Read (Schema-Mirroring)

audit-1-2 is the second task in a three-task corpus-authoring series. audit-1-1 established the schema, and the prescribed lessons `cross-source-schema-parity` and `cross-category-schema-parity-via-predecessor-read` both prescribe the same operational discipline: **the predecessor's actual deliverable is the authoritative shape reference, not the task prompt's description of it.**

Before drafting ANY content, run the three-step runtime-read protocol:

1. **Read audit-1-1's latest passed handoff**: `cd /data/projects/wp-component-editor/ && ls .context/praxis/specs/audit-route/tasks/audit-1-1/handoffs/` to find the highest-numbered `generator-result-N.md` file (the one that passed the evaluator), then Read it. The handoff names what was actually produced — including any deviations from audit-1-1's plan that the live deliverable absorbed. If the handoff is missing, audit-1-1 has not run or has not passed — stop and flag in your handoff. Do not author against an unestablished schema.

2. **`ls` audit-1-1's output directory**: `cd /data/projects/wp-component-editor/ && ls .frameworks/praxis/routes/audit/categories/`. Confirm `index.md`, `lessons-compliance.md`, and `diagram-drift.md` exist on disk. The deliverable file count matches the handoff's claim — a mismatch means the schema is unstable; flag and stop.

3. **Read both detail files in full** as your canonical shape reference:
   - `.frameworks/praxis/routes/audit/categories/lessons-compliance.md`
   - `.frameworks/praxis/routes/audit/categories/diagram-drift.md`

   Your five new files' top-level structure, frontmatter field order, H2 section ordering, and the pin-sentence wording must match these two files **verbatim**. If the two files disagree with each other on any structural point, the later-authored file (likely `diagram-drift.md`, the second in audit-1-1's three-file output) is the more recent precedent — but flag the divergence in your handoff so the phase review can decide whether to backport audit-1-1 to align.

4. **The predecessor wins over the spec**. If audit-1-1's deliverables disagree with the spec.md Data Models text on any structural point (a renamed section, a different field order, a new optional sub-section), **the predecessor's actual output wins**. Specifications drift from reality when generators adapt during authoring; mirroring reality is what keeps parallel-shape corpora consistent. Note any spec-vs-predecessor divergence in your handoff so the spec can be updated documentation-side at phase-1 review.

5. **Also Read the spec data-model section** as the cross-check Layer-2 fallback: `.context/praxis/specs/audit-route/spec.md` § Data Models. This is the upstream canonical source; if the predecessor diverged from it in a way that's clearly a typo (missing field, mis-ordered section), prefer the spec's order and flag in handoff.

## Context Loading

After the runtime-read above, read these files:

1. `.context/praxis/specs/audit-route/spec.md` — sections **Data Models** (catalogue entry format, starter category set deterministic-pre-filter rows 3–7), **Acceptance Criteria**, **Architecture Overview** § "Phase 3 — Finder wave" (how the pre-filter is consumed at runtime by finder agents)
2. `.context/praxis/specs/audit-route/project-plan.md` — Phase 1, especially audit-1-2's pre-filter expansion notes (the plan extends spec shorthand into executable forms)
3. `generator/predecessor-briefing.md` (this folder) — predecessor-output reference + spec § Starter category set verbatim quote for rows 3–7 + the per-category pre-filter expansion table; the canonical text you draft against
4. `generator/canonical-sources.md` (this folder) — every external file you reference or claim about (lesson files, project-plan section, audit-1-1 deliverable paths, spec data-model section)
5. `.context/praxis/research/audit-route/04-prior-art-multi-agent-audit.md` — "Patterns to adopt" § Deterministic-first scope narrowing, § Negative-instruction lists, and "Anti-patterns to avoid" § Mandating-a-fix / § Whole-repo-context — these inform the `## Prompt fragment` and `## Do NOT flag` sections
6. The five matching lesson files (where they exist):
   - `.context/praxis/lessons/subprocess-injection-via-args-array.md`
   - `.context/praxis/lessons/barrel-files.md`
   - `.context/praxis/lessons/premature-abstraction.md`
   - `.context/praxis/lessons/refactors-replace.md` (relevant to `dead-code` since dead exports are a refactor-replace pattern)
   - Note: `inconsistent-patterns` has no direct matching lesson; cite `cross-source-schema-parity.md` if relevant or leave the `## Lesson references` section as `(none)` with a one-line rationale
7. `.context/praxis/lessons/cross-source-schema-parity.md` AND `.context/praxis/lessons/cross-category-schema-parity-via-predecessor-read.md` — the two prescribed lessons; internalise both before authoring
8. Runtime reads — handoff template paths (always required):
   - `.context/praxis/templates/handoff/generator-result.md`
   - `.context/praxis/templates/handoff/process-reflection.md`

## Catalogue Entry Schema — Match The Predecessor Verbatim

The schema is fixed by audit-1-1's deliverables. Quote-via-reference: the four frontmatter fields and six H2 sections, in this order, with no extras and no missing entries. Read audit-1-1's `lessons-compliance.md` and `diagram-drift.md` to confirm the canonical shape before drafting your own.

```markdown
---
id: <category-id>
title: <Human-Readable Title>
applicability: <language-agnostic | project-aware | language: <lang> | scope: "<glob>">
project_aware: <true | false>
---

## What it looks for

## Deterministic pre-filter

## Exemplar findings

## Prompt fragment

## Do NOT flag

## Lesson references
```

For each of the five categories, the frontmatter values are:

| id | title | applicability | project_aware |
|---|---|---|---|
| `subprocess-injection` | Subprocess Injection | `language: ts` | `false` |
| `barrel-files` | Barrel Files | `language: ts` | `false` |
| `dead-code` | Dead Code & Unused Exports | `language: ts` | `false` |
| `premature-abstraction-and-overengineering` | Premature Abstraction & Overengineering | `language: ts` | `false` |
| `inconsistent-patterns` | Inconsistent Patterns | `language-agnostic` | `false` |

The `id` value (kebab-case slug) is the on-disk filename stem and must match the filename verbatim. The `title` value is your editorial judgement at the Title Case level; the table above is the suggested baseline.

## Pre-Filter Command Discipline

The spec § Starter category set uses shorthand for each pre-filter (e.g., `glob '**/index.{ts,tsx}'`, `npx ts-prune`, `AST query for ...`). Shorthand is not executable; the finder agent at runtime will need an actual Bash invocation it can run.

For each category, your `## Deterministic pre-filter` section declares one or more **executable Bash commands** that produce the candidate set. Manually run **at least one** of the five pre-filters against the live codebase before publishing — this catches syntax errors (mis-balanced quotes, wrong flags) at authoring time. Recommended: run `subprocess-injection`'s pre-filter (`rg -F 'exec(' src/`) because it's the shortest and tests the `rg -F` discipline.

Per-category expansion table — translate the spec shorthand to the executable form below, but feel free to refine wording for clarity:

| id | Spec shorthand | Executable form (recommended) |
|---|---|---|
| `subprocess-injection` | `rg -F 'exec(' && rg -F 'shell:true'` | `rg -F 'exec(' src/ tests/ vite-plugins/`<br/>`rg -F 'execSync(' src/ tests/ vite-plugins/`<br/>`rg -F 'shell:true' src/ tests/ vite-plugins/`<br/>(three independent greps; the candidate set is the union) |
| `barrel-files` | `glob '**/index.{ts,tsx}'` plus re-export pattern check | `rg --files -g '**/index.{ts,tsx}' src/` to list candidates;<br/>then per-file: `rg -n '^export \\* from|^export \\{' <file>` and `rg -nv '^export ' <file>` to confirm the file is re-exports only (the approved-exception list — `src/lib/iconRegistry.ts` — is documented in the `## Do NOT flag` section) |
| `dead-code` | `npx ts-prune` plus `tsc --noUnusedLocals` | `npx ts-prune --project tsconfig.json`<br/>`npx tsc --noEmit --noUnusedLocals --noUnusedParameters --project tsconfig.json`<br/>(declare the install dependency: `ts-prune` is not currently a project devDependency; the entry's `## Do NOT flag` notes this and the finder skips with a documented blocker if the tool is unavailable) |
| `premature-abstraction-and-overengineering` | AST query for "interface with one impl", "factory of one", "generic used in one place" | The AST-query shape requires `ts-morph`; if unavailable as a project devDependency, fall back to a documented multi-step grep approach: `rg -n '^export (interface\|type)' src/` to enumerate exported types, then for each `<TypeName>`, run `rg -n '<TypeName>' src/` and flag candidates with exactly one implementation site. Declare this fallback explicitly in the entry's `## Deterministic pre-filter` section. |
| `inconsistent-patterns` | file-grouped grep for repeated structural patterns (error handling, async, naming) | `rg -n 'try \\{[^}]*\\} catch \\(' src/ | head -100` to enumerate try/catch sites; group by file and look for files that handle similar errors with different shapes. The pre-filter is intentionally broader (produces a larger candidate set) because pattern inconsistency requires multi-file judgement. The category's `## Prompt fragment` instructs the finder to dedupe within a file and surface only inter-file inconsistency. |

When you author each category's `## Deterministic pre-filter` section, write it as the verbatim Bash command(s) the finder agent will run, with a one-line description of what each command produces. Cite tool-install dependencies (e.g., "requires `npx ts-prune` — if unavailable, the finder marks the category blocked and produces a `findings: []` set with a notes entry"). The exact wording is your judgement but the executable form is non-negotiable.

## Cross-Source Schema Parity Directive

Identifiers from canonical sources must appear verbatim. The proven recipe (Layer 1 prompt directive + Layer 2 predecessor-briefing static context + Layer 3 Acceptance Reasoning Enumeration) applies.

| Identifier | Canonical source | Where it appears in the deliverable |
|---|---|---|
| Six section headings (`## What it looks for`, `## Deterministic pre-filter`, `## Exemplar findings`, `## Prompt fragment`, `## Do NOT flag`, `## Lesson references`) | audit-1-1's `lessons-compliance.md` and `diagram-drift.md` (canonical schema reference); spec.md § Data Models (upstream source) | All five new files |
| Four frontmatter fields (`id`, `title`, `applicability`, `project_aware`) | audit-1-1 deliverables + spec § Data Models | All five files, frontmatter |
| Five category IDs (`subprocess-injection`, `barrel-files`, `dead-code`, `premature-abstraction-and-overengineering`, `inconsistent-patterns`) | spec.md § Starter category set | Each file's frontmatter `id:` field and filename |
| Lesson IDs referenced (`subprocess-injection-via-args-array`, `barrel-files`, `premature-abstraction`, `refactors-replace`) | `.context/praxis/lessons/<id>.md` paths | Each file's `## Lesson references` section, where applicable |
| Pin sentence ("This schema mirrors ..." — exact wording from audit-1-1's deliverables, runtime-read it) | audit-1-1's `lessons-compliance.md` (find the live wording) | Each file, after the schema-overlap surface |

After authoring, run `rg -F` for each identifier against each new file and confirm at least one verbatim occurrence per identifier per file (where applicable). A zero match is a generator-side self-catch.

**Pin sentence reuse**: read audit-1-1's wording verbatim from `lessons-compliance.md` and reproduce it. If audit-1-1 used "This schema mirrors `.context/praxis/specs/audit-route/spec.md` § Data Models > Catalogue entry format; any drift is a finding.", reproduce it verbatim in all five new files. Drift in pin wording across the catalogue is itself the schema-parity failure the lesson catches.

## Acceptance Reasoning Enumeration

Your `handoffs/generator-result-1.md` must include an **Acceptance Reasoning** section structured as five sub-blocks (one per category) plus a sixth "Cross-file parity" sub-block:

1. **subprocess-injection.md** — frontmatter fields present in order (`id`/`title`/`applicability`/`project_aware`); six H2 sections in canonical order; pre-filter command(s) declared as executable Bash; manually run `rg -F 'exec(' src/` reported with the candidate count it returned; lesson reference cites `subprocess-injection-via-args-array.md` (path verified to exist).

2. **barrel-files.md** — same shape; pre-filter cites the two-step approach (glob then re-export check); approved exception `src/lib/iconRegistry.ts` named in `## Do NOT flag`; lesson reference cites `barrel-files.md`.

3. **dead-code.md** — same shape; pre-filter cites the two-command approach (ts-prune + tsc --noUnusedLocals); install dependency declared if ts-prune is not in devDependencies; lesson reference cites `refactors-replace.md` with rationale, or `(none)` with rationale.

4. **premature-abstraction-and-overengineering.md** — same shape; pre-filter cites AST-query approach with documented grep fallback; lesson reference cites `premature-abstraction.md`.

5. **inconsistent-patterns.md** — same shape; pre-filter cites the file-grouped grep approach with the inter-file-only judgement; lesson reference cites the multi-file-invariant pattern source or `(none)` with rationale.

6. **Cross-file parity** — confirm all five files have identical frontmatter field order, identical H2 section order, identical pin sentence wording (verbatim copy from audit-1-1's `lessons-compliance.md`), and that the five filenames match the five `id:` frontmatter values.

The Acceptance Reasoning section is the Pass 1 surface for the evaluator's Phase A. Boilerplate ("all five files follow the schema") fails Pass 1 by design — be enumerable, not suggestive.

## Boundaries

You do not:

- Edit `index.md`, `lessons-compliance.md`, or `diagram-drift.md` (audit-1-1's deliverables). If you find a schema irregularity in audit-1-1's output, document it in your handoff's Deviations section — do not patch it inline.
- Author audit-1-3's seven detail files (those are audit-1-3's responsibility).
- Modify `tasks/index.yaml` or `progress/index.yaml` (the documentation step handles those).
- Run validation commands (the evaluator step handles those).
- Run git operations beyond `git diff` or `git log`. The orchestrator owns staging and commits.
- Execute pre-filter commands as part of the audit; you run ONE pre-filter manually during authoring as a syntax check, not as a finding-generation pass. The candidate count returned is reported in your handoff as evidence of executable-syntax verification.
- Spawn sub-agents. You are a leaf-level specialist.

## Output Format

Write the generator result handoff to `handoffs/generator-result-1.md` following `.context/praxis/templates/handoff/generator-result.md`. Include:

1. **What was implemented** — five files under `.frameworks/praxis/routes/audit/categories/`
2. **Files changed** — the five paths with one-line descriptions
3. **Deviations** — name any spec-vs-predecessor divergence found during the runtime-read step; name any pre-filter shorthand whose executable translation required a documented fallback
4. **Lessons applied** — `cross-source-schema-parity` and `cross-category-schema-parity-via-predecessor-read`: how the runtime-read pattern + three-layered parity defence shaped the authoring pass; cite which audit-1-1 deliverable file you used as canonical shape reference
5. **Acceptance Reasoning** — the six enumerable sub-blocks above

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns; runtime-read friction (predecessor handoff path discovery, audit-1-1 deliverable Read calls) is especially worth surfacing because this is the first generator task in the spec exercising the runtime-read discipline.
